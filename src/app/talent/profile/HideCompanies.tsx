"use client";

import { useId, useState } from "react";
import type { HideableCompany } from "@/lib/talent";

// "Companies that can't see your profile" (plans/talent-hide-companies.md). Picks go into hidden
// inputs, so the normal Save button saves them. Max 10 companies + websites in total.

export const MAX_HIDDEN = 10;
const input = "mt-1.5 w-full rounded-2xl border-2 border-navy/15 bg-white px-4 py-3 font-normal outline-none focus:border-violet-ink";
const hint = "block text-sm font-normal text-muted";

export function HideCompanies({ companies, initialIds, initialDomains }: { companies: HideableCompany[]; initialIds: string[]; initialDomains: string }) {
  const [picked, setPicked] = useState<string[]>(initialIds.filter((id) => companies.some((c) => c.id === id)));
  const [query, setQuery] = useState("");
  const [domains, setDomains] = useState(initialDomains);
  const listId = useId();

  const domainCount = domains.split(",").map((d) => d.trim()).filter(Boolean).length;
  const full = picked.length + domainCount >= MAX_HIDDEN;
  const q = query.trim().toLowerCase();
  const matches = q.length < 2 ? [] : companies.filter((c) => !picked.includes(c.id) && c.name.toLowerCase().includes(q)).slice(0, 8);
  const byId = new Map(companies.map((c) => [c.id, c]));

  return (
    <div className="space-y-4">
      {picked.map((id) => <input key={id} type="hidden" name="hidden_company_ids" value={id} />)}
      {picked.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Companies you're hidden from">
          {picked.map((id) => (
            <li key={id} className="flex items-center gap-1 rounded-full border border-navy/20 bg-sand py-1 pr-1 pl-4 text-sm font-semibold">
              {byId.get(id)?.name}
              <button type="button" onClick={() => setPicked(picked.filter((p) => p !== id))} aria-label={`Remove ${byId.get(id)?.name}`} className="rounded-full px-2.5 py-1 font-bold hover:bg-navy hover:text-white">×</button>
            </li>
          ))}
        </ul>
      )}

      <div>
        <label className="block font-semibold" htmlFor={`${listId}-search`}>
          Find a company on Alluride
          <span className={hint}>Type at least 2 letters, then pick it from the list.</span>
        </label>
        <input
          id={`${listId}-search`}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}
          disabled={full}
          placeholder={full ? `That's the most (${MAX_HIDDEN})` : "e.g. Graves Motorsports"}
          autoComplete="off"
          aria-controls={`${listId}-results`}
          className={input}
        />
        <div id={`${listId}-results`} aria-live="polite">
          {matches.length > 0 && (
            <ul className="mt-2 overflow-hidden rounded-2xl ring-1 ring-navy/10">
              {matches.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => { setPicked([...picked, c.id]); setQuery(""); }}
                    className="flex w-full items-center justify-between gap-3 bg-white px-4 py-3 text-left hover:bg-lavender focus:bg-lavender focus:outline-none"
                  >
                    <span className="font-semibold">{c.name}</span>
                    <span className="text-sm text-muted">{c.location ?? ""} <span className="font-bold text-violet-ink">+ Hide</span></span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {q.length >= 2 && matches.length === 0 && !full && (
            <p className="mt-2 text-sm text-muted">No match on Alluride. Add their website below instead.</p>
          )}
        </div>
      </div>

      <label className="block font-semibold">
        Not on Alluride? Add their website
        <span className={hint}>Separate with commas, e.g. yourdealership.com</span>
        <input name="hidden_domains" value={domains} onChange={(e) => setDomains(e.target.value)} maxLength={600} className={input} />
      </label>
      <p className={hint}>
        Up to {MAX_HIDDEN} in total ({picked.length + domainCount} used). These companies won&apos;t see your profile when they search on Alluride,
        and they&apos;re never told you hid from them.
      </p>
    </div>
  );
}
