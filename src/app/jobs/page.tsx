import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { JobCard } from "@/components/JobCard";
import { SearchTracker } from "@/components/SearchTracker";
import { PinIcon, SearchIcon } from "@/components/Icons";
import { getGeneralApplications, getLiveJobs } from "@/lib/jobs";
import { CompanyLogo } from "@/components/CompanyLogo";
import { GENERAL_PREFIX } from "@/lib/general-applications";
import { filterJobs, type JobFilters } from "@/lib/sample-jobs";
import { CategoryOptions } from "@/components/CategoryOptions";

export const metadata: Metadata = {
  title: "Motorcycle & Powersports Jobs",
  description:
    "Browse motorcycle and powersports jobs: technicians, service advisors, parts, sales, F&I and management roles at dealerships, brands and shops.",
  alternates: { canonical: "/jobs" },
};

const levels = [
  ["", "Any experience"],
  ["entry", "Entry level"],
  ["mid", "Mid level"],
  ["senior", "Senior"],
] as const;

const types = [
  ["", "Any job type"],
  ["full-time", "Full-time"],
  ["part-time", "Part-time"],
  ["seasonal", "Seasonal"],
  ["volunteer", "Volunteer"],
] as const;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function Results({ searchParams }: { searchParams: PageProps<"/jobs">["searchParams"] }) {
  const sp = await searchParams;
  const filters: JobFilters = {
    q: one(sp.q),
    location: one(sp.location),
    category: one(sp.category),
    level: one(sp.level),
    type: one(sp.type),
  };
  const jobs = filterJobs(await getLiveJobs(), filters);
  const hasFilters = Object.values(filters).some(Boolean);
  // General applications: shown separately, never counted as jobs. Hidden when filtering by
  // category, level or type, since they aren't tied to one role.
  const words = (s: string) => s.toLowerCase().trim();
  const general = filters.category || filters.level || filters.type
    ? []
    : (await getGeneralApplications()).filter((g) => {
        const where = words(`${g.city ?? ""} ${g.state ?? ""}`);
        const what = words(`${g.company} ${(g.departments ?? []).join(" ")}`);
        return (!filters.location || where.includes(words(filters.location))) && (!filters.q || what.includes(words(filters.q)));
      });

  return (
    <>
      <form action="/jobs" method="get" role="search" aria-label="Filter jobs" className="rounded-3xl bg-white p-3 shadow-sm ring-1 ring-navy/5">
        <div className="grid gap-2 md:grid-cols-2">
          <label className="flex items-center gap-2 rounded-full bg-sand px-4 py-3">
            <SearchIcon className="h-4 w-4 shrink-0 text-violet-ink" />
            <span className="sr-only">Job title, skill or brand</span>
            <input name="q" type="search" defaultValue={filters.q} placeholder="Job title, skill or brand" className="w-full bg-transparent outline-none placeholder:text-muted" />
          </label>
          <label className="flex items-center gap-2 rounded-full bg-sand px-4 py-3">
            <PinIcon className="h-4 w-4 shrink-0 text-violet-ink" />
            <span className="sr-only">City, state or remote</span>
            <input name="location" type="text" defaultValue={filters.location} placeholder="City, state or remote" className="w-full bg-transparent outline-none placeholder:text-muted" />
          </label>
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
          <label className="rounded-full bg-sand px-4 py-3">
            <span className="sr-only">Category</span>
            <select name="category" defaultValue={filters.category} className="w-full bg-transparent outline-none">
              <option value="">All categories</option>
              <CategoryOptions withGroupChoices />
            </select>
          </label>
          <label className="rounded-full bg-sand px-4 py-3">
            <span className="sr-only">Experience level</span>
            <select name="level" defaultValue={filters.level} className="w-full bg-transparent outline-none">
              {levels.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <label className="rounded-full bg-sand px-4 py-3">
            <span className="sr-only">Job type</span>
            <select name="type" defaultValue={filters.type} className="w-full bg-transparent outline-none">
              {types.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <button type="submit" className="rounded-full bg-navy px-7 py-3 font-bold text-lime hover:bg-navy/90">
            Search jobs
          </button>
        </div>
      </form>

      <SearchTracker q={filters.q} location={filters.location} category={filters.category} results={jobs.length} />
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3" aria-live="polite">
        <p className="font-semibold">
          {jobs.length} {jobs.length === 1 ? "job" : "jobs"}
          {hasFilters ? " match your search" : ""}
        </p>
        {hasFilters && (
          <Link href="/jobs" className="font-bold underline decoration-violet decoration-2 underline-offset-4">
            Clear filters
          </Link>
        )}
      </div>

      {jobs.length > 0 ? (
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {jobs.map((job) => <JobCard key={job.slug} job={job} />)}
        </div>
      ) : (
        <div className="mt-5 rounded-3xl bg-white p-10 text-center">
          <p className="font-heading text-xl font-bold">No jobs match yet</p>
          <p className="mt-2 text-muted">Try a broader search, or get new jobs by email as soon as they&apos;re posted.</p>
          <Link href="/#newsletter" className="mt-5 inline-block rounded-full bg-lime px-6 py-3 font-bold text-navy">
            Get job alerts
          </Link>
        </div>
      )}

      {general.length > 0 && (
        <section aria-labelledby="general-heading" className="mt-14">
          <h2 id="general-heading" className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">Open to applications</h2>
          <p className="mt-1 text-muted">
            No specific opening listed, but these companies keep resumes on file for future roles.
          </p>
          <ul className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {general.map((g) => (
              <li key={g.slug}>
                <Link href={`/companies/${g.slug.replace(GENERAL_PREFIX, "")}/apply`} className="flex h-full items-start gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5 hover:ring-2 hover:ring-violet">
                  <CompanyLogo logoUrl={g.logoUrl} color={g.logoColor} size="md" />
                  <div className="min-w-0">
                    <p className="font-heading text-lg font-bold">{g.company}</p>
                    {g.city && <p className="text-sm text-muted">{g.city}{g.state ? `, ${g.state}` : ""}</p>}
                    {(g.departments ?? []).length > 0 && <p className="mt-1 text-sm">{(g.departments ?? []).join(" · ")}</p>}
                    <p className="mt-2 text-sm font-bold underline decoration-violet decoration-2 underline-offset-4">Send your resume</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export default function JobsPage({ searchParams }: PageProps<"/jobs">) {
  return (
    <div className="bg-lavender">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">Find jobs</p>
        <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">
          Motorcycle &amp; powersports jobs
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">
          Technician, service, parts, sales and management roles at dealerships, brands and shops. Featured jobs
          appear first.
        </p>
        <div className="mt-8">
          <Suspense fallback={<p className="min-h-[150vh] py-10 text-center font-semibold">Loading jobs…</p>}>
            <Results searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
