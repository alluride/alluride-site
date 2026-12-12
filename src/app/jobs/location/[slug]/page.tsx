import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JobLanding } from "@/components/JobLanding";
import { getCompanies } from "@/lib/companies";
import { getJobCategory } from "@/lib/job-categories";
import { toJsonLdScript } from "@/lib/job-schema";
import { getLiveJobs } from "@/lib/jobs";
import { getPlace, hiringCounts, jobsInPlace, plural, PLACES, shopsHiring, type Place } from "@/lib/landing";
import { formatAmount, payByGroup, payByRole, unitLabel, type PayRow } from "@/lib/pay-stats";
import { sortJobs, type Job } from "@/lib/sample-jobs";

export const instant = false;

export function generateStaticParams() {
  return PLACES.map((p) => ({ slug: p.slug }));
}

// State pages answer "motorcycle jobs in {State}" (see seo/motorcycle-jobs) and
// "motorcycle shops hiring in {State}" (seo/motorcycle-shops-hiring-near-me). Counts are live, never invented.
export async function generateMetadata({ params }: PageProps<"/jobs/location/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const place = getPlace(slug);
  if (!place) return {};
  const jobs = jobsInPlace(await getLiveJobs(), place);
  const { companies } = hiringCounts(jobs);
  const count = jobs.length;
  return {
    title: place.code
      ? `Motorcycle Jobs in ${place.name}${count > 0 ? `: ${plural(count, "Open Job", "Open Jobs")}` : ""}`
      : "Remote Motorcycle & Powersports Jobs",
    description: place.code
      ? `${count > 0 ? `${plural(count, "motorcycle job", "motorcycle jobs")} at ${plural(companies, "shop", "shops")} and powersports companies hiring` : "Motorcycle shops and dealerships hiring"} in ${place.name}: technicians, service advisors, parts and sales. Apply free on Alluride.`
      : "Remote motorcycle and powersports jobs: sales, marketing, customer service and brand roles you can do from home.",
    alternates: { canonical: `/jobs/location/${place.slug}` },
    robots: count > 0 ? undefined : { index: false, follow: true }, // empty pages stay out of Google
  };
}

/** Most common entries first, e.g. top roles or cities. */
function top(values: (string | undefined)[], n: number) {
  const counts = new Map<string, number>();
  for (const v of values) if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n);
}

const payText = (r: PayRow) =>
  `${r.label}: typically ${formatAmount(Math.round(r.typical), r.unit)}${unitLabel(r.unit)} (${formatAmount(r.low, r.unit)} to ${formatAmount(r.high, r.unit)}${unitLabel(r.unit)}, ${plural(r.listings, "listing", "listings")})`;

/** A state's own facts from its live Alluride listings: pay, top roles, top cities and a short FAQ. */
function StateFacts({ place, jobs, companyCount }: { place: Place; jobs: Job[]; companyCount: number }) {
  const roles = top(jobs.map((j) => getJobCategory(j.jobCategory)?.name), 6);
  const cities = top(jobs.map((j) => j.city), 6);
  const roleRows = payByRole(jobs);
  const pay = roleRows.length > 0 ? roleRows : payByGroup(jobs);
  const withPay = jobs.filter((j) => j.salary && j.type !== "Volunteer").length;
  const name = place.name;

  const faqs: { q: string; a: string }[] = [
    {
      q: `How many motorcycle jobs are open in ${name}?`,
      a: `Alluride lists ${plural(jobs.length, "open motorcycle and powersports job", "open motorcycle and powersports jobs")} at ${plural(companyCount, "company", "companies")} in ${name}${cities.length > 0 ? `, in ${cities.map(([c]) => c).join(", ")}` : ""}. The list updates every day as jobs are added and expire.`,
    },
    ...(roles.length > 0
      ? [{
          q: `What motorcycle jobs are hiring in ${name}?`,
          a: `The most common openings in ${name} right now are ${roles.map(([r, n]) => `${r} (${n})`).join(", ")}.`,
        }]
      : []),
    {
      q: `How much do motorcycle jobs pay in ${name}?`,
      a:
        pay.length > 0
          ? `From live ${name} listings that state their pay: ${pay.slice(0, 3).map(payText).join("; ")}. Pay depends on experience, certifications and whether the shop pays hourly or flat rate.`
          : `${withPay > 0 ? `${plural(withPay, `${name} listing states`, `${name} listings state`)} pay, too few to show a range yet. ` : ""}See each job for its pay, and the Alluride pay guide for ranges from listings across the country.`,
    },
    {
      q: `How do I apply for motorcycle jobs in ${name}?`,
      a: "Open a job and apply on Alluride: fill in the form and upload your resume. It's free, takes a couple of minutes and needs no account.",
    },
  ];
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return (
    <section aria-labelledby="state-facts-heading" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={toJsonLdScript(faqJsonLd)} />
      <h2 id="state-facts-heading" className="font-heading text-2xl font-extrabold">Motorcycle jobs in {name} at a glance</h2>
      <div className="mt-5 grid gap-5 md:grid-cols-3">
        {roles.length > 0 && (
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
            <h3 className="text-lg font-extrabold">Top jobs</h3>
            <ul className="mt-3 space-y-1 text-muted">
              {roles.map(([r, n]) => <li key={r}>{r} ({n})</li>)}
            </ul>
          </div>
        )}
        {cities.length > 0 && (
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
            <h3 className="text-lg font-extrabold">Top cities</h3>
            <ul className="mt-3 space-y-1 text-muted">
              {cities.map(([c, n]) => <li key={c}>{c} ({n})</li>)}
            </ul>
          </div>
        )}
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
          <h3 className="text-lg font-extrabold">Pay in {name}</h3>
          {pay.length > 0 ? (
            <ul className="mt-3 space-y-1 text-muted">
              {pay.slice(0, 4).map((r) => <li key={`${r.key}-${r.unit}`}>{payText(r)}</li>)}
            </ul>
          ) : (
            <p className="mt-3 text-muted">Not enough listings with pay yet to show a range for {name}.</p>
          )}
          <p className="mt-3 text-sm font-bold">
            <Link href="/pay-guide" className="underline decoration-violet decoration-2 underline-offset-4">Motorcycle industry pay guide</Link>
          </p>
        </div>
      </div>
      <h2 className="mt-12 font-heading text-2xl font-extrabold">Motorcycle jobs in {name}: common questions</h2>
      <div className="mt-5 grid gap-6 rounded-3xl bg-white p-7 shadow-sm ring-1 ring-navy/5 md:grid-cols-2">
        {faqs.map(({ q, a }) => (
          <div key={q}>
            <h3 className="text-lg font-extrabold">{q}</h3>
            <p className="mt-2 text-muted">{a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default async function LocationPage({ params }: PageProps<"/jobs/location/[slug]">) {
  const { slug } = await params;
  const place = getPlace(slug);
  if (!place) notFound();
  const [all, companies] = await Promise.all([getLiveJobs(), getCompanies()]);
  const jobs = sortJobs(jobsInPlace(all, place));
  const related = PLACES.filter((p) => p.slug !== place.slug)
    .map((p) => ({ href: `/jobs/location/${p.slug}`, label: p.name, count: jobsInPlace(all, p).length }))
    .filter((p) => p.count > 0);
  const c = hiringCounts(jobs);
  const intro = place.code
    ? `${jobs.length > 0 ? `${plural(c.jobs, "open job", "open jobs")} at ${plural(c.companies, "motorcycle and powersports company", "motorcycle and powersports companies")}${c.cities > 1 ? ` in ${c.cities} cities` : ""} across ${place.name}: ` : `Motorcycle shops, dealerships and powersports brands in ${place.name} hire `}technicians, service advisors, parts, sales and management staff. Applying is free.`
    : "Powersports jobs you can do remotely: sales, marketing, customer service and brand roles at OEMs, gear and parts companies.";
  return (
    <JobLanding
      eyebrow="Jobs by location"
      title={place.code ? `Motorcycle jobs in ${place.name}` : "Remote motorcycle & powersports jobs"}
      intro={intro}
      jobs={jobs}
      crumb={place.name}
      shops={shopsHiring(jobs, companies)}
      shopsTitle={place.code ? `Motorcycle shops and companies hiring in ${place.name}` : "Companies hiring remotely"}
      extra={place.code && jobs.length > 0 ? <StateFacts place={place} jobs={jobs} companyCount={c.companies} /> : undefined}
      related={related}
      relatedTitle="Motorcycle jobs in other states"
    />
  );
}
