import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";

export const metadata: Metadata = {
  title: "Employer Terms & Refund Policy",
  description: "Terms for employers posting jobs on Alluride: posting rules, payments, subscriptions, refunds and how to handle applicant data.",
  alternates: { canonical: "/employer-terms" },
};

// DRAFT written by Claude for Eric and a lawyer to review before launch. [Brackets] are decisions or details for Eric.
export default function EmployerTermsPage() {
  return (
    <ContentPage eyebrow="Legal" title="Employer terms & refund policy" updated="November 27, 2026" draftForLawyer>
      <div className="prose-a">
        <p>
          These terms apply to employers who post jobs on Alluride, in addition to our general{" "}
          <Link href="/terms">Terms of use</Link>.
        </p>

        <h2>Posting rules</h2>
        <ul>
          <li>Post real, open jobs at your own company (or a company you&apos;re authorized to hire for).</li>
          <li>Describe the job accurately, and include pay information where the law requires it.</li>
          <li>Follow all employment laws, including equal-opportunity and anti-discrimination laws.</li>
          <li>Never ask candidates to pay fees, buy products, or send personal financial details to apply.</li>
          <li>One job per listing. Don&apos;t post duplicates to stay at the top of results.</li>
        </ul>
        <p>We may edit for formatting, decline, or remove listings that break these rules. If we remove a listing for breaking them, it won&apos;t be refunded.</p>

        <h2>Plans and what they include</h2>
        <ul>
          <li><strong>Single post:</strong> one listing live for 30 days.</li>
          <li><strong>120-day post:</strong> one listing live for 120 days.</li>
          <li><strong>Featured post:</strong> one listing live for 30 days, pinned and highlighted for the first 7 days, and included in one jobs newsletter while it&apos;s live.</li>
          <li><strong>Unlimited:</strong> monthly subscription for one location, with unlimited 30-day listings while subscribed.</li>
        </ul>
        <p>Current prices are on <Link href="/for-employers#pricing">For employers</Link>. Prices may change, but never for a period you&apos;ve already paid for.</p>

        <h2>Payments</h2>
        <p>
          Payments are processed securely by Stripe. Prices are in US dollars, and applicable taxes may be added. Receipts
          are emailed and available in your dashboard.
        </p>

        <h2>Subscriptions</h2>
        <ul>
          <li>Unlimited renews automatically each month (or each year if paid upfront) until you cancel.</li>
          <li>You can cancel any time in your dashboard. Your plan stays active until the end of the period you&apos;ve paid for.</li>
          <li>When a subscription ends, its listings stay live until their own 30 days are up.</li>
        </ul>

        <h2>Refund policy</h2>
        <ul>
          <li>
            <strong>Within [24 hours] of purchase</strong>, if your listing hasn&apos;t received any applications, we&apos;ll
            refund a single, 120-day or featured post in full. <Link href="/contact">Contact us</Link>.
          </li>
          <li>After that, or once a listing has received applications, posts are non-refundable.</li>
          <li>Featured placement that has already started is non-refundable.</li>
          <li>Subscription payments aren&apos;t refunded for partial months, but you can cancel to stop future charges.</li>
          <li>If something goes wrong on our side (for example your listing doesn&apos;t go live), we&apos;ll fix it or refund you.</li>
        </ul>

        <h2>Applicant information</h2>
        <p>
          Candidates trust us with their details. Use applications only to consider candidates for your jobs, keep them
          secure, don&apos;t sell or share them, and delete them when you no longer need them. Don&apos;t add candidates to
          marketing lists without their consent.
        </p>

        <h2>Your company&apos;s name and logo</h2>
        <p>
          You allow us to show your company name, logo and listings on Alluride, in Google job search, and in job alert
          emails to promote your jobs.
        </p>

        <h2>Listings we find on your careers page</h2>
        <p>
          Alluride may list jobs from employers&apos; public careers pages and forward applications to them. If that&apos;s
          your company, you can <Link href="/contact">contact us</Link> to manage those listings or have them removed.
        </p>

        <h2>Contact</h2>
        <p>Questions about billing or your account? <Link href="/contact">Contact us</Link>.</p>
      </div>
    </ContentPage>
  );
}
