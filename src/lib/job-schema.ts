import { SITE_URL } from "./site";
import type { Job } from "./sample-jobs";

const employmentTypeMap: Record<Job["type"], string> = {
  "Full-time": "FULL_TIME",
  "Part-time": "PART_TIME",
  Seasonal: "TEMPORARY",
  Volunteer: "VOLUNTEER",
};

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const list = (items: string[]) => `<ul>${items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`;

/** The full job description as HTML. Google requires the complete description in the markup. */
export function jobDescriptionHtml(job: Job) {
  return [
    `<p>${escapeHtml(job.summary)}</p>`,
    `<h3>What you'll do</h3>${list(job.responsibilities)}`,
    `<h3>What you bring</h3>${list(job.requirements)}`,
    `<h3>Benefits</h3>${list(job.benefits)}`,
  ].join("");
}

/**
 * Google "JobPosting" structured data. This is what makes a job eligible for Google's job search.
 * Spec: https://developers.google.com/search/docs/appearance/structured-data/job-posting
 */
export function jobPostingJsonLd(job: Job) {
  const isRemote = job.workplace === "Remote";
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: jobDescriptionHtml(job),
    datePosted: job.datePosted,
    validThrough: job.validThrough.length === 10 ? `${job.validThrough}T23:59:59` : job.validThrough,
    employmentType: employmentTypeMap[job.type],
    identifier: { "@type": "PropertyValue", name: "Alluride", value: job.slug },
    url: `${SITE_URL}/jobs/${job.slug}`,
    directApply: true, // candidates apply right here on Alluride (imported jobs: Alluride forwards the application)
    // Google's rule for anonymous employers: name must be "confidential" (no website or logo)
    hiringOrganization: job.confidential
      ? { "@type": "Organization", name: "confidential" }
      : {
          "@type": "Organization",
          name: job.company,
          ...(job.companyWebsite ? { sameAs: job.companyWebsite } : {}),
          ...(job.logoUrl ? { logo: job.logoUrl } : {}),
        },
    ...(isRemote
      ? {
          jobLocationType: "TELECOMMUTE",
          applicantLocationRequirements: { "@type": "Country", name: "USA" },
        }
      : {
          jobLocation: {
            "@type": "Place",
            address: {
              "@type": "PostalAddress",
              ...(job.city ? { addressLocality: job.city } : {}),
              ...(job.state ? { addressRegion: job.state } : {}),
              ...(job.postalCode ? { postalCode: job.postalCode } : {}),
              addressCountry: job.country || "US",
            },
          },
        }),
    ...(job.salary
      ? {
          baseSalary: {
            "@type": "MonetaryAmount",
            currency: "USD",
            value: {
              "@type": "QuantitativeValue",
              minValue: job.salary.min,
              maxValue: job.salary.max,
              unitText: job.salary.unit,
            },
          },
        }
      : {}),
  };
}

export function toJsonLdScript(data: object) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
