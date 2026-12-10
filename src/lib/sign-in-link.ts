import "server-only";
import { emailReady } from "./email";
import { sendSignInEmail } from "./notify";
import { createAdminClient } from "./supabase/server";
import { MARKETING_CONSENT_TEXT, MARKETING_CONSENT_VERSION, type Signup } from "./signup";

const consentRecord = () => ({ at: new Date().toISOString(), version: MARKETING_CONSENT_VERSION, text: MARKETING_CONSENT_TEXT });

/** What a new account stores about how it joined (also used by the Supabase fallback email). */
export function signupMetadata(s: Signup) {
  return {
    signup_source: s.source,
    ...(s.page ? { signup_page: s.page } : {}),
    ...(s.marketing ? { marketing_consent: consentRecord() } : {}),
  };
}

/**
 * Sends a one-time sign-in link through Resend (branded, no hourly limit).
 * Returns null when Resend isn't set up, so the caller can fall back to Supabase's own email.
 */
export async function sendLinkViaResend(opts: {
  email: string; origin: string; next: string; createUser: boolean; forAdmin?: boolean; forTalent?: boolean; signup?: Signup;
}) {
  if (!emailReady()) return null;
  const db = createAdminClient();
  if (opts.createUser) {
    // New people get an account automatically (ignore "already registered"); remember how they joined
    await db.auth.admin.createUser({ email: opts.email, email_confirm: true, user_metadata: opts.signup ? signupMetadata(opts.signup) : {} });
  }
  const { data, error } = await db.auth.admin.generateLink({ type: "magiclink", email: opts.email });
  if (error || !data.properties?.hashed_token) {
    // e.g. no such user on the admin form: say nothing (same reply either way)
    return opts.createUser ? false : true;
  }
  // Existing account ticking the marketing box now: record it (never removed here; unticking isn't an unsubscribe)
  if (opts.signup?.marketing && data.user && !data.user.user_metadata?.marketing_consent) {
    await db.auth.admin.updateUserById(data.user.id, { user_metadata: { ...data.user.user_metadata, marketing_consent: consentRecord() } });
  }
  const link = `${opts.origin}/auth/callback?token_hash=${data.properties.hashed_token}&type=magiclink&next=${encodeURIComponent(opts.next)}`;
  return sendSignInEmail(opts.email, link, opts.forAdmin, opts.forTalent);
}
