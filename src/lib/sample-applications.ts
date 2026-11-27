// SAMPLE DATA for the employer dashboard preview (fictional people).
// Once Supabase is connected, applications and view counts come from the database.

import { sampleJobs } from "./sample-jobs";

export const STATUSES = ["New", "Reviewing", "Interview", "Hired", "Not a fit"] as const;
export type Status = (typeof STATUSES)[number];

export const statusStyles: Record<Status, string> = {
  New: "bg-lime text-navy",
  Reviewing: "bg-lavender text-navy",
  Interview: "bg-violet text-navy",
  Hired: "bg-navy text-lime",
  "Not a fit": "bg-navy/10 text-muted",
};

export type Application = {
  id: string;
  jobSlug: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  note: string;
  resumeFile: string;
  appliedOn: string; // ISO date
  status: Status;
};

/** Fixed "today" for the preview so numbers stay stable. */
export const PREVIEW_TODAY = "2026-11-26";

export const jobViews: Record<string, number> = {
  "service-manager-denver-co": 412,
  "certified-motorcycle-technician-phoenix-az": 268,
  "service-advisor-denver-co": 197,
  "parts-accessories-specialist-columbus-oh": 143,
  "regional-sales-manager-aftermarket-remote": 321,
  "product-designer-riding-gear-costa-mesa-ca": 175,
  "finance-insurance-manager-austin-tx": 129,
};

const people: [string, string, string][] = [
  ["Marcus Delgado", "Phoenix, AZ", "8 years wrenching on Harley and Indian. MMI grad, H-D certified. Can start in two weeks."],
  ["Tasha Whitfield", "Mesa, AZ", "Dealer tech for 4 years, mostly Japanese sport and dirt. Love diagnostics work."],
  ["Kevin Osei", "Tempe, AZ", "Recent UTI grad looking for my first flat-rate job. Ride a KTM 390."],
  ["Brianna Cole", "Denver, CO", "Ran the service desk at a BMW Motorrad dealer for 3 years. Lightspeed expert."],
  ["Diego Ramirez", "Aurora, CO", "Former tech moving to the front counter. Know adventure bikes inside out."],
  ["Hannah Price", "Boulder, CO", "Customer service lead at an outdoor retailer, lifelong dirt bike rider."],
  ["Sam Okafor", "Columbus, OH", "Parts counter at an auto parts store for 2 years. Want to work with bikes."],
  ["Lily Tran", "Dublin, OH", "Rider and racer, worked apparel sales at a moto gear shop."],
  ["Chris Novak", "Portland, OR", "10 years aftermarket sales covering the Pacific Northwest dealer network."],
  ["Ana Silva", "Irvine, CA", "Soft-goods designer, 5 years at an outdoor apparel brand. Commute on a Triumph."],
  ["Jordan Blake", "Austin, TX", "F&I manager at a multi-line auto store, wants to move into powersports."],
  ["Ray Mitchell", "Denver, CO", "Service manager at a Polaris dealer for 6 years, team of 10 techs."],
  ["Erin Walsh", "Littleton, CO", "Assistant service manager, Yamaha and Kawasaki warranty experience."],
];

const plan: [string, number, Status][] = [
  ["certified-motorcycle-technician-phoenix-az", 0, "Interview"],
  ["certified-motorcycle-technician-phoenix-az", 1, "Reviewing"],
  ["certified-motorcycle-technician-phoenix-az", 2, "New"],
  ["service-advisor-denver-co", 3, "New"],
  ["service-advisor-denver-co", 4, "Reviewing"],
  ["service-advisor-denver-co", 5, "Not a fit"],
  ["parts-accessories-specialist-columbus-oh", 6, "New"],
  ["parts-accessories-specialist-columbus-oh", 7, "New"],
  ["regional-sales-manager-aftermarket-remote", 8, "Interview"],
  ["product-designer-riding-gear-costa-mesa-ca", 9, "Reviewing"],
  ["finance-insurance-manager-austin-tx", 10, "New"],
  ["service-manager-denver-co", 11, "New"],
  ["service-manager-denver-co", 12, "Reviewing"],
];

const dates = ["2026-11-26", "2026-11-25", "2026-11-25", "2026-11-24"];

export const sampleApplications: Application[] = plan.map(([jobSlug, p, status], i) => {
  const [name, location, note] = people[p];
  const first = name.split(" ")[0].toLowerCase();
  return {
    id: `app-${String(i + 1).padStart(3, "0")}`,
    jobSlug,
    name,
    email: `${first}@example.com`,
    phone: `(555) 01${String(i).padStart(2, "0")}-${String(4000 + i * 37).slice(0, 4)}`,
    location,
    note,
    resumeFile: `${name.replace(/\s+/g, "_")}_Resume.pdf`,
    appliedOn: dates[i % dates.length],
    status,
  };
});

export function applicationsFor(jobSlug: string) {
  return sampleApplications.filter((a) => a.jobSlug === jobSlug);
}

export function getApplication(id: string) {
  return sampleApplications.find((a) => a.id === id);
}

export function daysLeft(validThrough: string) {
  const ms = new Date(`${validThrough}T00:00:00Z`).getTime() - new Date(`${PREVIEW_TODAY}T00:00:00Z`).getTime();
  return Math.max(0, Math.round(ms / 86_400_000));
}

export function employerJobs() {
  return sampleJobs.map((job) => {
    const apps = applicationsFor(job.slug);
    return {
      job,
      views: jobViews[job.slug] ?? 0,
      applications: apps.length,
      newCount: apps.filter((a) => a.status === "New").length,
      daysLeft: daysLeft(job.validThrough),
    };
  });
}

export function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
