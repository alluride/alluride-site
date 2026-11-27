"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { publishSelected, rejectSelected } from "./actions";

/** Sticky bar: select all, count, and publish/reject everything ticked. */
export function BulkBar({ total }: { total: number }) {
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

  return (
    <div ref={bar} className="sticky top-16 z-30 mt-8 flex flex-wrap items-center gap-3 rounded-3xl bg-navy p-4 text-white shadow-lg">
      <label className="flex items-center gap-2 font-semibold">
        <input type="checkbox" checked={allChecked} onChange={toggleAll} className="h-5 w-5 accent-lime" />
        Select all ({total})
      </label>
      <span className="text-sm text-white/80" aria-live="polite">{count} selected</span>
      <div className="ml-auto flex flex-wrap gap-2">
        <button
          type="submit"
          formAction={publishSelected}
          disabled={count === 0 || pending}
          className="rounded-full bg-lime px-5 py-2 font-bold text-navy hover:brightness-95 disabled:opacity-50"
        >
          {pending ? "Working…" : `Publish selected (${count})`}
        </button>
        <button
          type="submit"
          formAction={rejectSelected}
          disabled={count === 0 || pending}
          className="rounded-full border-2 border-white px-5 py-2 font-bold hover:bg-white hover:text-navy disabled:opacity-50"
        >
          Reject selected ({count})
        </button>
      </div>
    </div>
  );
}
