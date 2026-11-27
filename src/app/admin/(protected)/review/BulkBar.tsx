"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { deleteJobs, publishJobs, rejectJobs, restoreJobs, unpublishJobs } from "./actions";

type Tab = "waiting" | "published" | "rejected";

const DELETE_WARNING =
  "Permanently delete the selected job(s)? This can't be undone.\n\n" +
  "Jobs that have applications will be skipped. Imported jobs still on the employer's careers page will come back to Waiting on the next check (Reject keeps them away).";

/** A submit button that asks "are you sure?" first (used for Delete). */
export function ConfirmButton({
  formAction, message = DELETE_WARNING, className, children, name, value,
}: {
  formAction: (fd: FormData) => Promise<void>;
  message?: string;
  className: string;
  children: React.ReactNode;
  name?: string;
  value?: string;
}) {
  return (
    <button
      type="submit"
      formAction={formAction}
      name={name}
      value={value}
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}


/** Sticky bar: select all, count, and the actions that fit this tab. */
export function BulkBar({ total, tab }: { total: number; tab: Tab }) {
  const bar = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const { pending } = useFormStatus();

  const boxes = () =>
    Array.from(bar.current?.closest("form")?.querySelectorAll<HTMLInputElement>('input[name="ids"]') ?? []);

  useEffect(() => {
    const form = bar.current?.closest("form");
    const update = () => setCount(boxes().filter((b) => b.checked).length);
    form?.addEventListener("change", update);
    update();
    return () => form?.removeEventListener("change", update);
  }, [total]);

  const allChecked = count > 0 && count === total;
  const toggleAll = () => {
    const next = !allChecked;
    boxes().forEach((b) => (b.checked = next));
    setCount(next ? total : 0);
  };

  const off = count === 0 || pending;
  const primary = "rounded-full bg-lime px-5 py-2 font-bold text-navy hover:brightness-95 disabled:opacity-50";
  const secondary = "rounded-full border-2 border-white px-5 py-2 font-bold hover:bg-white hover:text-navy disabled:opacity-50";
  const danger = "rounded-full border-2 border-red-300 px-5 py-2 font-bold text-red-100 hover:bg-red-700 disabled:opacity-50";

  return (
    <div ref={bar} className="sticky top-16 z-30 mt-6 flex flex-wrap items-center gap-3 rounded-3xl bg-navy p-4 text-white shadow-lg">
      <label className="flex items-center gap-2 font-semibold">
        <input type="checkbox" checked={allChecked} onChange={toggleAll} className="h-5 w-5 accent-lime" />
        Select all ({total})
      </label>
      <span className="text-sm text-white/80" aria-live="polite">{pending ? "Working…" : `${count} selected`}</span>
      <div className="ml-auto flex flex-wrap gap-2">
        {tab === "waiting" && (
          <>
            <button type="submit" formAction={publishJobs} disabled={off} className={primary}>Publish selected ({count})</button>
            <button type="submit" formAction={rejectJobs} disabled={off} className={secondary}>Reject selected ({count})</button>
          </>
        )}
        {tab === "published" && (
          <button type="submit" formAction={unpublishJobs} disabled={off} className={secondary}>Unpublish selected ({count})</button>
        )}
        {tab === "rejected" && (
          <button type="submit" formAction={restoreJobs} disabled={off} className={secondary}>Restore selected ({count})</button>
        )}
        <button
          type="submit"
          formAction={deleteJobs}
          disabled={off}
          className={danger}
          onClick={(e) => {
            if (!window.confirm(DELETE_WARNING)) e.preventDefault();
          }}
        >
          Delete selected ({count})
        </button>
      </div>
    </div>
  );
}
