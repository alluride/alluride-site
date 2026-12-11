// Data (2026-12-09): Fun Bike Center (San Diego Motorsports DBA Fun Bike Center), sent by Eric.
// Part of California Motorsports Group, which shares one Paylocity careers board with Temecula Motorsports.
// Company starts paused (Firecrawl credits are low); its careers_url is the group board.
// The Sales Associate job was read by hand from Paylocity and waits in Review.
// Run from site/: node --env-file=.env.local supabase/migrations/029b_add_fun_bike_center_data.mjs <logo file>
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { prepareLogo } from "../../src/lib/logo-image.ts";

const LOGO = process.argv[2];
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
const slugify = (t) => t.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 70);
const DAY = 86400000;

const company = {
  company_name: "Fun Bike Center", slug: "fun-bike-center", category: "dealership", company_type: "Dealership · Powersports",
  careers_url: "https://recruiting.paylocity.com/Recruiting/Jobs/All/5c11e261-aeff-4eeb-9d6f-79fa7a5c0c1d",
  website: "https://www.funbike.com/", location: "San Diego, CA",
  description: "Fun Bike Center is a multi-line powersports dealership on Kearny Villa Road in San Diego, California, and part of California Motorsports Group, a group of dealerships across California. It sells new and pre-owned motorcycles, ATVs, side-by-sides and personal watercraft from Honda, Yamaha, Kawasaki, Suzuki, Can-Am, Sea-Doo and Polaris, with a large service department and a full parts and accessories store.",
  what_they_do: "Motorcycle, ATV, side-by-side and watercraft sales, service and parts",
  known_for: "Honda, Yamaha, Kawasaki, Suzuki, Can-Am, Sea-Doo and Polaris in San Diego",
  instagram_url: "https://www.instagram.com/funbikecentersd/", facebook_url: "https://www.facebook.com/FunBikeSanDiego/",
};

const apply = "https://recruiting.paylocity.com/Recruiting/Jobs/Details/992044";
const job = {
  title: "Sales Associate", job_category: "dealer-sales", category: "dealership-sales",
  city: "San Diego", state: "CA", postal_code: "92123", workplace: "On-site", employment_type: "Full-time",
  salary_min: 70000, salary_max: 100000, salary_unit: "YEAR", level_key: "mid", level: "2 years sales preferred",
  tags: ["Sales", "Customer Service", "Communication"],
  summary: "Fun Bike Center, a multi-line powersports dealership in San Diego, is hiring a full-time Sales Associate to sell Honda, Yamaha, Kawasaki, Suzuki, Sea-Doo, Can-Am and Polaris. Pay is $17.75 an hour plus commission, about $70,000 to $100,000 a year. A California vehicle sales license is required.",
  responsibilities: [
    "Help customers choose the right motorcycle, off-road vehicle or watercraft",
    "Make follow-up calls and emails to prospective buyers",
    "Meet the department's sales goals",
    "Keep up with product knowledge for each brand and its models",
    "Complete sales paperwork accurately",
    "Keep inventory clean and well presented, and move units as directed by the sales managers",
  ],
  requirements: [
    "California vehicle sales license (required)",
    "2 years of sales experience preferred",
    "Excellent communication skills",
    "Self-motivated, with a positive, customer-first attitude",
    "Riding experience a plus, not required",
  ],
  benefits: [
    "$17.75/hour plus commission ($70,000–$100,000 a year, commission based)",
    "Medical, dental and vision insurance",
    "Life, accident, hospital and critical illness insurance",
    "401(k) retirement plan",
    "Paid time off and holiday pay",
  ],
};

const { data: src, error } = await s.from("employer_sources").insert({ ...company, active: false }).select("id").single();
if (error) throw new Error("company error: " + error.message);
let logoUrl = null;
try {
  const png = await prepareLogo(await readFile(LOGO));
  const path = `sources/${src.id}-${Date.now()}.png`;
  const up = await s.storage.from("logos").upload(path, png, { contentType: "image/png" });
  if (up.error) throw up.error;
  logoUrl = s.storage.from("logos").getPublicUrl(path).data.publicUrl;
  await s.from("employer_sources").update({ logo_url: logoUrl }).eq("id", src.id);
} catch (e) { console.log("logo error:", e.message); }

const { error: je } = await s.from("jobs").insert({
  ...job,
  slug: `${slugify(`${job.title} ${company.company_name} ${job.city} ${job.state}`)}-${crypto.randomUUID().slice(0, 4)}`,
  company_name: company.company_name, company_type: company.company_type, company_website: company.website, logo_url: logoUrl,
  country: "US", remote_region: null, source: "imported", source_id: src.id,
  external_url: apply, external_apply_url: apply,
  status: "review", date_posted: new Date().toISOString(), valid_through: new Date(Date.now() + 30 * DAY).toISOString(),
});
console.log("Fun Bike Center added", logoUrl ? "with logo" : "no logo", "| job:", je ? "error " + je.message : "added (Review)");
