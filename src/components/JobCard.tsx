import Link from "next/link";
import { formatLocation, formatPay, type Job } from "@/lib/sample-jobs";
import { CompanyLogo } from "./CompanyLogo";
import { getJobCategory } from "@/lib/job-categories";
import { BriefcaseIcon, DollarIcon, LevelIcon, PinIcon } from "./Icons";

export function JobCard({ job }: { job: Job }) {
  const href = `/jobs/${job.slug}`;
  // Featured jobs stand out: navy card with lime accents (white text on navy passes WCAG AA)
  const f = !!job.featured;
  const muted = f ? "text-white/80" : "text-muted";
  const icon = f ? "text-violet" : "text-violet-ink";
  return (
    <article
      className={`flex flex-col rounded-3xl p-5 shadow-sm sm:p-6 ${f ? "bg-navy text-white shadow-xl ring-2 ring-lime" : "bg-white ring-1 ring-navy/5"}`}
    >
      <div className="flex items-start gap-4">
        <CompanyLogo logoUrl={job.logoUrl} color={job.logoColor} />
        <div className="min-w-0">
          <p className={`flex flex-wrap items-center gap-2 text-xs ${muted}`}>
            {job.featured && (
              <span className="rounded-full bg-lime px-2 py-0.5 font-bold uppercase tracking-wide text-navy">★ Featured</span>
            )}
            {getJobCategory(job.jobCategory) && (
              <span className={`rounded-full border px-2 py-0.5 font-medium ${f ? "border-white/30 text-white" : "border-navy/20 text-navy"}`}>{getJobCategory(job.jobCategory)!.name}</span>
            )}
            <span>{job.postedAgo}</span>
            {job.earlyApplicant && (
              <span className="rounded-full bg-lime px-2 py-0.5 font-semibold text-navy">Early applicant</span>
            )}
          </p>
          <h3 className="mt-1 font-heading text-lg font-bold leading-snug">
            <Link href={href} className="hover:underline">
              {job.title}
            </Link>
          </h3>
          <p className={`text-sm ${muted}`}>
            {job.company} · {job.companyType}
          </p>
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <li className="flex items-center gap-1.5">
          <PinIcon className={`h-4 w-4 ${icon}`} />
          <span className="sr-only">Location: </span>
          {formatLocation(job)}
        </li>
        <li className="flex items-center gap-1.5">
          <BriefcaseIcon className={`h-4 w-4 ${icon}`} />
          <span className="sr-only">Job type: </span>
          {job.type}
        </li>
        <li className="flex items-center gap-1.5">
          <DollarIcon className={`h-4 w-4 ${icon}`} />
          <span className="sr-only">Pay: </span>
          {formatPay(job)}
        </li>
        {job.level && (
          <li className="flex items-center gap-1.5">
            <LevelIcon className={`h-4 w-4 ${icon}`} />
            <span className="sr-only">Experience: </span>
            {job.level}
          </li>
        )}
      </ul>

      <ul className="mt-3 flex flex-wrap gap-2" aria-label="Skills">
        {job.tags.map((t) => (
          <li key={t} className={`rounded-full px-3 py-1 text-xs font-medium ${f ? "bg-white/10 text-white" : "bg-lavender"}`}>
            {t}
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          href={href}
          className={`rounded-full border-2 px-5 py-2 text-sm font-bold ${f ? "border-white hover:bg-white hover:text-navy" : "border-navy hover:bg-navy hover:text-white"}`}
        >
          View job
        </Link>
        <Link
          href={`${href}#apply`}
          className="rounded-full bg-lime px-5 py-2 text-sm font-bold text-navy hover:brightness-95"
        >
          Apply now<span className="sr-only">: {job.title} at {job.company}</span>
        </Link>
      </div>
    </article>
  );
}
