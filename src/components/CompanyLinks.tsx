"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
              See {possessive(companyName)} links
            </h2>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Close"
              className="-mr-2 -mt-1 rounded-full px-2 text-2xl leading-none text-muted hover:text-navy">×</button>
          </div>
          <p className="mt-3 text-muted">
            Sign in free to see their {labels.map((l) => (l === "Careers page" || l === "Website" ? l.toLowerCase() : l)).join(", ").replace(/, ([^,]*)$/, " and $1")}.
          </p>

          {sent ? (
            <p role="status" className="mt-6 rounded-2xl bg-lavender px-4 py-3 font-semibold">
              Check your email: open the link we sent and you&apos;ll come right back here with the links unlocked.
            </p>
          ) : (
            <form
              className="mt-6 space-y-3"
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                setError("");
                const r = await sendLinksSignIn(String(new FormData(e.currentTarget).get("email") ?? ""), companySlug);
                setBusy(false);
                if (r.ok) setSent(true); else setError(r.message ?? "Please try again.");
              }}
            >
              <label htmlFor="links-email" className="block text-sm font-bold">Your email</label>
              <input id="links-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com"
                className="w-full rounded-full border-2 border-navy/15 bg-white px-4 py-3 outline-none focus:border-violet-ink" />
              <button type="submit" disabled={busy} className="w-full rounded-full bg-lime px-5 py-3 font-bold text-navy hover:brightness-95 disabled:opacity-60">
                {busy ? "Sending…" : "Email me a sign-in link"}
              </button>
              <p className="text-xs text-muted">No password needed. We&apos;ll email you a one-click sign-in link.</p>
              {error && <p role="alert" className="text-sm font-semibold text-red-800">{error}</p>}
            </form>
          )}

          <p className="mt-6 border-t border-navy/10 pt-4 text-sm text-muted">
            Hiring? <Link href="/employer/sign-in" className="font-bold text-violet-ink underline">Employer sign in</Link>
          </p>
        </div>
      </dialog>
    </>
  );
}
