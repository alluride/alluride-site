"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";

const CATEGORIES = [
  "technician", "service-advisor", "parts-accessories", "dealership-sales",
  "finance", "dealer-management", "engineering-design", "marketing-brand",
];
const DAY = 86_400_000;

export async function publishJob(fd: FormData) {
  if (!(await getAdmin())) return;
  const id = String(fd.get("id"));
  const category = String(fd.get("category"));
  const now = Date.now();
  await createAdminClient()
    .from("jobs")
    .update({
      status: "active",
      ...(CATEGORIES.includes(category) ? { category } : {}),
      date_posted: new Date(now).toISOString(),
      valid_through: new Date(now + 30 * DAY).toISOString(),
    })
    .eq("id", id)
    .eq("status", "review");
  revalidatePath("/admin/review");
  updateTag("jobs"); // show it on the site right away
}

export async function rejectJob(fd: FormData) {
  if (!(await getAdmin())) return;
  await createAdminClient().from("jobs").update({ status: "rejected" }).eq("id", String(fd.get("id"))).eq("status", "review");
  revalidatePath("/admin/review");
}
