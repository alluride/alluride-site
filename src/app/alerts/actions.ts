"use server";

import { redirect } from "next/navigation";
import { confirmSubscription, unsubscribe } from "@/lib/job-alerts";

// Confirming and unsubscribing happen on a button press (not just opening the link),
// so email security scanners that open links can't change anything by themselves.
export async function confirmAlerts(fd: FormData) {
  const ok = await confirmSubscription(String(fd.get("token") ?? ""));
  redirect(`/alerts?status=${ok ? "confirmed" : "expired"}`);
}

export async function unsubscribeAlerts(fd: FormData) {
  await unsubscribe(String(fd.get("token") ?? ""));
  redirect("/alerts?status=unsubscribed");
}
