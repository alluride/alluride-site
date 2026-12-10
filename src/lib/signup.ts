// How people join Alluride, and the marketing consent wording shown on every sign-in form.
// Saved on the account (Supabase user metadata) and listed in admin → Sign-ups.

/** Bump the version whenever the wording below changes, so each consent shows what the person saw. */
export const MARKETING_CONSENT_VERSION = "2026-12-09";
export const MARKETING_CONSENT_TEXT = "Send me news, updates and special offers from Alluride.";

export const SIGNUP_SOURCES = {
  "company-links": "Company links",
  follow: "Follow a company",
  talent: "Talent profile",
  employer: "Employer sign-in",
} as const;
export type SignupSource = keyof typeof SIGNUP_SOURCES;

export type Signup = { source: SignupSource; page?: string; marketing: boolean };

/** Reads the "marketing" checkbox from a form. */
export const wantsMarketing = (fd: FormData) => fd.get("marketing") === "yes";
