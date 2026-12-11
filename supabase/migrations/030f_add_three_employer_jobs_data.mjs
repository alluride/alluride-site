// Data (2026-12-10): three jobs read from the employers' OWN careers pages, all added to Review.
//  - AEO Powersports, A-Level Service Technician, Surprise AZ (aeopowersports.com/About/Employment)
//  - Wheel Pros, Sales Representative - Powersports, Sumner WA (their Greenhouse board); adds Wheel Pros as a company
//  - BRP, Test Technician, Palm Bay FL (careers.brp.com)
// Nothing here is taken from motorcycleindustryjobs.com: its terms ban data scraping and reuse of its listings.
// Run from site/: node --env-file=.env.local supabase/migrations/030f_add_three_employer_jobs_data.mjs <wheel pros logo>
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { prepareLogo } from "../../src/lib/logo-image.ts";

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
const COLS = "id, company_name, company_type, website, logo_url";
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

const aeo = must(await s.from("employer_sources").select(COLS).eq("company_name", "AEO Powersports").single());
const brp = must(await s.from("employer_sources").select(COLS).eq("company_name", "BRP (Can-Am, Ski-Doo, Sea-Doo)").single());
const wp = must(await s.from("employer_sources").insert({
  company_name: "Wheel Pros", slug: "wheel-pros", category: "distributor", company_type: "Wheel & accessories distributor",
  careers_url: "https://job-boards.greenhouse.io/wheelpros", website: "https://www.wheelpros.com/", location: "Greenwood Village, CO",
  description: "Wheel Pros, a division of Hoonigan, designs and distributes aftermarket wheels, suspension, lighting and accessories. Its brands include Fuel Off-Road, American Racing, KMC, Rotiform and Black Rhino. It supplies more than 30,000 retailers from distribution centers in North America, Australia and Europe, and has a powersports sales division.",
  what_they_do: "Aftermarket wheels, suspension, lighting and accessories", known_for: "Fuel Off-Road, KMC and American Racing wheels",
  facebook_url: "https://www.facebook.com/wheelprosusa/", youtube_url: "https://www.youtube.com/channel/UC0eaotMc3IN3EcKhPOCsqVA",
  active: false, // most of its jobs are automotive, so the importer stays off
}).select(COLS).single());
try {
  const path = `sources/${wp.id}-${Date.now()}.png`;
  must(await s.storage.from("logos").upload(path, await prepareLogo(await readFile(process.argv[2])), { contentType: "image/png" }));
  wp.logo_url = s.storage.from("logos").getPublicUrl(path).data.publicUrl;
  must(await s.from("employer_sources").update({ logo_url: wp.logo_url }).eq("id", wp.id));
} catch (e) { console.log("logo error:", e.message); }

const job = (c, slug, url, rest) => ({
  slug: `${slug}-${crypto.randomUUID().slice(0, 4)}`, country: "US", remote_region: null, workplace: "On-site", employment_type: "Full-time",
  company_name: c.company_name, company_type: c.company_type, company_website: c.website, logo_url: c.logo_url,
  source: "imported", source_id: c.id, external_url: url, external_apply_url: url.split("#")[0], status: "review",
  date_posted: new Date().toISOString(), valid_through: new Date(Date.now() + 30 * 86400000).toISOString(), ...rest,
});
const rows = [
  job(aeo, "a-level-service-technician-aeo-powersports-surprise-az", "https://www.aeopowersports.com/About/Employment#surprise-a-level-technician", {
    title: "A-Level Service Technician", job_category: "mechanic-technician", category: "technician", city: "Surprise", state: "AZ", postal_code: "85388", // full-time not stated: Eric to confirm
    tags: ["A-Level Technician", "KTM", "Kawasaki"],
    summary: "AEO Powersports is hiring an experienced A-Level Service Technician at its Surprise, Arizona store. You'll diagnose and repair powersports vehicles, from engines and transmissions to electrical, suspension and brakes. Pay isn't listed, so ask when you apply.",
    responsibilities: ["Diagnose and repair engine, transmission, electrical, suspension and brake systems to factory specs", "Do routine service such as oil changes, tires, chains and sprockets", "Install accessories", "Explain needed repairs to service advisors in plain terms", "Complete manufacturer training online and in class", "Keep the work area clean and organized"],
    requirements: ["Experience servicing motorcycles, small engines or cars", "High school diploma or equivalent", "Your own tools", "Valid driver's license with a clean record", "Able to use diagnostic tools and read technical diagrams", "KTM, Husqvarna, GasGas or Kawasaki certification preferred", "Motorcycle license preferred"],
    benefits: ["Health insurance", "Dental insurance", "401(k) with company match", "Employee discount"],
  }),
  job(wp, "sales-representative-powersports-wheel-pros-sumner-wa", "https://job-boards.greenhouse.io/wheelpros/jobs/4535547009", {
    title: "Sales Representative - Powersports", job_category: "inside-sales", category: "dealership-sales", city: "Sumner", state: "WA", postal_code: "98390", // full-time not stated: Eric to confirm
    salary_min: 80000, salary_max: 100000, salary_unit: "YEAR", date_posted: "2026-12-04T23:48:38Z",
    tags: ["Inside Sales", "Wholesale", "Powersports"],
    summary: "Wheel Pros is hiring an inside sales rep for its powersports division in Sumner, Washington. You'll sell wholesale to retailers by finding new accounts, growing current ones and hitting monthly goals. The listed starting range is $80,000 to $100,000 a year, and the job pays a base plus commission.",
    responsibilities: ["Research accounts and turn leads into sales", "Build relationships through calls and customer visits", "Keep and grow customers in your territory", "Manage each sale from first contact to close", "Meet or beat monthly sales goals"],
    requirements: ["Powersports experience or a passion for the industry", "Sales experience preferred", "Comfortable selling by phone and in person", "Good at solving problems and matching products to customer needs", "Reliable, organized and able to juggle tasks"],
    benefits: ["Base pay plus commission", "Full benefits"],
  }),
  job(brp, "test-technician-brp-palm-bay-fl", "https://careers.brp.com/global/en/job/36574/Senior-Test-Technician-Instrumentation", {
    title: "Test Technician (Validation & Instrumentation)", job_category: "engineering", category: "engineering-design", city: "Palm Bay", state: "FL", postal_code: null,
    level: "5+ years", date_posted: "2026-10-09T12:00:00Z",
    tags: ["Vehicle Testing", "Instrumentation", "Data Acquisition"],
    summary: "BRP, the maker of Can-Am, Ski-Doo and Sea-Doo, is hiring a senior-level test technician in Palm Bay, Florida. You'll plan and run lab and field tests on prototype recreational vehicles and work closely with the engineering teams. Pay isn't listed, so ask when you apply.",
    responsibilities: ["Turn engineering requirements into test plans and instrumentation setups", "Plan and run tests in the lab and at outside test sites", "Set up and calibrate sensors, strain gauges, GPS and telemetry equipment", "Program data acquisition systems and configure CAN bus networks", "Operate test vehicles and run regulatory certification tests", "Check data quality, troubleshoot faults and suggest changes to engineers"],
    requirements: ["Associate degree in a related technical field, or a trade diploma with strong hands-on experience", "At least 5 years in instrumentation and data acquisition for vehicle development", "Licensed and skilled at operating ATVs, side-by-sides, personal watercraft and Spyders", "Able to lift 50 lbs", "Able to travel about 10 weeks a year or more", "Current US work authorization (no visa sponsorship)", "French is a plus, not required"],
    benefits: ["Annual bonus based on company results", "Paid time off", "401(k) with dollar-for-dollar match", "Holiday shutdown", "Discount on BRP products"],
  }),
];
for (const r of rows) { const { data, error } = await s.from("jobs").insert(r).select("title, company_name, city, status").single(); console.log(error?.message ?? data); }
console.log("Wheel Pros logo:", wp.logo_url);
