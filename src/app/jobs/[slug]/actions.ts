"use server";

import { after } from "next/server";
import { getLivePosting } from "@/lib/jobs";
import { notifyApplication, notifyTalentWelcome } from "@/lib/notify";
import { MATCH_COLUMNS, matchFromRow, rateApplication, type Match } from "@/lib/resume-match";
import { addTalentFromApplication } from "@/lib/talent";
import { createAdminClient } from "@/lib/supabase/server";

export type ApplyState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors: Record<string, string>; values?: Record<string, string> }
  | { status: "success"; name: string; company: string; /** Set when the resume is being rated against the job. */ ratingId?: string };

const MAX_RESUME_BYTES = 4 * 1024 * 1024;
// Vercel caps one upload request at ~4.5 MB, so the resume and cover letter together stay under 4 MB.
const MAX_FILES_BYTES = 4 * 1024 * 1024;
const RESUME_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};

/** Choice for general applicants who are open to any department. */
const ANY_DEPARTMENT = "Any department";

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

export async function submitApplication(_prev: ApplyState, formData: FormData): Promise<ApplyState> {
  const job = await getLivePosting(str(formData, "jobSlug"));
  if (!job?.id) return { status: "error", message: "This job is no longer accepting applications.", fieldErrors: {} };

  // Hidden field humans never fill in; bots usually do. Pretend success, store nothing.
  if (str(formData, "website")) return { status: "success", name: "", company: job.company };

  const name = str(formData, "name");
  const email = str(formData, "email").toLowerCase();
  const phone = str(formData, "phone");
  const location = str(formData, "location");
  const note = str(formData, "note");
  const referredBy = str(formData, "referred_by");
  const rawLink = str(formData, "profile_url");
  // Accept "linkedin.com/in/name" as well as full links
  const profileUrl = rawLink && !/^https?:\/\//i.test(rawLink) ? `https://${rawLink}` : rawLink;
  const general = job.kind === "general";
  const department = general ? str(formData, "department") : "";
  const consent = formData.get("consent") === "on";
  const resume = formData.get("resume");
  const coverFile = formData.get("cover_letter");
  // Optional: an empty file input arrives as a 0-byte file
  const cover = coverFile instanceof File && coverFile.size > 0 ? coverFile : null;

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2 || name.length > 120) fieldErrors.name = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) fieldErrors.email = "Enter a valid email address.";
  if (phone.replace(/\D/g, "").length < 10 || phone.length > 30) fieldErrors.phone = "Enter a phone number with area code.";
  if (location.length < 2 || location.length > 120) fieldErrors.location = "Enter your city and state.";
  if (general && department !== ANY_DEPARTMENT && !(job.departments ?? []).includes(department)) {
    fieldErrors.department = "Pick the department you'd like to work in.";
  }
  if (referredBy.length > 120) fieldErrors.referred_by = "Keep this under 120 characters.";
  if (profileUrl) {
    let ok = false;
    try { ok = profileUrl.length <= 300 && /^https?:$/.test(new URL(profileUrl).protocol) && new URL(profileUrl).hostname.includes("."); } catch {}
    if (!ok) fieldErrors.profile_url = "Enter a full link, e.g. https://www.linkedin.com/in/yourname";
  }
  if (note.length > 2000) fieldErrors.note = "Keep your note under 2,000 characters.";
  // Volunteer sign-ups (a Volunteer role, or the "Volunteer" choice on a general application) don't need a resume.
  const volunteer = job.type === "Volunteer" || (general && department === "Volunteer");
  const hasResume = resume instanceof File && resume.size > 0;
  if (!hasResume) {
    if (!volunteer) fieldErrors.resume = "Attach your resume.";
  } else if (resume.size > MAX_RESUME_BYTES) {
    fieldErrors.resume = "Resume must be 4 MB or smaller.";
  } else if (!RESUME_TYPES[resume.type]) {
    fieldErrors.resume = "Upload a PDF or Word document.";
  }
  if (cover && !RESUME_TYPES[cover.type]) {
    fieldErrors.cover_letter = "Upload your cover letter as a PDF or Word document.";
  } else if (cover && (hasResume ? (resume as File).size : 0) + cover.size > MAX_FILES_BYTES) {
    fieldErrors.cover_letter = "Your resume and cover letter together must be 4 MB or smaller.";
  }
  if (!consent) fieldErrors.consent = "Please agree so we can share your application with the employer.";

  if (Object.keys(fieldErrors).length > 0 || (!hasResume && !volunteer)) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors,
      values: { name, email, phone, location, note, department, referred_by: referredBy, profile_url: rawLink },
    };
  }

  const supabase = createAdminClient();
  const genericError: ApplyState = {
    status: "error",
    message: "Something went wrong sending your application. Please try again in a minute.",
    fieldErrors: {},
    values: { name, email, phone, location, note, department, referred_by: referredBy, profile_url: rawLink },
  };

  // 1) Store the resume (if any) in the private bucket under a random name
  const stored: string[] = [];
  let path: string | null = null;
  if (hasResume) {
    const file = resume as File;
    path = `${job.id}/${crypto.randomUUID()}.${RESUME_TYPES[file.type]}`;
    const upload = await supabase.storage.from("resumes").upload(path, file, { contentType: file.type });
    if (upload.error) {
      console.error("Resume upload failed", upload.error.message);
      return genericError;
    }
    stored.push(path);
  }
  let coverPath: string | null = null;
  if (cover) {
    coverPath = `${job.id}/${crypto.randomUUID()}-cover.${RESUME_TYPES[cover.type]}`;
    const up = await supabase.storage.from("resumes").upload(coverPath, cover, { contentType: cover.type });
    if (up.error) {
      console.error("Cover letter upload failed", up.error.message);
      if (stored.length) await supabase.storage.from("resumes").remove(stored);
      return genericError;
    }
    stored.push(coverPath);
  }

  // 2) Save the application
  const { data: saved, error } = await supabase.from("applications").insert({
    job_id: job.id,
    name,
    email,
    phone,
    location,
    note: note || null,
    resume_path: path,
    resume_filename: hasResume ? (resume as File).name.slice(0, 200) : null,
    cover_letter_path: coverPath,
    cover_letter_filename: cover ? cover.name.slice(0, 200) : null,
    department: general ? department : null,
    referred_by: referredBy || null,
    profile_url: profileUrl || null,
    consent: true,
  }).select("id").single();
  if (error) {
    console.error("Saving application failed", error.message);
    if (stored.length) await supabase.storage.from("resumes").remove(stored); // don't keep orphaned files
    return genericError;
  }

  // In the background: rate the resume against the job (a few seconds), then send the confirmation
  // to the applicant and the alert to the employer (or Eric), both including the rating.
  const rated = hasResume && !general && !!process.env.ANTHROPIC_API_KEY;
  if (saved?.id) {
    after(async () => {
      if (rated) await rateApplication(saved.id);
      await notifyApplication(saved.id);
    });
  }
  // Opt-in box: also let other powersports employers find them (Talent Database). Never ticked by default.
  if (formData.get("talent_opt_in") === "on") {
    const resumeName = hasResume ? (resume as File).name.slice(0, 200) : null;
    after(async () => {
      const made = await addTalentFromApplication({ email, name, phone, location, resumePath: path, resumeFilename: resumeName });
      if (made) await notifyTalentWelcome(email, name.split(" ")[0]);
    });
  }
  return { status: "success", name: name.split(" ")[0], company: job.company, ratingId: rated && saved?.id ? saved.id : undefined };
}

/**
 * The success screen asks for the applicant's resume rating until it's ready.
 * Only the rating is returned (no personal details), and only for 2 hours after applying.
 */
export async function getApplicationMatch(id: string): Promise<Match | "pending" | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await createAdminClient()
    .from("applications")
    .select(`created_at, ${MATCH_COLUMNS}`)
    .eq("id", id)
    .maybeSingle();
  if (!data || Date.now() - new Date(data.created_at).getTime() > 2 * 3600_000) return null;
  return matchFromRow(data);
}
