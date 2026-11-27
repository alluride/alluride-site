import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ContentPage } from "@/components/ContentPage";
import { MessageForm } from "@/components/MessageForm";
import { getLivePosting } from "@/lib/jobs";

export const metadata: Metadata = {
  title: "Report a Job",
  description: "Tell Alluride about a job listing that looks wrong, filled, or suspicious.",
  robots: { index: false, follow: true },
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function ReportForm({ searchParams }: { searchParams: PageProps<"/report">["searchParams"] }) {
  const slug = one((await searchParams).job);
  const job = slug ? await getLivePosting(slug) : undefined;
  return (
    <>
      {job && (
        <p className="mb-6 rounded-2xl bg-white px-5 py-4 shadow-sm ring-1 ring-navy/5">
          Reporting: <Link href={`/jobs/${job.slug}`} className="font-semibold underline">{job.title}</Link> at {job.company}
        </p>
      )}
      <MessageForm
        kind="report"
        jobId={job?.id}
        topicLabel="What's wrong with this job?"
        topics={[
          "Looks like a scam or fake job",
          "The job is already filled",
          "Wrong pay, location or details",
          "Discriminatory or inappropriate",
          "Duplicate listing",
          "Something else",
        ]}
        messageLabel={job ? "Tell us more" : "Which job, and what's wrong?"}
        messageRequired={!job}
        submitLabel="Send report"
        sentTitle="Thanks for the report"
        sentText="We review every report and remove listings that break our rules. We'll email you if we need more details."
      />
    </>
  );
}

export default function ReportPage({ searchParams }: PageProps<"/report">) {
  return (
    <ContentPage
      eyebrow="Trust & safety"
      title="Report a job"
      intro="Help keep Alluride trustworthy. If a listing looks fake, filled, or wrong, let us know and we'll look into it."
    >
      <Suspense fallback={<p className="font-semibold">Loading…</p>}>
        <ReportForm searchParams={searchParams} />
      </Suspense>
      <div className="prose-a mt-10">
        <h2>Staying safe while job hunting</h2>
        <ul>
          <li>Real employers never ask you to pay to apply, buy equipment up front, or send money for training.</li>
          <li>Be careful with requests for your Social Security or bank details before you have a written job offer.</li>
          <li>If something feels off, report it here, and don&apos;t share more personal information until you&apos;re sure.</li>
        </ul>
      </div>
    </ContentPage>
  );
}
