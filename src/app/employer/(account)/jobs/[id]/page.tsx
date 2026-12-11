import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getEmployerContext, nowMs } from "@/lib/employer";
import { statusStyles, STATUSES } from "@/lib/sample-applications";
import { createAdminClient } from "@/lib/supabase/server";
import { closeJob } from "../actions";
import { ConfettiBurst } from "@/components/Confetti";
import { MatchBadge } from "@/components/MatchRating";
import { MATCH_LEVELS } from "@/lib/resume-match";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata = { title: "Job" };

const PLAN_NAMES: Record<string, string> = { single: "Single Post", featured: "Featured Post", extended: "120-Day Post", unlimited: "Unlimited", volunteer: "Volunteer Post (free)" };

export default async function EmployerJobPage({ params, searchParams }: PageProps<"/employer/jobs/[id]">) {
  const ctx = await getEmployerContext();
  if (!ctx) redirect("/employer/sign-in");
  const { id } = await params;
  const sp = await searchParams;
  const db = createAdminClient();
  const { data: job } = await db.from("jobs").select("*").eq("id", id).eq("employer_id", ctx.employer.id).maybeSingle();
  if (!job) notFound();
  const [{ data: apps }, { data: views }] = await Promise.all([
    db.from("applications").select("id, name, location, note, status, created_at, match_level").eq("job_id", id).order("created_at", { ascending: false }),
    db.from("job_views").select("views").eq("job_id", id),
  ]);
  const totalViews = (views ?? []).reduce((s, v) => s + v.views, 0);
  const now = nowMs();
  const live = job.status === "active" && new Date(job.valid_through).getTime() > now;
  const daysLeft = Math.max(0, Math.ceil((new Date(job.valid_through).getTime() - now) / 86_400_000));
  const filter = typeof sp.status === "string" && (STATUSES as readonly string[]).includes(sp.status) ? sp.status : "All";
  const filtered = filter === "All" ? apps ?? [] : (apps ?? []).filter((a) => a.status === filter);
  // "Applicants ranked for you": best resume match first (Strong, Possible, Weak, then unrated), newest first within each.
  const sort = sp.sort === "newest" ? "newest" : "match";
  const rank = (l: string | null) => { const i = MATCH_LEVELS.indexOf(l as (typeof MATCH_LEVELS)[number]); return i === -1 ? 3 : i; };
  const shown = sort === "match" ? [...filtered].sort((a, b) => rank(a.match_level) - rank(b.match_level)) : filtered;
  const qs = (next: { status?: string; sort?: string }) => {
    const q = new URLSearchParams();
    const st = next.status ?? filter;
    const so = next.sort ?? sort;
    if (st !== "All") q.set("status", st);
    if (so === "newest") q.set("sort", "newest");
    const str = q.toString();
    return `/employer/jobs/${id}${str ? `?${str}` : ""}`;
  };

  return (
    <>
      <Link href="/employer" className="text-sm font-semibold underline">← All my jobs</Link>
      {sp.published && (
        <p className="mt-4 rounded-2xl bg-lime px-5 py-3 font-semibold">
          <ConfettiBurst clearParam="published" />
          {(() => {
            // Free volunteer posts and Unlimited subscribers didn't pay for this listing, so don't say "Payment received".
            const checking = "Our team is checking your listing and will publish it shortly, usually within one business day.";
            if (job.plan === "volunteer") return job.status === "active" ? "✓ Your volunteer post is live!" : `✓ Volunteer post received. ${checking}`;
            const lead = job.plan === "unlimited" ? "✓ Posted with your Unlimited plan." : "✓ Payment received.";
            return job.status === "active" ? `${lead} Your job is live!` : `${lead} ${checking}`;
          })()}
        </p>
      )}
      {sp.saved && <p className="mt-4 rounded-2xl bg-lime px-5 py-3 font-semibold">✓ Changes saved.</p>}
      {sp.closed && <p className="mt-4 rounded-2xl bg-lavender px-5 py-3 font-semibold">This job is closed and no longer shown on Alluride.</p>}

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">{job.title}</h1>
          <p className="mt-1 text-muted">
            {job.workplace === "Remote" ? "Remote" : [job.city, job.state].filter(Boolean).join(", ")}
            {job.plan && ` · ${PLAN_NAMES[job.plan]}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {live && <Link href={`/jobs/${job.slug}`} className="rounded-full border-2 border-navy px-5 py-2 text-sm font-bold hover:bg-navy hover:text-white">View public listing</Link>}
          {job.status === "draft" && <Link href={`/employer/jobs/${id}/publish`} className="rounded-full bg-lime px-5 py-2 text-sm font-bold text-navy">Choose a plan &amp; publish</Link>}
          {job.status !== "removed" && <Link href={`/employer/jobs/${id}/edit`} className="rounded-full border-2 border-navy px-5 py-2 text-sm font-bold hover:bg-navy hover:text-white">Edit</Link>}
          {live && (
            <form action={closeJob}>
              <input type="hidden" name="id" value={id} />
              <button type="submit" className="rounded-full px-5 py-2 text-sm font-bold text-red-700 underline">Close job</button>
            </form>
          )}
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ["Status", live ? "Live" : job.status === "review" ? "Being checked" : job.status === "draft" ? "Not published" : job.status === "active" ? "Expired" : "Closed"],
          ["Views", totalViews],
          ["Applications", (apps ?? []).length],
          ["Days left", live ? daysLeft : "—"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5">
            <dt className="text-sm text-muted">{k}</dt>
            <dd className="mt-1 font-heading text-2xl font-extrabold">{v}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-10 font-heading text-2xl font-extrabold">Applicants</h2>
      <nav aria-label="Filter applicants" className="mt-4 flex flex-wrap gap-2">
        {(["All", ...STATUSES] as const).map((s) => {
          const n = s === "All" ? (apps ?? []).length : (apps ?? []).filter((a) => a.status === s).length;
          return (
            <Link key={s} href={qs({ status: s })} aria-current={filter === s ? "page" : undefined}
              className={`rounded-full border-2 border-navy px-4 py-1.5 text-sm font-bold ${filter === s ? "bg-navy text-white" : "bg-white hover:bg-lavender"}`}>
              {s} ({n})
            </Link>
          );
        })}
      </nav>
      {(apps ?? []).length > 1 && (
        <p className="mt-4 text-sm">
          <span className="text-muted">Sort: </span>
          {sort === "match" ? <strong>Best match first</strong> : <Link href={qs({ sort: "match" })} className="font-semibold underline">Best match first</Link>}
          {" · "}
          {sort === "newest" ? <strong>Newest first</strong> : <Link href={qs({ sort: "newest" })} className="font-semibold underline">Newest first</Link>}
        </p>
      )}
      {shown.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-white p-8 text-center text-muted">{(apps ?? []).length === 0 ? "No applications yet. They'll appear here as soon as candidates apply." : "No applicants with this status."}</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {shown.map((a) => (
            <li key={a.id}>
              <Link href={`/employer/applications/${a.id}`} className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5 hover:ring-2 hover:ring-violet sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-heading text-lg font-bold">{a.name}</p>
                  <p className="text-sm text-muted">{a.location} · Applied {new Date(a.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</p>
                  {a.note && <p className="mt-1 line-clamp-1 text-sm">{a.note}</p>}
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {MATCH_LEVELS.map((l) => l === a.match_level && <MatchBadge key={l} level={l} />)}
                  <span className={`w-fit rounded-full px-3 py-1 text-sm font-bold ${statusStyles[a.status as keyof typeof statusStyles]}`}>{a.status}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
