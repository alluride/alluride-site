import "server-only";
import Stripe from "stripe";
import { after } from "next/server";
import { notifyJobLive } from "./notify";
import { pingJobs } from "./indexnow";
import { createAdminClient } from "./supabase/server";
import { PLANS, type PlanKey } from "./plans";
import type { EmployerContext } from "./employer";

const DAY = 86_400_000;

export function stripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Stripe isn't connected yet: add STRIPE_SECRET_KEY to site/.env.local.");
  return new Stripe(key);
}

export const stripeReady = () => !!process.env.STRIPE_SECRET_KEY;

/** The employer's Stripe customer (created on first checkout). */
export async function ensureCustomer(ctx: EmployerContext) {
  if (ctx.employer.stripe_customer_id) return ctx.employer.stripe_customer_id;
  const customer = await stripe().customers.create({
    email: ctx.email,
    name: ctx.company?.company_name ?? ctx.employer.name,
    metadata: { employer_id: ctx.employer.id },
  });
  await createAdminClient().from("employers").update({ stripe_customer_id: customer.id }).eq("id", ctx.employer.id);
  return customer.id;
}

/** Stripe Checkout for one job listing (Single, Featured or 120-day). */
export async function checkoutForJob(ctx: EmployerContext, jobId: string, plan: "single" | "featured" | "extended", origin: string) {
  const p = PLANS[plan];
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    customer: await ensureCustomer(ctx),
    line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: p.price * 100, product_data: { name: `Alluride ${p.name}` } } }],
    metadata: { kind: "job", plan, job_id: jobId, employer_id: ctx.employer.id },
    // Stripe emails the receipt (live mode) and keeps an invoice in the employer's billing history
    payment_intent_data: { receipt_email: ctx.email || undefined },
    invoice_creation: { enabled: true },
    success_url: `${origin}/employer/checkout/done?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/employer/jobs/${jobId}/publish?canceled=1`,
  });
  return session.url!;
}

/** Stripe Checkout for the Unlimited subscription: billed monthly, or 12 months paid upfront (renews yearly). */
export async function checkoutForUnlimited(ctx: EmployerContext, origin: string, jobId?: string, billing: "monthly" | "yearly" = "monthly") {
  const p = PLANS.unlimited;
  const yearly = billing === "yearly" && !!p.yearlyPrice;
  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    customer: await ensureCustomer(ctx),
    line_items: [{
      quantity: 1,
      price_data: yearly
        ? { currency: "usd", unit_amount: p.yearlyPrice! * 100, recurring: { interval: "year" }, product_data: { name: "Alluride Unlimited (one location), paid yearly" } }
        : { currency: "usd", unit_amount: p.price * 100, recurring: { interval: "month" }, product_data: { name: "Alluride Unlimited (one location)" } },
    }],
    metadata: { kind: "unlimited", billing: yearly ? "yearly" : "monthly", employer_id: ctx.employer.id, job_id: jobId ?? "" },
    subscription_data: { metadata: { employer_id: ctx.employer.id } },
    success_url: `${origin}/employer/checkout/done?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/employer/billing?canceled=1`,
  });
  return session.url!;
}

/**
 * Puts a job live for its plan's length (and featured, if Featured). Jobs from employers Eric hasn't
 * verified yet go to his Jobs → Waiting tab instead, so nobody can post as a company they aren't.
 */
export async function publishJob(jobId: string, plan: PlanKey) {
  const p = PLANS[plan];
  const now = Date.now();
  const db = createAdminClient();
  // The employer's company (found through the employer, since confidential jobs have no public company link)
  const { data: job } = await db.from("jobs").select("source_id, employer_id").eq("id", jobId).maybeSingle();
  const { data: employer } = job?.employer_id
    ? await db.from("employers").select("company_id").eq("id", job.employer_id).maybeSingle()
    : { data: null };
  const companyId = employer?.company_id ?? job?.source_id;
  const { data: company } = companyId
    ? await db.from("employer_sources").select("employer_verified").eq("id", companyId).maybeSingle()
    : { data: null };
  await db
    .from("jobs")
    .update({
      status: company?.employer_verified ? "active" : "review",
      plan,
      date_posted: new Date(now).toISOString(),
      valid_through: new Date(now + p.days * DAY).toISOString(),
      featured_until: p.featuredDays ? new Date(now + p.featuredDays * DAY).toISOString() : null,
    })
    .eq("id", jobId);
  // "Your job is live" email (only sends if it went live, not if it's waiting for Eric's check)
  after(() => notifyJobLive(jobId));
  if (company?.employer_verified) after(() => pingJobs([jobId])); // live now: tell Bing & co.
}

/** Copies a Stripe subscription's state onto the employer. */
export async function syncSubscription(sub: Stripe.Subscription) {
  const employerId = sub.metadata?.employer_id;
  if (!employerId) return;
  const end = sub.items?.data?.[0]?.current_period_end;
  await createAdminClient()
    .from("employers")
    .update({
      subscription_id: sub.id,
      subscription_status: sub.status,
      subscription_period_end: end ? new Date(end * 1000).toISOString() : null,
    })
    .eq("id", employerId);
}

/**
 * Applies a completed Checkout (job payment or Unlimited subscription). Safe to run more than once:
 * the payments table only accepts each Checkout session once.
 */
export async function fulfillCheckout(sessionId: string) {
  const s = await stripe().checkout.sessions.retrieve(sessionId, { expand: ["subscription"] });
  const paid = s.payment_status === "paid" || s.status === "complete";
  if (!paid) return { ok: false as const, reason: "not_paid" };
  const md = s.metadata ?? {};
  const employerId = md.employer_id;
  if (!employerId) return { ok: false as const, reason: "no_employer" };

  const db = createAdminClient();
  const isUnlimited = md.kind === "unlimited";
  const plan = (isUnlimited ? "unlimited" : md.plan) as PlanKey;
  const { error } = await db.from("payments").insert({
    employer_id: employerId,
    job_id: md.job_id || null,
    plan,
    amount_cents: s.amount_total ?? PLANS[plan].price * 100,
    stripe_session_id: s.id,
    stripe_payment_intent: typeof s.payment_intent === "string" ? s.payment_intent : null,
    stripe_subscription_id: typeof s.subscription === "string" ? s.subscription : s.subscription?.id ?? null,
  });
  const firstTime = !error; // duplicate session id = already fulfilled

  if (isUnlimited && s.subscription && typeof s.subscription !== "string") await syncSubscription(s.subscription);
  if (firstTime && md.job_id) await publishJob(md.job_id, plan);
  return { ok: true as const, jobId: md.job_id || null, plan };
}
