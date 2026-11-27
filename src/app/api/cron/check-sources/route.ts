import { NextResponse, type NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { checkSource } from "@/lib/importer";
import { createAdminClient } from "@/lib/supabase/server";

// Checks every active employer's careers page, oldest-checked first.
// Called daily by Vercel Cron once the site is live; can also be run by hand.
// Protected by CRON_SECRET so strangers can't burn Firecrawl credits.

export const maxDuration = 300; // seconds (Vercel's limit for one run)
const TIME_BUDGET_MS = 240_000; // stop starting new checks after 4 minutes; the rest go next run

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  }

  const started = Date.now();
  // ?source=<id> checks just that one company (handy for testing without spending credits on all)
  const only = request.nextUrl.searchParams.get("source");
  let query = createAdminClient()
    .from("employer_sources")
    .select("id, company_name")
    .eq("active", true)
    .order("last_checked_at", { ascending: true, nullsFirst: true });
  if (only) query = query.eq("id", only);
  const { data: sources } = await query;

  const results: { company: string; ok: boolean; message: string }[] = [];
  for (const s of sources ?? []) {
    if (Date.now() - started > TIME_BUDGET_MS) break;
    const r = await checkSource(s.id);
    results.push({ company: s.company_name, ...r });
  }
  revalidateTag("jobs", "max");

  return NextResponse.json({
    checked: results.length,
    remaining: (sources?.length ?? 0) - results.length,
    seconds: Math.round((Date.now() - started) / 1000),
    results,
  });
}
