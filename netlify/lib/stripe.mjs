import { createHmac, timingSafeEqual } from "node:crypto";

/** Call the Stripe API with form-encoded params (nested keys like a[b][0] are passed as-is). */
export async function stripe(path, params = {}, method = "POST") {
  const body = new URLSearchParams(params);
  const r = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: method === "GET" ? undefined : body,
  });
  const j = await r.json();
  if (!r.ok) throw new Error((j.error && j.error.message) || `stripe ${r.status}`);
  return j;
}

/**
 * Verify a Stripe webhook signature over the RAW body.
 * header = "t=timestamp,v1=hex[,v1=hex]". Rejects stale timestamps (default 5 minutes).
 */
export function verifySignature(raw, header, secret, toleranceSec = 300, now = Date.now()) {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")).filter((p) => p.length === 2));
  const sigs = header.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  const t = Number(parts.t);
  if (!t || !sigs.length || Math.abs(now / 1000 - t) > toleranceSec) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${raw}`).digest();
  return sigs.some((s) => {
    const b = Buffer.from(s, "hex");
    return b.length === expected.length && timingSafeEqual(b, expected);
  });
}
