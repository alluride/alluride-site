"use server";

import { revalidatePath } from "next/cache";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";

const emailOf = (fd: FormData) => String(fd.get("email") ?? "").trim();

/** Stops job alerts for one subscriber but keeps the record (proof they opted out). */
export async function unsubscribeSubscriber(fd: FormData) {
  if (!(await getAdmin())) return;
  const email = emailOf(fd);
  if (!email) return;
  await createAdminClient()
    .from("subscribers")
    .update({ status: "unsubscribed", unsubscribed_at: new Date().toISOString() })
    .eq("email", email);
  revalidatePath("/admin/subscribers");
}

/** Removes one subscriber completely (test sign-ups, typos, spam, "remove my info" requests). */
export async function deleteSubscriber(fd: FormData) {
  if (!(await getAdmin())) return;
  const email = emailOf(fd);
  if (!email) return;
  await createAdminClient().from("subscribers").delete().eq("email", email);
  revalidatePath("/admin/subscribers");
}
