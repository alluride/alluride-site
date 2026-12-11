// Data (2026-12-10): Leatt MX Outside Sales Representative (Texas/Oklahoma), added at Eric's direct request.
// Leatt has no careers page. Its posting is on motorcycleindustryjobs.com (posted 2026-12-03, open to 2027-01-03).
// Facts only, in our own words. external_url records the source privately; no public link goes to that board.
// Waits in Review. Eric should confirm the opening with Leatt before publishing.
// Run from site/: node --env-file=.env.local supabase/migrations/030e_add_leatt_job_data.mjs
import { createClient } from "@supabase/supabase-js";

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
const { data: c, error: ce } = await s.from("employer_sources").select("id, company_name, company_type, website, logo_url").eq("slug", "leatt").single();
if (ce) throw ce;
const { data, error } = await s.from("jobs").insert({
  title: "MX Outside Sales Representative", job_category: "outside-sales", category: "dealership-sales",
  slug: `mx-outside-sales-representative-leatt-texas-${crypto.randomUUID().slice(0, 4)}`,
  city: null, state: "TX", postal_code: null, country: "US", remote_region: null, workplace: "On-site",
  employment_type: "Full-time", salary_min: 54000, salary_max: 68000, salary_unit: "YEAR",
  tags: ["Outside Sales", "Motocross", "Texas & Oklahoma"],
  summary: "Leatt is hiring a full-time outside sales rep for its motocross line, covering powersports dealers in Texas and Oklahoma. You'll be a Leatt employee selling only Leatt products, and you'll report to the National Sales Manager. The listed pay is $54,000 to $68,000 a year, with commission and bonus opportunities.",
  responsibilities: [
    "Sell Leatt products to current powersports dealers and open new accounts",
    "Travel the territory daily to visit dealerships",
    "Train dealership staff on Leatt's products and brand",
    "Work out what each dealer needs and recommend products that fit",
    "Keep a regular call schedule and handle booking orders, backorders, returns and order entry",
    "Meet monthly revenue goals and product quotas",
  ],
  requirements: [
    "Able to travel within the territory every day",
    "Strong communication skills and a professional manner",
    "Organized, self-motivated and comfortable cold-calling on new shops",
    "Works well alone and with a team",
    "Available Monday to Friday, plus weekends as needed",
    "A love of dirt bikes and the sport is a plus",
  ],
  benefits: ["Health, dental and vision insurance", "Life insurance", "401(k) with company match", "Paid time off", "Paid training", "Mileage and travel reimbursement", "Industry discounts"],
  company_name: c.company_name, company_type: c.company_type, company_website: c.website, logo_url: c.logo_url,
  source: "imported", source_id: c.id,
  external_url: "https://www.motorcycleindustryjobs.com/job/two-eleven-distribution-dba-leatt-usa-texas-oklahoma-full-time-leatt-mx-outside-sales-representative/",
  external_apply_url: null,
  status: "review", date_posted: "2026-12-03T18:27:37Z", valid_through: "2027-01-04T07:59:59Z",
}).select("slug, status").single();
console.log(error ?? data);
