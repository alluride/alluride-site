import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SignInForm } from "./SignInForm";

export const metadata: Metadata = {
  title: "Employer sign in",
  description: "Sign in to post jobs on Alluride and see your applicants.",
  robots: { index: false, follow: true },
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function Form({ searchParams }: { searchParams: PageProps<"/employer/sign-in">["searchParams"] }) {
  const sp = await searchParams;
  const next = one(sp.next) || "/employer";
  return <SignInForm next={next} error={one(sp.error) === "link" ? "That sign-in link didn't work or has expired. Request a new one." : undefined} />;
}

export default function EmployerSignInPage({ searchParams }: PageProps<"/employer/sign-in">) {
  return (
    <div className="bg-lavender">
      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-16 md:grid-cols-2 md:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">For employers</p>
          <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight">Sign in to hire on Alluride</h1>
          <p className="mt-3 text-lg text-muted">
            New here? Just enter your work email. Your account is created automatically. No password needed.
          </p>
          <ul className="mt-6 space-y-2">
            <li>✓ Post jobs in minutes</li>
            <li>✓ Applications delivered to your dashboard</li>
            <li>✓ Your listings in Google&apos;s job search</li>
          </ul>
          <p className="mt-6 text-sm text-muted">
            See <Link href="/for-employers#pricing" className="font-semibold underline">pricing</Link>. Looking for a job instead?{" "}
            <Link href="/jobs" className="font-semibold underline">Browse jobs</Link>; no account needed.
          </p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5 sm:p-8">
          <Suspense fallback={<SignInForm next="/employer" />}>
            <Form searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
