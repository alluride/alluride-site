import { redirect } from "next/navigation";
import { getJobCategory } from "@/lib/job-categories";
import { NewTag } from "@/components/AdminNotifications";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { AVAILABILITY, listHideableCompanies, TALENT_COLUMNS, type TalentProfile } from "@/lib/talent";
import { deleteTalent, setAdminHidden } from "./actions";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata = { title: "Talent" };

const date = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default async function TalentAdminPage() {
  if (!(await getAdmin())) redirect("/admin/login");
  const { data } = await createAdminClient()
    .from("talent_profiles")
    .select(TALENT_COLUMNS)
    .order("created_at", { ascending: false })
    .limit(500);
  const rows = (data ?? []) as TalentProfile[];
  const companyName = new Map((await listHideableCompanies()).map((c) => [c.id, c.name]));
  const searchable = rows.filter((r) => r.visible && !r.admin_hidden).length;

  return (
    <>
      <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Talent profiles</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Job seekers who chose to let powersports employers find them, from the talent profile page or the opt-in box on
        the apply form. Employer search comes in Phase C; until then only you can see these.
      </p>
      <dl className="mt-6 grid grid-cols-3 gap-4">
        {[
          ["Profiles", rows.length],
          ["Searchable", searchable],
          ["From applications", rows.filter((r) => r.source === "application").length],
        ].map(([l, n]) => (
          <div key={l} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-navy/5">
            <dt className="text-sm text-muted">{l}</dt>
            <dd className="font-heading text-3xl font-extrabold">{n}</dd>
          </div>
        ))}
      </dl>

      {rows.length === 0 ? (
        <p className="mt-8 rounded-3xl bg-white p-8 text-center">No talent profiles yet. They&apos;ll appear here as job seekers opt in.</p>
      ) : (
        <ul className="mt-8 space-y-4">
          {rows.map((r) => {
            const roles = [...r.roles.map((s) => getJobCategory(s)?.name ?? s), ...(r.other_role ? [`Other: ${r.other_role}`] : [])];
            const hidden = !r.visible || r.admin_hidden;
            return (
              <li key={r.id} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-heading text-xl font-bold">{r.full_name}<NewTag section="talent" at={r.created_at} /></p>
                    {r.headline && <p className="text-muted">{r.headline}</p>}
                    <p className="mt-1 text-sm">
                      {[r.city, r.state].filter(Boolean).join(", ")}
                      {r.postal_code ? ` ${r.postal_code}` : ""}
                      {r.willing_to_relocate ? " · Open to moving" : ""}
                      {r.years_experience != null ? ` · ${r.years_experience} yrs` : ""}
                      {r.availability ? ` · ${AVAILABILITY[r.availability]}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs font-bold">
                    <span className={`rounded-full px-3 py-1 ${hidden ? "bg-sand" : "bg-lime text-navy"}`}>
                      {r.admin_hidden ? "Hidden by you" : r.visible ? "Searchable" : "Hidden by them"}
                    </span>
                    <span className="rounded-full bg-lavender px-3 py-1">{r.source === "application" ? "From an application" : "Profile page"}</span>
                    {r.ai_filled_at && <span className="rounded-full bg-lavender px-3 py-1">Used resume reader</span>}
                  </div>
                </div>
                {roles.length > 0 ? (
                  <p className="mt-3 text-sm"><strong>Wants:</strong> {roles.join(" · ")}</p>
                ) : (
                  <p className="mt-3 text-sm text-muted">Hasn&apos;t picked the jobs they want yet.</p>
                )}
                {r.wants_next && <p className="mt-1 text-sm"><strong>Wants next:</strong> {r.wants_next}</p>}
                {r.summary && <p className="mt-1 text-sm"><strong>Summary{r.summary_approved ? "" : " (not shown to employers)"}:</strong> {r.summary}</p>}
                {r.skills.length > 0 && <p className="mt-1 text-sm"><strong>Skills:</strong> {r.skills.join(", ")}</p>}
                {r.brands.length > 0 && <p className="mt-1 text-sm"><strong>Brands:</strong> {r.brands.join(", ")}</p>}
                {(r.hidden_company_ids.length > 0 || r.hidden_domains.length > 0) && (
                  <p className="mt-1 text-sm">
                    <strong>Hidden from ({r.hidden_company_ids.length + r.hidden_domains.length}):</strong>{" "}
                    {[...r.hidden_company_ids.map((id) => companyName.get(id) ?? "(removed company)"), ...r.hidden_domains].join(", ")}
                  </p>
                )}
                {r.certifications.length > 0 && <p className="mt-1 text-sm"><strong>Certifications:</strong> {r.certifications.join(", ")}</p>}
                <p className="mt-1 text-sm">
                  <strong>Contact:</strong> <a href={`mailto:${r.email}`} className="underline">{r.email}</a>
                  {r.phone ? ` · ${r.phone}` : ""} · joined {date(r.created_at)}
                  {r.profile_link && <> · <a href={r.profile_link} target="_blank" rel="noopener noreferrer nofollow" className="underline">Link ↗</a></>}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-navy/10 pt-4">
                  {r.resume_path && (
                    <a href={`/admin/talent-resume/${r.id}`} className="rounded-full bg-navy px-5 py-2 text-sm font-bold text-lime">Download resume</a>
                  )}
                  <form action={setAdminHidden}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="hidden" value={r.admin_hidden ? "off" : "on"} />
                    <button type="submit" className="rounded-full border-2 border-navy px-5 py-2 text-sm font-bold">{r.admin_hidden ? "Unhide" : "Hide from search"}</button>
                  </form>
                  <form action={deleteTalent} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={r.id} />
                    <label className="flex items-center gap-1 text-sm"><input type="checkbox" name="confirm" className="h-4 w-4 accent-red-700" /> Confirm</label>
                    <button type="submit" className="rounded-full border-2 border-red-700 px-5 py-2 text-sm font-bold text-red-800">Delete</button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
