"use client";

import { useActionState } from "react";
import { NewTag } from "@/components/AdminNotifications";
import { LEAD_STATUSES } from "@/lib/leads";
import { addLead, saveLead, type LeadFormState } from "./actions";

const input = "mt-1 w-full rounded-2xl border-2 border-navy/15 bg-white px-3 py-2 outline-none focus:border-violet-ink";

function Message({ state }: { state: LeadFormState }) {
  if (!state.message) return null;
  return (
    <p role="status" className={`text-sm font-semibold ${state.status === "error" ? "text-red-700" : "text-navy"}`}>
      {state.message}
    </p>
  );
}

export function AddLeadForm() {
  const [state, action, pending] = useActionState<LeadFormState, FormData>(addLead, { status: "idle" });
  return (
    <form action={action} className="grid gap-3 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5 md:grid-cols-2">
      <h2 className="font-heading text-xl font-bold md:col-span-2">Add a lead</h2>
      <label className="text-sm font-semibold">Company name<input name="company_name" required className={input} /></label>
      <label className="text-sm font-semibold">Website<input name="website" className={input} placeholder="example.com" /></label>
      <label className="text-sm font-semibold">Type<input name="company_type" className={input} placeholder="Dealership, Brand, Parts…" /></label>
      <label className="text-sm font-semibold">Location<input name="location" className={input} placeholder="City, ST" /></label>
      <label className="text-sm font-semibold md:col-span-2">Notes<textarea name="notes" rows={2} className={input} /></label>
      <div className="flex flex-wrap items-center gap-3 md:col-span-2">
        <button type="submit" disabled={pending} className="rounded-full bg-navy px-6 py-2.5 font-bold text-lime hover:bg-navy/90 disabled:opacity-60">
          {pending ? "Adding…" : "Add lead"}
        </button>
        <Message state={state} />
      </div>
    </form>
  );
}

export type Lead = {
  id: string;
  company_name: string;
  website: string | null;
  company_type: string | null;
  location: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  status: (typeof LEAD_STATUSES)[number];
  notes: string | null;
  last_contacted_at: string | null;
  created_at: string;
};

export function LeadCard({ lead }: { lead: Lead }) {
  const [state, action, pending] = useActionState<LeadFormState, FormData>(saveLead, { status: "idle" });
  const id = (k: string) => `${k}-${lead.id}`;
  return (
    <form action={action} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5">
      <input type="hidden" name="id" value={lead.id} />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-heading text-lg font-bold">{lead.company_name}<NewTag section="leads" at={lead.created_at} /></h3>
          <p className="text-sm text-muted">
            {[lead.company_type, lead.location].filter(Boolean).join(" · ")}
            {lead.website && (
              <>
                {(lead.company_type || lead.location) && " · "}
                <a href={lead.website} target="_blank" rel="noopener nofollow" className="underline">
                  {lead.website.replace(/^https?:\/\/(www\.)?/, "")}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </>
            )}
          </p>
          <p className="text-xs text-muted">
            {lead.last_contacted_at
              ? `Last contacted ${new Date(lead.last_contacted_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
              : "Not contacted yet"}
          </p>
        </div>
        <label className="text-sm font-semibold">
          <span className="sr-only">Status for {lead.company_name}</span>
          <select name="status" defaultValue={lead.status} className="rounded-full border-2 border-navy/15 bg-white px-3 py-1.5 font-semibold">
            {LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
      </div>

      <details className="mt-3">
        <summary className="cursor-pointer text-sm font-semibold">Contact &amp; notes</summary>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <label htmlFor={id("cn")} className="text-sm font-semibold">Contact name<input id={id("cn")} name="contact_name" defaultValue={lead.contact_name ?? ""} className={input} /></label>
          <label htmlFor={id("ce")} className="text-sm font-semibold">Email<input id={id("ce")} name="contact_email" type="email" defaultValue={lead.contact_email ?? ""} className={input} /></label>
          <label htmlFor={id("cp")} className="text-sm font-semibold">Phone<input id={id("cp")} name="contact_phone" defaultValue={lead.contact_phone ?? ""} className={input} /></label>
          <label htmlFor={id("lo")} className="text-sm font-semibold">Location<input id={id("lo")} name="location" defaultValue={lead.location ?? ""} className={input} /></label>
          <label htmlFor={id("no")} className="text-sm font-semibold md:col-span-2">Notes<textarea id={id("no")} name="notes" rows={3} defaultValue={lead.notes ?? ""} className={input} /></label>
        </div>
      </details>

      <div className="mt-3 flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="contacted_today" className="h-4 w-4 accent-navy" />
          I contacted them today
        </label>
        <button type="submit" disabled={pending} className="rounded-full bg-navy px-5 py-2 text-sm font-bold text-lime hover:bg-navy/90 disabled:opacity-60">
          {pending ? "Saving…" : "Save"}<span className="sr-only"> {lead.company_name}</span>
        </button>
        <Message state={state} />
      </div>
    </form>
  );
}
