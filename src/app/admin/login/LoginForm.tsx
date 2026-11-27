"use client";

import { useActionState } from "react";
import { sendLoginLink, type LoginState } from "./actions";

export function LoginForm({ error }: { error?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(sendLoginLink, { status: "idle" });

  if (state.status === "sent") {
    return (
      <div role="status" className="rounded-2xl bg-lavender p-5">
        <p className="font-heading text-lg font-bold">Check your email</p>
        <p className="mt-1">
          If that address has admin access, a sign-in link is on its way. Open it in this same browser. The link
          works once and expires after an hour.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      {(state.status === "error" || error) && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-800">
          {state.message ?? error}
        </p>
      )}
      <div>
        <label htmlFor="email" className="font-semibold">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="mt-1.5 w-full rounded-2xl border-2 border-navy/15 bg-white px-4 py-3 outline-none focus:border-violet-ink"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-navy px-6 py-3.5 font-bold text-lime hover:bg-navy/90 disabled:opacity-60"
      >
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
    </form>
  );
}
