import Link from "next/link";
import { cookies } from "next/headers";

/**
 * "Sign in", or "Dashboard" once someone is signed in. Only looks for the sign-in cookie (no database
 * call), so pages stay fast; the dashboard itself still checks the sign-in properly.
 */
export async function AccountLink({ className }: { className: string }) {
  const signedIn = (await cookies()).getAll().some((c) => c.name.startsWith("sb-") && c.name.includes("-auth-token"));
  return signedIn ? (
    <Link href="/account" className={className} prefetch={false}>Dashboard</Link>
  ) : (
    <Link href="/employer/sign-in" className={className}>Sign in</Link>
  );
}
