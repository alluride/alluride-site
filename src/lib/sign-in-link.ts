import "server-only";
import { emailReady } from "./email";
import { sendSignInEmail } from "./notify";
import { createAdminClient } from "./supabase/server";

/**
 * Sends a one-time sign-in link through Resend (branded, no hourly limit).
 * Returns null when Resend isn't set up, so the caller can fall back to Supabase's own email.
 */
export async function sendLinkViaResend(opts: { email: string; origin: string; next: string; createUser: boolean; forAdmin?: boolean; forTalent?: boolean }) {
  if (!emailReady()) return null;
  const db = createAdminClient();
  if (opts.createUser) {
    // New employers get an account automatically (ignore "already registered")
    await db.auth.admin.createUser({ email: opts.email, email_confirm: true });
  }
  const { data, error } = await db.auth.admin.generateLink({ type: "magiclink", email: opts.email });
  if (error || !data.properties?.hashed_token) {
    // e.g. no such user on the admin form: say nothing (same reply either way)
    return opts.createUser ? false : true;
  }
  const link = `${opts.origin}/auth/callback?token_hash=${data.properties.hashed_token}&type=magiclink&next=${encodeURIComponent(opts.next)}`;
  return sendSignInEmail(opts.email, link, opts.forAdmin, opts.forTalent);
}
