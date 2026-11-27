import type { MetadataRoute } from "next";
import { getLiveJobs } from "@/lib/jobs";
import { SITE_URL } from "@/lib/site";

// Every live job page is listed so Google finds new jobs fast. Expired jobs drop out automatically.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const jobs = await getLiveJobs();
  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/jobs`, changeFrequency: "hourly", priority: 0.9 },
    ...jobs.map((job) => ({
      url: `${SITE_URL}/jobs/${job.slug}`,
      lastModified: job.datePosted,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];
}
