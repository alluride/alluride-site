"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { ADMIN_TABS, type AdminCounts, type AdminSection, type SeenSection } from "@/lib/admin-sections";

// Number badges on the admin tabs, and the "New" tags inside them.
// "Seen" is recorded here in the browser, only when a tab is really opened. Doing it while the page
// renders would be wrong: Next.js pre-loads linked pages in the background.

type Ctx = {
  counts: AdminCounts;
  /** Entries in this tab created after `since` are new on this visit. */
  visit: { section: SeenSection; since: string } | null;
  open: (section: SeenSection) => void;
};
const NotificationsContext = createContext<Ctx | null>(null);

const URL = "/admin/notifications";
const REFRESH_MS = 60_000;

/** Latest numbers, or (with a section) also clears that tab's number. Null if offline or signed out: badges just stay as they are. */
async function request(section?: SeenSection): Promise<{ counts: AdminCounts; previous?: string } | null> {
  try {
    const res = await fetch(URL, section && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ section }) });
    return res.ok && !res.redirected ? await res.json() : null;
  } catch {
    return null;
  }
}

export function AdminNotificationsProvider({ initial, children }: { initial: AdminCounts; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [counts, setCounts] = useState(initial);
  const [visit, setVisit] = useState<Ctx["visit"]>(null);
  const current = useRef<AdminSection | null>(null);

  // The server sends fresh numbers after an action (e.g. publishing a job): use them.
  const [lastInitial, setLastInitial] = useState(initial);
  if (initial !== lastInitial) {
    setLastInitial(initial);
    setCounts(initial);
  }

  const open = useCallback((section: SeenSection) => {
    request(section).then((r) => {
      if (!r) return;
      setCounts(r.counts);
      if (current.current !== section) return; // already moved on to another tab
      setVisit({ section, since: r.previous! });
      router.refresh(); // so anything that arrived in the last moment is on the list, not silently marked seen
    });
  }, [router]);

  const refresh = useCallback(() => {
    if (!document.hidden) request().then((r) => r && setCounts(r.counts));
  }, []);

  // Opening a tab's list clears its number. Going into one application and back is still the same visit.
  useEffect(() => {
    const tab = ADMIN_TABS.find((t) => t.href === pathname);
    const entered = tab && current.current !== tab.section;
    if (entered) current.current = tab.section;
    if (entered && tab.section !== "jobs") open(tab.section);
    else refresh();
  }, [pathname, open, refresh]);

  // Keep the numbers current while admin stays open: every minute, and when returning to this browser tab.
  useEffect(() => {
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [refresh]);

  return <NotificationsContext value={{ counts, visit, open }}>{children}</NotificationsContext>;
}

function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("Admin notifications used outside the admin layout");
  return ctx;
}

/** The admin menu's tabs, each with its number. */
export function AdminTabs() {
  const { counts, open } = useNotifications();
  const pathname = usePathname();
  return ADMIN_TABS.map(({ section, href, label }) => {
    const n = counts[section];
    return (
      <Link
        key={section}
        href={href}
        aria-current={pathname === href ? "page" : undefined}
        // Already on this tab and something new came in: clicking it loads and clears the new entries
        onClick={() => { if (pathname === href && section !== "jobs" && n > 0) open(section); }}
        className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 hover:bg-white/20"
      >
        {label}
        {n > 0 && (
          <span className="min-w-6 rounded-full bg-lime px-2 py-0.5 text-center text-xs font-extrabold text-navy">
            {n > 99 ? "99+" : n}
            <span className="sr-only">{section === "jobs" ? " waiting for review" : " new"}</span>
          </span>
        )}
      </Link>
    );
  });
}

function useIsNew(section: SeenSection) {
  const { visit } = useNotifications();
  const since = visit?.section === section ? Date.parse(visit.since) : Infinity;
  return (at: string) => Date.parse(at) > since;
}

/** "New" tag on an entry that arrived since the tab was last opened. */
export function NewTag({ section, at, label = "New" }: { section: SeenSection; at: string; label?: string }) {
  if (!useIsNew(section)(at)) return null;
  return <span className="ml-2 inline-block whitespace-nowrap rounded-full bg-violet px-2 py-0.5 align-middle font-sans text-xs font-bold normal-case tracking-normal text-white">{label}</span>;
}

/** For A–Z lists, where a new entry could be anywhere: names what's new at the top, with links down to each. */
export function NewEntries({ section, items }: { section: SeenSection; items: { id: string; name: string; at: string }[] }) {
  const isNew = useIsNew(section);
  const fresh = items.filter((i) => isNew(i.at)).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  if (fresh.length === 0) return null;
  return (
    <p className="mt-6 rounded-2xl bg-lavender px-5 py-3">
      <strong>New since your last visit:</strong>{" "}
      {fresh.slice(0, 10).map((i, n) => (
        <span key={i.id}>{n > 0 && ", "}<a href={`#entry-${i.id}`} className="font-semibold underline">{i.name}</a></span>
      ))}
      {fresh.length > 10 && ` and ${fresh.length - 10} more`}
    </p>
  );
}

/** "2 new" on a filter button, so new entries in another view aren't missed. */
export function NewCount({ section, dates }: { section: SeenSection; dates: string[] }) {
  const n = dates.filter(useIsNew(section)).length;
  if (n === 0) return null;
  return <span className="ml-2 rounded-full bg-violet px-2 py-0.5 text-xs text-white">{n} new</span>;
}
