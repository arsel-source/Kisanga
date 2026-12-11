/**
 * Membership tiers (PROPOSED pricing, to be validated before launch).
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

var PLANS = [["Essential", 49, 490, ["Course library", "Live AI guidance"]], ["Professional", 79, 790, ["Everything in Essential", "Setup photo review", "Saved projects"]], ["Studio", 129, 1290, ["Everything in Professional", "Highest AI usage", "Virtual Studio: build sets, arrange lights, preview results, export plans", "Optional: set.a.light 3D workflow (software licensed separately)", "Early access to courses"]]];

/**
 * Where people buy. Paste a checkout link per plan and billing period (for example a Stripe Payment Link or a
 * Skool join link). Leave "" to keep the preview-only button. Not a secret: these are public links.
 */
var BUY = {
  Essential: { month: "", year: "" },
  Professional: { month: "", year: "" },
  Studio: { month: "", year: "" }
};
/** Optional: a link to a waitlist form, shown on plans that have no buy link yet. */
var WAITLIST_URL = "";

/** Free tier: AI questions per day without a plan (the server enforces its own limits in back-end mode). */
var FREE_AI_DAILY = 5;
/**
 * Public builds do not offer the free "preview any plan" shortcut, because it is stored in the visitor's browser and
 * would let anyone unlock everything. Owners can turn it on for testing by opening the site once with ?preview=1.
 */
var ALLOW_DEMO_TRIAL = false;
