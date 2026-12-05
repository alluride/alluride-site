import "server-only";
import { createHash } from "node:crypto";
import { prepareLogo } from "./logo-image";
import { JOB_CATEGORIES } from "./job-categories";
import { createAdminClient } from "./supabase/server";
import { pingJobs } from "./indexnow";

/*
 * Job importer: reads an employer's own careers page with Firecrawl and turns its jobs into
 * "review" jobs on Alluride. Eric approves each one before it goes live.
 *
 * Credit use per check (Firecrawl):
 *   1  credit  - plain read of the careers page (stop here if nothing changed)
 *   5  credits - AI read of the careers page to list its jobs (only when the page changed)
 *   5  credits - AI read of each NEW job's own page for full details
 * Before any of that, a FREE look at the page (plain web request) skips dead links and pages with
 * no sign of jobs. Each check stops at CREDIT_BUDGET_PER_CHECK (the rest waits for the next check),
 * and no check runs once fewer than CREDIT_RESERVE credits are left this month.
 * Firecrawl itself follows each site's robots.txt rules.
 */

const FIRECRAWL_URL = "https://api.firecrawl.dev/v2/scrape";
/** Most new jobs to fetch in one check (protects credits and keeps a check under ~1 minute). */
const MAX_NEW_JOBS_PER_CHECK = 8;
/** Most Firecrawl credits one company's check may use; leftover jobs are read on the next check. */
const CREDIT_BUDGET_PER_CHECK = 25;
/** Keep this many credits for the rest of the month: below it, checks don't start. */
export const CREDIT_RESERVE = 40;
const COST = { plain: 1, ai: 5 } as const;
const BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
/** Free plan allows 10 reads per minute. */
const PAUSE_BETWEEN_READS_MS = 6500;
const DAY = 86_400_000;

const CATEGORY_BY_NAME = new Map(JOB_CATEGORIES.map((c) => [c.name, c]));

type Source = {
  id: string;
  company_name: string;
  company_type: string | null;
  website: string | null;
  careers_url: string | null;
  logo_url: string | null;
  logo_color: string;
  last_content_hash: string | null;
};

type ListedJob = { title: string; url?: string; location?: string };
type JobDetails = {
  is_job_posting?: boolean;
  title: string;
  city?: string | null;
  state?: string | null;
  postal_code?: string | null;
  country?: string | null;
  is_remote?: boolean;
  employment_type?: string;
  salary_min?: number | null;
  salary_max?: number | null;
  salary_period?: string | null;
  experience?: string | null;
  level?: string | null;
  category?: string;
  summary?: string;
  responsibilities?: string[];
  requirements?: string[];
  benefits?: string[];
  skills?: string[];
};

export type CheckResult = { ok: boolean; message: string };

// ---------- Firecrawl ----------

async function firecrawl(url: string, formats: unknown[]) {
  const key = process.env.FIRECRAWL_API_KEY;
  if (!key) throw new Error("Add FIRECRAWL_API_KEY to site/.env.local first.");
  const res = await fetch(FIRECRAWL_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ url, formats, onlyMainContent: true }),
  });
  if (res.status === 402) throw new Error("Out of Firecrawl credits for this month.");
  if (res.status === 429) throw new Error("Firecrawl rate limit hit. Try again in a minute.");
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.success) {
    throw new Error(`Firecrawl couldn't read ${url} (${res.status}${body.error ? `: ${body.error}` : ""})`);
  }
  return body.data as {
    markdown?: string;
    json?: unknown;
    branding?: { images?: { logo?: string | null } };
    metadata?: Record<string, unknown>;
  };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const listSchema = {
  type: "object",
  properties: {
    jobs: {
      type: "array",
      description:
        "Only real job openings (positions someone can apply for) listed on this page. Do NOT include promotions, sales events, vehicles or inventory, blog posts, store pages, navigation links, or a general careers/employment page.",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          url: {
            type: "string",
            description: "Absolute URL of this job's own detail page. Leave empty if the job is only described on this page.",
          },
          location: { type: "string" },
        },
        required: ["title"],
      },
    },
    accepts_general_applications: {
      type: "boolean",
      description:
        "true if this page invites people to send a resume or fill in a general application even when there is no specific opening (e.g. 'Submit your resume', 'General consideration', a department dropdown with Sales, Service, Parts).",
    },
  },
  required: ["jobs"],
};

/** Jobs written out on the careers page itself (no page of their own): all details in one read. */
const onPageSchema = () => ({
  type: "object",
  properties: {
    jobs: {
      type: "array",
      description: "Every real job opening described on this page, with its full details.",
      items: detailSchema,
    },
  },
  required: ["jobs"],
});

const detailSchema = {
  type: "object",
  properties: {
    is_job_posting: {
      type: "boolean",
      description:
        "true only if this page describes ONE specific job opening. false for error pages (e.g. Page Not Found), promotions, store or inventory pages, or a general careers page.",
    },
    title: { type: "string" },
    city: { type: "string" },
    state: { type: "string", description: "US state as a 2-letter code, e.g. CO (or the Canadian province code)" },
    postal_code: { type: "string", description: "ZIP or postal code of the job location, only if stated on the page" },
    country: { type: "string", description: "Country of the job location as a 2-letter ISO code, e.g. US, CA. Use US unless the page says otherwise." },
    is_remote: { type: "boolean" },
    employment_type: { type: "string", enum: ["Full-time", "Part-time", "Seasonal"] },
    salary_min: { type: "number", description: "Lowest pay as a number, only if stated on the page" },
    salary_max: { type: "number", description: "Highest pay as a number, only if stated on the page" },
    salary_period: { type: "string", enum: ["HOUR", "YEAR"] },
    experience: { type: "string", description: "Short experience requirement, e.g. '2-4 years' or 'Entry level'" },
    level: { type: "string", enum: ["entry", "mid", "senior"] },
    category: {
      type: "string",
      enum: JOB_CATEGORIES.map((c) => c.name),
      description:
        "The single best-fitting job category. Titles starting with (Dealer) are for jobs at a dealership. Any technician or mechanic role (motorcycle, suspension, service, lot or setup tech who works on vehicles) is 'Mechanic/Technician'. Use a Manager category only when the job title says manager, director or supervisor. Drivers and lot porters are '(Dealer) Lot Porter'. Service writers and advisors are '(Dealer) Service Advisor/Writer'. Ride, trip and tour guides use the matching Guide category (snowmobile, ADV, motorcycle tour, off-road/ATV/UTV, watercraft); tour or rental desk, booking, fleet and shuttle jobs are 'Tour & Rental Operations'.",
    },
    summary: { type: "string", description: "2-3 sentence summary of the role in plain language" },
    responsibilities: { type: "array", items: { type: "string" }, description: "Up to 8 key duties" },
    requirements: { type: "array", items: { type: "string" }, description: "Up to 8 requirements" },
    benefits: { type: "array", items: { type: "string" }, description: "Benefits, only if listed" },
    skills: { type: "array", items: { type: "string" }, description: "Up to 3 short skill tags, e.g. 'Diagnostics'" },
  },
  required: ["is_job_posting", "title", "summary", "category"],
};

// ---------- helpers ----------

const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 70);

function normalizeUrl(raw: string, base: string) {
  try {
    const u = new URL(raw, base);
    u.hash = "";
    return u.toString();
  } catch {
    return null;
  }
}

const clean = (arr: unknown, max = 8) =>
  (Array.isArray(arr) ? arr : []).map((x) => String(x).trim()).filter(Boolean).slice(0, max);

/**
 * Finds the company's logo with Firecrawl's "branding" read of its website (1 credit),
 * converts it to a clean PNG (this also strips anything risky from SVG logos), and stores it.
 */
async function findAndSaveLogo(source: Source) {
  try {
    const site = source.website || source.careers_url;
    if (!site) return null;
    const data = await firecrawl(site, ["branding"]);
    const raw = data.branding?.images?.logo;
    if (!raw) return null;

    let bytes: Buffer;
    if (raw.startsWith("data:")) {
      const comma = raw.indexOf(",");
      const meta = raw.slice(5, comma);
      const payload = raw.slice(comma + 1);
      bytes = meta.includes(";base64") ? Buffer.from(payload, "base64") : Buffer.from(decodeURIComponent(payload));
    } else {
      const url = normalizeUrl(raw, site);
      if (!url) return null;
      const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      if (!res.ok) return null;
      bytes = Buffer.from(await res.arrayBuffer());
    }
    if (bytes.byteLength < 100 || bytes.byteLength > 5_000_000) return null;

    const png = await prepareLogo(bytes);

    const supabase = createAdminClient();
    const path = `sources/${source.id}-${Date.now()}.png`;
    const { error } = await supabase.storage.from("logos").upload(path, png, { contentType: "image/png" });
    if (error) return null;
    return supabase.storage.from("logos").getPublicUrl(path).data.publicUrl;
  } catch (e) {
    console.error(`Logo for ${source.company_name} failed:`, (e as Error).message);
    return null;
  }
}

/** Placeholder row so a non-job link on a careers page isn't read again (saves credits). Never shown on the site. */
async function rememberNonJob(source: Source, url: string, title: string) {
  await createAdminClient().from("jobs").insert({
    slug: `skipped-${crypto.randomUUID()}`,
    title: title.slice(0, 150) || "Not a job",
    category: "dealership-sales",
    company_name: source.company_name,
    workplace: "On-site",
    employment_type: "Full-time",
    summary: "Skipped by the importer: this link is not a job posting.",
    source: "imported",
    source_id: source.id,
    external_url: url,
    status: "rejected",
    valid_through: new Date().toISOString(),
  });
}

const NOT_A_JOB =
  /page not found|404|not available|^careers?$|^employment( application| opportunities)?$|^jobs?$|^join (our|the) (team|crew)$|^(sales|service|parts|parts (and|&) accessories|accessories|finance|financing|administration|administration\/office|office|apparel|general (application|consideration)|apply( now| online| here)?|submit (a |your )?resume|(online |job )?application|open positions?|current openings)$/i;

/** Free look at a careers page (a plain web request, no Firecrawl credits). */
async function freeLook(url: string): Promise<{ status: number; text: string } | null> {
  try {
    const res = await fetch(url, { headers: { "user-agent": BROWSER_UA, accept: "text/html" }, signal: AbortSignal.timeout(15_000), redirect: "follow" });
    const html = await res.text();
    const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    return { status: res.status, text };
  } catch {
    return null; // network trouble: let Firecrawl try
  }
}

/** Firecrawl credits left this month (null if Firecrawl doesn't say). */
export async function firecrawlCreditsLeft(): Promise<number | null> {
  const key = process.env.FIRECRAWL_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch("https://api.firecrawl.dev/v2/team/credit-usage", { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(10_000) });
    const body = await res.json();
    return typeof body?.data?.remainingCredits === "number" ? body.data.remainingCredits : null;
  } catch {
    return null;
  }
}

/** Use one logo for the company everywhere: on the source and all its jobs. */
export async function setSourceLogo(sourceId: string, logoUrl: string | null) {
  const supabase = createAdminClient();
  await supabase.from("employer_sources").update({ logo_url: logoUrl }).eq("id", sourceId);
  await supabase.from("jobs").update({ logo_url: logoUrl }).eq("source_id", sourceId);
}

// ---------- main ----------

export async function checkSource(sourceId: string): Promise<CheckResult> {
  const supabase = createAdminClient();
  const { data: source } = await supabase.from("employer_sources").select("*").eq("id", sourceId).maybeSingle<Source>();
  if (!source) return { ok: false, message: "Source not found." };
  if (!source.careers_url) return { ok: false, message: "No careers page to check (this company posts directly)." };

  const finish = async (ok: boolean, message: string, extra: Record<string, unknown> = {}) => {
    await supabase
      .from("employer_sources")
      .update({ last_checked_at: new Date().toISOString(), last_status: message, ...extra })
      .eq("id", source.id);
    return { ok, message };
  };

  try {
    const now = Date.now();

    // Free look first: skip dead links and pages with no sign of jobs without spending credits.
    // (Bot walls such as "Just a moment..." can't be judged this way, so those go on to Firecrawl.)
    const look = await freeLook(source.careers_url);
    if (look && (look.status === 404 || look.status === 410)) {
      return finish(false, `Careers page not found (${look.status}). Update the link in admin Companies. No credits used.`);
    }
    const botWall = !look || look.status >= 400 || /just a moment|attention required|enable javascript and cookies/i.test(look.text.slice(0, 400));
    if (!botWall && look.text.length > 500 && !/(jobs?|careers?|positions?|hiring|employment|apply|openings?|resumes?|join (our|the) (team|crew))/i.test(look.text)) {
      return finish(true, "No sign of jobs on the careers page. Skipped, no credits used.");
    }

    // Keep a reserve of credits for the rest of the month
    const left = await firecrawlCreditsLeft();
    if (left !== null && left < CREDIT_RESERVE) {
      return finish(false, `Skipped: only ${left} Firecrawl credits left this month (keeping ${CREDIT_RESERVE} in reserve).`);
    }
    let spent = 0;

    // 0) Company logo, once (1 credit)
    let logoUrl = source.logo_url;
    if (!logoUrl) {
      logoUrl = await findAndSaveLogo(source);
      spent += COST.plain;
      if (logoUrl) await setSourceLogo(source.id, logoUrl);
      await sleep(PAUSE_BETWEEN_READS_MS);
    }

    // 1) Cheap read: has the careers page changed since last time?
    const plain = await firecrawl(source.careers_url, ["markdown"]);
    spent += COST.plain;
    const hash = createHash("sha256").update(plain.markdown ?? "").digest("hex");
    if (hash === source.last_content_hash) {
      // Unchanged: keep its live jobs from expiring.
      await supabase
        .from("jobs")
        .update({ valid_through: new Date(now + 30 * DAY).toISOString() })
        .eq("source_id", source.id)
        .eq("kind", "opening") // general applications keep their own 90-day renewal
        .in("status", ["active", "review"]);
      return finish(true, "No changes since last check.");
    }

    // 2) AI read: list the jobs on the page
    await sleep(PAUSE_BETWEEN_READS_MS);
    const list = await firecrawl(source.careers_url, [{ type: "json", schema: listSchema }]);
    spent += COST.ai;
    const listed = (list.json as { jobs?: ListedJob[]; accepts_general_applications?: boolean }) ?? {};
    // Flag companies whose careers page takes general applications (shown in admin Companies and Review)
    if (listed.accepts_general_applications) {
      await supabase.from("employer_sources").update({ general_suggested: true }).eq("id", source.id);
    }
    const page = source.careers_url!; // checked at the start of checkSource
    const careersUrl = normalizeUrl(page, page);
    const jobs = (listed.jobs ?? [])
      .filter((j) => !!j.title?.trim() && !NOT_A_JOB.test(j.title.trim()))
      .map((j) => {
        const url = j.url ? normalizeUrl(j.url, page) : null;
        // Jobs written out on the careers page itself get their own address: careers page + #job-title
        const onPage = !url || url === careersUrl;
        return { ...j, onPage, url: onPage ? `${careersUrl}#${slugify(j.title)}` : url };
      })
      .filter((j): j is ListedJob & { url: string; onPage: boolean } => !!j.url);
    const currentUrls = new Set(jobs.map((j) => j.url));

    // 3) Compare with what we already have
    const { data: existing } = await supabase
      .from("jobs")
      .select("id, external_url, status")
      .eq("source_id", source.id)
      .eq("kind", "opening");
    const known = new Map((existing ?? []).map((j) => [j.external_url as string, j]));

    // Jobs that disappeared from the careers page: take them down
    const gone = (existing ?? []).filter((j) => !currentUrls.has(j.external_url) && ["active", "review"].includes(j.status));
    if (gone.length) {
      await supabase.from("jobs").update({ status: "removed" }).in("id", gone.map((j) => j.id));
      // Live ones came down: tell Bing & co. (never fails the check)
      await pingJobs(gone.filter((j) => j.status === "active").map((j) => j.id));
    }
    // Jobs still listed: keep them from expiring
    const stillThere = (existing ?? []).filter((j) => currentUrls.has(j.external_url) && ["active", "review"].includes(j.status));
    if (stillThere.length) {
      await supabase
        .from("jobs")
        .update({ valid_through: new Date(now + 30 * DAY).toISOString() })
        .in("id", stillThere.map((j) => j.id));
    }

    // 4) New jobs: read each job's own page for the details
    const fresh = jobs.filter((j) => !known.has(j.url));
    const toFetch = fresh.slice(0, MAX_NEW_JOBS_PER_CHECK);
    let added = 0;
    let skipped = 0;
    const problems: string[] = [];
    let processed = 0; // new jobs dealt with in this check (the rest wait for the credit budget)
    const canSpend = (cost: number) => spent + cost <= CREDIT_BUDGET_PER_CHECK;
    // Jobs described on the careers page itself: one read gets all of their details
    let onPageDetails: JobDetails[] = [];
    let onPageRead = false;
    if (toFetch.some((j) => j.onPage) && canSpend(COST.ai)) {
      await sleep(PAUSE_BETWEEN_READS_MS);
      onPageRead = true;
      spent += COST.ai;
      try {
        const res = await firecrawl(careersUrl!, [{ type: "json", schema: onPageSchema() }]);
        onPageDetails = ((res.json as { jobs?: JobDetails[] })?.jobs ?? []).filter((d) => d?.title);
      } catch (e) {
        problems.push(`careers page details: ${(e as Error).message}`);
      }
    }
    const sameTitle = (a: string, b: string) => slugify(a) === slugify(b);
    for (const j of toFetch) {
      if (j.onPage ? !onPageRead : !canSpend(COST.ai)) continue; // over this check's credit budget: next check
      processed++;
      try {
        let d: JobDetails;
        if (j.onPage) {
          const match = onPageDetails.find((x) => sameTitle(x.title, j.title)) ?? onPageDetails.find((x) => slugify(x.title).includes(slugify(j.title)) || slugify(j.title).includes(slugify(x.title)));
          if (!match) {
            // Listed but not described as a job (often a department name or a form link): remember it so it's not paid for again
            await rememberNonJob(source, j.url, j.title);
            skipped++;
            continue;
          }
          d = match;
        } else {
          await sleep(PAUSE_BETWEEN_READS_MS);
          spent += COST.ai;
          const page = await firecrawl(j.url, [{ type: "json", schema: detailSchema }]);
          d = (page.json ?? {}) as JobDetails;
        }
        const title = (d.title || j.title).trim().slice(0, 150);
        if (d.is_job_posting === false || NOT_A_JOB.test(title)) {
          await rememberNonJob(source, j.url, title);
          skipped++;
          continue;
        }
        const remote = !!d.is_remote;
        const country = /^[A-Za-z]{2}$/.test(d.country?.trim() ?? "") ? d.country!.trim().toUpperCase() : "US";
        const zip = d.postal_code?.trim() ?? "";
        const postalCode = country === "US" ? (/^\d{5}(-\d{4})?$/.test(zip) ? zip.slice(0, 5) : null) : (/^[A-Za-z0-9 -]{3,10}$/.test(zip) ? zip.toUpperCase() : null);
        const cat = CATEGORY_BY_NAME.get(d.category ?? "") ?? CATEGORY_BY_NAME.get("Other")!;
        const hasPay = typeof d.salary_min === "number" && d.salary_min > 0;
        const { error } = await supabase.from("jobs").insert({
          slug: `${slugify(`${title} ${source.company_name} ${remote ? "remote" : d.city ?? ""} ${d.state ?? ""}`)}-${crypto.randomUUID().slice(0, 4)}`,
          title,
          category: cat.group,
          job_category: cat.slug,
          company_name: source.company_name,
          company_type: source.company_type,
          company_website: source.website,
          logo_color: source.logo_color,
          logo_url: logoUrl,
          city: remote ? null : d.city?.trim() || null,
          state: remote || !["US", "CA"].includes(country) ? null : d.state?.trim().slice(0, 2).toUpperCase() || null,
          postal_code: remote ? null : postalCode,
          country: remote ? "US" : country,
          remote_region: remote ? "US" : null,
          workplace: remote ? "Remote" : "On-site",
          employment_type: ["Full-time", "Part-time", "Seasonal"].includes(d.employment_type ?? "") ? d.employment_type : "Full-time",
          salary_min: hasPay ? d.salary_min : null,
          salary_max: hasPay ? d.salary_max ?? d.salary_min : null,
          salary_unit: hasPay ? (d.salary_period === "HOUR" ? "HOUR" : "YEAR") : null,
          level: d.experience?.slice(0, 40) || null,
          level_key: ["entry", "mid", "senior"].includes(d.level ?? "") ? d.level : null,
          tags: clean(d.skills, 3),
          summary: (d.summary || `${source.company_name} is hiring a ${title}.`).slice(0, 1200),
          responsibilities: clean(d.responsibilities),
          requirements: clean(d.requirements),
          benefits: clean(d.benefits),
          source: "imported",
          source_id: source.id,
          external_url: j.url,
          external_apply_url: j.onPage ? careersUrl : j.url,
          status: "review",
          date_posted: new Date().toISOString(),
          valid_through: new Date(now + 30 * DAY).toISOString(),
        });
        if (error) problems.push(`${title}: ${error.message}`);
        else added++;
      } catch (e) {
        problems.push(`${j.title}: ${(e as Error).message}`);
      }
    }

    const parts = [
      `${jobs.length} job${jobs.length === 1 ? "" : "s"} on page`,
      `${added} new for review`,
      skipped ? `${skipped} non-job links skipped` : "",
      gone.length ? `${gone.length} removed` : "",
      fresh.length > processed ? `${fresh.length - processed} more next check` : "",
      jobs.length === 0 && listed.accepts_general_applications ? "looks like a general application page: turn it on in admin Companies" : "",
      `~${spent} credits used`,
      problems.length ? `${problems.length} couldn't be read` : "",
    ].filter(Boolean);
    if (problems.length) console.error("Importer problems:", problems);

    // Only remember the page as "seen" once every new job has been fetched, so leftovers are picked up next time.
    const done = processed === fresh.length && problems.length === 0;
    return finish(true, parts.join(" · "), {
      last_job_count: jobs.length,
      ...(done ? { last_content_hash: hash } : {}),
    });
  } catch (e) {
    return finish(false, (e as Error).message);
  }
}
