import Link from "next/link";
import { redirect } from "next/navigation";
import { appliedFor, forwardDeadline, isOverdue, listApplications, needsForwarding, type AdminApplication } from "@/lib/admin-data";
import { statusStyles } from "@/lib/sample-applications";
import { MatchBadge } from "@/components/MatchRating";
import { MATCH_LEVELS } from "@/lib/resume-match";
import { NewCount, NewTag } from "@/components/AdminNotifications";
import { getAdmin } from "@/lib/supabase/auth";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata = { title: "Applications" };

const views = [
  { key: "forward", label: "To forward" },
  { key: "new", label: "New" },
  { key: "all", label: "All" },
] as const;

const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export default async function AdminInbox({ searchParams }: PageProps<"/admin">) {
  if (!(await getAdmin())) redirect("/admin/login"); // every admin page re-checks access
  const sp = await searchParams;
  const view = (typeof sp.view === "string" && views.some((v) => v.key === sp.view) ? sp.view : "forward") as (typeof views)[number]["key"];

  const all = await listApplications();
  const filters: Record<typeof view, (a: AdminApplication) => boolean> = {
    forward: needsForwarding,
    new: (a) => a.status === "New",
    all: () => true,
  };
  const shown = all.filter(filters[view]);
  const overdue = all.filter(isOverdue).length;

  return (
    <>
      <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Applications</h1>
      {overdue > 0 && (
        <p role="alert" className="mt-4 rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-800">
          {overdue} {overdue === 1 ? "application is" : "applications are"} past the 2-business-day forwarding promise.
        </p>
      )}

      <nav aria-label="Filter applications" className="mt-6 flex flex-wrap gap-2">
        {views.map((v) => {
          const count = all.filter(filters[v.key]).length;
          return (
            <Link
              key={v.key}
              href={`/admin?view=${v.key}`}
              aria-current={view === v.key ? "page" : undefined}
              className={`rounded-full border-2 border-navy px-4 py-1.5 text-sm font-bold ${view === v.key ? "bg-navy text-white" : "bg-white hover:bg-lavender"}`}
            >
              {v.label} ({count})
              {view !== v.key && <NewCount section="applications" dates={all.filter(filters[v.key]).map((a) => a.created_at)} />}
            </Link>
          );
        })}
      </nav>

      {shown.length === 0 ? (
        <div className="mt-6 rounded-3xl bg-white p-10 text-center">
          <p className="font-heading text-xl font-bold">
            {view === "forward" ? "Nothing to forward. You're all caught up." : "No applications yet."}
          </p>
          <p className="mt-2 text-muted">New applications show up here as soon as candidates apply.</p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {shown.map((a) => {
            const due = forwardDeadline(a.created_at);
            const late = isOverdue(a);
            return (
              <li key={a.id}>
                <Link
                  href={`/admin/applications/${a.id}`}
                  className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5 transition hover:ring-2 hover:ring-violet sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-heading text-lg font-bold">{a.name}<NewTag section="applications" at={a.created_at} label="Just in" /></p>
                    <p className="text-sm">
                      {appliedFor(a)} · <span className="font-semibold">{a.job.company_name}</span>
                      {a.job.source === "imported" && <span className="ml-2 rounded-full bg-lavender px-2 py-0.5 text-xs font-semibold">Imported</span>}
                    </p>
                    <p className="text-sm text-muted">Applied {fmt(new Date(a.created_at))} · {a.location}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {needsForwarding(a) && (
                      <span className={`rounded-full px-3 py-1 text-sm font-bold ${late ? "bg-red-700 text-white" : "bg-lime text-navy"}`}>
                        {late ? "Overdue" : `Forward by ${due.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}`}
                      </span>
                    )}
                    {MATCH_LEVELS.map((l) => l === a.match_level && <MatchBadge key={l} level={l} />)}
                    {a.forwarded_at && <span className="rounded-full bg-navy px-3 py-1 text-sm font-bold text-lime">Forwarded</span>}
                    <span className={`rounded-full px-3 py-1 text-sm font-bold ${statusStyles[a.status]}`}>{a.status}</span>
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
