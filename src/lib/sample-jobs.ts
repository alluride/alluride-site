// SAMPLE DATA for the design preview only (fictional companies from the mockups).
// In Phase 1 these come from the database instead.

export type Job = {
  slug: string;
  title: string;
  company: string;
  companyType: string;
  location: string;
  workplace: "On-site" | "Hybrid" | "Remote";
  type: "Full-time" | "Part-time" | "Seasonal";
  pay: string;
  level: string;
  tags: string[];
  postedAgo: string;
  featured?: boolean;
  earlyApplicant?: boolean;
  logoColor: "navy" | "violet" | "lime" | "lavender";
};

export const sampleJobs: Job[] = [
  {
    slug: "certified-motorcycle-technician-phoenix-az",
    title: "Certified Motorcycle Technician",
    company: "Redline Motorsports",
    companyType: "Dealership · Multi-brand",
    location: "Phoenix, AZ",
    workplace: "On-site",
    type: "Full-time",
    pay: "$28 – $42/hr",
    level: "Mid level",
    tags: ["Diagnostics", "Flat rate", "Sign-on bonus"],
    postedAgo: "2 hours ago",
    earlyApplicant: true,
    logoColor: "navy",
  },
  {
    slug: "service-advisor-denver-co",
    title: "Service Advisor",
    company: "Summit Cycle Works",
    companyType: "Dealership · Adventure & touring",
    location: "Denver, CO",
    workplace: "On-site",
    type: "Full-time",
    pay: "$52K – $68K/yr",
    level: "1–3 years",
    tags: ["Customer-facing", "Dealer software", "Commission"],
    postedAgo: "3 hours ago",
    earlyApplicant: true,
    logoColor: "violet",
  },
  {
    slug: "parts-accessories-specialist-columbus-oh",
    title: "Parts & Accessories Specialist",
    company: "Ironbridge Motorcycles",
    companyType: "Dealership · Cruisers",
    location: "Columbus, OH",
    workplace: "On-site",
    type: "Full-time",
    pay: "$19 – $26/hr",
    level: "Entry level",
    tags: ["Parts counter", "Inventory", "Apparel"],
    postedAgo: "5 hours ago",
    logoColor: "lime",
  },
  {
    slug: "regional-sales-manager-aftermarket-remote",
    title: "Regional Sales Manager, Aftermarket",
    company: "Switchback Moto Supply",
    companyType: "Distributor · Growth stage",
    location: "West Coast",
    workplace: "Remote",
    type: "Full-time",
    pay: "$95K – $120K/yr",
    level: "5+ years",
    tags: ["Outside sales", "Dealer accounts", "Travel 50%"],
    postedAgo: "1 day ago",
    logoColor: "lavender",
  },
  {
    slug: "product-designer-riding-gear-costa-mesa-ca",
    title: "Product Designer, Riding Gear",
    company: "Tailwind Apparel Co.",
    companyType: "Apparel · Growth stage",
    location: "Costa Mesa, CA",
    workplace: "Hybrid",
    type: "Full-time",
    pay: "$85K – $110K/yr",
    level: "3–5 years",
    tags: ["Protective gear", "CAD", "Materials"],
    postedAgo: "1 day ago",
    earlyApplicant: true,
    logoColor: "navy",
  },
  {
    slug: "finance-insurance-manager-austin-tx",
    title: "Finance & Insurance Manager",
    company: "Apex Powersports",
    companyType: "Dealership · Multi-brand",
    location: "Austin, TX",
    workplace: "On-site",
    type: "Full-time",
    pay: "$70K – $110K/yr",
    level: "2–4 years",
    tags: ["Compliance", "Lender relations", "Commission"],
    postedAgo: "2 days ago",
    logoColor: "violet",
  },
];
