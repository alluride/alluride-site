import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createAdminClient } from "./supabase/server";

export const COMPANY_CATEGORIES = {
  dealership: { label: "Dealerships", single: "Dealership" },
  oem: { label: "OEM brands", single: "OEM brand" },
  parts: { label: "Parts & accessories", single: "Parts & accessories" },
  gear: { label: "Riding gear & apparel", single: "Riding gear & apparel" },
  distributor: { label: "Distributors & retailers", single: "Distributor & retailer" },
  racing: { label: "Racing & tracks", single: "Racing & tracks" },
  tours: { label: "Tours & rentals", single: "Tours & rentals" },
  nonprofit: { label: "Nonprofits & clubs", single: "Nonprofit" },
  other: { label: "Other", single: "Powersports company" },
} as const;
export type CompanyCategory = keyof typeof COMPANY_CATEGORIES;

export type Company = {
  id: string;
  slug: string;
  name: string;
  category: CompanyCategory;
  companyType: string | null;
  description: string | null;
  location: string | null;
  website: string | null;
  logoUrl: string | null;
  logoColor: "navy" | "lime";
  openRoles: number;
  whatTheyDo: string | null;
  knownFor: string | null;
  size: "small" | "medium" | "large" | null;
  founded: number | null;
  careersUrl: string | null;
  /** e.g. "501(c)(3)", only once Eric has verified it with the IRS. */
  verifiedNonprofit: string | null;
  links: { label: string; href: string }[];
};

export const COMPANY_SIZES = { small: "Small company", medium: "Mid-size company", large: "Large company" } as const;

export const companySlug = (name: string) =>
  name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/**
 * Every company on Alluride with its number of live jobs, most open roles first.
 * Only public-safe fields are returned (nothing about careers-page checks or notes).
 */
export async function getCompanies(): Promise<Company[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");

  const supabase = createAdminClient();
  const [{ data: sources, error }, { data: live }] = await Promise.all([
    supabase.from("employer_sources").select("id, slug, company_name, category, company_type, description, location, website, logo_url, logo_color, careers_url, what_they_do, known_for, company_size, founded_year, linkedin_url, instagram_url, facebook_url, youtube_url, nonprofit_type, nonprofit_verified"),
    supabase
      .from("jobs")
      .select("source_id")
      .eq("status", "active")
      .eq("kind", "opening")
      .gt("valid_through", new Date().toISOString())
      .not("source_id", "is", null),
  ]);
  if (error || !sources) return []; // e.g. database script 6 not run yet

  const counts = new Map<string, number>();
  for (const j of live ?? []) counts.set(j.source_id, (counts.get(j.source_id) ?? 0) + 1);

  return sources
    .map((s) => ({
      id: s.id,
      slug: s.slug ?? companySlug(s.company_name),
      name: s.company_name,
      category: (s.category in COMPANY_CATEGORIES ? s.category : "other") as CompanyCategory,
      companyType: s.company_type,
      description: s.description,
      location: s.location,
      website: s.website,
      logoUrl: s.logo_url,
      logoColor: s.logo_color === "lime" ? ("lime" as const) : ("navy" as const),
      openRoles: counts.get(s.id) ?? 0,
      whatTheyDo: s.what_they_do,
      knownFor: s.known_for,
      size: (s.company_size && s.company_size in COMPANY_SIZES ? s.company_size : null) as Company["size"],
      founded: s.founded_year,
      careersUrl: s.careers_url,
      verifiedNonprofit: s.nonprofit_verified ? (s.nonprofit_type ?? "501(c)") : null,
      links: [
        ["LinkedIn", s.linkedin_url],
        ["Instagram", s.instagram_url],
        ["Facebook", s.facebook_url],
        ["YouTube", s.youtube_url],
      ]
        .filter((l): l is [string, string] => typeof l[1] === "string" && /^https?:\/\//.test(l[1]))
        .map(([label, href]) => ({ label, href })),
    }))
    .sort((a, b) => b.openRoles - a.openRoles || a.name.localeCompare(b.name));
}

export async function getCompany(slug: string) {
  return (await getCompanies()).find((c) => c.slug === slug);
}

/** The outside links on a company page (careers, website, socials), in display order. */
export function companyLinkButtons(c: Pick<Company, "careersUrl" | "website" | "links">) {
  return [
    c.careersUrl && { label: "Careers page", href: c.careersUrl },
    c.website && { label: "Website", href: c.website },
    ...c.links,
  ].filter(Boolean) as { label: string; href: string }[];
}
