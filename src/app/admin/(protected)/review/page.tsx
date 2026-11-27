import Link from "next/link";
import { redirect } from "next/navigation";
import { CompanyLogo } from "@/components/CompanyLogo";
import { categoryNames } from "@/lib/sample-jobs";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { publishJob, rejectJob } from "./actions";
import { BulkBar } from "./BulkBar";

export const metadata = { title: "Review" };

type ReviewJob = {
  id: string;
  title: string;
  category: string;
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
  created_at: string;
};

const pay = (j: ReviewJob) =>
  j.salary_min == null
    ? "Pay not listed"
    : `$${j.salary_min.toLocaleString()}${j.salary_max && j.salary_max !== j.salary_min ? ` – $${j.salary_max.toLocaleString()}` : ""}/${j.salary_unit === "HOUR" ? "hr" : "yr"}`;

export default async function ReviewPage() {
  if (!(await getAdmin())) redirect("/admin/login");
  const { data, error } = await createAdminClient()
    .from("jobs")
    .select("id, title, category, company_name, city, state, workplace, employment_type, salary_min, salary_max, salary_unit, level, summary, responsibilities, requirements, external_url, logo_url, logo_color, created_at")
    .eq("status", "review")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load review queue: ${error.message}`);
  const jobs = data as ReviewJob[];

  return (
    <>
      <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Review imported jobs</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Check each job is a real powersports role and the details look right. <strong>Publish</strong> puts it live;
        <strong> Reject</strong> hides it for good. Fix the category if it&apos;s wrong before publishing. Tick several jobs to publish or reject them together.
      </p>

      {jobs.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-white p-10 text-center">
          <p className="font-heading text-xl font-bold">Nothing to review</p>
          <p className="mt-2 text-muted">
            New imported jobs appear here. Add employers and run checks on the <Link href="/admin/sources" className="underline">Sources</Link> page.
          </p>
        </div>
      ) : (
        <form>
        <BulkBar total={jobs.length} />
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
                  <h2 className="font-heading text-xl font-bold">{j.title}</h2>
                  <p className="text-sm text-muted">
                    {j.company_name} · {j.workplace === "Remote" ? "Remote" : [j.city, j.state].filter(Boolean).join(", ") || "Location not listed"} ·{" "}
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
                <label className="text-sm font-semibold">
                    Category
                    <select name={`cat-${j.id}`} defaultValue={j.category} className="mt-1 block rounded-full border-2 border-navy/15 bg-white px-4 py-2">
                      {Object.entries(categoryNames).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                </label>
                <button type="submit" formAction={publishJob} name="id" value={j.id} className="rounded-full bg-lime px-6 py-2.5 font-bold text-navy hover:brightness-95">
                  Publish<span className="sr-only"> {j.title}</span>
                </button>
                <button type="submit" formAction={rejectJob} name="id" value={j.id} className="rounded-full border-2 border-navy px-6 py-2 font-bold hover:bg-navy hover:text-white">
                  Reject<span className="sr-only"> {j.title}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
        </form>
      )}
    </>
  );
}
