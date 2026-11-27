import Link from "next/link";
import { notFound } from "next/navigation";
import { ApplicantsList } from "@/components/ApplicantsList";
import { applicationsFor, daysLeft, jobViews } from "@/lib/sample-applications";
import { formatLocation, getJob, sampleJobs } from "@/lib/sample-jobs";

// Pre-built from sample data, so a blocking load is fine. Revisit when data comes from the database.
export const instant = false;

export function generateStaticParams() {
  return sampleJobs.map((job) => ({ slug: job.slug }));
}

export async function generateMetadata({ params }: PageProps<"/employer/jobs/[slug]">) {
  const { slug } = await params;
  return { title: getJob(slug)?.title ?? "Job" };
}

export default async function EmployerJobPage({ params }: PageProps<"/employer/jobs/[slug]">) {
  const { slug } = await params;
  const job = getJob(slug);
  if (!job) notFound();
  const apps = applicationsFor(slug);
  const views = jobViews[slug] ?? 0;
  const rate = views ? Math.round((apps.length / views) * 1000) / 10 : 0;

  return (
    <>
      <Link href="/employer" className="text-sm font-semibold underline">← All my jobs</Link>
      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">{job.title}</h1>
          <p className="mt-1 text-muted">{formatLocation(job)}</p>
        </div>
        <Link href={`/jobs/${job.slug}`} className="w-fit rounded-full border-2 border-navy px-5 py-2 text-sm font-bold hover:bg-navy hover:text-white">
          View public listing
        </Link>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ["Views", views],
          ["Applications", apps.length],
          ["Views that applied", `${rate}%`],
          ["Days left", daysLeft(job.validThrough)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5">
            <dt className="text-sm text-muted">{k}</dt>
            <dd className="mt-1 font-heading text-3xl font-extrabold">{v}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-10 font-heading text-2xl font-extrabold">Applicants</h2>
      <div className="mt-4">
        <ApplicantsList applications={apps} />
      </div>
    </>
  );
}
