import { NextResponse, type NextRequest } from "next/server";
import { loadSignups, signupsCsv } from "@/lib/admin-signups";
import { getAdmin } from "@/lib/supabase/auth";

/** Download the Sign-ups list as a spreadsheet. ?marketing=1 → only people who said yes to marketing emails. */
export async function GET(req: NextRequest) {
  if (!(await getAdmin())) return new NextResponse("Not found", { status: 404 });
  let rows = await loadSignups();
  const marketingOnly = req.nextUrl.searchParams.get("marketing") === "1";
  if (marketingOnly) rows = rows.filter((r) => r.marketingAt);
  const day = new Date().toISOString().slice(0, 10);
  return new NextResponse("﻿" + signupsCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="alluride-signups${marketingOnly ? "-marketing-ok" : ""}-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
