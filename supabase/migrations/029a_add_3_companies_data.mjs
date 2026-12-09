// Data (2026-12-08): 3 companies Eric sent. Companies start paused (Firecrawl credits are low).
// Jobs were read by hand from the employers' own careers pages (no credits used) and wait in Review.
// - AF1 Racing (Austin, TX): no openings, takes resumes.
// - Smith Optics: 2 openings on its ADP careers page (Portland, OR). No headquarters address on its site.
// - Speed Addicts (Orange, CA): 2 openings. Its logo is white, so it goes on a navy tile (tile: true).
// Run from site/: node --env-file=.env.local supabase/migrations/029a_add_3_companies_data.mjs <logo folder>
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { createClient } from "@supabase/supabase-js";
import { prepareLogo } from "../../src/lib/logo-image.ts";

const LOGOS = process.argv[2];
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
const slugify = (t) => t.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 70);
const DAY = 86400000;

/** White logos: resize inside 440x200, add 20px, flatten on navy. */
const navyTile = (buf) =>
  sharp(buf, { density: 300 }).resize({ width: 440, height: 200, fit: "inside" })
    .extend({ top: 20, bottom: 20, left: 20, right: 20, background: { r: 34, g: 15, b: 79, alpha: 1 } })
    .flatten({ background: { r: 34, g: 15, b: 79 } }).png().toBuffer();

const SMITH_CAREERS = "https://workforcenow.adp.com/mascsr/default/mdf/recruitment/recruitment.html?cid=0fff2930-36ad-4f66-89ac-f6ad491cbd63&ccId=9200448682088_2&lang=en_US&selectedMenuKey=CareerCenter";
const smithJob = (id) => SMITH_CAREERS.replace("selectedMenuKey=CareerCenter", `selectedMenuKey=CurrentOpenings&jobId=${id}`);

const companies = [
  {
    company_name: "AF1 Racing", slug: "af1-racing", category: "dealership", company_type: "Motorcycle dealership",
    careers_url: "https://www.af1racingaustin.com/employment/", website: "https://www.af1racingaustin.com/", location: "Austin, TX", logo: "af1.webp",
    description: "AF1 Racing is a motorcycle dealership on North Interstate 35 in Austin, Texas. It sells new Aprilia, Moto Guzzi, Vespa, Piaggio, Triumph, MV Agusta, Moto Morini and SUPER73 motorcycles, scooters and e-bikes, plus a changing selection of pre-owned bikes, with service, parts and an online parts store. It takes resumes even when no positions are open.",
    what_they_do: "Motorcycle, scooter and e-bike sales, service and parts",
    known_for: "Aprilia, Moto Guzzi, Vespa, Triumph and MV Agusta in Austin",
    instagram_url: "https://www.instagram.com/af1racing/", facebook_url: "https://www.facebook.com/AF1Racing/",
  },
  {
    company_name: "Smith Optics", slug: "smith-optics", category: "gear", company_type: "Goggles, sunglasses & helmet brand",
    careers_url: SMITH_CAREERS, website: "https://www.smithoptics.com/", location: null, logo: "smith.svg",
    description: "Smith Optics makes performance goggles, sunglasses and helmets. It began with Dr. Bob Smith, who built the first anti-fog, double-lens ski goggle and filed its first patent in 1966. In 1984 Smith patented the Roll Off film system for motocross goggles, and today it is known for ChromaPop lens technology and more than 50 utility patents.",
    what_they_do: "Goggles, sunglasses and helmets for snow, bike and moto",
    known_for: "Anti-fog goggles, the Roll Off moto goggle system and ChromaPop lenses",
    instagram_url: "https://www.instagram.com/smithoptics/", facebook_url: "https://www.facebook.com/SmithOptics/",
    youtube_url: "https://www.youtube.com/user/smithoptics",
  },
  {
    company_name: "Speed Addicts", slug: "speed-addicts", category: "gear", company_type: "Motorcycle gear retailer",
    careers_url: "https://www.speedaddicts.com/careers/", website: "https://www.speedaddicts.com/", location: "Orange, CA", logo: "speedaddicts.png", tile: true,
    description: "Speed Addicts is a family-owned motorcycle and mountain bike gear retailer with its headquarters and superstore in Orange, California. It sells helmets, jackets and riding gear online, known for its 4K video product reviews, and in its retail superstore. The family's racing roots go back to AMA Racing Hall of Fame TT racer Skip Van Leeuwen in the 1960s.",
    what_they_do: "Motorcycle and mountain bike helmets, apparel and gear, online and in store",
    known_for: "4K gear video reviews and three generations of racing heritage",
    instagram_url: "https://www.instagram.com/speedaddicts_usa/", facebook_url: "https://www.facebook.com/SpeedAddictCycles",
    youtube_url: "https://www.youtube.com/c/SpeedAddictsTV",
  },
];

const jobs = {
  "smith-optics": [
    {
      title: "Customer Service Representative (4-Month Role)", job_category: "customer-service", category: "service-advisor",
      city: "Portland", state: "OR", postal_code: null, workplace: "On-site", employment_type: "Seasonal",
      salary_min: 18, salary_max: 19, salary_unit: "HOUR", level_key: "entry", level: "1–2 years customer service",
      apply: smithJob("9203511815789_27"),
      summary: "Smith Optics is hiring a full-time Customer Service Representative for a 4-month limited-duration role at its Portland, Oregon office. You'll answer customer questions by email and chat and become an expert on Smith goggles, sunglasses and helmets.",
      responsibilities: ["Answer customer inquiries by chat and email, quickly and courteously", "Investigate and resolve customer questions efficiently", "Learn the performance and technical features of Smith product lines", "Guide customers to the right solution in a non-scripted environment", "Meet customer service goals and KPIs", "Support fellow representatives as needed"],
      requirements: ["1–2 years of customer service experience", "Call center experience with chat and email", "Strong written and spoken English", "Microsoft Office experience", "Ticketing and live chat tools experience recommended", "French or Spanish a plus, not required"],
      benefits: [],
    },
    {
      title: "Dealer Service Supervisor", job_category: "manager", category: "dealer-management",
      city: "Portland", state: "OR", postal_code: null, workplace: "Hybrid", employment_type: "Full-time",
      salary_min: 60000, salary_max: 75000, salary_unit: "YEAR", level_key: "mid", level: "3+ years, 2+ leading a team",
      apply: smithJob("9203511815789_5"),
      summary: "Smith Optics is hiring a Dealer Service Supervisor in Portland, Oregon (hybrid) to lead the team that supports its retail dealer partners through the whole order process, and to own dealer data and reporting.",
      responsibilities: ["Lead, coach and develop the Dealer Services team, including hiring and training", "Oversee order processing, inventory communication, returns and account support", "Track dealer satisfaction, response times, order accuracy, fill rates and returns", "Improve workflows and manage ERP, dealer portal and EDI tools", "Keep customer and dealer data accurate, including pricing and discounts", "Build reports and dashboards and present findings to Sales Operations leadership"],
      requirements: ["3+ years in dealer services, customer service operations, sales operations or wholesale account management", "2+ years managing people or leading a team", "Outdoor, sporting goods, consumer goods or wholesale experience preferred", "ERP systems and intermediate to advanced Excel", "Reporting or business intelligence tools a plus"],
      benefits: [],
    },
  ],
  "speed-addicts": [
    {
      title: "Warehouse Associate", job_category: "warehouse", category: "operations",
      city: "Orange", state: "CA", postal_code: "92865", workplace: "On-site", employment_type: "Full-time",
      salary_min: 19, salary_max: 20, salary_unit: "HOUR", level_key: "entry", level: "No experience required",
      apply: "https://www.speedaddicts.com/apply/?position=Warehouse%20Associate",
      summary: "Speed Addicts, a family-owned motorcycle gear retailer in Orange, California, is hiring a full-time Warehouse Associate (Monday to Friday, 8:30am to 5pm) to pack orders and handle helmets, jerseys, pads and gloves on a small team of three. No experience required; they'll train you.",
      responsibilities: ["Pack orders quickly and accurately", "Inspect returns", "Receive and verify vendor shipments", "Run inventory counts", "Keep the warehouse clean and organized"],
      requirements: ["Works quickly and takes pride in the work", "Detail-oriented", "Enjoys a small, tight-knit team", "Bonus: ShipStation, ShipWorks, Stamps.com or Amazon FBA prep experience"],
      benefits: ["Employee gear discount", "$300/month benefits stipend for full-timers", "10 paid personal days plus 8 holidays", "IRA with company match after 1 year", "Success incentive plan after a year", "Stable weekday schedule"],
    },
    {
      title: "Sales Associate – Superstore", job_category: "retail", category: "parts-accessories",
      city: "Orange", state: "CA", postal_code: "92865", workplace: "On-site", employment_type: "Part-time",
      salary_min: null, salary_max: null, salary_unit: null, level_key: "entry", level: "Entry level welcome",
      apply: "https://www.speedaddicts.com/apply/?position=Sales%20Associate",
      summary: "Speed Addicts is hiring a part-time Sales Associate for its gear superstore in Orange, California, helping riders find the right helmet, jacket and gear. Flexible weekday and weekend shifts; they'll teach you the products.",
      responsibilities: ["Greet customers and help them find what they need", "Share product knowledge", "Process sales and handle returns", "Keep the showroom clean, organized and stocked", "Support events, demos and promotions"],
      requirements: ["Positive, people-person attitude", "Interest in motorcycles, mountain bikes or powersports", "Reliable, punctual and available weekends", "Retail or customer service experience a plus"],
      benefits: ["Competitive hourly pay", "Employee gear discount"],
    },
  ],
};

for (const c of companies) {
  const { logo, tile, ...row } = c;
  const { data: src, error } = await s.from("employer_sources").insert({ ...row, active: false }).select("id").single();
  if (error) { console.log(c.slug, "company error:", error.message); continue; }
  let logoUrl = null;
  try {
    const raw = await readFile(`${LOGOS}/${logo}`);
    const png = tile ? await navyTile(raw) : await prepareLogo(logo.endsWith(".svg") ? await sharp(raw, { density: 300 }).png().toBuffer() : raw);
    const path = `sources/${src.id}-${Date.now()}.png`;
    const up = await s.storage.from("logos").upload(path, png, { contentType: "image/png" });
    if (up.error) throw up.error;
    logoUrl = s.storage.from("logos").getPublicUrl(path).data.publicUrl;
    await s.from("employer_sources").update({ logo_url: logoUrl }).eq("id", src.id);
  } catch (e) { console.log(c.slug, "logo error:", e.message); }
  for (const { apply, ...j } of jobs[c.slug] ?? []) {
    const { error: je } = await s.from("jobs").insert({
      ...j,
      slug: `${slugify(`${j.title} ${c.company_name} ${j.city} ${j.state}`)}-${crypto.randomUUID().slice(0, 4)}`,
      company_name: c.company_name, company_type: c.company_type, company_website: c.website, logo_url: logoUrl,
      country: "US", remote_region: null, tags: [],
      source: "imported", source_id: src.id,
      external_url: apply, external_apply_url: apply,
      status: "review", date_posted: new Date().toISOString(), valid_through: new Date(Date.now() + 30 * DAY).toISOString(),
    });
    console.log(c.slug, j.title, je ? "job error: " + je.message : "job added");
  }
  console.log(c.slug, "company added", logoUrl ? "with logo" : "no logo");
}
