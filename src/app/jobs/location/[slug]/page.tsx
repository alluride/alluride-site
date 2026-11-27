import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JobLanding } from "@/components/JobLanding";
import { getLiveJobs } from "@/lib/jobs";
import { getPlace, jobsInPlace, PLACES } from "@/lib/landing";
import { sortJobs } from "@/lib/sample-jobs";

export const instant = false;

export function generateStaticParams() {
  return PLACES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/jobs/location/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const place = getPlace(slug);
  if (!place) return {};
  const count = jobsInPlace(await getLiveJobs(), place).length;
  const where = place.code ? `in ${place.name}` : "(remote)";
  return {
    title: place.code ? `Motorcycle & Powersports Jobs in ${place.name}` : "Remote Motorcycle & Powersports Jobs",
    description: `Find motorcycle and powersports jobs ${where}: technicians, service advisors, parts, sales and management roles at dealerships and brands.`,
    alternates: { canonical: `/jobs/location/${place.slug}` },
    robots: count > 0 ? undefined : { index: false, follow: true }, // empty pages stay out of Google
  };
}

export default async function LocationPage({ params }: PageProps<"/jobs/location/[slug]">) {
  const { slug } = await params;
  const place = getPlace(slug);
  if (!place) notFound();
  const all = await getLiveJobs();
  const jobs = sortJobs(jobsInPlace(all, place));
  const related = PLACES.filter((p) => p.slug !== place.slug)
    .map((p) => ({ href: `/jobs/location/${p.slug}`, label: p.name, count: jobsInPlace(all, p).length }))
    .filter((p) => p.count > 0);
  const where = place.code ? `in ${place.name}` : "you can do remotely";
  return (
    <JobLanding
      eyebrow="Jobs by location"
      title={place.code ? `Motorcycle & powersports jobs in ${place.name}` : "Remote motorcycle & powersports jobs"}
      intro={`Powersports jobs ${where}: technicians, service advisors, parts, sales, management and brand roles at dealerships, OEMs and gear companies.`}
      jobs={jobs}
      crumb={place.name}
      related={related}
      relatedTitle="Jobs in other locations"
    />
  );
}
