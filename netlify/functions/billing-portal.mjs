// Open the Stripe billing portal (change plan, update card, cancel) for the signed-in user.
import { json, bearer, originOk } from "../lib/http.mjs";
import { userFromToken, rest } from "../lib/supabase.mjs";
import { stripe } from "../lib/stripe.mjs";

export default async (req) => {
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });
  if (!originOk(req)) return json(403, { error: "Not allowed" });
  if (!process.env.STRIPE_SECRET_KEY) return json(503, { error: "Payments are not set up yet" });
  const user = await userFromToken(bearer(req));
  if (!user) return json(401, { error: "auth_required" });
  try {
    const rows = await rest(`profiles?id=eq.${user.id}&select=stripe_customer_id`);
    const customer = rows && rows[0] && rows[0].stripe_customer_id;
    if (!customer) return json(400, { error: "No subscription yet" });
    const site = (process.env.SITE_URL || new URL(req.url).origin).replace(/\/$/, "");
    const s = await stripe("billing_portal/sessions", { customer, return_url: `${site}/#profile` });
    return json(200, { url: s.url });
  } catch {
    return json(502, { error: "Could not open billing" });
  }
};
