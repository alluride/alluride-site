import type { Metadata } from "next";
import Link from "next/link";
import { AlluHelmet } from "@/components/AlluHelmet";
import { ContentPage } from "@/components/ContentPage";
import { SITE_SUMMARY } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Alluride",
  description:
    "Alluride is the job board built for the powersports and motorcycle industry, connecting skilled people with dealerships, manufacturers and aftermarket brands.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <ContentPage
      eyebrow="About"
      title="Built for the people who keep the industry rolling"
      intro={SITE_SUMMARY[0]}
    >
      <div className="prose-a">
        <p>{SITE_SUMMARY[1]}</p>
        <p><strong>{SITE_SUMMARY[2]}</strong></p>

        <h2>Why Alluride exists</h2>
        <p>
          The powersports world runs on people who know the difference between a valve adjustment and a carb sync, who
          can talk a first-time rider through the right helmet, or who can keep a busy service lane moving on a Saturday
          in spring. Those people are hard to find on general job sites, where a motorcycle technician job sits next to
          thousands of unrelated listings.
        </p>
        <p>
          Alluride puts the whole industry in one place: jobs at dealerships, OEM brands, parts and accessories companies,
          riding gear makers, distributors, retailers and race tracks, from the service bay to the design studio.
        </p>

        <h2>For job seekers</h2>
        <ul>
          <li><strong>Free, always.</strong> Searching and applying never costs you anything.</li>
          <li><strong>No account needed.</strong> Apply in a couple of minutes with your resume.</li>
          <li><strong>Industry-only jobs</strong>, sorted the way the industry works: from (Dealer) Service Advisor/Writer to Product Development.</li>
          <li><strong>Job alerts</strong> that send new roles in your lane straight to your inbox.</li>
        </ul>

        <h2>For employers</h2>
        <ul>
          <li><strong>Reach people who already speak powersports</strong>, instead of sorting through applicants who don&apos;t.</li>
          <li><strong>Applications delivered to your Alluride dashboard</strong>, with resumes, candidate notes and status tracking.</li>
          <li>
            <strong>Every listing shows up in Google&apos;s job search</strong> and is ready to be cited by AI tools like Claude,
            ChatGPT and Copilot.
          </li>
          <li>Simple pricing. See <Link href="/for-employers">For employers</Link>.</li>
        </ul>

        <h2>How we keep listings trustworthy</h2>
        <p>
          Some jobs on Alluride are posted directly by employers. Others are found on employers&apos; own careers pages and
          reviewed by our team before they go live. When you apply to one of those, we send your application straight
          to the employer&apos;s hiring team, and the listing always links to the original posting. Listings are removed
          automatically when a job closes, and anyone can <Link href="/report">report a job</Link> that looks wrong.
        </p>

        <h2>Get in touch</h2>
        <p>
          Questions, ideas or partnership requests are always welcome. <Link href="/contact">Send us a message</Link>.
        </p>
      </div>
      <div className="mt-12 flex items-center gap-5 rounded-3xl bg-lavender p-6">
        <AlluHelmet size={96} float={false} label="Allu, the Alluride helmet" />
        <p className="text-lg">
          <strong>Twist the throttle on your career.</strong>{" "}
          <Link href="/jobs" className="font-bold underline">Browse open jobs</Link>
        </p>
      </div>
    </ContentPage>
  );
}
