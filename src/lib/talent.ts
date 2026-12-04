import "server-only";
import { createAdminClient } from "./supabase/server";

// Talent Database, Phase A: people who CHOSE to let powersports employers find them.
// Consent-based only (see plans/recruiting-database.md). Server-only: talent_profiles has no public access.

import { APPLY_OPT_IN_TEXT, TALENT_CONSENT_TEXT, type Availability } from "./talent-fields";

/** What someone agreed to by ticking the apply form box: the box text plus the full profile terms. */
const APPLY_OPT_IN_CONSENT = `${APPLY_OPT_IN_TEXT} ${TALENT_CONSENT_TEXT}`;
export { AVAILABILITY, APPLY_OPT_IN_TEXT, CERTIFICATIONS, TALENT_CONSENT_TEXT, type Availability } from "./talent-fields";

export type TalentProfile = {
  id: string;
  user_id: string | null;
  email: string;
  full_name: string;
  phone: string | null;
  headline: string | null;
  roles: string[];
  years_experience: number | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  willing_to_relocate: boolean;
  brands: string[];
  certifications: string[];
  has_endorsement: boolean | null;
  has_own_tools: boolean | null;
  availability: Availability | null;
  pay_min: number | null;
  pay_unit: "HOUR" | "YEAR" | null;
  resume_path: string | null;
  resume_filename: string | null;
  skills: string[];
  summary: string | null;
  summary_approved: boolean;
  wants_next: string | null;
  other_role: string | null;
  profile_link: string | null;
  hidden_company_ids: string[];
  hidden_domains: string[];
  ai_filled_at: string | null;
  visible: boolean;
  admin_hidden: boolean;
  source: "profile" | "application";
  consent_at: string;
  created_at: string;
  updated_at: string;
};

export const TALENT_COLUMNS =
  "id, user_id, email, full_name, phone, headline, roles, years_experience, city, state, postal_code, willing_to_relocate, brands, certifications, has_endorsement, has_own_tools, availability, pay_min, pay_unit, resume_path, resume_filename, skills, summary, summary_approved, wants_next, other_role, profile_link, hidden_company_ids, hidden_domains, ai_filled_at, visible, admin_hidden, source, consent_at, created_at, updated_at";

/**
 * The signed-in person's talent profile. A profile made from the apply form has no user yet;
 * the first time they sign in with the same email, it's linked to their login.
 */
export async function getTalentForUser(user: { id: string; email?: string | null }): Promise<TalentProfile | null> {
  const db = createAdminClient();
  const { data: mine } = await db.from("talent_profiles").select(TALENT_COLUMNS).eq("user_id", user.id).maybeSingle();
  if (mine) return mine as TalentProfile;
  const email = user.email?.toLowerCase();
  if (!email) return null;
  const { data: byEmail } = await db.from("talent_profiles").select(TALENT_COLUMNS).eq("email", email).is("user_id", null).maybeSingle();
  if (!byEmail) return null;
  await db.from("talent_profiles").update({ user_id: user.id }).eq("id", (byEmail as TalentProfile).id);
  return { ...(byEmail as TalentProfile), user_id: user.id };
}

/** "Denver, CO" → { city: "Denver", state: "CO" } (state only when it's a 2-letter code). */
export function splitLocation(location: string) {
  const [city, state] = location.split(",").map((s) => s.trim());
  return { city: city || null, state: state && /^[A-Za-z]{2}$/.test(state) ? state.toUpperCase() : null };
}

/** Comma- or line-separated text → clean list (max n items, each up to 60 characters). */
export const toList = (s: string, n = 15) =>
  [...new Set(s.split(/[,\n]/).map((x) => x.trim().slice(0, 60)).filter(Boolean))].slice(0, n);

/**
 * The apply form's opt-in box: creates a talent profile from the application (name, contact, location,
 * a copy of the resume). Does nothing if that email already has a profile. Returns true if one was made.
 */
export async function addTalentFromApplication(a: {
  email: string; name: string; phone: string; location: string; resumePath: string | null; resumeFilename: string | null;
}) {
  const db = createAdminClient();
  const email = a.email.toLowerCase();
  const { data: existing } = await db.from("talent_profiles").select("id").eq("email", email).maybeSingle();
  if (existing) return false;
  // Own copy of the resume, so deleting old applications never removes it from the profile
  let resume_path: string | null = null;
  if (a.resumePath) {
    const ext = a.resumePath.split(".").pop();
    const copyTo = `talent/${crypto.randomUUID()}.${ext}`;
    const { error } = await db.storage.from("resumes").copy(a.resumePath, copyTo);
    if (!error) resume_path = copyTo;
  }
  const { city, state } = splitLocation(a.location);
  const { error } = await db.from("talent_profiles").insert({
    email,
    full_name: a.name,
    phone: a.phone || null,
    city,
    state,
    resume_path,
    resume_filename: resume_path ? a.resumeFilename : null,
    source: "application",
    consent_text: APPLY_OPT_IN_CONSENT,
  });
  if (error) {
    console.error("Talent profile from application failed", error.message);
    if (resume_path) await db.storage.from("resumes").remove([resume_path]);
    return false;
  }
  return true;
}

export type HideableCompany = { id: string; name: string; location: string | null };

/** Alluride's Companies list, for "Companies that can't see your profile" (names only, A to Z). */
export async function listHideableCompanies(): Promise<HideableCompany[]> {
  const { data } = await createAdminClient()
    .from("employer_sources")
    .select("id, company_name, location")
    .order("company_name");
  return (data ?? []).map((c) => ({ id: c.id as string, name: c.company_name as string, location: (c.location as string | null) ?? null }));
}

/** Tidies a typed company website to a bare domain ("https://www.Shop.com/x" -> "shop.com"); "" if it isn't one. */
export function toDomain(raw: string): string {
  const t = raw.trim().toLowerCase();
  if (!t || /\s/.test(t)) return "";
  try {
    const host = new URL(/^https?:\/\//.test(t) ? t : `https://${t}`).hostname.replace(/^www\./, "");
    return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) && host.length <= 100 ? host : "";
  } catch {
    return "";
  }
}
