import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { default: "Employer dashboard", template: "%s | Employer dashboard | Alluride" },
  robots: { index: false, follow: false }, // private area: keep out of Google
};

export default function EmployerLayout({ children }: LayoutProps<"/employer">) {
  return (
    <div className="bg-sand">
      <div className="bg-navy text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-lime">Employer dashboard</p>
            <p className="font-heading text-lg font-bold">Ridgeline Powersports</p>
          </div>
          <nav aria-label="Employer" className="flex flex-wrap gap-2 text-sm font-semibold">
            <Link href="/employer" className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20">My jobs</Link>
            <Link href="/post-a-job" className="rounded-full bg-lime px-4 py-2 text-navy hover:brightness-95">Post a job</Link>
          </nav>
        </div>
      </div>
      <p className="bg-lime/60 px-4 py-2 text-center text-sm font-semibold">
        Preview with sample data. Real jobs and applicants appear once the database is connected.
      </p>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">{children}</div>
    </div>
  );
}
