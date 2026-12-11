import Link from "next/link";
import { redirect } from "next/navigation";
import { joinedThisWeek, loadSignups } from "@/lib/admin-signups";
import { NewTag } from "@/components/AdminNotifications";
import { getAdmin } from "@/lib/supabase/auth";

// Signed-in page: always loads live, private data when opened (not pre-built).
export const instant = false;

export const metadata = { title: "Sign-ups" };

const date = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—");

export default async function SignupsPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  if (!(await getAdmin())) redirect("/admin/login");
  const { show } = await searchParams;
  const all = await loadSignups();
  const marketingOnly = show === "marketing";
  const rows = marketingOnly ? all.filter((r) => r.marketingAt) : all;
  const stats = [
    { label: "Accounts", value: all.length },
    { label: "New this week", value: joinedThisWeek(all) },
    { label: "Job seekers", value: all.filter((r) => r.type === "Job seeker").length },
    { label: "OK to email", value: all.filter((r) => r.marketingAt).length },
  ];
  const tab = (on: boolean) => `rounded-full px-4 py-2 text-sm font-bold ${on ? "bg-navy text-white" : "bg-white text-navy ring-1 ring-navy/10 hover:bg-lavender"}`;

  return (
    <>
      <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Sign-ups</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Everyone with an Alluride account: people who signed in to see company links, followed a company, made a talent
        profile or signed in as an employer. Only email people for marketing if <strong className="text-navy">OK to email</strong> says
        yes: they ticked that box themselves.
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5">
            <dt className="text-sm text-muted">{s.label}</dt>
            <dd className="mt-1 font-heading text-3xl font-extrabold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-wrap items-center gap-2">
        <Link href="/admin/signups" className={tab(!marketingOnly)}>Everyone</Link>
        <Link href="/admin/signups?show=marketing" className={tab(marketingOnly)}>OK to email</Link>
        <a href={`/admin/signups/export${marketingOnly ? "?marketing=1" : ""}`}
          className="ml-auto rounded-full bg-lime px-4 py-2 text-sm font-bold text-navy hover:brightness-95">
          Download spreadsheet (.csv)
        </a>
      </div>

      {rows.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-white p-8 text-center text-muted">
          {marketingOnly ? "Nobody has ticked the marketing box yet." : "No accounts yet."}
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-3xl bg-white shadow-sm ring-1 ring-navy/5">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-navy/10 text-muted">
              <tr>
                <th className="p-4 font-semibold">Email</th>
                <th className="p-4 font-semibold">Type</th>
                <th className="p-4 font-semibold">Signed up via</th>
                <th className="p-4 font-semibold">Joined</th>
                <th className="p-4 font-semibold">Last sign-in</th>
                <th className="p-4 font-semibold">Follows</th>
                <th className="p-4 font-semibold">OK to email</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.email} className="border-b border-navy/5 last:border-0">
                  <td className="break-all p-4 font-semibold">
                    {r.email}
                    <NewTag section="signups" at={r.joined} />
                    {r.hasProfile && <span className="ml-2 rounded-full bg-lavender px-2 py-0.5 text-xs font-bold text-violet-ink">Talent profile</span>}
                  </td>
                  <td className="p-4">{r.type}</td>
                  <td className="p-4">
                    {r.via}
                    {r.page?.startsWith("/companies/") && (
                      <Link href={r.page} className="block text-xs text-violet-ink underline">{r.page.replace("/companies/", "")}</Link>
                    )}
                  </td>
                  <td className="whitespace-nowrap p-4">{date(r.joined)}</td>
                  <td className="whitespace-nowrap p-4">{date(r.lastSignIn)}</td>
                  <td className="p-4">{r.follows || "—"}</td>
                  <td className="whitespace-nowrap p-4">
                    {r.marketingAt ? <span className="font-bold text-green-800">✓ {date(r.marketingAt)}</span> : <span className="text-muted">No</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
