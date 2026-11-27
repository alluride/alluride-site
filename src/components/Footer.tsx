import Link from "next/link";
import { Logo } from "./Logo";

const columns = [
  {
    title: "Job seekers",
    links: [
      { label: "Find jobs", href: "/jobs" },
      { label: "Companies", href: "/companies" },
      { label: "Jobs by role", href: "/jobs/role/technician" },
      { label: "Remote jobs", href: "/jobs/location/remote" },
      { label: "Volunteer", href: "/volunteer" },
      { label: "Job alerts", href: "/#newsletter" },
    ],
  },
  {
    title: "Employers",
    links: [
      { label: "Post a job", href: "/post-a-job" },
      { label: "Pricing", href: "/for-employers#pricing" },
      { label: "Employer dashboard", href: "/employer" },
      { label: "Employer terms", href: "/employer-terms" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Alluride", href: "/about" },
      { label: "Resources", href: "/resources" },
      { label: "Contact", href: "/contact" },
      { label: "Help & FAQ", href: "/help" },
      { label: "Remove my info", href: "/remove-my-info" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
        <div>
          <Logo tone="light" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/80">
            The job board built for the motorcycle and powersports industry. Dealerships, brands, shops and
            race teams hire here.
          </p>
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="text-sm font-bold text-lime">{col.title}</h2>
            <ul className="mt-4 space-y-3 text-sm text-white/85">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-white hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 Alluride. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-white">Privacy policy</Link>
            <Link href="/terms" className="hover:text-white">Terms of use</Link>
            <Link href="/accessibility" className="hover:text-white">Accessibility</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
