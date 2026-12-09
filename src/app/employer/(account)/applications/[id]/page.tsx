import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getEmployerContext, ownsJob } from "@/lib/employer";
import { STATUSES, statusStyles } from "@/lib/sample-applications";
import { createAdminClient } from "@/lib/supabase/server";
import { saveApplicant } from "../../jobs/actions";
import { MatchDetails } from "@/components/MatchRating";
import { MATCH_COLUMNS, matchFromRow } from "@/lib/resume-match";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata = { title: "Applicant" };

export default async function EmployerApplicantPage({ params, searchParams }: PageProps<"/employer/applications/[id]">) {
  const ctx = await getEmployerContext();
  if (!ctx) redirect("/employer/sign-in");
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data: app } = await createAdminClient()
    .from("applications")
    .select(`id, job_id, name, email, phone, location, note, resume_filename, cover_letter_filename, status, private_notes, created_at, department, referred_by, profile_url, ${MATCH_COLUMNS}, job:jobs(title)`)
    .eq("id", id)
    .maybeSingle();
  // Only the employer who owns the job may see the application
  if (!app || !(await ownsJob(ctx, app.job_id))) notFound();
  const jobTitle = (app.job as unknown as { title: string } | null)?.title;
  const match = matchFromRow(app);

  return (
    <>
      <Link href={`/employer/jobs/${app.job_id}`} className="text-sm font-semibold underline">← Applicants for {jobTitle}</Link>
      {sp.saved && <p className="mt-4 rounded-2xl bg-lime px-5 py-3 font-semibold">✓ Saved.</p>}
      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">{app.name}</h1>
          <p className="mt-1 text-muted">Applied for {jobTitle} on {new Date(app.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric" })}</p>
          <dl className="mt-6 grid gap-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5 sm:grid-cols-3">
            <div><dt className="text-sm text-muted">Email</dt><dd className="break-all font-semibold"><a href={`mailto:${app.email}`} className="underline">{app.email}</a></dd></div>
            <div><dt className="text-sm text-muted">Phone</dt><dd className="font-semibold"><a href={`tel:${app.phone.replace(/[^\d+]/g, "")}`} className="underline">{app.phone}</a></dd></div>
            <div><dt className="text-sm text-muted">Location</dt><dd className="font-semibold">{app.location}</dd></div>
            {app.department && (
              <div><dt className="text-sm text-muted">Department</dt><dd className="font-semibold">{app.department}</dd></div>
            )}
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
              <p className="mt-2 whitespace-pre-line">{app.note}</p>
            </section>
          )}
          <section className="mt-6 flex flex-col gap-4 rounded-3xl bg-lavender p-6 sm:flex-row sm:items-center sm:justify-between">
            <div><h2 className="font-heading text-lg font-bold">Resume</h2><p className="text-sm text-muted">{app.resume_filename ?? "No resume attached (volunteer sign-up)"}</p></div>
            {app.resume_filename && <a href={`/employer/resume/${app.id}`} className="w-fit rounded-full bg-navy px-6 py-2.5 font-bold text-lime">Download resume</a>}
          </section>
          {match !== "pending" && (
            <section className="mt-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
              <MatchDetails match={match} />
            </section>
          )}
          {app.cover_letter_filename && (
            <section className="mt-4 flex flex-col gap-4 rounded-3xl bg-lavender p-6 sm:flex-row sm:items-center sm:justify-between">
              <div><h2 className="font-heading text-lg font-bold">Cover letter</h2><p className="text-sm text-muted">{app.cover_letter_filename}</p></div>
              <a href={`/employer/resume/${app.id}?file=cover`} className="w-fit rounded-full bg-navy px-6 py-2.5 font-bold text-lime">Download cover letter</a>
            </section>
          )}
        </div>
        <form action={saveApplicant} className="space-y-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
          <input type="hidden" name="id" value={app.id} />
          <fieldset>
            <legend className="font-heading text-lg font-bold">Status</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {STATUSES.map((s) => (
                <label key={s} className="cursor-pointer">
                  <input type="radio" name="status" value={s} defaultChecked={s === app.status} className="peer sr-only" />
                  <span className={`block rounded-full px-4 py-1.5 text-sm font-bold opacity-50 ring-2 ring-transparent peer-checked:opacity-100 peer-checked:ring-navy peer-focus-visible:outline-3 peer-focus-visible:outline-violet-ink ${statusStyles[s]}`}>{s}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block">
            <span className="font-heading text-lg font-bold">Private notes</span>
            <span className="block text-sm text-muted">Only your team sees these.</span>
            <textarea name="private_notes" rows={5} defaultValue={app.private_notes ?? ""} className="mt-2 w-full rounded-2xl border-2 border-navy/15 px-4 py-3 outline-none focus:border-violet-ink" />
          </label>
          <button type="submit" className="rounded-full bg-navy px-6 py-2.5 font-bold text-lime">Save</button>
        </form>
      </div>
    </>
  );
}
