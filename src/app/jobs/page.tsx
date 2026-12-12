import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { JobCard } from "@/components/JobCard";
import { SearchTracker } from "@/components/SearchTracker";
import { PinIcon, SearchIcon } from "@/components/Icons";
import { getGeneralApplications, getLiveJobs } from "@/lib/jobs";
import { CompanyLogo } from "@/components/CompanyLogo";
import { GENERAL_PREFIX } from "@/lib/general-applications";
import { filterJobs, type Job, type JobFilters } from "@/lib/sample-jobs";
import { formatAmount, payByRole } from "@/lib/pay-stats";
import { toJsonLdScript } from "@/lib/job-schema";
import { CategoryOptions } from "@/components/CategoryOptions";

// /jobs is the page that answers "motorcycle jobs" and "motorcycle industry jobs" (see seo/motorcycle-jobs, seo/motorcycle-industry-jobs).
export async function generateMetadata(): Promise<Metadata> {
  const count = (await getLiveJobs()).length;
  return {
    title: `Motorcycle Jobs: ${count > 0 ? `${count} ` : ""}Motorcycle Industry & Powersports Jobs`,
    description: `Browse ${count > 0 ? `${count} ` : ""}motorcycle jobs: technicians, service advisors, parts, sales and management at dealerships and brands. Apply on Alluride in minutes.`,
    alternates: { canonical: "/jobs" },
  };
}

function jobFacts(jobs: Job[]) {
  const companies = new Set(jobs.filter((j) => !j.confidential).map((j) => j.company)).size;
  const states = new Set(jobs.map((j) => j.state).filter(Boolean)).size;
  const tech = payByRole(jobs).find((r) => r.key === "mechanic-technician" && r.unit === "HOUR");
  return { count: jobs.length, companies, states, tech };
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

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

export default async function JobsPage({ searchParams }: PageProps<"/jobs">) {
  const { count, companies, states, tech } = jobFacts(await getLiveJobs());
  const faqs: { q: string; a: string; links: { href: string; label: string }[] }[] = [
    {
      q: "What jobs are in the motorcycle industry?",
      a: "Motorcycle industry jobs cover mechanics and technicians, service advisors and customer service, parts and accessories, sales, management, finance and office roles, product design and engineering, marketing and media, and operations, warehouse and logistics. They're at dealerships, OEM brands, aftermarket parts and riding gear companies, distributors and racing teams.",
      links: [
        { href: "/jobs/role/technician", label: "Technician jobs" },
        { href: "/jobs/role/service-advisor", label: "Service jobs" },
        { href: "/jobs/role/dealership-sales", label: "Sales jobs" },
        { href: "/jobs/role/parts-accessories", label: "Parts jobs" },
      ],
    },
    {
      q: "Where can I find motorcycle jobs?",
      a: `Alluride is a job board only for the motorcycle and powersports industry. It lists ${plural(count, "open job", "open jobs")} from ${plural(companies, "company", "companies")} in ${plural(states, "state", "states")}, and you can get new jobs by email with free job alerts.`,
      links: [
        { href: "/companies", label: "Companies hiring" },
        { href: "/alerts", label: "Job alerts" },
      ],
    },
    {
      q: "What do motorcycle technicians make?",
      a: tech
        ? `On Alluride, motorcycle and powersports technician jobs are posted at a typical ${formatAmount(Math.round(tech.typical), "HOUR")} an hour, from ${formatAmount(tech.low, "HOUR")} to ${formatAmount(tech.high, "HOUR")} across ${tech.listings} live listings that state their pay. Many shops also pay flat rate, so experienced technicians can earn more.`
        : "Technician pay depends on experience, certifications, region and whether the shop pays hourly or flat rate. The Alluride pay guide shows current ranges from real listings.",
      links: [{ href: "/pay-guide", label: "Motorcycle industry pay guide" }],
    },
    {
      q: "Do I need an account to apply?",
      a: "No. Applying on Alluride is free and takes a couple of minutes: fill in the form and upload your resume. No account or password needed.",
      links: [],
    },
  ];
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return (
    <div className="bg-lavender">
      <script type="application/ld+json" dangerouslySetInnerHTML={toJsonLdScript(faqJsonLd)} />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">Motorcycle &amp; powersports</p>
        <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">
          Motorcycle jobs
        </h1>
        <p className="mt-3 max-w-3xl text-lg text-muted">
          {count > 0 ? `${plural(count, "open job", "open jobs")} from ${plural(companies, "company", "companies")} in ${plural(states, "state", "states")}: ` : ""}
          motorcycle industry jobs in technician, service, parts, sales and management roles at motorcycle and
          powersports dealerships, brands and shops. Applying is free, and featured jobs appear first.
        </p>
        <p className="mt-3 font-bold">
          <Link href="/jobs/near-me" className="underline decoration-violet decoration-2 underline-offset-4">Find motorcycle shops hiring near you →</Link>
        </p>
        <div className="mt-8">
          <Suspense fallback={<p className="min-h-[150vh] py-10 text-center font-semibold">Loading jobs…</p>}>
            <Results searchParams={searchParams} />
          </Suspense>
        </div>

        <section aria-labelledby="jobs-faq-heading" className="mt-16 rounded-3xl bg-white p-7 shadow-sm ring-1 ring-navy/5">
          <h2 id="jobs-faq-heading" className="font-heading text-2xl font-extrabold sm:text-3xl">Motorcycle jobs: common questions</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {faqs.map(({ q, a, links }) => (
              <div key={q}>
                <h3 className="text-lg font-extrabold">{q}</h3>
                <p className="mt-2 text-muted">{a}</p>
                {links.length > 0 && (
                  <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold">
                    {links.map((l) => (
                      <Link key={l.href} href={l.href} className="underline decoration-violet decoration-2 underline-offset-4">{l.label}</Link>
                    ))}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
