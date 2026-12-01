import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TalentCardMock } from "@/components/TalentCardMock";
import { TalentSignInForm } from "./TalentSignInForm";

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
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.2fr_1fr] md:items-center lg:px-8">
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
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5 sm:p-8">
            <Suspense fallback={<TalentSignInForm />}>
              <Notice searchParams={searchParams} />
            </Suspense>
          </div>
        </div>
      </div>

      <section aria-labelledby="how-heading" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 id="how-heading" className="font-heading text-3xl font-extrabold tracking-tight">How it works</h2>
        <ol className="mt-6 grid gap-5 md:grid-cols-3">
          {[
            ["Create your profile", "Tell us the jobs you want, your experience, certifications, brands and location. Add your resume if you like. It takes about 3 minutes."],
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

      <section aria-labelledby="preview-heading" className="overflow-hidden bg-lavender/60 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 id="preview-heading" className="text-center font-heading text-3xl font-extrabold tracking-tight">What employers will see</h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-muted">
            Your profile card shows the work you want, your experience, brands and your training and certifications: MMI,
            UTI, WyoTech, factory (OEM) training, MSF RiderCoach, ASE and any others you add.
          </p>
          <div className="mt-10">
            <TalentCardMock />
          </div>
        </div>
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
