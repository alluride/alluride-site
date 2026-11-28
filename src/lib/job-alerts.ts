import "server-only";
import { button, esc, h1, layout, ORIGIN, p, sendBatch, sendEmail, small, textOf, type Email } from "./email";
import { createAdminClient } from "./supabase/server";

/*
 * Weekly job alerts (marketing email): double opt-in, one-click unsubscribe, and a postal address in
 * every email (US CAN-SPAM). Alerts don't send until MAILING_ADDRESS is set.
 */

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 200;

/** Starts a subscription and emails a confirmation link. Returns where to send the visitor. */
export async function subscribe(email: string): Promise<"check" | "already" | "invalid"> {
  if (!isEmail(email)) return "invalid";
  const db = createAdminClient();
  const { data: existing } = await db.from("subscribers").select("status, token, created_at").eq("email", email).maybeSingle();
  if (existing?.status === "active") return "already";

  let token = existing?.token as string | undefined;
  if (!existing) {
    const { data } = await db.from("subscribers").insert({ email }).select("token").single();
    token = data?.token;
  } else {
    // pending or unsubscribed: start over (new token, pending)
    const { data } = await db
      .from("subscribers")
      .update({ status: "pending", token: crypto.randomUUID(), unsubscribed_at: null })
      .eq("email", email)
      .select("token")
      .single();
    token = data?.token;
  }
  if (!token) return "invalid";

  const html = layout(
    h1("Confirm your Alluride job alerts") +
      p("One click and you'll get one short email a week with new motorcycle and powersports jobs.") +
      button(`${ORIGIN}/alerts?confirm=${token}`, "Yes, send me job alerts") +
      small("Didn't sign up? Ignore this email and you won't hear from us."),
  );
  await sendEmail({ to: email, subject: "Confirm your Alluride job alerts", html, text: textOf(html) });
  return "check";
}

export async function confirmSubscription(token: string) {
  if (!/^[0-9a-f-]{36}$/i.test(token)) return false;
  const { data } = await createAdminClient()
    .from("subscribers")
    .update({ status: "active", confirmed_at: new Date().toISOString() })
    .eq("token", token)
    .neq("status", "unsubscribed")
    .select("id");
  return (data ?? []).length > 0;
}

export async function unsubscribe(token: string) {
  if (!/^[0-9a-f-]{36}$/i.test(token)) return false;
  const { data } = await createAdminClient()
    .from("subscribers")
    .update({ status: "unsubscribed", unsubscribed_at: new Date().toISOString() })
    .eq("token", token)
    .select("id");
  return (data ?? []).length > 0;
}

type AlertJob = {
  slug: string; title: string; company_name: string; city: string | null; state: string | null; workplace: string;
  salary_min: number | null; salary_max: number | null; salary_unit: string | null; featured_until: string | null;
};

const pay = (j: AlertJob) => {
  if (j.salary_min == null) return "";
  const f = (n: number) => (j.salary_unit === "HOUR" ? `$${Number.isInteger(+n) ? n : (+n).toFixed(2)}` : `$${Math.round(n / 1000)}K`);
  const range = j.salary_max && +j.salary_max !== +j.salary_min ? `${f(j.salary_min)} – ${f(j.salary_max)}` : f(j.salary_min);
  return ` · ${range}${j.salary_unit === "HOUR" ? "/hr" : "/yr"}`;
};

/** Sends this week's alert to every active subscriber. Returns a short report. */
export async function sendWeeklyAlerts() {
  const address = process.env.MAILING_ADDRESS?.trim();
  if (!address) return { sent: 0, note: "Not sent: add MAILING_ADDRESS (a postal address is required in marketing emails)." };

  const db = createAdminClient();
  const since = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const { data: jobs } = await db
    .from("jobs")
    .select("slug, title, company_name, city, state, workplace, salary_min, salary_max, salary_unit, featured_until")
    .eq("status", "active")
    .eq("kind", "opening")
    .eq("is_sample", false)
    .gt("valid_through", new Date().toISOString())
    .gt("date_posted", since)
    .order("date_posted", { ascending: false })
    .limit(40);
  const list = ((jobs ?? []) as AlertJob[])
    .sort((a, b) => Number(!!b.featured_until && new Date(b.featured_until) > new Date()) - Number(!!a.featured_until && new Date(a.featured_until) > new Date()))
    .slice(0, 12);
  if (list.length === 0) return { sent: 0, note: "No new jobs this week, so no alert was sent." };

  const { data: subs } = await db.from("subscribers").select("email, token").eq("status", "active");
  if (!subs?.length) return { sent: 0, note: "No confirmed subscribers yet." };

  const jobsHtml = list
    .map(
      (j) =>
        `<p style="margin:0 0 14px;font-size:16px;line-height:1.45"><a href="${ORIGIN}/jobs/${esc(j.slug)}" style="color:#220F4F;font-weight:700">${esc(j.title)}</a><br><span style="color:#5b5470;font-size:14px">${esc(j.company_name)} · ${esc(j.workplace === "Remote" ? "Remote" : [j.city, j.state].filter(Boolean).join(", "))}${esc(pay(j))}</span></p>`,
    )
    .join("");
  const subject = `${list.length} new motorcycle & powersports ${list.length === 1 ? "job" : "jobs"} this week`;

  const emails: Email[] = subs.map((s) => {
    const unsub = `${ORIGIN}/alerts?unsubscribe=${s.token}`;
    const html = layout(
      h1("New jobs on Alluride this week") + jobsHtml + button(`${ORIGIN}/jobs`, "See all jobs"),
      small(`You're getting this because you signed up for Alluride job alerts. <a href="${unsub}" style="color:#5b5470">Unsubscribe</a>`) +
        small(esc(address)),
    );
    return {
      to: s.email,
      subject,
      html,
      text: textOf(html),
      headers: {
        "List-Unsubscribe": `<${ORIGIN}/api/alerts/unsubscribe?token=${s.token}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    };
  });
  const sent = await sendBatch(emails);
  await db.from("subscribers").update({ last_sent_at: new Date().toISOString() }).eq("status", "active");
  return { sent, note: `${list.length} jobs to ${sent} of ${subs.length} subscribers.` };
}

