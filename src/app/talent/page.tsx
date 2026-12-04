import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TalentCardMock } from "@/components/TalentCardMock";
import { toJsonLdScript } from "@/lib/job-schema";
import { TalentSignInForm } from "./TalentSignInForm";

// Talent FAQ (plan: seo/talent-faq/plan.md). Answers describe how the site works today; the FAQPage
// structured data below uses exactly this text. Keep it in step with the Privacy policy (/privacy#talent).
const FAQS: [string, string][] = [
  ["What is an Alluride talent profile?", "A free profile that lets motorcycle and powersports employers find you. You list the jobs you want, your experience, the brands you know, your certifications and where you are. Dealerships, shops, brands and race teams can then ask to meet you."],
  ["How does it work?", "Create your profile in about 3 minutes. Employers on Alluride search profiles and see only the basics, never your contact details. When one wants to meet you, we email you. Say yes and we introduce you; say no and they never see your details."],
  ["Is it free?", "Yes. A talent profile is free for job seekers, always. Employers are the ones who pay."],
  ["What do employers see?", "Your first name and last initial, headline, the jobs you want, what you want next, experience, skills, brands, certifications and general area (city and state). Your short summary shows only if you tick the box to share it."],
  ["What stays private?", "Your email, phone, full name, ZIP code, pay expectation, resume and any link you add (LinkedIn, portfolio or social media). We share them with an employer only after you accept that employer's introduction."],
  ["Do I have to accept introductions?", "No. Every introduction is your choice. If you say no, the employer never sees your contact details."],
  ["Can I hide my profile from my current employer?", "Yes. In your profile, pick up to 10 companies from Alluride's Companies list, or add their websites. Those companies won't see your profile when they search on Alluride, and they're never told you hid from them."],
  ["Can employers see the jobs I've applied to?", "No. Your talent profile doesn't show which jobs you've applied to on Alluride."],
  ["Can I hide or delete my profile?", "Yes, anytime. Sign in with your email to hide your profile from search or delete it. Deleting removes your profile and resume from Alluride."],
  ["Can I fill in my profile from my resume?", "Yes. Upload a PDF or Word resume and click “Fill my profile from my resume”. Alluride uses AI (Anthropic's Claude) to suggest answers, only in empty boxes, and nothing is saved until you check it and click Save."],
  ["Do I need certifications or years of experience?", "No. Fill in what applies to you. Training like MMI, UTI, WyoTech, factory OEM courses or ASE helps employers find you, but it isn't required."],
  ["Can employers search profiles yet?", "Not yet. Employer search is opening soon. Create your profile now and we'll email you when it starts. Meanwhile you can browse motorcycle industry jobs and apply directly."],
  ["What do I need to join?", "Just your email address. We send you a sign-in link, so there's no password to remember. Then fill in your profile and save it."],
];

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};

export const metadata: Metadata = {
  title: "Create a Talent Profile | Get Found by Powersports Employers",
  description:
    "Create a free Alluride talent profile so motorcycle and powersports dealerships and brands can find you. You choose who gets your contact details, and you can hide or delete it anytime.",
  alternates: { canonical: "/talent" },
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function Notice({ searchParams }: { searchParams: PageProps<"/talent">["searchParams"] }) {
  const sp = await searchParams;
  if (one(sp.deleted)) {
    return <p role="status" className="mb-4 rounded-2xl bg-lime px-4 py-3 font-semibold text-navy">Your talent profile and resume were deleted.</p>;
  }
  return <TalentSignInForm error={one(sp.error) === "link" ? "That sign-in link didn't work or has expired. Request a new one." : undefined} />;
}

export default function TalentPage({ searchParams }: PageProps<"/talent">) {
  return (
    <>
      <div className="bg-lavender">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">Talent profile</p>
            <h1 className="mt-2 font-heading text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Let powersports employers find you
            </h1>
            <p className="mt-4 text-lg text-muted">
              Create a free profile with the work you want, your experience, the brands you know and where you are.
              Dealerships, brands and shops looking for people like you can then reach out, and you decide who gets your
              contact details.
            </p>
            <ul className="mt-6 space-y-2">
              <li>✓ Free, always</li>
              <li>✓ Your contact details and resume stay private until you accept an introduction</li>
              <li>✓ Hide or delete your profile anytime</li>
            </ul>
            <div className="mt-8 max-w-lg rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5 sm:p-8">
              <Suspense fallback={<TalentSignInForm />}>
                <Notice searchParams={searchParams} />
              </Suspense>
            </div>
          </div>
          <div aria-label="Example talent profiles" role="region">
            <TalentCardMock />
          </div>
        </div>
      </div>

      <section aria-labelledby="how-heading" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 id="how-heading" className="font-heading text-3xl font-extrabold tracking-tight">How it works</h2>
        <ol className="mt-6 grid gap-5 md:grid-cols-3">
          {[
            ["Create your profile", "Tell us the jobs you want, your experience, brands, location and training and certifications (MMI, UTI, WyoTech, factory OEM training, MSF RiderCoach, ASE or your own). Add your resume if you like. It takes about 3 minutes."],
            ["Employers search", "Powersports employers on Alluride will be able to search profiles. They see your first name, last initial, headline, experience and general area, never your contact details."],
            ["You choose", "When an employer wants to meet you, we email you. Say yes and we introduce you; say no and they never see your details."],
          ].map(([t, d], i) => (
            <li key={t} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
              <p className="font-heading text-3xl text-violet-ink">{i + 1}</p>
              <h3 className="mt-2 text-lg font-extrabold">{t}</h3>
              <p className="mt-2 text-muted">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="faq-heading" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <script type="application/ld+json" dangerouslySetInnerHTML={toJsonLdScript(FAQ_JSON_LD)} />
        <h2 id="faq-heading" className="font-heading text-3xl font-extrabold tracking-tight">Frequently asked questions</h2>
        <div className="mt-6 divide-y divide-navy/10 rounded-3xl bg-white shadow-sm ring-1 ring-navy/5">
          {FAQS.map(([q, a]) => (
            <details key={q} className="group px-6 py-1">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
                <h3 className="text-lg font-bold">{q}</h3>
                <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-lavender text-xl font-bold text-violet-ink transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-5 text-muted">{a}</p>
            </details>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted">
          More questions? See <Link href="/help" className="underline">Help &amp; FAQ</Link> or our{" "}
          <Link href="/privacy#talent" className="underline">Privacy policy</Link>, or{" "}
          <Link href="/talent/profile" className="font-bold underline">create your profile</Link>.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-6 lg:px-8">
        <p className="rounded-2xl bg-lavender px-5 py-4">
          <strong>Employer search is opening soon.</strong> Create your profile now so you&apos;re ready, and we&apos;ll email you when it
          starts. Meanwhile, <Link href="/jobs" className="font-bold underline">browse motorcycle industry jobs</Link> and apply
          directly.
        </p>
        <p className="mt-4 text-sm text-muted">
          See how we handle your information in our <Link href="/privacy#talent" className="underline">Privacy policy</Link>.
        </p>
      </section>
    </>
  );
}
