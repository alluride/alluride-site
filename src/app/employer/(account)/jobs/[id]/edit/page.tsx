import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { canPostVolunteer, getEmployerContext } from "@/lib/employer";
import { createAdminClient } from "@/lib/supabase/server";
import { JobForm } from "../../JobForm";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata = { title: "Edit job" };

export default async function EditJobPage({ params }: PageProps<"/employer/jobs/[id]/edit">) {
  const ctx = await getEmployerContext();
  if (!ctx) redirect("/employer/sign-in");
  const { id } = await params;
  const { data: j } = await createAdminClient().from("jobs").select("*").eq("id", id).eq("employer_id", ctx.employer.id).maybeSingle();
  if (!j) notFound();
  const join = (a: string[] | null) => (a ?? []).join("\n");
  return (
    <div className="mx-auto max-w-3xl">
      <Link href={`/employer/jobs/${id}`} className="text-sm font-semibold underline">← Back to job</Link>
      <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Edit listing</h1>
      <div className="mt-8">
        <JobForm
          submitLabel="Save changes"
          canVolunteer={canPostVolunteer(ctx)}
          initial={{
            id: j.id,
            title: j.title,
            job_category: j.job_category ?? "",
            employment_type: j.employment_type,
            workplace: j.workplace,
            city: j.city ?? "",
            state: j.state ?? "",
            postal_code: j.postal_code ?? "",
            salary_min: j.salary_min?.toString() ?? "",
            salary_max: j.salary_max?.toString() ?? "",
            salary_unit: j.salary_unit ?? "HOUR",
            level: j.level ?? "",
            level_key: j.level_key ?? "",
            summary: j.summary,
            responsibilities: join(j.responsibilities),
            requirements: join(j.requirements),
            benefits: join(j.benefits),
            tags: (j.tags ?? []).join(", "),
            confidential: j.confidential ? "on" : "",
          }}
        />
      </div>
    </div>
  );
}
