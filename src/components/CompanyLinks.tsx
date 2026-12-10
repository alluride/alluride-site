"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { fireConfetti } from "@/components/Confetti";
import { MarketingConsent } from "@/components/MarketingConsent";
import { companyLinks, sendLinksSignIn } from "@/app/companies/links-actions";

const pill = "rounded-full border-2 border-navy/15 px-5 py-2 font-semibold";
/** "Speed Addicts" → "Speed Addicts'", "Ducati" → "Ducati's" */
const possessive = (name: string) => (/s$/i.test(name) ? `${name}'` : `${name}'s`);
const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "");

/**
 * A company's careers/website/social links. Signed in: normal links. Signed out: the buttons are
 * blurred (the real addresses are never sent to the browser) and clicking opens a sign-in pop-up.
 */
export function CompanyLinks({ companySlug, companyName, labels }: { companySlug: string; companyName: string; labels: string[] }) {
  const [links, setLinks] = useState<{ label: string; href: string }[] | null>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    companyLinks(companySlug)
      .then((r) => { if (live) { setSignedIn(r.signedIn); setLinks(r.links); } })
      .catch(() => { if (live) setSignedIn(false); });
    return () => { live = false; };
  }, [companySlug]);

  if (labels.length === 0) return null;

  if (signedIn && links) {
    return (
      <>
        {links.map((b) => (
          <a key={b.label} href={b.href} target="_blank" rel="noopener nofollow" className={`${pill} hover:border-navy`} title={host(b.href)}>
            {b.label} <span aria-hidden="true">↗</span>
            <span className="sr-only"> for {companyName} (opens in a new tab)</span>
          </a>
        ))}
      </>
    );
  }

  const open = () => { setError(""); dialog.current?.showModal(); };

  return (
    <>
      <button
        type="button"
        onClick={open}
        disabled={signedIn === null}
        className="group relative flex flex-wrap gap-3 rounded-full text-left disabled:cursor-wait"
        aria-label={`Sign in to see ${possessive(companyName)} links: ${labels.join(", ")}`}
      >
        {labels.map((l) => (
          <span key={l} aria-hidden="true" className={`${pill} select-none blur-[3px]`}>
            {l} <span>↗</span>
          </span>
        ))}
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
          <span className="flex items-center gap-2 rounded-full bg-lime px-5 py-2.5 font-bold text-navy shadow-lg ring-2 ring-navy/10 transition group-hover:brightness-95">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            Sign in to see links
          </span>
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="links-dialog-title"
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-white p-0 text-navy shadow-2xl backdrop:bg-navy/60"
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2 id="links-dialog-title" className="font-heading text-2xl font-extrabold uppercase tracking-tight">
              Get the inside scoop! <span aria-hidden="true">🏍️ 🏁</span>
            </h2>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Close"
              className="-mr-2 -mt-1 rounded-full px-2 text-2xl leading-none text-muted hover:text-navy">×</button>
          </div>
          <p className="mt-2 text-muted">
            Explore {companyName}! See their jobs, website and social media all in one place.
          </p>

          {sent ? (
            <p role="status" className="mt-6 rounded-2xl bg-lavender px-4 py-3 font-semibold">
              Check your email! Click the link and you&apos;ll come right back here.
            </p>
          ) : (
            <form
              className="mt-6 space-y-3"
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                setError("");
                const form = e.currentTarget;
                const fd = new FormData(form);
                const r = await sendLinksSignIn(String(fd.get("email") ?? ""), companySlug, fd.get("marketing") === "yes");
                setBusy(false);
                if (r.ok) {
                  // Celebrate from the button, inside the pop-up so it shows on top
                  const btn = form.querySelector("button[type=submit]")?.getBoundingClientRect();
                  if (btn) fireConfetti(btn.left + btn.width / 2, btn.top + btn.height / 2, 90, dialog.current ?? undefined);
                  setSent(true);
                } else setError(r.message ?? "Please try again.");
              }}
            >
              <label htmlFor="links-email" className="block text-sm font-bold">Your email</label>
              <input id="links-email" name="email" type="email" required autoComplete="email" placeholder="Enter your email address"
                className="w-full rounded-full border-2 border-navy/15 bg-white px-4 py-3 outline-none focus:border-violet-ink" />
              <MarketingConsent id="links-marketing" />
              <button type="submit" disabled={busy} className="w-full rounded-full bg-lime px-5 py-3.5 text-lg font-bold text-navy hover:brightness-95 disabled:opacity-60">
                {busy ? "Sending…" : "Send me my sign-in link"}
              </button>
              <p className="text-center text-sm text-muted">No password needed! Just click the link in your email.</p>
              {error && <p role="alert" className="text-sm font-semibold text-red-800">{error}</p>}
            </form>
          )}

          <p className="mt-6 border-t border-navy/10 pt-4 text-center text-sm text-muted">
            Hiring? <Link href="/employer/sign-in" className="font-bold text-violet-ink underline">Employer sign in</Link>
          </p>
        </div>
      </dialog>
    </>
  );
}
