// Data (2026-12-07): 4 companies Eric sent. Companies start paused (Firecrawl credits are low).
// Only The Motor Cafe has an opening; it's added to Review by hand from its employment page (no credits used).
// Pro Circuit has no openings but takes resumes (HR: Dan Poulin); Guts Racing and Boost by Smith have no careers page.
// After running: Pro Circuit's yellow/white logo wasn't auto-tiled, so it was re-uploaded on a navy tile by hand
// (sharp: resize inside 440x200, extend 20px, flatten on navy {34,15,79}).
// Run from site/: node --env-file=.env.local supabase/migrations/028g_add_4_companies_data.mjs <logo folder>
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { prepareLogo } from "../../src/lib/logo-image.ts";

const LOGOS = process.argv[2];
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
const slugify = (t) => t.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 70);
const DAY = 86400000;

const companies = [
  {
    company_name: "The Motor Cafe", slug: "the-motor-cafe", category: "dealership", company_type: "Motorcycle dealership",
    careers_url: "https://www.themotorcafe.com/employment", website: "https://www.themotorcafe.com/", location: "Campbell, CA", zip: "95008", logo: "motorcafe.png",
    description: "The Motor Cafe is a motorcycle dealership on Dell Avenue in Campbell, California, serving the San Jose and wider Bay Area. It sells new Ducati, KTM, Husqvarna, Beta and Stark Future motorcycles plus quality used bikes, with service and a parts and accessories department carrying brands like Alpinestars, Fox, Shoei, Klim and Rekluse.",
    what_they_do: "Motorcycle sales, service, parts and riding gear", known_for: "Ducati, KTM, Husqvarna, Beta and Stark Future in the Bay Area",
    instagram_url: "https://www.instagram.com/themotorcafe/", facebook_url: "https://www.facebook.com/TheMotorCafe",
  },
  {
    company_name: "Guts Racing", slug: "guts-racing", category: "parts", company_type: "Seat covers & seat foam maker",
    careers_url: null, website: "https://www.gutsracing.com/", location: "Diamond Springs, CA", zip: null, logo: "guts.jpg", founded_year: 1990,
    description: "Guts Racing is a family-owned company in Diamond Springs, California, that has made seat covers and seat foam since 1990. It builds premium, highly customizable seats for off-road motorcycles, dual sport bikes, ATVs, UTVs and eBikes, with options for grip, height, comfort and foam firmness, and offers professional installation and complete bolt-on seats.",
    what_they_do: "Seat covers, custom seat foam and complete seats for off-road motorcycles, ATVs, UTVs and eBikes",
    known_for: "Custom off-road seat covers and foam, family owned since 1990",
    instagram_url: "https://www.instagram.com/guts_racing_inc/", facebook_url: "https://www.facebook.com/guts.racing",
  },
  {
    company_name: "Pro Circuit", slug: "pro-circuit", category: "parts", company_type: "Exhaust, suspension & engine performance brand",
    careers_url: "https://www.procircuit.com/career-opportunities", website: "https://www.procircuit.com/", location: "Corona, CA", zip: "92882", logo: "procircuit.png", founded_year: 1978,
    description: "Pro Circuit is a motocross performance company in Corona, California, founded in 1978 by former desert racer and engine tuner Mitch Payton. It is known for its exhaust systems, suspension and engine work, and its championship-winning motocross and supercross race team, which has run riders such as Jeremy McGrath and Ricky Carmichael. It takes resumes even when no positions are open.",
    what_they_do: "Exhaust systems, suspension, engine performance parts and a pro motocross race team",
    known_for: "Mitch Payton's championship motocross team and Pro Circuit pipes",
    instagram_url: "https://www.instagram.com/ProCircuit78/", facebook_url: "https://www.facebook.com/ProCircuit78",
    youtube_url: "https://www.youtube.com/user/ProCircuitInc",
  },
  {
    company_name: "Boost by Smith", slug: "boost-by-smith", category: "parts", company_type: "ECU tuning & electronics maker",
    careers_url: null, website: "https://boostbysmith.com/", location: null, zip: null, logo: "boost.webp",
    description: "Boost by Smith makes high-performance motorcycle tuning products used by riders and drag racers, including ECU flashing, MaxxECU engine management packages, ignitors, wiring harnesses and boost-control parts for bikes such as the Suzuki Hayabusa, GSX-R1000, Kawasaki ZX-14 and Harley-Davidson M8. It sells online.",
    what_they_do: "ECU flashing, MaxxECU packages and custom motorcycle electronics",
    known_for: "Hayabusa and GSX-R tuning electronics for drag racing",
  },
];

const jobs = {
  "the-motor-cafe": [
    {
      title: "Parts Associate / Service Writer", job_category: "dealer-service-advisor-writer", category: "service-advisor", level_key: "entry", level: "Entry level welcome",
      summary: "The Motor Cafe, a Ducati, KTM, Husqvarna, Beta and Stark Future dealership in Campbell, California, is hiring a full-time parts associate and service writer. It's a chance to get a foot into the motorcycle industry, with pay above the market average based on experience.",
      responsibilities: ["Write service repair orders for incoming customers and identify needed repairs", "Submit warranty and service claims", "Help customers find parts using the parts fiche and dealer network", "Recommend parts and accessories and share product specs", "Run sales on the point-of-sale system and keep the register accurate", "Do inventory and cycle counts and update customers on backorders and deliveries"],
      requirements: ["Motorcycle enthusiast", "Self-motivated, goal-oriented team player", "Friendly, outgoing personality"],
      benefits: ["Pay above market average, based on experience", "Health insurance with vision and dental", "Paid sick and vacation time", "401(k)", "Employee discount", "Room to grow within the company"],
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
  for (const j of jobs[c.slug] ?? []) {
    const [city, state] = c.location.split(", ");
    const { error: je } = await s.from("jobs").insert({
      ...j,
      slug: `${slugify(`${j.title} ${c.company_name} ${city} ${state}`)}-${crypto.randomUUID().slice(0, 4)}`,
      company_name: c.company_name, company_type: c.company_type, company_website: c.website, logo_url: logoUrl,
      city, state, postal_code: zip, country: "US", remote_region: null, workplace: "On-site", employment_type: "Full-time",
      salary_min: null, salary_max: null, salary_unit: null, tags: [],
      source: "imported", source_id: src.id,
      external_url: `${c.careers_url}#${slugify(j.title)}`, external_apply_url: c.careers_url,
      status: "review", date_posted: new Date().toISOString(), valid_through: new Date(Date.now() + 30 * DAY).toISOString(),
    });
    console.log(c.slug, j.title, je ? "job error: " + je.message : "job added");
  }
  console.log(c.slug, "company added", logoUrl ? "with logo " + logoUrl : "no logo");
}
