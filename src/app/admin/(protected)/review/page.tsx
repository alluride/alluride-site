import Link from "next/link";
import { redirect } from "next/navigation";
import { CompanyLogo } from "@/components/CompanyLogo";
import { CategoryOptions } from "@/components/CategoryOptions";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { publishJobs, rejectJobs, restoreJobs, unpublishJobs, deleteJobs } from "./actions";
import { BulkBar, ConfirmButton } from "./BulkBar";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata = { title: "Jobs" };

type Tab = "waiting" | "published" | "rejected";
const TABS: { key: Tab; label: string; status: string }[] = [
  { key: "waiting", label: "Waiting", status: "review" },
  { key: "published", label: "Published", status: "active" },
  { key: "rejected", label: "Rejected", status: "rejected" },
];

type ReviewJob = {
  id: string;
  slug: string;
  title: string;
  category: string;
  job_category: string | null;
  company_name: string;
  city: string | null;
  state: string | null;
  workplace: string;
  employment_type: string;
  salary_min: number | null;
  salary_max: number | null;
  salary_unit: string | null;
  level: string | null;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  external_url: string | null;
  logo_url: string | null;
  logo_color: "navy" | "lime" | "violet" | "lavender";
  is_sample: boolean;
  plan: string | null;
  created_at: string;
};

const pay = (j: ReviewJob) =>
  j.salary_min == null
    ? "Pay not listed"
    : `$${j.salary_min.toLocaleString()}${j.salary_max && j.salary_max !== j.salary_min ? ` – $${j.salary_max.toLocaleString()}` : ""}/${j.salary_unit === "HOUR" ? "hr" : "yr"}`;

const MESSAGES: Record<string, (n: number) => string> = {
  published: (n) => `${n} ${n === 1 ? "job" : "jobs"} published. ${n === 1 ? "It's" : "They're"} live on the site now.`,
  rejected: (n) => `${n} ${n === 1 ? "job" : "jobs"} rejected. Find ${n === 1 ? "it" : "them"} in the Rejected tab if you change your mind.`,
  restored: (n) => `${n} ${n === 1 ? "job" : "jobs"} moved back to Waiting.`,
  unpublished: (n) => `${n} ${n === 1 ? "job" : "jobs"} taken off the site and moved back to Waiting.`,
  deleted: (n) => `${n} ${n === 1 ? "job" : "jobs"} permanently deleted.`,
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function ReviewPage({ searchParams }: PageProps<"/admin/review">) {
  if (!(await getAdmin())) redirect("/admin/login");
  const sp = await searchParams;
  const tab = (TABS.some((t) => t.key === one(sp.tab)) ? one(sp.tab) : "waiting") as Tab;
  const doneMsg = MESSAGES[one(sp.done)]?.(Number(one(sp.n)) || 0);
  const skipped = Number(one(sp.skipped)) || 0;

  const supabase = createAdminClient();
  const current = TABS.find((t) => t.key === tab)!;
  const { count: suggestedCount } = await createAdminClient()
    .from("employer_sources")
    .select("id", { count: "exact", head: true })
    .eq("general_suggested", true);
  const suggested = suggestedCount ?? 0;
  // Counts for the tab labels. Hidden importer notes ("skipped-…" placeholders) are left out.
  const counts = await Promise.all(
    TABS.map(async (t) => {
      const { count } = await supabase
        .from("jobs")
        .select("*", { count: "exact", head: true })
        .eq("status", t.status)
        .not("slug", "like", "skipped-%")
        .eq("kind", "opening");
      return count ?? 0;
    }),
  );
  const { data, error } = await supabase
    .from("jobs")
    .select("id, slug, title, category, job_category, company_name, city, state, workplace, employment_type, salary_min, salary_max, salary_unit, level, summary, responsibilities, requirements, external_url, logo_url, logo_color, is_sample, plan, created_at, confidential, employer_id")
    .eq("status", current.status)
    .not("slug", "like", "skipped-%")
        .eq("kind", "opening")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load jobs: ${error.message}`);
  const jobs = data as (ReviewJob & { confidential: boolean; employer_id: string | null })[];
  // Real company names behind confidential postings (only Eric sees these)
  const hiddenIds = [...new Set(jobs.filter((j) => j.confidential && j.employer_id).map((j) => j.employer_id!))];
  const { data: hiddenEmployers } = hiddenIds.length
    ? await supabase.from("employers").select("id, name").in("id", hiddenIds)
    : { data: [] };
  const realName = new Map((hiddenEmployers ?? []).map((e) => [e.id as string, e.name as string]));

  const btn = "rounded-full px-5 py-2 text-sm font-bold";
  return (
    <>
      <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Jobs</h1>
      {suggested > 0 && (
        <p className="mt-4 rounded-2xl bg-lime px-5 py-3 font-semibold text-navy">
          {suggested} {suggested === 1 ? "company looks like it takes" : "companies look like they take"} general applications.{" "}
          <Link href="/admin/companies" className="underline">Check them in Companies</Link>.
        </p>
      )}
      <p className="mt-2 max-w-2xl text-muted">
        <strong>Waiting:</strong> imported jobs to check before they go live. <strong>Published:</strong> live on the
        site. <strong>Rejected:</strong> hidden for good unless you restore them. Tick several jobs to act on them
        together.
      </p>

      {doneMsg && (
        <p role="status" className="mt-6 rounded-2xl bg-lime px-5 py-3 font-semibold text-navy">
          ✓ {doneMsg}
          {skipped > 0 &&
            ` ${skipped} ${skipped === 1 ? "job was" : "jobs were"} not deleted because ${skipped === 1 ? "it has" : "they have"} applications. Unpublish instead.`}
        </p>
      )}

      <nav aria-label="Job lists" className="mt-6 flex flex-wrap gap-2">
        {TABS.map((t, i) => (
          <Link
            key={t.key}
            href={t.key === "waiting" ? "/admin/review" : `/admin/review?tab=${t.key}`}
            aria-current={tab === t.key ? "page" : undefined}
            className={`rounded-full border-2 border-navy px-4 py-1.5 text-sm font-bold ${tab === t.key ? "bg-navy text-white" : "bg-white hover:bg-lavender"}`}
          >
            {t.label} ({counts[i]})
          </Link>
        ))}
      </nav>

      {jobs.length === 0 ? (
        <div className="mt-6 rounded-3xl bg-white p-10 text-center">
          <p className="font-heading text-xl font-bold">
            {tab === "waiting" ? "Nothing waiting for review" : tab === "published" ? "No published jobs yet" : "No rejected jobs"}
          </p>
          {tab === "waiting" && (
            <p className="mt-2 text-muted">
              New imported jobs appear here. Add employers and run checks on the <Link href="/admin/companies" className="underline">Companies</Link> page.
            </p>
          )}
        </div>
      ) : (
        <form>
          <input type="hidden" name="tab" value={tab} />
          <BulkBar total={jobs.length} tab={tab} />
          <ul className="mt-5 space-y-5">
            {jobs.map((j) => (
              <li key={j.id} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
                <div className="flex gap-4">
                  <label className="flex shrink-0 items-start pt-3">
                    <input type="checkbox" name="ids" value={j.id} className="h-5 w-5 accent-navy" />
                    <span className="sr-only">Select {j.title} at {j.company_name}</span>
                  </label>
                  <CompanyLogo logoUrl={j.logo_url} color={j.logo_color} />
                  <div className="min-w-0">
                    <h2 className="font-heading text-xl font-bold">
                      {tab === "published" ? <Link href={`/jobs/${j.slug}`} className="hover:underline">{j.title}</Link> : j.title}
                      {j.is_sample && <span className="ml-2 rounded-full bg-lavender px-2 py-0.5 align-middle text-xs">Sample</span>}
                      {j.plan && <span className="ml-2 rounded-full bg-lime px-2 py-0.5 align-middle text-xs">Paid · {j.plan}</span>}
                      {j.confidential && <span className="ml-2 rounded-full bg-navy px-2 py-0.5 align-middle text-xs text-white">Confidential</span>}
                    </h2>
                    <p className="text-sm text-muted">
                      {j.confidential ? `${realName.get(j.employer_id ?? "") ?? "Unknown employer"} (shown as ${j.company_name})` : j.company_name} · {j.workplace === "Remote" ? "Remote" : [j.city, j.state].filter(Boolean).join(", ") || "Location not listed"} ·{" "}
                      {j.employment_type} · {pay(j)}
                      {j.level ? ` · ${j.level}` : ""}
                    </p>
                    {j.external_url && (
                      <a href={j.external_url} target="_blank" rel="noopener nofollow" className="text-sm font-semibold underline">
                        View original posting<span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    )}
                  </div>
                </div>

                <p className="mt-4">{j.summary}</p>
                {(j.responsibilities.length > 0 || j.requirements.length > 0) && (
                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm font-semibold">Duties and requirements</summary>
                    <div className="mt-2 grid gap-4 text-sm md:grid-cols-2">
                      <ul className="list-disc pl-5">{j.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
                      <ul className="list-disc pl-5">{j.requirements.map((r) => <li key={r}>{r}</li>)}</ul>
                    </div>
                  </details>
                )}

                <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-navy/10 pt-4">
                  {tab === "waiting" && (
                    <>
                      <label className="text-sm font-semibold">
                        Category
                        <select name={`cat-${j.id}`} defaultValue={j.job_category ?? ""} className="mt-1 block rounded-full border-2 border-navy/15 bg-white px-4 py-2">
                          <CategoryOptions />
                        </select>
                      </label>
                      <button type="submit" formAction={publishJobs} name="id" value={j.id} className={`${btn} bg-lime text-navy hover:brightness-95`}>
                        Publish<span className="sr-only"> {j.title}</span>
                      </button>
                      <button type="submit" formAction={rejectJobs} name="id" value={j.id} className={`${btn} border-2 border-navy hover:bg-navy hover:text-white`}>
                        Reject<span className="sr-only"> {j.title}</span>
                      </button>
                    </>
                  )}
                  {tab === "published" && (
                    <button type="submit" formAction={unpublishJobs} name="id" value={j.id} className={`${btn} border-2 border-navy hover:bg-navy hover:text-white`}>
                      Unpublish<span className="sr-only"> {j.title}</span>
                    </button>
                  )}
                  {tab === "rejected" && (
                    <button type="submit" formAction={restoreJobs} name="id" value={j.id} className={`${btn} border-2 border-navy hover:bg-navy hover:text-white`}>
                      Restore to Waiting<span className="sr-only"> {j.title}</span>
                    </button>
                  )}
                  <ConfirmButton
                    formAction={deleteJobs}
                    name="id"
                    value={j.id}
                    className={`${btn} ml-auto text-red-700 underline hover:bg-red-50`}
                  >
                    Delete<span className="sr-only"> {j.title}</span>
                  </ConfirmButton>
                </div>
              </li>
            ))}
          </ul>
        </form>
      )}
    </>
  );
}
