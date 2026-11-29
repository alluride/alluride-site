"use client";

import { useState } from "react";

/**
 * Instant search over the employer list below (cards marked with data-source-search).
 * Hides cards that don't match; Enter scrolls to the first match.
 */
export function SourceSearch({ total }: { total: number }) {
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(total);

  const filter = (value: string) => {
    setQ(value);
    const words = value.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    document.querySelectorAll<HTMLElement>("[data-source-search]").forEach((el) => {
      const hay = el.dataset.sourceSearch ?? "";
      const match = words.every((w) => hay.includes(w));
      el.hidden = !match;
      if (match) n++;
    });
    setShown(n);
  };

  const jump = () => {
    const first = Array.from(document.querySelectorAll<HTMLElement>("[data-source-search]")).find((el) => !el.hidden);
    first?.scrollIntoView({ behavior: "smooth", block: "start" });
    first?.querySelector<HTMLElement>("a, button, summary")?.focus({ preventScroll: true });
  };

  return (
    <div className="sticky top-16 z-30 -mx-2 bg-sand/95 px-2 py-3 backdrop-blur">
      <label htmlFor="source-search" className="sr-only">Search employers</label>
      <div className="flex items-center gap-3 rounded-full border-2 border-navy/15 bg-white px-5 py-2.5 focus-within:border-violet-ink">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id="source-search"
          type="search"
          value={q}
          onChange={(e) => filter(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); jump(); } }}
          placeholder="Search employers by name, website, type or location…"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted"
        />
        <span className="shrink-0 text-sm text-muted" aria-live="polite">
          {q ? `${shown} of ${total}` : `${total} employers`}
        </span>
      </div>
      {q && shown === 0 && <p className="mt-2 px-2 text-sm font-semibold">No employers match &ldquo;{q}&rdquo;. Add it with the form below.</p>}
    </div>
  );
}
