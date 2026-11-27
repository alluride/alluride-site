import { NextResponse, type NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { fulfillCheckout, stripe, syncSubscription } from "@/lib/stripe";

// Stripe tells us about payments and subscription changes here (e.g. renewals, cancellations).
// Set it up in Stripe → Developers → Webhooks with the address https://alluride.com/api/stripe/webhook.
export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook secret not set" }, { status: 500 });

  const body = await request.text();
  let event;
  try {
    event = stripe().webhooks.constructEvent(body, request.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
      await fulfillCheckout(event.data.object.id);
      break;
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await syncSubscription(event.data.object);
      break;
  }
  revalidateTag("jobs", "max");
  return NextResponse.json({ received: true });
}
