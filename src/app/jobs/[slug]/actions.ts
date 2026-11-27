"use server";

import { getLivePosting } from "@/lib/jobs";
import { createAdminClient } from "@/lib/supabase/server";

export type ApplyState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors: Record<string, string>; values?: Record<string, string> }
  | { status: "success"; name: string; company: string };

const MAX_RESUME_BYTES = 4 * 1024 * 1024;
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
  const general = job.kind === "general";
  const department = general ? str(formData, "department") : "";
  const consent = formData.get("consent") === "on";
  const resume = formData.get("resume");

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2 || name.length > 120) fieldErrors.name = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) fieldErrors.email = "Enter a valid email address.";
  if (phone.replace(/\D/g, "").length < 10 || phone.length > 30) fieldErrors.phone = "Enter a phone number with area code.";
  if (location.length < 2 || location.length > 120) fieldErrors.location = "Enter your city and state.";
  if (general && department !== ANY_DEPARTMENT && !(job.departments ?? []).includes(department)) {
    fieldErrors.department = "Pick the department you'd like to work in.";
  }
  if (note.length > 2000) fieldErrors.note = "Keep your note under 2,000 characters.";
  if (!(resume instanceof File) || resume.size === 0) {
    fieldErrors.resume = "Attach your resume.";
  } else if (resume.size > MAX_RESUME_BYTES) {
    fieldErrors.resume = "Resume must be 4 MB or smaller.";
  } else if (!RESUME_TYPES[resume.type]) {
    fieldErrors.resume = "Upload a PDF or Word document.";
  }
  if (!consent) fieldErrors.consent = "Please agree so we can share your application with the employer.";

  if (Object.keys(fieldErrors).length > 0 || !(resume instanceof File)) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors,
      values: { name, email, phone, location, note, department },
    };
  }

  const supabase = createAdminClient();
  const genericError: ApplyState = {
    status: "error",
    message: "Something went wrong sending your application. Please try again in a minute.",
    fieldErrors: {},
    values: { name, email, phone, location, note, department },
  };

  // 1) Store the resume in the private bucket under a random name
  const path = `${job.id}/${crypto.randomUUID()}.${RESUME_TYPES[resume.type]}`;
  const upload = await supabase.storage.from("resumes").upload(path, resume, { contentType: resume.type });
  if (upload.error) {
    console.error("Resume upload failed", upload.error.message);
    return genericError;
  }

  // 2) Save the application
  const { error } = await supabase.from("applications").insert({
    job_id: job.id,
    name,
    email,
    phone,
    location,
    note: note || null,
    resume_path: path,
    resume_filename: resume.name.slice(0, 200),
    department: general ? department : null,
    consent: true,
  });
  if (error) {
    console.error("Saving application failed", error.message);
    await supabase.storage.from("resumes").remove([path]); // don't keep an orphaned resume
    return genericError;
  }

  // TODO (email step): notify the employer (or Eric, for imported jobs) and send the candidate a confirmation.
  return { status: "success", name: name.split(" ")[0], company: job.company };
}
