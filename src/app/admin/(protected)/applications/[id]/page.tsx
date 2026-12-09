import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { appliedFor, appliedForHref, forwardDeadline, getApplication, needsForwarding } from "@/lib/admin-data";
import { getAdmin } from "@/lib/supabase/auth";
import { MatchDetails } from "@/components/MatchRating";
import { matchFromRow } from "@/lib/resume-match";
import { rateNow } from "./actions";
import { ManageForm } from "./ManageForm";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata = { title: "Application" };

export default async function AdminApplicationPage({ params }: PageProps<"/admin/applications/[id]">) {
  if (!(await getAdmin())) redirect("/admin/login");
  const { id } = await params;
  const app = /^[0-9a-f-]{36}$/i.test(id) ? await getApplication(id) : null;
  if (!app) notFound();

  const forwardable = !app.job.employer_id; // employer isn't on Alluride yet, so Eric forwards it
  const due = forwardDeadline(app.created_at);
  const match = matchFromRow(app);
  // Rating applies to job openings with a resume (not general applications or volunteer sign-ups)
  const rateable = !!app.resume_filename && app.job.kind !== "general";

  return (
    <>
      <Link href="/admin" className="text-sm font-semibold underline">← All applications</Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_400px]">
        <div>
          <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">{app.name}</h1>
          <p className="mt-1 text-muted">
            Applied for{" "}
            <Link href={appliedForHref(app)} className="font-semibold text-navy underline">{appliedFor(app)}</Link> at{" "}
            {app.job.company_name} on{" "}
            {new Date(app.created_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
          </p>

          {needsForwarding(app) && (
            <div className="mt-5 rounded-3xl bg-lime p-5">
              <p className="font-heading text-lg font-bold">Forward this to {app.job.company_name}</p>
              <p className="mt-1">
                Promised by {due.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}.
                Download the resume, send it with the candidate&apos;s details to their hiring team, then tick
                &quot;Forwarded&quot;.
              </p>
              <p className="mt-2 text-sm">
                {app.job.external_apply_url && (
                  <a href={app.job.external_apply_url} target="_blank" rel="noopener nofollow" className="font-semibold underline">
                    Original job posting<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
                {app.job.external_apply_url && app.job.company_website && " · "}
                {app.job.company_website && (
                  <a href={app.job.company_website} target="_blank" rel="noopener nofollow" className="font-semibold underline">
                    Company website<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </p>
            </div>
          )}

          <dl className="mt-6 grid gap-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5 sm:grid-cols-3">
            <div>
              <dt className="text-sm text-muted">Email</dt>
              <dd className="break-all font-semibold"><a href={`mailto:${app.email}`} className="underline">{app.email}</a></dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Phone</dt>
              <dd className="font-semibold"><a href={`tel:${app.phone.replace(/[^\d+]/g, "")}`} className="underline">{app.phone}</a></dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Location</dt>
              <dd className="font-semibold">{app.location}</dd>
            </div>
            {app.profile_url && /^https?:\/\//.test(app.profile_url) && (
              <div className="sm:col-span-2">
                <dt className="text-sm text-muted">Link</dt>
                <dd className="break-all font-semibold">
                  <a href={app.profile_url} target="_blank" rel="noopener nofollow ugc" className="underline">{app.profile_url.replace(/^https?:\/\/(www\.)?/, "")}</a>
                </dd>
              </div>
            )}
            {app.referred_by && (
              <div>
                <dt className="text-sm text-muted">Referred by</dt>
                <dd className="font-semibold">{app.referred_by}</dd>
              </div>
            )}
          </dl>

          {app.note && (
            <section className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
              <h2 className="font-heading text-lg font-bold">Note from {app.name.split(" ")[0]}</h2>
              <p className="mt-2 whitespace-pre-line text-[17px] leading-relaxed">{app.note}</p>
            </section>
          )}

          <section className="mt-6 flex flex-col gap-4 rounded-3xl bg-lavender p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-heading text-lg font-bold">Resume</h2>
              <p className="text-sm text-muted">{app.resume_filename ?? "No resume attached (volunteer sign-up)"}</p>
            </div>
            {app.resume_filename && (
              <a href={`/admin/resume/${app.id}`} className="w-fit rounded-full bg-navy px-6 py-2.5 font-bold text-lime hover:bg-navy/90">
                Download resume
              </a>
            )}
          </section>
          {rateable && (
            <section className="mt-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
              {match === "pending" ? (
                <p className="text-muted">Not rated yet.</p>
              ) : (
                <MatchDetails match={match} />
              )}
              <form action={rateNow} className="mt-3">
                <input type="hidden" name="id" value={app.id} />
                <button type="submit" className="text-sm font-semibold underline">
                  {match === "pending" ? "Rate now" : "Rate again"}
                </button>
              </form>
            </section>
          )}
          {app.cover_letter_filename && (
            <section className="mt-4 flex flex-col gap-4 rounded-3xl bg-lavender p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-heading text-lg font-bold">Cover letter</h2>
                <p className="text-sm text-muted">{app.cover_letter_filename}</p>
              </div>
              <a href={`/admin/resume/${app.id}?file=cover`} className="w-fit rounded-full bg-navy px-6 py-2.5 font-bold text-lime hover:bg-navy/90">
                Download cover letter
              </a>
            </section>
          )}
        </div>

        <ManageForm
          id={app.id}
          status={app.status}
          privateNotes={app.private_notes}
          forwardedAt={app.forwarded_at}
          forwardedNote={app.forwarded_note}
          showForwarding={forwardable}
        />
      </div>
    </>
  );
}
