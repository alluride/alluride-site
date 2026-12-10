import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Alluride collects, uses, shares and protects your information, and the choices you have.",
  alternates: { canonical: "/privacy" },
};

// DRAFT written by Claude for Eric and a lawyer to review before launch. [Brackets] need filling in.
export default function PrivacyPage() {
  return (
    <ContentPage eyebrow="Legal" title="Privacy policy" updated="December 9, 2026" draftForLawyer>
      <div className="prose-a">
        <p>
          This policy explains how Podiumup LLC, doing business as Alluride (&quot;Alluride,&quot; &quot;we,&quot;
          &quot;us&quot;), collects, uses and shares information when you use alluride.com. Podiumup LLC is also the
          company behind the Podiumup app. This policy covers Alluride only, and we use your Alluride information only to
          run Alluride as described here. We keep it short and plain. If you have questions,{" "}
          <Link href="/contact">contact us</Link>.
        </p>

        <h2>The short version</h2>
        <ul>
          <li>We collect what you give us (like an application or job post) and basic, privacy-friendly usage data.</li>
          <li>When you apply for a job, we share your application with that employer. That&apos;s the point.</li>
          <li>We <strong>don&apos;t sell</strong> your personal information, and we don&apos;t use it for advertising.</li>
          <li>We send marketing emails only if you tick the box to get them, and you can unsubscribe any time.</li>
          <li>You can ask us to delete your information any time on <Link href="/remove-my-info">Remove my info</Link>.</li>
        </ul>

        <h2>What we collect</h2>
        <h3>When you apply for a job</h3>
        <p>Your name, email, phone number, city and state, your resume, and any note you write to the employer.</p>
        <p>
          <strong>Resume match rating:</strong> when you apply for a job with a resume, we send your resume, the city you
          entered and the job posting to our AI provider, Anthropic (Claude), which compares them and rates the match
          Strong, Possible or Weak with short reasons. It looks only at job-related facts such as experience, skills and
          certifications. You, the employer and Alluride see the same rating. It&apos;s a guide only: your application is
          always sent, and people make every hiring decision. Anthropic processes the resume for us to do this and
          doesn&apos;t use it to train its AI models.
        </p>
        <h3>When you create an account or sign in</h3>
        <p>
          Your email address, how you joined (for example, to see a company&apos;s links, to follow a company, for a talent
          profile or as an employer), the page you joined from, the companies you follow, and when you last signed in.
          If you tick the box to get marketing emails, we also save that choice, the date and the exact wording you saw.
        </p>
        <h3>When you sign up for job alerts</h3>
        <p>Your email address and your alert preferences.</p>
        <h3>When you post jobs (employers)</h3>
        <p>
          Your name, work email, company details, job listings, and billing details. Card payments are handled by Stripe;
          we never see or store your full card number.
        </p>
        <h3>When you contact us or report a job</h3>
        <p>Your email, your name if you give it, and your message.</p>
        <h3>When you browse</h3>
        <p>
          We count job views to show employers how their listings perform, and we use Google Analytics to understand how
          the site is used (pages visited, searches, device type and approximate location). We don&apos;t send your name,
          email, phone or resume to Google Analytics.
        </p>

        <h2>How we use it</h2>
        <ul>
          <li>To send your application to the employer and let you apply quickly.</li>
          <li>To send job alerts you asked for.</li>
          <li>
            To send marketing and promotional emails (news, updates and special offers from Alluride), only if you ticked the
            box to get them.
          </li>
          <li>To run employer accounts, process payments and send receipts.</li>
          <li>To answer messages, review reports and keep the site safe from spam and fraud.</li>
          <li>To improve the site using aggregated usage data.</li>
        </ul>

        <h2>Who we share it with</h2>
        <ul>
          <li>
            <strong>Employers you apply to.</strong> For jobs posted on Alluride, the employer sees your application in their
            dashboard. For jobs we list from an employer&apos;s own careers page, we send your application to that
            employer&apos;s hiring team. Once they have it, their own privacy practices apply.
          </li>
          <li>
            <strong>Service providers</strong> who run parts of Alluride for us and may only use your data to do so:
            Supabase (database and file storage), Vercel (website hosting), Stripe (payments), Resend (email delivery) and
            Google (Analytics).
          </li>
          <li><strong>When required by law</strong>, or to protect the rights and safety of our users and Alluride.</li>
        </ul>

        <h2 id="talent">Talent profiles</h2>
        <p>
          A talent profile is optional. You create one on our <Link href="/talent">talent profile page</Link>, or by ticking the
          box on an application that says you want other powersports employers to find you. We save the exact wording you
          agreed to and the date.
        </p>
        <ul>
          <li>
            <strong>What employers will see</strong> when they search: your first name and last initial, headline, the jobs you
            want, what you want next, experience, skills, brands, certifications, general area (city and state), and your short summary if you tick the box to show it.
          </li>
          <li>
            <strong>What stays private:</strong> your email, phone, full name, ZIP code, pay expectation, resume and any link you add (LinkedIn, portfolio or social media). We share
            them with an employer only after you accept that employer&apos;s introduction.
          </li>
          <li>
            <strong>Your controls:</strong> sign in with your email to edit, hide or delete your profile at any time. You can
            also hide it from specific companies (for example, your current employer); they&apos;re never told. Deleting it
            removes the profile and its resume from Alluride. You can also ask us through{" "}
            <Link href="/remove-my-info">Remove my info</Link>.
          </li>
          <li>
            <strong>Resume reading (optional):</strong> if you click &ldquo;Fill my profile from my resume&rdquo;, we send that
            resume to our AI provider, Anthropic (Claude), which reads it and suggests answers for your form. This happens only when
            you click the button. Nothing is added to your profile until you check the answers and save. Anthropic processes the
            file for us to do this and doesn&apos;t use it to train its AI models.
          </li>
          <li>We don&apos;t build profiles from other websites or social media, and we don&apos;t sell profiles.</li>
        </ul>

        <h2 id="cookies">Cookies and analytics</h2>
        <p>
          We use a small number of cookies: ones needed to keep you signed in (employers and our team), and Google
          Analytics cookies to measure site usage. We don&apos;t use advertising or social media tracking cookies.
        </p>
        <p>
          On your first visit we ask whether you accept analytics cookies. Choose <strong>Accept all</strong> or{" "}
          <strong>Reject all</strong>; we remember your choice in your browser for 12 months. You can change it any time
          with <strong>Cookie settings</strong> at the bottom of every page. Visitors in the European Economic Area, the UK
          and Switzerland have analytics turned off unless they accept. You can also block cookies in your browser settings.
        </p>

        <h2 id="marketing">Marketing emails</h2>
        <p>
          Signing in or creating an account never signs you up for marketing. When you sign in, you can tick an optional box
          to get news, updates and special offers from Alluride. It&apos;s unticked unless you choose it.
        </p>
        <ul>
          <li>Every marketing email has an unsubscribe link, and we stop within 10 business days.</li>
          <li>
            Unsubscribing from marketing doesn&apos;t stop emails you need, like sign-in links, application confirmations,
            job alerts you asked for, or receipts.
          </li>
          <li>We don&apos;t sell or rent our email list to anyone.</li>
        </ul>

        <h2>How long we keep it</h2>
        <ul>
          <li>Applications and resumes: up to [12] months after you apply, then deleted. Sooner if you ask.</li>
          <li>Job alert subscriptions: until you unsubscribe.</li>
          <li>Accounts: until you delete your account or ask us to. Your marketing choice and its date are kept as a record while your account exists.</li>
          <li>Employer account and billing records: as long as the account is open, and as required for tax and accounting.</li>
          <li>Messages and reports: up to [24] months.</li>
        </ul>

        <h2>Your choices and rights</h2>
        <p>
          You can ask to see, correct or delete your information, or stop job alerts or marketing emails, using{" "}
          <Link href="/remove-my-info">Remove my info</Link>. Depending on where you live (for example California and
          other US states), you may have additional rights under local privacy laws; we honor those requests and
          won&apos;t treat you differently for making them. We respond within 30 days.
        </p>

        <h2>Security</h2>
        <p>
          Resumes are stored in private storage that only you, the employer you applied to and our team can access, and
          download links expire quickly. No system is perfectly secure, but we work to protect your information and limit
          who can see it.
        </p>

        <h2>Children</h2>
        <p>Alluride is meant for job seekers aged 16 and over. We don&apos;t knowingly collect information from younger children.</p>

        <h2>Changes</h2>
        <p>If we change this policy, we&apos;ll update the date at the top, and tell you by email for significant changes.</p>

        <h2>Contact</h2>
        <p>
          Podiumup LLC, doing business as Alluride, [mailing address]. Or use our <Link href="/contact">contact form</Link>.
        </p>
      </div>
    </ContentPage>
  );
}
