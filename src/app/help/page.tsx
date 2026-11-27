import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { toJsonLdScript } from "@/lib/job-schema";

export const metadata: Metadata = {
  title: "Help & FAQ",
  description: "Answers for job seekers and employers using Alluride, the motorcycle and powersports job board: applying, job alerts, posting jobs, pricing and refunds.",
  alternates: { canonical: "/help" },
};

type QA = { q: string; a: React.ReactNode; plain: string };

const seekers: QA[] = [
  {
    q: "Is Alluride free for job seekers?",
    plain: "Yes. Searching and applying for jobs on Alluride is always free. Employers pay to post jobs.",
    a: <>Yes. Searching and applying for jobs on Alluride is always free. Employers pay to post jobs.</>,
  },
  {
    q: "Do I need an account to apply?",
    plain: "No. Open a job, click Apply now, fill in your name, email, phone and city, attach your resume, and submit. It takes about two minutes.",
    a: <>No. Open a job, click <strong>Apply now</strong>, fill in your name, email, phone and city, attach your resume (PDF or Word, up to 4 MB) and submit. It takes about two minutes.</>,
  },
  {
    q: "What happens after I apply?",
    plain: "Your application goes to the employer's hiring team, who will contact you directly if they'd like to move forward. For jobs found on an employer's own careers page, Alluride sends your application to their hiring team within 2 business days.",
    a: (
      <>
        Your application goes to the employer&apos;s hiring team, who will contact you directly if they&apos;d like to move
        forward. Some jobs are found on an employer&apos;s own careers page; for those, the job page says so, and Alluride
        sends your application to their hiring team within 2 business days. You can also apply on their website instead.
      </>
    ),
  },
  {
    q: "Why does a job say the employer doesn't post on Alluride yet?",
    plain: "We list some jobs from employers' own careers pages so you can find every industry job in one place. When you apply, we forward your application to that employer.",
    a: <>We list some jobs from employers&apos; own careers pages so you can find every industry job in one place. When you apply, we forward your application to that employer, and the listing links to the original posting.</>,
  },
  {
    q: "How do job alerts work?",
    plain: "Enter your email in the job alerts box at the bottom of the home page. You'll get one short email a week with new roles. Every email has an unsubscribe link.",
    a: <>Enter your email in the <Link href="/#newsletter">job alerts</Link> box. You&apos;ll get one short email a week with new roles, and every email has an unsubscribe link.</>,
  },
  {
    q: "How do I delete my application or information?",
    plain: "Use the Remove my info page with the email you applied with, and we'll delete your applications and details.",
    a: <>Use the <Link href="/remove-my-info">Remove my info</Link> page with the email you applied with, and we&apos;ll take care of it. Employers may keep copies of applications they already received.</>,
  },
  {
    q: "A job looks fake or is already filled. What should I do?",
    plain: "Click Report this job on the job's page. We review every report.",
    a: <>Click <strong>Report this job</strong> on the job&apos;s page, or use the <Link href="/report">report form</Link>. We review every report. Real employers never ask you to pay to apply.</>,
  },
];

const employers: QA[] = [
  {
    q: "How do I post a job?",
    plain: "Click Post a job, create your employer account with your email, write your job, choose a plan and pay securely by card. Your job goes live right away.",
    a: <>Click <Link href="/post-a-job">Post a job</Link>, sign in with your work email, write your listing, choose a plan and pay securely by card through Stripe. Your job goes live right away.</>,
  },
  {
    q: "How much does it cost?",
    plain: "See the For employers page for current pricing, including single posts, featured posts, 120-day posts and an unlimited monthly plan.",
    a: <>See <Link href="/for-employers#pricing">For employers</Link> for current pricing: single posts, featured posts, 120-day posts and an unlimited monthly plan for teams that hire all year.</>,
  },
  {
    q: "Where do applications go?",
    plain: "To your Alluride employer dashboard, where you can read each application, download resumes, add private notes and track candidates. You also get an email for each new applicant.",
    a: <>To your <strong>Alluride employer dashboard</strong>, where you can read each application, download resumes, add private notes and track each candidate from New to Hired. You also get an email for each new applicant.</>,
  },
  {
    q: "What does a Featured post include?",
    plain: "Featured posts are pinned to the top of job lists and highlighted for seven days, and included in a jobs newsletter while the listing is running.",
    a: <>Featured posts are pinned to the top of job lists with a highlight for seven days, and included in one jobs newsletter while the listing is running.</>,
  },
  {
    q: "Will my job show up in Google?",
    plain: "Yes. Every Alluride listing is built to appear in Google's job search.",
    a: <>Yes. Every Alluride listing includes the information Google needs to show it in Google&apos;s job search.</>,
  },
  {
    q: "Can I get a refund?",
    plain: "See our Employer terms for the refund policy.",
    a: <>See the refund section of our <Link href="/employer-terms">Employer terms</Link>.</>,
  },
  {
    q: "One of my jobs is on Alluride but I didn't post it. Why?",
    plain: "We list some jobs from employers' own careers pages and forward applications to you. You can claim the listing or ask us to remove it.",
    a: <>We list some jobs from employers&apos; own public careers pages so candidates can find them, and we forward any applications to your hiring team. <Link href="/contact">Contact us</Link> to manage those listings yourself or to have them removed.</>,
  },
];

function Section({ title, items, id }: { title: string; items: QA[]; id: string }) {
  return (
    <section aria-labelledby={id} className="mt-2">
      <h2 id={id} className="font-heading text-2xl font-extrabold">{title}</h2>
      <div className="mt-4 space-y-3">
        {items.map((x) => (
          <details key={x.q} className="group rounded-2xl bg-white p-5 shadow-sm ring-1 ring-navy/5">
            <summary className="cursor-pointer list-none font-heading text-lg font-bold [&::-webkit-details-marker]:hidden">
              <span className="mr-2 inline-block text-violet-ink transition group-open:rotate-90">›</span>
              {x.q}
            </summary>
            <div className="prose-a mt-3">
              <p>{x.a}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

export default function HelpPage() {
  // FAQ structured data: helps Google and AI tools show these answers directly
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [...seekers, ...employers].map((x) => ({
      "@type": "Question",
      name: x.q,
      acceptedAnswer: { "@type": "Answer", text: x.plain },
    })),
  };
  return (
    <ContentPage
      eyebrow="Help"
      title="Help & FAQ"
      intro={<>Quick answers for job seekers and employers. Can&apos;t find what you need? <Link href="/contact" className="font-semibold underline">Contact us</Link>.</>}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={toJsonLdScript(faqJsonLd)} />
      <Section id="seekers" title="For job seekers" items={seekers} />
      <div className="mt-12" />
      <Section id="employers" title="For employers" items={employers} />
    </ContentPage>
  );
}
