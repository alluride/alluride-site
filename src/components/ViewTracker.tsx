"use client";

import { useEffect } from "react";
import { recordJobView } from "@/app/jobs/[slug]/view-action";
import { track } from "@/lib/analytics";

/**
 * Counts a job view once per browser session (so refreshes don't inflate the employer's report),
 * and tells Google Analytics which job was viewed.
 */
export function ViewTracker({
  jobId, slug, title, company, category,
}: { jobId: string; slug: string; title: string; company: string; category: string }) {
  useEffect(() => {
    track("job_view", { job_id: slug, job_title: title, company, job_category: category });
    const key = `viewed:${jobId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // storage blocked (private mode): still count it
    }
    recordJobView(jobId).catch(() => {});
  }, [jobId, slug, title, company, category]);
  return null;
}
