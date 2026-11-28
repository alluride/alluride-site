import { NextResponse, type NextRequest } from "next/server";
import { subscribe } from "@/lib/job-alerts";

// The home page "Get new moto jobs in your inbox" form posts here.
export async function POST(request: NextRequest) {
  const fd = await request.formData();
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const honeypot = String(fd.get("website") ?? "");
  const result = honeypot ? "check" : await subscribe(email);
  return NextResponse.redirect(new URL(`/alerts?status=${result}`, request.url), 303);
}
