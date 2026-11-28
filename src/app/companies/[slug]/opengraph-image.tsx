import { COMPANY_CATEGORIES, getCompany } from "@/lib/companies";
import { ogCard, OG_SIZE } from "@/lib/og-card";

export const alt = "Company on Alluride";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const c = await getCompany((await params).slug);
  if (!c) return ogCard({ eyebrow: "Companies", title: "Powersports companies hiring" });
  return ogCard({
    eyebrow: COMPANY_CATEGORIES[c.category].single,
    title: `${c.name} jobs`,
    lines: [[c.location, c.openRoles > 0 ? `${c.openRoles} open ${c.openRoles === 1 ? "role" : "roles"}` : ""].filter(Boolean).join("  ·  ")],
  });
}
