"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/** Tells Google Analytics what people search for on Find jobs (helps decide which jobs to source). */
export function SearchTracker({ q, location, category, results }: { q?: string; location?: string; category?: string; results: number }) {
  useEffect(() => {
    if (!q && !location && !category) return;
    track("search", { search_term: q || "(none)", search_location: location, job_category: category, results });
  }, [q, location, category, results]);
  return null;
}
