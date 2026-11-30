import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getEmployerContext, hasUnlimited } from "@/lib/employer";
import { PLANS } from "@/lib/plans";
import { checkoutForUnlimited, stripe, stripeReady, syncSubscription } from "@/lib/stripe";
import { BillingChoice } from "@/components/BillingChoice";
import { ConfettiBurst } from "@/components/Confetti";
import { createAdminClient } from "@/lib/supabase/server";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata = { title: "Billing" };

async function origin() {
  const h = await headers();
  return h.get("origin") ?? `http://${h.get("host")}`;
}

async function subscribe(fd: FormData) {
  "use server";
  const ctx = await getEmployerContext();
  if (!ctx) redirect("/employer/sign-in");
  redirect(await checkoutForUnlimited(ctx, await origin(), undefined, fd.get("billing") === "yearly" ? "yearly" : "monthly"));
}

/** Stripe's own billing page: cards, invoices and cancelling Unlimited. */
async function openPortal() {
  "use server";
  const ctx = await getEmployerContext();
  if (!ctx?.employer.stripe_customer_id) redirect("/employer/billing");
  const session = await stripe().billingPortal.sessions.create({
    customer: ctx.employer.stripe_customer_id,
    return_url: `${await origin()}/employer/billing`,
  });
  redirect(session.url);
}

const PLAN_NAMES: Record<string, string> = { single: "Single Post", featured: "Featured Post", extended: "120-Day Post", unlimited: "Unlimited" };

export default async function BillingPage({ searchParams }: PageProps<"/employer/billing">) {
  let ctx = await getEmployerContext();
  if (!ctx) redirect("/employer/sign-in");
  const sp = await searchParams;

  // Keep the subscription status fresh (covers renewals and cancellations even without the webhook)
  if (ctx.employer.subscription_id && stripeReady()) {
    try {
      await syncSubscription(await stripe().subscriptions.retrieve(ctx.employer.subscription_id));
      ctx = (await getEmployerContext())!;
    } catch {
      // Stripe unavailable: show what we have
    }
  }
  const active = hasUnlimited(ctx);
  const { data: payments } = await createAdminClient()
    .from("payments")
    .select("id, plan, amount_cents, created_at, job:jobs(title)")
    .eq("employer_id", ctx.employer.id)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <>
      <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Billing</h1>
      {sp.subscribed && <p className="mt-4 rounded-2xl bg-lime px-4 py-3 font-semibold"><ConfettiBurst clearParam="subscribed" />✓ You&apos;re subscribed to Unlimited. Post as many jobs as you need.</p>}
      {sp.problem && <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-800">We couldn&apos;t confirm that payment yet. If you were charged, it will show up here within a few minutes; otherwise contact us.</p>}
      {sp.canceled && <p className="mt-4 rounded-2xl bg-lavender px-4 py-3 font-semibold">Checkout was canceled. Nothing was charged.</p>}

      <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
        <h2 className="font-heading text-xl font-bold">Your plan</h2>
        {active ? (
          <p className="mt-2">
            <strong>Unlimited</strong> (one location).{" "}
            {ctx.employer.subscription_period_end && <>Renews or ends on {new Date(ctx.employer.subscription_period_end).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}.</>}
          </p>
        ) : (
          <p className="mt-2">
            Pay per listing. Hiring often? Unlimited is ${PLANS.unlimited.price}/month, or ${PLANS.unlimited.yearlyPrice?.toLocaleString("en-US")}/year paid upfront, for unlimited 30-day listings at one location.
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          {!active && (
            <form action={subscribe} className="w-full max-w-md">
              <BillingChoice tone="light" />
              <button type="submit" disabled={!stripeReady()} className="mt-5 rounded-full bg-lime px-6 py-3 font-bold text-navy disabled:opacity-50">Subscribe to Unlimited</button>
            </form>
          )}
          {ctx.employer.stripe_customer_id && (
            <form action={openPortal}>
              <button type="submit" className="rounded-full border-2 border-navy px-6 py-2.5 font-bold hover:bg-navy hover:text-white">
                Manage cards, invoices &amp; subscription
              </button>
            </form>
          )}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-heading text-xl font-bold">Payment history</h2>
        {payments && payments.length > 0 ? (
          <div className="mt-4 overflow-x-auto rounded-3xl bg-white shadow-sm ring-1 ring-navy/5">
            <table className="w-full text-left text-sm">
              <thead className="bg-lavender"><tr><th className="px-5 py-3">Date</th><th className="px-5 py-3">Plan</th><th className="px-5 py-3">Job</th><th className="px-5 py-3 text-right">Amount</th></tr></thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-t border-navy/10">
                    <td className="px-5 py-3">{new Date(p.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td>
                    <td className="px-5 py-3">{PLAN_NAMES[p.plan]}</td>
                    <td className="px-5 py-3">{(p.job as unknown as { title: string } | null)?.title ?? "—"}</td>
                    <td className="px-5 py-3 text-right">${(p.amount_cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-muted">No payments yet. Receipts are also emailed by Stripe.</p>
        )}
      </section>
    </>
  );
}
