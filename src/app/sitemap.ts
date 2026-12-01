import type { MetadataRoute } from "next";
import { getCompanies } from "@/lib/companies";
import { getLiveJobs } from "@/lib/jobs";
import { jobsInPlace, PLACES, ROLE_SLUGS } from "@/lib/landing";
import { JOB_CATEGORIES } from "@/lib/job-categories";
import { SITE_URL } from "@/lib/site";
import { ARTICLES } from "@/lib/resources";

const STATIC_PAGES = ["/volunteer", "/about", "/contact", "/help", "/resources", "/privacy", "/terms", "/employer-terms", "/accessibility", "/remove-my-info"];

// Every live page Google should know about. Pages with no open jobs are left out (thin content).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [jobs, companies] = await Promise.all([getLiveJobs(), getCompanies()]);
  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/jobs`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${SITE_URL}/companies`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/pay-guide`, changeFrequency: "daily", priority: 0.7 },
    { url: `${SITE_URL}/jobs/near-me`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/talent`, changeFrequency: "monthly", priority: 0.6 },
    ...STATIC_PAGES.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "monthly" as const, priority: 0.4 })),
    ...ARTICLES.map((a) => ({ url: `${SITE_URL}/resources/${a.slug}`, lastModified: a.published, changeFrequency: "monthly" as const, priority: 0.5 })),
    ...jobs.map((job) => ({
      url: `${SITE_URL}/jobs/${job.slug}`,
      lastModified: job.datePosted,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...companies
      .filter((c) => c.openRoles > 0)
      .map((c) => ({ url: `${SITE_URL}/companies/${c.slug}`, changeFrequency: "daily" as const, priority: 0.7 })),
    ...PLACES.filter((p) => jobsInPlace(jobs, p).length > 0).map((p) => ({
      url: `${SITE_URL}/jobs/location/${p.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
    ...ROLE_SLUGS.filter((r) => jobs.some((j) => j.category === r)).map((r) => ({
      url: `${SITE_URL}/jobs/role/${r}`,
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
    ...JOB_CATEGORIES.filter((c) => jobs.some((j) => j.jobCategory === c.slug)).map((c) => ({
      url: `${SITE_URL}/jobs/category/${c.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.5,
    })),
  ];
}
