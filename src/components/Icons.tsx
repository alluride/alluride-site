// Small line icons (Lucide-style), drawn inline so no icon library is needed.
type P = { className?: string };
const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
  viewBox: "0 0 24 24",
};

export const SearchIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const PinIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" /><circle cx="12" cy="9" r="2.5" /></svg>
);
export const BriefcaseIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /></svg>
);
export const DollarIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}><circle cx="12" cy="12" r="9" /><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6.5v11" /></svg>
);
export const LevelIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}><path d="M6 20v-5M12 20V10M18 20V4" /></svg>
);
export const WrenchIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}><path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 8-8M14.7 6.3 13 4.6a4 4 0 0 0-5.6 5.6L3 14.6 6.4 18l4.4-4.4" /></svg>
);
export const ClipboardIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}><rect x="6" y="4" width="12" height="17" rx="2" /><path d="M9 4h6v3H9zM9 12h6M9 16h4" /></svg>
);
export const BoxIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}><path d="M21 8 12 3 3 8v8l9 5 9-5Z" /><path d="m3 8 9 5 9-5M12 13v8" /></svg>
);
export const TagIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9Z" /><circle cx="7.5" cy="7.5" r="1.5" /></svg>
);
export const UsersIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6" /></svg>
);
export const PenIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}><path d="m12 19 7-7 3 3-7 7zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18zM2 2l7.6 7.6" /><circle cx="11" cy="11" r="2" /></svg>
);
export const MegaphoneIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}><path d="M3 10v4h4l5 4V6L7 10Z" /><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" /></svg>
);
export const SparkIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}><path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" /></svg>
);
export const ArrowRightIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const MenuIcon = ({ className = "h-6 w-6" }: P) => (
  <svg {...base} className={className}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
export const TruckIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></svg>
);

/** Nonprofit: two hands holding a heart (violet heart, navy lines). */
export const NonprofitIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}>
    <path d="M12 7.4C10.9 5.2 7.5 5.5 7.5 8c0 1.9 2.6 3.7 4.5 5.1 1.9-1.4 4.5-3.2 4.5-5.1 0-2.5-3.4-2.8-4.5-.6z" fill="#8C26F3" />
    <path d="M3 9.5v6.2c0 .9.4 1.7 1.1 2.2L8 21v2" />
    <path d="M8 21l-2.4-3.6a1.4 1.4 0 0 1 2.2-1.7L10.3 18.5" />
    <path d="M21 9.5v6.2c0 .9-.4 1.7-1.1 2.2L16 21v2" />
    <path d="M16 21l2.4-3.6a1.4 1.4 0 0 0-2.2-1.7L13.7 18.5" />
    <path d="M10.3 18.5c.9.9 1.7 1.6 1.7 4.5M13.7 18.5c-.9.9-1.7 1.6-1.7 4.5" />
  </svg>
);
