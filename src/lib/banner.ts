import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createAdminClient } from "./supabase/server";

export type BannerLogo = { name: string; logoUrl: string };
export type Banner =
  | { kind: "partners"; heading: string; logos: BannerLogo[] }
  | { kind: "hiring"; heading: string; logos: BannerLogo[] }
  | { kind: "none" };

/** Fewest logos needed before a banner shows (a banner with 1–2 logos looks empty). */
const MIN_LOGOS = 4;

/**
 * Which logo banner the home page shows:
 *  B) "Trusted by…" once there are enough real partners (posted with Alluride or gave permission)
 *  A) otherwise "Jobs from…" with companies that have live jobs on Alluride right now
 *  otherwise nothing (the page shows the employer-type chips instead)
 */
export async function getBanner(): Promise<Banner> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");

  const supabase = createAdminClient();
  const { data: sources } = await supabase
    .from("employer_sources")
    .select("id, company_name, logo_url, is_partner")
    .not("logo_url", "is", null);
  if (!sources?.length) return { kind: "none" };

  const partners = sources.filter((s) => s.is_partner);
  if (partners.length >= MIN_LOGOS) {
    return {
      kind: "partners",
      heading: "Trusted by leading brands and dealerships across the powersports industry",
      logos: partners.map((s) => ({ name: s.company_name, logoUrl: s.logo_url! })),
    };
  }

  const { data: live } = await supabase
    .from("jobs")
    .select("source_id")
    .eq("status", "active")
    .gt("valid_through", new Date().toISOString())
    .not("source_id", "is", null);
  const hiring = new Set((live ?? []).map((j) => j.source_id));
  const logos = sources.filter((s) => hiring.has(s.id)).map((s) => ({ name: s.company_name, logoUrl: s.logo_url! }));
  if (logos.length >= MIN_LOGOS) {
    return { kind: "hiring", heading: "Jobs from across the powersports industry", logos };
  }
  return { kind: "none" };
}
