"use server";

import { revalidatePath } from "next/cache";
import { rateApplication } from "@/lib/resume-match";
import { STATUSES } from "@/lib/sample-applications";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";

export type SaveState = { status: "idle" | "saved" | "error"; message?: string };

export async function saveApplication(_prev: SaveState, formData: FormData): Promise<SaveState> {
  if (!(await getAdmin())) return { status: "error", message: "Your sign-in expired. Sign in again." };

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const privateNotes = String(formData.get("private_notes") ?? "").slice(0, 5000);
  const forwarded = formData.get("forwarded") === "on";
  const forwardedNote = String(formData.get("forwarded_note") ?? "").slice(0, 1000);
  if (!(STATUSES as readonly string[]).includes(status)) return { status: "error", message: "Pick a status." };

  const supabase = createAdminClient();
  const { data: current } = await supabase.from("applications").select("forwarded_at").eq("id", id).maybeSingle();
  if (!current) return { status: "error", message: "Application not found." };

  const { error } = await supabase
    .from("applications")
    .update({
      status,
      private_notes: privateNotes || null,
      // keep the original forwarding time if it was already marked
      forwarded_at: forwarded ? current.forwarded_at ?? new Date().toISOString() : null,
      forwarded_note: forwarded ? forwardedNote || null : null,
    })
    .eq("id", id);
  if (error) return { status: "error", message: "Couldn't save. Try again." };

  revalidatePath("/admin");
  revalidatePath(`/admin/applications/${id}`);
  return { status: "saved" };
}

/** "Rate now" / "Rate again": compares the resume with the job (about $0.003 each). */
export async function rateNow(formData: FormData) {
  if (!(await getAdmin())) return;
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await rateApplication(id, { force: true });
  revalidatePath("/admin");
  revalidatePath(`/admin/applications/${id}`);
}
