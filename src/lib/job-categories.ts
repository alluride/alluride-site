// Alluride's job categories (Eric's list of motorcycle-industry roles), each placed in one of
// 10 broader groups. Groups power the home page tiles and "jobs by role" group pages; the detailed
// category is what a job is tagged with and what people filter by.

export const GROUPS = {
  technician: "Mechanics & Technicians",
  "service-advisor": "Service & Customer Service",
  "parts-accessories": "Parts, Accessories & Retail",
  "dealership-sales": "Sales",
  "dealer-management": "Management",
  finance: "Finance, HR & Office",
  "engineering-design": "Product, Design & Engineering",
  "marketing-brand": "Marketing & Media",
  operations: "Operations, Warehouse & Logistics",
  "tours-guides": "Tours, Guides & Rentals",
} as const;
export type Group = keyof typeof GROUPS;

const RAW: [name: string, group: Group][] = [
  ["(Dealer) Accessories Sales", "parts-accessories"],
  ["(Dealer) Finance, F&I", "finance"],
  ["(Dealer) General Manager", "dealer-management"],
  ["(Dealer) Lot Porter", "operations"],
  ["(Dealer) Manager", "dealer-management"],
  ["(Dealer) Parts Manager", "dealer-management"],
  ["(Dealer) Parts Sales", "parts-accessories"],
  ["(Dealer) Sales", "dealership-sales"],
  ["(Dealer) Sales Manager", "dealer-management"],
  ["(Dealer) Service Advisor/Writer", "service-advisor"],
  ["(Dealer) Service Manager", "dealer-management"],
  ["Accounting", "finance"],
  ["Adventure (ADV) Motorcycle Guide", "tours-guides"],
  ["Apparel Development", "engineering-design"],
  ["Athlete Management", "marketing-brand"],
  ["Brand Manager", "marketing-brand"],
  ["Customer Service", "service-advisor"],
  ["Delivery", "operations"],
  ["eCommerce", "marketing-brand"],
  ["Editorial/Publishing/Printing", "marketing-brand"],
  ["Engineering", "engineering-design"],
  ["Finance", "finance"],
  ["Graphic Design/Web Design", "marketing-brand"],
  ["HR, Human Resources", "finance"],
  ["Inside Sales", "dealership-sales"],
  ["Inventory Control/Inventory Management", "operations"],
  ["IT", "finance"],
  ["Legal", "finance"],
  ["Manager", "dealer-management"],
  ["Manufacturing/Production", "operations"],
  ["Marketing", "marketing-brand"],
  ["Mechanic/Technician", "technician"],
  ["Motorcycle Tour Guide", "tours-guides"],
  ["Merchandising/Motorclothes Manager", "parts-accessories"],
  ["Off-Road / ATV / UTV Guide", "tours-guides"],
  ["Office Manager/Admin", "finance"],
  ["Operations", "operations"],
  ["Other", "operations"],
  ["Outside Sales", "dealership-sales"],
  ["PR, Public Relations/Advertising", "marketing-brand"],
  ["Product Design", "engineering-design"],
  ["Product Development", "engineering-design"],
  ["Product Manager", "engineering-design"],
  ["Purchasing", "operations"],
  ["Quality Control", "engineering-design"],
  ["Retail", "parts-accessories"],
  ["Snowmobile Guide", "tours-guides"],
  ["Social Media Marketing", "marketing-brand"],
  ["Supply Chain", "operations"],
  ["Tour & Rental Operations", "tours-guides"],
  ["Warehouse", "operations"],
  ["Watercraft (PWC) Guide", "tours-guides"],
];

export const slugifyCategory = (name: string) =>
  name.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export type JobCategory = { slug: string; name: string; group: Group };
export const JOB_CATEGORIES: JobCategory[] = RAW.map(([name, group]) => ({ slug: slugifyCategory(name), name, group }));

const BY_SLUG = new Map(JOB_CATEGORIES.map((c) => [c.slug, c]));
export const getJobCategory = (slug: string | null | undefined) => (slug ? BY_SLUG.get(slug) : undefined);
export const isGroup = (s: string): s is Group => s in GROUPS;

/** Categories listed under their group, for dropdowns. */
export const CATEGORIES_BY_GROUP = (Object.keys(GROUPS) as Group[]).map((g) => ({
  group: g,
  label: GROUPS[g],
  categories: JOB_CATEGORIES.filter((c) => c.group === g),
}));
