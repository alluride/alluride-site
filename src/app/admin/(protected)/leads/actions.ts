"use server";

import { revalidatePath } from "next/cache";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";

export type LeadFormState = { status: "idle" | "ok" | "error"; message?: string };

import { LEAD_STATUSES } from "@/lib/leads";
const NOT_SIGNED_IN: LeadFormState = { status: "error", message: "Your sign-in expired. Sign in again." };

const text = (fd: FormData, k: string, max = 300) => String(fd.get(k) ?? "").trim().slice(0, max) || null;

function normalizeWebsite(raw: string | null) {
  if (!raw) return null;
  try {
    const u = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    return `${u.protocol}//${u.host}`.toLowerCase();
  } catch {
    return undefined; // invalid
  }
}

export async function addLead(_prev: LeadFormState, fd: FormData): Promise<LeadFormState> {
  if (!(await getAdmin())) return NOT_SIGNED_IN;
  const company_name = text(fd, "company_name", 150);
  const website = normalizeWebsite(text(fd, "website"));
  if (!company_name) return { status: "error", message: "Enter the company name." };
  if (website === undefined) return { status: "error", message: "That website link doesn't look right." };

  const { error } = await createAdminClient().from("leads").insert({
    company_name,
    website,
    company_type: text(fd, "company_type", 80),
    location: text(fd, "location", 120),
    notes: text(fd, "notes", 2000),
  });
  if (error) {
    return { status: "error", message: error.code === "23505" ? "That company is already on your leads list." : "Couldn't save. Try again." };
  }
  revalidatePath("/admin/leads");
  return { status: "ok", message: `${company_name} added.` };
}

export async function saveLead(_prev: LeadFormState, fd: FormData): Promise<LeadFormState> {
  if (!(await getAdmin())) return NOT_SIGNED_IN;
  const id = String(fd.get("id"));
  const status = String(fd.get("status"));
  if (!(LEAD_STATUSES as readonly string[]).includes(status)) return { status: "error", message: "Pick a status." };
  const email = text(fd, "contact_email", 200);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: "error", message: "That email doesn't look right." };

  const update: Record<string, unknown> = {
    status,
    contact_name: text(fd, "contact_name", 120),
    contact_email: email,
    contact_phone: text(fd, "contact_phone", 40),
    location: text(fd, "location", 120),
    notes: text(fd, "notes", 2000),
  };
  if (fd.get("contacted_today") === "on") update.last_contacted_at = new Date().toISOString();

  const { error } = await createAdminClient().from("leads").update(update).eq("id", id);
  if (error) return { status: "error", message: "Couldn't save. Try again." };
  revalidatePath("/admin/leads");
  return { status: "ok", message: "Saved" };
}
