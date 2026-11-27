import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JobLanding } from "@/components/JobLanding";
import { getLiveJobs } from "@/lib/jobs";
import { ROLE_PAGES, ROLE_SLUGS } from "@/lib/landing";
import { categoryNames, sortJobs, type Category } from "@/lib/sample-jobs";

export const instant = false;

const isRole = (s: string): s is Category => (ROLE_SLUGS as string[]).includes(s);

export function generateStaticParams() {
  return ROLE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/jobs/role/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (!isRole(slug)) return {};
  const count = (await getLiveJobs()).filter((j) => j.category === slug).length;
  return {
    title: ROLE_PAGES[slug].headline,
    description: ROLE_PAGES[slug].intro.slice(0, 160),
    alternates: { canonical: `/jobs/role/${slug}` },
    robots: count > 0 ? undefined : { index: false, follow: true },
  };
}

export default async function RolePage({ params }: PageProps<"/jobs/role/[slug]">) {
  const { slug } = await params;
  if (!isRole(slug)) notFound();
  const all = await getLiveJobs();
  const jobs = sortJobs(all.filter((j) => j.category === slug));
  const related = ROLE_SLUGS.filter((r) => r !== slug).map((r) => ({
    href: `/jobs/role/${r}`,
    label: categoryNames[r],
    count: all.filter((j) => j.category === r).length,
  }));
  return (
    <JobLanding
      eyebrow="Jobs by role"
      title={ROLE_PAGES[slug].headline}
      intro={ROLE_PAGES[slug].intro}
      jobs={jobs}
      crumb={categoryNames[slug]}
      related={related}
      relatedTitle="Other roles"
    />
  );
}
