import { NextResponse, type NextRequest } from "next/server";
import { stopFollowEmails } from "@/lib/follows";

// "Stop these emails" link in follower emails. POST = one-click unsubscribe from email apps.
export async function GET(request: NextRequest) {
  const ok = await stopFollowEmails(request.nextUrl.searchParams.get("token") ?? "");
  return NextResponse.redirect(new URL(`/talent/profile?emails=${ok ? "stopped" : "expired"}`, request.url));
}

export async function POST(request: NextRequest) {
  await stopFollowEmails(request.nextUrl.searchParams.get("token") ?? "");
  return new NextResponse("Unsubscribed", { status: 200 });
}
