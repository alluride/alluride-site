"use client";

import { useEffect } from "react";
import { recordJobView } from "@/app/jobs/[slug]/view-action";

/** Counts a job view once per browser session (so refreshes don't inflate the employer's report). */
export function ViewTracker({ jobId }: { jobId: string }) {
  useEffect(() => {
    const key = `viewed:${jobId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // storage blocked (private mode): still count it
    }
    recordJobView(jobId).catch(() => {});
  }, [jobId]);
  return null;
}
