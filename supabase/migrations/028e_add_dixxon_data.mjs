// Data (2026-12-05): Dixxon Flannel Co. (Eric's request). Company starts paused (Firecrawl credits are low);
// its 4 current openings are added to Review by hand from dixxon.com/a/careers (no credits used).
// Run from site/: node --env-file=.env.local supabase/migrations/028e_add_dixxon_data.mjs <logo.png>
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { prepareLogo } from "../../src/lib/logo-image.ts";

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
const slugify = (t) => t.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 70);
const DAY = 86400000;
const CAREERS = "https://www.dixxon.com/a/careers";

const company = {
  company_name: "Dixxon Flannel Co.", slug: "dixxon-flannel-co", category: "gear", company_type: "Moto lifestyle apparel brand",
  careers_url: CAREERS, website: "https://www.dixxon.com/", location: "Tempe, AZ", founded_year: 2013,
  description: "Dixxon Flannel Co. makes limited-release flannels, workwear and riding apparel rooted in motorcycle, skate, lowrider and punk culture. It rolled out its first flannel in 2013, makes each flannel design only once, and runs showrooms in Tempe, Arizona and Sturgis, South Dakota, with a fulfillment center in Chandler, Arizona.",
  what_they_do: "Limited-release flannels, workwear, riding apparel and accessories", known_for: "Limited-run flannels from moto culture; showrooms in Tempe and Sturgis",
  instagram_url: "https://www.instagram.com/dixxonflannelco/", facebook_url: "https://www.facebook.com/DixxonFlannel",
};

const BENEFITS_FT = ["Medical, dental, vision and life insurance", "Supplementary AFLAC coverage", "401(k) with company contribution", "Product discounts", "Paid holidays, sick and vacation time", "Weekly pay by direct deposit"];

const jobs = [
  {
    title: "Retail Manager", page: "retail-manager", job_category: "manager", category: "dealer-management", level_key: "senior", level: "Experienced manager",
    city: "Tempe", postal_code: "85283", employment_type: "Full-time",
    summary: "Dixxon Flannel Co. is looking for an experienced Retail Manager to lead the team at its flagship showroom in Tempe, Arizona: people, product, process and profitability, with aggressive monthly sales goals.",
    responsibilities: ["Lead, train and schedule the retail team and set the tone for customer service", "Drive store sales against last year, projections and stretch goals", "Keep the store merchandised to guidelines and the promotional calendar", "Manage inventory control, POS best practices, deposits and controllable costs", "Hire and cross-train staff and run huddles and meetings"],
    requirements: ["Proven retail store operations and leadership experience", "Strong communication, organization and problem-solving skills", "Comfortable with retail technology and software", "Able to stand a full shift and lift up to 40 lbs", "Available 10:30 AM–6:30 PM, Monday–Sunday as scheduled, plus extra hours as needed"],
    benefits: BENEFITS_FT,
  },
  {
    title: "Retail Sales Associate", page: "retail-sales-associate-tempe-az", job_category: "retail", category: "parts-accessories", level_key: "entry", level: "6+ months retail experience",
    city: "Tempe", postal_code: "85283", employment_type: "Full-time",
    summary: "Dixxon Flannel Co. is hiring full-time and part-time retail sales associates at its Tempe, Arizona showroom to be the face of the brand: helping customers put together looks, keeping the store merchandised and running the register.",
    responsibilities: ["Welcome customers and help them choose and pair products", "Promote current sales, promotions and the loyalty program", "Keep the sales floor stocked, clean and well merchandised", "Run the POS system for payments and returns", "Work with the team to hit sales targets"],
    requirements: ["At least 6 months of retail, sales or customer service experience", "Strong people and communication skills", "Available 11 AM–6 PM any day of the week, some holidays and overtime", "Able to stand and walk for long periods and lift up to 50 lbs"],
    benefits: ["401(k) with company contribution", "Product discounts", "Gym access at HQ", "Sick time", "Full-time: medical, dental, vision, AFLAC and vacation"],
  },
  {
    title: "Seasonal Full-Time Fulfillment Associate", page: "seasonal-fulltime-fulfillment-associate", job_category: "warehouse", category: "operations", level_key: "entry", level: "Entry level",
    city: "Chandler", postal_code: null, employment_type: "Seasonal",
    summary: "Dixxon Flannel Co. is hiring seasonal full-time fulfillment associates at its Chandler, Arizona warehouse for peak season (October–February): picking and packing orders, receiving and storing inventory.",
    responsibilities: ["Pick and pack orders accurately", "Load and unload containers and accept inventory deliveries", "Count, label and store inventory", "Load and wrap pallets", "Train on order pickers, pallet jacks and forklifts"],
    requirements: ["Able to lift, push and pull up to 50 lbs", "Comfortable standing on concrete and working in varied temperatures", "Detail-oriented in a fast-paced team", "Available Monday–Saturday 7 AM–5 PM, October–February, with overtime; no time off during peak season"],
    benefits: ["Product discounts", "Gym access at HQ", "Sick time", "Weekly pay by direct deposit"],
  },
  {
    title: "Short-Form Videographer", page: "short-form-videographer", job_category: "social-media-marketing", category: "marketing-brand", level_key: "mid", level: "Experienced creator",
    city: "Tempe", postal_code: null, employment_type: "Full-time",
    summary: "Dixxon Flannel Co. is hiring a TikTok-first short-form video creator for its marketing team in Tempe, Arizona, owning the TikTok pipeline from idea to filming, editing and posting. Reports to the Marketing Director.",
    responsibilities: ["Plan, film, edit and publish TikTok content tied to product drops and campaigns", "Use trends, strong hooks and native formats without losing the brand voice", "Direct on-camera talent and work with ambassadors and creators", "Track watch time, retention and engagement and iterate quickly", "Keep the content library, calendar and posting schedule organized"],
    requirements: ["Proven TikTok-first content for a brand, creator or lifestyle company", "Portfolio or account showing organic growth and engagement", "Comfortable with CapCut, Premiere Pro, After Effects or similar", "Motorcycle, automotive, skate, music or action sports culture experience preferred", "Available full-time 8:30 AM–5 PM Monday–Friday in the Tempe office, plus some evenings and weekends"],
    benefits: [...BENEFITS_FT.slice(0, 4), "Gym access at HQ", ...BENEFITS_FT.slice(4)],
  },
];

const { data: src, error } = await s.from("employer_sources").insert({ ...company, active: false }).select("id").single();
if (error) throw error;
const png = await prepareLogo(await readFile(process.argv[2]));
const path = `sources/${src.id}-${Date.now()}.png`;
const up = await s.storage.from("logos").upload(path, png, { contentType: "image/png" });
if (up.error) throw up.error;
const logoUrl = s.storage.from("logos").getPublicUrl(path).data.publicUrl;
await s.from("employer_sources").update({ logo_url: logoUrl }).eq("id", src.id);
console.log("company added with logo");

for (const { page, ...j } of jobs) {
  const { error: je } = await s.from("jobs").insert({
    ...j,
    slug: `${slugify(`${j.title} ${company.company_name} ${j.city} AZ`)}-${crypto.randomUUID().slice(0, 4)}`,
    company_name: company.company_name, company_type: company.company_type, company_website: company.website, logo_url: logoUrl,
    state: "AZ", country: "US", remote_region: null, workplace: "On-site",
    salary_min: null, salary_max: null, salary_unit: null, tags: [],
    source: "imported", source_id: src.id,
    external_url: `${CAREERS}/${page}`, external_apply_url: `${CAREERS}/${page}`,
    status: "review", date_posted: new Date().toISOString(), valid_through: new Date(Date.now() + 30 * DAY).toISOString(),
  });
  console.log(j.title, je ? "job error: " + je.message : "job added");
}
