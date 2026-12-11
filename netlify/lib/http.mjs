// Small response helpers shared by all functions.
export const json = (status, obj) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

/** Bearer token from the request, or "". */
export const bearer = (req) => (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();

/** Reject cross-site browser calls when ALLOWED_ORIGIN is set. */
export const originOk = (req) => {
  const allowed = process.env.ALLOWED_ORIGIN, o = req.headers.get("origin");
  return !allowed || !o || o === allowed;
};
