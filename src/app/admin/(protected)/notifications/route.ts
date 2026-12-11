import { NextResponse, type NextRequest } from "next/server";
import { loadAdminCounts, markSeen } from "@/lib/admin-notifications";
import { isSeenSection } from "@/lib/admin-sections";
import { getAdmin } from "@/lib/supabase/auth";

const noStore = { headers: { "Cache-Control": "no-store" } };

/** The numbers for the admin menu. */
export async function GET() {
  const admin = await getAdmin();
  if (!admin) return new NextResponse("Not found", { status: 404 });
  return NextResponse.json({ counts: await loadAdminCounts(admin.email!) }, noStore);
}

/** Eric opened a tab: clear its number, and say when it was last opened. */
export async function POST(req: NextRequest) {
  const admin = await getAdmin();
  if (!admin) return new NextResponse("Not found", { status: 404 });
  const body = await req.json().catch(() => null);
  if (!isSeenSection(body?.section)) return new NextResponse("Bad request", { status: 400 });
  const previous = await markSeen(admin.email!, body.section);
  return NextResponse.json({ previous, counts: await loadAdminCounts(admin.email!) }, noStore);
}
