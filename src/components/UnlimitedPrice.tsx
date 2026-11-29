"use client";

import { useState } from "react";

const money = (n: number) => `$${n.toLocaleString("en-US")}`;

/** Unlimited plan price with a Billed monthly / Paid upfront toggle and the 12-month breakdown. */
export function UnlimitedPrice({ monthly, yearly }: { monthly: number; yearly: number }) {
  const [upfront, setUpfront] = useState(false);
  const yearOfMonthly = monthly * 12;
  const btn = (on: boolean) =>
    `rounded-full px-4 py-2 text-sm font-bold transition ${on ? "bg-navy text-white" : "text-navy hover:bg-white/60"}`;

  return (
    <div className="mt-5">
      <div role="radiogroup" aria-label="How to pay" className="inline-flex rounded-full bg-lavender p-1">
        <button type="button" role="radio" aria-checked={!upfront} onClick={() => setUpfront(false)} className={btn(!upfront)}>
          Billed monthly
        </button>
        <button type="button" role="radio" aria-checked={upfront} onClick={() => setUpfront(true)} className={btn(upfront)}>
          Paid upfront
        </button>
      </div>
      <p className="mt-4" aria-live="polite">
        <span className="font-heading text-5xl">{money(upfront ? yearly : monthly)}</span>{" "}
        <span className="text-sm">{upfront ? "/ year" : "/ month"}</span>
      </p>
      <p className="text-sm text-white/90">
        {upfront
          ? `${money(Math.round(yearly / 12))}/month, paid as ${money(yearly)} upfront for 12 months. Save ${money(yearOfMonthly - yearly)}.`
          : `${money(yearOfMonthly)} for 12 months, billed at ${money(monthly)}/month. Cancel any time.`}
      </p>
    </div>
  );
}
