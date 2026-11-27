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

/** Headline and intro for each role page. Plain, factual, no invented numbers. */
export const ROLE_PAGES: Record<Category, { headline: string; intro: string }> = {
  technician: {
    headline: "Motorcycle & powersports technician jobs",
    intro: "Technicians diagnose, service and repair motorcycles, ATVs, side-by-sides, snowmobiles and personal watercraft. Find mechanic, setup, PDI and master technician jobs at dealerships and brands.",
  },
  "service-advisor": {
    headline: "Service advisor & service writer jobs",
    intro: "Service advisors are the link between riders and the shop: writing repair orders, explaining recommendations and keeping customers updated. Find service advisor and service writer jobs at powersports dealerships.",
  },
  "parts-accessories": {
    headline: "Parts & accessories jobs",
    intro: "Parts and accessories pros help riders find the right parts, gear and add-ons, and keep inventory running. Find parts counter, P&A, merchandising and warehouse jobs.",
  },
  "dealership-sales": {
    headline: "Powersports & motorcycle sales jobs",
    intro: "Sales roles cover the showroom floor, outside sales to dealers and brand territory management. Find motorcycle sales, powersports sales and sales manager jobs.",
  },
  finance: {
    headline: "Finance & F&I jobs",
    intro: "Finance and F&I managers structure financing, present protection products and keep deals compliant, while accounting roles keep the business running. Find F&I and finance jobs across the industry.",
  },
  "dealer-management": {
    headline: "Dealership management & leadership jobs",
    intro: "Managers lead service, parts, sales and whole dealerships. Find service manager, general manager and operations leadership jobs at dealerships and powersports companies.",
  },
  "engineering-design": {
    headline: "Engineering, design & product jobs",
    intro: "Engineers and designers create the bikes, parts and riding gear the industry runs on. Find product design, engineering, testing and product management jobs at powersports brands.",
  },
  "marketing-brand": {
    headline: "Marketing, content & brand jobs",
    intro: "Marketing teams tell the stories of the brands riders love. Find marketing, social media, video, photography and graphic design jobs at powersports companies.",
  },
};

export const ROLE_SLUGS = Object.keys(categoryNames) as Category[];
