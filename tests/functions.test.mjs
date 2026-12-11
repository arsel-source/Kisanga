// Unit tests for the Netlify functions with faked fetch. No network, no real keys.
import { createHmac } from "node:crypto";
import assert from "node:assert/strict";

let passed = 0;
const t = async (name, f) => { try { await f(); console.log("PASS  " + name); passed++; } catch (e) { console.log("FAIL  " + name + "\n      " + e.message); process.exitCode = 1; } };

Object.assign(process.env, {
  SUPABASE_URL: "https://x.supabase.co", SUPABASE_ANON_KEY: "anon", SUPABASE_SERVICE_ROLE_KEY: "svc",
  STRIPE_SECRET_KEY: "sk_test", STRIPE_WEBHOOK_SECRET: "whsec", ANTHROPIC_API_KEY: "key",
  STRIPE_PRICE_ESSENTIAL_MONTH: "price_e_m", STRIPE_PRICE_STUDIO_YEAR: "price_s_y", STRIPE_PRICE_PROFESSIONAL_MONTH: "price_p_m", SITE_URL: "https://site.test",
});
const realFetch = globalThis.fetch;
let calls = [], handlers = [];
globalThis.fetch = async (url, o = {}) => {
  calls.push({ url: String(url), o });
  for (const [re, h] of handlers) if (re.test(String(url))) return h(String(url), o);
  return new Response("{}", { status: 404 });
};
const reply = (obj, status = 200) => (status === 204 ? new Response(null, { status }) : new Response(JSON.stringify(obj), { status }));
const reset = (...h) => { calls = []; handlers = h; };
const post = (url, body, headers = {}) => new Request(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
const sign = (raw, ts = Math.floor(Date.now() / 1000), secret = "whsec") => `t=${ts},v1=${createHmac("sha256", secret).update(`${ts}.${raw}`).digest("hex")}`;

const { verifySignature } = await import("../netlify/lib/stripe.mjs");
const { default: webhook } = await import("../netlify/functions/stripe-webhook.mjs");
const { default: checkout } = await import("../netlify/functions/checkout.mjs");
const { default: ask } = await import("../netlify/functions/ask.mjs");
const { default: config } = await import("../netlify/functions/config.mjs");

await t("signature: valid accepted, tampered/old/wrong secret rejected", () => {
  const raw = '{"a":1}';
  assert.equal(verifySignature(raw, sign(raw), "whsec"), true);
  assert.equal(verifySignature(raw + " ", sign(raw), "whsec"), false);
  assert.equal(verifySignature(raw, sign(raw, Math.floor(Date.now() / 1000) - 3600), "whsec"), false);
  assert.equal(verifySignature(raw, sign(raw, undefined, "other"), "whsec"), false);
  assert.equal(verifySignature(raw, "", "whsec"), false);
});

await t("config exposes only public values", async () => {
  const j = await (await config()).json();
  assert.equal(j.configured, true);
  assert.equal(j.supabaseAnonKey, "anon");
  assert.ok(!JSON.stringify(j).includes("svc") && !JSON.stringify(j).includes("sk_test"));
});

await t("webhook rejects a bad signature and writes nothing", async () => {
  reset();
  const raw = JSON.stringify({ type: "customer.subscription.updated", data: { object: {} } });
  const r = await webhook(post("https://s/w", raw, { "stripe-signature": "t=1,v1=00" }));
  assert.equal(r.status, 400);
  assert.equal(calls.length, 0);
});

await t("webhook: subscription.updated sets plan, status and period end", async () => {
  reset([/rest\/v1\/profiles/, () => reply(null, 204)]);
  const raw = JSON.stringify({ type: "customer.subscription.updated", data: { object: { status: "active", customer: "cus_1", current_period_end: 1900000000, metadata: { user_id: "u1" }, items: { data: [{ price: { id: "price_p_m" } }] } } } });
  const r = await webhook(post("https://s/w", raw, { "stripe-signature": sign(raw) }));
  assert.equal(r.status, 200);
  const c = calls[0];
  assert.match(c.url, /profiles\?id=eq\.u1$/);
  const b = JSON.parse(c.o.body);
  assert.equal(b.plan, "professional"); assert.equal(b.status, "active"); assert.equal(b.stripe_customer_id, "cus_1");
  assert.ok(b.current_period_end.startsWith("2030"));
  assert.equal(c.o.headers.Authorization, "Bearer svc");
});

await t("webhook: subscription.deleted clears the plan (matched by customer id)", async () => {
  reset([/rest\/v1\/profiles/, () => reply(null, 204)]);
  const raw = JSON.stringify({ type: "customer.subscription.deleted", data: { object: { status: "canceled", customer: "cus_9", items: { data: [] } } } });
  const r = await webhook(post("https://s/w", raw, { "stripe-signature": sign(raw) }));
  assert.equal(r.status, 200);
  assert.match(calls[0].url, /stripe_customer_id=eq\.cus_9/);
  const b = JSON.parse(calls[0].o.body);
  assert.equal(b.plan, null); assert.equal(b.status, "canceled");
});

await t("checkout: needs sign-in; rejects unknown plans", async () => {
  reset([/auth\/v1\/user/, () => reply({}, 401)]);
  assert.equal((await checkout(post("https://s/c", { plan: "studio" }))).status, 401);
  reset([/auth\/v1\/user/, () => reply({ id: "u1", email: "a@b.c" })]);
  assert.equal((await checkout(post("https://s/c", { plan: "gold" }, { authorization: "Bearer t" }))).status, 400);
});

await t("checkout: creates a Stripe session for the verified user", async () => {
  reset(
    [/auth\/v1\/user/, () => reply({ id: "u1", email: "a@b.c" })],
    [/rest\/v1\/profiles\?id=eq\.u1&select/, () => reply([{ stripe_customer_id: "cus_1" }])],
    [/api\.stripe\.com\/v1\/checkout\/sessions/, () => reply({ url: "https://checkout.stripe.test/s" })],
  );
  const r = await checkout(post("https://s/c", { plan: "studio", interval: "year" }, { authorization: "Bearer t" }));
  assert.equal(r.status, 200);
  assert.equal((await r.json()).url, "https://checkout.stripe.test/s");
  const body = new URLSearchParams(calls.find((c) => /checkout\/sessions/.test(c.url)).o.body.toString());
  assert.equal(body.get("line_items[0][price]"), "price_s_y");
  assert.equal(body.get("client_reference_id"), "u1");
  assert.equal(body.get("subscription_data[metadata][user_id]"), "u1");
});

await t("ask: requires sign-in in back-end mode", async () => {
  reset([/auth\/v1\/user/, () => reply({}, 401)]);
  const r = await ask(post("https://s/a", { messages: [{ role: "user", content: "hi" }] }));
  assert.equal(r.status, 401);
});

await t("ask: stops at the daily quota and never calls the AI", async () => {
  reset(
    [/auth\/v1\/user/, () => reply({ id: "u1" })],
    [/rpc\/effective_plan/, () => reply("free")],
    [/rpc\/bump_ai_usage/, () => reply(false)],
  );
  const r = await ask(post("https://s/a", { messages: [{ role: "user", content: "hi" }] }, { authorization: "Bearer t" }));
  assert.equal(r.status, 429);
  assert.ok(!calls.some((c) => /anthropic/.test(c.url)));
});

await t("ask: within quota calls the AI; a photo costs 3 units; limit follows the plan", async () => {
  reset(
    [/auth\/v1\/user/, () => reply({ id: "u1" })],
    [/rpc\/effective_plan/, () => reply("studio")],
    [/rpc\/bump_ai_usage/, () => reply(true)],
    [/api\.anthropic\.com/, () => reply({ content: [{ type: "text", text: "Move closer." }] })],
  );
  const r = await ask(post("https://s/a", { messages: [{ role: "user", content: "hi" }], image: { media_type: "image/jpeg", data: "AAAA" } }, { authorization: "Bearer t" }));
  assert.equal(r.status, 200);
  assert.equal((await r.json()).text, "Move closer.");
  const b = JSON.parse(calls.find((c) => /bump_ai_usage/.test(c.url)).o.body);
  assert.deepEqual(b, { p_user: "u1", p_cost: 3, p_limit: 300 });
});

globalThis.fetch = realFetch;
console.log(`\n${passed} passed`);
