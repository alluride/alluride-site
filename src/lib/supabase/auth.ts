import "server-only";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

/** Supabase client that knows who is signed in (reads the login cookie). */
export async function createAuthClient() {
  // Signed-in pages are always built when they're requested, never pre-built: Supabase's sign-in
  // code reads the current time (session expiry), which Next.js doesn't allow while pre-building.
  await connection();
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (toSet) => {
          try {
            toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Called from a page render, where cookies can't be changed. The proxy refreshes them instead.
          }
        },
      },
    },
  );
}

export function isAdminEmail(email: string | undefined | null) {
  if (!email) return false;
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(email.toLowerCase());
}

/** The signed-in admin, or null. Always checks with Supabase (not just the cookie). */
export async function getAdmin() {
  const supabase = await createAuthClient();
  const { data } = await supabase.auth.getUser();
  return data.user && isAdminEmail(data.user.email) ? data.user : null;
}
