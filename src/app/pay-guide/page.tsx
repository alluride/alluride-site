import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { getLiveJobs } from "@/lib/jobs";
import { toJsonLdScript } from "@/lib/job-schema";
import { formatAmount, MIN_LISTINGS, payByGroup, payByRole, payCoverage, unitLabel, type PayRow } from "@/lib/pay-stats";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Motorcycle Industry Pay Guide: Real Pay From Live Job Listings",
  description:
    "What motorcycle and powersports jobs pay, from real Alluride job listings: technicians, service advisors, sales, parts, warehouse and management. Updated as jobs are posted.",
  alternates: { canonical: "/pay-guide" },
};

function PayTable({ rows, caption, first }: { rows: PayRow[]; caption: string; first: string }) {
  // A role can be posted both hourly and yearly; say which row is which.
  const twice = new Set(rows.filter((r, i) => rows.findIndex((o) => o.key === r.key) !== i).map((r) => r.key));
  return (
    <div className="overflow-x-auto">
      <table>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{first}</th>
            <th scope="col">Typical pay</th>
            <th scope="col">Posted range</th>
            <th scope="col">Listings</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={`${r.key}-${r.unit}`}>
              <th scope="row" className="font-semibold"><Link href={r.href}>{r.label}</Link>{twice.has(r.key) ? (r.unit === "HOUR" ? " (hourly)" : " (yearly)") : ""}</th>
              <td className="whitespace-nowrap font-bold">{formatAmount(r.unit === "HOUR" ? Math.round(r.typical) : r.typical, r.unit)}{unitLabel(r.unit)}</td>
              <td>{formatAmount(r.low, r.unit)} – {formatAmount(r.high, r.unit)}{unitLabel(r.unit)}</td>
              <td>{r.listings}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function PayGuidePage() {
  const jobs = await getLiveJobs();
  const roles = payByRole(jobs);
  const groups = payByGroup(jobs);
  const { total, withPay } = payCoverage(jobs);
  const newest = jobs.map((j) => j.datePosted).sort().at(-1);
  const tech = roles.find((r) => r.key === "mechanic-technician" && r.unit === "HOUR");

  const dataset = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Motorcycle industry pay guide",
    description:
      "Pay ranges for motorcycle and powersports jobs in the United States, calculated from live job listings on Alluride that state their pay.",
    url: `${SITE_URL}/pay-guide`,
    creator: { "@type": "Organization", name: "Alluride", url: SITE_URL },
    isAccessibleForFree: true,
    spatialCoverage: "United States",
    ...(newest ? { dateModified: newest } : {}),
    variableMeasured: "Posted pay (hourly or yearly)",
  };

  return (
    <ContentPage
      eyebrow="Pay guide"
      title="Motorcycle industry pay guide"
      crumbs={[{ href: "/jobs", label: "Jobs" }]}
      intro={
        <p>
          What motorcycle and powersports jobs pay right now, taken only from real listings on Alluride.{" "}
          {withPay} of our {total} live jobs list their pay
          {tech ? <>; technicians are posted at a typical {formatAmount(Math.round(tech.typical), "HOUR")} an hour</> : null}. The
          numbers update automatically as jobs are posted and close.
        </p>
      }
      wide
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={toJsonLdScript(dataset)} />
      <div className="prose-a max-w-4xl">
        <h2>Pay by job type</h2>
        {groups.length > 0 ? (
          <PayTable rows={groups} caption="Pay by job type" first="Job type" />
        ) : (
          <p>Not enough listings with pay yet. Check back soon.</p>
        )}

        <h2>Pay by role</h2>
        {roles.length > 0 ? (
          <PayTable rows={roles} caption="Pay by role" first="Role" />
        ) : (
          <p>Not enough listings with pay yet. Check back soon.</p>
        )}

        <h2>How we calculate these numbers</h2>
        <ul>
          <li>Only live Alluride job listings that state their pay are counted. Nothing is estimated or taken from surveys.</li>
          <li>A role appears once at least {MIN_LISTINGS} live listings post pay in the same way (hourly or yearly).</li>
          <li><strong>Typical pay</strong> is the middle value of each listing&apos;s midpoint. <strong>Posted range</strong> runs from the lowest posted minimum to the highest posted maximum.</li>
          <li>Many sales roles add commission and many technician roles pay flat rate, so take-home pay can be higher than the posted base. See <Link href="/resources/what-a-flat-rate-technician-really-earns-and-how-to-earn-more">what a flat-rate technician really earns</Link>.</li>
          <li>Some roles have only a handful of listings, so their numbers can move quickly. Treat this as a snapshot, not a survey.</li>
        </ul>

        <h2>Find a job at these rates</h2>
        <p>
          Browse all <Link href="/jobs">motorcycle industry jobs</Link>, or jump to a job type:{" "}
          <Link href="/jobs/role/technician">technician jobs</Link>,{" "}
          <Link href="/jobs/role/service-advisor">service advisor jobs</Link>,{" "}
          <Link href="/jobs/role/dealership-sales">sales jobs</Link> and{" "}
          <Link href="/jobs/role/parts-accessories">parts jobs</Link>.
        </p>
      </div>
    </ContentPage>
  );
}
