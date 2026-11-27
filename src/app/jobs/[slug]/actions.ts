"use server";

import { getJob } from "@/lib/sample-jobs";

export type ApplyState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors: Record<string, string>; values?: Record<string, string> }
  | { status: "success"; name: string; company: string };

const MAX_RESUME_BYTES = 4 * 1024 * 1024;
const RESUME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

export async function submitApplication(_prev: ApplyState, formData: FormData): Promise<ApplyState> {
  const job = getJob(str(formData, "jobSlug"));
  if (!job) return { status: "error", message: "This job is no longer available.", fieldErrors: {} };

  // Hidden field humans never fill in; bots usually do.
  if (str(formData, "website")) return { status: "success", name: "", company: job.company };

  const name = str(formData, "name");
  const email = str(formData, "email");
  const phone = str(formData, "phone");
  const location = str(formData, "location");
  const note = str(formData, "note");
  const consent = formData.get("consent") === "on";
  const resume = formData.get("resume");

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) fieldErrors.name = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fieldErrors.email = "Enter a valid email address.";
  if (phone.replace(/\D/g, "").length < 10) fieldErrors.phone = "Enter a phone number with area code.";
  if (location.length < 2) fieldErrors.location = "Enter your city and state.";
  if (note.length > 2000) fieldErrors.note = "Keep your note under 2,000 characters.";
  if (!(resume instanceof File) || resume.size === 0) {
    fieldErrors.resume = "Attach your resume.";
  } else if (resume.size > MAX_RESUME_BYTES) {
    fieldErrors.resume = "Resume must be 4 MB or smaller.";
  } else if (!RESUME_TYPES.includes(resume.type)) {
    fieldErrors.resume = "Upload a PDF or Word document.";
  }
  if (!consent) fieldErrors.consent = "Please agree so we can share your application with the employer.";

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors,
      values: { name, email, phone, location, note },
    };
  }

  // TODO (Supabase step): save the application + resume, email the employer and the candidate.
  // Until the database is connected, nothing is stored.

  return { status: "success", name: name.split(" ")[0], company: job.company };
}
