import { NextResponse, type NextRequest } from "next/server";
import { getEmployerContext, ownsJob } from "@/lib/employer";
import { createAdminClient } from "@/lib/supabase/server";

// Resume download for employers: only for applications to their own jobs, via a 60-second link.
export async function GET(request: NextRequest, { params }: RouteContext<"/employer/resume/[id]">) {
  const ctx = await getEmployerContext();
  if (!ctx) return NextResponse.redirect(new URL("/employer/sign-in", request.url));
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse("Not found", { status: 404 });

  const db = createAdminClient();
  const { data: app } = await db.from("applications").select("job_id, resume_path, resume_filename, cover_letter_path, cover_letter_filename").eq("id", id).maybeSingle();
  if (!app || !(await ownsJob(ctx, app.job_id))) return new NextResponse("Not found", { status: 404 });

  // ?file=cover downloads the cover letter instead of the resume

  const wantCover = request.nextUrl.searchParams.get("file") === "cover";

  if (wantCover && !app.cover_letter_path) return new NextResponse("Not found", { status: 404 });
  if (!wantCover && !app.resume_path) return new NextResponse("No resume attached", { status: 404 });

  const file = wantCover ? { path: app.cover_letter_path!, name: app.cover_letter_filename ?? "Cover letter" } : { path: app.resume_path!, name: app.resume_filename ?? "Resume" };

  const { data, error } = await db.storage.from("resumes").createSignedUrl(file.path, 60, { download: file.name });
  if (error || !data) return new NextResponse("Couldn't create download link", { status: 500 });
  return NextResponse.redirect(data.signedUrl);
}
