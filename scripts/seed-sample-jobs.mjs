// Loads the sample jobs into Supabase (marked is_sample = true) so the site has something to show.
// Run from the site folder:  node --env-file=.env.local scripts/seed-sample-jobs.mjs
// Remove them before launch:  node --env-file=.env.local scripts/seed-sample-jobs.mjs --remove
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
});

if (process.argv.includes("--remove")) {
  const { error, count } = await supabase.from("jobs").delete({ count: "exact" }).eq("is_sample", true);
  if (error) throw error;
  console.log(`Removed ${count} sample jobs (and their sample applications).`);
  process.exit(0);
}

const { sampleJobs } = await import("../src/lib/sample-jobs.ts");
const day = 86_400_000;
const now = Date.now();
const ageDays = { "1 hour ago": 0, "2 hours ago": 0, "3 hours ago": 0, "5 hours ago": 0, "1 day ago": 1, "2 days ago": 2 };

const rows = sampleJobs.map((j) => {
  const posted = now - (ageDays[j.postedAgo] ?? 0) * day;
  return {
    slug: j.slug,
    title: j.title,
    category: j.category,
    company_name: j.company,
    company_type: j.companyType,
    company_website: j.companyWebsite,
    logo_color: j.logoColor,
    city: j.city ?? null,
    state: j.state ?? null,
    remote_region: j.remoteRegion ?? null,
    workplace: j.workplace,
    employment_type: j.type,
    salary_min: j.salary.min,
    salary_max: j.salary.max,
    salary_unit: j.salary.unit,
    level: j.level,
    level_key: j.levelKey,
    tags: j.tags,
    summary: j.summary,
    responsibilities: j.responsibilities,
    requirements: j.requirements,
    benefits: j.benefits,
    featured_until: j.featured ? new Date(now + 7 * day).toISOString() : null,
    early_applicant: !!j.earlyApplicant,
    source: "alluride",
    status: "active",
    date_posted: new Date(posted).toISOString(),
    valid_through: new Date(posted + 30 * day).toISOString(),
    is_sample: true,
  };
});

const { error } = await supabase.from("jobs").upsert(rows, { onConflict: "slug" });
if (error) throw error;
console.log(`Loaded ${rows.length} sample jobs.`);
