"use client";

import { useActionState } from "react";
import { DEPARTMENTS } from "@/lib/general-applications";
import { addSource, deleteSource, runCheck, saveCompanyDetails, saveGeneralApplication, uploadLogo, type FormState } from "./actions";

const TYPES: [string, string][] = [
  ["dealership", "Dealership"], ["oem", "OEM brand"], ["parts", "Parts & accessories"], ["gear", "Riding gear & apparel"],
  ["distributor", "Distributor & retailer"], ["racing", "Racing & tracks"], ["tours", "Tours & rentals"], ["nonprofit", "Nonprofit & club"], ["other", "Other"],
];

const input = "mt-1 w-full rounded-2xl border-2 border-navy/15 bg-white px-4 py-2.5 outline-none focus:border-violet-ink";

function Message({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p role="status" className={`text-sm font-semibold ${state.status === "error" ? "text-red-700" : "text-navy"}`}>
      {state.message}
    </p>
  );
}

export function AddSourceForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(addSource, { status: "idle" });
  return (
    <form action={action} className="grid gap-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5 md:grid-cols-2">
      <h2 className="font-heading text-xl font-bold md:col-span-2">Add an employer</h2>
      <label className="text-sm font-semibold">
        Company name
        <input name="company_name" required className={input} placeholder="e.g. Redline Motorsports" />
      </label>
      <label className="text-sm font-semibold">
        Careers page link
        <input name="careers_url" type="url" required className={input} placeholder="https://example.com/careers" />
      </label>
      <label className="text-sm font-semibold">
        Website (optional)
        <input name="website" type="url" className={input} placeholder="https://example.com" />
      </label>
      <label className="text-sm font-semibold">
        Short type label (optional)
        <input name="company_type" className={input} placeholder="e.g. Dealership · Multi-brand" />
      </label>
      <label className="text-sm font-semibold">
        Directory group
        <select name="category" defaultValue="dealership" className={input}>
          {TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </label>
      <div className="flex flex-wrap items-center gap-3 md:col-span-2">
        <button type="submit" disabled={pending} className="rounded-full bg-navy px-6 py-2.5 font-bold text-lime hover:bg-navy/90 disabled:opacity-60">
          {pending ? "Adding…" : "Add employer"}
        </button>
        <Message state={state} />
      </div>
    </form>
  );
}

export function CheckNowButton({ id, name }: { id: string; name: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(runCheck, { status: "idle" });
  return (
    <form action={action} className="flex flex-col items-start gap-1">
      <input type="hidden" name="id" value={id} />
      <button type="submit" disabled={pending} className="rounded-full bg-lime px-5 py-2 text-sm font-bold text-navy hover:brightness-95 disabled:opacity-60">
        {pending ? "Checking… (up to ~1 min)" : "Check now"}
        <span className="sr-only"> for {name}</span>
      </button>
      <Message state={state} />
    </form>
  );
}

export function LogoUploadForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(uploadLogo, { status: "idle" });
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <label className="text-sm">
        <span className="sr-only">Logo image</span>
        <input name="logo" type="file" accept="image/png,image/jpeg,image/webp,image/gif" required className="max-w-[220px] text-sm file:mr-2 file:rounded-full file:border-0 file:bg-lavender file:px-3 file:py-1.5 file:font-semibold" />
      </label>
      <button type="submit" disabled={pending} className="rounded-full border-2 border-navy px-4 py-1.5 text-sm font-bold disabled:opacity-60">
        {pending ? "Uploading…" : "Upload logo"}
      </button>
      <Message state={state} />
    </form>
  );
}

/** "Delete company" with a confirm box; the server refuses if applicants or a paid plan would be lost. */
export function DeleteSourceForm({ id, name }: { id: string; name: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(deleteSource, { status: "idle" });
  if (state.status === "ok") return <Message state={state} />;
  return (
    <details className="text-right">
      <summary className="cursor-pointer list-none text-sm font-semibold text-red-700 underline [&::-webkit-details-marker]:hidden">
        Delete company
      </summary>
      <form action={action} className="mt-2 w-64 space-y-2 rounded-2xl border-2 border-red-200 bg-red-50 p-3 text-left text-sm">
        <input type="hidden" name="id" value={id} />
        <p>
          Permanently removes <strong>{name}</strong>, its jobs and any employer account linked to it. This can&apos;t be undone.
        </p>
        <label className="flex items-start gap-2">
          <input type="checkbox" name="confirm" required className="mt-0.5 h-4 w-4 accent-red-700" />
          <span>Yes, delete {name}</span>
        </label>
        <button type="submit" disabled={pending} className="rounded-full bg-red-700 px-4 py-1.5 font-bold text-white disabled:opacity-60">
          {pending ? "Deleting…" : "Delete permanently"}
        </button>
        <Message state={state} />
      </form>
    </details>
  );
}

export type CompanyDetails = {
  category: string; location: string | null; description: string | null;
  what_they_do: string | null; known_for: string | null; company_size: string | null; founded_year: number | null;
  ein: string | null; nonprofit_type: string | null; nonprofit_verified: boolean;
  linkedin_url: string | null; instagram_url: string | null; facebook_url: string | null; youtube_url: string | null;
};

export function CompanyDetailsForm({ id, d }: { id: string; d: CompanyDetails }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveCompanyDetails, { status: "idle" });
  const text = (name: keyof CompanyDetails, label: string, placeholder: string, max = 120) => (
    <label className="text-sm font-semibold">
      {label}
      <input name={name} defaultValue={(d[name] as string | null) ?? ""} maxLength={max} className={input} placeholder={placeholder} />
    </label>
  );
  return (
    <form action={action} className="mt-3 grid gap-3 md:grid-cols-2">
      <input type="hidden" name="id" value={id} />
      <label className="text-sm font-semibold">
        Directory group
        <select name="category" defaultValue={d.category} className={input}>
          {TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </label>
      {text("location", "Headquarters", "e.g. Denver, CO", 80)}
      <label className="text-sm font-semibold md:col-span-2">
        Short description (2–3 sentences, in our own words)
        <textarea name="description" rows={2} maxLength={300} defaultValue={d.description ?? ""} className={input} placeholder="e.g. Multi-brand motorcycle dealership serving the Denver area." />
      </label>
      {text("what_they_do", "What they do", "e.g. Motorcycle sales, service and parts")}
      {text("known_for", "Brands they carry / Known for", "e.g. Honda, Yamaha, Kawasaki")}
      <label className="text-sm font-semibold">
        Company size
        <select name="company_size" defaultValue={d.company_size ?? ""} className={input}>
          <option value="">Not shown</option>
          <option value="small">Small</option>
          <option value="medium">Mid-size</option>
          <option value="large">Large</option>
        </select>
      </label>
      <label className="text-sm font-semibold">
        Founded (year)
        <input name="founded_year" type="number" min={1800} max={2100} defaultValue={d.founded_year ?? ""} className={input} placeholder="e.g. 1948" />
      </label>
      {text("linkedin_url", "LinkedIn link", "https://www.linkedin.com/company/…", 300)}
      {text("instagram_url", "Instagram link", "https://www.instagram.com/…", 300)}
      {text("facebook_url", "Facebook link", "https://www.facebook.com/…", 300)}
      {text("youtube_url", "YouTube link", "https://www.youtube.com/@…", 300)}
      <fieldset className="rounded-2xl bg-lavender p-4 md:col-span-2">
        <legend className="px-1 text-sm font-semibold">Nonprofit (only for 501(c) organizations)</legend>
        <div className="grid gap-3 md:grid-cols-3">
          {text("ein", "EIN (tax ID)", "12-3456789", 10)}
          <label className="text-sm font-semibold">
            Type
            <select name="nonprofit_type" defaultValue={d.nonprofit_type ?? ""} className={input}>
              <option value="">Not a nonprofit</option>
              {["501(c)(3)", "501(c)(4)", "501(c)(6)", "501(c)(7)", "501(c)(19)"].map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="flex items-end gap-2 pb-3 text-sm font-semibold">
            <input type="checkbox" name="nonprofit_verified" defaultChecked={d.nonprofit_verified} className="h-5 w-5 accent-navy" />
            Verified (free volunteer posts)
          </label>
        </div>
        <p className="mt-2 text-xs text-muted">
          Check the EIN at{" "}
          <a href="https://apps.irs.gov/app/eos/" target="_blank" rel="noopener" className="underline">IRS Tax Exempt Organization Search</a>{" "}
          before ticking Verified.
        </p>
      </fieldset>
      <div className="flex items-center gap-3 md:col-span-2">
        <button type="submit" disabled={pending} className="rounded-full bg-navy px-5 py-2 text-sm font-bold text-lime disabled:opacity-60">
          {pending ? "Saving…" : "Save details"}
        </button>
        <Message state={state} />
      </div>
    </form>
  );
}

export function GeneralApplicationForm({
  id, live, liveUntil, url, departments, suggested, nonprofit,
}: { id: string; live: boolean; liveUntil: string | null; url: string | null; departments: string[]; suggested: boolean; nonprofit: boolean }) {
  // Unpaid "Volunteer" sign-ups are for nonprofits only; businesses never see that box.
  const choices = DEPARTMENTS.filter((d) => nonprofit || d !== "Volunteer");
  const [state, action, pending] = useActionState<FormState, FormData>(saveGeneralApplication, { status: "idle" });
  return (
    <form action={action} className="mt-3 space-y-3">
      <input type="hidden" name="id" value={id} />
      {suggested && !live && (
        <p className="rounded-2xl bg-lime px-4 py-2 text-sm font-semibold text-navy">
          The importer thinks their careers page takes general applications. Check it, then turn this on.
        </p>
      )}
      <label className="flex items-center gap-2 font-semibold">
        <input type="checkbox" name="on" defaultChecked={live} className="h-5 w-5 accent-navy" />
        Accepts general applications (&ldquo;send us your resume&rdquo;)
      </label>
      <label className="block text-sm font-semibold">
        Their own apply / resume page (optional)
        <input name="general_apply_url" defaultValue={url ?? ""} className={input} placeholder="https://www.example.com/careers" />
      </label>
      <fieldset>
        <legend className="text-sm font-semibold">Departments</legend>
        <div className="mt-1 flex flex-wrap gap-x-5 gap-y-2">
          {choices.map((d) => (
            <label key={d} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="departments" value={d} defaultChecked={departments.includes(d)} className="h-4 w-4 accent-navy" />
              {d}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="rounded-full bg-navy px-5 py-2 text-sm font-bold text-lime disabled:opacity-60">
          {pending ? "Saving…" : live ? "Save & renew 90 days" : "Save"}
        </button>
        {live && liveUntil && <span className="text-sm text-muted">Live until {liveUntil}</span>}
        <Message state={state} />
      </div>
    </form>
  );
}
