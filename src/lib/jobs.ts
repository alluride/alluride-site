import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "./supabase/server";
import type { Category, Job } from "./sample-jobs";

type JobRow = {
  id: string;
  slug: string;
  title: string;
  category: Category;
  job_category: string | null;
  company_name: string;
  company_type: string | null;
  company_website: string | null;
  logo_color: Job["logoColor"];
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string;
  remote_region: string | null;
  workplace: Job["workplace"];
  employment_type: Job["type"];
  salary_min: number | null;
  salary_max: number | null;
  salary_unit: "HOUR" | "YEAR" | null;
  level: string | null;
  level_key: Job["levelKey"] | null;
  logo_url: string | null;
  tags: string[];
  summary: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  featured_until: string | null;
  early_applicant: boolean;
  source: "alluride" | "imported";
  external_apply_url: string | null;
  date_posted: string;
  valid_through: string;
  kind: "opening" | "general";
  departments: string[] | null;
  source_id: string | null;
  confidential: boolean;
};

// The public job columns (employer_id and other private fields can't be read with the public key).
const PUBLIC_COLUMNS =
  "id, slug, title, category, job_category, company_name, company_type, company_website, logo_color, city, state, postal_code, country, remote_region, workplace, employment_type, salary_min, salary_max, salary_unit, level, level_key, logo_url, tags, summary, responsibilities, requirements, benefits, featured_until, early_applicant, source, external_apply_url, date_posted, valid_through, kind, departments, source_id, confidential";

function timeAgo(iso: string, now: number) {
  const mins = Math.max(1, Math.round((now - new Date(iso).getTime()) / 60_000));
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.round(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"} ago`;
}

function toJob(r: JobRow, now: number): Job {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    category: r.category,
    jobCategory: r.job_category ?? undefined,
    company: r.company_name,
    companyType: r.company_type ?? "",
    companyWebsite: r.company_website ?? "",
    city: r.city ?? undefined,
    state: r.state ?? undefined,
    postalCode: r.postal_code ?? undefined,
    country: r.country || "US",
    remoteRegion: r.remote_region ?? undefined,
    workplace: r.workplace,
    type: r.employment_type,
    salary:
      r.salary_min != null && r.salary_unit
        ? { min: Number(r.salary_min), max: Number(r.salary_max ?? r.salary_min), unit: r.salary_unit }
        : undefined,
    level: r.level ?? "",
    levelKey: r.level_key ?? undefined,
    logoUrl: r.logo_url ?? undefined,
    tags: r.tags,
    datePosted: r.date_posted,
    validThrough: r.valid_through,
    postedAgo: timeAgo(r.date_posted, now),
    featured: !!r.featured_until && new Date(r.featured_until).getTime() > now,
    earlyApplicant: r.early_applicant,
    logoColor: r.logo_color,
    source: r.source,
    externalApplyUrl: r.external_apply_url ?? undefined,
    summary: r.summary,
    responsibilities: r.responsibilities,
    requirements: r.requirements,
    benefits: r.benefits,
    kind: r.kind ?? "opening",
    departments: r.departments ?? [],
    sourceId: r.source_id ?? undefined,
    confidential: !!r.confidential,
  };
}

/**
 * Everything live (active and not expired): job openings and general applications, newest first.
 * Cached for a few minutes, so expired postings drop off within minutes and new ones appear quickly.
 */
async function getLivePostings(): Promise<Job[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");

  const { data, error } = await createPublicClient()
    .from("jobs")
    .select(PUBLIC_COLUMNS)
    .order("date_posted", { ascending: false });
  if (error) throw new Error(`Could not load jobs: ${error.message}`);
  const now = Date.now();
  return (data as unknown as JobRow[]).map((r) => toJob(r, now));
}

/** Real job openings only. General applications are never counted or marked up as jobs. */
export async function getLiveJobs(): Promise<Job[]> {
  return (await getLivePostings()).filter((j) => j.kind !== "general");
}

/** Companies' standing "send us your resume" postings. */
export async function getGeneralApplications(): Promise<Job[]> {
  return (await getLivePostings()).filter((j) => j.kind === "general");
}

/** A live job opening (job pages). */
export async function getLiveJob(slug: string) {
  return (await getLiveJobs()).find((j) => j.slug === slug);
}

/** A live opening or general application (apply form, report form). */
export async function getLivePosting(slug: string) {
  return (await getLivePostings()).find((j) => j.slug === slug);
}
