"use client";

import { useEffect, useState } from "react";
import { getApplicationMatch } from "@/app/jobs/[slug]/actions";
import { MatchDetails } from "@/components/MatchRating";
import type { Match } from "@/lib/resume-match";

/** On the "Application sent" screen: checks every 2 seconds (up to ~40s) for the resume rating. */
export function ApplicantMatch({ id, company }: { id: string; company: string }) {
  const [match, setMatch] = useState<Match | "pending" | null>("pending");

  useEffect(() => {
    let tries = 0;
    let stop = false;
    const check = async () => {
      if (stop) return;
      tries++;
      const m = await getApplicationMatch(id).catch(() => "pending" as const);
      if (stop) return;
      if (m !== "pending") return setMatch(m);
      if (tries >= 20) return setMatch(null);
      setTimeout(check, 2000);
    };
    const first = setTimeout(check, 2500);
    return () => {
      stop = true;
      clearTimeout(first);
    };
  }, [id]);

  if (!match) return null; // couldn't get a rating in time: the email will include it if it finishes
  return (
    <div className="mt-6 rounded-2xl bg-white/10 p-5" aria-live="polite">
      {match === "pending" ? (
        <p className="flex items-center gap-3 text-white/90">
          <span aria-hidden="true" className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-lime border-t-transparent" />
          Checking how your resume matches this job…
        </p>
      ) : (
        <>
          <MatchDetails match={match} dark heading="How your resume matches" />
          {match.level && (
            <p className="mt-3 text-sm text-white/90">
              Your application goes to {company} whatever the rating, and their hiring team makes every decision.
            </p>
          )}
        </>
      )}
    </div>
  );
}
