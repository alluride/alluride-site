import { PLANS } from "@/lib/plans";

const money = (n: number) => `$${n.toLocaleString("en-US")}`;

/** Monthly or 12-months-upfront choice for Unlimited, inside a checkout form (sends name="billing"). */
export function BillingChoice({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const p = PLANS.unlimited;
  if (!p.yearlyPrice) return null;
  const save = p.price * 12 - p.yearlyPrice;
  const box = `flex cursor-pointer items-start gap-2 rounded-2xl border-2 px-3 py-2 text-sm has-[:checked]:border-lime ${
    tone === "dark" ? "border-white/30" : "border-navy/15 has-[:checked]:border-navy"
  }`;
  return (
    <fieldset className="mt-4 space-y-2">
      <legend className="sr-only">How to pay for Unlimited</legend>
      <label className={box}>
        <input type="radio" name="billing" value="monthly" defaultChecked className="mt-1 accent-lime" />
        <span><strong>Billed monthly</strong>: {money(p.price)}/month, cancel any time</span>
      </label>
      <label className={box}>
        <input type="radio" name="billing" value="yearly" className="mt-1 accent-lime" />
        <span><strong>Paid upfront</strong>: {money(p.yearlyPrice)}/year ({money(Math.round(p.yearlyPrice / 12))}/month), save {money(save)}</span>
      </label>
    </fieldset>
  );
}
