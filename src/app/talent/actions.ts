"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/employer";
import { JOB_CATEGORIES } from "@/lib/job-categories";
import { sendLinkViaResend } from "@/lib/sign-in-link";
import { createAuthClient } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { AVAILABILITY, CERTIFICATIONS, getTalentForUser, TALENT_CONSENT_TEXT, toList } from "@/lib/talent";

export type TalentFormState = { status: "idle" | "ok" | "error" | "sent"; message?: string };

const RESUME_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};
const MAX_RESUME = 4 * 1024 * 1024;
const str = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);
const ROLE_SLUGS = new Set(JOB_CATEGORIES.map((c) => c.slug));

/** Emails a one-time sign-in link to a job seeker. New emails get a login automatically. */
export async function sendTalentLink(_prev: TalentFormState, fd: FormData): Promise<TalentFormState> {
  const email = str(fd, "email", 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: "error", message: "Enter a valid email address." };
  const h = await headers();
  const origin = h.get("origin") ?? `http://${h.get("host")}`;
  const next = "/talent/profile";
  const viaResend = await sendLinkViaResend({ email, origin, next, createUser: true, forTalent: true });
  if (viaResend === true) return { status: "sent" };
  if (viaResend === false) return { status: "error", message: "Couldn't send the link. Please try again shortly." };
  const supabase = await createAuthClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true, emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error) return { status: "error", message: "Couldn't send the link. Please try again shortly." };
  return { status: "sent" };
}

/** Create or update the signed-in person's talent profile. */
export async function saveTalentProfile(_prev: TalentFormState, fd: FormData): Promise<TalentFormState> {
  const user = await getUser();
  if (!user?.email) return { status: "error", message: "Your sign-in expired. Sign in again." };
  const existing = await getTalentForUser(user);
  if (!existing && fd.get("consent") !== "on") {
    return { status: "error", message: "Tick the box to agree to how your profile is shared, so employers can find you." };
  }

  const full_name = str(fd, "full_name", 120);
  const headline = str(fd, "headline", 140);
  const city = str(fd, "city", 80);
  const state = str(fd, "state", 2).toUpperCase();
  const postal = str(fd, "postal_code", 10);
  const years = str(fd, "years_experience", 3);
  const pay = str(fd, "pay_min", 12).replace(/[$,]/g, "");
  const payUnit = str(fd, "pay_unit", 4);
  const availability = str(fd, "availability", 12);
  const roles = fd.getAll("roles").map(String).filter((r) => ROLE_SLUGS.has(r)).slice(0, 5);
  const certs = [
    ...fd.getAll("certifications").map(String).filter((c) => (CERTIFICATIONS as readonly string[]).includes(c)),
    ...toList(str(fd, "other_certifications", 400), 8),
  ];

  if (full_name.length < 2) return { status: "error", message: "Enter your full name." };
  if (roles.length === 0) return { status: "error", message: "Pick at least one kind of job you want (up to 5)." };
  if (city.length < 2 || !/^[A-Z]{2}$/.test(state)) return { status: "error", message: "Enter your city and 2-letter state (e.g. CO)." };
  if (postal && !/^\d{5}$/.test(postal)) return { status: "error", message: "Enter a 5-digit ZIP code, or leave it blank." };
  if (years && !(Number(years) >= 0 && Number(years) <= 60)) return { status: "error", message: "Years of experience must be a number from 0 to 60." };
  if (pay && !(Number(pay) > 0)) return { status: "error", message: "Pay must be a number, e.g. 25 or 55000." };
  if (pay && !["HOUR", "YEAR"].includes(payUnit)) return { status: "error", message: "Choose per hour or per year for pay." };
  if (availability && !(availability in AVAILABILITY)) return { status: "error", message: "Choose when you could start." };

  const db = createAdminClient();
  // Optional resume (replaces the old one)
  const resume = fd.get("resume");
  let resumeUpdate: { resume_path: string; resume_filename: string } | null = null;
  if (resume instanceof File && resume.size > 0) {
    if (resume.size > MAX_RESUME) return { status: "error", message: "Resume must be 4 MB or smaller." };
    if (!RESUME_TYPES[resume.type]) return { status: "error", message: "Upload your resume as a PDF or Word document." };
    const path = `talent/${crypto.randomUUID()}.${RESUME_TYPES[resume.type]}`;
    const up = await db.storage.from("resumes").upload(path, resume, { contentType: resume.type });
    if (up.error) return { status: "error", message: "Couldn't upload your resume. Please try again." };
    if (existing?.resume_path) await db.storage.from("resumes").remove([existing.resume_path]);
    resumeUpdate = { resume_path: path, resume_filename: resume.name.slice(0, 200) };
  }

  const row = {
    full_name,
    phone: str(fd, "phone", 30) || null,
    headline: headline || null,
    roles,
    years_experience: years ? Number(years) : null,
    city,
    state,
    postal_code: postal || null,
    willing_to_relocate: fd.get("willing_to_relocate") === "on",
    brands: toList(str(fd, "brands", 600)),
    certifications: [...new Set(certs)],
    has_endorsement: fd.get("has_endorsement") === "yes" ? true : fd.get("has_endorsement") === "no" ? false : null,
    has_own_tools: fd.get("has_own_tools") === "yes" ? true : fd.get("has_own_tools") === "no" ? false : null,
    availability: availability || null,
    pay_min: pay ? Number(pay) : null,
    pay_unit: pay ? payUnit : null,
    updated_at: new Date().toISOString(),
    ...(resumeUpdate ?? {}),
  };
  const { error } = existing
    ? await db.from("talent_profiles").update(row).eq("id", existing.id)
    : await db.from("talent_profiles").insert({
        ...row,
        user_id: user.id,
        email: user.email.toLowerCase(),
        source: "profile",
        consent_text: TALENT_CONSENT_TEXT,
        consent_at: new Date().toISOString(),
      });
  if (error) {
    console.error("Saving talent profile failed", error.message);
    return { status: "error", message: "Couldn't save your profile. Please try again." };
  }
  revalidatePath("/talent/profile");
  return { status: "ok", message: existing ? "Profile saved." : "You're in! Your talent profile is saved. We'll email you when employers start searching." };
}

/** The candidate's own on/off switch. */
export async function setTalentVisibility(fd: FormData) {
  const user = await getUser();
  if (!user) redirect("/talent");
  const p = await getTalentForUser(user);
  if (p) await createAdminClient().from("talent_profiles").update({ visible: fd.get("visible") === "on", updated_at: new Date().toISOString() }).eq("id", p.id);
  revalidatePath("/talent/profile");
}

/** Deletes the profile and its resume for good. */
export async function deleteTalentProfile(fd: FormData) {
  const user = await getUser();
  if (!user) redirect("/talent");
  if (fd.get("confirm") !== "on") redirect("/talent/profile?confirm=1");
  const p = await getTalentForUser(user);
  if (p) {
    const db = createAdminClient();
    if (p.resume_path) await db.storage.from("resumes").remove([p.resume_path]);
    await db.from("talent_profiles").delete().eq("id", p.id);
  }
  redirect("/talent?deleted=1");
}

export async function talentSignOut() {
  const supabase = await createAuthClient();
  await supabase.auth.signOut();
  redirect("/talent");
}

/** Unfollow from the profile page. */
export async function unfollowCompany(fd: FormData) {
  const user = await getUser();
  if (!user) redirect("/talent");
  const companyId = String(fd.get("company_id") ?? "");
  if (/^[0-9a-f-]{36}$/i.test(companyId)) {
    await createAdminClient().from("company_follows").delete().eq("user_id", user.id).eq("company_id", companyId);
  }
  revalidatePath("/talent/profile");
}

/** New-job emails from followed companies: on or off (for all of them). */
export async function setFollowEmails(fd: FormData) {
  const user = await getUser();
  if (!user) redirect("/talent");
  await createAdminClient().from("company_follows").update({ emails: fd.get("emails") === "on" }).eq("user_id", user.id);
  revalidatePath("/talent/profile");
}
