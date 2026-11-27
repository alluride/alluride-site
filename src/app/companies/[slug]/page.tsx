import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CompanyLogo } from "@/components/CompanyLogo";
import { JobCard } from "@/components/JobCard";
import { toJsonLdScript } from "@/lib/job-schema";
import { COMPANY_CATEGORIES, companySlug, getCompanies, getCompany } from "@/lib/companies";
import { getLiveJobs } from "@/lib/jobs";
import { sortJobs } from "@/lib/sample-jobs";
import { SITE_URL } from "@/lib/site";

// Company pages are pre-built and refreshed every few minutes.
export const instant = false;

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

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    url: company.website ?? `${SITE_URL}/companies/${company.slug}`,
    ...(company.logoUrl ? { logo: company.logoUrl } : {}),
    ...(company.description ? { description: company.description } : {}),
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
          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
            <CompanyLogo logoUrl={company.logoUrl} color={company.logoColor} size="lg" />
            <div>
              <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">{company.name}</h1>
              <p className="mt-1 text-lg text-muted">
                <Link href={`/companies?show=all&type=${company.category}`} className="hover:underline">{kind.single}</Link>
                {company.location && ` · ${company.location}`}
              </p>
              {company.website && (
                <a href={company.website} target="_blank" rel="noopener nofollow" className="mt-1 inline-block text-sm font-semibold underline">
                  {company.website.replace(/^https?:\/\/(www\.)?/, "")}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>
          </div>
          {company.description && <p className="mt-6 max-w-3xl text-lg">{company.description}</p>}
        </div>
      </div>

      <section aria-labelledby="open-roles" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 id="open-roles" className="font-heading text-3xl font-extrabold tracking-tight">
          {jobs.length > 0 ? `${jobs.length} open ${jobs.length === 1 ? "role" : "roles"}` : "No open roles right now"}
        </h2>
        {jobs.length > 0 ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {jobs.map((j) => <JobCard key={j.slug} job={j} />)}
          </div>
        ) : (
          <div className="mt-6 rounded-3xl bg-white p-8">
            <p>{company.name} isn&apos;t hiring on Alluride at the moment. Get new jobs by email as soon as they&apos;re posted.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/#newsletter" className="rounded-full bg-lime px-6 py-3 font-bold text-navy">Get job alerts</Link>
              <Link href="/jobs" className="rounded-full border-2 border-navy px-6 py-3 font-bold hover:bg-navy hover:text-white">Browse all jobs</Link>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
