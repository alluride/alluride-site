import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JobLanding } from "@/components/JobLanding";
import { getJobCategory, GROUPS, JOB_CATEGORIES } from "@/lib/job-categories";
import { getLiveJobs } from "@/lib/jobs";
import { sortJobs } from "@/lib/sample-jobs";

// One page per detailed category, e.g. /jobs/category/dealer-service-manager
export const instant = false;

export function generateStaticParams() {
  return JOB_CATEGORIES.map((c) => ({ slug: c.slug }));
}

const plain = (name: string) => name.replace(/^\(Dealer\)\s*/, "Dealership ");

export async function generateMetadata({ params }: PageProps<"/jobs/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cat = getJobCategory(slug);
  if (!cat) return {};
  const count = (await getLiveJobs()).filter((j) => j.jobCategory === slug).length;
  return {
    title: `${plain(cat.name)} Jobs in the Motorcycle & Powersports Industry`,
    description: `Find ${plain(cat.name).toLowerCase()} jobs at motorcycle and powersports dealerships, brands and companies. Apply on Alluride.`,
    alternates: { canonical: `/jobs/category/${slug}` },
    robots: count > 0 ? undefined : { index: false, follow: true },
  };
}

export default async function CategoryPage({ params }: PageProps<"/jobs/category/[slug]">) {
  const { slug } = await params;
  const cat = getJobCategory(slug);
  if (!cat) notFound();
  const all = await getLiveJobs();
  const jobs = sortJobs(all.filter((j) => j.jobCategory === slug));
  const related = JOB_CATEGORIES.filter((c) => c.group === cat.group && c.slug !== slug).map((c) => ({
    href: `/jobs/category/${c.slug}`,
    label: c.name,
    count: all.filter((j) => j.jobCategory === c.slug).length,
  }));
  return (
    <JobLanding
      eyebrow={GROUPS[cat.group]}
      title={`${plain(cat.name)} jobs`}
      intro={cat.group === "tours-guides" ? `Motorcycle and powersports ${plain(cat.name).toLowerCase()} jobs at tour outfitters, rental companies and dealerships.` : `Motorcycle and powersports ${plain(cat.name).toLowerCase()} jobs at dealerships, OEM brands, parts and gear companies.`}
      jobs={jobs}
      crumb={cat.name}
      related={[{ href: `/jobs/role/${cat.group}`, label: `All ${GROUPS[cat.group]}` }, ...related]}
      relatedTitle="Related categories"
    />
  );
}
