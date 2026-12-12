import Link from "next/link";
import type { ReactNode } from "react";
import { JobCard } from "@/components/JobCard";
import type { Job } from "@/lib/sample-jobs";

/** Shared layout for "jobs in a state" and "jobs by role" pages. */
export function JobLanding({
  eyebrow, title, intro, jobs, crumb, related, relatedTitle, shops, shopsTitle, extra,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  jobs: Job[];
  crumb: string;
  related: { href: string; label: string; count?: number }[];
  relatedTitle: string;
  /** Companies hiring on this page (e.g. "Shops hiring in California"), linking to their company pages. */
  shops?: { href: string; label: string; count: number }[];
  shopsTitle?: string;
  /** Extra page-specific sections (e.g. a state's pay, roles and FAQ), shown after the shops list. */
  extra?: ReactNode;
}) {
  return (
    <>
      <div className="bg-lavender">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link href="/" className="hover:underline">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/jobs" className="hover:underline">Jobs</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-navy">{crumb}</li>
            </ol>
          </nav>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">{eyebrow}</p>
          <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-3 max-w-3xl text-lg text-muted">{intro}</p>
          <p className="mt-6 font-semibold">
            {jobs.length} open {jobs.length === 1 ? "job" : "jobs"}
          </p>
          {jobs.length > 0 ? (
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {jobs.map((j) => <JobCard key={j.slug} job={j} />)}
            </div>
          ) : (
            <div className="mt-5 rounded-3xl bg-white p-8">
              <p>No open jobs here right now. New jobs are added every day.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/#newsletter" className="rounded-full bg-lime px-6 py-3 font-bold text-navy">Get job alerts</Link>
                <Link href="/jobs" className="rounded-full border-2 border-navy px-6 py-3 font-bold hover:bg-navy hover:text-white">All motorcycle industry jobs</Link>
              </div>
            </div>
          )}
        </div>
      </div>
      {shops && shops.length > 0 && (
        <section aria-labelledby="shops-heading" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
          <h2 id="shops-heading" className="font-heading text-2xl font-extrabold">{shopsTitle}</h2>
          <ul className="mt-5 flex flex-wrap gap-2">
            {shops.map((s) => (
              <li key={s.href}>
                <Link href={s.href} className="block rounded-full border border-navy/25 bg-white px-4 py-2 text-sm font-medium hover:border-navy hover:bg-lavender">
                  {s.label} ({s.count} {s.count === 1 ? "job" : "jobs"})
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {extra}
      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 id="related-heading" className="font-heading text-2xl font-extrabold">{relatedTitle}</h2>
          <ul className="mt-5 flex flex-wrap gap-2">
            {related.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="block rounded-full border border-navy/25 bg-white px-4 py-2 text-sm font-medium hover:border-navy hover:bg-lavender">
                  {r.label}{r.count ? ` (${r.count})` : ""}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-bold">
            <Link href="/jobs" className="underline decoration-violet decoration-2 underline-offset-4">All motorcycle industry jobs →</Link>
            <Link href="/pay-guide" className="underline decoration-violet decoration-2 underline-offset-4">Motorcycle industry pay guide →</Link>
          </p>
        </section>
      )}
    </>
  );
}
