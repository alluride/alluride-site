import type { MetadataRoute } from "next";
import { sampleJobs } from "@/lib/sample-jobs";
import { SITE_URL } from "@/lib/site";

// Every live job page is listed so Google finds new jobs fast.
// Later in Phase 1 this reads live (non-expired) jobs from the database.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/jobs`, changeFrequency: "hourly", priority: 0.9 },
    ...sampleJobs.map((job) => ({
      url: `${SITE_URL}/jobs/${job.slug}`,
      lastModified: job.datePosted,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];
}
