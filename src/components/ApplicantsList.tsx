"use client";

import Link from "next/link";
import { useState } from "react";
import { STATUSES, formatDate, statusStyles, type Application, type Status } from "@/lib/sample-applications";

export function ApplicantsList({ applications }: { applications: Application[] }) {
  const [filter, setFilter] = useState<Status | "All">("All");
  const shown = filter === "All" ? applications : applications.filter((a) => a.status === filter);
  const count = (s: Status | "All") => (s === "All" ? applications.length : applications.filter((a) => a.status === s).length);

  return (
    <>
      <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
        {(["All", ...STATUSES] as const).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={filter === s}
            onClick={() => setFilter(s)}
            className={`rounded-full border-2 border-navy px-4 py-1.5 text-sm font-bold ${filter === s ? "bg-navy text-white" : "bg-white hover:bg-lavender"}`}
          >
            {s} ({count(s)})
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-white p-8 text-center text-muted">No applicants with this status.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {shown.map((a) => (
            <li key={a.id}>
              <Link
                href={`/employer/applications/${a.id}`}
                className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5 transition hover:ring-2 hover:ring-violet sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-heading text-lg font-bold">{a.name}</p>
                  <p className="text-sm text-muted">{a.location} · Applied {formatDate(a.appliedOn)}</p>
                  <p className="mt-1 line-clamp-1 text-sm">{a.note}</p>
                </div>
                <span className={`w-fit shrink-0 rounded-full px-3 py-1 text-sm font-bold ${statusStyles[a.status]}`}>{a.status}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
