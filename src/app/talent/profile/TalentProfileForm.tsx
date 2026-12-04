"use client";

import { startTransition, useActionState } from "react";
import { CATEGORIES_BY_GROUP } from "@/lib/job-categories";
import { AVAILABILITY, CERTIFICATIONS, TALENT_CONSENT_TEXT } from "@/lib/talent-fields";
import { saveTalentProfile, type TalentFormState } from "../actions";
import { ResumeFill } from "./ResumeFill";
import { HideCompanies } from "./HideCompanies";
import type { HideableCompany } from "@/lib/talent";

const input = "mt-1.5 w-full rounded-2xl border-2 border-navy/15 bg-white px-4 py-3 font-normal outline-none focus:border-violet-ink";
const hint = "block text-sm font-normal text-muted";

export type TalentInitial = {
  full_name: string; phone: string; headline: string; roles: string[]; years_experience: string;
  city: string; state: string; postal_code: string; willing_to_relocate: boolean; brands: string;
  certifications: string[]; other_certifications: string; has_endorsement: string; has_own_tools: string;
  availability: string; pay_min: string; pay_unit: string; resume_filename: string | null;
  skills: string; summary: string; summary_approved: boolean; wants_next: string;
  other_role: string; profile_link: string;
  hidden_company_ids: string[]; hidden_domains: string;
};

function YesNo({ name, label, value }: { name: string; label: string; value: string }) {
  return (
    <fieldset>
      <legend className="font-semibold">{label}</legend>
      <div className="mt-2 flex gap-5">
        {[["yes", "Yes"], ["no", "No"]].map(([v, l]) => (
          <label key={v} className="flex items-center gap-2">
            <input type="radio" name={name} value={v} defaultChecked={value === v} className="h-5 w-5 accent-navy" /> {l}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function TalentProfileForm({ initial, isNew, companies }: { initial: TalentInitial; isNew: boolean; companies: HideableCompany[] }) {
  const [state, action, pending] = useActionState<TalentFormState, FormData>(saveTalentProfile, { status: "idle" });
  const v = initial;
  return (
    // Submitted by hand (not <form action>) so React doesn't clear what the person typed when a save fails.
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
      className="space-y-8"
    >
      {state.status === "error" && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-800">{state.message}</p>}
      {state.status === "ok" && <p role="status" className="rounded-2xl bg-lime px-4 py-3 font-semibold text-navy">✓ {state.message}</p>}

      <input type="hidden" name="ai_filled" defaultValue="0" />
      <section className="space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
        <h2 className="font-heading text-xl font-bold">Start with your resume <span className="font-normal text-muted">(optional)</span></h2>
        <label className="block font-semibold">
          Resume file
          <span className={hint}>{v.resume_filename ? `Current: ${v.resume_filename}. Upload a new one to replace it.` : "PDF or Word, up to 4 MB. Only shared after you accept an introduction."}</span>
          <input name="resume" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="mt-1.5 block w-full rounded-2xl border-2 border-dashed border-navy/25 bg-sand px-4 py-4 file:mr-4 file:rounded-full file:border-0 file:bg-navy file:px-4 file:py-2 file:font-bold file:text-lime" />
        </label>
        <ResumeFill hasSavedResume={Boolean(v.resume_filename)} />
      </section>

      <section className="space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
        <h2 className="font-heading text-xl font-bold">About you</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block font-semibold">Full name<input name="full_name" required defaultValue={v.full_name} autoComplete="name" className={input} /></label>
          <label className="block font-semibold">Phone <span className="font-normal text-muted">(optional)</span><input name="phone" type="tel" defaultValue={v.phone} autoComplete="tel" className={input} /></label>
        </div>
        <label className="block font-semibold">
          Headline <span className="font-normal text-muted">(optional)</span>
          <span className={hint}>One line employers see first, e.g. &ldquo;Harley-Davidson certified tech, 6 years in dealership service&rdquo;</span>
          <input name="headline" maxLength={140} defaultValue={v.headline} className={input} />
        </label>
        <div className="grid gap-5 sm:grid-cols-[1fr_100px_140px]">
          <label className="block font-semibold">City<input name="city" required defaultValue={v.city} autoComplete="address-level2" className={input} /></label>
          <label className="block font-semibold">State<input name="state" required maxLength={2} defaultValue={v.state} placeholder="CO" className={`${input} uppercase`} /></label>
          <label className="block font-semibold">ZIP <span className="font-normal text-muted">(optional)</span><input name="postal_code" inputMode="numeric" maxLength={5} defaultValue={v.postal_code} autoComplete="postal-code" className={input} /></label>
        </div>
        <label className="flex items-center gap-3 font-semibold">
          <input type="checkbox" name="willing_to_relocate" defaultChecked={v.willing_to_relocate} className="h-5 w-5 accent-navy" />
          I&apos;m open to moving for the right job
        </label>
        <label className="block font-semibold">
          Link <span className="font-normal text-muted">(optional)</span>
          <span className={hint}>LinkedIn, portfolio or social media. Like your phone and email, it&apos;s only shared after you accept an introduction.</span>
          <input name="profile_link" type="text" inputMode="url" maxLength={300} defaultValue={v.profile_link} placeholder="linkedin.com/in/your-name" autoComplete="url" className={input} />
        </label>
      </section>

      <section className="space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
        <h2 className="font-heading text-xl font-bold">The work you want</h2>
        <fieldset>
          <legend className="font-semibold">Jobs you want <span className="font-normal text-muted">(pick up to 5)</span></legend>
          <div className="mt-3 space-y-2">
            {CATEGORIES_BY_GROUP.map((g) => (
              <details key={g.group} open={g.categories.some((c) => v.roles.includes(c.slug))} className="rounded-2xl bg-sand px-4 py-3">
                <summary className="cursor-pointer font-semibold">{g.label}</summary>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {g.categories.map((c) => (
                    <label key={c.slug} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" name="roles" value={c.slug} defaultChecked={v.roles.includes(c.slug)} className="h-4 w-4 accent-navy" />
                      {c.name}
                    </label>
                  ))}
                </div>
              </details>
            ))}
            <details open={Boolean(v.other_role)} className="rounded-2xl bg-sand px-4 py-3">
              <summary className="cursor-pointer font-semibold">Other</summary>
              <label className="mt-3 block text-sm font-semibold">
                A job that isn&apos;t on the list
                <span className={hint}>e.g. &ldquo;Dyno tuner&rdquo; or &ldquo;Race team mechanic&rdquo;. Counts as one of your 5.</span>
                <input name="other_role" maxLength={80} defaultValue={v.other_role} className={input} />
              </label>
            </details>
          </div>
        </fieldset>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block font-semibold">
            When could you start?
            <select name="availability" defaultValue={v.availability} className={input}>
              <option value="">Choose one</option>
              {Object.entries(AVAILABILITY).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </label>
          <div className="grid grid-cols-[1fr_130px] gap-3">
            <label className="block font-semibold">Lowest pay you&apos;d take <span className="font-normal text-muted">(optional)</span><input name="pay_min" inputMode="decimal" defaultValue={v.pay_min} placeholder="25" className={input} /></label>
            <label className="block font-semibold">Per
              <select name="pay_unit" defaultValue={v.pay_unit || "HOUR"} className={input}>
                <option value="HOUR">hour</option>
                <option value="YEAR">year</option>
              </select>
            </label>
          </div>
        </div>
        <p className={hint}>Pay is only used to match you with jobs. Employers won&apos;t see the exact number.</p>
        <label className="block font-semibold">
          What do you want next? <span className="font-normal text-muted">(optional)</span>
          <span className={hint}>In your own words, e.g. &ldquo;Move up to service manager at a bigger dealership&rdquo;</span>
          <input name="wants_next" maxLength={200} defaultValue={v.wants_next} className={input} />
        </label>
      </section>

      <section className="space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
        <h2 className="font-heading text-xl font-bold">Experience &amp; skills</h2>
        <label className="block font-semibold sm:w-60">Years in the industry<input name="years_experience" inputMode="numeric" maxLength={2} defaultValue={v.years_experience} className={input} /></label>
        <label className="block font-semibold">
          Brands you&apos;ve worked with <span className="font-normal text-muted">(optional)</span>
          <span className={hint}>Separate with commas, e.g. Harley-Davidson, Polaris, Can-Am</span>
          <input name="brands" defaultValue={v.brands} className={input} />
        </label>
        <fieldset>
          <legend className="font-semibold">Training &amp; certifications <span className="font-normal text-muted">(optional)</span></legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {CERTIFICATIONS.map((c) => (
              <label key={c} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="certifications" value={c} defaultChecked={v.certifications.includes(c)} className="h-4 w-4 accent-navy" />
                {c}
              </label>
            ))}
          </div>
          <label className="mt-3 block text-sm font-semibold">Other certifications<input name="other_certifications" defaultValue={v.other_certifications} placeholder="Separate with commas" className={input} /></label>
        </fieldset>
        <label className="block font-semibold">
          Skills <span className="font-normal text-muted">(optional)</span>
          <span className={hint}>Separate with commas, e.g. EFI diagnostics, parts ordering, customer service</span>
          <input name="skills" defaultValue={v.skills} className={input} />
        </label>
        <label className="block font-semibold">
          Short summary <span className="font-normal text-muted">(optional)</span>
          <span className={hint}>One or two sentences about your experience, up to 200 characters</span>
          <textarea name="summary" rows={2} maxLength={200} defaultValue={v.summary} className={input} />
        </label>
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input type="checkbox" name="summary_approved" defaultChecked={v.summary_approved} className="h-5 w-5 accent-navy" />
          Show this summary to employers
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <YesNo name="has_endorsement" label="Motorcycle endorsement on your license?" value={v.has_endorsement} />
          <YesNo name="has_own_tools" label="Do you have your own tools?" value={v.has_own_tools} />
        </div>
      </section>

      <section className="space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
        <div>
          <h2 className="font-heading text-xl font-bold">Companies that can&apos;t see your profile <span className="font-normal text-muted">(optional)</span></h2>
          <p className="mt-1 text-sm text-muted">Hide from your current employer, or anyone else you choose.</p>
        </div>
        <HideCompanies companies={companies} initialIds={v.hidden_company_ids} initialDomains={v.hidden_domains} />
      </section>

      {isNew && (
        <label className="flex items-start gap-3 rounded-3xl bg-lavender p-5">
          <input type="checkbox" name="consent" required className="mt-1 h-5 w-5 shrink-0 accent-navy" />
          <span>{TALENT_CONSENT_TEXT}</span>
        </label>
      )}
      <button type="submit" disabled={pending} className="rounded-full bg-lime px-8 py-3.5 font-bold text-navy hover:brightness-95 disabled:opacity-60">
        {pending ? "Saving…" : isNew ? "Create my profile" : "Save profile"}
      </button>
    </form>
  );
}
