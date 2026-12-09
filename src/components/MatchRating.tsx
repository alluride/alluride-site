import type { Match, MatchLevel } from "@/lib/resume-match";

// Resume match rating (Strong / Possible / Weak) shown to applicants, employers and admin.
// Lime only as a background with dark text (brand rule).

const BADGE: Record<MatchLevel, string> = {
  Strong: "bg-lime text-navy",
  Possible: "bg-lavender text-violet-ink",
  Weak: "bg-navy/10 text-navy",
};

const DOTS: Record<MatchLevel, number> = { Strong: 3, Possible: 2, Weak: 1 };

/** Small pill for lists: "Strong match". */
export function MatchBadge({ level, className = "" }: { level: MatchLevel; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${BADGE[level]} ${className}`}>
      <span aria-hidden="true" className="tracking-tighter">{"●".repeat(DOTS[level])}{"○".repeat(3 - DOTS[level])}</span>
      {level} match
    </span>
  );
}

/** Full rating with reasons. `dark` = on a near-black background (the applicant's success screen). */
export function MatchDetails({ match, dark = false, heading = "Resume match" }: { match: Match; dark?: boolean; heading?: string }) {
  const muted = dark ? "text-white/75" : "text-muted";
  if (!match.level) {
    return <p className={`text-sm ${muted}`}>We couldn&apos;t rate this resume against the job (it may be an older Word file or a scanned image).</p>;
  }
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className={`font-heading text-lg font-bold ${dark ? "text-white" : ""}`}>{heading}</h2>
        <MatchBadge level={match.level} />
      </div>
      {match.summary && <p className={`mt-2 ${dark ? "text-white/90" : ""}`}>{match.summary}</p>}
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {match.strengths.length > 0 && (
          <div>
            <h3 className={`text-sm font-bold uppercase tracking-wide ${muted}`}>What fits</h3>
            <ul className="mt-1 space-y-1">
              {match.strengths.map((s) => (
                <li key={s} className="flex gap-2"><span aria-hidden="true" className={dark ? "text-lime" : "text-violet-ink"}>✓</span>{s}</li>
              ))}
            </ul>
          </div>
        )}
        {match.gaps.length > 0 && (
          <div>
            <h3 className={`text-sm font-bold uppercase tracking-wide ${muted}`}>Not shown in the resume</h3>
            <ul className="mt-1 space-y-1">
              {match.gaps.map((g) => (
                <li key={g} className="flex gap-2"><span aria-hidden="true" className={muted}>–</span>{g}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <p className={`mt-3 text-xs ${muted}`}>
        An automatic comparison of the resume with the job posting, as a guide only. It never hides or rejects an application.
      </p>
    </div>
  );
}
