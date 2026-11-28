import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CompanyLogo } from "@/components/CompanyLogo";
import { getEmployerContext, getUser, hasUnlimited } from "@/lib/employer";
import { createAuthClient } from "@/lib/supabase/auth";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata: Metadata = {
  title: { default: "Employer dashboard", template: "%s | Employer dashboard | Alluride" },
  robots: { index: false, follow: false },
};

async function signOut() {
  "use server";
  const supabase = await createAuthClient();
  await supabase.auth.signOut();
  redirect("/");
}

async function Gate({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (!user) redirect("/employer/sign-in");
  const ctx = await getEmployerContext();
  if (!ctx) redirect("/employer/onboarding");
  const c = ctx.company;
  return (
    <>
      <div className="bg-navy text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <CompanyLogo logoUrl={c?.logo_url} color={c?.logo_color === "lime" ? "lime" : "navy"} />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-lime">Employer dashboard</p>
              <p className="font-heading text-lg font-bold">
                {c?.company_name ?? ctx.employer.name}
                {hasUnlimited(ctx) && <span className="ml-2 rounded-full bg-lime px-2 py-0.5 align-middle text-xs text-navy">Unlimited</span>}
              </p>
            </div>
          </div>
          <nav aria-label="Employer" className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            <Link href="/employer" className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20">My jobs</Link>
            <Link href="/employer/company" className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20">Company</Link>
            <Link href="/employer/billing" className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20">Billing</Link>
            <Link href="/employer/jobs/new" className="rounded-full bg-lime px-4 py-2 text-navy hover:brightness-95">Post a job</Link>
            <form action={signOut}><button type="submit" className="rounded-full px-3 py-2 hover:bg-white/10">Sign out</button></form>
          </nav>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">{children}</div>
    </>
  );
}

export default function EmployerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[60vh] bg-sand">
      <Suspense fallback={<p className="p-10 text-center font-semibold">Loading your dashboard…</p>}>
        <Gate>{children}</Gate>
      </Suspense>
    </div>
  );
}
