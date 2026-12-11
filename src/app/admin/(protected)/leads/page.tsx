import Link from "next/link";
import { redirect } from "next/navigation";
import { NewEntries } from "@/components/AdminNotifications";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { LEAD_STATUSES } from "@/lib/leads";
import { AddLeadForm, LeadCard, type Lead } from "./LeadForms";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata = { title: "Leads" };

export default async function LeadsPage({ searchParams }: PageProps<"/admin/leads">) {
  if (!(await getAdmin())) redirect("/admin/login");
  const sp = await searchParams;
  const filter = typeof sp.status === "string" && (LEAD_STATUSES as readonly string[]).includes(sp.status) ? sp.status : "All";

  const { data, error } = await createAdminClient()
    .from("leads")
    .select("id, company_name, website, company_type, location, contact_name, contact_email, contact_phone, status, notes, last_contacted_at, created_at")
    .order("company_name");
  if (error) {
    return (
      <p className="rounded-3xl bg-red-50 p-6 font-semibold text-red-800">
        The leads list isn&apos;t set up yet. Run database script 5 in Supabase, then refresh this page.
      </p>
    );
  }
  const all = data as Lead[];
  const shown = filter === "All" ? all : all.filter((l) => l.status === filter);

  return (
    <>
      <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Leads</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Companies to pitch Alluride to: a free first job post in exchange for a testimonial. When one says yes, add
        their careers page on <Link href="/admin/companies" className="underline">Companies</Link> and mark them as a partner.
      </p>

      <NewEntries section="leads" items={shown.map((l) => ({ id: l.id, name: l.company_name, at: l.created_at }))} />
      <div className="mt-8"><AddLeadForm /></div>

      <nav aria-label="Filter leads" className="mt-10 flex flex-wrap gap-2">
        {(["All", ...LEAD_STATUSES] as const).map((s) => {
          const count = s === "All" ? all.length : all.filter((l) => l.status === s).length;
          return (
            <Link
              key={s}
              href={s === "All" ? "/admin/leads" : `/admin/leads?status=${encodeURIComponent(s)}`}
              aria-current={filter === s ? "page" : undefined}
              className={`rounded-full border-2 border-navy px-4 py-1.5 text-sm font-bold ${filter === s ? "bg-navy text-white" : "bg-white hover:bg-lavender"}`}
            >
              {s} ({count})
            </Link>
          );
        })}
      </nav>

      {shown.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-white p-8 text-center text-muted">No leads here yet.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {shown.map((l) => <li key={l.id} id={`entry-${l.id}`} className="scroll-mt-24"><LeadCard lead={l} /></li>)}
        </ul>
      )}
    </>
  );
}
