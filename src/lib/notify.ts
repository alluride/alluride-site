import "server-only";
import { GENERAL_PREFIX } from "./general-applications";
import { MATCH_COLUMNS, matchFromRow, type Match } from "./resume-match";
import { createAdminClient } from "./supabase/server";
import { button, details, esc, h1, layout, ORIGIN, p, sendEmail, small, textOf } from "./email";

/*
 * Alluride's transactional emails (sent because someone did something, not marketing).
 * Every function here is safe to call in the background: it never throws.
 */

const adminEmails = () =>
  (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim()).filter(Boolean);

/** Emails of everyone on an employer's account. */
async function employerEmails(employerId: string) {
  const db = createAdminClient();
  const { data: members } = await db.from("employer_members").select("user_id").eq("employer_id", employerId);
  const emails: string[] = [];
  for (const m of members ?? []) {
    const { data } = await db.auth.admin.getUserById(m.user_id);
    if (data.user?.email) emails.push(data.user.email);
  }
  return emails;
}

function send(to: string | string[], subject: string, content: string, opts: { replyTo?: string } = {}) {
  const html = layout(content);
  return sendEmail({ to, subject, html, text: textOf(html), replyTo: opts.replyTo });
}

/** Resume match block for emails: level, one-line summary, and (for the applicant) the reasons. */
function matchHtml(m: Match, withReasons: boolean) {
  if (!m.level) return "";
  const items = (title: string, list: string[], mark: string) =>
    list.length ? p(`<strong>${title}</strong><br>${list.map((x) => `${mark} ${esc(x)}`).join("<br>")}`) : "";
  return (
    p(`<strong>Resume match: ${m.level}</strong>${m.summary ? `<br>${esc(m.summary)}` : ""}`) +
    (withReasons ? items("What fits", m.strengths, "✓") + items("Not shown in the resume", m.gaps, "–") : "")
  );
}

/** After someone applies: a confirmation to them, and an alert to the employer (or to Eric for imported jobs). */
export async function notifyApplication(applicationId: string) {
  try {
    const db = createAdminClient();
    const { data: a } = await db
      .from("applications")
      .select(`id, name, email, phone, location, note, department, referred_by, profile_url, ${MATCH_COLUMNS}, job:jobs(id, slug, kind, title, company_name, city, state, employer_id)`)
      .eq("id", applicationId)
      .maybeSingle();
    if (!a) return;
    const job = (Array.isArray(a.job) ? a.job[0] : a.job) as {
      id: string; slug: string; kind: string; title: string; company_name: string; city: string | null; state: string | null; employer_id: string | null;
    };
    const general = job.kind === "general";
    const what = general ? `a general application at ${job.company_name}` : `${job.title} at ${job.company_name}`;
    const first = a.name.split(" ")[0];
    const onAlluride = !!job.employer_id;
    const rating = matchFromRow(a);
    const match = rating === "pending" ? null : rating;

    // 1) Confirmation to the applicant
    await send(
      a.email,
      `We got your application: ${general ? job.company_name : job.title}`,
      h1(`Thanks, ${first}! Your application is in.`) +
        p(`You applied for <strong>${esc(what)}</strong>${a.department ? ` (${esc(a.department)})` : ""}.`) +
        p(
          onAlluride
            ? `${esc(job.company_name)} reviews applications in their Alluride dashboard and will contact you directly if it's a fit.`
            : `We'll pass your application to ${esc(job.company_name)}'s hiring team within 2 business days. They'll contact you directly if it's a fit.`,
        ) +
        (match?.level
          ? matchHtml(match, true) +
            small("This rating is an automatic comparison of your resume with the job posting. Your application is sent whatever the rating, and the hiring team makes every decision.")
          : "") +
        button(`${ORIGIN}/jobs`, "Browse more jobs") +
        small("You're getting this because you applied on Alluride. Questions? Just reply to this email."),
    );

    // 2) Alert to whoever reviews it
    const rows: [string, string][] = [
      ["Applied for", what],
      ["Name", a.name],
      ["Location", a.location],
      ...(a.department ? [["Department", a.department] as [string, string]] : []),
      ...(a.referred_by ? [["Referred by", a.referred_by] as [string, string]] : []),
    ];
    if (onAlluride) {
      const to = await employerEmails(job.employer_id!);
      if (to.length) {
        await send(
          to,
          `New applicant: ${a.name} for ${general ? "your general application" : job.title}`,
          h1(`You have a new applicant`) +
            details(rows) +
            (match ? matchHtml(match, false) : "") +
            p("Their contact details, note and any files they attached are waiting in your Alluride dashboard.") +
            button(`${ORIGIN}/employer/applications/${a.id}`, "View application") +
            small("You're getting this because your company posts jobs on Alluride."),
        );
      }
    } else if (adminEmails().length) {
      await send(
        adminEmails(),
        `New application to forward: ${a.name} → ${job.company_name}`,
        h1(`New application to forward`) +
          details([...rows, ["Email", a.email], ["Phone", a.phone]]) +
          (match ? matchHtml(match, true) : "") +
          p(`${esc(job.company_name)} isn't on Alluride yet, so forward this within 2 business days.`) +
          button(`${ORIGIN}/admin/applications/${a.id}`, "Open in admin"),
      );
    }
  } catch (err) {
    console.error("notifyApplication failed:", (err as Error).message);
  }
}

/** When an employer's job goes live (after payment, Unlimited, a free volunteer post, or Eric's review). */
export async function notifyJobLive(jobId: string) {
  try {
    const db = createAdminClient();
    const { data: j } = await db.from("jobs").select("slug, title, employer_id, status, valid_through").eq("id", jobId).maybeSingle();
    if (!j?.employer_id || j.status !== "active") return;
    const to = await employerEmails(j.employer_id);
    if (!to.length) return;
    const until = new Date(j.valid_through).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    await send(
      to,
      `Your job is live: ${j.title}`,
      h1(`${j.title} is live on Alluride`) +
        p(`Your listing is now on the Alluride job board and in matching category and location pages. It runs until <strong>${esc(until)}</strong>.`) +
        p("We'll email you each time someone applies.") +
        button(`${ORIGIN}/jobs/${j.slug}`, "View your listing") +
        small(`Manage it any time in your <a href="${ORIGIN}/employer" style="color:#55555F">employer dashboard</a>.`),
    );
  } catch (err) {
    console.error("notifyJobLive failed:", (err as Error).message);
  }
}

/** Sign-in link email (employers and admin). */
export async function sendSignInEmail(to: string, link: string, forAdmin = false, forTalent = false) {
  return send(
    to,
    forAdmin ? "Your Alluride admin sign-in link" : "Your Alluride sign-in link",
    h1("Sign in to Alluride") +
      p(forAdmin ? "Click below to sign in to the Alluride admin." : forTalent ? "Click below to sign in to Alluride." : "Click below to sign in to your Alluride employer account.") +
      button(link, "Sign in") +
      small("This link works once and expires in 1 hour. If you didn't ask for it, you can ignore this email."),
  );
}

/** Sent when someone ticks "let other employers find me" on the apply form. */
export async function notifyTalentWelcome(to: string, firstName: string) {
  try {
    await send(
      to,
      "Your Alluride talent profile is started",
      h1(`You're in, ${esc(firstName)}!`) +
        p("You asked us to let other powersports employers find you, so we started a free talent profile with your name, location and resume.") +
        p("Add the jobs you want, your experience, brands and certifications so employers can see what you're great at. Your contact details and resume stay private until you accept an introduction.") +
        button(`${ORIGIN}/talent`, "Finish my profile") +
        small("Changed your mind? Sign in with this email to hide or delete your profile anytime, or just reply to this email."),
    );
  } catch (err) {
    console.error("notifyTalentWelcome failed:", (err as Error).message);
  }
}

/** Contact, Report a job and Remove my info messages: tell Eric. */
export async function notifyMessage(m: { kind: string; name: string | null; email: string | null; topic: string | null; message: string }) {
  try {
    const to = adminEmails();
    if (!to.length) return;
    const label = m.kind === "report" ? "Job report" : m.kind === "removal" ? "Removal request" : "Contact message";
    await send(
      to,
      `${label}${m.topic ? `: ${m.topic}` : ""}`,
      h1(`New ${label.toLowerCase()}`) +
        details([
          ["From", [m.name, m.email].filter(Boolean).join(" · ") || "Not given"],
          ...(m.topic ? [["Topic", m.topic] as [string, string]] : []),
        ]) +
        p(esc(m.message).replace(/\n/g, "<br>")) +
        button(`${ORIGIN}/admin/messages`, "Open messages"),
      { replyTo: m.email ?? undefined },
    );
  } catch (err) {
    console.error("notifyMessage failed:", (err as Error).message);
  }
}

/** Link to a general application page from its job slug. */
export const generalApplyUrl = (slug: string) => `${ORIGIN}/companies/${slug.replace(GENERAL_PREFIX, "")}/apply`;

/**
 * Daily: emails Eric once about general applications that expire within 7 days (or already expired
 * without a reminder), so he can renew them in admin → Companies. Returns how many were included.
 */
export async function remindExpiringGeneralApplications() {
  const db = createAdminClient();
  const soon = new Date(Date.now() + 7 * 86_400_000).toISOString();
  const { data } = await db
    .from("jobs")
    .select("id, company_name, valid_through")
    .eq("kind", "general")
    .eq("status", "active")
    .lt("valid_through", soon)
    .is("reminder_sent_at", null)
    .order("valid_through");
  const list = data ?? [];
  const to = adminEmails();
  if (!list.length || !to.length) return 0;

  const now = Date.now();
  const rows: [string, string][] = list.map((j) => {
    const end = new Date(j.valid_through);
    const days = Math.ceil((end.getTime() - now) / 86_400_000);
    const when = end.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return [j.company_name, days <= 0 ? `expired ${when}` : `expires ${when} (${days} ${days === 1 ? "day" : "days"})`];
  });
  const ok = await send(
    to,
    `${list.length} general ${list.length === 1 ? "application expires" : "applications expire"} soon`,
    h1("General applications to renew") +
      p("These companies' \"Send your resume\" pages are about to come down from Alluride:") +
      details(rows) +
      p('To keep one up, open the company in admin Companies, then <strong>General application → Save &amp; renew 90 days</strong>. If they\'re no longer taking resumes, you can let it expire.') +
      button(`${ORIGIN}/admin/companies`, "Open Companies"),
  );
  if (ok) await db.from("jobs").update({ reminder_sent_at: new Date().toISOString() }).in("id", list.map((j) => j.id));
  return ok ? list.length : 0;
}
