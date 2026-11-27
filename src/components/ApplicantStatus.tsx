"use client";

import { useState } from "react";
import { STATUSES, statusStyles, type Status } from "@/lib/sample-applications";

// Preview only: changes are kept on screen, not saved. Once Supabase is connected this saves to the database.
export function ApplicantStatus({ initial }: { initial: Status }) {
  const [status, setStatus] = useState<Status>(initial);
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState(false);

  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
      <h2 className="font-heading text-lg font-bold">Status</h2>
      <div role="radiogroup" aria-label="Applicant status" className="mt-3 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={status === s}
            onClick={() => { setStatus(s); setSaved(false); }}
            className={`rounded-full px-4 py-1.5 text-sm font-bold ring-2 ${status === s ? `${statusStyles[s]} ring-navy` : "bg-white ring-navy/15 hover:ring-navy"}`}
          >
            {s}
          </button>
        ))}
      </div>

      <label htmlFor="private-notes" className="mt-6 block font-heading text-lg font-bold">Private notes</label>
      <p className="text-sm text-muted">Only your team sees these.</p>
      <textarea
        id="private-notes"
        rows={4}
        value={notes}
        onChange={(e) => { setNotes(e.target.value); setSaved(false); }}
        placeholder="e.g. Strong on diagnostics, call Tuesday"
        className="mt-2 w-full rounded-2xl border-2 border-navy/15 px-4 py-3 outline-none focus:border-violet-ink"
      />
      <div className="mt-4 flex items-center gap-3">
        <button type="button" onClick={() => setSaved(true)} className="rounded-full bg-navy px-6 py-2.5 font-bold text-lime hover:bg-navy/90">
          Save
        </button>
        <p role="status" className="text-sm font-semibold">{saved ? "Saved (preview only, not stored yet)" : ""}</p>
      </div>
    </div>
  );
}
