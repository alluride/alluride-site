"use client";

import { useActionState } from "react";
import { MarketingConsent } from "@/components/MarketingConsent";
import { sendEmployerLink, type SignInState } from "./actions";

export function SignInForm({ next, error }: { next: string; error?: string }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(sendEmployerLink, { status: "idle" });
  if (state.status === "sent") {
    return (
      <div role="status" className="rounded-2xl bg-lavender p-5">
        <p className="font-heading text-lg font-bold">Check your email</p>
        <p className="mt-1">We sent you a sign-in link. Open it in this same browser. It works once and expires after an hour.</p>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      {(state.status === "error" || error) && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-800">{state.message ?? error}</p>
      )}
      <input type="hidden" name="next" value={next} />
      <label className="block font-semibold">
        Work email
        <input name="email" type="email" required autoComplete="email" className="mt-1.5 w-full rounded-2xl border-2 border-navy/15 bg-white px-4 py-3 font-normal outline-none focus:border-violet-ink" />
      </label>
      <MarketingConsent id="employer-marketing" />
      <button type="submit" disabled={pending} className="w-full rounded-full bg-lime px-6 py-3.5 font-bold text-navy hover:brightness-95 disabled:opacity-60">
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
    </form>
  );
}
