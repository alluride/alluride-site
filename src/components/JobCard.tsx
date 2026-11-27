import Link from "next/link";
import { formatLocation, formatPay, type Job } from "@/lib/sample-jobs";
import { BriefcaseIcon, DollarIcon, LevelIcon, PinIcon } from "./Icons";

const logoStyles: Record<Job["logoColor"], string> = {
  navy: "bg-navy text-lime",
  violet: "bg-violet text-navy",
  lime: "bg-lime text-navy",
  lavender: "bg-lavender text-navy",
};

export function JobCard({ job }: { job: Job }) {
  const href = `/jobs/${job.slug}`;
  return (
    <article
      className={`flex flex-col rounded-3xl p-5 shadow-sm sm:p-6 ${job.featured ? "bg-white ring-4 ring-lime" : "bg-white ring-1 ring-navy/5"}`}
    >
      <div className="flex items-start gap-4">
        <div
          aria-hidden="true"
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-heading text-lg font-extrabold ${logoStyles[job.logoColor]}`}
        >
          {job.company.charAt(0)}
        </div>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
            {job.featured && (
              <span className="rounded-full bg-navy px-2 py-0.5 font-semibold text-lime">★ Featured</span>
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
          <p className="text-sm text-muted">
            {job.company} · {job.companyType}
          </p>
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <li className="flex items-center gap-1.5">
          <PinIcon className="h-4 w-4 text-violet-ink" />
          <span className="sr-only">Location: </span>
          {formatLocation(job)}
        </li>
        <li className="flex items-center gap-1.5">
          <BriefcaseIcon className="h-4 w-4 text-violet-ink" />
          <span className="sr-only">Job type: </span>
          {job.type}
        </li>
        <li className="flex items-center gap-1.5">
          <DollarIcon className="h-4 w-4 text-violet-ink" />
          <span className="sr-only">Pay: </span>
          {formatPay(job)}
        </li>
        <li className="flex items-center gap-1.5">
          <LevelIcon className="h-4 w-4 text-violet-ink" />
          <span className="sr-only">Experience: </span>
          {job.level}
        </li>
      </ul>

      <ul className="mt-3 flex flex-wrap gap-2" aria-label="Skills">
        {job.tags.map((t) => (
          <li key={t} className="rounded-full bg-lavender px-3 py-1 text-xs font-medium">
            {t}
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          href={href}
          className="rounded-full border-2 border-navy px-5 py-2 text-sm font-bold hover:bg-navy hover:text-white"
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
