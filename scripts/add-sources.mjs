// Adds employers to the Sources list (skips any already there).
// Run from the site folder:  node --env-file=.env.local scripts/add-sources.mjs
import { createClient } from "@supabase/supabase-js";
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });

const sources = [
  ["Alpinestars", "Riding gear brand", "https://www.alpinestars.com", "https://jobs.lever.co/alpinestars"],
  ["Del Amo Motorsports", "Dealership · Multi-brand", "https://www.delamomotorsports.com", "https://www.delamomotorsports.com/employment/"],
  ["Fay Myers Motorcycle World", "Dealership · Multi-brand", "https://www.faymyers.com", "https://schomp.wd5.myworkdayjobs.com/FayMyersCareer"],
  ["Spokane Powersports", "Dealership · Powersports", "https://www.spokanepowersports.com", "https://www.spokanepowersports.com/careers-jobs-employment-powersports-vehicles-dealership--xcareers"],
  ["Ocean County Powersports", "Dealership · Powersports", "https://www.oceancountypowersports.com", "https://www.oceancountypowersports.com/apply-online-and-join-our-amazing-team--xcareers"],
  ["Advantage Powersports", "Dealership · Powersports", "https://www.advantagepowersports.com", "https://www.advantagepowersports.com/employment-powersports-dealership-kansas-city-mo--xcareers"],
  ["Platinum Powersports", "Dealership · Powersports", "https://www.platinumpowersports.com", "https://www.platinumpowersports.com/careers/"],
  ["Sarasota Powersports", "Dealership · Powersports", "https://www.sarasotapowersports.com", "https://www.sarasotapowersports.com/employment"],
  ["Specialty Motorsports", "Dealership · Powersports", null, "https://specialty-motorsports.careerplug.com/jobs?locale=en-US"],
  ["Troy Lee Designs", "Riding gear brand", "https://troyleedesigns.com", "https://troyleedesigns.com/pages/careers"],
  ["Revelyst (Fox Racing)", "Outdoor & riding gear brands", "https://www.revelyst.com", "https://revelyst.wd1.myworkdayjobs.com/EXTERNAL_REVELYST"],
];
let added = 0;
for (const [i, [company_name, company_type, website, careers_url]] of sources.entries()) {
  const { error } = await sb.from("employer_sources").insert({ company_name, company_type, website, careers_url, logo_color: i % 2 ? "lime" : "navy" });
  if (error && error.code !== "23505") console.log(`${company_name}: ${error.message}`);
  else if (!error) added++;
}
const { count } = await sb.from("employer_sources").select("*", { count: "exact", head: true });
console.log(`added ${added}; total employers on Sources list: ${count}`);
