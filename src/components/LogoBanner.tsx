import Link from "next/link";
import type { BannerLogo } from "@/lib/banner";

/**
 * Endlessly scrolling row of company logos. Pauses when hovered or focused;
 * stays still (and wraps instead) for people who prefer reduced motion.
 */
export function LogoBanner({ heading, logos }: { heading: string; logos: BannerLogo[] }) {
  // Repeat short lists so the strip is always wider than the screen.
  const base = logos.length < 8 ? [...logos, ...logos, ...logos].slice(0, Math.max(8, logos.length)) : logos;
  const tile = (l: BannerLogo, i: number, hidden: boolean) => (
    <li key={`${hidden ? "b" : "a"}-${i}-${l.name}`} aria-hidden={hidden || undefined}>
      <Link
        href={`/jobs?q=${encodeURIComponent(l.name)}`}
        tabIndex={hidden ? -1 : undefined}
        className="flex h-16 w-36 items-center justify-center rounded-2xl bg-white px-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:h-20 sm:w-44"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- small logos from our own storage */}
        <img src={l.logoUrl} alt={hidden ? "" : `${l.name} jobs`} className="max-h-10 max-w-full object-contain sm:max-h-12" loading="lazy" />
      </Link>
    </li>
  );

  return (
    <section aria-labelledby="logo-banner-heading" className="border-t border-white/10 bg-navy py-10 text-white">
      <h2 id="logo-banner-heading" className="px-4 text-center text-xs font-bold uppercase tracking-[0.14em] text-white/85">
        {heading}
      </h2>
      <div className="logo-marquee group mt-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        <div className="logo-marquee-track flex w-max group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]">
          <ul className="logo-marquee-list flex gap-4 pr-4">{base.map((l, i) => tile(l, i, false))}</ul>
          {/* second copy makes the loop seamless; hidden from screen readers and keyboard */}
          <ul className="logo-marquee-copy flex gap-4 pr-4">{base.map((l, i) => tile(l, i, true))}</ul>
        </div>
      </div>
    </section>
  );
}
