import type { Metadata } from "next";
import Link from "next/link";
import { CompanyCard } from "@/components/CompanyCard";
import { JobCard } from "@/components/JobCard";
import { getCompanies } from "@/lib/companies";
import { GENERAL_PREFIX } from "@/lib/general-applications";
import { getGeneralApplications, getLiveJobs } from "@/lib/jobs";
import { toJsonLdScript } from "@/lib/job-schema";
import { sortJobs } from "@/lib/sample-jobs";

export const metadata: Metadata = {
  title: "Motorcycle Volunteer Opportunities | Nonprofits & Charity Rides",
  description:
    "Volunteer with motorcycle nonprofits: charity rides, events, rider support and trail work. Free listings from verified 501(c) organizations on Alluride.",
  alternates: { canonical: "/volunteer" },
};

export const instant = false;

const faqs = [
  [
    "How can I volunteer in the motorcycle community?",
    "Motorcycle nonprofits need riders and non-riders for charity rides, events, rider support, fundraising and trail work. Browse the volunteer roles below, or send your details to a nonprofit that takes volunteers year round.",
  ],
  [
    "Who can post volunteer roles on Alluride?",
    "Only nonprofits we have verified as 501(c) organizations using the IRS Tax Exempt Organization Search. Volunteer posts are free for them. Businesses can't post unpaid roles.",
  ],
  [
    "My nonprofit wants to post a volunteer role. How do I start?",
    "Create a free employer account, choose Volunteer as the job type, and send us your EIN through the contact form. Once we've verified it, your volunteer posts go live at no cost.",
  ],
] as const;

export default async function VolunteerPage() {
  const [jobs, general, companies] = await Promise.all([getLiveJobs(), getGeneralApplications(), getCompanies()]);
  const roles = sortJobs(jobs.filter((j) => j.type === "Volunteer"));
  const standing = general.filter((g) => (g.departments ?? []).includes("Volunteer"));
  const nonprofits = companies.filter((c) => c.category === "nonprofit");

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={toJsonLdScript(faqJsonLd)} />
      <section className="bg-navy text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-lime">Volunteer</p>
          <h1 className="mt-2 max-w-3xl font-heading text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Motorcycle volunteer opportunities
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/90">
            Give back to the riding community. Help at charity rides and events, support injured riders and veterans, or
            keep trails open, with nonprofits that run on volunteers.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#roles" className="rounded-full bg-lime px-7 py-3.5 font-bold text-navy hover:brightness-95">See volunteer roles</a>
            <Link href="/post-a-job" className="rounded-full border-2 border-white px-7 py-3.5 font-bold hover:bg-white hover:text-navy">
              Nonprofits: post free
            </Link>
          </div>
        </div>
      </section>

      <section id="roles" aria-labelledby="roles-heading" className="scroll-mt-20 bg-lavender py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="roles-heading" className="font-heading text-3xl font-extrabold tracking-tight">
            {roles.length > 0 ? `${roles.length} volunteer ${roles.length === 1 ? "role" : "roles"}` : "Volunteer roles"}
          </h2>
          {roles.length > 0 ? (
            <div className="mt-8 grid gap-5 md:grid-cols-2">{roles.map((j) => <JobCard key={j.slug} job={j} />)}</div>
          ) : (
            <p className="mt-4 max-w-2xl rounded-3xl bg-white p-6">
              No specific volunteer roles are posted right now. The nonprofits below welcome volunteers year round.
            </p>
          )}

          {standing.length > 0 && (
            <>
              <h3 className="mt-12 font-heading text-2xl font-extrabold">Volunteer any time</h3>
              <ul className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {standing.map((g) => (
                  <li key={g.slug}>
                    <Link href={`/companies/${g.slug.replace(GENERAL_PREFIX, "")}/apply`} className="block h-full rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5 hover:ring-2 hover:ring-violet">
                      <p className="font-heading text-lg font-bold">{g.company}</p>
                      {g.city && <p className="text-sm text-muted">{g.city}{g.state ? `, ${g.state}` : ""}</p>}
                      <p className="mt-2 text-sm font-bold underline decoration-violet decoration-2 underline-offset-4">Sign up to volunteer</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      {nonprofits.length > 0 && (
        <section aria-labelledby="np-heading" className="py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 id="np-heading" className="font-heading text-3xl font-extrabold tracking-tight">Motorcycle nonprofits</h2>
            <p className="mt-2 max-w-2xl text-muted">Organizations supporting riders, veterans, safety and riding access.</p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {nonprofits.map((c) => <CompanyCard key={c.slug} company={c} />)}
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="faq-heading" className="pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-lavender p-7">
            <h2 id="faq-heading" className="font-heading text-2xl font-extrabold">Volunteering FAQ</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {faqs.map(([q, a]) => (
                <div key={q} className="rounded-2xl bg-white p-5">
                  <h3 className="font-heading text-lg font-bold">{q}</h3>
                  <p className="mt-2 text-sm text-muted">{a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
