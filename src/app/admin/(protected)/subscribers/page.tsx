import { redirect } from "next/navigation";
import { NewTag } from "@/components/AdminNotifications";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { ConfirmButton } from "../review/BulkBar";
import { deleteSubscriber, unsubscribeSubscriber } from "./actions";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata = { title: "Subscribers" };

const LABEL: Record<string, string> = { active: "Subscribed", pending: "Not confirmed yet", unsubscribed: "Unsubscribed" };

export default async function SubscribersPage() {
  if (!(await getAdmin())) redirect("/admin/login");
  const { data } = await createAdminClient()
    .from("subscribers")
    .select("email, status, created_at, confirmed_at")
    .order("created_at", { ascending: false })
    .limit(500);
  const rows = data ?? [];
  const count = (s: string) => rows.filter((r) => r.status === s).length;
  const date = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—");

  return (
    <>
      <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Job alert subscribers</h1>
      <p className="mt-2 max-w-2xl text-muted">
        People who signed up for the weekly job alerts email. They count as subscribed only after clicking the
        confirmation link. Alerts go out on Mondays once the site is live.
      </p>
      <dl className="mt-6 grid grid-cols-3 gap-4">
        {(["active", "pending", "unsubscribed"] as const).map((s) => (
          <div key={s} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5">
            <dt className="text-sm text-muted">{LABEL[s]}</dt>
            <dd className="mt-1 font-heading text-3xl font-extrabold">{count(s)}</dd>
          </div>
        ))}
      </dl>
      {rows.length === 0 ? (
        <p className="mt-8 rounded-3xl bg-white p-8 text-center text-muted">No sign-ups yet. The form is at the bottom of the home page.</p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-3xl bg-white shadow-sm ring-1 ring-navy/5">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-navy/10 text-muted">
              <tr><th className="p-4 font-semibold">Email</th><th className="p-4 font-semibold">Status</th><th className="p-4 font-semibold">Signed up</th><th className="p-4 font-semibold">Confirmed</th><th className="p-4 font-semibold"><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.email} className="border-b border-navy/5 last:border-0">
                  <td className="break-all p-4 font-semibold">{r.email}<NewTag section="subscribers" at={r.created_at} /></td>
                  <td className="p-4">{LABEL[r.status] ?? r.status}</td>
                  <td className="p-4">{date(r.created_at)}</td>
                  <td className="p-4">{date(r.confirmed_at)}</td>
                  <td className="p-4">
                    <form className="flex justify-end gap-2">
                      <input type="hidden" name="email" value={r.email} />
                      {r.status !== "unsubscribed" && (
                        <ConfirmButton
                          formAction={unsubscribeSubscriber}
                          message={`Unsubscribe ${r.email}? They'll stop getting job alerts but stay on the list as Unsubscribed.`}
                          className="rounded-full border-2 border-navy px-3 py-1 text-xs font-bold hover:bg-lavender"
                        >
                          Unsubscribe<span className="sr-only"> {r.email}</span>
                        </ConfirmButton>
                      )}
                      <ConfirmButton
                        formAction={deleteSubscriber}
                        message={`Delete ${r.email}? This removes them completely and can't be undone.`}
                        className="rounded-full border-2 border-red-700 px-3 py-1 text-xs font-bold text-red-700 hover:bg-red-50"
                      >
                        Delete<span className="sr-only"> {r.email}</span>
                      </ConfirmButton>
                    </form>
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
