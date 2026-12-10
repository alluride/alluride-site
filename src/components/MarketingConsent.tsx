import Link from "next/link";
import { MARKETING_CONSENT_TEXT } from "@/lib/signup";

/**
 * Optional, unticked marketing box + the terms line, shown on every sign-in / sign-up form.
 * Marketing consent is never required to sign in (it must be freely given).
 */
export function MarketingConsent({ id, dark = false }: { id: string; dark?: boolean }) {
  const muted = dark ? "text-white/70" : "text-muted";
  const link = dark ? "underline hover:text-white" : "underline hover:text-navy";
  return (
    <div className="space-y-2 text-left">
      <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5 text-sm">
        <input id={id} name="marketing" type="checkbox" value="yes" className="mt-0.5 size-4 shrink-0 accent-violet" />
        <span>{MARKETING_CONSENT_TEXT}</span>
      </label>
      <p className={`text-xs ${muted}`}>
        By continuing, you agree to our <Link href="/privacy" className={link}>Privacy Policy</Link> and{" "}
        <Link href="/terms" className={link}>Terms</Link>.
      </p>
    </div>
  );
}
