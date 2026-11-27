import { JobForm } from "../JobForm";

export const metadata = { title: "Post a job" };

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">Post a job · Step 1 of 2</p>
      <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Write your listing</h1>
      <p className="mt-2 text-muted">You&apos;ll choose a plan and pay on the next step. Nothing goes live until then.</p>
      <div className="mt-8"><JobForm submitLabel="Continue to plans" /></div>
    </div>
  );
}
