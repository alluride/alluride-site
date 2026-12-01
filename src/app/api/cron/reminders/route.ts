import { NextResponse, type NextRequest } from "next/server";
import { remindExpiringGeneralApplications } from "@/lib/notify";
import { pingJobs } from "@/lib/indexnow";
import { sendFollowDigests } from "@/lib/follows";
import { createAdminClient } from "@/lib/supabase/server";

// Daily: reminders for Eric (general applications expiring within 7 days), and tells Bing & co. about
// job listings that expired in the last day, and emails followers about new jobs from companies they follow (they drop off the site automatically). Protected by CRON_SECRET.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  }
  const generalApplicationsReminded = await remindExpiringGeneralApplications();

  const now = Date.now();
  const { data: expired } = await createAdminClient()
    .from("jobs")
    .select("id")
    .eq("status", "active")
    .eq("kind", "opening")
    .lte("valid_through", new Date(now).toISOString())
    .gt("valid_through", new Date(now - 86_400_000).toISOString());
  await pingJobs((expired ?? []).map((j) => j.id));

  const followerEmails = await sendFollowDigests();

  return NextResponse.json({ generalApplicationsReminded, expiredJobsPinged: expired?.length ?? 0, followerEmails });
}
