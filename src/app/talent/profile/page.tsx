import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getUser } from "@/lib/employer";
import { CERTIFICATIONS, getTalentForUser, listHideableCompanies } from "@/lib/talent";
import { listFollows } from "@/lib/follows";
import { deleteTalentProfile, setFollowEmails, setTalentVisibility, talentSignOut, unfollowCompany } from "../actions";
import { TalentProfileForm, type TalentInitial } from "./TalentProfileForm";

// Signed-in page: always loads live, private data when opened (not pre-built).
export const instant = false;

export const metadata: Metadata = {
  title: "My talent profile",
  robots: { index: false, follow: false },
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function Profile({ searchParams }: { searchParams: PageProps<"/talent/profile">["searchParams"] }) {
  const user = await getUser();
  if (!user) redirect("/talent");
  const sp = await searchParams;
  const [p, follows, companies] = await Promise.all([getTalentForUser(user), listFollows(user.id), listHideableCompanies()]);
  const emailsOn = follows.some((f) => f.emails);
  const known = new Set<string>(CERTIFICATIONS);
  const initial: TalentInitial = {
    full_name: p?.full_name ?? "",
    phone: p?.phone ?? "",
    headline: p?.headline ?? "",
    roles: p?.roles ?? [],
    years_experience: p?.years_experience?.toString() ?? "",
    city: p?.city ?? "",
    state: p?.state ?? "",
    postal_code: p?.postal_code ?? "",
    willing_to_relocate: p?.willing_to_relocate ?? false,
    brands: (p?.brands ?? []).join(", "),
    certifications: (p?.certifications ?? []).filter((c) => known.has(c)),
    other_certifications: (p?.certifications ?? []).filter((c) => !known.has(c)).join(", "),
    has_endorsement: p?.has_endorsement === true ? "yes" : p?.has_endorsement === false ? "no" : "",
    has_own_tools: p?.has_own_tools === true ? "yes" : p?.has_own_tools === false ? "no" : "",
    availability: p?.availability ?? "",
    pay_min: p?.pay_min?.toString() ?? "",
    pay_unit: p?.pay_unit ?? "HOUR",
    resume_filename: p?.resume_filename ?? null,
    skills: (p?.skills ?? []).join(", "),
    summary: p?.summary ?? "",
    summary_approved: p?.summary_approved ?? false,
    wants_next: p?.wants_next ?? "",
    other_role: p?.other_role ?? "",
    profile_link: p?.profile_link ?? "",
    hidden_company_ids: p?.hidden_company_ids ?? [],
    hidden_domains: (p?.hidden_domains ?? []).join(", "),
  };

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">Talent profile</p>
          <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight">{p ? "My talent profile" : "Create your talent profile"}</h1>
          <p className="mt-2 text-muted">Signed in as {user.email}</p>
        </div>
        <form action={talentSignOut}>
          <button type="submit" className="rounded-full border-2 border-navy px-5 py-2 text-sm font-bold hover:bg-navy hover:text-white">Sign out</button>
        </form>
      </div>

      {one(sp.emails) === "stopped" && (
        <p role="status" className="mt-6 rounded-2xl bg-lime px-4 py-3 font-semibold text-navy">You won&apos;t get new-job emails from companies you follow anymore. You can turn them back on below.</p>
      )}

      {follows.length > 0 && (
        <section aria-labelledby="follows-heading" className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="follows-heading" className="font-heading text-xl font-bold">Companies you follow ({follows.length})</h2>
            <form action={setFollowEmails}>
              <input type="hidden" name="emails" value={emailsOn ? "off" : "on"} />
              <button type="submit" className="rounded-full border-2 border-navy px-4 py-1.5 text-sm font-bold hover:bg-navy hover:text-white">
                {emailsOn ? "Stop new-job emails" : "Email me new jobs"}
              </button>
            </form>
          </div>
          <p className="mt-1 text-sm text-muted">
            {emailsOn ? "We email you (at most once a day) when these companies post new jobs." : "New-job emails are off."}
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {follows.map((f) => (
              <li key={f.companyId} className="flex items-center gap-1 rounded-full border border-navy/20 bg-sand py-1 pr-1 pl-4 text-sm">
                {f.slug ? <Link href={`/companies/${f.slug}`} className="font-semibold hover:underline">{f.name}</Link> : <span className="font-semibold">{f.name}</span>}
                <form action={unfollowCompany}>
                  <input type="hidden" name="company_id" value={f.companyId} />
                  <button type="submit" aria-label={`Unfollow ${f.name}`} className="rounded-full px-2.5 py-1 font-bold hover:bg-navy hover:text-white">×</button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}

      {p && (
        <div className={`mt-6 flex flex-col gap-3 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between ${p.visible ? "bg-lime" : "bg-white ring-1 ring-navy/10"}`}>
          <p className="font-semibold">
            {p.visible
              ? "✓ Your profile is on. Employers will be able to find you when talent search opens."
              : "Your profile is hidden. Employers can't find you."}
            {p.source === "application" && !p.roles.length && " Add the jobs you want below to finish it."}
          </p>
          <form action={setTalentVisibility}>
            <input type="hidden" name="visible" value={p.visible ? "off" : "on"} />
            <button type="submit" className="rounded-full bg-navy px-5 py-2 text-sm font-bold text-lime">{p.visible ? "Hide my profile" : "Show my profile"}</button>
          </form>
        </div>
      )}

      <div className="mt-8">
        <TalentProfileForm initial={initial} isNew={!p} companies={companies} />
      </div>

      {p && (
        <section aria-labelledby="delete-heading" className="mt-12 rounded-3xl bg-white p-6 ring-1 ring-red-200">
          <h2 id="delete-heading" className="font-heading text-xl font-bold">Delete my profile</h2>
          <p className="mt-2 text-muted">This removes your talent profile and resume from Alluride for good. Applications you&apos;ve sent to employers aren&apos;t affected.</p>
          <form action={deleteTalentProfile} className="mt-4 space-y-3">
            <label className={`flex items-center gap-2 ${one(sp.confirm) ? "font-bold text-red-800" : ""}`}>
              <input type="checkbox" name="confirm" className="h-5 w-5 accent-red-700" /> Yes, delete my profile and resume
            </label>
            <button type="submit" className="rounded-full border-2 border-red-700 px-5 py-2 text-sm font-bold text-red-800 hover:bg-red-700 hover:text-white">Delete profile</button>
          </form>
        </section>
      )}
      <p className="mt-8 text-sm text-muted">
        Questions? <Link href="/contact" className="underline">Contact us</Link>. See our <Link href="/privacy#talent" className="underline">Privacy policy</Link>.
      </p>
    </>
  );
}

export default function TalentProfilePage({ searchParams }: PageProps<"/talent/profile">) {
  return (
    <div className="bg-sand">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Suspense fallback={<p className="py-20 text-center font-semibold">Loading your profile…</p>}>
          <Profile searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
