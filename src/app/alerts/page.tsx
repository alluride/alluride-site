import type { Metadata } from "next";
import Link from "next/link";
import { confirmAlerts, unsubscribeAlerts } from "./actions";

export const metadata: Metadata = { title: "Job alerts", robots: { index: false, follow: false } };
export const instant = false;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

const MESSAGES: Record<string, { title: string; body: string }> = {
  check: { title: "Check your email", body: "We sent you a confirmation link. Click it and your weekly job alerts are on." },
  already: { title: "You're already subscribed", body: "You'll keep getting one short email a week with new jobs." },
  invalid: { title: "That email didn't look right", body: "Please go back and try again with a full email address." },
  confirmed: { title: "You're in!", body: "Your job alerts are on. Watch for one short email a week with new motorcycle and powersports jobs." },
  expired: { title: "That link didn't work", body: "It may be old or already used. Sign up again from the home page to get a fresh link." },
  unsubscribed: { title: "You're unsubscribed", body: "You won't get any more job alerts from Alluride. Changed your mind? You can sign up again any time." },
};

export default async function AlertsPage({ searchParams }: PageProps<"/alerts">) {
  const sp = await searchParams;
  const confirmToken = one(sp.confirm);
  const unsubToken = one(sp.unsubscribe);
  const msg = MESSAGES[one(sp.status)];
  const btn = "mt-6 rounded-full bg-lime px-7 py-3.5 font-bold text-navy hover:brightness-95";

  return (
    <div className="bg-lavender">
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">Job alerts</p>
        {confirmToken ? (
          <>
            <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight">Confirm your job alerts</h1>
            <p className="mt-3 text-lg text-muted">One short email a week with new motorcycle and powersports jobs. Unsubscribe any time.</p>
            <form action={confirmAlerts}>
              <input type="hidden" name="token" value={confirmToken} />
              <button type="submit" className={btn}>Yes, send me job alerts</button>
            </form>
          </>
        ) : unsubToken ? (
          <>
            <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight">Unsubscribe from job alerts?</h1>
            <p className="mt-3 text-lg text-muted">You&apos;ll stop getting Alluride&apos;s weekly job emails.</p>
            <form action={unsubscribeAlerts}>
              <input type="hidden" name="token" value={unsubToken} />
              <button type="submit" className={btn}>Unsubscribe</button>
            </form>
          </>
        ) : (
          <>
            <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight">{msg?.title ?? "Job alerts"}</h1>
            <p className="mt-3 text-lg text-muted">{msg?.body ?? "Get new motorcycle and powersports jobs in your inbox, once a week."}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/jobs" className="rounded-full bg-lime px-7 py-3.5 font-bold text-navy">Browse jobs</Link>
              <Link href="/#newsletter" className="rounded-full border-2 border-navy px-7 py-3.5 font-bold hover:bg-navy hover:text-white">Back to sign-up</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
