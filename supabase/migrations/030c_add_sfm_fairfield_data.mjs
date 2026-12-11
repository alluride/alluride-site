// Data (2026-12-10): SFM Fairfield (Sun & Fun Motorsports), Fairfield, Iowa, sent by Eric.
// Facts read by hand from sfmfairfield.com and its group site, sunandfunmotorsports.com.
// The Sales Rep job is the only Fairfield opening on the group's careers page, which gives just the title; it waits in Review.
// The "Powersports Mechanic" Eric saw on motorcycleindustryjobs.com is NOT here: SFM doesn't list it on its own sites,
// and we never copy from that board. Their employment page takes general applications, so that is suggested (Eric turns it on).
// Company starts paused: the group careers page mixes three stores, so the importer would mislabel jobs.
// Run from site/: node --env-file=.env.local supabase/migrations/030c_add_sfm_fairfield_data.mjs <logo file>
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { prepareLogo } from "../../src/lib/logo-image.ts";

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
const EMPLOYMENT = "https://www.sfmfairfield.com/About/Employment";
const GROUP_CAREERS = "https://www.sunandfunmotorsports.com/careers/";

const company = {
  company_name: "SFM Fairfield", slug: "sfm-fairfield", category: "dealership", company_type: "Dealership · Powersports",
  careers_url: EMPLOYMENT, website: "https://www.sfmfairfield.com/", location: "Fairfield, IA",
  description: "SFM Fairfield is a powersports dealership on East 227th Street in Fairfield, Iowa, and one of three Sun & Fun Motorsports stores, with sister locations in Iowa City and Sully. It sells new Can-Am and CFMOTO ATVs, side-by-sides and motorcycles, along with used powersports vehicles, and offers service, parts and financing. It serves southeast Iowa, including Ottumwa, Mt. Pleasant, Burlington and Washington.",
  what_they_do: "ATV, side-by-side and motorcycle sales, service and parts",
  known_for: "Can-Am and CFMOTO in southeast Iowa",
  facebook_url: "https://www.facebook.com/SFMFairfield", instagram_url: "https://www.instagram.com/sunandfunmotorsportsic/",
  youtube_url: "https://www.youtube.com/@SunandFunMotorsportsFairfield",
  general_suggested: true, general_apply_url: EMPLOYMENT,
  general_departments: ["Sales", "Service", "Parts & Accessories", "Financing", "Administration/Office", "Apparel"],
};

const { data: src, error } = await s.from("employer_sources").insert({ ...company, active: false }).select("id").single();
if (error) throw new Error("company error: " + error.message);
let logoUrl = null;
try {
  const png = await prepareLogo(await readFile(process.argv[2]));
  const path = `sources/${src.id}-${Date.now()}.png`;
  const up = await s.storage.from("logos").upload(path, png, { contentType: "image/png" });
  if (up.error) throw up.error;
  logoUrl = s.storage.from("logos").getPublicUrl(path).data.publicUrl;
  await s.from("employer_sources").update({ logo_url: logoUrl }).eq("id", src.id);
} catch (e) { console.log("logo error:", e.message); }

const { error: je } = await s.from("jobs").insert({
  title: "Sales Rep", job_category: "dealer-sales", category: "dealership-sales",
  slug: `sales-rep-sfm-fairfield-fairfield-ia-${crypto.randomUUID().slice(0, 4)}`,
  city: "Fairfield", state: "IA", postal_code: "52556", country: "US", remote_region: null, workplace: "On-site",
  employment_type: "Full-time", // not stated by SFM: Eric to confirm before publishing
  tags: ["Sales", "ATV & Side-by-Side"],
  summary: "SFM Fairfield, a Sun & Fun Motorsports dealership in Fairfield, Iowa, is hiring a Sales Rep. The store sells Can-Am and CFMOTO ATVs, side-by-sides and motorcycles, plus used powersports vehicles. SFM hasn't published the pay or full duties, so ask about them when you apply.",
  responsibilities: [], requirements: [], benefits: [],
  company_name: company.company_name, company_type: company.company_type, company_website: company.website, logo_url: logoUrl,
  source: "imported", source_id: src.id, external_url: `${GROUP_CAREERS}#fairfield-sales-rep`, external_apply_url: GROUP_CAREERS,
  status: "review", date_posted: new Date().toISOString(), valid_through: new Date(Date.now() + 30 * 86400000).toISOString(),
});
console.log("SFM Fairfield added", logoUrl ? "with logo " + logoUrl : "no logo", "| Sales Rep:", je ? "error " + je.message : "added (Review)");
