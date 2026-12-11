// Stripe webhook: keeps profiles.plan / status / current_period_end in sync with subscriptions.
// Configure the endpoint in Stripe for: customer.subscription.created, .updated, .deleted and checkout.session.completed.
import { json } from "../lib/http.mjs";
import { rest } from "../lib/supabase.mjs";
import { verifySignature } from "../lib/stripe.mjs";
import { planForPrice } from "../lib/plans.mjs";

export default async (req) => {
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });
  const raw = await req.text(); // the signature covers the exact raw bytes
  if (!verifySignature(raw, req.headers.get("stripe-signature"), process.env.STRIPE_WEBHOOK_SECRET)) return json(400, { error: "Bad signature" });

  let ev;
  try { ev = JSON.parse(raw); } catch { return json(400, { error: "Bad payload" }); }
  const o = ev.data && ev.data.object;
  try {
    if (ev.type === "checkout.session.completed" && o.client_reference_id && o.customer) {
      await rest(`profiles?id=eq.${o.client_reference_id}`, { method: "PATCH", body: { stripe_customer_id: o.customer } });
    } else if (/^customer\.subscription\.(created|updated|deleted)$/.test(ev.type)) {
      const item = o.items && o.items.data && o.items.data[0];
      const plan = planForPrice(item && item.price && item.price.id);
      const ended = ev.type.endsWith("deleted") || o.status === "canceled";
      const patch = {
        plan: ended ? null : plan || null,
        status: ended ? "canceled" : o.status,
        current_period_end: o.current_period_end ? new Date(o.current_period_end * 1000).toISOString() : null,
        stripe_customer_id: o.customer,
      };
      const where = o.metadata && o.metadata.user_id ? `id=eq.${o.metadata.user_id}` : `stripe_customer_id=eq.${o.customer}`;
      await rest(`profiles?${where}`, { method: "PATCH", body: patch });
    }
    return json(200, { received: true });
  } catch {
    return json(500, { error: "Could not process event" }); // Stripe will retry
  }
};
