import { NextResponse, type NextRequest } from "next/server";
import { createAuthClient } from "@/lib/supabase/auth";

// The emailed sign-in link lands here; we swap its one-time code for a login cookie.
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next");
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/admin";

  if (code) {
    const supabase = await createAuthClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext, url.origin));
  }
  // Links built from a token hash (custom email templates, e.g. sent through Resend later)
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  if (tokenHash && (type === "magiclink" || type === "email" || type === "signup")) {
    const supabase = await createAuthClient();
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) return NextResponse.redirect(new URL(safeNext, url.origin));
  }
  const failPage = safeNext.startsWith("/employer")
    ? "/employer/sign-in?error=link"
    : safeNext.startsWith("/talent") || safeNext.startsWith("/companies")
      ? "/talent?error=link"
      : "/admin/login?error=link";
  return NextResponse.redirect(new URL(failPage, url.origin));
}
