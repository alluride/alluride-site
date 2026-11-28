import type { Job } from "@/lib/sample-jobs";

// Same "A" path as the Alluride logo mark.
const A_PATH =
  "M242 663 L440 270 Q452 247 475 239 L610 183 L573 253 L872 837 L697 768 Q640 650 520 642 Q400 640 330 775 L152 840 Q300 580 580 570 L603 570 L512 375 L428 553 Q320 590 242 663 Z";

// Two placeholder versions from the brand kit:
//  near-black tile, violet A with lime outline  |  lime tile, near-black A with violet outline
const variants = {
  navy: { tile: "#161616", fill: "#8c26f3", outline: "#cdfc58" },
  lime: { tile: "#cdfc58", fill: "#161616", outline: "#8c26f3" },
} as const;

const sizes = {
  md: "h-12 w-12 rounded-xl",
  lg: "h-16 w-16 rounded-2xl",
} as const;

/**
 * The company's logo, or the Alluride "A" when the company has no logo yet.
 * Decorative: the company name is always shown next to it.
 */
export function CompanyLogo({
  logoUrl,
  color,
  size = "md",
}: {
  logoUrl?: string | null;
  color: Job["logoColor"];
  size?: keyof typeof sizes;
}) {
  if (logoUrl) {
    return (
      <span className={`flex shrink-0 items-center justify-center overflow-hidden bg-white ring-1 ring-navy/10 ${sizes[size]}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- small logos from our own storage */}
        <img src={logoUrl} alt="" aria-hidden="true" className="h-full w-full object-contain p-1.5" loading="lazy" />
      </span>
    );
  }

  const v = color === "lime" || color === "lavender" ? variants.lime : variants.navy;
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center ${sizes[size]}`} style={{ background: v.tile }}>
      <svg viewBox="110 140 800 740" className="h-3/4 w-3/4" focusable="false">
        <path d={A_PATH} fill={v.fill} stroke={v.outline} strokeWidth={14} strokeLinejoin="miter" paintOrder="stroke" />
      </svg>
    </span>
  );
}
