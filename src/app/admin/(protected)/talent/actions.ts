"use server";

import { revalidatePath } from "next/cache";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";

const isId = (s: string) => /^[0-9a-f-]{36}$/i.test(s);

/** Eric can hide a profile from employer search (the candidate's own switch stays as it is). */
export async function setAdminHidden(fd: FormData) {
  if (!(await getAdmin())) return;
  const id = String(fd.get("id") ?? "");
  if (!isId(id)) return;
  await createAdminClient().from("talent_profiles").update({ admin_hidden: fd.get("hidden") === "on" }).eq("id", id);
  revalidatePath("/admin/talent");
}

/** Deletes a profile and its resume for good (e.g. a removal request). */
export async function deleteTalent(fd: FormData) {
  if (!(await getAdmin())) return;
  const id = String(fd.get("id") ?? "");
  if (!isId(id) || fd.get("confirm") !== "on") return;
  const db = createAdminClient();
  const { data: p } = await db.from("talent_profiles").select("resume_path").eq("id", id).maybeSingle();
  if (p?.resume_path) await db.storage.from("resumes").remove([p.resume_path]);
  await db.from("talent_profiles").delete().eq("id", id);
  revalidatePath("/admin/talent");
}
