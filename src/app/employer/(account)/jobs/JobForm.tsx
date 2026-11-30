"use client";

import { useActionState, useState } from "react";
import { CategoryOptions } from "@/components/CategoryOptions";
import { saveJob, type JobFormState } from "./actions";

const input = "mt-1.5 w-full rounded-2xl border-2 border-navy/15 bg-white px-4 py-3 font-normal outline-none focus:border-violet-ink";
const hint = "block text-sm font-normal text-muted";

export type JobFormValues = Partial<Record<
  "id" | "title" | "job_category" | "employment_type" | "workplace" | "city" | "state" | "postal_code" | "salary_min" | "salary_max" |
  "salary_unit" | "level" | "level_key" | "summary" | "responsibilities" | "requirements" | "benefits" | "tags" | "confidential",
  string
>>;

export function JobForm({ initial = {}, submitLabel, canVolunteer = false }: { initial?: JobFormValues; submitLabel: string; canVolunteer?: boolean }) {
  const [state, action, pending] = useActionState<JobFormState, FormData>(saveJob, { status: "idle" });
  const v: JobFormValues = { ...initial, ...(state.values ?? {}) };
  const [workplace, setWorkplace] = useState(v.workplace ?? "On-site");

  return (
    <form action={action} className="space-y-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5 sm:p-8">
      {state.status === "error" && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-800">{state.message}</p>}
      {v.id && <input type="hidden" name="id" value={v.id} />}

      <fieldset className="space-y-5">
        <legend className="font-heading text-xl font-bold">The job</legend>
        <label className="block font-semibold">Job title<input name="title" required defaultValue={v.title} placeholder="e.g. Service Advisor" className={input} /></label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block font-semibold">
            Category
            <select name="job_category" required defaultValue={v.job_category ?? ""} className={input}>
              <option value="" disabled>Choose a category</option>
              <CategoryOptions />
            </select>
          </label>
          <label className="block font-semibold">
            Job type
            <select name="employment_type" defaultValue={v.employment_type ?? "Full-time"} className={input}>
              <option>Full-time</option><option>Part-time</option><option>Seasonal</option>
              {(canVolunteer || v.employment_type === "Volunteer") && <option value="Volunteer">Volunteer (unpaid, free to post)</option>}
            </select>
          </label>
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="font-heading text-xl font-bold">Where</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Workplace">
          {["On-site", "Hybrid", "Remote"].map((w) => (
            <label key={w} className={`cursor-pointer rounded-full border-2 px-4 py-2 font-semibold ${workplace === w ? "border-navy bg-navy text-white" : "border-navy/20"}`}>
              <input type="radio" name="workplace" value={w} checked={workplace === w} onChange={() => setWorkplace(w)} className="sr-only" />
              {w}
            </label>
          ))}
        </div>
        {workplace !== "Remote" && (
          <>
          <div className="grid gap-5 sm:grid-cols-[1fr_100px_140px]">
            <label className="block font-semibold">City<input name="city" defaultValue={v.city} className={input} /></label>
            <label className="block font-semibold">State<input name="state" maxLength={2} defaultValue={v.state} placeholder="CO" className={`${input} uppercase`} /></label>
            <label className="block font-semibold">ZIP code <span className="font-normal text-muted">(optional)</span><input name="postal_code" inputMode="numeric" autoComplete="postal-code" maxLength={10} defaultValue={v.postal_code} placeholder="80202" className={input} /></label>
          </div>
          <p className={hint}>Adding the ZIP code helps your job show up when people nearby search Google for jobs near them.</p>
          </>
        )}
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="font-heading text-xl font-bold">Pay and experience</legend>
        <p className={hint}>Listings with pay get more applicants, and some states require it.</p>
        <div className="grid gap-5 sm:grid-cols-3">
          <label className="block font-semibold">Lowest pay<input name="salary_min" inputMode="decimal" defaultValue={v.salary_min} placeholder="e.g. 25" className={input} /></label>
          <label className="block font-semibold">Highest pay<input name="salary_max" inputMode="decimal" defaultValue={v.salary_max} placeholder="e.g. 35" className={input} /></label>
          <label className="block font-semibold">
            Per
            <select name="salary_unit" defaultValue={v.salary_unit ?? "HOUR"} className={input}>
              <option value="HOUR">Hour</option><option value="YEAR">Year</option>
            </select>
          </label>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block font-semibold">
            Experience level
            <select name="level_key" defaultValue={v.level_key ?? ""} className={input}>
              <option value="">Not specified</option><option value="entry">Entry level</option><option value="mid">Mid level</option><option value="senior">Senior</option>
            </select>
          </label>
          <label className="block font-semibold">Experience wanted <span className="font-normal text-muted">(optional)</span><input name="level" defaultValue={v.level} placeholder="e.g. 2–4 years" className={input} /></label>
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="font-heading text-xl font-bold">Description</legend>
        <label className="block font-semibold">
          Summary
          <span className={hint}>Two or three sentences about the role and why it&apos;s a great place to work.</span>
          <textarea name="summary" rows={4} required defaultValue={v.summary} className={input} />
        </label>
        <label className="block font-semibold">
          What they&apos;ll do <span className={hint}>One per line</span>
          <textarea name="responsibilities" rows={5} defaultValue={v.responsibilities} className={input} />
        </label>
        <label className="block font-semibold">
          What they need <span className={hint}>One per line</span>
          <textarea name="requirements" rows={5} defaultValue={v.requirements} className={input} />
        </label>
        <label className="block font-semibold">
          Benefits <span className={hint}>One per line (optional)</span>
          <textarea name="benefits" rows={4} defaultValue={v.benefits} className={input} />
        </label>
        <label className="block font-semibold">
          Skill tags <span className={hint}>Up to 3, separated by commas (e.g. Diagnostics, Flat rate, Harley-Davidson)</span>
          <input name="tags" defaultValue={v.tags} className={input} />
        </label>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-heading text-xl font-bold">Privacy</legend>
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-navy/15 p-4">
          <input type="checkbox" name="confidential" defaultChecked={v.confidential === "on"} className="mt-1 h-5 w-5 shrink-0 accent-violet" />
          <span>
            <span className="block font-semibold">Post confidentially: hide our company name and logo</span>
            <span className={hint}>
              The listing shows &ldquo;Confidential company&rdquo; and your type of business instead. Applicants still apply on Alluride,
              and you see them in your dashboard as usual. Leave your company name out of the description too. Free on every plan.
            </span>
          </span>
        </label>
      </fieldset>

      <button type="submit" disabled={pending} className="rounded-full bg-lime px-7 py-3.5 font-bold text-navy hover:brightness-95 disabled:opacity-60">
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
