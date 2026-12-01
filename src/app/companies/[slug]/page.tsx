import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CompanyLogo } from "@/components/CompanyLogo";
import { NonprofitBadge } from "@/components/NonprofitBadge";
import { JobCard } from "@/components/JobCard";
import { toJsonLdScript } from "@/lib/job-schema";
import { FollowButton } from "@/components/FollowButton";
import { Suspense } from "react";
import { COMPANY_CATEGORIES, COMPANY_SIZES, companySlug, getCompanies, getCompany } from "@/lib/companies";
import { getGeneralApplications, getLiveJobs } from "@/lib/jobs";
import { formatPay, sortJobs, type Job } from "@/lib/sample-jobs";
import { SITE_URL } from "@/lib/site";

// Company pages are pre-built and refreshed every few minutes.
export const instant = false;

/** Pay range across this company's live listings that show a salary (most common unit only). */
function payOnAlluride(jobs: Job[]) {
  const paid = jobs.filter((j) => j.salary);
  if (paid.length === 0) return null;
  const hourly = paid.filter((j) => j.salary!.unit === "HOUR");
  const pool = hourly.length * 2 >= paid.length ? hourly : paid.filter((j) => j.salary!.unit === "YEAR");
  const min = Math.min(...pool.map((j) => j.salary!.min));
  const max = Math.max(...pool.map((j) => j.salary!.max));
  return { text: formatPay({ ...pool[0], salary: { min, max, unit: pool[0].salary!.unit } }), count: pool.length };
}

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "");

export async function generateStaticParams() {
  return (await getCompanies()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/companies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCompany(slug);
  if (!c) return {};
  const kind = COMPANY_CATEGORIES[c.category].single.toLowerCase();
  const title = c.openRoles > 0 ? `${c.name} Jobs (${c.openRoles} open)` : `${c.name} Jobs`;
  return {
    title,
    description: `See open jobs at ${c.name}${c.location ? ` in ${c.location}` : ""}, a ${kind} in the motorcycle and powersports industry. Apply on Alluride.`.slice(0, 160),
    alternates: { canonical: `/companies/${c.slug}` },
    // A company with no open jobs is a thin page: keep it out of Google until it's hiring
    robots: c.openRoles > 0 ? undefined : { index: false, follow: true },
  };
}

export default async function CompanyPage({ params }: PageProps<"/companies/[slug]">) {
  const { slug } = await params;
  const company = await getCompany(slug);
  if (!company) notFound();

  const jobs = sortJobs((await getLiveJobs()).filter((j) => companySlug(j.company) === company.slug));
  const kind = COMPANY_CATEGORIES[company.category];

  const general = (await getGeneralApplications()).find((g) => g.sourceId === company.id);
  const pay = payOnAlluride(jobs);
  const facts = [
    company.whatTheyDo && { label: "What they do", value: company.whatTheyDo },
    company.knownFor && { label: company.category === "dealership" ? "Brands they carry" : "Known for", value: company.knownFor },
    pay && { label: "Pay on Alluride", value: pay.text, note: `From ${pay.count} live ${pay.count === 1 ? "listing" : "listings"}` },
  ].filter(Boolean) as { label: string; value: string; note?: string }[];
  const subline = [
    company.size && COMPANY_SIZES[company.size],
    company.location && `HQ ${company.location}`,
    company.founded && `Since ${company.founded}`,
  ].filter(Boolean);
  const buttons = [
    company.careersUrl && { label: "Careers page", href: company.careersUrl },
    company.website && { label: "Website", href: company.website },
    ...company.links,
  ].filter(Boolean) as { label: string; href: string }[];

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    url: company.website ?? `${SITE_URL}/companies/${company.slug}`,
    ...(company.logoUrl ? { logo: company.logoUrl } : {}),
    ...(company.description ? { description: company.description } : {}),
    ...(company.founded ? { foundingDate: String(company.founded) } : {}),
    ...(company.location ? { address: { "@type": "PostalAddress", addressLocality: company.location } } : {}),
    ...(company.verifiedNonprofit ? { nonprofitStatus: `Nonprofit${company.verifiedNonprofit.replace(/[()]/g, "")}` } : {}),
    ...(company.links.length ? { sameAs: company.links.map((l) => l.href) } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={toJsonLdScript(orgJsonLd)} />
      <div className="bg-lavender">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link href="/" className="hover:underline">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/companies" className="hover:underline">Companies</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-navy">{company.name}</li>
            </ol>
          </nav>

          <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <CompanyLogo logoUrl={company.logoUrl} color={company.logoColor} size="lg" />
              <div className="min-w-0">
                <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {company.name} <span className="font-bold text-muted">jobs</span>
                </h1>
                {company.category === "nonprofit" && (
                  <p className="mt-2"><NonprofitBadge verified={company.verifiedNonprofit} size="md" /></p>
                )}
                {company.category === "nonprofit" ? (
                  subline.length > 0 && <p className="mt-1 text-lg text-muted">{subline.join(" · ")}</p>
                ) : (
                  <p className="mt-1 text-lg text-muted">
                    <Link href={`/companies?type=${company.category}`} className="hover:underline">{kind.single}</Link>
                    {subline.map((t) => <span key={t as string}> · {t}</span>)}
                  </p>
                )}
              </div>
            </div>

            {facts.length > 0 && (
              <dl className={`mt-6 grid gap-3 ${facts.length === 3 ? "md:grid-cols-3" : facts.length === 2 ? "md:grid-cols-2" : ""}`}>
                {facts.map((f) => (
                  <div key={f.label} className="rounded-2xl bg-sand px-4 py-3">
                    <dt className="text-xs font-bold uppercase tracking-[0.08em] text-muted">{f.label}</dt>
                    <dd className="mt-1 font-medium">{f.value}</dd>
                    {f.note && <dd className="mt-0.5 text-xs text-muted">{f.note}</dd>}
                  </div>
                ))}
              </dl>
            )}

            {company.description && <p className="mt-6 max-w-4xl text-lg leading-relaxed">{company.description}</p>}

            <div className="mt-6 flex flex-wrap gap-2.5">
              {jobs.length > 0 ? (
                <a href="#open-roles" className="rounded-full bg-lime px-5 py-2.5 font-bold text-navy hover:brightness-95">
                  See {jobs.length} open {jobs.length === 1 ? "role" : "roles"}
                </a>
              ) : general ? (
                <Link href={`/companies/${company.slug}/apply`} className="rounded-full bg-lime px-5 py-2.5 font-bold text-navy hover:brightness-95">
                  Send your resume
                </Link>
              ) : (
                <Link href="/#newsletter" className="rounded-full bg-lime px-5 py-2.5 font-bold text-navy hover:brightness-95">Get job alerts</Link>
              )}
              <Suspense fallback={<span className="inline-block rounded-full border-2 border-navy/15 px-5 py-2.5 font-bold text-muted" aria-hidden="true">+ Follow</span>}>
                <FollowButton companyId={company.id} companySlug={company.slug} companyName={company.name} />
              </Suspense>
              {buttons.map((b) => (
                <a key={b.label} href={b.href} target="_blank" rel="noopener nofollow"
                  className="rounded-full border-2 border-navy/15 px-5 py-2 font-semibold hover:border-navy"
                  title={host(b.href)}>
                  {b.label} <span aria-hidden="true">↗</span>
                  <span className="sr-only"> for {company.name} (opens in a new tab)</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <section id="open-roles-section" aria-labelledby="open-roles" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 id="open-roles" className="scroll-mt-24 font-heading text-3xl font-extrabold tracking-tight">
          {jobs.length > 0 ? `${jobs.length} open ${jobs.length === 1 ? "role" : "roles"}` : "No open roles right now"}
        </h2>
        {jobs.length > 0 ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {jobs.map((j) => <JobCard key={j.slug} job={j} />)}
          </div>
        ) : general ? null : (
          <div className="mt-6 rounded-3xl bg-white p-8">
            <p>{company.name} isn&apos;t hiring on Alluride at the moment. Get new jobs by email as soon as they&apos;re posted.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/#newsletter" className="rounded-full bg-lime px-6 py-3 font-bold text-navy">Get job alerts</Link>
              <Link href="/jobs" className="rounded-full border-2 border-navy px-6 py-3 font-bold hover:bg-navy hover:text-white">Browse all jobs</Link>
            </div>
          </div>
        )}
        {general && (
          <div className="mt-8 flex flex-col gap-5 rounded-3xl bg-navy p-7 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-lime">General application</p>
              <h3 className="mt-1 font-heading text-2xl font-extrabold">
                {jobs.length > 0 ? "Don't see your role? Send your resume." : `${company.name} takes resumes for future roles`}
              </h3>
              {(general.departments ?? []).length > 0 && (
                <p className="mt-2 text-white/85">Departments: {(general.departments ?? []).join(" · ")}</p>
              )}
            </div>
            <Link href={`/companies/${company.slug}/apply`} className="w-fit shrink-0 rounded-full bg-lime px-6 py-3 font-bold text-navy hover:brightness-95">
              Send your resume
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
