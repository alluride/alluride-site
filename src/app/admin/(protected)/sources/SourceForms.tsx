"use client";

import { useActionState } from "react";
import { addSource, runCheck, uploadLogo, type FormState } from "./actions";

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
        Type (optional)
        <input name="company_type" className={input} placeholder="e.g. Dealership · Multi-brand" />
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
