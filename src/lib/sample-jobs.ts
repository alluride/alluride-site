// SAMPLE DATA for the design preview only (fictional companies from the mockups).
// Later in Phase 1 these come from the database instead.

import { GROUPS, getJobCategory, type Group } from "./job-categories";

/** The broad group a job belongs to (9 groups). */
export type Category = Group;
export const categoryNames: Record<Category, string> = GROUPS;

export type Job = {
  /** Database id (missing on the built-in sample data). */
  id?: string;
  /** "imported" = pulled from an employer's own careers page; Alluride forwards applications. */
  source?: "alluride" | "imported";
  externalApplyUrl?: string;
  /** Company logo image. Without one, the Alluride "A" is shown. */
  logoUrl?: string;
  slug: string;
  title: string;
  category: Category;
  /** Detailed category slug from Eric's list, e.g. "dealer-service-manager". */
  jobCategory?: string;
  /** ZIP / postal code, when known (helps Google match "near me" searches). */
  postalCode?: string;
  /** 2-letter country code; US unless set. */
  country?: string;
  company: string;
  companyType: string;
  companyWebsite: string;
  /** City and state (2-letter). Empty for fully remote roles. */
  city?: string;
  state?: string;
  /** Label shown for remote roles, e.g. "West Coast" */
  remoteRegion?: string;
  workplace: "On-site" | "Hybrid" | "Remote";
  /** "Volunteer" = unpaid role at a verified nonprofit (free to post). */
  type: "Full-time" | "Part-time" | "Seasonal" | "Volunteer";
  /** Missing when the employer didn't list pay (common for imported jobs). */
  salary?: { min: number; max: number; unit: "HOUR" | "YEAR" };
  level: string;
  levelKey?: "entry" | "mid" | "senior";
  tags: string[];
  /** ISO dates. Google requires datePosted; validThrough tells Google when to drop the job. */
  datePosted: string;
  validThrough: string;
  postedAgo: string;
  featured?: boolean;
  earlyApplicant?: boolean;
  logoColor: "navy" | "violet" | "lime" | "lavender";
  summary: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  /** "general" = a company's standing "send us your resume" posting, not a specific opening. */
  kind?: "opening" | "general";
  /** Departments a general application can go to, e.g. ["Sales", "Service"]. */
  departments?: string[];
  /** Company this posting belongs to (employer_sources id). */
  sourceId?: string;
  /** The employer chose to hide its name, logo and website. */
  confidential?: boolean;
};

export const sampleJobs: Job[] = [
  {
    slug: "service-manager-denver-co",
    title: "Service Manager",
    category: "dealer-management",
    company: "Ridgeline Powersports",
    companyType: "Dealership · Motorcycle dealer",
    companyWebsite: "https://example.com",
    city: "Denver",
    state: "CO",
    workplace: "On-site",
    type: "Full-time",
    salary: { min: 85000, max: 110000, unit: "YEAR" },
    level: "5+ years",
    levelKey: "senior",
    tags: ["Sign-on bonus", "Health and dental", "Demo bike program"],
    datePosted: "2026-11-26",
    validThrough: "2026-12-26",
    postedAgo: "1 hour ago",
    featured: true,
    logoColor: "lime",
    summary:
      "Lead the service lane at our flagship Denver store. You'll manage advisors and technicians, keep warranty work moving and make sure every rider leaves happy.",
    responsibilities: [
      "Lead a team of 4 service advisors and 12 technicians",
      "Own shop efficiency, warranty claims and customer satisfaction scores",
      "Schedule and dispatch work to hit flat-rate and turnaround targets",
      "Work with parts and sales to keep new-unit prep on time",
    ],
    requirements: [
      "5+ years in a powersports or automotive service department, 2+ in a lead role",
      "Experience with dealer management software (Lightspeed, CDK or similar)",
      "Strong warranty process knowledge for at least one major OEM",
    ],
    benefits: ["Sign-on bonus", "Health and dental insurance", "Demo bike program", "Riding gear discount"],
  },
  {
    slug: "certified-motorcycle-technician-phoenix-az",
    title: "Certified Motorcycle Technician",
    category: "technician",
    company: "Redline Motorsports",
    companyType: "Dealership · Multi-brand",
    companyWebsite: "https://example.com",
    city: "Phoenix",
    state: "AZ",
    workplace: "On-site",
    type: "Full-time",
    salary: { min: 28, max: 42, unit: "HOUR" },
    level: "Mid level",
    levelKey: "mid",
    tags: ["Diagnostics", "Flat rate", "Sign-on bonus"],
    datePosted: "2026-11-26",
    validThrough: "2026-12-26",
    postedAgo: "2 hours ago",
    earlyApplicant: true,
    logoColor: "navy",
    summary:
      "Redline Motorsports is hiring a certified technician for our busy multi-brand service department. Work on everything from cruisers to dirt bikes in a clean, modern shop.",
    responsibilities: [
      "Diagnose and repair engines, electrical and fuel systems",
      "Perform scheduled maintenance, warranty and recall work",
      "Complete new-unit setup and pre-delivery inspections",
    ],
    requirements: [
      "MMI, UTI or equivalent certification, or 3+ years of shop experience",
      "Own basic hand tools",
      "Valid driver's license",
    ],
    benefits: ["Sign-on bonus", "Paid OEM training", "401(k) with match"],
  },
  {
    slug: "service-advisor-denver-co",
    title: "Service Advisor",
    category: "service-advisor",
    company: "Summit Cycle Works",
    companyType: "Dealership · Adventure & touring",
    companyWebsite: "https://example.com",
    city: "Denver",
    state: "CO",
    workplace: "On-site",
    type: "Full-time",
    salary: { min: 52000, max: 68000, unit: "YEAR" },
    level: "1–3 years",
    levelKey: "mid",
    tags: ["Customer-facing", "Dealer software", "Commission"],
    datePosted: "2026-11-26",
    validThrough: "2026-12-26",
    postedAgo: "3 hours ago",
    earlyApplicant: true,
    logoColor: "violet",
    summary:
      "Be the first person riders talk to when their bike needs work. You'll write up repair orders, explain recommendations and keep customers updated from drop-off to pickup.",
    responsibilities: [
      "Greet customers and write accurate repair orders",
      "Present recommended services and estimates",
      "Keep customers updated and coordinate with technicians",
    ],
    requirements: [
      "1+ year in a service, parts or retail role",
      "Comfortable with dealer software and a busy front counter",
      "Passion for motorcycles; adventure and touring knowledge is a plus",
    ],
    benefits: ["Commission on top of base pay", "Health insurance", "Employee pricing"],
  },
  {
    slug: "parts-accessories-specialist-columbus-oh",
    title: "Parts & Accessories Specialist",
    category: "parts-accessories",
    company: "Ironbridge Motorcycles",
    companyType: "Dealership · Cruisers",
    companyWebsite: "https://example.com",
    city: "Columbus",
    state: "OH",
    workplace: "On-site",
    type: "Full-time",
    salary: { min: 19, max: 26, unit: "HOUR" },
    level: "Entry level",
    levelKey: "entry",
    tags: ["Parts counter", "Inventory", "Apparel"],
    datePosted: "2026-11-26",
    validThrough: "2026-12-26",
    postedAgo: "5 hours ago",
    logoColor: "lime",
    summary:
      "Help riders find the right part, gear and accessories. Great first job in the industry, and we'll train you on our parts systems.",
    responsibilities: [
      "Look up and sell parts at the counter and over the phone",
      "Receive shipments and keep inventory accurate",
      "Merchandise apparel and accessories",
    ],
    requirements: ["Strong customer service skills", "Basic computer skills", "Motorcycle knowledge is a plus"],
    benefits: ["Paid training", "Employee discount", "Paid time off"],
  },
  {
    slug: "regional-sales-manager-aftermarket-remote",
    title: "Regional Sales Manager, Aftermarket",
    category: "dealership-sales",
    company: "Switchback Moto Supply",
    companyType: "Distributor · Growth stage",
    companyWebsite: "https://example.com",
    remoteRegion: "West Coast",
    workplace: "Remote",
    type: "Full-time",
    salary: { min: 95000, max: 120000, unit: "YEAR" },
    level: "5+ years",
    levelKey: "senior",
    tags: ["Outside sales", "Dealer accounts", "Travel 50%"],
    datePosted: "2026-11-25",
    validThrough: "2026-12-25",
    postedAgo: "1 day ago",
    logoColor: "lavender",
    summary:
      "Grow our aftermarket parts business with dealers across the West Coast. You'll own a territory, build relationships and hit quarterly targets.",
    responsibilities: [
      "Manage and grow 60+ dealer accounts",
      "Visit dealers and attend industry events (about 50% travel)",
      "Forecast sales and report on territory performance",
    ],
    requirements: [
      "5+ years of B2B or outside sales, ideally in powersports or automotive aftermarket",
      "Based on the West Coast",
      "Valid driver's license",
    ],
    benefits: ["Company car allowance", "Bonus plan", "Remote work"],
  },
  {
    slug: "product-designer-riding-gear-costa-mesa-ca",
    title: "Product Designer, Riding Gear",
    category: "engineering-design",
    company: "Tailwind Apparel Co.",
    companyType: "Apparel · Growth stage",
    companyWebsite: "https://example.com",
    city: "Costa Mesa",
    state: "CA",
    workplace: "Hybrid",
    type: "Full-time",
    salary: { min: 85000, max: 110000, unit: "YEAR" },
    level: "3–5 years",
    levelKey: "mid",
    tags: ["Protective gear", "CAD", "Materials"],
    datePosted: "2026-11-25",
    validThrough: "2026-12-25",
    postedAgo: "1 day ago",
    earlyApplicant: true,
    logoColor: "navy",
    summary:
      "Design jackets, pants and gloves that riders trust. Take products from sketch to sample, working with factories and test riders.",
    responsibilities: [
      "Create sketches, tech packs and CAD files",
      "Select materials and armor that meet safety standards",
      "Run fit sessions and rider testing",
    ],
    requirements: ["3+ years in apparel or soft-goods design", "Portfolio of shipped products", "Rider preferred"],
    benefits: ["Hybrid schedule", "Gear allowance", "Health insurance"],
  },
  {
    slug: "finance-insurance-manager-austin-tx",
    title: "Finance & Insurance Manager",
    category: "finance",
    company: "Apex Powersports",
    companyType: "Dealership · Multi-brand",
    companyWebsite: "https://example.com",
    city: "Austin",
    state: "TX",
    workplace: "On-site",
    type: "Full-time",
    salary: { min: 70000, max: 110000, unit: "YEAR" },
    level: "2–4 years",
    levelKey: "mid",
    tags: ["Compliance", "Lender relations", "Commission"],
    datePosted: "2026-11-24",
    validThrough: "2026-12-24",
    postedAgo: "2 days ago",
    logoColor: "violet",
    summary:
      "Help riders get on the bike of their dreams. You'll structure financing, present protection products and keep every deal compliant.",
    responsibilities: [
      "Secure financing through lender partners",
      "Present service contracts and protection products",
      "Keep deal paperwork accurate and compliant",
    ],
    requirements: ["2+ years of F&I experience", "Strong lender relationships", "Attention to detail"],
    benefits: ["Commission plan", "Health insurance", "Paid time off"],
  },
];

// ---------- helpers ----------

export function getJob(slug: string) {
  return sampleJobs.find((j) => j.slug === slug);
}

/** Names for the few non-US countries jobs can be in. */
export const COUNTRY_NAMES: Record<string, string> = { CA: "Canada", MX: "Mexico", FR: "France", GB: "United Kingdom", DE: "Germany", IT: "Italy", AU: "Australia" };

export function formatLocation(job: Job) {
  if (job.workplace === "Remote") return `Remote${job.remoteRegion ? ` · ${job.remoteRegion}` : ""}`;
  const abroad = job.country && job.country !== "US" ? COUNTRY_NAMES[job.country] ?? job.country : "";
  const place = [job.city, job.state, abroad].filter(Boolean).join(", ") || "Location not listed";
  return `${place} · ${job.workplace}`;
}

export function formatPay(job: Job) {
  if (job.type === "Volunteer" && !job.salary) return "Volunteer (unpaid)";
  if (!job.salary) return "Pay not listed";
  const { min, max, unit } = job.salary;
  const range = (a: string, b: string) => (min === max ? a : `${a} – ${b}`);
  // $18.50, not $18.5 (whole dollars stay as $18)
  const hr = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
  if (unit === "HOUR") return `${range(hr(min), hr(max))}/hr`;
  const k = (n: number) => `$${Math.round(n / 1000)}K`;
  return `${range(k(min), k(max))}/yr`;
}

/** Featured jobs first, then newest. */
export function sortJobs(jobs: Job[]) {
  return [...jobs].sort(
    (a, b) => Number(!!b.featured) - Number(!!a.featured) || b.datePosted.localeCompare(a.datePosted),
  );
}

export type JobFilters = { q?: string; location?: string; category?: string; level?: string; type?: string };

export function filterJobs(allJobs: Job[], filters: JobFilters) {
  const q = filters.q?.trim().toLowerCase();
  const loc = filters.location?.trim().toLowerCase();
  return sortJobs(
    allJobs.filter((j) => {
      if (q) {
        const hay = [j.title, j.company, j.companyType, categoryNames[j.category], getJobCategory(j.jobCategory)?.name ?? "", ...j.tags].join(" ").toLowerCase();
        if (!q.split(/\s+/).every((word) => hay.includes(word))) return false;
      }
      if (loc && !formatLocation(j).toLowerCase().includes(loc)) return false;
      if (filters.category) {
        // "all-<group>" = everything in a group; otherwise a detailed category
        if (filters.category.startsWith("all-")) {
          if (j.category !== filters.category.slice(4)) return false;
        } else if (j.jobCategory !== filters.category) return false;
      }
      if (filters.level && j.levelKey !== filters.level) return false;
      if (filters.type && j.type.toLowerCase() !== filters.type.toLowerCase()) return false;
      return true;
    }),
  );
}
