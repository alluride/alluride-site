"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

// The visitor's cookie choice, kept in their own browser for 12 months.
// Analytics.tsx reads the same key on page load so a saved choice applies before any page view is sent.
export const CONSENT_KEY = "alluride-consent";
export const OPEN_COOKIE_SETTINGS = "alluride:cookie-settings";
const TWELVE_MONTHS = 365 * 24 * 60 * 60 * 1000;

type Choice = "granted" | "denied";

function savedChoice(): Choice | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const { v, t } = JSON.parse(raw) as { v: Choice; t: number };
    if ((v !== "granted" && v !== "denied") || Date.now() - t > TWELVE_MONTHS) return null;
    return v;
  } catch {
    return null;
  }
}

/** Cookie notice: Accept all / Reject all (equal weight). Only Google Analytics is optional; Alluride runs no ads. */
export function CookieBanner() {
  const [open, setOpen] = useState(false);
  const acceptRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Read the saved choice after the first paint (localStorage only exists in the browser).
    const first = requestAnimationFrame(() => {
      if (!savedChoice()) setOpen(true);
    });
    const reopen = () => {
      setOpen(true);
      requestAnimationFrame(() => acceptRef.current?.focus());
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS, reopen);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener(OPEN_COOKIE_SETTINGS, reopen);
    };
  }, []);

  function choose(v: Choice) {
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify({ v, t: Date.now() }));
    } catch {
      // Private browsing or storage blocked: the choice still applies for this visit.
    }
    const w = window as unknown as { gtag?: (...args: unknown[]) => void };
    w.gtag?.("consent", "update", { analytics_storage: v });
    setOpen(false);
  }

  if (!open) return null;
  return (
    <section
      role="region"
      aria-labelledby="cookie-heading"
      className="cookie-in fixed inset-x-0 bottom-0 z-50 p-3 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:max-w-md sm:p-0"
    >
      <div className="rounded-3xl border-t-4 border-lime bg-navy p-6 text-white shadow-2xl shadow-black/40 ring-1 ring-white/25">
        <h2 id="cookie-heading" className="font-heading text-2xl uppercase tracking-wide">
          <span aria-hidden="true" className="mr-2 inline-block normal-case">🍪</span>
          Cookies on Alluride
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-white/85">
          We use a few cookies to keep you signed in and, if you allow it, Google Analytics to see how the site is used.
          No ads, and we never sell your data.{" "}
          <Link href="/privacy#cookies" className="font-bold text-white underline decoration-lime decoration-2 underline-offset-4">
            Privacy policy
          </Link>
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            ref={acceptRef}
            type="button"
            onClick={() => choose("granted")}
            className="rounded-full bg-lime px-5 py-3 font-bold text-navy hover:brightness-95"
          >
            Accept all
          </button>
          <button
            type="button"
            onClick={() => choose("denied")}
            className="rounded-full border-2 border-white px-5 py-3 font-bold text-white hover:bg-white hover:text-navy"
          >
            Reject all
          </button>
        </div>
      </div>
    </section>
  );
}

/** Footer link that reopens the cookie notice so visitors can change their choice. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS))}>
      Cookie settings
    </button>
  );
}
