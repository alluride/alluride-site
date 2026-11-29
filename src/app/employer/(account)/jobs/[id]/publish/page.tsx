import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { canPostVolunteer, getEmployerContext, hasUnlimited } from "@/lib/employer";
import { PLANS, type PlanKey } from "@/lib/plans";
import { stripeReady } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/server";
import { startPublish } from "../../actions";
import { BillingChoice } from "@/components/BillingChoice";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata = { title: "Choose a plan" };

const ORDER: PlanKey[] = ["single", "featured", "extended", "unlimited"];

export default async function PublishPage({ params, searchParams }: PageProps<"/employer/jobs/[id]/publish">) {
  const ctx = await getEmployerContext();
  if (!ctx) redirect("/employer/sign-in");
  const { id } = await params;
  const sp = await searchParams;
  const { data: job } = await createAdminClient().from("jobs").select("id, title, status, employment_type").eq("id", id).eq("employer_id", ctx.employer.id).maybeSingle();
  if (!job) notFound();
  if (job.status === "active") redirect(`/employer/jobs/${id}`);
  const unlimited = hasUnlimited(ctx);

  if (job.employment_type === "Volunteer") {
    const ok = canPostVolunteer(ctx);
    return (
      <>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">Post a volunteer role · Step 2 of 2</p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Publish your volunteer role</h1>
        <p className="mt-2 text-muted">
          &quot;{job.title}&quot; is saved. <Link href={`/employer/jobs/${id}/edit`} className="font-semibold underline">Edit it</Link> first if you need to.
        </p>
        {ok ? (
          <form action={startPublish} className="mt-8 max-w-xl rounded-3xl bg-navy p-7 text-white">
            <input type="hidden" name="job_id" value={id} />
            <input type="hidden" name="plan" value="volunteer" />
            <h2 className="font-heading text-2xl font-bold">{PLANS.volunteer.name}</h2>
            <p className="mt-1 text-white/85">{PLANS.volunteer.blurb}</p>
            <p className="mt-4 font-heading text-4xl font-extrabold text-lime">Free</p>
            <ul className="mt-4 space-y-2 text-sm">{PLANS.volunteer.includes.map((i) => <li key={i}>✓ {i}</li>)}</ul>
            <button type="submit" className="mt-6 rounded-full bg-lime px-6 py-3 font-bold text-navy">Publish for free</button>
          </form>
        ) : (
          <p className="mt-8 max-w-xl rounded-3xl bg-lavender p-6">
            Free volunteer posts are for verified 501(c) nonprofits. <Link href="/contact" className="font-semibold underline">Contact us</Link> with
            your organization&apos;s EIN and we&apos;ll verify it, or <Link href={`/employer/jobs/${id}/edit`} className="font-semibold underline">change the job type</Link>.
          </p>
        )}
      </>
    );
  }

  return (
    <>
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">Post a job · Step 2 of 2</p>
      <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Choose how to publish</h1>
      <p className="mt-2 text-muted">
        &quot;{job.title}&quot; is saved. <Link href={`/employer/jobs/${id}/edit`} className="font-semibold underline">Edit it</Link> or pick a plan below.
      </p>
      {sp.canceled && <p className="mt-4 rounded-2xl bg-lavender px-4 py-3 font-semibold">Checkout was canceled. Nothing was charged; your listing is still saved.</p>}
      {!stripeReady() && (
        <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-800">
          Payments aren&apos;t connected yet (Stripe keys are missing), so checkout won&apos;t work in this preview.
        </p>
      )}

      {unlimited && (
        <form action={startPublish} className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-navy p-6 text-white">
          <input type="hidden" name="job_id" value={id} />
          <input type="hidden" name="plan" value="unlimited" />
          <p><strong className="text-lime">You&apos;re on Unlimited.</strong> Publish this job for 30 days at no extra cost.</p>
          <button type="submit" className="rounded-full bg-lime px-6 py-3 font-bold text-navy">Publish now</button>
        </form>
      )}

      <div className="mt-8 grid gap-5 lg:grid-cols-4">
        {ORDER.map((key) => {
          const p = PLANS[key];
          const highlight = key === "featured";
          return (
            <form key={key} action={startPublish} className={`flex flex-col rounded-3xl p-6 shadow-sm ${highlight ? "bg-navy text-white" : key === "unlimited" ? "bg-violet text-white" : "bg-white ring-1 ring-navy/5"}`}>
              <input type="hidden" name="job_id" value={id} />
              <input type="hidden" name="plan" value={key} />
              <h2 className="font-heading text-xl font-bold">{p.name}</h2>
              <p className={`mt-1 text-sm ${highlight ? "text-white/80" : key === "unlimited" ? "text-white/90" : "text-muted"}`}>{p.blurb}</p>
              <p className="mt-4"><span className={`font-heading text-4xl font-extrabold ${highlight ? "text-lime" : ""}`}>${p.price}</span> <span className="text-sm">{p.per}</span></p>
              <ul className="mt-4 flex-1 space-y-2 text-sm">
                {p.includes.map((i) => <li key={i}>✓ {i}</li>)}
              </ul>
              {key === "unlimited" && !unlimited && <BillingChoice />}
              <button
                type="submit"
                disabled={key === "unlimited" && unlimited}
                className={`mt-6 rounded-full px-5 py-3 font-bold disabled:opacity-50 ${highlight ? "bg-lime text-navy" : "bg-navy text-lime"}`}
              >
                {key === "unlimited" ? (unlimited ? "Active" : "Subscribe & publish") : `Pay $${p.price} & publish`}
              </button>
            </form>
          );
        })}
      </div>
      <p className="mt-6 text-sm text-muted">
        Secure payment by Stripe. See our <Link href="/employer-terms" className="underline">Employer terms &amp; refund policy</Link>.
        {!ctx.company?.employer_verified && " As a new employer, your first listings are checked by our team before going live, usually within one business day."}
      </p>
    </>
  );
}
