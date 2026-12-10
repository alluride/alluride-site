import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { signOut } from "../login/actions";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin | Alluride" },
  robots: { index: false, follow: false },
};

async function signOutAndLeave() {
  "use server";
  await signOut();
  redirect("/admin/login");
}

async function Gate({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  // Imported or employer jobs waiting for Eric's review (same count as the Jobs page's Waiting tab)
  const { count } = await createAdminClient()
    .from("jobs")
    .select("id", { count: "exact", head: true })
    .eq("status", "review")
    .eq("kind", "opening")
    .not("slug", "like", "skipped-%");
  const waiting = count ?? 0;
  return (
    <>
      <div className="bg-navy text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-lime">Alluride admin</p>
            <p className="text-sm text-white/80">{admin.email}</p>
          </div>
          <nav aria-label="Admin" className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            <Link href="/admin" className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20">Applications</Link>
            <Link href="/admin/review" className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 hover:bg-white/20">
              Jobs
              {waiting > 0 && (
                <span className="min-w-6 rounded-full bg-lime px-2 py-0.5 text-center text-xs font-extrabold text-navy">
                  {waiting}
                  <span className="sr-only"> waiting for review</span>
                </span>
              )}
            </Link>
            <Link href="/admin/companies" className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20">Companies</Link>
            <Link href="/admin/talent" className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20">Talent</Link>
            <Link href="/admin/leads" className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20">Leads</Link>
            <Link href="/admin/messages" className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20">Messages</Link>
            <Link href="/admin/signups" className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20">Sign-ups</Link>
            <Link href="/admin/subscribers" className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20">Subscribers</Link>
            <form action={signOutAndLeave}>
              <button type="submit" className="rounded-full px-4 py-2 hover:bg-white/10">Sign out</button>
            </form>
          </nav>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">{children}</div>
    </>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[60vh] bg-sand">
      <Suspense fallback={<p className="p-10 text-center font-semibold">Checking sign-in…</p>}>
        <Gate>{children}</Gate>
      </Suspense>
    </div>
  );
}
