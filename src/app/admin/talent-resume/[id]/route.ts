import { NextResponse, type NextRequest } from "next/server";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";

// Talent profile resumes are private. Signed-in admins get a download link that works for 60 seconds.
export async function GET(request: NextRequest, { params }: RouteContext<"/admin/talent-resume/[id]">) {
  if (!(await getAdmin())) return NextResponse.redirect(new URL("/admin/login", request.url));
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse("Not found", { status: 404 });
  const db = createAdminClient();
  const { data: p } = await db.from("talent_profiles").select("resume_path, resume_filename").eq("id", id).maybeSingle();
  if (!p?.resume_path) return new NextResponse("No resume attached", { status: 404 });
  const { data, error } = await db.storage.from("resumes").createSignedUrl(p.resume_path, 60, { download: p.resume_filename ?? "Resume" });
  if (error || !data) return new NextResponse("Couldn't create download link", { status: 500 });
  return NextResponse.redirect(data.signedUrl);
}
