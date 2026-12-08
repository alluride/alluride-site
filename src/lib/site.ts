// Site-wide facts. Keep these consistent everywhere (helps SEO and AI tools recognise the brand).
export const SITE_URL = "https://alluride.com";
export const SITE_NAME = "Alluride";
export const SITE_DESCRIPTION =
  "Alluride is the job board built for the powersports and motorcycle industry, connecting skilled people with dealerships, manufacturers and aftermarket brands.";

/** Eric's brand summary (2026-11-28). Used on About and in llms.txt so every place says the same thing. */
export const SITE_SUMMARY = [
  "Alluride is the #1 job board built for the powersports and motorcycle industry. We connect skilled people with the dealerships, manufacturers, and aftermarket brands that keep riders moving.",
  "Our listings cover jobs across the industry, including certified technicians, service managers, district sales reps, and corporate roles nationwide. Employers can reach candidates who already know the industry. Job seekers can find careers that match their skills and their love of riding.",
  "Whether you're hiring your next lead tech or looking for your next job, Alluride is where the motorcycle and powersports industry hires.",
];

/** Alluride's founder (Eric's own facts, 2026-12-07). Used on About, in Organization schema and in llms.txt. */
export const FOUNDER = {
  name: "Eric Lawton Forbes",
  jobTitle: "Founder",
  /** One-line bio for schema and llms.txt. */
  summary:
    "Eric Lawton Forbes founded Alluride after working in the motorcycle industry since 2007, in sales, inside sales for a distributor, ecommerce and retail, including at Cycle Gear, RevZilla and SpeedAddicts.com. He is also the founder of Podiumup, a track day and motorcycle events calendar app.",
  employers: ["Cycle Gear", "RevZilla", "SpeedAddicts.com"],
  /** Headshot (square, 320px WebP) in public/images. */
  image: "/images/eric-forbes.webp",
  podiumupUrl: "https://play.google.com/store/apps/details?id=com.podiumup.app",
};

export const mainNav = [
  { label: "Find jobs", href: "/jobs" },
  { label: "Companies", href: "/companies" },
  { label: "Resources", href: "/resources" },
  { label: "For employers", href: "/for-employers" },
];

/** Shown instead of the company name on confidential job postings. */
export const CONFIDENTIAL_NAME = "Confidential company";

/** Alluride on social media (footer icons, Organization schema sameAs, llms.txt). */
export const SOCIAL_LINKS = [
  { name: "Instagram", href: "https://www.instagram.com/alluride_jobs/" },
  { name: "YouTube", href: "https://www.youtube.com/@AlluRideJobs" },
  { name: "TikTok", href: "https://www.tiktok.com/@alluride" },
] as const;
