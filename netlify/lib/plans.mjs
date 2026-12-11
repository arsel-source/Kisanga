// Plan names, daily AI limits and Stripe price lookup. All values are overridable by environment variables.
export const PLAN_NAMES = ["essential", "professional", "studio"];

/** Daily AI units per plan. A text question costs 1 unit, a photo review costs PHOTO_COST. */
export const aiLimits = () => ({
  free: Number(process.env.AI_DAILY_FREE || 5),
  essential: Number(process.env.AI_DAILY_ESSENTIAL || 30),
  professional: Number(process.env.AI_DAILY_PROFESSIONAL || 100),
  studio: Number(process.env.AI_DAILY_STUDIO || 300),
});
export const PHOTO_COST = 3;

/** Stripe price id for a plan and interval ("month" | "year"), or undefined. */
export const priceFor = (plan, interval) =>
  process.env[`STRIPE_PRICE_${String(plan).toUpperCase()}_${interval === "year" ? "YEAR" : "MONTH"}`];

/** Reverse lookup: plan name for a Stripe price id, or undefined. */
export const planForPrice = (priceId) => {
  for (const p of PLAN_NAMES) for (const i of ["MONTH", "YEAR"]) if (process.env[`STRIPE_PRICE_${p.toUpperCase()}_${i}`] === priceId) return p;
};
