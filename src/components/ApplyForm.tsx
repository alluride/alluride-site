"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { ConfettiBurst } from "@/components/Confetti";
import { ApplicantMatch } from "@/components/ApplicantMatch";
import { APPLY_OPT_IN_TEXT } from "@/lib/talent-fields";
import Link from "next/link";
import { submitApplication, type ApplyState } from "@/app/jobs/[slug]/actions";

const inputClass =
  "mt-1.5 w-full rounded-2xl border-2 border-navy/15 bg-white px-4 py-3 outline-none focus:border-violet-ink aria-[invalid=true]:border-red-600";

function Field({
  id, label, error, hint, children,
}: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="font-semibold">{label}</label>
      {hint && <p id={`${id}-hint`} className="text-sm text-muted">{hint}</p>}
      {children}
      {error && <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-red-700">{error}</p>}
    </div>
  );
}

export function ApplyForm({
  jobSlug, jobTitle, company, imported = false, departments, volunteer = false,
}: {
  jobSlug: string; jobTitle: string; company: string; imported?: boolean; externalApplyUrl?: string;
  /** A Volunteer role: the resume is optional. */
  volunteer?: boolean;
  /** Set for a general application: the departments the applicant can choose from. */
  departments?: string[];
}) {
  const general = !!departments;
  const [state, action, pending] = useActionState<ApplyState, FormData>(submitApplication, { status: "idle" });
  const started = useRef(false);
  // On a general application, picking the "Volunteer" department also makes the resume optional.
  const [department, setDepartment] = useState("");
  // Resume + cover letter must fit in one upload (about 4 MB), so warn before sending
  const [tooBig, setTooBig] = useState(false);
  const checkSize = (e: React.ChangeEvent<HTMLInputElement>) => {
    const form = e.currentTarget.form;
    const size = (n: string) => ((form?.elements.namedItem(n) as HTMLInputElement | null)?.files?.[0]?.size ?? 0);
    setTooBig(size("resume") + size("cover_letter") > 4 * 1024 * 1024);
  };
  const jobParams = { job_id: jobSlug, job_title: jobTitle, company, imported, general };
  // Key event in Google Analytics: a completed application (no personal details are sent)
  useEffect(() => {
    if (state.status === "success") track("generate_lead", { ...jobParams, lead_type: "job_application" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.status]);
  const onFirstInput = () => {
    if (started.current) return;
    started.current = true;
    track("apply_start", jobParams);
  };

  if (state.status === "success") {
    return (
      <div role="status" className="rounded-3xl bg-navy p-8 text-white">
        <ConfettiBurst />
        <p className="font-heading text-2xl font-extrabold text-lime">Application sent{state.name ? `, ${state.name}` : ""}!</p>
        <p className="mt-2 text-white/90">
          {general
            ? `We'll send your resume to ${company}'s hiring team within 2 business days. They'll reach out if a role opens that fits you.`
            : imported
            ? `We'll send your application for ${jobTitle} to ${company}'s hiring team within 2 business days.`
            : `${company} will review your application for ${jobTitle}.`}
        </p>
        {state.ratingId && <ApplicantMatch id={state.ratingId} company={company} />}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/jobs" className="rounded-full bg-lime px-6 py-3 font-bold text-navy">
            Browse more jobs
          </Link>
          <Link href="/talent" className="rounded-full border-2 border-white px-6 py-3 font-bold hover:bg-white hover:text-navy">
            Let employers find you
          </Link>
        </div>
      </div>
    );
  }

  const err = state.status === "error" ? state.fieldErrors : {};
  // Refill what the person typed if the server finds a problem (file inputs can't be refilled).
  const v = (state.status === "error" && state.values) || {};
  const resumeOptional = volunteer || department === "Volunteer";
  const invalid = (k: string) => (err[k] ? { "aria-invalid": true, "aria-describedby": `${k}-error` } : {});

  return (
    <form action={action} onFocusCapture={onFirstInput} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5 sm:p-8">
      <h2 className="font-heading text-2xl font-extrabold">{volunteer ? "Sign up to volunteer" : general ? `Send your resume to ${company}` : "Apply for this job"}</h2>
      <p className="mt-1 text-muted">No account needed. Takes about 2 minutes.</p>

      {state.status === "error" && (
        <p role="alert" className="mt-4 rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-800">{state.message}</p>
      )}

      <input type="hidden" name="jobSlug" value={jobSlug} />
      {/* Spam trap: hidden from people, often filled in by bots */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Full name" error={err.name}>
          <input id="name" name="name" defaultValue={v.name} autoComplete="name" required className={inputClass} {...invalid("name")} />
        </Field>
        <Field id="email" label="Email" error={err.email}>
          <input id="email" name="email" defaultValue={v.email} type="email" autoComplete="email" required className={inputClass} {...invalid("email")} />
        </Field>
        <Field id="phone" label="Phone" error={err.phone}>
          <input id="phone" name="phone" defaultValue={v.phone} type="tel" autoComplete="tel" required className={inputClass} {...invalid("phone")} />
        </Field>
        <Field id="location" label="City and state" error={err.location}>
          <input id="location" name="location" defaultValue={v.location} autoComplete="address-level2" placeholder="e.g. Denver, CO" required className={inputClass} {...invalid("location")} />
        </Field>
      </div>

      {general && (
        <div className="mt-5">
          <Field id="department" label="Which department?" error={err.department}>
            <select id="department" name="department" defaultValue={v.department ?? ""} onChange={(e) => setDepartment(e.target.value)} required className={inputClass} {...invalid("department")}>
              <option value="" disabled>Choose one</option>
              {departments!.map((d) => <option key={d} value={d}>{d}</option>)}
              <option value="Any department">Any department</option>
            </select>
          </Field>
        </div>
      )}

      <div className="mt-5">
        <Field
          id="resume"
          label={resumeOptional ? "Resume (optional)" : "Resume"}
          hint={resumeOptional ? "Not needed to volunteer, but welcome. PDF or Word, up to 4 MB" : "PDF or Word, up to 4 MB"}
          error={err.resume}
        >
          <input
            id="resume"
            name="resume"
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            required={!resumeOptional}
            onChange={checkSize}
            className="mt-1.5 block w-full rounded-2xl border-2 border-dashed border-navy/25 bg-sand px-4 py-4 file:mr-4 file:rounded-full file:border-0 file:bg-navy file:px-4 file:py-2 file:font-bold file:text-lime"
            {...invalid("resume")}
          />
        </Field>
      </div>

      <div className="mt-5">
        <Field
          id="cover_letter"
          label="Cover letter (optional)"
          hint="PDF or Word. Resume and cover letter together up to 4 MB."
          error={err.cover_letter ?? (tooBig ? "Your resume and cover letter together are over 4 MB. Try saving them as PDFs." : undefined)}
        >
          <input
            id="cover_letter"
            name="cover_letter"
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={checkSize}
            className="mt-1.5 block w-full rounded-2xl border-2 border-dashed border-navy/25 bg-sand px-4 py-4 file:mr-4 file:rounded-full file:border-0 file:bg-navy file:px-4 file:py-2 file:font-bold file:text-lime"
            {...(err.cover_letter || tooBig ? { "aria-invalid": true, "aria-describedby": "cover_letter-error" } : {})}
          />
        </Field>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Field id="profile_url" label="Link (optional)" hint="LinkedIn, portfolio or social media" error={err.profile_url}>
          <input id="profile_url" name="profile_url" defaultValue={v.profile_url} type="text" inputMode="url" autoComplete="url" placeholder="https://" maxLength={300} className={inputClass} {...invalid("profile_url")} />
        </Field>
        <Field id="referred_by" label="Referred by (optional)" hint="Who told you about this job?" error={err.referred_by}>
          <input id="referred_by" name="referred_by" defaultValue={v.referred_by} maxLength={120} className={inputClass} {...invalid("referred_by")} />
        </Field>
      </div>

      <div className="mt-5">
        <Field id="note" label="Note to the employer (optional)" hint={general ? "The kind of role you want, bikes you know, certifications" : "Why you're a great fit, bikes you know, certifications"} error={err.note}>
          <textarea id="note" name="note" defaultValue={v.note} rows={4} maxLength={2000} className={inputClass} {...invalid("note")} />
        </Field>
      </div>

      <div className="mt-5">
        <label className="flex items-start gap-3">
          <input name="consent" type="checkbox" required className="mt-1 h-5 w-5 accent-navy" {...invalid("consent")} />
          <span className="text-sm">
            I agree that Alluride will share my {resumeOptional ? "details" : "application and resume"} with {company}, as described in the{" "}
            <Link href="/privacy" className="font-semibold underline">privacy policy</Link>.
            {!general && " We'll also show you and the employer how well your resume matches this job."}
          </span>
        </label>
        {err.consent && <p id="consent-error" className="mt-1 text-sm font-semibold text-red-700">{err.consent}</p>}
      </div>

      <div className="mt-4">
        <label className="flex items-start gap-3">
          <input name="talent_opt_in" type="checkbox" className="mt-1 h-5 w-5 accent-navy" />
          <span className="text-sm">
            {APPLY_OPT_IN_TEXT}{" "}
            <Link href="/talent" className="font-semibold underline">How it works</Link>
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={pending || tooBig}
        className="mt-6 w-full rounded-full bg-lime px-7 py-4 text-lg font-bold text-navy hover:brightness-95 disabled:opacity-60 sm:w-auto"
      >
        {pending ? "Sending…" : volunteer ? "Sign me up" : general ? "Send my resume" : "Submit application"}
      </button>
    </form>
  );
}
