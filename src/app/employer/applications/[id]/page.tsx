import Link from "next/link";
import { notFound } from "next/navigation";
import { ApplicantStatus } from "@/components/ApplicantStatus";
import { formatDate, getApplication, sampleApplications } from "@/lib/sample-applications";
import { getJob } from "@/lib/sample-jobs";

// Pre-built from sample data, so a blocking load is fine. Revisit when data comes from the database.
export const instant = false;

export function generateStaticParams() {
  return sampleApplications.map((a) => ({ id: a.id }));
}

export async function generateMetadata({ params }: PageProps<"/employer/applications/[id]">) {
  const { id } = await params;
  return { title: getApplication(id)?.name ?? "Applicant" };
}

export default async function ApplicationPage({ params }: PageProps<"/employer/applications/[id]">) {
  const { id } = await params;
  const app = getApplication(id);
  if (!app) notFound();
  const job = getJob(app.jobSlug);

  return (
    <>
      <Link href={`/employer/jobs/${app.jobSlug}`} className="text-sm font-semibold underline">
        ← Applicants for {job?.title}
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">{app.name}</h1>
          <p className="mt-1 text-muted">
            Applied for {job?.title} on {formatDate(app.appliedOn)}
          </p>

          <dl className="mt-6 grid gap-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5 sm:grid-cols-3">
            <div>
              <dt className="text-sm text-muted">Email</dt>
              <dd className="font-semibold"><a href={`mailto:${app.email}`} className="underline">{app.email}</a></dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Phone</dt>
              <dd className="font-semibold"><a href={`tel:${app.phone.replace(/\D/g, "")}`} className="underline">{app.phone}</a></dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Location</dt>
              <dd className="font-semibold">{app.location}</dd>
            </div>
          </dl>

          <section className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
            <h2 className="font-heading text-lg font-bold">Note from {app.name.split(" ")[0]}</h2>
            <p className="mt-2 text-[17px] leading-relaxed">{app.note}</p>
          </section>

          <section className="mt-6 flex flex-col gap-4 rounded-3xl bg-lavender p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-heading text-lg font-bold">Resume</h2>
              <p className="text-sm text-muted">{app.resumeFile}</p>
            </div>
            <button
              type="button"
              disabled
              title="Available once the database is connected"
              className="w-fit rounded-full bg-navy px-6 py-2.5 font-bold text-lime opacity-60"
            >
              Download resume
            </button>
          </section>
        </div>

        <ApplicantStatus initial={app.status} />
      </div>
    </>
  );
}
