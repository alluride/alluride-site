import "server-only";
import { SEEN_SECTIONS, type AdminCounts, type SeenSection } from "./admin-sections";
import { createAdminClient } from "./supabase/server";

/** When this admin last opened each tab. A tab with no record yet starts from now, so old entries never show as new. */
async function lastSeen(email: string): Promise<Record<SeenSection, string>> {
  const db = createAdminClient();
  const { data, error } = await db.from("admin_seen").select("section, seen_at").eq("email", email);
  if (error) throw new Error(`Could not load last-seen times: ${error.message}`);
  const seen = new Map(data.map((r) => [r.section as SeenSection, r.seen_at as string]));
  const now = new Date().toISOString();
  const missing = SEEN_SECTIONS.filter((s) => !seen.has(s));
  if (missing.length > 0) {
    await db
      .from("admin_seen")
      .upsert(missing.map((section) => ({ email, section, seen_at: now })), { onConflict: "email,section", ignoreDuplicates: true });
  }
  return Object.fromEntries(SEEN_SECTIONS.map((s) => [s, seen.get(s) ?? now])) as Record<SeenSection, string>;
}

/** The number on each admin tab. A count that fails shows as 0 rather than breaking the admin. */
export async function loadAdminCounts(adminEmail: string): Promise<AdminCounts> {
  const db = createAdminClient();
  const seen = await lastSeen(adminEmail.toLowerCase());
  const newRows = (table: string, section: SeenSection) =>
    db.from(table).select("*", { count: "exact", head: true }).gt("created_at", seen[section]);

  const [jobs, applications, companies, talent, leads, messages, subscribers, signups] = await Promise.all([
    // Imported or employer jobs waiting for Eric's review (same count as the Jobs page's Waiting tab)
    db.from("jobs").select("id", { count: "exact", head: true }).eq("status", "review").eq("kind", "opening").not("slug", "like", "skipped-%"),
    newRows("applications", "applications"),
    newRows("employer_sources", "companies"),
    newRows("talent_profiles", "talent"),
    newRows("leads", "leads"),
    newRows("messages", "messages").eq("status", "New"), // not spam
    newRows("subscribers", "subscribers"),
    db.rpc("count_signups_since", { since: seen.signups }),
  ]);
  const n = (name: string, r: { count?: number | null; error: { message: string } | null }) => {
    if (r.error) console.error(`Admin badge "${name}" failed: ${r.error.message}`);
    return r.count ?? 0;
  };
  return {
    jobs: n("jobs", jobs),
    applications: n("applications", applications),
    companies: n("companies", companies),
    talent: n("talent", talent),
    leads: n("leads", leads),
    messages: n("messages", messages),
    subscribers: n("subscribers", subscribers),
    signups: n("signups", { count: signups.data as number | null, error: signups.error }),
  };
}

/** Records that this admin just opened a tab. Returns when they'd opened it before, so the page can tag what's new. */
export async function markSeen(adminEmail: string, section: SeenSection): Promise<string> {
  const email = adminEmail.toLowerCase();
  const previous = (await lastSeen(email))[section];
  const { error } = await createAdminClient()
    .from("admin_seen")
    .upsert({ email, section, seen_at: new Date().toISOString() }, { onConflict: "email,section" });
  if (error) throw new Error(`Could not save last-seen time: ${error.message}`);
  return previous;
}
