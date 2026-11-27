"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";

const CATEGORIES = [
  "technician", "service-advisor", "parts-accessories", "dealership-sales",
  "finance", "dealer-management", "engineering-design", "marketing-brand",
];
const DAY = 86_400_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Publishes jobs still in review, using the category chosen in each job's dropdown. */
async function publish(ids: string[], fd: FormData) {
  const now = Date.now();
  const supabase = createAdminClient();
  await Promise.all(
    ids.filter((id) => UUID.test(id)).map((id) => {
      const category = String(fd.get(`cat-${id}`) ?? "");
      return supabase
        .from("jobs")
        .update({
          status: "active",
          ...(CATEGORIES.includes(category) ? { category } : {}),
          date_posted: new Date(now).toISOString(),
          valid_through: new Date(now + 30 * DAY).toISOString(),
        })
        .eq("id", id)
        .eq("status", "review");
    }),
  );
  revalidatePath("/admin/review");
  updateTag("jobs"); // show them on the site right away
}

async function reject(ids: string[]) {
  const valid = ids.filter((id) => UUID.test(id));
  if (valid.length) {
    await createAdminClient().from("jobs").update({ status: "rejected" }).in("id", valid).eq("status", "review");
  }
  revalidatePath("/admin/review");
}

const selected = (fd: FormData) => fd.getAll("ids").map(String);

export async function publishJob(fd: FormData) {
  if (!(await getAdmin())) return;
  await publish([String(fd.get("id"))], fd);
}

export async function rejectJob(fd: FormData) {
  if (!(await getAdmin())) return;
  await reject([String(fd.get("id"))]);
}

export async function publishSelected(fd: FormData) {
  if (!(await getAdmin())) return;
  await publish(selected(fd), fd);
}

export async function rejectSelected(fd: FormData) {
  if (!(await getAdmin())) return;
  await reject(selected(fd));
}
