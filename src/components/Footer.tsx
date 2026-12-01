import Link from "next/link";
import { Logo } from "./Logo";
import { CookieSettingsButton } from "./CookieBanner";
import { SOCIAL_LINKS } from "@/lib/site";

const columns = [
  {
    title: "Job seekers",
    links: [
      { label: "Find jobs", href: "/jobs" },
      { label: "Companies", href: "/companies" },
      { label: "Jobs by role", href: "/jobs/role/technician" },
      { label: "Jobs near me", href: "/jobs/near-me" },
      { label: "Get found by employers", href: "/talent" },
      { label: "Remote jobs", href: "/jobs/location/remote" },
      { label: "Pay guide", href: "/pay-guide" },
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

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
    </svg>
  );
}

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
          <ul className="mt-5 flex gap-3" aria-label="Alluride on social media">
            {SOCIAL_LINKS.map((s) => (
              <li key={s.name}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener me"
                  aria-label={`Alluride on ${s.name} (opens in a new tab)`}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-lime hover:text-navy"
                >
                  {s.name === "Instagram" ? <InstagramIcon /> : <YouTubeIcon />}
                </a>
              </li>
            ))}
          </ul>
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
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/privacy" className="hover:text-white">Privacy policy</Link>
            <Link href="/terms" className="hover:text-white">Terms of use</Link>
            <Link href="/accessibility" className="hover:text-white">Accessibility</Link>
            <CookieSettingsButton className="hover:text-white" />
          </div>
        </div>
      </div>
    </footer>
  );
}
