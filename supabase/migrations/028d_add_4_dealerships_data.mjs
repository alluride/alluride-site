// Data (2026-12-04): 4 dealerships Eric sent. Companies start paused (Firecrawl credits are low);
// their current openings are added to Review by hand from the careers pages (no credits used).
// Run from site/: node --env-file=.env.local supabase/migrations/028d_add_4_dealerships_data.mjs
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { prepareLogo } from "../../src/lib/logo-image.ts";

const LOGOS = process.argv[2]; // folder with <slug>.png logo files
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
const slugify = (t) => t.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 70);
const DAY = 86400000;

const companies = [
  {
    company_name: "Powersports Northwest", slug: "powersports-northwest", category: "dealership", company_type: "Powersports dealership",
    careers_url: "https://www.powersportsnorthwest.com/careers-jobs-employment-powersports-vehicles-dealership--xcareers",
    website: "https://www.powersportsnorthwest.com/", location: "Chehalis, WA", zip: "98532", logo: "psnw.png",
    description: "Powersports Northwest is a powersports dealership in Chehalis, Washington, selling Polaris off-road vehicles, snowmobiles and Timbersled, Indian Motorcycle, Can-Am and Sea-Doo, with parts and service departments.",
    what_they_do: "Powersports sales, parts and service", known_for: "Polaris, Indian Motorcycle, Can-Am and Sea-Doo",
    instagram_url: "https://www.instagram.com/powersportsnorthwest/", facebook_url: "https://www.facebook.com/powersports.nw/",
  },
  {
    company_name: "Vickery Motorsports", slug: "vickery-motorsports", category: "dealership", company_type: "Powersports dealership",
    careers_url: "https://www.vickerymotorsports.com/About/Employment",
    website: "https://www.vickerymotorsports.com/", location: "Denver, CO", zip: "80231", logo: "vickery.png",
    description: "Vickery Motorsports is an authorized Yamaha, Kawasaki, Polaris and Ski-Doo dealership on South Parker Road in Denver, Colorado, with sales, parts and service departments and motorcycle dyno tuning.",
    what_they_do: "Powersports sales, parts, service and dyno tuning", known_for: "Yamaha, Kawasaki, Polaris and Ski-Doo in Denver",
    facebook_url: "https://www.facebook.com/VickeryRaceTeamColorado/",
  },
  {
    company_name: "Hot Rod Motor Sports", slug: "hot-rod-motor-sports", category: "dealership", company_type: "Powersports dealership",
    careers_url: "https://www.hotrodmotorsports.com/careers-jobs-employment-atvs-utvs-snowmobiles-dealership--xcareers",
    website: "https://www.hotrodmotorsports.com/", location: "Muskegon, MI", zip: "49440", logo: "hotrod.png",
    description: "Hot Rod Motor Sports is a Can-Am, Ski-Doo and Sea-Doo dealership on Shoreline Drive in Muskegon, Michigan, and the sister store of Hot Rod Harley-Davidson.",
    what_they_do: "Powersports sales, parts and service", known_for: "Can-Am, Ski-Doo and Sea-Doo; sister store of Hot Rod Harley-Davidson",
    instagram_url: "https://www.instagram.com/hot_rod_motor_sports/", facebook_url: "https://www.facebook.com/HotRodHDMotorSports/",
  },
  {
    company_name: "Buck's Motor Sports", slug: "bucks-motor-sports", category: "dealership", company_type: "Powersports dealership",
    careers_url: "https://www.bucksmotorsports.com/About/Employment",
    website: "https://www.bucksmotorsports.com/", location: "Akron, NY", zip: "14001", logo: "bucks.png",
    description: "Buck's Motor Sports is a powersports dealership in Akron, New York, near Buffalo, selling Can-Am, Ski-Doo, Lynx and Polaris off-road vehicles and snowmobiles, plus Triton trailers. It keeps applications on file for sales, service, parts, office, finance and apparel roles.",
    what_they_do: "Powersports sales, parts and service", known_for: "Can-Am, Ski-Doo and Polaris near Buffalo",
    instagram_url: "https://www.instagram.com/bucks_motorsports/", facebook_url: "https://www.facebook.com/bucksmotorsports",
  },
];

const jobs = {
  "vickery-motorsports": [
    {
      title: "Lot Technician / Delivery Driver", job_category: "dealer-lot-porter", category: "operations", level_key: "entry", level: "Entry level",
      summary: "Vickery Motorsports, an authorized Yamaha, Kawasaki and Polaris dealership in Denver, is hiring a full-time, year-round Lot Technician and Delivery Driver for its motorcycle and ATV sales department. It's the usual starting point for a career in the industry. Veterans are encouraged to apply.",
      responsibilities: ["Clean and deliver customer machines", "Load and unload motorcycles and ATVs onto delivery trailers", "Help with building maintenance and cleanup in sales and service"],
      requirements: ["Experience operating motorcycles", "Strength to move very large motorcycles", "Some knowledge of the product lines and the sport", "Good driving record and a Colorado driver's license"],
      benefits: [],
    },
    {
      title: "Motorcycle Line Mechanic, Class A Technician", job_category: "mechanic-technician", category: "technician", level_key: "senior", level: "Experienced (A-level)",
      summary: "Vickery Motorsports in Denver is looking for an experienced A-level technician for its busy powersports service department. Vickery is an authorized Yamaha, Kawasaki, Polaris and Ski-Doo dealership. Year-round position.",
      responsibilities: ["Diagnose, service and repair motorcycles and powersports vehicles"],
      requirements: ["Experience as an A-level powersports or motorcycle technician"],
      benefits: ["Health benefits", "Vacation"],
    },
  ],
  "powersports-northwest": [
    {
      title: "Motorcycle / ATV Technician (Experienced & Entry Level)", job_category: "mechanic-technician", category: "technician", level_key: null, level: "Experienced or entry level",
      summary: "Powersports Northwest in Chehalis, Washington, is hiring motorcycle and ATV technicians. The experienced role is full-time and year-round; the entry-level role is full-time and could be seasonal.",
      responsibilities: ["Service and repair motorcycles, ATVs and other powersports vehicles", "Work well with the rest of the team"],
      requirements: ["Experienced role: a successful track record as a motorcycle/ATV technician", "Entry level: prior education or experience in the industry preferred", "Driver's license with motorcycle endorsement and a good driving record"],
      benefits: [],
    },
  ],
  "hot-rod-motor-sports": [
    {
      title: "H-D Motorcycle Service Technician", job_category: "mechanic-technician", category: "technician", level_key: "mid", level: "Certified technician",
      salary_min: 58000, salary_max: 107000, salary_unit: "YEAR",
      summary: "Hot Rod Motor Sports in Muskegon, Michigan, sister store of Hot Rod Harley-Davidson, is hiring a full-time H-D motorcycle service technician to repair, customize, maintain and overhaul customer and dealer motorcycles. Pay is based on qualifications.",
      responsibilities: ["Service, repair and customize motorcycles to factory specifications", "Complete work within the allotted time and keep productivity high", "Order parts early and keep the service writer updated on extra work or delays", "Complete paperwork and keep work areas clean", "Keep technical (PHD and other) training current"],
      requirements: ["State of Michigan certified motorcycle mechanic (H-D certified preferred)", "Current CY (motorcycle) endorsement", "Own set of tools", "Able to balance and push a motorcycle and work in a loud shop"],
      benefits: ["401(k) matching", "Health, dental and vision insurance", "Paid time off", "Employee discount"],
    },
  ],
};

for (const c of companies) {
  const { zip, logo, ...row } = c;
  const { data: src, error } = await s.from("employer_sources").insert({ ...row, active: false }).select("id").single();
  if (error) { console.log(c.slug, "company error:", error.message); continue; }
  let logoUrl = null;
  try {
    const png = await prepareLogo(await readFile(`${LOGOS}/${logo}`));
    const path = `sources/${src.id}-${Date.now()}.png`;
    const up = await s.storage.from("logos").upload(path, png, { contentType: "image/png" });
    if (up.error) throw up.error;
    logoUrl = s.storage.from("logos").getPublicUrl(path).data.publicUrl;
    await s.from("employer_sources").update({ logo_url: logoUrl }).eq("id", src.id);
  } catch (e) { console.log(c.slug, "logo error:", e.message); }
  const [city, state] = c.location.split(", ");
  for (const j of jobs[c.slug] ?? []) {
    const { salary_min = null, salary_max = null, salary_unit = null, ...rest } = j;
    const { error: je } = await s.from("jobs").insert({
      ...rest,
      slug: `${slugify(`${j.title} ${c.company_name} ${city} ${state}`)}-${crypto.randomUUID().slice(0, 4)}`,
      company_name: c.company_name, company_type: c.company_type, company_website: c.website, logo_url: logoUrl,
      city, state, postal_code: zip, country: "US", remote_region: null, workplace: "On-site", employment_type: "Full-time",
      salary_min, salary_max, salary_unit, tags: [],
      source: "imported", source_id: src.id,
      external_url: `${c.careers_url}#${slugify(j.title)}`, external_apply_url: c.careers_url,
      status: "review", date_posted: new Date().toISOString(), valid_through: new Date(Date.now() + 30 * DAY).toISOString(),
    });
    console.log(c.slug, j.title, je ? "job error: " + je.message : "job added");
  }
  console.log(c.slug, "company added", logoUrl ? "with logo" : "no logo");
}
