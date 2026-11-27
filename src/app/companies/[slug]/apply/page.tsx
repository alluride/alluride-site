import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApplyForm } from "@/components/ApplyForm";
import { CompanyLogo } from "@/components/CompanyLogo";
import { getCompanies, getCompany } from "@/lib/companies";
import { getGeneralApplications } from "@/lib/jobs";
import { toJsonLdScript } from "@/lib/job-schema";
import { SITE_URL } from "@/lib/site";

// A company's standing "send us your resume" page.
// Deliberately NOT marked up as a Google JobPosting: Google allows resume collection
// for open positions only, and this isn't one.
export const instant = false;

async function load(slug: string) {
  const company = await getCompany(slug);
  if (!company) return null;
  const posting = (await getGeneralApplications()).find((g) => g.sourceId === company.id);
  return posting ? { company, posting } : null;
}

export async function generateStaticParams() {
  const [companies, general] = await Promise.all([getCompanies(), getGeneralApplications()]);
  const ids = new Set(general.map((g) => g.sourceId));
  return companies.filter((c) => ids.has(c.id)).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/companies/[slug]/apply">): Promise<Metadata> {
  const { slug } = await params;
  const found = await load(slug);
  if (!found) return {};
  const { company, posting } = found;
  const title = `Send your resume to ${company.name}`;
  return {
    title,
    description: `${company.name} keeps resumes on file for ${(posting.departments ?? []).join(", ").toLowerCase() || "future"} roles. Send yours through Alluride in 2 minutes, no account needed.`.slice(0, 160),
    alternates: { canonical: `/companies/${company.slug}/apply` },
  };
}

export default async function GeneralApplicationPage({ params }: PageProps<"/companies/[slug]/apply">) {
  const { slug } = await params;
  const found = await load(slug);
  if (!found) notFound();
  const { company, posting } = found;
  const departments = posting.departments ?? [];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Companies", item: `${SITE_URL}/companies` },
      { "@type": "ListItem", position: 3, name: company.name, item: `${SITE_URL}/companies/${company.slug}` },
      { "@type": "ListItem", position: 4, name: "Send your resume", item: `${SITE_URL}/companies/${company.slug}/apply` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={toJsonLdScript(breadcrumbJsonLd)} />
      <div className="bg-lavender">
        <div className="mx-auto max-w-4xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link href="/" className="hover:underline">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/companies" className="hover:underline">Companies</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href={`/companies/${company.slug}`} className="hover:underline">{company.name}</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-navy">Send your resume</li>
            </ol>
          </nav>
          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
            <CompanyLogo logoUrl={company.logoUrl} color={company.logoColor} size="lg" />
            <div>
              <p className="w-fit rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-[0.08em]">General application</p>
              <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Work at {company.name}</h1>
              <p className="mt-1 text-lg text-muted">{company.location ?? company.whatTheyDo ?? ""}</p>
            </div>
          </div>
          <p className="mt-6 max-w-3xl text-lg">
            {company.name} doesn&apos;t have a specific opening listed right now, but they take resumes for future roles.
            Send yours once and Alluride will pass it to their hiring team.
          </p>
          {departments.length > 0 && (
            <div className="mt-5">
              <h2 className="text-sm font-bold uppercase tracking-[0.08em] text-muted">Departments they hire for</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {departments.map((d) => <li key={d} className="rounded-full bg-white px-3 py-1 font-medium">{d}</li>)}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <ApplyForm
          jobSlug={posting.slug}
          jobTitle={`General application at ${company.name}`}
          company={company.name}
          imported
          externalApplyUrl={posting.externalApplyUrl}
          departments={departments}
        />
        <p className="mt-6 text-sm text-muted">
          Looking for a specific role?{" "}
          <Link href={`/companies/${company.slug}`} className="font-semibold underline">See {company.name}&apos;s page</Link> or{" "}
          <Link href="/jobs" className="font-semibold underline">browse all jobs</Link>.
        </p>
      </div>
    </>
  );
}
