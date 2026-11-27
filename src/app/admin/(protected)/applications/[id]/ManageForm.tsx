"use client";

import { useActionState } from "react";
import { STATUSES, statusStyles, type Status } from "@/lib/sample-applications";
import { saveApplication, type SaveState } from "./actions";

export function ManageForm({
  id, status, privateNotes, forwardedAt, forwardedNote, showForwarding,
}: {
  id: string;
  status: Status;
  privateNotes: string | null;
  forwardedAt: string | null;
  forwardedNote: string | null;
  showForwarding: boolean;
}) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveApplication, { status: "idle" });

  return (
    <form action={action} className="space-y-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
      <input type="hidden" name="id" value={id} />

      {showForwarding && (
        <fieldset className="rounded-2xl bg-lavender p-4">
          <legend className="sr-only">Forwarding</legend>
          <label className="flex items-start gap-3">
            <input type="checkbox" name="forwarded" defaultChecked={!!forwardedAt} className="mt-1 h-5 w-5 accent-navy" />
            <span>
              <span className="font-heading font-bold">Forwarded to the employer</span>
              {forwardedAt && (
                <span className="block text-sm text-muted">
                  Marked {new Date(forwardedAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                </span>
              )}
            </span>
          </label>
          <label htmlFor="forwarded_note" className="mt-3 block text-sm font-semibold">How / to whom (optional)</label>
          <input
            id="forwarded_note"
            name="forwarded_note"
            defaultValue={forwardedNote ?? ""}
            placeholder="e.g. Emailed service manager Jane at the dealership"
            className="mt-1 w-full rounded-2xl border-2 border-navy/15 bg-white px-4 py-2.5 outline-none focus:border-violet-ink"
          />
        </fieldset>
      )}

      <fieldset>
        <legend className="font-heading text-lg font-bold">Status</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <label key={s} className="cursor-pointer">
              <input type="radio" name="status" value={s} defaultChecked={s === status} className="peer sr-only" />
              <span className={`block rounded-full px-4 py-1.5 text-sm font-bold opacity-50 ring-2 ring-transparent peer-checked:opacity-100 peer-checked:ring-navy peer-focus-visible:outline-3 peer-focus-visible:outline-violet-ink ${statusStyles[s]}`}>
                {s}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="private_notes" className="font-heading text-lg font-bold">Private notes</label>
        <p className="text-sm text-muted">Only you see these.</p>
        <textarea
          id="private_notes"
          name="private_notes"
          rows={4}
          defaultValue={privateNotes ?? ""}
          className="mt-2 w-full rounded-2xl border-2 border-navy/15 px-4 py-3 outline-none focus:border-violet-ink"
        />
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="rounded-full bg-navy px-6 py-2.5 font-bold text-lime hover:bg-navy/90 disabled:opacity-60">
          {pending ? "Saving…" : "Save"}
        </button>
        <p role="status" className={`text-sm font-semibold ${state.status === "error" ? "text-red-700" : ""}`}>
          {state.status === "saved" ? "Saved" : state.message ?? ""}
        </p>
      </div>
    </form>
  );
}
