"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { getEmployerContext, hasUnlimited, ownsJob, canPostVolunteer } from "@/lib/employer";
import { getJobCategory } from "@/lib/job-categories";
import { STATUSES } from "@/lib/sample-applications";
import { checkoutForJob, checkoutForUnlimited, publishJob } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/server";
import type { PlanKey } from "@/lib/plans";
import { CONFIDENTIAL_NAME, SITE_URL } from "@/lib/site";
import { after } from "next/server";
import { jobUrls, pingIndexNow, pingJobs } from "@/lib/indexnow";

export type JobFormState = { status: "idle" | "error"; message?: string; values?: Record<string, string> };

const DAY = 86_400_000;
const str = (fd: FormData, k: string, max = 300) => String(fd.get(k) ?? "").trim().slice(0, max);
const lines = (s: string, max = 10) => s.split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean).slice(0, max);
const slugify = (s: string) => s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 70);

async function origin() {
  const h = await headers();
  return h.get("origin") ?? `http://${h.get("host")}`;
}

/** Create (as an unpaid draft) or update a job listing. */
export async function saveJob(_prev: JobFormState, fd: FormData): Promise<JobFormState> {
  const ctx = await getEmployerContext();
  if (!ctx || !ctx.company) redirect("/employer/sign-in");
  const id = str(fd, "id", 40);
  if (id && !(await ownsJob(ctx, id))) return { status: "error", message: "Job not found." };

  const v = {
    title: str(fd, "title", 150),
    job_category: str(fd, "job_category", 60),
    employment_type: str(fd, "employment_type", 20),
    workplace: str(fd, "workplace", 20),
    city: str(fd, "city", 80),
    state: str(fd, "state", 2).toUpperCase(),
    postal_code: str(fd, "postal_code", 10),
    salary_min: str(fd, "salary_min", 12),
    salary_max: str(fd, "salary_max", 12),
    salary_unit: str(fd, "salary_unit", 5),
    level: str(fd, "level", 40),
    level_key: str(fd, "level_key", 10),
    summary: str(fd, "summary", 1500),
    responsibilities: str(fd, "responsibilities", 3000),
    requirements: str(fd, "requirements", 3000),
    benefits: str(fd, "benefits", 2000),
    tags: str(fd, "tags", 200),
    confidential: fd.get("confidential") === "on" ? "on" : "",
  };
  const confidential = v.confidential === "on";
  const fail = (message: string): JobFormState => ({ status: "error", message, values: v });

  const cat = getJobCategory(v.job_category);
  if (v.title.length < 3) return fail("Enter a job title.");
  if (!cat) return fail("Choose a job category.");
  if (!["Full-time", "Part-time", "Seasonal", "Volunteer"].includes(v.employment_type)) return fail("Choose the job type.");
  if (v.employment_type === "Volunteer" && !canPostVolunteer(ctx)) {
    return fail("Volunteer roles are for verified nonprofits. Contact us if your organization is a 501(c) nonprofit.");
  }
  if (id && v.employment_type !== "Volunteer") {
    // A free volunteer post can't be turned into a paid job
    const { data: was } = await createAdminClient().from("jobs").select("plan").eq("id", id).maybeSingle();
    if (was?.plan === "volunteer") return fail("This was a free volunteer post, so it has to stay a volunteer role. Post a new job for a paid position.");
  }
  if (!["On-site", "Hybrid", "Remote"].includes(v.workplace)) return fail("Choose on-site, hybrid or remote.");
  if (v.workplace !== "Remote" && (v.city.length < 2 || !/^[A-Z]{2}$/.test(v.state))) return fail("Enter the city and 2-letter state (e.g. CO).");
  if (v.workplace !== "Remote" && v.postal_code && !/^\d{5}(-\d{4})?$/.test(v.postal_code)) return fail("Enter a 5-digit ZIP code (e.g. 80202), or leave it blank.");
  const min = v.salary_min ? Number(v.salary_min.replace(/[$,]/g, "")) : null;
  const max = v.salary_max ? Number(v.salary_max.replace(/[$,]/g, "")) : null;
  if ((min !== null && !(min > 0)) || (max !== null && !(max > 0))) return fail("Pay must be a number, e.g. 25 or 55000.");
  if (min && max && max < min) return fail("Highest pay can't be lower than lowest pay.");
  if (min && !["HOUR", "YEAR"].includes(v.salary_unit)) return fail("Choose per hour or per year for pay.");
  if (v.summary.length < 40) return fail("Write a short summary of the role (a couple of sentences).");

  const c = ctx.company;
  const row = {
    title: v.title,
    category: cat.group,
    job_category: cat.slug,
    employment_type: v.employment_type,
    workplace: v.workplace,
    city: v.workplace === "Remote" ? null : v.city,
    state: v.workplace === "Remote" ? null : v.state,
    postal_code: v.workplace === "Remote" || !v.postal_code ? null : v.postal_code.slice(0, 5),
    remote_region: v.workplace === "Remote" ? "US" : null,
    salary_min: min,
    salary_max: min ? max ?? min : null,
    salary_unit: min ? v.salary_unit : null,
    level: v.level || null,
    level_key: ["entry", "mid", "senior"].includes(v.level_key) ? v.level_key : null,
    summary: v.summary,
    responsibilities: lines(v.responsibilities),
    requirements: lines(v.requirements),
    benefits: lines(v.benefits),
    tags: v.tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 3),
    // Confidential: the public job row never holds the company's name, website, logo or company link.
    company_name: confidential ? CONFIDENTIAL_NAME : c.company_name,
    company_type: c.company_type,
    company_website: confidential ? null : c.website,
    logo_url: confidential ? null : c.logo_url,
    logo_color: c.logo_color,
    source_id: confidential ? null : c.id,
    confidential,
    updated_at: new Date().toISOString(),
  };

  const db = createAdminClient();
  const place = v.workplace === "Remote" ? "remote" : `${v.city} ${v.state}`;
  const newSlug = () => `${slugify(`${v.title} ${confidential ? "confidential" : c.company_name} ${place}`)}-${crypto.randomUUID().slice(0, 4)}`;
  if (id) {
    // Switching to confidential: give it a new web address without the company name in it
    const { data: was } = await db.from("jobs").select("confidential, slug, status").eq("id", id).maybeSingle();
    const { error } = await db
      .from("jobs")
      .update(confidential && !was?.confidential ? { ...row, slug: newSlug() } : row)
      .eq("id", id)
      .eq("employer_id", ctx.employer.id);
    if (error) return fail("Couldn't save. Please try again.");
    updateTag("jobs");
    if (was?.status === "active") {
      // A live listing changed: tell Bing & co. (old address too, in case it moved)
      const oldUrl = `${SITE_URL}/jobs/${was.slug}`;
      after(async () => pingIndexNow([oldUrl, ...(await jobUrls([id]))]));
    }
    redirect(`/employer/jobs/${id}?saved=1`);
  }

  const { data, error } = await db
    .from("jobs")
    .insert({
      ...row,
      slug: newSlug(),
      employer_id: ctx.employer.id,
      source: "alluride",
      status: "draft",
      valid_through: new Date(Date.now() + 30 * DAY).toISOString(),
    })
    .select("id")
    .single();
  if (error || !data) return fail("Couldn't save. Please try again.");
  redirect(`/employer/jobs/${data.id}/publish`);
}

/** Pay for a listing (Stripe Checkout), subscribe to Unlimited, or publish under an active Unlimited plan. */
export async function startPublish(fd: FormData) {
  const ctx = await getEmployerContext();
  if (!ctx) redirect("/employer/sign-in");
  const jobId = str(fd, "job_id", 40);
  const plan = str(fd, "plan", 10) as PlanKey;
  if (!(await ownsJob(ctx, jobId))) redirect("/employer");

  if (plan === "unlimited") {
    if (hasUnlimited(ctx)) {
      await publishJob(jobId, "unlimited");
      updateTag("jobs");
      redirect(`/employer/jobs/${jobId}?published=1`);
    }
    redirect(await checkoutForUnlimited(ctx, await origin(), jobId, fd.get("billing") === "yearly" ? "yearly" : "monthly"));
  }
  if (plan === "volunteer") {
    const { data: job } = await createAdminClient().from("jobs").select("employment_type, status").eq("id", jobId).maybeSingle();
    if (!canPostVolunteer(ctx) || job?.employment_type !== "Volunteer" || job.status !== "draft") redirect(`/employer/jobs/${jobId}/publish`);
    await publishJob(jobId, "volunteer");
    updateTag("jobs");
    redirect(`/employer/jobs/${jobId}?published=1`);
  }
  if (!["single", "featured", "extended"].includes(plan)) redirect(`/employer/jobs/${jobId}/publish`);
  redirect(await checkoutForJob(ctx, jobId, plan as "single" | "featured" | "extended", await origin()));
}

/** Take a job down early. */
export async function closeJob(fd: FormData) {
  const ctx = await getEmployerContext();
  if (!ctx) redirect("/employer/sign-in");
  const id = str(fd, "id", 40);
  if (!(await ownsJob(ctx, id))) redirect("/employer");
  await createAdminClient().from("jobs").update({ status: "removed" }).eq("id", id).eq("employer_id", ctx.employer.id);
  updateTag("jobs");
  after(() => pingJobs([id])); // taken down: tell Bing & co.
  redirect(`/employer/jobs/${id}?closed=1`);
}

/** Update an applicant's status and private notes (only for this employer's jobs). */
export async function saveApplicant(fd: FormData) {
  const ctx = await getEmployerContext();
  if (!ctx) redirect("/employer/sign-in");
  const id = str(fd, "id", 40);
  const status = str(fd, "status", 20);
  const db = createAdminClient();
  const { data: app } = await db.from("applications").select("id, job_id").eq("id", id).maybeSingle();
  if (!app || !(await ownsJob(ctx, app.job_id)) || !(STATUSES as readonly string[]).includes(status)) redirect("/employer");
  await db.from("applications").update({ status, private_notes: str(fd, "private_notes", 5000) || null }).eq("id", id);
  revalidatePath(`/employer/applications/${id}`);
  redirect(`/employer/applications/${id}?saved=1`);
}
