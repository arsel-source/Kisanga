// Public configuration for the browser. Only the Supabase URL and ANON key are exposed (both are designed to be public).
import { json } from "../lib/http.mjs";
import { supabaseConfigured } from "../lib/supabase.mjs";

export default async () =>
  supabaseConfigured()
    ? json(200, { configured: true, supabaseUrl: process.env.SUPABASE_URL.replace(/\/$/, ""), supabaseAnonKey: process.env.SUPABASE_ANON_KEY, billing: !!process.env.STRIPE_SECRET_KEY })
    : json(200, { configured: false });
