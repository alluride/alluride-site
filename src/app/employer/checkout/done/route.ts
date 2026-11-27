import { NextResponse, type NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { fulfillCheckout } from "@/lib/stripe";

// Stripe sends the employer back here after paying. We confirm the payment with Stripe directly
// (never trusting the browser) and publish the job. The webhook does the same as a backup.
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("session_id") ?? "";
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return NextResponse.redirect(new URL("/employer", url.origin));
  try {
    const r = await fulfillCheckout(sessionId);
    revalidateTag("jobs", "max");
    if (r.ok && r.jobId) return NextResponse.redirect(new URL(`/employer/jobs/${r.jobId}?published=1`, url.origin));
    if (r.ok) return NextResponse.redirect(new URL("/employer/billing?subscribed=1", url.origin));
  } catch (e) {
    console.error("Checkout fulfilment failed", (e as Error).message);
  }
  return NextResponse.redirect(new URL("/employer/billing?problem=1", url.origin));
}
