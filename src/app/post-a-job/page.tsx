import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getEmployerContext, getUser } from "@/lib/employer";

export const metadata = { title: "Post a job", robots: { index: false, follow: true } };

// "Post a job" buttons land here and are sent to the right step.
async function Router() {
  if (!(await getUser())) redirect("/employer/sign-in?next=/employer/jobs/new");
  if (!(await getEmployerContext())) redirect("/employer/onboarding");
  redirect("/employer/jobs/new");
  return null;
}

export default function PostAJobPage() {
  return (
    <Suspense fallback={<p className="p-10 text-center font-semibold">One moment…</p>}>
      <Router />
    </Suspense>
  );
}
