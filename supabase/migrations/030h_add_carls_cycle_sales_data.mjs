// Data (2026-12-10): Carl's Cycle Sales, Boise, Idaho, sent by Eric.
// Read by hand from carlscycle.com (dealer info and employment pages) and its two job description PDFs. Rewritten in our words.
// Both jobs say full-time; neither lists pay. They wait in Review. Company starts paused to save import credits.
// Run from site/: node --no-warnings --env-file=.env.local supabase/migrations/030h_add_carls_cycle_sales_data.mjs <logo file>
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { getJobCategory } from "../../src/lib/job-categories.ts";
import { prepareLogo } from "../../src/lib/logo-image.ts";

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
const CAREERS = "https://www.carlscycle.com/employment-form";
const PDFS = "https://cdnmedia.endeavorsuite.com/images/organizations/34d65709-eb57-4825-8456-3d23edbbd60a/";
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

const jobs = [
  { title: "Cashier", job_category: "retail", pdf: "CashierJobDescription_CarlsCycleSales2026UPDATED.pdf",
    tags: ["Cashier", "Customer Service", "Lightspeed"],
    summary: "Carl's Cycle Sales, a family-owned powersports dealership in Boise, Idaho, is hiring a full-time cashier. You'll greet customers, answer phones and process invoices for parts, apparel and service. Some nights, weekends and company events are part of the job. Pay isn't listed, so ask when you apply.",
    responsibilities: ["Greet customers and point them to the right department", "Answer phones, take messages and help solve customer issues", "Process invoices for parts, apparel, special orders, repairs and shipping", "File daily invoices and repair orders (200 to 1,500 invoices a day)", "Cash out service work and check warranty paperwork", "Tell customers when special-order parts arrive", "Balance the till and close out each day", "Issue Idaho off-road vehicle, boat and snowmobile registrations"],
    requirements: ["2+ years of customer service experience", "Available some nights, weekends and for company events", "Good computer and math skills", "Know Lightspeed dealership software, or able to learn it", "Professional appearance", "Able to stand for long periods and lift up to 25 lbs"] },
  { title: "Lot Assistant", job_category: "dealer-lot-porter", pdf: "LotAssistantDescription_CarlsCycleSales.pdf",
    tags: ["Lot Porter", "Vehicle Prep", "Delivery"],
    summary: "Carl's Cycle Sales, a family-owned powersports dealership in Boise, Idaho, is hiring a full-time lot assistant. You'll help the service, sales and marketing teams by cleaning, moving and delivering vehicles and keeping the shop and lot in good shape. Hours are Monday to Friday, 9 a.m. to 6 p.m., with an occasional Saturday. Pay isn't listed, so ask when you apply.",
    responsibilities: ["Clean and detail vehicles for customers and display", "Wash and put away vehicles that come in for service", "Unload and store new vehicles from freight companies", "Pick up and deliver vehicles", "Keep the shop, service area and warehouses clean and organized", "Check that shop trucks and forklifts are in working order", "Help set up the sales floor, events and demos"],
    requirements: ["18 or older", "Clean driving record", "Experience hauling trailers", "Able to work full time, Monday to Friday, and an occasional Saturday", "On time, detail-oriented and a good teammate", "Some technical ability"] },
];
for (const j of jobs) { const c = getJobCategory(j.job_category); if (!c) throw new Error(`No category ${j.job_category}`); j.category = c.group; }

const c = must(await s.from("employer_sources").insert({
  company_name: "Carl's Cycle Sales", slug: "carls-cycle-sales", category: "dealership", company_type: "Dealership · Powersports",
  careers_url: CAREERS, website: "https://www.carlscycle.com/", location: "Boise, ID", founded_year: 1966,
  description: "Carl's Cycle Sales is a family-owned powersports dealership on West State Street in Boise, Idaho. Carl Struthers opened it in 1966, and his children Jack Struthers and Carrie Jolliffe own it today. It sells motorcycles, ATVs, side-by-sides and snowmobiles, with parts, apparel and service. Its shop is known for performance tuning, especially Polaris engine and suspension work.",
  what_they_do: "Powersports sales, service, parts, apparel and performance tuning", known_for: "Honda, Husqvarna, Kawasaki, KTM, Polaris and Suzuki",
  facebook_url: "https://www.facebook.com/carlscyclesales", instagram_url: "https://www.instagram.com/carls_cycle_sales/", youtube_url: "https://www.youtube.com/user/CarlsCycle",
  active: false,
}).select("id, company_name, company_type, website").single());
let logo_url = null;
try {
  const path = `sources/${c.id}-${Date.now()}.png`;
  must(await s.storage.from("logos").upload(path, await prepareLogo(await readFile(process.argv[2])), { contentType: "image/png" }));
  logo_url = s.storage.from("logos").getPublicUrl(path).data.publicUrl;
  must(await s.from("employer_sources").update({ logo_url }).eq("id", c.id));
} catch (e) { console.log("logo error:", e.message); }

const now = Date.now();
const rows = jobs.map(({ pdf, ...j }) => ({
  ...j, slug: `${j.title.toLowerCase().replace(/ /g, "-")}-carls-cycle-sales-boise-id-${crypto.randomUUID().slice(0, 4)}`,
  city: "Boise", state: "ID", postal_code: "83703", country: "US", remote_region: null, workplace: "On-site", employment_type: "Full-time",
  salary_min: null, salary_max: null, salary_unit: null, benefits: [],
  company_name: c.company_name, company_type: c.company_type, company_website: c.website, logo_url, source: "imported", source_id: c.id,
  external_url: PDFS + pdf, external_apply_url: CAREERS, status: "review",
  date_posted: new Date(now).toISOString(), valid_through: new Date(now + 30 * 86400000).toISOString(),
}));
console.log(c.id, logo_url);
console.table(must(await s.from("jobs").insert(rows).select("title, city, category, job_category, employment_type, status")));
