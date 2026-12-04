"use server";

import { after } from "next/server";
import { notifyMessage } from "@/lib/notify";
import { createAdminClient } from "@/lib/supabase/server";

export type MessageState =
  | { status: "idle" }
  | { status: "sent" }
  | { status: "error"; message: string; values?: Record<string, string> };

const str = (fd: FormData, k: string, max = 2000) => String(fd.get(k) ?? "").trim().slice(0, max);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Saves a Contact, Remove my info, or Report a job message for Eric's admin inbox. */
export async function sendMessage(_prev: MessageState, fd: FormData): Promise<MessageState> {
  const kind = str(fd, "kind");
  if (!["contact", "removal", "report"].includes(kind)) {
    return { status: "error", message: "Something went wrong. Please reload the page." };
  }
  if (str(fd, "website")) return { status: "sent" }; // spam trap: pretend it worked, store nothing

  const name = str(fd, "name", 120);
  const email = str(fd, "email", 200).toLowerCase();
  const topic = str(fd, "topic", 120);
  const message = str(fd, "message", 4000);
  const jobId = str(fd, "job_id", 40);
  const values = { name, email, topic, message };

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: "error", message: "Enter a valid email address.", values };
  if (!topic) return { status: "error", message: "Please choose an option from the list.", values };
  if (kind === "contact" && message.length < 5) return { status: "error", message: "Please write a short message.", values };

  const db = createAdminClient();
  // Senders Eric marked as spam go straight to the Spam tab, with no email alert
  const { data: blocked } = await db.from("spam_senders").select("email").eq("email", email).maybeSingle();
  const { error } = await db.from("messages").insert({
    status: blocked ? "Spam" : "New",
    kind,
    name: name || null,
    email,
    topic,
    message: message || null,
    job_id: UUID.test(jobId) ? jobId : null,
  });
  if (error) {
    console.error("Saving message failed", error.message);
    return { status: "error", message: "Couldn't send right now. Please try again in a minute.", values };
  }
  if (!blocked) after(() => notifyMessage({ kind, name: name || null, email, topic, message })); // email Eric in the background
  return { status: "sent" };
}
