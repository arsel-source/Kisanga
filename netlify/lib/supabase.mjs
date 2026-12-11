// Server-side Supabase access. SUPABASE_SERVICE_ROLE_KEY never leaves the server.
const url = () => (process.env.SUPABASE_URL || "").replace(/\/$/, "");
const svc = () => process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export const supabaseConfigured = () => !!(url() && svc() && process.env.SUPABASE_ANON_KEY);

/** Verify a user's access token. Returns {id, email} or null. */
export async function userFromToken(token) {
  if (!token) return null;
  const r = await fetch(`${url()}/auth/v1/user`, { headers: { apikey: process.env.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` } });
  if (!r.ok) return null;
  const u = await r.json();
  return u && u.id ? { id: u.id, email: u.email } : null;
}

/** PostgREST call with the service role (bypasses RLS). Returns parsed JSON or null. */
export async function rest(path, { method = "GET", body, prefer } = {}) {
  const r = await fetch(`${url()}/rest/v1/${path}`, {
    method,
    headers: { apikey: svc(), Authorization: `Bearer ${svc()}`, "Content-Type": "application/json", ...(prefer ? { Prefer: prefer } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`supabase ${r.status}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
export const rpc = (name, args) => rest(`rpc/${name}`, { method: "POST", body: args });
