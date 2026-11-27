"use server";

import { createAdminClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Adds one view to today's count for a job. Called once per visitor session per job. */
export async function recordJobView(jobId: string) {
  if (!UUID.test(jobId)) return;
  await createAdminClient().rpc("record_job_view", { p_job_id: jobId });
}
