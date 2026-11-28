import { NonprofitIcon } from "./Icons";

/** Lavender pill with the hands-and-heart icon for nonprofits. Shows the 501(c) type once Eric has verified it. */
export function NonprofitBadge({ verified, size = "sm" }: { verified?: string | null; size?: "sm" | "md" }) {
  const md = size === "md";
  return (
    <span className={`inline-flex w-fit items-center gap-1.5 rounded-full bg-lavender font-bold text-navy ${md ? "px-3 py-1 text-sm" : "px-2.5 py-0.5 text-xs"}`}>
      <NonprofitIcon className={md ? "h-5 w-5" : "h-4 w-4"} />
      {verified ? `Verified nonprofit · ${verified}` : "Nonprofit"}
    </span>
  );
}
