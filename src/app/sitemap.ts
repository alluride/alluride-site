import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Phase 1: add every live job page here from the database so Google finds new jobs fast.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL, changeFrequency: "daily", priority: 1 }];
}
