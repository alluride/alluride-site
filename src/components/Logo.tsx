import Link from "next/link";

/** The Alluride "A" mark, traced from Logo/Alluride_A_Icon.JPG. Uses currentColor. */
export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="140 170 745 680" className={className} aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M242 663 L440 270 Q452 247 475 239 L610 183 L573 253 L872 837 L697 768 Q640 650 520 642 Q400 640 330 775 L152 840 Q300 580 580 570 L603 570 L512 375 L428 553 Q320 590 242 663 Z"
      />
    </svg>
  );
}

export function Logo({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const markColor = tone === "dark" ? "text-violet-ink" : "text-lime";
  const textColor = tone === "dark" ? "text-navy" : "text-white";
  return (
    <Link href="/" className="inline-flex items-center gap-2" aria-label="Alluride home">
      <LogoMark className={`h-7 w-8 ${markColor}`} />
      <span className={`font-heading text-lg font-extrabold max-[359px]:hidden tracking-[0.1em] sm:text-xl sm:tracking-[0.12em] ${textColor}`}>
        ALLURIDE
      </span>
    </Link>
  );
}
