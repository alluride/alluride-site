// Pay ranges built only from real, live Alluride listings that state their pay.
// Used by /pay-guide and the /jobs FAQ. Nothing here is estimated or invented: a role only
// appears once at least MIN_LISTINGS live jobs list pay in the same unit (hourly or yearly).

import { GROUPS, getJobCategory, type Group } from "./job-categories";
import type { Job } from "./sample-jobs";

export const MIN_LISTINGS = 3;

export type PayRow = {
  key: string;
  label: string;
  href: string;
  unit: "HOUR" | "YEAR";
  listings: number;
  low: number; // lowest posted minimum
  high: number; // highest posted maximum
  typical: number; // median of each listing's midpoint
};

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

function rows(jobs: Job[], keyOf: (j: Job) => { key: string; label: string; href: string } | undefined): PayRow[] {
  const buckets = new Map<string, { meta: { key: string; label: string; href: string }; unit: PayRow["unit"]; pays: Job["salary"][] }>();
  for (const j of jobs) {
    if (!j.salary || j.type === "Volunteer") continue;
    const meta = keyOf(j);
    if (!meta) continue;
    const id = `${meta.key}|${j.salary.unit}`;
    const b = buckets.get(id) ?? { meta, unit: j.salary.unit, pays: [] };
    b.pays.push(j.salary);
    buckets.set(id, b);
  }
  return [...buckets.values()]
    .filter((b) => b.pays.length >= MIN_LISTINGS)
    .map(({ meta, unit, pays }) => ({
      ...meta,
      unit,
      listings: pays.length,
      low: Math.min(...pays.map((p) => p!.min)),
      high: Math.max(...pays.map((p) => p!.max)),
      typical: median(pays.map((p) => (p!.min + p!.max) / 2)),
    }))
    .sort((a, b) => b.listings - a.listings);
}

/** Pay by detailed role, e.g. "Mechanic/Technician". */
export const payByRole = (jobs: Job[]) =>
  rows(jobs, (j) => {
    const c = getJobCategory(j.jobCategory);
    return c ? { key: c.slug, label: c.name, href: `/jobs/category/${c.slug}` } : undefined;
  });

/** Pay by job group, e.g. "Mechanics & Technicians". */
export const payByGroup = (jobs: Job[]) =>
  rows(jobs, (j) => ({ key: j.category, label: GROUPS[j.category as Group], href: `/jobs/role/${j.category}` }));

export function formatAmount(n: number, unit: PayRow["unit"]) {
  if (unit === "HOUR") return `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
  return `$${Math.round(n / 1000)}K`;
}

export const unitLabel = (u: PayRow["unit"]) => (u === "HOUR" ? "/hr" : "/yr");

export function payCoverage(jobs: Job[]) {
  const withPay = jobs.filter((j) => j.salary && j.type !== "Volunteer").length;
  return { total: jobs.length, withPay };
}
