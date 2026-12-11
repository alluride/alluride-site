// Data (2026-12-10): Team Winnebagoland (TWL Powersports & Marine), Oshkosh and Sheboygan, Wisconsin, sent by Eric.
// Read by hand from teamwinnebagoland.com and its own careers page (entertimeonline.com, company 8096). Rewritten in our words.
// All 17 jobs wait in Review. Only the part-time lot job states its hours; "Full-time" on the rest is a placeholder for Eric to confirm.
// Company starts paused to save import credits. Its site invites resumes "on file", so general applications are suggested.
// Run from site/: node --no-warnings --env-file=.env.local supabase/migrations/030g_add_team_winnebagoland_data.mjs <logo file>
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { prepareLogo } from "../../src/lib/logo-image.ts";

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
const CAREERS = "https://secure2.entertimeonline.com/ta/8096.careers?CareersSearch=&lang=en-US";
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
const c = must(await s.from("employer_sources").insert({
  company_name: "Team Winnebagoland", slug: "team-winnebagoland", category: "dealership", company_type: "Dealership · Powersports & marine",
  careers_url: CAREERS, website: "https://www.teamwinnebagoland.com/", location: "Oshkosh, WI", founded_year: 1975,
  description: "Team Winnebagoland, also called TWL Powersports & Marine, is a family-owned dealership in Oshkosh, Wisconsin, with a second location in Sheboygan. Cyril Van Zeeland and his son Lee opened it in 1975 as Winnebagoland Kawasaki, and Lee's three children now own and manage it. It sells new and used motorcycles, ATVs, side-by-sides, snowmobiles, boats and personal watercraft, with service, parts and financing.",
  what_they_do: "Powersports and marine sales, service, parts and financing", known_for: "Kawasaki, Yamaha and Polaris",
  facebook_url: "https://www.facebook.com/teamwinnebagoland/", instagram_url: "https://www.instagram.com/team_winnebagoland/",
  youtube_url: "https://www.youtube.com/channel/UCG_0Gf7Tsp4zpHKRJTr3XgA",
  general_suggested: true, general_apply_url: "https://www.teamwinnebagoland.com/careers-jobs-employment-atvs-utvs-motorcycles-dealership--powersports-careers/",
  active: false,
}).select("id, company_name, company_type, website").single());
let logo_url = null;
try {
  const path = `sources/${c.id}-${Date.now()}.png`;
  must(await s.storage.from("logos").upload(path, await prepareLogo(await readFile(process.argv[2])), { contentType: "image/png" }));
  logo_url = s.storage.from("logos").getPublicUrl(path).data.publicUrl;
  must(await s.from("employer_sources").update({ logo_url }).eq("id", c.id));
} catch (e) { console.log("logo error:", e.message); }

const OSH = { city: "Oshkosh", state: "WI", postal_code: "54904" }, SHE = { city: "Sheboygan", state: "WI", postal_code: "53081" };
const yr = (a, b) => ({ salary_min: a, salary_max: b, salary_unit: "YEAR" }), hr = (a, b) => ({ salary_min: a, salary_max: b, salary_unit: "HOUR" });
const NOPAY = { salary_min: null, salary_max: null, salary_unit: null };
const benefits = ["Health, dental and vision insurance", "Matched retirement plan", "Paid vacation", "Flexible scheduling", "Product discounts", "Education reimbursement", "After-hours access to the shop"];
const WHO = "Team Winnebagoland, a family-owned powersports and marine dealership,";

const techDuties = (what) => [`Inspect, diagnose and repair ${what}`, "Troubleshoot mechanical, electrical and hydraulic systems", "Do routine service such as oil changes, tune-ups and brake work", "Explain repairs and give customers honest estimates", "Document all work and follow manufacturer guidelines", "Keep the shop clean, safe and organized"];
const techNeeds = (what, lic) => ["Experience as a service technician in powersports, marine, automotive or a related field", `Strong knowledge of ${what}`, "Skilled with diagnostic tools and technical manuals", "Good problem-solving and communication skills", "ASE certification or similar training is a plus", lic];
const lotDuties = ["Keep the lot and showroom clean, organized and safe", "Clean, fuel and stage new and used units for display", "Receive, inspect, tag and log incoming inventory", "Move units for customers and help with events and demos", "Do minor maintenance and pre-delivery checks", "Help technicians by moving units and delivering parts"];
const lotNeeds = (what, lic) => [`A passion for ${what}`, "Careful, organized and safe when moving vehicles", "Able to lift 50 lbs and work outdoors", lic, "Mechanical aptitude is a plus"];
const partsDuties = ["Help customers find the right parts and accessories", "Meet or beat parts sales goals", "Order, stock and audit parts inventory", "Get technicians the parts they need on time", "Keep the parts department organized and well displayed"];
const partsNeeds = (what) => ["Experience in powersports, marine, automotive or a related field, ideally in parts sales", `Strong knowledge of ${what}`, "Great customer service and communication", "Organized and good at multitasking", "Comfortable with dealership management software"];
const salesDuties = (what) => [`Help customers choose ${what}`, "Guide each sale from first contact to close, including financing and warranties", "Meet monthly and yearly sales goals", "Build lasting relationships with new and repeat customers", "Keep accurate customer and sales records", "Help with merchandising, events and promotions"];

const salesNeeds = (what) => ["Sales experience, ideally in powersports, automotive, marine or RV", `Strong knowledge of ${what}`, "Great communication and negotiation", "Basic understanding of financing and warranty options", "Comfortable with sales software", "High school diploma or equivalent"];

const J = (id, title, job_category, category, loc, pay, tags, summary, responsibilities, requirements, employment_type = "Full-time") => ({ id, title, job_category, category, ...loc, ...pay, tags, summary, responsibilities, requirements, employment_type });
const jobs = [
  J(688019973, "Powersports Service Technician", "mechanic-technician", "technician", OSH, yr(40000, 80000), ["Powersports Repair", "Diagnostics", "Snowmobile"],
    `${WHO} is hiring a service technician in Oshkosh, Wisconsin. You'll maintain, diagnose and repair motorcycles, ATVs, side-by-sides and snowmobiles. The listed pay is $40,000 to $80,000 a year.`,
    techDuties("motorcycles, ATVs, side-by-sides and snowmobiles"), techNeeds("powersports vehicles and repair", "Driver's license with a motorcycle endorsement preferred")),
  J(721616474, "Powersports & Marine Service Technician", "mechanic-technician", "technician", SHE, yr(40000, 80000), ["Powersports Repair", "Marine Repair", "Diagnostics"],
    `${WHO} is hiring a service technician at its Sheboygan, Wisconsin store. You'll maintain, diagnose and repair motorcycles, ATVs, side-by-sides, snowmobiles, boats and personal watercraft. The listed pay is $40,000 to $80,000 a year.`,
    techDuties("powersports vehicles, boats and personal watercraft"), techNeeds("powersports vehicles and repair", "Driver's license with a motorcycle endorsement preferred")),
  J(688019996, "Marine Service Technician", "mechanic-technician", "technician", OSH, yr(40000, 80000), ["Marine Repair", "Outboards", "Diagnostics"],
    `${WHO} is hiring a marine service technician in Oshkosh, Wisconsin. You'll maintain, diagnose and repair boats, outboards and watercraft. The listed pay is $40,000 to $80,000 a year.`,
    techDuties("boats, outboards and watercraft"), techNeeds("marine products and repair", "Driver's license preferred")),
  J(688019979, "Powersports Set Up Technician", "mechanic-technician", "technician", OSH, yr(30000, 45000), ["Vehicle Assembly", "PDI", "Accessories"],
    `${WHO} is hiring a set-up technician in Oshkosh, Wisconsin. You'll assemble, inspect and prepare new motorcycles, ATVs, side-by-sides and snowmobiles before customers pick them up. The listed pay is $30,000 to $45,000 a year.`,
    ["Assemble new vehicles to manufacturer specs", "Do pre-delivery inspections and test drives", "Install accessories and custom parts", "Make minor adjustments and repairs", "Document work and follow checklists", "Work with sales and service to hit delivery dates"],
    ["Technician experience in powersports, automotive, marine or RV", "Strong mechanical aptitude", "Able to read technical manuals and diagrams", "Basic computer skills", "Valid driver's license (motorcycle endorsement preferred, not required)", "Able to lift heavy equipment and stand for long periods"]),
  J(688019978, "Powersports Service Advisor", "dealer-service-advisor-writer", "service-advisor", OSH, yr(55000, 75000), ["Service Writing", "Scheduling", "Customer Service"],
    `${WHO} is hiring a service advisor in Oshkosh, Wisconsin. You'll be the main contact between customers and the service department, from scheduling and estimates to pickup. The listed pay is $55,000 to $75,000 a year.`,
    ["Explain service needs, repairs and costs to customers", "Schedule service and prioritize repair orders", "Keep customers updated on progress and cost changes", "Review work orders with technicians", "Recommend extra services, service plans and accessories", "Keep accurate service records"],
    ["Service advisor experience, ideally in powersports, automotive or marine", "Strong knowledge of powersports equipment and maintenance", "Great communication and organization", "Able to juggle several service orders at once", "Familiar with service management software", "High school diploma or equivalent"]),
  J(822225285, "Marine Service & Parts Advisor", "dealer-service-advisor-writer", "service-advisor", OSH, yr(40000, 60000), ["Service Writing", "Marine", "Parts"],
    `${WHO} is hiring a marine service and parts advisor in Oshkosh, Wisconsin. You'll help boat owners with service and parts and keep work moving between customers, technicians and the parts team. The listed pay is $40,000 to $60,000 a year.`,
    ["Greet customers and help with service and parts questions", "Write repair orders and record customer concerns", "Give estimates, timelines and progress updates", "Sell parts at the counter, by phone and by email", "Schedule service and make sure parts are ordered", "Close repair orders and go over finished work with customers"], []),
  J(688025028, "Powersports & Marine Sales Product Specialist", "dealer-sales", "dealership-sales", OSH, yr(60000, 115000), ["Vehicle Sales", "Powersports", "Marine"],
    `${WHO} is hiring a sales product specialist in Oshkosh, Wisconsin. You'll help customers pick the right powersports and marine products and guide each sale from first contact to close. The listed pay is $60,000 to $115,000 a year.`,
    salesDuties("motorcycles, ATVs, side-by-sides, snowmobiles and marine products"), salesNeeds("motorcycles, ATVs, side-by-sides and snowmobiles")),
  J(688019994, "Marine Sales Product Specialist", "dealer-sales", "dealership-sales", OSH, yr(60000, 115000), ["Boat Sales", "Marine", "Customer Service"],
    `${WHO} is hiring a marine sales product specialist in Oshkosh, Wisconsin. You'll help customers choose boats, outboards and watercraft and guide each sale from first contact to close. The listed pay is $60,000 to $115,000 a year.`,
    salesDuties("boats, outboards and watercraft"), salesNeeds("the marine industry")),
  J(688019982, "Powersports Parts & Accessory Specialist", "dealer-parts-sales", "parts-accessories", OSH, yr(45000, 70000), ["Parts Counter", "Accessories", "Inventory"],
    `${WHO} is hiring a parts and accessory specialist in Oshkosh, Wisconsin. You'll sell parts and accessories for motorcycles, ATVs, side-by-sides and snowmobiles and manage the inventory behind them. The listed pay is $45,000 to $70,000 a year.`,
    partsDuties, partsNeeds("powersports vehicles, parts and accessories")),
  J(688020004, "Marine Parts & Accessory Specialist", "dealer-parts-sales", "parts-accessories", OSH, NOPAY, ["Parts Counter", "Marine", "Inventory"],
    `${WHO} is hiring a marine parts and accessory specialist in Oshkosh, Wisconsin. You'll sell boat and watercraft parts and manage the inventory behind them. Pay isn't listed, so ask when you apply.`,
    partsDuties, partsNeeds("marine vehicles, parts and accessories")),
  J(688020000, "Marine F&I Manager", "dealer-finance-f-and-i", "finance", OSH, yr(60000, 100000), ["F&I", "Marine", "Compliance"],
    `${WHO} is hiring a marine finance and insurance (F&I) manager in Oshkosh, Wisconsin. You'll help customers with financing, service plans and insurance products while keeping every deal compliant. The listed pay is $60,000 to $100,000 a year.`,
    ["Explain and present financing and insurance options", "Work with lenders to get competitive rates and terms", "Sell extended service plans, warranties and other F&I products", "Prepare and submit financing paperwork accurately", "Keep all deals in line with state and federal rules", "Train staff on F&I products and processes"],
    ["F&I management experience in automotive, marine, RV or powersports", "Strong knowledge of financing, insurance products and regulations", "A record of meeting sales goals", "Great communication and negotiation", "Skilled with F&I and dealership software", "Business or finance degree preferred, not required"]),
  J(688019985, "Powersports & Marine Digital Marketing Manager", "marketing", "marketing-brand", OSH, yr(45000, 55000), ["Digital Marketing", "SEO", "Social Media"],
    `${WHO} is hiring a digital marketing manager in Oshkosh, Wisconsin. You'll run its website, social media, email and online ads to bring in customers and grow the brand. The listed pay is $45,000 to $55,000 a year.`,
    ["Plan and run digital campaigns across web, social, email and ads", "Use SEO and paid media to bring in leads", "Create content for each channel", "Track results and adjust campaigns", "Reply to customers and build community on social media", "Work with manufacturers to follow their marketing guidelines"],
    ["Digital marketing manager experience, ideally in powersports, marine or automotive", "Strong knowledge of SEO, paid search, social ads and website tools", "Great writing and speaking skills", "Able to use data to make decisions", "Skilled with Google Analytics, Facebook Ads Manager and email software", "Marketing degree preferred, not required"]),
  J(755158918, "E-Commerce Order Processor", "ecommerce", "marketing-brand", OSH, NOPAY, ["Order Fulfillment", "Shipping", "Entry Level"],
    `${WHO} is hiring an e-commerce order processor in Oshkosh, Wisconsin. You'll pick, pack and ship daily online orders, and they'll train the right person. Pay isn't listed, so ask when you apply.`,
    ["Pick, pack and ship daily online orders", "Print packing slips and check orders for accuracy", "Get shipments ready for carriers", "Track inventory and flag low stock", "Handle returns and exchanges"],
    ["Dependable, with good attention to detail", "Comfortable with basic order entry and shipping labels", "Able to work independently", "Able to lift up to 50 lbs", "Experience with online orders is a plus, not required"]),
  J(755158917, "Ordering & Receiving", "inventory-control-inventory-management", "operations", SHE, hr(15, 20), ["Shipping & Receiving", "Inventory", "Purchasing"],
    `${WHO} is hiring for ordering and receiving at its Sheboygan, Wisconsin store. You'll run daily shipping and receiving and keep parts, vehicles and accessories in stock and accounted for. The listed pay is $15 to $20 an hour.`,
    ["Oversee daily shipping and receiving", "Track inventory, run stock audits and fix discrepancies", "Load, unload and store vehicles, parts and accessories safely", "Schedule deliveries with carriers and freight companies", "Process purchase orders, receipts and deliveries", "Work with sales and service so parts arrive on time"],
    ["Experience in shipping and receiving or warehouse management", "Organized and able to lead a team", "Knowledge of inventory control and warehouse software", "High school diploma or equivalent", "Familiar with powersports products preferred", "Forklift certification is a plus"]),
  J(721593856, "Lot Technician", "dealer-lot-porter", "operations", SHE, hr(15, 20), ["Lot Porter", "Vehicle Prep", "Powersports"],
    `${WHO} is hiring a lot technician at its Sheboygan, Wisconsin store. You'll keep the lot organized, prep units for display and help customers and technicians. The listed pay is $15 to $20 an hour.`,
    lotDuties, lotNeeds("powersports and knowledge of motorcycles, ATVs and side-by-sides", "Valid driver's license with a clean record")),
  J(688019988, "Powersports Part-Time Lot Technician", "dealer-lot-porter", "operations", OSH, hr(16, 20), ["Lot Porter", "Part-Time", "Powersports"],
    `${WHO} is hiring a part-time lot technician in Oshkosh, Wisconsin. You'll keep the lot organized, prep units for display and help customers and technicians. Night and weekend availability is required. The listed pay is $16 to $20 an hour.`,
    lotDuties, ["Available nights and weekends", ...lotNeeds("powersports and knowledge of motorcycles, ATVs and side-by-sides", "Valid driver's license with a clean record preferred")], "Part-time"),
  J(688020003, "Marine Lot Technician", "dealer-lot-porter", "operations", OSH, hr(15, 20), ["Lot Porter", "Marine", "Vehicle Prep"],
    `${WHO} is hiring a marine lot technician in Oshkosh, Wisconsin. You'll keep the lot organized, prep boats and watercraft for display and help customers and technicians. The listed pay is $15 to $20 an hour.`,
    lotDuties, lotNeeds("boats, outboards and watercraft", "Valid driver's license with a clean record")),
];
const now = Date.now();
const slugify = (t) => t.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const rows = jobs.map(({ id, ...j }) => {
  const url = `https://secure2.entertimeonline.com/ta/8096.careers?ShowJob=${id}&lang=en-US`;
  return { ...j, slug: `${slugify(j.title)}-team-winnebagoland-${j.city.toLowerCase()}-wi-${crypto.randomUUID().slice(0, 4)}`, country: "US", remote_region: null, workplace: "On-site",
    benefits: id === 755158918 ? ["Flexible schedule options", "Room to grow", ...benefits.filter((b) => !b.startsWith("Flexible"))] : benefits,
    company_name: c.company_name, company_type: c.company_type, company_website: c.website, logo_url, source: "imported", source_id: c.id,
    external_url: url, external_apply_url: url, status: "review", date_posted: new Date(now).toISOString(), valid_through: new Date(now + 30 * 86400000).toISOString() };
});
const done = must(await s.from("jobs").insert(rows).select("title, city, job_category, employment_type, salary_min, salary_max, status"));
console.log(c.id, logo_url); console.table(done);
