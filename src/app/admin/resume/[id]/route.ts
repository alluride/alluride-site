import { NextResponse, type NextRequest } from "next/server";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";

// Resumes are private. Signed-in admins get a download link that works for 60 seconds.
export async function GET(request: NextRequest, { params }: RouteContext<"/admin/resume/[id]">) {
  if (!(await getAdmin())) return NextResponse.redirect(new URL("/admin/login", request.url));
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse("Not found", { status: 404 });

  const supabase = createAdminClient();
  const { data: app } = await supabase.from("applications").select("resume_path, resume_filename").eq("id", id).maybeSingle();
  if (!app) return new NextResponse("Not found", { status: 404 });

  const { data, error } = await supabase.storage
    .from("resumes")
    .createSignedUrl(app.resume_path, 60, { download: app.resume_filename });
  if (error || !data) return new NextResponse("Couldn't create download link", { status: 500 });
  return NextResponse.redirect(data.signedUrl);
}
