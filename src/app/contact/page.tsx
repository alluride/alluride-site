import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { MessageForm } from "@/components/MessageForm";

export const metadata: Metadata = {
  title: "Contact Alluride",
  description: "Get in touch with Alluride, the motorcycle and powersports job board. Questions about jobs, posting a job, partnerships or your account.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <ContentPage
      eyebrow="Contact"
      title="Get in touch"
      intro="Questions about a job, posting your openings, partnering with Alluride, or anything else. Send a message and we'll reply by email, usually within two business days."
    >
      <MessageForm
        kind="contact"
        topicLabel="I'm a…"
        topics={["Job seeker", "Employer or dealership", "Brand or partnership", "Press or media", "Something else"]}
        messageLabel="Message"
        messageRequired
        submitLabel="Send message"
        sentTitle="Message sent"
        sentText="Thanks for reaching out. We'll reply to the email you gave, usually within two business days."
      />
      <div className="prose-a mt-10">
        <h2>Looking for something specific?</h2>
        <ul>
          <li>Answers to common questions are on the <Link href="/help">Help &amp; FAQ</Link> page.</li>
          <li>Hiring? See <Link href="/for-employers">For employers</Link> for pricing and how posting works.</li>
          <li>Want your application or details removed? Use <Link href="/remove-my-info">Remove my info</Link>.</li>
          <li>Seen a job that looks wrong or suspicious? Use the <strong>Report this job</strong> link on the job&apos;s page.</li>
        </ul>
      </div>
    </ContentPage>
  );
}
