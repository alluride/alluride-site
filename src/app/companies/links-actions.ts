"use server";

import { headers } from "next/headers";
import { companyLinkButtons, getCompany } from "@/lib/companies";
import { getUser } from "@/lib/employer";
import { sendLinkViaResend, signupMetadata } from "@/lib/sign-in-link";
import type { Signup } from "@/lib/signup";
import { createAuthClient } from "@/lib/supabase/auth";

const isSlug = (s: string) => /^[a-z0-9-]{1,120}$/.test(s);

/**
 * A company's outside links (careers, website, socials). Only signed-in people get the addresses;
 * signed-out visitors see blurred buttons and are asked to sign in (Eric's choice, 2026-12-09).
 */
export async function companyLinks(companySlug: string): Promise<{ signedIn: boolean; links: { label: string; href: string }[] }> {
  if (!isSlug(companySlug)) return { signedIn: false, links: [] };
  const user = await getUser();
  if (!user) return { signedIn: false, links: [] };
  const company = await getCompany(companySlug);
  return { signedIn: true, links: company ? companyLinkButtons(company) : [] };
}

/** Email a sign-in link that brings the visitor back to the company page with its links unlocked. */
export async function sendLinksSignIn(email: string, companySlug: string, marketing = false): Promise<{ ok: boolean; message?: string }> {
  const clean = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean) || clean.length > 200) return { ok: false, message: "Enter a valid email address." };
  if (!isSlug(companySlug)) return { ok: false, message: "Something went wrong. Please try again." };
  const h = await headers();
  const origin = h.get("origin") ?? `http://${h.get("host")}`;
  const next = `/companies/${companySlug}`;
  const signup: Signup = { source: "company-links", page: next, marketing: marketing === true };
  const viaResend = await sendLinkViaResend({ email: clean, origin, next, createUser: true, forTalent: true, signup });
  if (viaResend === true) return { ok: true };
  if (viaResend === false) return { ok: false, message: "Couldn't send the link. Please try again shortly." };
  const supabase = await createAuthClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: clean,
    options: { shouldCreateUser: true, data: signupMetadata(signup), emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  return error ? { ok: false, message: "Couldn't send the link. Please try again shortly." } : { ok: true };
}
