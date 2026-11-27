import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getAdmin } from "@/lib/supabase/auth";
import { signOut } from "../login/actions";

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
            <Link href="/admin/review" className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20">Jobs</Link>
            <Link href="/admin/sources" className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20">Sources</Link>
            <Link href="/admin/leads" className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20">Leads</Link>
            <Link href="/admin/messages" className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20">Messages</Link>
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
