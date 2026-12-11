import { redirect } from "next/navigation";
import { CompanyLogo } from "@/components/CompanyLogo";
import { NewEntries, NewTag } from "@/components/AdminNotifications";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { followerCounts } from "@/lib/follows";
import { removeLogo, setEmployerVerified, toggleActive, togglePartner } from "./actions";
import { AddSourceForm, CheckNowButton, CompanyDetailsForm, DeleteSourceForm, GeneralApplicationForm, LogoUploadForm } from "./SourceForms";
import { nowMs } from "@/lib/employer";
import { SourceSearch } from "./SourceSearch";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata = { title: "Companies" };

type SourceRow = {
  id: string;
  company_name: string;
  company_type: string | null;
  careers_url: string | null;
  website: string | null;
  logo_url: string | null;
  logo_color: "navy" | "lime";
  active: boolean;
  is_partner: boolean;
  employer_id: string | null;
  employer_verified: boolean;
  employer: { name: string } | null;
  slug: string | null;
  category: string;
  location: string | null;
  description: string | null;
  what_they_do: string | null;
  known_for: string | null;
  company_size: string | null;
  founded_year: number | null;
  linkedin_url: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  youtube_url: string | null;
  ein: string | null;
  nonprofit_type: string | null;
  nonprofit_verified: boolean;
  general_apply_url: string | null;
  general_departments: string[];
  general_suggested: boolean;
  last_checked_at: string | null;
  last_status: string | null;
  last_job_count: number | null;
  created_at: string;
};

export default async function SourcesPage() {
  if (!(await getAdmin())) redirect("/admin/login");
  const { data, error } = await createAdminClient()
    .from("employer_sources")
    .select("id, company_name, company_type, careers_url, website, logo_url, logo_color, active, is_partner, employer_id, employer_verified, employer:employers!employer_sources_employer_id_fkey(name), slug, category, location, description, what_they_do, known_for, company_size, founded_year, linkedin_url, instagram_url, facebook_url, youtube_url, ein, nonprofit_type, nonprofit_verified, general_apply_url, general_departments, general_suggested, last_checked_at, last_status, last_job_count, created_at")
    .order("company_name");
  if (error) throw new Error(`Could not load sources: ${error.message}`);
  const sources = data as unknown as SourceRow[];
  const followers = await followerCounts();
  const { data: generalRows } = await createAdminClient()
    .from("jobs")
    .select("source_id, status, valid_through")
    .eq("kind", "general");
  const now = nowMs();
  const general = new Map(
    (generalRows ?? []).map((g) => [g.source_id as string, g.status === "active" && new Date(g.valid_through).getTime() > now ? g.valid_through as string : null]),
  );
  const expired = (generalRows ?? []).filter((g) => g.status === "active" && new Date(g.valid_through).getTime() <= now).length;
  const expiringSoon = (generalRows ?? []).filter((g) => {
    const end = new Date(g.valid_through).getTime();
    return g.status === "active" && end > now && end - now < 7 * 86_400_000;
  }).length;

  return (
    <>
      <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Companies</h1>
      {sources.length > 0 && <SourceSearch total={sources.length} />}
      <p className="mt-2 max-w-2xl text-muted">
        Employers whose own careers pages Alluride imports jobs from. New jobs go to <strong>Review</strong> before
        they appear on the site. Jobs that disappear from a careers page are taken down automatically.
      </p>

      <NewEntries section="companies" items={sources.map((s) => ({ id: s.id, name: s.company_name, at: s.created_at }))} />
      {expiringSoon > 0 && (
        <p className="mt-4 rounded-2xl bg-lavender px-5 py-3 font-semibold text-navy">
          {expiringSoon} general {expiringSoon === 1 ? "application expires" : "applications expire"} within 7 days. Open &ldquo;General application&rdquo; on {expiringSoon === 1 ? "that company" : "those companies"} and click Save &amp; renew.
        </p>
      )}
      {expired > 0 && (
        <p className="mt-4 rounded-2xl bg-lime px-5 py-3 font-semibold text-navy">
          {expired} general {expired === 1 ? "application has" : "applications have"} expired. Open &ldquo;General application&rdquo; on {expired === 1 ? "that company" : "those companies"} and click Save &amp; renew.
        </p>
      )}
      <div className="mt-8">
        <AddSourceForm />
      </div>

      <h2 className="mt-10 font-heading text-2xl font-extrabold">Your employers ({sources.length})</h2>
      {sources.length === 0 ? (
        <p className="mt-4 rounded-3xl bg-white p-8 text-center text-muted">No employers yet. Add one above.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {sources.map((s) => (
            <li
              key={s.id}
              id={`entry-${s.id}`}
              data-source-search={[s.company_name, s.company_type, s.website, s.careers_url, s.location, s.slug].filter(Boolean).join(" ").toLowerCase()}
              className={`scroll-mt-36 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5 ${s.active ? "" : "opacity-60"}`}
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex min-w-0 gap-4">
                  <CompanyLogo logoUrl={s.logo_url} color={s.logo_color} />
                  <div className="min-w-0">
                    <p className="font-heading text-lg font-bold">
                      {s.company_name}
                      <NewTag section="companies" at={s.created_at} />
                      {!s.active && <span className="ml-2 rounded-full bg-navy/10 px-2 py-0.5 text-xs">Paused</span>}
                      {s.is_partner && <span className="ml-2 rounded-full bg-lime px-2 py-0.5 text-xs">Partner</span>}
                      {(followers.get(s.id) ?? 0) > 0 && (
                        <span className="ml-2 rounded-full bg-lavender px-2 py-0.5 text-xs">{followers.get(s.id)} {followers.get(s.id) === 1 ? "follower" : "followers"}</span>
                      )}
                    </p>
                    {s.company_type && <p className="text-sm text-muted">{s.company_type}</p>}
                    {s.employer_id && (
                      <form action={setEmployerVerified} className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                        <input type="hidden" name="id" value={s.id} />
                        <input type="hidden" name="verified" value={String(!s.employer_verified)} />
                        <span className={`rounded-full px-2 py-0.5 font-semibold ${s.employer_verified ? "bg-lime" : "bg-red-100 text-red-800"}`}>
                          Employer account{s.employer_verified ? " · verified" : " · needs verifying"}
                        </span>
                        <button type="submit" className="font-semibold underline">{s.employer_verified ? "Unverify" : "Verify employer"}</button>
                      </form>
                    )}
                    {s.careers_url ? (
                      <a href={s.careers_url} target="_blank" rel="noopener nofollow" className="block truncate text-sm underline">{s.careers_url}</a>
                    ) : (
                      <p className="text-sm text-muted">Posts directly on Alluride (no careers page to import)</p>
                    )}
                    <p className="mt-2 text-sm">
                      {s.last_checked_at
                        ? <>Last checked {new Date(s.last_checked_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}: {s.last_status}</>
                        : "Not checked yet."}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-start gap-3 lg:items-end">
                  {s.active && s.careers_url && <CheckNowButton id={s.id} name={s.company_name} />}
                  <form action={togglePartner} className="text-right">
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="is_partner" value={String(!s.is_partner)} />
                    <button type="submit" className="text-sm font-semibold underline">
                      {s.is_partner ? "Remove partner status" : "Mark as partner"}
                    </button>
                  </form>
                  <form action={toggleActive}>
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="active" value={String(!s.active)} />
                    <button type="submit" className="text-sm font-semibold underline">
                      {s.active ? "Pause imports" : "Resume imports"}
                    </button>
                  </form>
                  <DeleteSourceForm id={s.id} name={s.company_name} />
                </div>
              </div>
              <details className="mt-4 border-t border-navy/10 pt-4">
                <summary className="cursor-pointer text-sm font-semibold">
                  Directory details{s.slug && <> · <a href={`/companies/${s.slug}`} target="_blank" className="underline">view public page</a></>}
                </summary>
                <CompanyDetailsForm id={s.id} d={s} />
              </details>
              <details className="mt-4 border-t border-navy/10 pt-4" open={s.general_suggested && !general.get(s.id)}>
                <summary className="cursor-pointer text-sm font-semibold">
                  General application
                  {general.get(s.id) ? <span className="ml-2 rounded-full bg-lime px-2 py-0.5 text-xs">On</span>
                    : general.has(s.id) ? <span className="ml-2 rounded-full bg-navy/10 px-2 py-0.5 text-xs">Off / expired</span>
                    : s.general_suggested ? <span className="ml-2 rounded-full bg-violet px-2 py-0.5 text-xs text-white">Suggested</span> : null}
                </summary>
                <GeneralApplicationForm
                  id={s.id}
                  live={!!general.get(s.id)}
                  liveUntil={general.get(s.id) ? new Date(general.get(s.id)!).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : null}
                  url={s.general_apply_url}
                  departments={s.general_departments ?? []}
                  suggested={s.general_suggested}
                  nonprofit={s.category === "nonprofit"}
                />
              </details>
              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-navy/10 pt-4">
                <span className="text-sm font-semibold">Logo:</span>
                <LogoUploadForm id={s.id} />
                {s.logo_url && (
                  <form action={removeLogo}>
                    <input type="hidden" name="id" value={s.id} />
                    <button type="submit" className="text-sm underline">Use Alluride “A” instead</button>
                  </form>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
