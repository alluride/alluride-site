import { NextResponse, type NextRequest } from "next/server";
import { sendWeeklyAlerts } from "@/lib/job-alerts";

// Weekly job alert email. Run by Vercel Cron on Mondays once the site is live; protected by CRON_SECRET.
export const maxDuration = 300;

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  }
  return NextResponse.json(await sendWeeklyAlerts());
}
