import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getEmployerContext, getUser } from "@/lib/employer";
import { OnboardForm } from "./OnboardForm";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata = { title: "Set up your company", robots: { index: false, follow: false } };

async function Gate() {
  const user = await getUser();
  if (!user) redirect("/employer/sign-in");
  if (await getEmployerContext()) redirect("/employer");
  return (
    <>
      <p className="mt-2 text-muted">Signed in as {user.email}</p>
      <div className="mt-8"><OnboardForm /></div>
    </>
  );
}

export default function OnboardingPage() {
  return (
    <div className="bg-lavender">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">Step 1 of 2</p>
        <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight">Tell us about your company</h1>
        <Suspense fallback={<p className="mt-6 font-semibold">Loading…</p>}>
          <Gate />
        </Suspense>
      </div>
    </div>
  );
}
