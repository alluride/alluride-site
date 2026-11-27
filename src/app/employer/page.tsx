import Link from "next/link";
import { employerJobs } from "@/lib/sample-applications";
import { formatLocation } from "@/lib/sample-jobs";

export const metadata = { title: "My jobs" };

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 font-heading text-3xl font-extrabold">{value}</p>
    </div>
  );
}

export default function EmployerHome() {
  const rows = employerJobs();
  const totals = rows.reduce(
    (t, r) => ({ views: t.views + r.views, apps: t.apps + r.applications, fresh: t.fresh + r.newCount }),
    { views: 0, apps: 0, fresh: 0 },
  );

  return (
    <>
      <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">My jobs</h1>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Active jobs" value={rows.length} />
        <Stat label="Total views" value={totals.views.toLocaleString("en-US")} />
        <Stat label="Applications" value={totals.apps} />
        <Stat label="New, not yet reviewed" value={totals.fresh} />
      </div>

      {/* Table on larger screens */}
      <div className="mt-8 hidden overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-navy/5 md:block">
        <table className="w-full text-left">
          <thead className="bg-lavender text-sm">
            <tr>
              <th scope="col" className="px-5 py-3">Job</th>
              <th scope="col" className="px-5 py-3 text-right">Views</th>
              <th scope="col" className="px-5 py-3 text-right">Applications</th>
              <th scope="col" className="px-5 py-3 text-right">Days left</th>
              <th scope="col" className="px-5 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ job, views, applications, newCount, daysLeft }) => (
              <tr key={job.slug} className="border-t border-navy/10">
                <td className="px-5 py-4">
                  <p className="font-heading font-bold">
                    {job.title}
                    {job.featured && <span className="ml-2 rounded-full bg-navy px-2 py-0.5 text-xs text-lime">★ Featured</span>}
                  </p>
                  <p className="text-sm text-muted">{formatLocation(job)}</p>
                </td>
                <td className="px-5 py-4 text-right tabular-nums">{views}</td>
                <td className="px-5 py-4 text-right tabular-nums">
                  {applications}
                  {newCount > 0 && <span className="ml-2 rounded-full bg-lime px-2 py-0.5 text-xs font-bold">{newCount} new</span>}
                </td>
                <td className="px-5 py-4 text-right tabular-nums">{daysLeft}</td>
                <td className="px-5 py-4 text-right">
                  <Link href={`/employer/jobs/${job.slug}`} className="rounded-full border-2 border-navy px-4 py-1.5 text-sm font-bold hover:bg-navy hover:text-white">
                    View applicants<span className="sr-only"> for {job.title}</span>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards on phones */}
      <ul className="mt-8 space-y-4 md:hidden">
        {rows.map(({ job, views, applications, newCount, daysLeft }) => (
          <li key={job.slug} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5">
            <p className="font-heading font-bold">{job.title}</p>
            <p className="text-sm text-muted">{formatLocation(job)}</p>
            <p className="mt-3 text-sm">
              {views} views · {applications} applications{newCount > 0 && ` (${newCount} new)`} · {daysLeft} days left
            </p>
            <Link href={`/employer/jobs/${job.slug}`} className="mt-4 inline-block rounded-full border-2 border-navy px-4 py-1.5 text-sm font-bold">
              View applicants<span className="sr-only"> for {job.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
