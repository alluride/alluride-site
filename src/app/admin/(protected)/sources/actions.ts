"use server";

import { revalidatePath, updateTag } from "next/cache";
import { checkSource, setSourceLogo } from "@/lib/importer";
import { prepareLogo } from "@/lib/logo-image";
import { getAdmin } from "@/lib/supabase/auth";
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
  revalidatePath("/admin/sources");
  return { status: "ok", message: `${company_name} added. Click "Check now" to import its jobs.` };
}

export async function runCheck(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await getAdmin())) return NOT_SIGNED_IN;
  const result = await checkSource(String(fd.get("id")));
  revalidatePath("/admin/sources");
  revalidatePath("/admin/review");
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

  revalidatePath("/admin/sources");
  updateTag("jobs");
  return { status: "ok", message: "Logo updated on all this company's jobs." };
}

export async function removeLogo(fd: FormData) {
  if (!(await getAdmin())) return;
  await setSourceLogo(String(fd.get("id")), null);
  revalidatePath("/admin/sources");
  updateTag("jobs");
}

/** Partner = posted with Alluride or gave permission; their logo can appear under "Trusted by". */
export async function togglePartner(fd: FormData) {
  if (!(await getAdmin())) return;
  await createAdminClient()
    .from("employer_sources")
    .update({ is_partner: fd.get("is_partner") === "true" })
    .eq("id", String(fd.get("id")));
  revalidatePath("/admin/sources");
  updateTag("jobs"); // refresh the home page banner
}

/** Confirms an employer account is really this company: its future paid jobs go live without review. */
export async function setEmployerVerified(fd: FormData) {
  if (!(await getAdmin())) return;
  await createAdminClient()
    .from("employer_sources")
    .update({ employer_verified: fd.get("verified") === "true" })
    .eq("id", String(fd.get("id")));
  revalidatePath("/admin/sources");
}

export async function toggleActive(fd: FormData) {
  if (!(await getAdmin())) return;
  await createAdminClient()
    .from("employer_sources")
    .update({ active: fd.get("active") === "true" })
    .eq("id", String(fd.get("id")));
  revalidatePath("/admin/sources");
}

const CATEGORY_KEYS = ["dealership", "oem", "parts", "gear", "distributor", "racing", "other"];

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
    })
    .eq("id", String(fd.get("id")));
  if (error) return { status: "error", message: "Couldn't save. Try again." };
  revalidatePath("/admin/sources");
  updateTag("jobs"); // refresh the public Companies pages
  return { status: "ok", message: "Saved" };
}
