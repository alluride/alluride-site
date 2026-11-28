import { NextResponse, type NextRequest } from "next/server";
import { unsubscribe } from "@/lib/job-alerts";

// One-click unsubscribe used by email apps (Gmail's "Unsubscribe" button, RFC 8058).
export async function POST(request: NextRequest) {
  await unsubscribe(request.nextUrl.searchParams.get("token") ?? "");
  return new NextResponse(null, { status: 200 });
}

// A person clicking the link lands on the friendly page instead.
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") ?? "";
  return NextResponse.redirect(new URL(`/alerts?unsubscribe=${encodeURIComponent(token)}`, request.url));
}
