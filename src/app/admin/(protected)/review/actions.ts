"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { notifyJobLive } from "@/lib/notify";
import { jobUrls, pingIndexNow, pingJobs } from "@/lib/indexnow";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";

import { getJobCategory } from "@/lib/job-categories";
import { PLANS, type PlanKey } from "@/lib/plans";
const DAY = 86_400_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Tab = "waiting" | "published" | "rejected";

const ids = (fd: FormData) => {
  const many = fd.getAll("ids").map(String);
  const one = fd.get("id");
  return (one ? [String(one)] : many).filter((id) => UUID.test(id));
};
const tabOf = (fd: FormData): Tab => {
  const t = String(fd.get("tab") ?? "");
  return t === "published" || t === "rejected" ? t : "waiting";
};

/** Go back to the same tab with a message saying what happened. */
function done(tab: Tab, action: string, n: number, skipped = 0): never {
  revalidatePath("/admin", "layout"); // refreshes the Jobs page and the waiting-jobs badge in the menu
  updateTag("jobs"); // the public site reflects the change right away
  const q = new URLSearchParams({ tab, done: action, n: String(n) });
  if (skipped) q.set("skipped", String(skipped));
  redirect(`/admin/review?${q}`);
}

async function setStatus(fd: FormData, from: string[], to: string, action: string) {
  if (!(await getAdmin())) redirect("/admin/login");
  const list = ids(fd);
  const supabase = createAdminClient();
  const now = Date.now();
  if (to === "active") {
    // publishing: use the category chosen in each job's dropdown, and start a fresh 30 days
    await Promise.all(
      list.map(async (id) => {
        const cat = getJobCategory(String(fd.get(`cat-${id}`) ?? ""));
        // Paid employer jobs get the length (and featured days) they bought
        const { data: j } = await supabase.from("jobs").select("plan").eq("id", id).maybeSingle();
        const plan = j?.plan ? PLANS[j.plan as PlanKey] : null;
        return supabase
          .from("jobs")
          .update({
            status: "active",
            ...(cat ? { job_category: cat.slug, category: cat.group } : {}),
            date_posted: new Date(now).toISOString(),
            valid_through: new Date(now + (plan?.days ?? 30) * DAY).toISOString(),
            ...(plan?.featuredDays ? { featured_until: new Date(now + plan.featuredDays * DAY).toISOString() } : {}),
          })
          .eq("id", id)
          .in("status", from);
      }),
    );
    // Employer jobs Eric just approved: tell the employer it's live (imported jobs are skipped inside)
    after(() => Promise.all(list.map((id) => notifyJobLive(id))));
    after(() => pingJobs(list)); // tell Bing & co. right away
  } else if (list.length) {
    await supabase.from("jobs").update({ status: to }).in("id", list).in("status", from);
    if (from.includes("active")) after(() => pingJobs(list)); // taken down
  }
  done(tabOf(fd), action, list.length);
}

export async function publishJobs(fd: FormData) {
  await setStatus(fd, ["review"], "active", "published");
}
export async function rejectJobs(fd: FormData) {
  await setStatus(fd, ["review"], "rejected", "rejected");
}
export async function restoreJobs(fd: FormData) {
  await setStatus(fd, ["rejected"], "review", "restored");
}
export async function unpublishJobs(fd: FormData) {
  await setStatus(fd, ["active"], "review", "unpublished");
}

/** Permanently deletes jobs. Jobs with applications are skipped so no candidate's application is lost. */
export async function deleteJobs(fd: FormData) {
  if (!(await getAdmin())) redirect("/admin/login");
  const list = ids(fd);
  const supabase = createAdminClient();
  const { data: withApps } = list.length
    ? await supabase.from("applications").select("job_id").in("job_id", list)
    : { data: [] };
  const protectedIds = new Set((withApps ?? []).map((a) => a.job_id));
  const deletable = list.filter((id) => !protectedIds.has(id));
  if (deletable.length) {
    const urls = await jobUrls(deletable); // before they're gone
    await supabase.from("jobs").delete().in("id", deletable);
    after(() => pingIndexNow(urls));
  }
  done(tabOf(fd), "deleted", deletable.length, list.length - deletable.length);
}
