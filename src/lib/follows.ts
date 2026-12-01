import "server-only";
import { button, esc, h1, layout, ORIGIN, sendBatch, small, textOf, type Email } from "./email";
import { createAdminClient } from "./supabase/server";

// Candidates follow companies (plans/follow-companies.md). Server-only: company_follows has no public access.

/** Company ids this person follows. */
export async function followedCompanyIds(userId: string) {
  const { data } = await createAdminClient().from("company_follows").select("company_id").eq("user_id", userId);
  return (data ?? []).map((r) => r.company_id as string);
}

export async function setFollow(user: { id: string; email: string }, companyId: string, follow: boolean) {
  const db = createAdminClient();
  if (!follow) {
    await db.from("company_follows").delete().eq("user_id", user.id).eq("company_id", companyId);
    return;
  }
  const { data: c } = await db.from("employer_sources").select("id").eq("id", companyId).maybeSingle();
  if (!c) return;
  await db.from("company_follows").upsert(
    { user_id: user.id, email: user.email.toLowerCase(), company_id: companyId },
    { onConflict: "user_id,company_id", ignoreDuplicates: true },
  );
}

/** Companies someone follows, for their profile page. */
export async function listFollows(userId: string) {
  const { data } = await createAdminClient()
    .from("company_follows")
    .select("company_id, emails, created_at, company:employer_sources(company_name, slug)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return (data ?? []).map((r) => {
    const c = (Array.isArray(r.company) ? r.company[0] : r.company) as { company_name: string; slug: string | null } | null;
    return { companyId: r.company_id as string, name: c?.company_name ?? "Company", slug: c?.slug ?? null, emails: r.emails as boolean };
  });
}

/** Follower counts per company id (admin and employer dashboard). */
export async function followerCounts(companyIds?: string[]) {
  let q = createAdminClient().from("company_follows").select("company_id");
  if (companyIds) q = q.in("company_id", companyIds);
  const { data } = await q;
  const counts = new Map<string, number>();
  for (const r of data ?? []) counts.set(r.company_id, (counts.get(r.company_id) ?? 0) + 1);
  return counts;
}

/** One-click unsubscribe from new-job emails (all of this person's follows; they keep following). */
export async function stopFollowEmails(token: string) {
  if (!/^[0-9a-f-]{36}$/i.test(token)) return false;
  const db = createAdminClient();
  const { data: row } = await db.from("company_follows").select("user_id").eq("email_token", token).maybeSingle();
  if (!row) return false;
  await db.from("company_follows").update({ emails: false }).eq("user_id", row.user_id);
  return true;
}

type DigestJob = { slug: string; title: string; company_name: string; source_id: string; city: string | null; state: string | null; workplace: string; date_posted: string };

/**
 * Daily: one email per person listing new jobs from the companies they follow.
 * Marketing email, so it needs a postal address (US CAN-SPAM): nothing sends until MAILING_ADDRESS is set.
 */
export async function sendFollowDigests() {
  const address = process.env.MAILING_ADDRESS?.trim();
  if (!address) return { sent: 0, note: "Not sent: add MAILING_ADDRESS." };
  const db = createAdminClient();
  const { data: follows } = await db
    .from("company_follows")
    .select("user_id, email, company_id, email_token, notified_through")
    .eq("emails", true);
  if (!follows?.length) return { sent: 0, note: "No followers with emails on." };

  const companyIds = [...new Set(follows.map((f) => f.company_id))];
  const oldest = follows.reduce((m, f) => (f.notified_through < m ? f.notified_through : m), follows[0].notified_through);
  const { data: jobs } = await db
    .from("jobs")
    .select("slug, title, company_name, source_id, city, state, workplace, date_posted")
    .eq("status", "active")
    .eq("kind", "opening")
    .eq("confidential", false)
    .in("source_id", companyIds)
    .gt("valid_through", new Date().toISOString())
    .gt("date_posted", oldest)
    .order("date_posted", { ascending: false });
  const byCompany = new Map<string, DigestJob[]>();
  for (const j of (jobs ?? []) as DigestJob[]) byCompany.set(j.source_id, [...(byCompany.get(j.source_id) ?? []), j]);

  // Group follows per person
  const people = new Map<string, typeof follows>();
  for (const f of follows) people.set(f.user_id, [...(people.get(f.user_id) ?? []), f]);

  const emails: Email[] = [];
  const notified: string[] = [];
  for (const [userId, fs] of people) {
    const fresh = fs.flatMap((f) => (byCompany.get(f.company_id) ?? []).filter((j) => j.date_posted > f.notified_through)).slice(0, 15);
    if (fresh.length === 0) continue;
    const token = fs[0].email_token;
    const list = fresh
      .map((j) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.45"><a href="${ORIGIN}/jobs/${esc(j.slug)}" style="color:#161616;font-weight:700">${esc(j.title)}</a><br><span style="color:#55555F;font-size:14px">${esc(j.company_name)} · ${esc(j.workplace === "Remote" ? "Remote" : [j.city, j.state].filter(Boolean).join(", "))}</span></p>`)
      .join("");
    const stop = `${ORIGIN}/api/follows/unsubscribe?token=${token}`;
    const html = layout(
      h1(`New ${fresh.length === 1 ? "job" : "jobs"} from companies you follow`) + list + button(`${ORIGIN}/talent/profile`, "Manage who you follow"),
      small(`You're getting this because you follow these companies on Alluride. <a href="${stop}" style="color:#55555F">Stop these emails</a>`) + small(esc(address)),
    );
    emails.push({
      to: fs[0].email,
      subject: fresh.length === 1 ? `${fresh[0].company_name} posted a new job` : `${fresh.length} new jobs from companies you follow`,
      html,
      text: textOf(html),
      headers: { "List-Unsubscribe": `<${stop}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
    });
    notified.push(userId);
  }
  const sent = emails.length ? await sendBatch(emails) : 0;
  if (notified.length) await db.from("company_follows").update({ notified_through: new Date().toISOString() }).in("user_id", notified);
  return { sent, note: `${sent} follower emails sent.` };
}
