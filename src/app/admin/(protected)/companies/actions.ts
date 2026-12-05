"use server";

import { revalidatePath, updateTag } from "next/cache";
import { checkSource, setSourceLogo } from "@/lib/importer";
import { DEPARTMENTS, GENERAL_DAYS, GENERAL_PREFIX } from "@/lib/general-applications";
import { prepareLogo } from "@/lib/logo-image";
import { getAdmin } from "@/lib/supabase/auth";
import { jobUrls, pingIndexNow } from "@/lib/indexnow";
import { createAdminClient } from "@/lib/supabase/server";

export type FormState = { status: "idle" | "ok" | "error"; message?: string };

const NOT_SIGNED_IN: FormState = { status: "error", message: "Your sign-in expired. Sign in again." };
const isHttpUrl = (s: string) => {
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
};

export async function addSource(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await getAdmin())) return NOT_SIGNED_IN;
  const company_name = String(fd.get("company_name") ?? "").trim();
  const careers_url = String(fd.get("careers_url") ?? "").trim();
  const website = String(fd.get("website") ?? "").trim();
  const company_type = String(fd.get("company_type") ?? "").trim();
  if (company_name.length < 2) return { status: "error", message: "Enter the company name." };
  if (!isHttpUrl(careers_url)) return { status: "error", message: "Careers page must be a full link starting with https://" };
  if (website && !isHttpUrl(website)) return { status: "error", message: "Website must be a full link starting with https://" };

  const colors = ["navy", "lime"];
  const { error } = await createAdminClient().from("employer_sources").insert({
    company_name,
    careers_url,
    website: website || null,
    company_type: company_type || null,
    slug: company_name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    category: CATEGORY_KEYS.includes(String(fd.get("category"))) ? String(fd.get("category")) : "other",
    logo_color: colors[Math.floor(Math.random() * colors.length)],
  });
  if (error) {
    return { status: "error", message: error.code === "23505" ? "That careers page is already on your list." : "Couldn't save. Try again." };
  }
  revalidatePath("/admin/companies");
  return { status: "ok", message: `${company_name} added. Click "Check now" to import its jobs.` };
}

export async function runCheck(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await getAdmin())) return NOT_SIGNED_IN;
  const result = await checkSource(String(fd.get("id")));
  revalidatePath("/admin/companies");
  revalidatePath("/admin", "layout"); // refreshes the Jobs page and the waiting-jobs badge in the menu
  updateTag("jobs"); // removed jobs disappear from the site right away
  return { status: result.ok ? "ok" : "error", message: result.message };
}

export async function uploadLogo(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await getAdmin())) return NOT_SIGNED_IN;
  const id = String(fd.get("id"));
  const file = fd.get("logo");
  const types: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" };
  if (!(file instanceof File) || file.size === 0) return { status: "error", message: "Choose an image." };
  if (!types[file.type]) return { status: "error", message: "Use a PNG, JPG, WebP or GIF." };
  if (file.size > 1_000_000) return { status: "error", message: "Logo must be under 1 MB." };

  const supabase = createAdminClient();
  const png = await prepareLogo(Buffer.from(await file.arrayBuffer()));
  const path = `sources/${id}-${Date.now()}.png`;
  const { error } = await supabase.storage.from("logos").upload(path, png, { contentType: "image/png" });
  if (error) return { status: "error", message: "Upload failed. Try again." };
  await setSourceLogo(id, supabase.storage.from("logos").getPublicUrl(path).data.publicUrl);

  revalidatePath("/admin/companies");
  updateTag("jobs");
  return { status: "ok", message: "Logo updated on all this company's jobs." };
}

export async function removeLogo(fd: FormData) {
  if (!(await getAdmin())) return;
  await setSourceLogo(String(fd.get("id")), null);
  revalidatePath("/admin/companies");
  updateTag("jobs");
}

/** Partner = posted with Alluride or gave permission; their logo can appear under "Trusted by". */
export async function togglePartner(fd: FormData) {
  if (!(await getAdmin())) return;
  await createAdminClient()
    .from("employer_sources")
    .update({ is_partner: fd.get("is_partner") === "true" })
    .eq("id", String(fd.get("id")));
  revalidatePath("/admin/companies");
  updateTag("jobs"); // refresh the home page banner
}

/** Confirms an employer account is really this company: its future paid jobs go live without review. */
export async function setEmployerVerified(fd: FormData) {
  if (!(await getAdmin())) return;
  await createAdminClient()
    .from("employer_sources")
    .update({ employer_verified: fd.get("verified") === "true" })
    .eq("id", String(fd.get("id")));
  revalidatePath("/admin/companies");
}

export async function toggleActive(fd: FormData) {
  if (!(await getAdmin())) return;
  await createAdminClient()
    .from("employer_sources")
    .update({ active: fd.get("active") === "true" })
    .eq("id", String(fd.get("id")));
  revalidatePath("/admin/companies");
}

/**
 * Permanently deletes a company: its jobs (and their view counts), its employer account (sign-in link,
 * team members and Alluride payment history; Stripe keeps its own receipts) and the company itself.
 * Refuses when real data would be lost: jobs with applications, or an active Unlimited plan.
 */
export async function deleteSource(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await getAdmin())) return NOT_SIGNED_IN;
  const id = String(fd.get("id"));
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { status: "error", message: "Company not found. Refresh the page." };
  if (fd.get("confirm") !== "on") return { status: "error", message: "Tick the box to confirm." };
  const db = createAdminClient();
  const { data: source } = await db.from("employer_sources").select("id, company_name, employer_id").eq("id", id).maybeSingle();
  if (!source) return { status: "error", message: "Company not found. Refresh the page." };

  // The employer account behind this company (linked either way round)
  const { data: employers } = await db
    .from("employers")
    .select("id, subscription_status, subscription_period_end")
    .or(`company_id.eq.${id}${source.employer_id ? `,id.eq.${source.employer_id}` : ""}`);
  const employerIds = (employers ?? []).map((e) => e.id as string);
  const now = Date.now();
  const paying = (employers ?? []).some(
    (e) => ["active", "trialing", "past_due"].includes(e.subscription_status ?? "") &&
      (!e.subscription_period_end || new Date(e.subscription_period_end).getTime() > now),
  );
  if (paying) {
    return { status: "error", message: "This company has an active Unlimited plan. Cancel it in Stripe first, then delete." };
  }

  // Every job tied to the company: imported ones, its general application, and its employer's own posts
  const jobFilter = `source_id.eq.${id}${employerIds.length ? `,employer_id.in.(${employerIds.join(",")})` : ""}`;
  const { data: jobs } = await db.from("jobs").select("id").or(jobFilter);
  const jobIds = (jobs ?? []).map((j) => j.id as string);
  if (jobIds.length) {
    const { count } = await db.from("applications").select("id", { count: "exact", head: true }).in("job_id", jobIds);
    if (count) {
      return {
        status: "error",
        message: `Not deleted: ${count} ${count === 1 ? "person has" : "people have"} applied to this company's jobs. Pause imports instead so their applications are kept.`,
      };
    }
    const urls = await jobUrls(jobIds); // before they're gone
    const { error } = await db.from("jobs").delete().in("id", jobIds);
    if (error) return { status: "error", message: "Couldn't delete its jobs. Try again." };
    await pingIndexNow(urls);
  }
  if (employerIds.length) {
    const { error } = await db.from("employers").delete().in("id", employerIds);
    if (error) return { status: "error", message: "Couldn't delete the employer account. Try again." };
  }
  const { error } = await db.from("employer_sources").delete().eq("id", id);
  if (error) return { status: "error", message: "Couldn't delete the company. Try again." };

  revalidatePath("/admin", "layout");
  updateTag("jobs");
  return { status: "ok", message: `${source.company_name} was deleted.` };
}

const CATEGORY_KEYS = ["dealership", "oem", "parts", "gear", "distributor", "racing", "tours", "nonprofit", "other"];
const NONPROFIT_TYPES = ["501(c)(3)", "501(c)(4)", "501(c)(6)", "501(c)(7)", "501(c)(19)"];

/** What the public Companies directory shows for this employer. */
export async function saveCompanyDetails(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await getAdmin())) return NOT_SIGNED_IN;
  const category = String(fd.get("category") ?? "other");
  if (!CATEGORY_KEYS.includes(category)) return { status: "error", message: "Pick a company type." };
  const description = String(fd.get("description") ?? "").trim().slice(0, 300) || null;
  const location = String(fd.get("location") ?? "").trim().slice(0, 80) || null;
  const str = (k: string, max = 120) => String(fd.get(k) ?? "").trim().slice(0, max) || null;
  const link = (k: string) => {
    const v = str(k, 300);
    if (!v) return null;
    const url = /^https?:\/\//i.test(v) ? v : `https://${v}`;
    try { return new URL(url).protocol.startsWith("http") ? url : null; } catch { return null; }
  };
  const size = str("company_size");
  const year = Number(fd.get("founded_year"));
  const { error } = await createAdminClient()
    .from("employer_sources")
    .update({
      category, description, location,
      what_they_do: str("what_they_do"),
      known_for: str("known_for"),
      company_size: size && ["small", "medium", "large"].includes(size) ? size : null,
      founded_year: Number.isInteger(year) && year >= 1800 && year <= 2100 ? year : null,
      linkedin_url: link("linkedin_url"),
      instagram_url: link("instagram_url"),
      facebook_url: link("facebook_url"),
      youtube_url: link("youtube_url"),
      ein: /^\d{2}-?\d{7}$/.test(str("ein") ?? "") ? str("ein")!.replace(/^(\d{2})-?/, "$1-") : null,
      nonprofit_type: NONPROFIT_TYPES.includes(str("nonprofit_type") ?? "") ? str("nonprofit_type") : null,
      // Verified only with a valid EIN and type (checked by Eric in the IRS Tax Exempt Organization Search)
      nonprofit_verified: fd.get("nonprofit_verified") === "on" && /^\d{2}-?\d{7}$/.test(str("ein") ?? "") && NONPROFIT_TYPES.includes(str("nonprofit_type") ?? ""),
    })
    .eq("id", String(fd.get("id")));
  if (error) return { status: "error", message: "Couldn't save. Try again." };
  revalidatePath("/admin/companies");
  updateTag("jobs"); // refresh the public Companies pages
  return { status: "ok", message: "Saved" };
}

/**
 * Turn a company's general application ("send us your resume") on, off, or renew it.
 * It is a jobs row with kind = 'general'; it is never shown as a job opening or marked up for Google Jobs.
 */
export async function saveGeneralApplication(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await getAdmin())) return NOT_SIGNED_IN;
  const id = String(fd.get("id") ?? "");
  const on = fd.get("on") === "on";
  const url = String(fd.get("general_apply_url") ?? "").trim();
  if (url && !isHttpUrl(url)) return { status: "error", message: "Their apply page must be a full link starting with https://" };

  const db = createAdminClient();
  const { data: s } = await db
    .from("employer_sources")
    .select("id, slug, company_name, company_type, category, website, logo_url, logo_color, location")
    .eq("id", id)
    .maybeSingle();
  if (!s) return { status: "error", message: "Company not found." };
  // Unpaid "Volunteer" sign-ups are only allowed for nonprofits.
  const departments = DEPARTMENTS.filter(
    (d) => fd.getAll("departments").includes(d) && (d !== "Volunteer" || s.category === "nonprofit"),
  );
  if (on && departments.length === 0) return { status: "error", message: "Tick at least one department." };
  await db.from("employer_sources")
    .update({ general_apply_url: url || null, general_departments: departments, ...(on ? { general_suggested: false } : {}) })
    .eq("id", id);

  const { data: existing } = await db.from("jobs").select("id").eq("source_id", id).eq("kind", "general").maybeSingle();
  if (!on) {
    if (existing) await db.from("jobs").update({ status: "removed" }).eq("id", existing.id);
  } else {
    const [city, state] = (s.location ?? "").split(",").map((x: string) => x.trim());
    const row = {
      kind: "general",
      title: "General application",
      category: s.category === "dealership" ? "dealership-sales" : "operations",
      company_name: s.company_name,
      company_type: s.company_type,
      company_website: s.website,
      logo_url: s.logo_url,
      logo_color: s.logo_color === "lime" ? "lime" : "navy",
      city: city || null,
      state: state && /^[A-Z]{2}$/.test(state) ? state : null,
      workplace: "On-site",
      employment_type: "Full-time",
      summary: `${s.company_name} keeps resumes on file for future roles.`,
      source: "imported",
      external_apply_url: url || s.website,
      departments,
      status: "active",
      valid_through: new Date(Date.now() + GENERAL_DAYS * 86_400_000).toISOString(),
      reminder_sent_at: null, // next reminder comes 7 days before the new end date
    };
    const { error } = existing
      ? await db.from("jobs").update(row).eq("id", existing.id)
      : await db.from("jobs").insert({ ...row, source_id: id, slug: `${GENERAL_PREFIX}${s.slug ?? id}` });
    if (error) return { status: "error", message: `Couldn't save: ${error.message}` };
  }
  revalidatePath("/admin/companies");
  updateTag("jobs");
  return { status: "ok", message: on ? `Live for ${GENERAL_DAYS} days` : "Turned off" };
}
