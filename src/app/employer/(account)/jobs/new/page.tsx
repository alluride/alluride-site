import { canPostVolunteer, getEmployerContext } from "@/lib/employer";
import { JobForm } from "../JobForm";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata = { title: "Post a job" };

export default async function NewJobPage() {
  const volunteer = canPostVolunteer(await getEmployerContext());
  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">Post a job · Step 1 of 2</p>
      <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Write your listing</h1>
      <p className="mt-2 text-muted">You&apos;ll choose a plan and pay on the next step. Nothing goes live until then.{volunteer && " Volunteer roles are free for your nonprofit."}</p>
      <div className="mt-8"><JobForm submitLabel="Continue to plans" canVolunteer={volunteer} /></div>
    </div>
  );
}
