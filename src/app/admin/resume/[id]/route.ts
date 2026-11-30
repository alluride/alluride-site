import { NextResponse, type NextRequest } from "next/server";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";

// Resumes are private. Signed-in admins get a download link that works for 60 seconds.
export async function GET(request: NextRequest, { params }: RouteContext<"/admin/resume/[id]">) {
  if (!(await getAdmin())) return NextResponse.redirect(new URL("/admin/login", request.url));
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse("Not found", { status: 404 });

  const supabase = createAdminClient();
  const { data: app } = await supabase.from("applications").select("resume_path, resume_filename, cover_letter_path, cover_letter_filename").eq("id", id).maybeSingle();
  if (!app) return new NextResponse("Not found", { status: 404 });

  // ?file=cover downloads the cover letter instead of the resume

  const wantCover = request.nextUrl.searchParams.get("file") === "cover";

  if (wantCover && !app.cover_letter_path) return new NextResponse("Not found", { status: 404 });
  if (!wantCover && !app.resume_path) return new NextResponse("No resume attached", { status: 404 });

  const file = wantCover ? { path: app.cover_letter_path!, name: app.cover_letter_filename ?? "Cover letter" } : { path: app.resume_path!, name: app.resume_filename ?? "Resume" };

  const { data, error } = await supabase.storage
    .from("resumes")
    .createSignedUrl(file.path, 60, { download: file.name });
  if (error || !data) return new NextResponse("Couldn't create download link", { status: 500 });
  return NextResponse.redirect(data.signedUrl);
}
