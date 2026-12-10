"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/employer";
import { JOB_CATEGORIES } from "@/lib/job-categories";
import { sendLinkViaResend, signupMetadata } from "@/lib/sign-in-link";
import { wantsMarketing, type Signup } from "@/lib/signup";
import { createAuthClient } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { AVAILABILITY, CERTIFICATIONS, getTalentForUser, TALENT_CONSENT_TEXT, toDomain, toList } from "@/lib/talent";
import { readResume, ResumeReadError, type ResumeSuggestions } from "@/lib/resume-reader";

export type TalentFormState = { status: "idle" | "ok" | "error" | "sent"; message?: string };
export type ResumeFillState = { status: "idle" | "ok" | "error"; message?: string; suggestions?: ResumeSuggestions; at?: number };

const AI_READS_PER_DAY = 3;

const RESUME_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};
const MAX_RESUME = 4 * 1024 * 1024;
const str = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);

/** Tidies a typed link: adds https:// if missing. "" = none given; false = not a web address. */
function profileLink(raw: string): string | false {
  if (!raw) return "";
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw.replace(/^\/+/, "")}`;
  try {
    const u = new URL(withScheme);
    if (!["http:", "https:"].includes(u.protocol) || !u.hostname.includes(".") || /\s/.test(raw)) return false;
    return u.toString().slice(0, 300);
  } catch {
    return false;
  }
}
const ROLE_SLUGS = new Set(JOB_CATEGORIES.map((c) => c.slug));

/** Emails a one-time sign-in link to a job seeker. New emails get a login automatically. */
export async function sendTalentLink(_prev: TalentFormState, fd: FormData): Promise<TalentFormState> {
  const email = str(fd, "email", 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: "error", message: "Enter a valid email address." };
  const h = await headers();
  const origin = h.get("origin") ?? `http://${h.get("host")}`;
  const next = "/talent/profile";
  const signup: Signup = { source: "talent", page: "/talent", marketing: wantsMarketing(fd) };
  const viaResend = await sendLinkViaResend({ email, origin, next, createUser: true, forTalent: true, signup });
  if (viaResend === true) return { status: "sent" };
  if (viaResend === false) return { status: "error", message: "Couldn't send the link. Please try again shortly." };
  const supabase = await createAuthClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true, data: signupMetadata(signup), emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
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
  const otherRole = str(fd, "other_role", 80);
  const roles = fd.getAll("roles").map(String).filter((r) => ROLE_SLUGS.has(r)).slice(0, otherRole ? 4 : 5);
  const link = profileLink(str(fd, "profile_link", 300));
  const hiddenIds = [...new Set(fd.getAll("hidden_company_ids").map(String))].filter((id) => /^[0-9a-f-]{36}$/i.test(id));
  const typedDomains = str(fd, "hidden_domains", 600).split(",").map((d) => d.trim()).filter(Boolean);
  const hiddenDomains = [...new Set(typedDomains.map(toDomain))];
  const certs = [
    ...fd.getAll("certifications").map(String).filter((c) => (CERTIFICATIONS as readonly string[]).includes(c)),
    ...toList(str(fd, "other_certifications", 400), 8),
  ];

  if (full_name.length < 2) return { status: "error", message: "Enter your full name." };
  if (roles.length === 0 && !otherRole) return { status: "error", message: "Pick at least one kind of job you want (up to 5), or type one under Other." };
  if (fd.getAll("roles").length + (otherRole ? 1 : 0) > 5) return { status: "error", message: "Pick up to 5 jobs in total (the Other box counts as one)." };
  if (typedDomains.some((d) => !toDomain(d))) return { status: "error", message: "One of the websites you hid from doesn't look right. Use just the website, e.g. yourdealership.com." };
  if (hiddenIds.length + hiddenDomains.length > 10) return { status: "error", message: "You can hide from up to 10 companies in total." };
  if (link === false) return { status: "error", message: "Your link doesn't look like a web address. Try e.g. linkedin.com/in/your-name, or leave it blank." };
  if (city.length < 2 || !/^[A-Z]{2}$/.test(state)) return { status: "error", message: "Enter your city and 2-letter state (e.g. CO)." };
  if (postal && !/^\d{5}$/.test(postal)) return { status: "error", message: "Enter a 5-digit ZIP code, or leave it blank." };
  if (years && !(Number(years) >= 0 && Number(years) <= 60)) return { status: "error", message: "Years of experience must be a number from 0 to 60." };
  if (pay && !(Number(pay) > 0)) return { status: "error", message: "Pay must be a number, e.g. 25 or 55000." };
  if (pay && !["HOUR", "YEAR"].includes(payUnit)) return { status: "error", message: "Choose per hour or per year for pay." };
  if (availability && !(availability in AVAILABILITY)) return { status: "error", message: "Choose when you could start." };

  const db = createAdminClient();
  // Keep only companies that really are on Alluride's Companies list.
  const { data: realCompanies } = hiddenIds.length
    ? await db.from("employer_sources").select("id").in("id", hiddenIds)
    : { data: [] as { id: string }[] };
  const hidden_company_ids = (realCompanies ?? []).map((c) => c.id as string);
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
    skills: toList(str(fd, "skills", 800), 20),
    summary: str(fd, "summary", 220) || null,
    summary_approved: fd.get("summary_approved") === "on" && str(fd, "summary", 220).length > 0,
    wants_next: str(fd, "wants_next", 220) || null,
    other_role: otherRole || null,
    profile_link: link || null,
    hidden_company_ids,
    hidden_domains: hiddenDomains,
    ...(fd.get("ai_filled") === "1" ? { ai_filled_at: new Date().toISOString() } : {}),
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

/**
 * "Fill my profile from my resume": AI reads the resume the candidate just picked (or the one already
 * on their profile) and returns suggestions for the form. Saves nothing; max 3 readings a day per person.
 */
export async function fillFromResume(_prev: ResumeFillState, fd: FormData): Promise<ResumeFillState> {
  const user = await getUser();
  if (!user?.email) return { status: "error", message: "Your sign-in expired. Sign in again." };
  const db = createAdminClient();

  let bytes: Buffer | null = null;
  let type = "";
  const picked = fd.get("resume");
  if (picked instanceof File && picked.size > 0) {
    if (picked.size > MAX_RESUME) return { status: "error", message: "Resume must be 4 MB or smaller." };
    bytes = Buffer.from(await picked.arrayBuffer());
    type = picked.type;
  } else {
    const p = await getTalentForUser(user);
    if (p?.resume_path) {
      const { data } = await db.storage.from("resumes").download(p.resume_path);
      if (data) { bytes = Buffer.from(await data.arrayBuffer()); type = data.type || (p.resume_path.endsWith(".pdf") ? "application/pdf" : ""); }
    }
  }
  if (!bytes) return { status: "error", message: "Choose your resume file first, then click the button." };

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await db.from("talent_ai_reads").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", since);
  if ((count ?? 0) >= AI_READS_PER_DAY) return { status: "error", message: "You've used resume reading 3 times today. Please fill in the rest by hand or try again tomorrow." };

  try {
    const suggestions = await readResume(bytes, type);
    await db.from("talent_ai_reads").insert({ user_id: user.id, ok: true });
    return { status: "ok", suggestions, at: Date.now() };
  } catch (e) {
    if (e instanceof ResumeReadError) {
      if (process.env.ANTHROPIC_API_KEY && !e.message.startsWith("We can read")) await db.from("talent_ai_reads").insert({ user_id: user.id, ok: false });
      return { status: "error", message: e.message };
    }
    console.error("fillFromResume failed", e);
    return { status: "error", message: "We couldn't read your resume right now. Please fill in the form by hand." };
  }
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
