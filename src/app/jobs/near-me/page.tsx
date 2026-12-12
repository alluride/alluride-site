import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { Suspense } from "react";
import { JobCard } from "@/components/JobCard";
import { getCompanies } from "@/lib/companies";
import { getLiveJobs } from "@/lib/jobs";
import { toJsonLdScript } from "@/lib/job-schema";
import { hiringCounts, jobsInPlace, plural, PLACES, shopsHiring, US_STATES } from "@/lib/landing";
import { sortJobs, type Job } from "@/lib/sample-jobs";

// Answers "motorcycle shops hiring near me" (see seo/motorcycle-shops-hiring-near-me).
// The visitor's state comes from our host's approximate location (no permission pop-up, nothing stored).
// Everyone, Google included, gets the same page; only the "Near you" box changes with location.

export const metadata: Metadata = {
  title: "Motorcycle Jobs Near Me | Motorcycle Shops Hiring Near You",
  description:
    "Find motorcycle jobs near you at motorcycle shops, dealerships and powersports companies: technicians, service advisors, parts and sales jobs by state. Apply free on Alluride.",
  alternates: { canonical: "/jobs/near-me" },
};

const STATE_NAME = new Map(US_STATES);

async function NearYou({ jobs }: { jobs: Job[] }) {
  const h = await headers();
  const country = h.get("x-vercel-ip-country");
  const region = (h.get("x-vercel-ip-country-region") ?? "").toUpperCase();
  const name = country === "US" ? STATE_NAME.get(region) : undefined;
  if (!name) {
    return (
      <p className="rounded-3xl bg-white p-6">
        Pick your state below to see motorcycle shops and dealerships hiring near you.
      </p>
    );
  }
  const place = PLACES.find((p) => p.code === region)!;
  const local = sortJobs(jobsInPlace(jobs, place));
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5 sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">Near you</p>
      <h2 className="mt-1 font-heading text-2xl font-extrabold sm:text-3xl">
        {local.length > 0 ? `${plural(local.length, "job", "jobs")} in ${name}` : `No openings in ${name} yet`}
      </h2>
      {local.length > 0 ? (
        <>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {local.slice(0, 4).map((j) => <JobCard key={j.slug} job={j} />)}
          </div>
          <Link href={`/jobs/location/${place.slug}`} className="mt-6 inline-block rounded-full bg-lime px-6 py-3 font-bold text-navy">
            See all {plural(local.length, "job", "jobs")} in {name}
          </Link>
        </>
      ) : (
        <>
          <p className="mt-2 text-muted">
            New jobs are added every week. Get them by email, or look at nearby states and remote jobs below.
          </p>
          <Link href="/alerts" className="mt-5 inline-block rounded-full bg-lime px-6 py-3 font-bold text-navy">Get job alerts</Link>
        </>
      )}
      <p className="mt-4 text-sm text-muted">Not in {name}? Choose your state below.</p>
    </div>
  );
}

export default async function NearMePage() {
  const [jobs, companies] = await Promise.all([getLiveJobs(), getCompanies()]);
  const states = PLACES.map((p) => ({ ...p, jobs: jobsInPlace(jobs, p) }))
    .filter((p) => p.jobs.length > 0)
    .sort((a, b) => (a.code === null ? 1 : b.code === null ? -1 : b.jobs.length - a.jobs.length));
  const us = jobs.filter((j) => (j.country ?? "US") === "US");
  const c = hiringCounts(us);
  const shops = shopsHiring(us, companies).slice(0, 24);

  const faqs = [
    [
      "How do I find motorcycle shops hiring near me?",
      `Pick your state on this page to see motorcycle shops, dealerships and powersports companies hiring there. Alluride lists ${plural(c.jobs, "open job", "open jobs")} from ${plural(c.companies, "company", "companies")} across the US, and you can get new jobs in your area by email with free job alerts.`,
    ],
    [
      "What jobs do motorcycle shops hire for?",
      "Most motorcycle shops and dealerships hire technicians and mechanics, service advisors (service writers), parts counter staff, sales staff, lot porters and managers. Brands and distributors also hire warehouse, customer service, marketing and product roles.",
    ],
    [
      "Do I need experience to work at a motorcycle shop?",
      "Not always. Lot porter, setup, parts counter and warehouse jobs are common entry points, and many shops train people who ride and are reliable. Technician jobs usually ask for training or hands-on experience.",
    ],
  ] as const;
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return (
    <div className="bg-lavender">
      <script type="application/ld+json" dangerouslySetInnerHTML={toJsonLdScript(faqJsonLd)} />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href="/" className="hover:underline">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/jobs" className="hover:underline">Jobs</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-navy">Near me</li>
          </ol>
        </nav>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">Jobs near me</p>
        <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">Motorcycle jobs near you</h1>
        <p className="mt-3 max-w-3xl text-lg text-muted">
          {plural(c.jobs, "open job", "open jobs")} at {plural(c.companies, "motorcycle shop, dealership and powersports company", "motorcycle shops, dealerships and powersports companies")} in{" "}
          {plural(states.filter((s) => s.code).length, "state", "states")}. Technicians, service advisors, parts, sales and more. Applying is free.
        </p>

        <div className="mt-8">
          <Suspense fallback={<p className="rounded-3xl bg-white p-6">Finding jobs near you…</p>}>
            <NearYou jobs={jobs} />
          </Suspense>
        </div>

        <section aria-labelledby="states-heading" className="mt-12">
          <h2 id="states-heading" className="font-heading text-2xl font-extrabold sm:text-3xl">Motorcycle shops hiring by state</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {states.map((s) => (
              <li key={s.slug}>
                <Link href={`/jobs/location/${s.slug}`} className="flex items-center justify-between rounded-2xl bg-white px-5 py-4 font-semibold shadow-sm ring-1 ring-navy/5 hover:ring-2 hover:ring-violet">
                  <span>{s.code ? `Hiring in ${s.name}` : "Remote jobs"}</span>
                  <span className="rounded-full bg-lavender px-3 py-1 text-sm">{plural(s.jobs.length, "job", "jobs")}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {shops.length > 0 && (
          <section aria-labelledby="shops-heading" className="mt-12">
            <h2 id="shops-heading" className="font-heading text-2xl font-extrabold sm:text-3xl">Shops and companies hiring now</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {shops.map((s) => (
                <li key={s.href}>
                  <Link href={s.href} className="block rounded-full border border-navy/25 bg-white px-4 py-2 text-sm font-medium hover:border-navy hover:bg-white/60">
                    {s.label} ({plural(s.count, "job", "jobs")})
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 font-bold">
              <Link href="/companies" className="underline decoration-violet decoration-2 underline-offset-4">See all companies →</Link>
            </p>
          </section>
        )}

        <section aria-labelledby="near-faq-heading" className="mt-12 rounded-3xl bg-white p-7 shadow-sm ring-1 ring-navy/5">
          <h2 id="near-faq-heading" className="font-heading text-2xl font-extrabold sm:text-3xl">Common questions</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {faqs.map(([q, a]) => (
              <div key={q}>
                <h3 className="text-lg font-extrabold">{q}</h3>
                <p className="mt-2 text-muted">{a}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-bold">
            <Link href="/jobs" className="underline decoration-violet decoration-2 underline-offset-4">All motorcycle industry jobs →</Link>
            <Link href="/alerts" className="underline decoration-violet decoration-2 underline-offset-4">Get job alerts →</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
