import Link from "next/link";
import { redirect } from "next/navigation";
import { getEmployerContext, nowMs } from "@/lib/employer";
import { getJobCategory } from "@/lib/job-categories";
import { createAdminClient } from "@/lib/supabase/server";
import { followerCounts } from "@/lib/follows";
import { ConfettiBurst } from "@/components/Confetti";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata = { title: "My jobs" };

const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  active: { label: "Live", cls: "bg-lime text-navy" },
  draft: { label: "Not published", cls: "bg-lavender text-navy" },
  review: { label: "Being checked", cls: "bg-violet text-white" },
  removed: { label: "Closed", cls: "bg-navy/10 text-muted" },
  rejected: { label: "Not approved", cls: "bg-red-100 text-red-800" },
};

export default async function EmployerHome({ searchParams }: PageProps<"/employer">) {
  const ctx = await getEmployerContext();
  if (!ctx) redirect("/employer/sign-in");
  const sp = await searchParams;
  const db = createAdminClient();
  const { data: jobs } = await db
    .from("jobs")
    .select("id, slug, title, job_category, status, valid_through, featured_until, city, state, workplace")
    .eq("employer_id", ctx.employer.id)
    .order("created_at", { ascending: false });
  const ids = (jobs ?? []).map((j) => j.id);
  const [{ data: apps }, { data: views }] = ids.length
    ? await Promise.all([
        db.from("applications").select("job_id, status").in("job_id", ids),
        db.from("job_views").select("job_id, views").in("job_id", ids),
      ])
    : [{ data: [] }, { data: [] }];
  const appCount = (id: string) => (apps ?? []).filter((a) => a.job_id === id).length;
  const newCount = (id: string) => (apps ?? []).filter((a) => a.job_id === id && a.status === "New").length;
  const viewCount = (id: string) => (views ?? []).filter((v) => v.job_id === id).reduce((s, v) => s + v.views, 0);
  const now = nowMs();
  const live = (jobs ?? []).filter((j) => j.status === "active" && new Date(j.valid_through).getTime() > now);
  // Followers: a real count, shown only from 5 up so it never looks empty (employers never see who follows)
  const followers = ctx.company ? (await followerCounts([ctx.company.id])).get(ctx.company.id) ?? 0 : 0;

  return (
    <>
      {sp.welcome && (
        <p className="mb-6 rounded-2xl bg-lime px-5 py-3 font-semibold">
          <ConfettiBurst clearParam="welcome" />
          {sp.welcome === "linked"
            ? "✓ Welcome! We matched your company to its existing Alluride profile. Our team will confirm your account shortly."
            : "✓ Welcome to Alluride! Your account is ready. Post your first job below."}
        </p>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">My jobs</h1>
          <p className="mt-1 text-muted">Signed in as {ctx.email}</p>
        </div>
        <Link href="/employer/jobs/new" className="rounded-full bg-lime px-6 py-3 font-bold text-navy hover:brightness-95">Post a job</Link>
      </div>

      <div className={`mt-6 grid grid-cols-2 gap-4 ${followers >= 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
        {[
          ["Live jobs", live.length],
          ["Total views", (jobs ?? []).reduce((s, j) => s + viewCount(j.id), 0)],
          ["Applications", (apps ?? []).length],
          ["New, not reviewed", (apps ?? []).filter((a) => a.status === "New").length],
          ...(followers >= 5 ? [["People following your company", followers] as const] : []),
        ].map(([k, v]) => (
          <div key={k} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5">
            <p className="text-sm text-muted">{k}</p>
            <p className="mt-1 font-heading text-3xl font-extrabold">{v}</p>
          </div>
        ))}
      </div>

      {(jobs ?? []).length === 0 ? (
        <div className="mt-8 rounded-3xl bg-white p-10 text-center">
          <p className="font-heading text-xl font-bold">No jobs yet</p>
          <p className="mt-2 text-muted">Post your first listing in a few minutes.</p>
          <Link href="/employer/jobs/new" className="mt-5 inline-block rounded-full bg-lime px-6 py-3 font-bold text-navy">Post a job</Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {(jobs ?? []).map((j) => {
            const expired = j.status === "active" && new Date(j.valid_through).getTime() <= now;
            const st = expired ? { label: "Expired", cls: "bg-navy/10 text-muted" } : STATUS_LABEL[j.status] ?? STATUS_LABEL.draft;
            const daysLeft = Math.max(0, Math.ceil((new Date(j.valid_through).getTime() - now) / 86_400_000));
            return (
              <li key={j.id}>
                <Link href={j.status === "draft" ? `/employer/jobs/${j.id}/publish` : `/employer/jobs/${j.id}`} className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5 hover:ring-2 hover:ring-violet sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-heading text-lg font-bold">
                      {j.title}
                      {j.featured_until && new Date(j.featured_until).getTime() > now && <span className="ml-2 rounded-full bg-navy px-2 py-0.5 align-middle text-xs text-lime">★ Featured</span>}
                    </p>
                    <p className="text-sm text-muted">
                      {getJobCategory(j.job_category)?.name ?? ""} · {j.workplace === "Remote" ? "Remote" : [j.city, j.state].filter(Boolean).join(", ")}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    <span>{viewCount(j.id)} views</span>
                    <span>
                      {appCount(j.id)} applications
                      {newCount(j.id) > 0 && <span className="ml-1 rounded-full bg-lime px-2 py-0.5 text-xs font-bold">{newCount(j.id)} new</span>}
                    </span>
                    {j.status === "active" && !expired && <span>{daysLeft} days left</span>}
                    <span className={`rounded-full px-3 py-1 font-bold ${st.cls}`}>{j.status === "draft" ? "Not published · choose a plan" : st.label}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
