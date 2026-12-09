import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { toJsonLdScript } from "@/lib/job-schema";
import { PLANS, type PlanKey } from "@/lib/plans";
import { UnlimitedPrice } from "@/components/UnlimitedPrice";

export const metadata: Metadata = {
  title: "Hire Motorcycle & Powersports Talent | Pricing for Employers",
  description:
    "Post motorcycle and powersports jobs on Alluride. Reach technicians, service advisors, parts and sales pros who know the industry. Simple pricing from $159 per listing.",
  alternates: { canonical: "/for-employers" },
};

const ORDER: PlanKey[] = ["single", "featured", "unlimited"];

const faqs = [
  ["Where will my job appear?", "On the Alluride job board, on your company page, in matching category and location pages, and in Google's job search. It's also ready to be cited by AI tools like Claude, ChatGPT and Copilot. Featured posts are also pinned to the top for seven days and included in one jobs newsletter while the listing is live."],
  ["Do applicants apply on my site?", "Candidates apply on Alluride, and every application lands in your employer dashboard with their resume, contact details and a note. You also get an email for each new applicant."],
  ["Do you rank applicants?", "Yes. When someone applies with a resume, Alluride compares it with your job posting and rates the match Strong, Possible or Weak, with the reasons. Your applicant list shows the best matches first. It's a guide only: every application still reaches you, and you make every decision."],
  ["What will I be able to measure?", "A views and applications report for every listing: how many people saw it and how many applied."],
  ["Can a listing run longer than 30 days?", `Yes. A 120-day listing is $${PLANS.extended.price}, and you'll see that option before checkout.`],
] as const;

export default function ForEmployersPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={toJsonLdScript(faqJsonLd)} />
      <section className="bg-navy text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-lime">For employers</p>
            <h1 className="mt-2 font-heading text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Hire people who already speak powersports
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-white/90">
              Post your technician, service, parts, sales and management roles where the industry looks for work.
              Applications land in your dashboard, ranked by how well each resume matches your job, and every listing shows up in Google&apos;s job search and is ready to be
              cited by AI tools like Claude, ChatGPT and Copilot.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/post-a-job" className="rounded-full bg-lime px-7 py-3.5 font-bold text-navy hover:brightness-95">Post a job</Link>
              <a href="#pricing" className="rounded-full border-2 border-white px-7 py-3.5 font-bold hover:bg-white hover:text-navy">See pricing</a>
            </div>
          </div>
          <Image
            src="/images/employers-collage.webp"
            alt="Collage of motorcycle and powersports workers: technicians at work, parts and sales staff in dealership showrooms, a racer in leathers and a designer reviewing a motorcycle drawing"
            width={1152}
            height={864}
            priority
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="w-full rounded-3xl shadow-xl ring-1 ring-white/10"
          />
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
          {[
            ["An industry-only audience", "No sorting through applicants who've never worked on a bike. Alluride is built for motorcycle and powersports careers."],
            ["Applications in one place", "Read applications, download resumes, add private notes and move candidates from New to Hired."],
            ["Seen in Google", "Every listing includes the details Google needs for its job search, so candidates find you there too."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
              <h2 className="font-heading text-xl font-bold">{t}</h2>
              <p className="mt-2 text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" aria-labelledby="pricing-heading" className="scroll-mt-20 pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="inline-block rounded-full bg-lavender px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em]">Pricing</p>
            <h2 id="pricing-heading" className="mt-4 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">Simple pricing for every hire.</h2>
            <p className="mt-3 text-lg text-muted">Three plans. Pick the one that matches how often you hire.</p>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {ORDER.map((key) => {
              const p = PLANS[key];
              const dark = key === "featured";
              const violet = key === "unlimited";
              return (
                <div key={key} className={`flex flex-col rounded-3xl p-7 shadow-sm ${dark ? "bg-navy text-white shadow-xl" : violet ? "bg-violet text-white" : "bg-white ring-1 ring-navy/5"}`}>
                  <h3 className="font-heading text-2xl font-bold">{p.name}</h3>
                  {dark && <p className="mt-2 w-fit rounded-full bg-lime px-3 py-1 text-xs font-bold uppercase text-navy">Includes promotion</p>}
                  <p className={`mt-2 ${dark ? "text-white/85" : violet ? "text-white/90" : "text-muted"}`}>{p.blurb}</p>
                  {violet && p.yearlyPrice ? (
                    <UnlimitedPrice monthly={p.price} yearly={p.yearlyPrice} />
                  ) : (
                    <>
                      <p className="mt-6">
                        <span className={`font-heading text-5xl font-extrabold ${dark ? "text-lime" : ""}`}>${p.price}</span>{" "}
                        <span className="text-sm">{p.per}</span>
                      </p>
                      <p className={`text-sm ${dark ? "text-white/80" : "text-muted"}`}>One-time payment.</p>
                    </>
                  )}
                  <Link href="/post-a-job" className={`mt-6 rounded-full px-6 py-3 text-center font-bold ${dark ? "bg-lime text-navy" : violet ? "bg-navy text-white" : "border-2 border-navy"}`}>
                    {violet ? "Start Unlimited" : dark ? "Post a featured job" : "Post a job"}
                  </Link>
                  <div className={`mt-6 border-t pt-5 ${dark ? "border-white/15" : "border-navy/10"}`}>
                    <p className="text-sm font-bold">What&apos;s included</p>
                    <ul className="mt-3 space-y-2 text-sm">{p.includes.map((i) => <li key={i}>✓ {i}</li>)}</ul>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-6 text-center text-sm text-muted">
            Need a listing to run longer? A 120-day post is ${PLANS.extended.price}. Prices in US dollars; secure payment by Stripe.{" "}
            <Link href="/employer-terms" className="underline">Employer terms &amp; refunds</Link>.
          </p>

          <div className="mt-14 rounded-3xl bg-lavender p-7">
            <h2 className="font-heading text-2xl font-extrabold">Before you buy</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {faqs.map(([q, a]) => (
                <div key={q} className="rounded-2xl bg-white p-5">
                  <h3 className="font-heading text-lg font-bold">{q}</h3>
                  <p className="mt-2 text-sm text-muted">{a}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-4 rounded-3xl bg-navy p-8 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-heading text-2xl font-extrabold">Hiring at more than one location?</h2>
              <p className="mt-1 text-white/85">Each Unlimited plan covers one location. Tell us what you need and we&apos;ll put together a plan.</p>
            </div>
            <Link href="/contact" className="w-fit rounded-full bg-lime px-6 py-3 font-bold text-navy">Contact us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
