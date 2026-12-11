import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminNotificationsProvider, AdminTabs } from "@/components/AdminNotifications";
import { loadAdminCounts } from "@/lib/admin-notifications";
import { getAdmin } from "@/lib/supabase/auth";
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
  const counts = await loadAdminCounts(admin.email!);
  return (
    <AdminNotificationsProvider initial={counts}>
      <div className="bg-navy text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-lime">Alluride admin</p>
            <p className="text-sm text-white/80">{admin.email}</p>
          </div>
          <nav aria-label="Admin" className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            <AdminTabs />
            <form action={signOutAndLeave}>
              <button type="submit" className="rounded-full px-4 py-2 hover:bg-white/10">Sign out</button>
            </form>
          </nav>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">{children}</div>
    </AdminNotificationsProvider>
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
