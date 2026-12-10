import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The rules for using Alluride, the motorcycle and powersports job board.",
  alternates: { canonical: "/terms" },
};

// DRAFT written by Claude for Eric and a lawyer to review before launch. [Brackets] need filling in.
export default function TermsPage() {
  return (
    <ContentPage eyebrow="Legal" title="Terms of use" updated="November 27, 2026" draftForLawyer>
      <div className="prose-a">
        <p>
          These terms are an agreement between you and Podiumup LLC, doing business as Alluride (&quot;Alluride,&quot; &quot;we&quot;), for using
          alluride.com. By using the site, you agree to them. Employers who post jobs also agree to our{" "}
          <Link href="/employer-terms">Employer terms</Link>.
        </p>

        <h2>What Alluride is</h2>
        <p>
          Alluride is a job board for the motorcycle and powersports industry. We help job seekers find jobs and help
          employers find candidates. We are not an employer, staffing agency or recruiter, and we don&apos;t guarantee that
          you&apos;ll get a job or find a hire.
        </p>

        <h2>Job listings</h2>
        <ul>
          <li>Employers are responsible for their listings, including pay, requirements and hiring decisions.</li>
          <li>
            Some listings come from employers&apos; own public careers pages. We review them before publishing and link to
            the original, but details can change; check with the employer.
          </li>
          <li>We may edit, decline or remove any listing, for example if it looks fraudulent or breaks our rules.</li>
        </ul>

        <h2>Applying for jobs</h2>
        <ul>
          <li>Give accurate information in your application and only upload your own resume.</li>
          <li>When you apply, you agree that we share your application with that employer (see our <Link href="/privacy">Privacy policy</Link>).</li>
          <li>Hiring decisions are made by employers, not Alluride.</li>
        </ul>

        <h2>Using the site fairly</h2>
        <p>You agree not to:</p>
        <ul>
          <li>post or submit anything false, misleading, discriminatory, harassing or illegal;</li>
          <li>post fake jobs, ask candidates for money, or collect personal data for anything other than hiring;</li>
          <li>scrape, copy or resell listings or candidate information, or use bots to access the site without permission;</li>
          <li>try to break, overload or get around the security of the site.</li>
        </ul>

        <h2>Content and trademarks</h2>
        <p>
          The Alluride name, logo, design and our own content belong to us. Company names and logos shown on listings
          belong to their owners and are used only to identify their jobs. If you think something on Alluride infringes
          your rights, <Link href="/contact">contact us</Link>.
        </p>

        <h2>Disclaimers</h2>
        <p>
          Alluride is provided &quot;as is.&quot; We work hard to keep it accurate and available, but we can&apos;t promise it
          will always be error-free or uninterrupted, and we&apos;re not responsible for the actions of employers or job
          seekers.
        </p>

        <h2>Limitation of liability</h2>
        <p>
          To the extent the law allows, Alluride is not liable for indirect or consequential losses, and our total
          liability to you for any claim is limited to the amount you paid us in the 12 months before the claim (or $100
          if you paid nothing).
        </p>

        <h2>Ending your use</h2>
        <p>You can stop using Alluride at any time. We may suspend access for anyone who breaks these terms.</p>

        <h2>Changes and governing law</h2>
        <p>
          We may update these terms and will change the date above when we do. These terms are governed by the laws of
          [State], and any disputes will be handled in the courts of [County, State].
        </p>

        <h2>Contact</h2>
        <p>Questions? <Link href="/contact">Contact us</Link>.</p>
      </div>
    </ContentPage>
  );
}
