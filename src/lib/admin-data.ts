import "server-only";
import { createAdminClient } from "./supabase/server";

export type AdminApplication = {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  note: string | null;
  resume_filename: string;
  status: "New" | "Reviewing" | "Interview" | "Hired" | "Not a fit";
  private_notes: string | null;
  forwarded_at: string | null;
  forwarded_note: string | null;
  created_at: string;
  job: {
    slug: string;
    title: string;
    company_name: string;
    company_website: string | null;
    source: "alluride" | "imported";
    external_apply_url: string | null;
    employer_id: string | null;
  };
};

const SELECT =
  "id, name, email, phone, location, note, resume_filename, status, private_notes, forwarded_at, forwarded_note, created_at, job:jobs!inner(slug, title, company_name, company_website, source, external_apply_url, employer_id)";

/** Applications for jobs whose employer isn't on Alluride yet: Eric forwards these by hand. */
export const needsForwarding = (a: AdminApplication) => !a.job.employer_id && !a.forwarded_at;

/** Deadline promised to candidates: 2 business days after they applied. */
export function forwardDeadline(appliedIso: string) {
  const d = new Date(appliedIso);
  let added = 0;
  while (added < 2) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) added++;
  }
  return d;
}

/** Still waiting to be forwarded and past the 2-business-day promise. */
export function isOverdue(a: AdminApplication) {
  return needsForwarding(a) && forwardDeadline(a.created_at).getTime() < Date.now();
}

export async function listApplications() {
  const { data, error } = await createAdminClient()
    .from("applications")
    .select(SELECT)
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(`Could not load applications: ${error.message}`);
  return data as unknown as AdminApplication[];
}

export async function getApplication(id: string) {
  const { data, error } = await createAdminClient().from("applications").select(SELECT).eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load application: ${error.message}`);
  return data as unknown as AdminApplication | null;
}
