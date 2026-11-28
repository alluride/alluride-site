import { NextResponse, type NextRequest } from "next/server";
import { remindExpiringGeneralApplications } from "@/lib/notify";

// Daily reminders for Eric (general applications expiring within 7 days). Protected by CRON_SECRET.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  }
  return NextResponse.json({ generalApplicationsReminded: await remindExpiringGeneralApplications() });
}
