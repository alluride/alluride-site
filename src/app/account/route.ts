import { NextResponse, type NextRequest } from "next/server";
import { getEmployerContext, getUser } from "@/lib/employer";
import { isAdminEmail } from "@/lib/supabase/auth";
import { getTalentForUser } from "@/lib/talent";

// The header's "Dashboard" button: sends each signed-in person to their own area.
export async function GET(request: NextRequest) {
  const go = (path: string) => NextResponse.redirect(new URL(path, request.url));
  const user = await getUser();
  if (!user) return go("/employer/sign-in");
  if (await getEmployerContext()) return go("/employer");
  if (await getTalentForUser(user)) return go("/talent/profile");
  if (isAdminEmail(user.email)) return go("/admin");
  return go("/employer");
}
