import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JobLanding } from "@/components/JobLanding";
import { getCompanies } from "@/lib/companies";
import { getLiveJobs } from "@/lib/jobs";
import { getPlace, hiringCounts, jobsInPlace, plural, PLACES, shopsHiring } from "@/lib/landing";
import { sortJobs } from "@/lib/sample-jobs";

export const instant = false;

export function generateStaticParams() {
  return PLACES.map((p) => ({ slug: p.slug }));
}

// State pages answer searches like "motorcycle shops hiring in Texas" and "motorcycle jobs near me"
// (see seo/motorcycle-shops-hiring-near-me). Counts are live, never invented.
export async function generateMetadata({ params }: PageProps<"/jobs/location/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const place = getPlace(slug);
  if (!place) return {};
  const jobs = jobsInPlace(await getLiveJobs(), place);
  const { companies } = hiringCounts(jobs);
  const count = jobs.length;
  return {
    title: place.code ? `Motorcycle Shops Hiring in ${place.name} | Powersports Jobs` : "Remote Motorcycle & Powersports Jobs",
    description: place.code
      ? `${count > 0 ? `${plural(count, "motorcycle and powersports job", "motorcycle and powersports jobs")} at ${plural(companies, "shop", "shops")} hiring` : "Motorcycle shops and dealerships hiring"} in ${place.name}: technicians, service advisors, parts and sales. Apply free on Alluride.`
      : "Remote motorcycle and powersports jobs: sales, marketing, customer service and brand roles you can do from home.",
    alternates: { canonical: `/jobs/location/${place.slug}` },
    robots: count > 0 ? undefined : { index: false, follow: true }, // empty pages stay out of Google
  };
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
      title={place.code ? `Motorcycle shops hiring in ${place.name}` : "Remote motorcycle & powersports jobs"}
      intro={intro}
      jobs={jobs}
      crumb={place.name}
      shops={shopsHiring(jobs, companies)}
      shopsTitle={place.code ? `Shops and companies hiring in ${place.name}` : "Companies hiring remotely"}
      related={related}
      relatedTitle="Jobs in other locations"
    />
  );
}
