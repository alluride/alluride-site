"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { companySlug } from "@/lib/companies";
import { getEmployerContext, getUser } from "@/lib/employer";
import { prepareLogo } from "@/lib/logo-image";
import { createAdminClient } from "@/lib/supabase/server";

export type OnboardState = { status: "idle" | "error"; message?: string; values?: Record<string, string> };

const CATEGORY_KEYS = ["dealership", "oem", "parts", "gear", "distributor", "racing", "tours", "other"];
const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

function domainOf(url: string) {
  try {
    return new URL(url.startsWith("http") ? url : `https://${url}`).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}

/** Creates the employer account and its company profile (or links to an existing company by website). */
export async function createEmployer(_prev: OnboardState, fd: FormData): Promise<OnboardState> {
  const user = await getUser();
  if (!user) redirect("/employer/sign-in");
  if (await getEmployerContext()) redirect("/employer");

  const name = String(fd.get("company_name") ?? "").trim().slice(0, 120);
  const websiteRaw = String(fd.get("website") ?? "").trim().slice(0, 200);
  const category = String(fd.get("category") ?? "dealership");
  const location = String(fd.get("location") ?? "").trim().slice(0, 80);
  const description = String(fd.get("description") ?? "").trim().slice(0, 300);
  const values = { company_name: name, website: websiteRaw, category, location, description };

  if (name.length < 2) return { status: "error", message: "Enter your company name.", values };
  if (!CATEGORY_KEYS.includes(category)) return { status: "error", message: "Choose what kind of company you are.", values };
  if (location.length < 2) return { status: "error", message: "Enter your city and state.", values };
  const domain = websiteRaw ? domainOf(websiteRaw) : null;
  if (websiteRaw && !domain) return { status: "error", message: "That website doesn't look right.", values };
  const website = domain ? `https://${domain}` : null;

  const db = createAdminClient();

  // Is this company already on Alluride (e.g. we list jobs from its careers page)? Link to it.
  let companyId: string | null = null;
  let linkedExisting = false;
  if (domain) {
    const { data: candidates } = await db.from("employer_sources").select("id, website, employer_id").is("employer_id", null).not("website", "is", null);
    const match = (candidates ?? []).find((c) => domainOf(c.website!) === domain);
    if (match) {
      companyId = match.id;
      linkedExisting = true;
    }
  }

  // Otherwise create a new company profile
  if (!companyId) {
    let slug = companySlug(name) || "company";
    const { data: taken } = await db.from("employer_sources").select("slug").like("slug", `${slug}%`);
    const used = new Set((taken ?? []).map((t) => t.slug));
    for (let i = 2; used.has(slug); i++) slug = `${companySlug(name)}-${i}`;
    const { data: created, error } = await db
      .from("employer_sources")
      .insert({
        company_name: name,
        slug,
        category,
        website,
        location,
        description: description || null,
        active: false, // nothing to import: this employer posts directly
        employer_verified: false, // Eric verifies each new employer once (stops impersonation)
        logo_color: Math.random() < 0.5 ? "navy" : "lime",
      })
      .select("id")
      .single();
    if (error || !created) return { status: "error", message: "Couldn't create your company. Please try again.", values };
    companyId = created.id;
  }

  const { data: employer, error: empErr } = await db
    .from("employers")
    .insert({ name, website, company_type: category, company_id: companyId, logo_color: "navy" })
    .select("id")
    .single();
  if (empErr || !employer) return { status: "error", message: "Couldn't create your account. Please try again.", values };
  await db.from("employer_members").insert({ employer_id: employer.id, user_id: user.id, role: "owner" });
  await db.from("employer_sources").update({ employer_id: employer.id }).eq("id", companyId);

  // Optional logo (only for a brand-new company profile)
  const logo = fd.get("logo");
  if (!linkedExisting && logo instanceof File && logo.size > 0 && logo.size <= 1_000_000 && LOGO_TYPES.includes(logo.type)) {
    try {
      const png = await prepareLogo(Buffer.from(await logo.arrayBuffer()));
      const path = `sources/${companyId}-${Date.now()}.png`;
      const up = await db.storage.from("logos").upload(path, png, { contentType: "image/png" });
      if (!up.error) {
        await db.from("employer_sources").update({ logo_url: db.storage.from("logos").getPublicUrl(path).data.publicUrl }).eq("id", companyId);
      }
    } catch {
      // logo is optional; they can add it later
    }
  }

  updateTag("jobs");
  redirect(linkedExisting ? "/employer?welcome=linked" : "/employer?welcome=1");
}
