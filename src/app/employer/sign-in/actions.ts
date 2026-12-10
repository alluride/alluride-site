"use server";

import { headers } from "next/headers";
import { sendLinkViaResend, signupMetadata } from "@/lib/sign-in-link";
import { wantsMarketing, type Signup } from "@/lib/signup";
import { createAuthClient } from "@/lib/supabase/auth";

export type SignInState = { status: "idle" | "sent" | "error"; message?: string };

const safeNext = (n: string) => (n.startsWith("/employer") && !n.startsWith("//") ? n : "/employer");

/** Emails an employer a one-time sign-in link. New emails get an account automatically. */
export async function sendEmployerLink(_prev: SignInState, fd: FormData): Promise<SignInState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: "error", message: "Enter a valid email address." };
  const next = safeNext(String(fd.get("next") ?? "/employer"));

  const h = await headers();
  const origin = h.get("origin") ?? `http://${h.get("host")}`;
  const signup: Signup = { source: "employer", page: "/employer/sign-in", marketing: wantsMarketing(fd) };
  const viaResend = await sendLinkViaResend({ email, origin, next, createUser: true, signup });
  if (viaResend === true) return { status: "sent" };
  if (viaResend === false) return { status: "error", message: "Couldn't send the link. Please try again shortly." };
  // Resend not set up yet: Supabase's built-in email (a few per hour)
  const supabase = await createAuthClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true, data: signupMetadata(signup), emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error) {
    console.error("Employer sign-in link failed", error.message);
    return {
      status: "error",
      message: error.status === 429 ? "Too many sign-in emails right now. Please wait a few minutes and try again." : "Couldn't send the link. Please try again shortly.",
    };
  }
  return { status: "sent" };
}
