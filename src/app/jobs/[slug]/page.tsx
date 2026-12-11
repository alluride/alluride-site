import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApplyForm } from "@/components/ApplyForm";
import { CompanyLogo } from "@/components/CompanyLogo";
import { JobCard } from "@/components/JobCard";
import { BriefcaseIcon, DollarIcon, LevelIcon, PinIcon } from "@/components/Icons";
import { jobPostingJsonLd, toJsonLdScript } from "@/lib/job-schema";
import { ViewTracker } from "@/components/ViewTracker";
import { getLiveJob, getLiveJobs } from "@/lib/jobs";
import { categoryNames, formatLocation, formatPay } from "@/lib/sample-jobs";
import { getJobCategory } from "@/lib/job-categories";
import { SITE_URL } from "@/lib/site";

// Job pages are pre-built and refreshed every few minutes, so a blocking load is fine.
export const instant = false;

// Pre-build a page for every job (fast pages, easy for Google to crawl).
export async function generateStaticParams() {
  return (await getLiveJobs()).map((job) => ({ slug: job.slug }));
}

export async function generateMetadata({ params }: PageProps<"/jobs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const job = await getLiveJob(slug);
  if (!job) return {};
  const where = job.workplace === "Remote" ? "Remote" : [job.city, job.state].filter(Boolean).join(", ") || "the US";
  const title = `${job.title} at ${job.company}, ${where}`;
  const description = `${job.company} is hiring a ${job.title} in ${where}. ${formatPay(job)}, ${job.type.toLowerCase()}. ${job.summary}`.slice(0, 160);
  return {
    title,
    description,
    alternates: { canonical: `/jobs/${job.slug}` },
    openGraph: { title, description, url: `/jobs/${job.slug}`, type: "website" },
  };
}


function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="mt-8">
      <h2 className="font-heading text-xl font-bold">{title}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-violet-ink">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </section>
  );
}

function ApplyButton() {
  return (
    <a
      href="#apply"
      className="inline-flex items-center justify-center rounded-full bg-lime px-7 py-3.5 font-bold text-navy shadow-sm hover:brightness-95"
    >
      Apply now
    </a>
  );
}

export default async function JobPage({ params }: PageProps<"/jobs/[slug]">) {
  const { slug } = await params;
  const job = await getLiveJob(slug);
  if (!job) notFound(); // expired or removed jobs return 404, which tells Google to drop them

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Jobs", item: `${SITE_URL}/jobs` },
      { "@type": "ListItem", position: 3, name: job.title, item: `${SITE_URL}/jobs/${job.slug}` },
    ],
  };

  const cat = getJobCategory(job.jobCategory);
  const others = (await getLiveJobs()).filter((j) => j.slug !== job.slug);
  const similar = [
    ...others.filter((j) => j.category === job.category),
    ...others.filter((j) => j.category !== job.category),
  ].slice(0, 2);
  const postedLabel = new Date(
    job.datePosted.length === 10 ? `${job.datePosted}T12:00:00` : job.datePosted,
  ).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={toJsonLdScript(jobPostingJsonLd(job))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={toJsonLdScript(breadcrumbJsonLd)} />
      {job.id && (
        <ViewTracker jobId={job.id} slug={job.slug} title={job.title} company={job.company} category={job.category} />
      )}

      <div className="bg-lavender">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link href="/" className="hover:underline">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/jobs" className="hover:underline">Jobs</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-navy">{job.title}</li>
            </ol>
          </nav>

          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start">
            <CompanyLogo logoUrl={job.logoUrl} color={job.logoColor} size="lg" />
            <div className="flex-1">
              <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
                {job.featured && (
                  <span className="rounded-full bg-navy px-2.5 py-0.5 text-xs font-semibold text-lime">★ Featured</span>
                )}
                <Link
                  href={cat ? `/jobs/category/${cat.slug}` : `/jobs/role/${job.category}`}
                  className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-navy hover:underline"
                >
                  {cat?.name ?? categoryNames[job.category]}
                </Link>
                <span>Posted {postedLabel}</span>
              </p>
              <h1 className="mt-2 font-heading text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                {job.title}
              </h1>
              <p className="mt-1 text-lg text-muted">
                {job.company} · {job.companyType}
              </p>
              <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                <li className="flex items-center gap-1.5"><PinIcon className="h-4 w-4 text-violet-ink" /><span className="sr-only">Location: </span>{formatLocation(job)}</li>
                <li className="flex items-center gap-1.5"><BriefcaseIcon className="h-4 w-4 text-violet-ink" /><span className="sr-only">Job type: </span>{job.type}</li>
                <li className="flex items-center gap-1.5"><DollarIcon className="h-4 w-4 text-violet-ink" /><span className="sr-only">Pay: </span>{formatPay(job)}</li>
                {job.level && <li className="flex items-center gap-1.5"><LevelIcon className="h-4 w-4 text-violet-ink" /><span className="sr-only">Experience: </span>{job.level}</li>}
              </ul>
            </div>
            <div className="sm:pt-8">
              <ApplyButton />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_320px] lg:px-8">
        <article className="text-[17px] leading-relaxed">
          <h2 className="font-heading text-xl font-bold">About the role</h2>
          <p className="mt-3">{job.summary}</p>
          <Section title="What you'll do" items={job.responsibilities} />
          <Section title="What you bring" items={job.requirements} />
          <Section title="Benefits" items={job.benefits} />
          <p className="mt-10 text-sm text-muted">
            Something wrong with this listing?{" "}
            <Link href={`/report?job=${job.slug}`} className="font-semibold underline">Report this job</Link>
          </p>
          <div id="apply" className="mt-4 scroll-mt-24">
            <ApplyForm jobSlug={job.slug} jobTitle={job.title} company={job.company} imported={job.source === "imported"} externalApplyUrl={job.externalApplyUrl} volunteer={job.type === "Volunteer"} />
          </div>
        </article>

        <aside className="space-y-6">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
            <h2 className="font-heading text-lg font-bold">Job summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                ["Pay", formatPay(job)],
                ["Location", formatLocation(job)],
                ["Job type", job.type],
                ["Experience", job.level || "Not listed"],
                ["Category", cat?.name ?? categoryNames[job.category]],
                ["Posted", postedLabel],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-navy/10 pb-3 last:border-0 last:pb-0">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-right font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <ul className="flex flex-wrap gap-2" aria-label="Skills">
            {job.tags.map((t) => (
              <li key={t} className="rounded-full bg-lavender px-3 py-1 text-sm font-medium">{t}</li>
            ))}
          </ul>
        </aside>
      </div>

      <section aria-labelledby="similar-heading" className="bg-lavender py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 id="similar-heading" className="font-heading text-3xl font-extrabold tracking-tight">More jobs you might like</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {similar.map((j) => (
              <JobCard key={j.slug} job={j} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
