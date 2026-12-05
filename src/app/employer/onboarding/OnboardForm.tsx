"use client";

import { useActionState } from "react";
import { createEmployer, type OnboardState } from "./actions";

const input = "mt-1.5 w-full rounded-2xl border-2 border-navy/15 bg-white px-4 py-3 font-normal outline-none focus:border-violet-ink";
const TYPES: [string, string][] = [
  ["dealership", "Dealership"], ["oem", "OEM brand / manufacturer"], ["parts", "Parts & accessories"], ["gear", "Riding gear & apparel"],
  ["distributor", "Distributor or retailer"], ["racing", "Racing team or track"], ["tours", "Tour, guide or rental company"], ["other", "Other powersports business"],
];

export function OnboardForm() {
  const [state, action, pending] = useActionState<OnboardState, FormData>(createEmployer, { status: "idle" });
  const v = state.values ?? {};
  return (
    <form action={action} className="space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5 sm:p-8">
      {state.status === "error" && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-800">{state.message}</p>}
      <label className="block font-semibold">Company name<input name="company_name" required defaultValue={v.company_name} className={input} /></label>
      <label className="block font-semibold">
        Company website <span className="font-normal text-muted">(optional)</span>
        <input name="website" defaultValue={v.website} placeholder="yourdealership.com" className={input} />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block font-semibold">
          What kind of company?
          <select name="category" defaultValue={v.category ?? "dealership"} className={input}>
            {TYPES.map(([val, l]) => <option key={val} value={val}>{l}</option>)}
          </select>
        </label>
        <label className="block font-semibold">City and state<input name="location" required defaultValue={v.location} placeholder="e.g. Denver, CO" className={input} /></label>
      </div>
      <label className="block font-semibold">
        Short description <span className="font-normal text-muted">(optional, shown on your company page)</span>
        <textarea name="description" rows={2} maxLength={300} defaultValue={v.description} className={input} />
      </label>
      <label className="block font-semibold">
        Logo <span className="font-normal text-muted">(optional, PNG/JPG/WebP up to 1 MB)</span>
        <input name="logo" type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="mt-1.5 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-lavender file:px-4 file:py-2 file:font-semibold" />
      </label>
      <button type="submit" disabled={pending} className="rounded-full bg-lime px-7 py-3.5 font-bold text-navy hover:brightness-95 disabled:opacity-60">
        {pending ? "Setting up…" : "Create my employer account"}
      </button>
    </form>
  );
}
