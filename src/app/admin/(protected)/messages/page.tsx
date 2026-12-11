import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { NewTag } from "@/components/AdminNotifications";
import { getAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata = { title: "Messages" };

type Msg = {
  id: string;
  kind: "contact" | "removal" | "report";
  name: string | null;
  email: string;
  topic: string | null;
  message: string | null;
  status: "New" | "Done" | "Spam";
  created_at: string;
  job: { slug: string; title: string; company_name: string } | null;
};

const KIND = {
  contact: { label: "Contact", cls: "bg-lavender" },
  removal: { label: "Remove my info", cls: "bg-violet text-white" },
  report: { label: "Job report", cls: "bg-lime" },
};

async function setStatus(fd: FormData) {
  "use server";
  if (!(await getAdmin())) redirect("/admin/login");
  const status = fd.get("status") === "Done" ? "Done" : "New";
  await createAdminClient().from("messages").update({ status }).eq("id", String(fd.get("id")));
  revalidatePath("/admin/messages");
}

/** Spam: hide it, and send future messages from this email straight to Spam (no email alert). */
async function markSpam(fd: FormData) {
  "use server";
  if (!(await getAdmin())) redirect("/admin/login");
  const db = createAdminClient();
  const { data: m } = await db.from("messages").update({ status: "Spam" }).eq("id", String(fd.get("id"))).select("email").maybeSingle();
  if (m?.email) await db.from("spam_senders").upsert({ email: m.email.toLowerCase() }, { onConflict: "email", ignoreDuplicates: true });
  revalidatePath("/admin/messages");
}

/** Not spam: back to New, and stop treating this sender as spam. */
async function notSpam(fd: FormData) {
  "use server";
  if (!(await getAdmin())) redirect("/admin/login");
  const db = createAdminClient();
  const { data: m } = await db.from("messages").update({ status: "New" }).eq("id", String(fd.get("id"))).select("email").maybeSingle();
  if (m?.email) await db.from("spam_senders").delete().eq("email", m.email.toLowerCase());
  revalidatePath("/admin/messages");
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  if (!(await getAdmin())) redirect("/admin/login");
  const t = one((await searchParams).tab);
  const tab = t === "done" ? "Done" : t === "spam" ? "Spam" : "New";
  const supabase = createAdminClient();
  const [{ data, error }, { count: newCount }] = await Promise.all([
    supabase
      .from("messages")
      .select("id, kind, name, email, topic, message, status, created_at, job:jobs(slug, title, company_name)")
      .eq("status", tab)
      .order("created_at", { ascending: false })
      .limit(300),
    supabase.from("messages").select("*", { count: "exact", head: true }).eq("status", "New"),
  ]);
  const { count: spamCount } = await supabase.from("messages").select("*", { count: "exact", head: true }).eq("status", "Spam");
  if (error) throw new Error(`Could not load messages: ${error.message}`);
  const msgs = data as unknown as Msg[];

  return (
    <>
      <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Messages</h1>
      <p className="mt-2 max-w-2xl text-muted">
        From the Contact, Remove my info and Report a job forms. Reply by email, then mark them done.
        Remove-my-info requests should be completed within 30 days. Mark sales pitches as Spam: future messages from the
        same email go straight to Spam, with no email alert.
      </p>
      <nav aria-label="Message lists" className="mt-6 flex gap-2">
        <Link href="/admin/messages" aria-current={tab === "New" ? "page" : undefined} className={`rounded-full border-2 border-navy px-4 py-1.5 text-sm font-bold ${tab === "New" ? "bg-navy text-white" : "bg-white"}`}>
          New ({newCount ?? 0})
        </Link>
        <Link href="/admin/messages?tab=done" aria-current={tab === "Done" ? "page" : undefined} className={`rounded-full border-2 border-navy px-4 py-1.5 text-sm font-bold ${tab === "Done" ? "bg-navy text-white" : "bg-white"}`}>
          Done
        </Link>
        <Link href="/admin/messages?tab=spam" aria-current={tab === "Spam" ? "page" : undefined} className={`rounded-full border-2 border-navy px-4 py-1.5 text-sm font-bold ${tab === "Spam" ? "bg-navy text-white" : "bg-white"}`}>
          Spam ({spamCount ?? 0})
        </Link>
      </nav>

      {msgs.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-white p-10 text-center text-muted">{tab === "New" ? "No new messages." : tab === "Spam" ? "No spam." : "Nothing here yet."}</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {msgs.map((m) => (
            <li key={m.id} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className={`rounded-full px-3 py-1 font-bold text-navy ${KIND[m.kind].cls}`}>{KIND[m.kind].label}</span>
                <NewTag section="messages" at={m.created_at} />
                {m.topic && <span className="font-semibold">{m.topic}</span>}
                <span className="text-muted">
                  · {new Date(m.created_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                </span>
              </div>
              <p className="mt-3">
                {m.name && <span className="font-semibold">{m.name} · </span>}
                <a href={`mailto:${m.email}`} className="underline">{m.email}</a>
              </p>
              {m.job && (
                <p className="mt-1 text-sm">
                  Job: <Link href={`/jobs/${m.job.slug}`} className="font-semibold underline">{m.job.title}</Link> at {m.job.company_name}
                </p>
              )}
              {m.message && <p className="mt-3 whitespace-pre-line">{m.message}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                {m.status !== "Spam" && (
                  <form action={setStatus}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="status" value={m.status === "New" ? "Done" : "New"} />
                    <button type="submit" className="rounded-full border-2 border-navy px-5 py-1.5 text-sm font-bold hover:bg-navy hover:text-white">
                      {m.status === "New" ? "Mark done" : "Move back to New"}
                    </button>
                  </form>
                )}
                {m.status === "Spam" ? (
                  <form action={notSpam}>
                    <input type="hidden" name="id" value={m.id} />
                    <button type="submit" className="rounded-full border-2 border-navy px-5 py-1.5 text-sm font-bold hover:bg-navy hover:text-white">Not spam</button>
                  </form>
                ) : (
                  <form action={markSpam}>
                    <input type="hidden" name="id" value={m.id} />
                    <button type="submit" className="rounded-full border-2 border-red-700 px-5 py-1.5 text-sm font-bold text-red-800 hover:bg-red-700 hover:text-white">Spam</button>
                  </form>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
