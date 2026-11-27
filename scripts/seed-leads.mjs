// Loads Eric's first sales leads: companies he found that have no careers page to import from.
// Run from the site folder (after database script 5):  node --env-file=.env.local scripts/seed-leads.mjs
import { createClient } from "@supabase/supabase-js";
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });

const NO_CAREERS = "No careers page found (Nov 2026). Good pitch: no easy way to advertise jobs.";
const leads = [
  ["Triumph Roswell", "https://www.triumphroswell.com", "Dealership"],
  ["WMR1", "https://wmr1.com", null],
  ["Bighorn Powersports", "https://bighornpowersports.com", "Dealership"],
  ["Solid Performance", "https://www.solid-performance.com", "Dealership"],
  ["Sunrise Cycle", "https://www.sunrisecycle.com", "Dealership"],
  ["Smitty's Motorsports", "https://smittysmotorsports.com", "Dealership"],
  ["Phoenix Handlebars", "https://phoenixhandlebars.com", "Brand"],
  ["Dubya USA", "https://www.dubyausa.com", "Parts"],
  ["Core Moto", "https://www.coremoto.com", "Parts"],
  ["Factory Effex", "https://www.factoryeffex.com", "Brand"],
  ["3 Brothers", "https://www.3bros.com", null],
  ["MR Motorcycle", "https://www.mr-motorcycle.com", null],
  ["Star Powersports", "https://www.starpowersportstn.com", "Dealership"],
  ["Lockrem Cycle Barn", "https://lockremcyclebarn.com", "Dealership"],
  ["KAM Powersports", "https://www.kampowersports.com", "Dealership"],
  ["Privateer Connection", "https://www.privateerconnection.com", null],
  ["Airoh", "https://www.airoh.com", "Helmet brand (Italy)"],
  ["Moto Ventures", "https://motoventures.com", null],
  ["Sector Seven", "https://sectorseven.zone", "Brand"],
  ["Pro Moto Billet", "https://promotobillet.com", "Parts"],
  ["Bert's Mega Mall", "https://www.bertsmegamall.com", "Dealership", "Careers page looks unfinished (Apply buttons don't work)."],
  ["Fasthouse", "https://www.fasthouse.com", "Apparel brand", "Posts jobs on Malakye (another job board), so not imported."],
];
let added = 0;
for (const [company_name, website, company_type, note] of leads) {
  const { error } = await sb.from("leads").insert({ company_name, website, company_type, notes: note ?? NO_CAREERS });
  if (error && error.code !== "23505") console.log(`${company_name}: ${error.message}`);
  else if (!error) added++;
}
const { count } = await sb.from("leads").select("*", { count: "exact", head: true });
console.log(`added ${added}; leads on your list: ${count}`);
