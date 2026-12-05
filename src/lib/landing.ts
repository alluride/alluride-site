// Data for the "jobs by location" and "jobs by role" pages (good for Google: people search
// "motorcycle technician jobs" and "powersports jobs in Texas").

import { categoryNames, type Category, type Job } from "./sample-jobs";

export const US_STATES: [code: string, name: string][] = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"], ["CA", "California"],
  ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"], ["DC", "Washington, D.C."], ["FL", "Florida"],
  ["GA", "Georgia"], ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"],
  ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"], ["MD", "Maryland"],
  ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"], ["MS", "Mississippi"], ["MO", "Missouri"],
  ["MT", "Montana"], ["NE", "Nebraska"], ["NV", "Nevada"], ["NH", "New Hampshire"], ["NJ", "New Jersey"],
  ["NM", "New Mexico"], ["NY", "New York"], ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"],
  ["OK", "Oklahoma"], ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"], ["SC", "South Carolina"],
  ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"], ["VT", "Vermont"],
  ["VA", "Virginia"], ["WA", "Washington"], ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"],
];

const toSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export type Place = { slug: string; name: string; code: string | null };

export const PLACES: Place[] = [
  { slug: "remote", name: "Remote", code: null },
  ...US_STATES.map(([code, name]) => ({ slug: toSlug(name), name, code })),
];

export const getPlace = (slug: string) => PLACES.find((p) => p.slug === slug);

export function jobsInPlace(jobs: Job[], place: Place) {
  return place.code === null ? jobs.filter((j) => j.workplace === "Remote") : jobs.filter((j) => j.state === place.code);
}

/** Live counts for an intro line: jobs, companies hiring (confidential ones not named or counted twice) and cities. */
export function hiringCounts(jobs: Job[]) {
  return {
    jobs: jobs.length,
    companies: new Set(jobs.map((j) => (j.confidential ? `confidential-${j.slug}` : j.company))).size,
    cities: new Set(jobs.map((j) => j.city).filter(Boolean)).size,
  };
}

/** Companies with jobs in this list, most jobs first, linking to their company pages (confidential jobs left out). */
export function shopsHiring(jobs: Job[], companies: { id: string; slug: string; name: string }[]) {
  const byId = new Map(companies.map((c) => [c.id, c]));
  const counts = new Map<string, { href: string; label: string; count: number }>();
  for (const j of jobs) {
    const c = !j.confidential && j.sourceId ? byId.get(j.sourceId) : undefined;
    if (!c) continue;
    const e = counts.get(c.id) ?? { href: `/companies/${c.slug}`, label: c.name, count: 0 };
    e.count++;
    counts.set(c.id, e);
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Headline and intro for each group page. Plain, factual, no invented numbers. */
export const ROLE_PAGES: Record<Category, { headline: string; intro: string }> = {
  technician: {
    headline: "Motorcycle & powersports technician jobs",
    intro: "Technicians diagnose, service and repair motorcycles, ATVs, side-by-sides, snowmobiles and personal watercraft. Find mechanic, setup, PDI and master technician jobs at dealerships and brands.",
  },
  "service-advisor": {
    headline: "Service advisor & customer service jobs",
    intro: "Service advisors and customer service teams are the link between riders and the business: writing repair orders, answering questions and keeping customers updated. Find service writer and customer service jobs.",
  },
  "parts-accessories": {
    headline: "Parts, accessories & retail jobs",
    intro: "Parts, accessories and retail pros help riders find the right parts, gear and add-ons. Find parts counter, accessories sales, merchandising and retail store jobs.",
  },
  "dealership-sales": {
    headline: "Powersports & motorcycle sales jobs",
    intro: "Sales roles cover the showroom floor, inside sales and outside sales to dealers and territories. Find motorcycle sales, powersports sales and account manager jobs.",
  },
  "dealer-management": {
    headline: "Dealership & powersports management jobs",
    intro: "Managers lead service, parts, sales and whole dealerships. Find general manager, service manager, parts manager, sales manager and other leadership jobs.",
  },
  finance: {
    headline: "Finance, F&I, HR & office jobs",
    intro: "Finance and F&I managers structure deals and keep them compliant, while accounting, HR, IT, legal and office teams keep the business running. Find business and office jobs across the industry.",
  },
  "engineering-design": {
    headline: "Product, design & engineering jobs",
    intro: "Engineers and designers create the bikes, parts and riding gear the industry runs on. Find engineering, product design, apparel development, quality control and product management jobs.",
  },
  "marketing-brand": {
    headline: "Marketing, media & brand jobs",
    intro: "Marketing teams tell the stories of the brands riders love. Find marketing, social media, PR, eCommerce, graphic design, publishing and athlete management jobs.",
  },
  operations: {
    headline: "Operations, warehouse & logistics jobs",
    intro: "Operations teams build, store and move the parts and machines riders depend on. Find warehouse, inventory, purchasing, supply chain, delivery, lot porter and manufacturing jobs.",
  },
  "tours-guides": {
    headline: "Motorcycle, ADV & snowmobile guide jobs",
    intro: "Guides lead riders on adventure motorcycle trips, road tours, snowmobile tours and off-road rides, while tour and rental crews keep bookings, fleets and shuttles running. Find guide, tour and rental jobs at outfitters, rental shops and dealerships.",
  },
};

export const ROLE_SLUGS = Object.keys(categoryNames) as Category[];
