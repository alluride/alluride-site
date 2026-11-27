import Image from "next/image";

/**
 * Allu, the job search copilot: a cartoon helmet.
 * Floats gently on its own; on hover (or when its parent link/button is focused) it does a
 * happy wiggle and a shine sweeps across the visor. Motion is turned off for people who
 * ask their device to reduce motion.
 */
export function AlluHelmet({
  size = 160,
  className = "",
  float = true,
  label,
}: {
  size?: number;
  className?: string;
  float?: boolean;
  /** Give a label when Allu stands alone; leave empty when the word "Allu" is next to it. */
  label?: string;
}) {
  return (
    <span
      className={`allu-helmet group/allu relative inline-block shrink-0 ${float ? "allu-float" : ""} ${className}`}
      style={{ width: size, height: size }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <span className="allu-wiggle relative block h-full w-full">
        <Image
          src="/images/allu-helmet.png"
          alt=""
          width={500}
          height={500}
          sizes={`${size}px`}
          className="h-full w-full select-none object-contain drop-shadow-[0_10px_18px_rgba(34,15,79,0.35)]"
          draggable={false}
        />
        {/* visor shine, clipped to roughly the visor area */}
        <span className="allu-shine pointer-events-none absolute left-[18%] top-[34%] h-[30%] w-[58%] overflow-hidden rounded-[45%]">
          <span className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/45 blur-[2px]" />
        </span>
      </span>
    </span>
  );
}
