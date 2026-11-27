import "server-only";
import { createClient } from "@supabase/supabase-js";

function env(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name}. Add it to site/.env.local (see the Supabase setup steps).`);
  return v;
}

const options = { auth: { persistSession: false, autoRefreshToken: false } };

/** Visitor-level access: can only read what the security rules allow (live jobs, employer names). */
export function createPublicClient() {
  return createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"), options);
}

/** Full access with the secret key. Server only: never import this into a "use client" file. */
export function createAdminClient() {
  return createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SECRET_KEY"), options);
}
