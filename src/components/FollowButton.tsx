"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { MarketingConsent } from "@/components/MarketingConsent";
import { myFollows, sendFollowLink, toggleFollow } from "@/app/companies/follow-actions";

// One request per page load for "who is signed in + what do they follow", shared by every button.
type State = { signedIn: boolean; ids: Set<string> } | null;
let state: State = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
function load() {
  loading ??= myFollows()
    .then((r) => { state = { signedIn: r.signedIn, ids: new Set(r.ids) }; })
    .catch(() => { state = { signedIn: false, ids: new Set() }; })
    .finally(emit);
  return loading;
}
const subscribe = (l: () => void) => { listeners.add(l); void load(); return () => listeners.delete(l); };

const base = "rounded-full font-bold transition disabled:opacity-60";

/**
 * Follow a company. Signed out: on a company page it asks for an email and sends a sign-in link that
 * brings them back already following; on a card it opens the company page to do that.
 */
export function FollowButton({ companyId, companySlug, companyName, compact = false }: {
  companyId: string; companySlug: string; companyName: string; compact?: boolean;
}) {
  const s = useSyncExternalStore(subscribe, () => state, () => null);
  const router = useRouter();
  const params = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const following = !!s?.ids.has(companyId);

  async function set(follow: boolean) {
    setBusy(true);
    const r = await toggleFollow(companyId, follow);
    if (r.ok && state) {
      const ids = new Set(state.ids);
      if (follow) ids.add(companyId); else ids.delete(companyId);
      state = { ...state, ids };
      emit();
    }
    setBusy(false);
  }

  // Back from the emailed link (?follow=1): follow automatically, or open the email box if still signed out
  const wantsFollow = !compact && params.get("follow") === "1";
  useEffect(() => {
    if (!wantsFollow || !s) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("follow");
    window.history.replaceState(window.history.state, "", url);
    if (s.signedIn) {
      if (!s.ids.has(companyId)) void toggleFollow(companyId, true).then((r) => {
        if (r.ok && state) { state = { ...state, ids: new Set([...state.ids, companyId]) }; emit(); }
      });
    } else {
      requestAnimationFrame(() => setAsking(true));
    }
  }, [wantsFollow, s, companyId]);

  const size = compact ? "px-3.5 py-1.5 text-sm" : "px-5 py-2.5";
  if (!s) return <span className={`${base} ${size} inline-block border-2 border-navy/15 text-muted`} aria-hidden="true">Follow</span>;

  if (asking && !s.signedIn) {
    return sent ? (
      <p role="status" className="rounded-2xl bg-lavender px-4 py-3 text-sm font-semibold">
        Check your email: open the link to finish following {companyName}.
      </p>
    ) : (
      <form
        className="flex w-full flex-wrap items-center gap-2 sm:w-auto"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          const fd = new FormData(e.currentTarget);
          const r = await sendFollowLink(String(fd.get("email") ?? ""), companySlug, fd.get("marketing") === "yes");
          setBusy(false);
          if (r.ok) setSent(true); else setError(r.message ?? "Please try again.");
        }}
      >
        <label className="sr-only" htmlFor={`follow-email-${companyId}`}>Your email</label>
        <input id={`follow-email-${companyId}`} name="email" type="email" required autoComplete="email" autoFocus placeholder="Your email"
          className="min-w-0 flex-1 rounded-full border-2 border-navy/15 bg-white px-4 py-2.5 outline-none focus:border-violet-ink" />
        <button type="submit" disabled={busy} className={`${base} bg-navy px-5 py-2.5 text-lime`}>{busy ? "Sending…" : "Follow"}</button>
        <p className="w-full text-xs text-muted">
          We&apos;ll email you a sign-in link (no password), then email you when {companyName} posts a job.
        </p>
        <div className="w-full"><MarketingConsent id={`follow-marketing-${companyId}`} /></div>
        {error && <p role="alert" className="w-full text-sm font-semibold text-red-800">{error}</p>}
      </form>
    );
  }

  return (
    <button
      type="button"
      disabled={busy}
      aria-pressed={following}
      aria-label={following ? `Following ${companyName}. Click to unfollow` : `Follow ${companyName}`}
      onClick={() => {
        if (!s.signedIn) {
          if (compact) router.push(`/companies/${companySlug}?follow=1`);
          else setAsking(true);
          return;
        }
        void set(!following);
      }}
      className={`${base} ${size} ${following ? "bg-navy text-lime hover:bg-navy/90" : "border-2 border-navy bg-white text-navy hover:bg-navy hover:text-white"}`}
    >
      {following ? "✓ Following" : "+ Follow"}
    </button>
  );
}
