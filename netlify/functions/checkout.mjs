// Create a Stripe Checkout session for the signed-in user. Body: { plan, interval }.
import { json, bearer, originOk } from "../lib/http.mjs";
import { userFromToken, rest } from "../lib/supabase.mjs";
import { stripe } from "../lib/stripe.mjs";
import { PLAN_NAMES, priceFor } from "../lib/plans.mjs";

export default async (req) => {
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });
  if (!originOk(req)) return json(403, { error: "Not allowed" });
  if (!process.env.STRIPE_SECRET_KEY) return json(503, { error: "Payments are not set up yet" });
  const user = await userFromToken(bearer(req));
  if (!user) return json(401, { error: "auth_required" });

  let b;
  try { b = await req.json(); } catch { return json(400, { error: "Bad request" }); }
  const plan = String(b.plan || "").toLowerCase(), interval = b.interval === "year" ? "year" : "month";
  const price = PLAN_NAMES.includes(plan) ? priceFor(plan, interval) : null;
  if (!price) return json(400, { error: "Unknown plan" });

  try {
    const rows = await rest(`profiles?id=eq.${user.id}&select=stripe_customer_id`);
    let customer = rows && rows[0] && rows[0].stripe_customer_id;
    if (!customer) {
      customer = (await stripe("customers", { email: user.email || "", "metadata[user_id]": user.id })).id;
      await rest(`profiles?id=eq.${user.id}`, { method: "PATCH", body: { stripe_customer_id: customer } });
    }
    const site = (process.env.SITE_URL || new URL(req.url).origin).replace(/\/$/, "");
    const s = await stripe("checkout/sessions", {
      mode: "subscription",
      customer,
      client_reference_id: user.id,
      "line_items[0][price]": price,
      "line_items[0][quantity]": "1",
      "subscription_data[metadata][user_id]": user.id,
      success_url: `${site}/#membership`,
      cancel_url: `${site}/#membership`,
    });
    return json(200, { url: s.url });
  } catch {
    return json(502, { error: "Could not start checkout" });
  }
};
