"use client";

import { useActionState } from "react";
import { sendMessage, type MessageState } from "@/app/messages/actions";

const input = "mt-1.5 w-full rounded-2xl border-2 border-navy/15 bg-white px-4 py-3 font-normal outline-none focus:border-violet-ink";

/** One form for Contact, Remove my info, and Report a job. */
export function MessageForm({
  kind, topicLabel, topics, messageLabel, messageRequired = false, jobId, submitLabel, sentTitle, sentText,
}: {
  kind: "contact" | "removal" | "report";
  topicLabel: string;
  topics: string[];
  messageLabel: string;
  messageRequired?: boolean;
  jobId?: string;
  submitLabel: string;
  sentTitle: string;
  sentText: string;
}) {
  const [state, action, pending] = useActionState<MessageState, FormData>(sendMessage, { status: "idle" });

  if (state.status === "sent") {
    return (
      <div role="status" className="rounded-3xl bg-navy p-8 text-white">
        <p className="font-heading text-2xl font-extrabold text-lime">{sentTitle}</p>
        <p className="mt-2 text-white/90">{sentText}</p>
      </div>
    );
  }

  const v = (state.status === "error" && state.values) || {};
  return (
    <form action={action} className="space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5 sm:p-8">
      {state.status === "error" && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-800">{state.message}</p>
      )}
      <input type="hidden" name="kind" value={kind} />
      {jobId && <input type="hidden" name="job_id" value={jobId} />}
      {/* Spam trap: hidden from people, often filled in by bots */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="font-semibold">
          Name <span className="font-normal text-muted">(optional)</span>
          <input name="name" autoComplete="name" defaultValue={v.name} className={input} />
        </label>
        <label className="font-semibold">
          Email
          <input name="email" type="email" required autoComplete="email" defaultValue={v.email} className={input} />
        </label>
      </div>
      <label className="block font-semibold">
        {topicLabel}
        <select name="topic" required defaultValue={v.topic ?? ""} className={input}>
          <option value="" disabled>Choose one</option>
          {topics.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label className="block font-semibold">
        {messageLabel} {!messageRequired && <span className="font-normal text-muted">(optional)</span>}
        <textarea name="message" rows={5} maxLength={4000} required={messageRequired} defaultValue={v.message} className={input} />
      </label>
      <button type="submit" disabled={pending} className="rounded-full bg-lime px-7 py-3.5 font-bold text-navy hover:brightness-95 disabled:opacity-60">
        {pending ? "Sending…" : submitLabel}
      </button>
    </form>
  );
}
