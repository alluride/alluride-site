"use server";

import { headers } from "next/headers";
import { getUser } from "@/lib/employer";
import { followedCompanyIds, setFollow } from "@/lib/follows";
import { sendLinkViaResend, signupMetadata } from "@/lib/sign-in-link";
import type { Signup } from "@/lib/signup";
import { createAuthClient } from "@/lib/supabase/auth";

const isId = (s: string) => /^[0-9a-f-]{36}$/i.test(s);

/** Who is signed in, and which companies they follow (one call per page). */
export async function myFollows(): Promise<{ signedIn: boolean; ids: string[] }> {
  const user = await getUser();
  if (!user) return { signedIn: false, ids: [] };
  return { signedIn: true, ids: await followedCompanyIds(user.id) };
}

export async function toggleFollow(companyId: string, follow: boolean): Promise<{ ok: boolean; following: boolean }> {
  const user = await getUser();
  if (!user?.email || !isId(companyId)) return { ok: false, following: false };
  await setFollow({ id: user.id, email: user.email }, companyId, follow);
  return { ok: true, following: follow };
}

/** Signed-out visitors: email a sign-in link that brings them back to the company page, following it. */
export async function sendFollowLink(email: string, companySlug: string, marketing = false): Promise<{ ok: boolean; message?: string }> {
  const clean = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean) || clean.length > 200) return { ok: false, message: "Enter a valid email address." };
  if (!/^[a-z0-9-]{1,120}$/.test(companySlug)) return { ok: false, message: "Something went wrong. Please try again." };
  const h = await headers();
  const origin = h.get("origin") ?? `http://${h.get("host")}`;
  const next = `/companies/${companySlug}?follow=1`;
  const signup: Signup = { source: "follow", page: `/companies/${companySlug}`, marketing: marketing === true };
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
