import "server-only";
import { isAdminEmail } from "./supabase/auth";
import { createAdminClient } from "./supabase/server";
import { SIGNUP_SOURCES, type SignupSource } from "./signup";

export type SignupRow = {
  email: string;
  joined: string;
  lastSignIn: string | null;
  type: "Admin" | "Employer" | "Job seeker";
  via: string;
  page: string | null;
  follows: number;
  hasProfile: boolean;
  /** When they ticked the marketing box (null = not given). */
  marketingAt: string | null;
};

/** Everyone with an Alluride account, newest first (admin → Sign-ups). */
export async function loadSignups(): Promise<SignupRow[]> {
  const db = createAdminClient();
  const users: { id: string; email?: string; created_at: string; last_sign_in_at?: string; user_metadata?: Record<string, unknown> }[] = [];
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    users.push(...data.users);
    if (data.users.length < 1000) break;
  }
  const [members, profiles, follows] = await Promise.all([
    db.from("employer_members").select("user_id"),
    db.from("talent_profiles").select("user_id").not("user_id", "is", null),
    db.from("company_follows").select("user_id"),
  ]);
  const employerIds = new Set((members.data ?? []).map((r) => r.user_id));
  const profileIds = new Set((profiles.data ?? []).map((r) => r.user_id));
  const followCount = new Map<string, number>();
  for (const r of follows.data ?? []) followCount.set(r.user_id, (followCount.get(r.user_id) ?? 0) + 1);

  return users
    .filter((u) => u.email)
    .map((u) => {
      const meta = u.user_metadata ?? {};
      const source = meta.signup_source as SignupSource | undefined;
      const consent = meta.marketing_consent as { at?: string } | undefined;
      const type = isAdminEmail(u.email) ? "Admin" : employerIds.has(u.id) ? "Employer" : "Job seeker";
      return {
        email: u.email!,
        joined: u.created_at,
        lastSignIn: u.last_sign_in_at ?? null,
        type,
        via: source && SIGNUP_SOURCES[source] ? SIGNUP_SOURCES[source] : "Before tracking began",
        page: typeof meta.signup_page === "string" ? meta.signup_page : null,
        follows: followCount.get(u.id) ?? 0,
        hasProfile: profileIds.has(u.id),
        marketingAt: consent?.at ?? null,
      } satisfies SignupRow;
    })
    .sort((a, b) => b.joined.localeCompare(a.joined));
}

/** Spreadsheet (CSV) of the rows, for Excel / Google Sheets / a future HubSpot import. */
export function signupsCsv(rows: SignupRow[]) {
  const cell = (v: string | number | boolean | null) => {
    const s = v === null ? "" : String(v);
    // Quote everything; neutralize spreadsheet formulas
    return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  };
  const head = ["Email", "Account type", "Joined", "Last sign-in", "Signed up via", "From page", "Follows", "Talent profile", "Marketing emails OK", "Marketing consent date"];
  const lines = rows.map((r) => [
    r.email, r.type, r.joined.slice(0, 10), r.lastSignIn?.slice(0, 10) ?? null, r.via, r.page, r.follows,
    r.hasProfile ? "Yes" : "No", r.marketingAt ? "Yes" : "No", r.marketingAt?.slice(0, 10) ?? null,
  ].map(cell).join(","));
  return [head.map(cell).join(","), ...lines].join("\r\n");
}

/** How many accounts joined in the last 7 days. */
export function joinedThisWeek(rows: SignupRow[]) {
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
  return rows.filter((r) => r.joined >= weekAgo).length;
}
