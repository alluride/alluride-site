"use server";

import { headers } from "next/headers";
import { sendLinkViaResend } from "@/lib/sign-in-link";
import { createAuthClient, isAdminEmail } from "@/lib/supabase/auth";

export type LoginState = { status: "idle" | "sent" | "error"; message?: string };

export async function sendLoginLink(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: "error", message: "Enter a valid email address." };

  // Same reply whether or not the email is an admin, so nobody can probe which emails have access.
  const sent: LoginState = { status: "sent" };
  if (!isAdminEmail(email)) return sent;

  const h = await headers();
  const origin = h.get("origin") ?? `http://${h.get("host")}`;
  const viaResend = await sendLinkViaResend({ email, origin, next: "/admin", createUser: false, forAdmin: true });
  if (viaResend !== null) return sent;
  const supabase = await createAuthClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: `${origin}/auth/callback?next=/admin` },
  });
  if (error) {
    console.error("Login link failed", error.message);
    return {
      status: "error",
      message: error.status === 429 ? "Too many sign-in emails. Wait a few minutes and try again." : "Couldn't send the link. Try again shortly.",
    };
  }
  return sent;
}

export async function signOut() {
  const supabase = await createAuthClient();
  await supabase.auth.signOut();
}
