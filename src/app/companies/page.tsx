import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CompanyCard } from "@/components/CompanyCard";
import { SearchIcon } from "@/components/Icons";
import { COMPANY_CATEGORIES, getCompanies, type CompanyCategory } from "@/lib/companies";

export const metadata: Metadata = {
  title: "Powersports & Motorcycle Companies Hiring",
  description:
    "Browse motorcycle and powersports companies hiring now: dealerships, OEM brands, parts and accessories makers, riding gear brands, distributors and race tracks. See their open jobs.",
  alternates: { canonical: "/companies" },
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

function filterHref(show: string, type: string, q: string) {
  const p = new URLSearchParams();
  if (show !== "hiring") p.set("show", show);
  if (type) p.set("type", type);
  if (q) p.set("q", q);
  const s = p.toString();
  return s ? `/companies?${s}` : "/companies";
}

const pill = (active: boolean) =>
  `rounded-full border-2 border-navy px-4 py-1.5 text-sm font-bold ${active ? "bg-navy text-white" : "bg-white hover:bg-lavender"}`;

async function Directory({ searchParams }: { searchParams: PageProps<"/companies">["searchParams"] }) {
  const sp = await searchParams;
  const all = await getCompanies();
  // Until companies have published jobs, "Hiring now" would be empty, so show everyone
  const anyHiring = all.some((c) => c.openRoles > 0);
  const show = one(sp.show) === "all" || !anyHiring ? "all" : "hiring";
  const type = one(sp.type) in COMPANY_CATEGORIES ? (one(sp.type) as CompanyCategory) : "";
  const q = one(sp.q).trim();

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = all.filter(
    (c) =>
      (show === "all" || c.openRoles > 0) &&
      (!type || c.category === type) &&
      words.every((w) => [c.name, c.companyType, c.location, c.description].join(" ").toLowerCase().includes(w)),
  );
  const typesInUse = (Object.keys(COMPANY_CATEGORIES) as CompanyCategory[]).filter((k) => all.some((c) => c.category === k));

  return (
    <>
      <form action="/companies" method="get" role="search" aria-label="Search companies" className="flex max-w-xl gap-2 rounded-full bg-white p-1.5 shadow-sm ring-1 ring-navy/5">
        {show === "all" && <input type="hidden" name="show" value="all" />}
        {type && <input type="hidden" name="type" value={type} />}
        <label className="flex flex-1 items-center gap-2 px-3">
          <SearchIcon className="h-4 w-4 shrink-0 text-violet-ink" />
          <span className="sr-only">Company name or location</span>
          <input name="q" type="search" defaultValue={q} placeholder="Company name or location" className="w-full bg-transparent py-2 outline-none placeholder:text-muted" />
        </label>
        <button type="submit" className="rounded-full bg-navy px-5 py-2 font-bold text-lime hover:bg-navy/90">Search</button>
      </form>

      <nav aria-label="Show companies" className="mt-5 flex flex-wrap gap-2">
        <Link href={filterHref("hiring", type, q)} aria-current={show === "hiring" ? "page" : undefined} className={pill(show === "hiring")}>Hiring now</Link>
        <Link href={filterHref("all", type, q)} aria-current={show === "all" ? "page" : undefined} className={pill(show === "all")}>All companies</Link>
      </nav>
      <nav aria-label="Company type" className="mt-3 flex flex-wrap gap-2">
        <Link href={filterHref(show, "", q)} aria-current={!type ? "page" : undefined} className={pill(!type)}>All types</Link>
        {typesInUse.map((k) => (
          <Link key={k} href={filterHref(show, k, q)} aria-current={type === k ? "page" : undefined} className={pill(type === k)}>
            {COMPANY_CATEGORIES[k].label}
          </Link>
        ))}
      </nav>

      <p className="mt-8 font-semibold" aria-live="polite">
        {shown.length} {shown.length === 1 ? "company" : "companies"}
      </p>
      {shown.length > 0 ? (
        <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((c) => <li key={c.id}><CompanyCard company={c} /></li>)}
        </ul>
      ) : (
        <div className="mt-4 rounded-3xl bg-white p-10 text-center">
          <p className="font-heading text-xl font-bold">No companies match</p>
          <p className="mt-2 text-muted">
            Try another type, or <Link href="/companies?show=all" className="font-semibold underline">see all companies</Link>.
          </p>
        </div>
      )}
    </>
  );
}

export default function CompaniesPage({ searchParams }: PageProps<"/companies">) {
  return (
    <div className="bg-lavender">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">Companies</p>
        <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">
          Powersports companies hiring now
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">
          Dealerships, motorcycle and powersports brands, parts makers, riding gear companies, distributors and race
          tracks. See who&apos;s hiring and browse their open jobs.
        </p>
        <div className="mt-8">
          <Suspense fallback={<p className="min-h-[150vh] py-10 text-center font-semibold">Loading companies…</p>}>
            <Directory searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
