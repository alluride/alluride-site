// The tabs in the admin menu, in order. Shared by the menu (browser) and the counting code (server).

/** Tabs whose badge means "new since you last opened it". */
export const SEEN_SECTIONS = ["applications", "companies", "talent", "leads", "messages", "signups", "subscribers"] as const;
export type SeenSection = (typeof SEEN_SECTIONS)[number];

/** `jobs` is different: it counts jobs waiting for review, so it stays until they're dealt with. */
export type AdminSection = SeenSection | "jobs";
export type AdminCounts = Record<AdminSection, number>;

export const ADMIN_TABS: { section: AdminSection; href: string; label: string }[] = [
  { section: "applications", href: "/admin", label: "Applications" },
  { section: "jobs", href: "/admin/review", label: "Jobs" },
  { section: "companies", href: "/admin/companies", label: "Companies" },
  { section: "talent", href: "/admin/talent", label: "Talent" },
  { section: "leads", href: "/admin/leads", label: "Leads" },
  { section: "messages", href: "/admin/messages", label: "Messages" },
  { section: "signups", href: "/admin/signups", label: "Sign-ups" },
  { section: "subscribers", href: "/admin/subscribers", label: "Subscribers" },
];

export const isSeenSection = (v: unknown): v is SeenSection => (SEEN_SECTIONS as readonly unknown[]).includes(v);
