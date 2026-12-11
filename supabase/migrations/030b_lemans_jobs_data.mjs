// Data (2026-12-10): seven LeMans Corporation (Parts Unlimited) jobs, requested by Eric.
// LeMans has no job list of its own: lemanscorporation.com/careers links to its ZipRecruiter and LinkedIn pages as its official
// postings. Read by hand and rewritten in our own words; "apply on their website" goes to LeMans' careers page.
// LeMans is paused in the importer: its careers page lists no jobs, so a check would take these down.
// All wait in Review. Run from site/: node --env-file=.env.local supabase/migrations/030b_lemans_jobs_data.mjs
import { createClient } from "@supabase/supabase-js";

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
const slugify = (t) => t.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 70);
const DAY = 86400000;
const ZIP = "https://www.ziprecruiter.com/c/LeMans-Corporation-dba-Parts-Unlimited-Drag-Specialties/Job";

const { data: src, error } = await s.from("employer_sources")
  .select("id, company_name, company_type, website, careers_url, logo_url, logo_color").eq("slug", "lemans-corporation-parts-unlimited").single();
if (error) throw new Error(error.message);

const jobs = [
  {
    title: "Demand Planning and Forecasting Lead", job_category: "supply-chain",
    city: "Janesville", state: "WI", employment_type: "Full-time",
    salary_min: 90000, salary_max: 105000, salary_unit: "YEAR", level_key: "mid", level: "4–6 years in forecasting systems",
    tags: ["Demand Planning", "Forecasting", "Team Leadership"],
    date_posted: "2026-12-09T12:00:00Z",
    external_url: `${ZIP}/Demand-Planning-and-Forecasting-Lead/-in-Janesville,WI?jid=5f9d2e23ea0180ce`,
    summary: "LeMans Corporation, the distributor behind Parts Unlimited and Drag Specialties, is hiring a full-time Demand Planning and Forecasting Lead in Janesville, Wisconsin. You'll lead the Demand Planning Specialists and keep forecasts accurate and inventory healthy. Pay is $90,000 to $105,000 a year.",
    responsibilities: [
      "Lead and mentor the Demand Planning Specialists team",
      "Keep forecasting systems, master data and settings accurate, and watch how they connect to the ERP system",
      "Set KPIs, procedures and reporting standards, and use data to find improvements",
      "Work with other teams to improve forecast accuracy, inventory health and customer service levels",
      "Track backorders, excess inventory and other key measures",
      "Find manual tasks that can be automated",
    ],
    requirements: [
      "Bachelor's degree or relevant work experience",
      "4–6 years with forecasting systems, such as SO99+, Purchasing Report Manager and DataCube",
      "Strong industry knowledge, analytical and problem-solving skills",
      "Leadership skills to direct, mentor and develop a team",
      "Strong Microsoft Excel and Office skills",
      "Clear written and verbal communication",
      "Must be authorized to work in the U.S. (no visa sponsorship)",
    ],
    benefits: ["$90,000–$105,000 a year", "Medical, dental and vision insurance", "Life insurance", "Retirement plan", "Paid time off"],
  },
  {
    title: "Seasonal Distribution Tires Associate", job_category: "warehouse",
    city: "Hendersonville", state: "NC", employment_type: "Seasonal",
    salary_min: 20, salary_max: 20, salary_unit: "HOUR", level_key: "entry", level: "0–2 years of warehouse experience",
    tags: ["Warehouse", "Tires", "Shipping/Receiving"],
    date_posted: "2026-11-15T12:00:00Z",
    external_url: `${ZIP}/Seasonal-Distribution-Tires-Associate/-in-Hendersonville,NC?jid=92febfd4e8e6d77b`,
    summary: "LeMans Corporation, the distributor behind Parts Unlimited and Drag Specialties, is hiring Seasonal Tires Associates for its Hendersonville, North Carolina warehouse. This is short-term work with full-time hours, receiving, stocking, picking and packing tires. Pay is $20 an hour.",
    responsibilities: [
      "Load and unload tire trucks and check quantities against delivery receipts",
      "Label tires and stock them in the right racks with proper rotation",
      "Pick and pack tire orders accurately and safely",
      "Help with quality checks and reporting",
      "Operate pallet jacks and forklifts when certified",
      "Follow all safety rules, including protective equipment",
    ],
    requirements: [
      "High school diploma, equivalent, or equivalent work experience",
      "0–2 years of physically demanding warehouse or distribution work",
      "Available for the full seasonal assignment",
      "Able to lift and push 65 pounds often, and stand or walk 7+ hours a day",
      "Comfortable in a warehouse with changing temperatures, noise and moving equipment",
      "Must be authorized to work in the U.S. (no visa sponsorship)",
    ],
    benefits: ["$20 an hour"],
  },
  {
    // Sent by Eric as a motorcycleindustryjobs.com link (a lead only, not copied). Read from LeMans' own LinkedIn jobs page,
    // which its careers page links to.
    title: "Rider Success Specialist", job_category: "athlete-management", category: "marketing-brand",
    city: "Janesville", state: "WI", employment_type: "Full-time",
    salary_min: 54000, salary_max: 65000, salary_unit: "YEAR", level_key: "mid", level: "2–4 years in motorsports or action sports",
    tags: ["Athlete Support", "Event Coordination", "Off-Road"],
    date_posted: "2026-12-04T14:43:08Z",
    external_url: "https://www.linkedin.com/jobs/view/rider-success-specialist-at-lemans-corporation-4497538132",
    summary: "LeMans Corporation, the distributor behind Parts Unlimited and Drag Specialties, is hiring a full-time Rider Success Specialist in Janesville, Wisconsin. You'll be the main contact for the Moose Offroad brand's sponsored riders and teams, handling gear, events and travel. Pay is $54,000 to $65,000 a year, with up to 40% travel.",
    responsibilities: [
      "Be the main support contact for sponsored riders and teams",
      "Manage rider and team orders, hard-parts allocations, budgets and records",
      "Forecast gear needs, spot shortages and work with vendors to source specialty gear",
      "Coordinate custom gear with riders, designers and print vendors",
      "Plan travel, event schedules, displays and the Moose Consumer Truck's operations and inventory",
      "Scout and help recruit new riders, and prepare and negotiate rider contracts",
      "Host rider dinners, dealer events and social gatherings",
      "Gather rider feedback to help improve products",
    ],
    requirements: [
      "High school diploma or equivalent",
      "2–4 years in motorsports, action sports, athlete management or a related field",
      "Valid driver's license and able to travel up to 40% of the time",
      "Excellent organization and attention to detail",
      "Strong people, writing and customer service skills",
      "Comfortable with spreadsheets and inventory tracking systems",
      "Understanding of product development and field testing (fit, durability, performance)",
      "Must be authorized to work in the U.S. (no visa sponsorship)",
    ],
    benefits: ["$54,000–$65,000 a year"],
  },
  // The next four: LeMans' other openings on its own LinkedIn jobs page (added at Eric's OK).
  {
    title: "Human Resources Operations Advisor", job_category: "hr-human-resources", category: "finance",
    city: "Janesville", state: "WI", employment_type: "Full-time",
    salary_min: 25, salary_max: 27, salary_unit: "HOUR", level_key: "entry", level: "Entry level, no HR experience needed",
    tags: ["Human Resources", "Entry Level", "Onboarding"],
    date_posted: "2026-12-10T18:49:30Z",
    external_url: "https://www.linkedin.com/jobs/view/human-resources-operations-advisor-at-lemans-corporation-4489272138",
    summary: "LeMans Corporation, the distributor behind Parts Unlimited and Drag Specialties, is hiring a full-time Human Resources Operations Advisor in Janesville, Wisconsin. It's an entry-level way into HR, with no HR experience required. Pay is $25 to $27 an hour.",
    responsibilities: [
      "Keep employee records accurate and confidential",
      "Process hires, promotions, transfers and departures",
      "Help with onboarding and offboarding",
      "Run reports and audits of HR and payroll data",
      "Support compliance work, including I-9 forms and EEO reporting",
      "Answer employee questions about HR policies, programs and systems",
      "Help with benefits, leave tracking, training sessions and employee events",
      "Give administrative support to the VP of Human Resources",
    ],
    requirements: [
      "High school diploma (an associate degree in HR, business or a related field is a plus)",
      "Curious, eager to learn and interested in an HR career",
      "Clear, professional communication in writing and in person",
      "Organized, accurate and able to take initiative",
      "Microsoft Office experience; ADP, Workday or UKG is a bonus",
      "Must be authorized to work in the U.S. (no visa sponsorship)",
    ],
    benefits: ["$25–$27 an hour"],
  },
  {
    title: "Outside Sales Representative", job_category: "outside-sales", category: "dealership-sales",
    city: "Robbinsville", state: "NJ", employment_type: "Full-time",
    salary_min: 90000, salary_max: 170000, salary_unit: "YEAR", level_key: "mid", level: "2+ years in powersports sales",
    tags: ["Outside Sales", "Dealer Relations", "Travel"],
    date_posted: "2026-12-08T22:44:07Z",
    external_url: "https://www.linkedin.com/jobs/view/outside-sales-representative-at-lemans-corporation-4499048871",
    summary: "LeMans Corporation, the distributor behind Parts Unlimited and Drag Specialties, is hiring a full-time Outside Sales Representative to look after powersports dealers across New Jersey and Southeast Pennsylvania. The job involves daily travel in your own vehicle. Pay is $90,000 to $170,000 a year.",
    responsibilities: [
      "Build strong relationships with the dealers in your territory",
      "Visit dealers regularly and meet territory sales goals",
      "Plan account strategies and help dealers with inventory and buying decisions",
      "Present products, programs and merchandising ideas",
      "Connect dealers with LeMans teams such as Dealer Services and Dealer Development",
      "Attend trade shows, dealer events and company functions",
      "Keep up with new products, industry trends and competitors",
    ],
    requirements: [
      "2+ years of powersports industry sales experience",
      "Reliable vehicle of your own, valid driver's license and appropriate insurance",
      "Able to travel daily throughout the territory",
      "Strong sales, relationship and customer service skills",
      "Good planning, organization and time management",
      "Working knowledge of Word, Excel and Outlook",
      "Computer with internet access and a mobile phone",
      "Preferred: retail apparel sales, motorcycle product knowledge and online marketplace experience",
      "Must be authorized to work in the U.S. (no visa sponsorship)",
    ],
    benefits: ["$90,000–$170,000 a year"],
  },
  {
    title: "Social Media Strategist", job_category: "social-media-marketing", category: "marketing-brand",
    city: "Janesville", state: "WI", employment_type: "Full-time",
    salary_min: 71000, salary_max: 88000, salary_unit: "YEAR", level_key: "mid", level: "4–6 years in design or social media content",
    tags: ["Social Media", "Graphic Design", "Video Editing"],
    date_posted: "2026-11-19T21:16:29Z",
    external_url: "https://www.linkedin.com/jobs/view/social-media-strategist-at-lemans-corporation-4483680909",
    summary: "LeMans Corporation, the distributor behind Parts Unlimited and Drag Specialties, is hiring a full-time Social Media Strategist for its Moose Offroad and Slippery brands. You'll design, shoot, edit and publish content, working on-site Monday to Friday in Janesville, Wisconsin. Pay is $71,000 to $88,000 a year.",
    responsibilities: [
      "Design social media content in Adobe Creative Cloud",
      "Create realistic product images through photo editing and retouching",
      "Publish and manage content on Facebook, Instagram, TikTok and YouTube, using Sprout and Meta Business Suite",
      "Work with photographers, videographers, sponsored riders and race teams",
      "Edit short videos in Premiere Pro and After Effects",
      "Travel to races, events and photo shoots to capture content",
      "Present ideas and explain design choices in creative reviews",
    ],
    requirements: [
      "Bachelor's degree in graphic design or a related field",
      "4–6 years in graphic design, content creation or social media design",
      "Strong skills in Photoshop, Illustrator, Premiere Pro and After Effects",
      "Good grasp of typography, layout, color and visual storytelling",
      "Able to juggle several projects and deadlines",
      "On-site in Janesville, Monday to Friday",
      "A passion for powersports, racing or the outdoors is highly preferred",
      "Must be authorized to work in the U.S. (no visa sponsorship)",
    ],
    benefits: ["$71,000–$88,000 a year"],
  },
  {
    title: "Helmet & Apparel Portfolio Manager", job_category: "product-manager", category: "engineering-design",
    city: "Janesville", state: "WI", employment_type: "Full-time",
    salary_min: 70000, salary_max: 81000, salary_unit: "YEAR", level_key: "mid", level: "2–4 years in product or category management",
    tags: ["Product Management", "Helmets", "Apparel"],
    date_posted: "2026-11-18T16:06:16Z",
    external_url: "https://www.linkedin.com/jobs/view/helmet-apparel-portfolio-manager-at-lemans-corporation-4491863272",
    summary: "LeMans Corporation, the distributor behind Parts Unlimited and Drag Specialties, is hiring a full-time Helmet & Apparel Portfolio Manager in Janesville, Wisconsin. You'll help plan and manage helmet and apparel lines for motorcycle, ATV, snowmobile and personal watercraft riders. Pay is $70,000 to $81,000 a year.",
    responsibilities: [
      "Support product plans, launches and each product's life from introduction to retirement",
      "Set up new parts and keep product data accurate",
      "Study product performance, market trends and customer feedback",
      "Help with catalogs, pricing updates, promotions and reports",
      "Work with sales, procurement, marketing and operations to improve results",
      "Support compliance, sustainability and packaging paperwork",
    ],
    requirements: [
      "Bachelor's degree in business, marketing, supply chain or a related field",
      "Experience with powersports helmets and apparel, including product setup and pricing",
      "2–4 years of product or category management experience",
      "Advanced Excel and Power BI skills, with attention to detail",
      "Excellent communication and organization",
      "Powersports or automotive industry experience preferred",
      "Must be authorized to work in the U.S. (no visa sponsorship)",
    ],
    benefits: ["$70,000–$81,000 a year"],
  },
];

const paused = await s.from("employer_sources").update({ active: false }).eq("id", src.id);
if (paused.error) throw new Error(paused.error.message);
for (const j of jobs) {
  const { count } = await s.from("jobs").select("id", { count: "exact", head: true }).eq("source_id", src.id).eq("title", j.title);
  if (count) { console.log("already there:", j.title); continue; }
  const { error: e } = await s.from("jobs").insert({
    category: "operations", ...j, workplace: "On-site", country: "US", remote_region: null,
    slug: `${slugify(`${j.title} Parts Unlimited ${j.city} ${j.state}`)}-${crypto.randomUUID().slice(0, 4)}`,
    company_name: src.company_name, company_type: src.company_type, company_website: src.website, logo_url: src.logo_url, logo_color: src.logo_color,
    source: "imported", source_id: src.id, external_apply_url: src.careers_url,
    status: "review", valid_through: new Date(Date.now() + 30 * DAY).toISOString(),
  });
  console.log(j.title, "→", e ? "error " + e.message : "added (Review)");
}
