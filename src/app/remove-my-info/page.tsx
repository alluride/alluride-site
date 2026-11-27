import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { MessageForm } from "@/components/MessageForm";

export const metadata: Metadata = {
  title: "Remove My Info",
  description: "Ask Alluride to delete your job applications, resume and email alerts, or get a copy of the information we hold about you.",
  alternates: { canonical: "/remove-my-info" },
};

export default function RemoveMyInfoPage() {
  return (
    <ContentPage
      eyebrow="Your privacy"
      title="Remove my info"
      intro="Ask us to delete your applications, resume and job alerts, or to send you a copy of what we hold. Use the same email address you applied or signed up with so we can find your details."
    >
      <MessageForm
        kind="removal"
        topicLabel="What would you like?"
        topics={[
          "Delete my applications and resumes",
          "Stop my job alert emails",
          "Delete everything you have about me",
          "Send me a copy of my information",
          "Correct my information",
        ]}
        messageLabel="Anything else we should know?"
        submitLabel="Send request"
        sentTitle="Request received"
        sentText="We'll confirm by email and complete your request within 30 days, usually much sooner. We may ask you to confirm the email address is yours."
      />
      <div className="prose-a mt-10">
        <h2>Good to know</h2>
        <ul>
          <li>
            If you already applied to a job, the employer received your application at that time. We&apos;ll delete it from
            Alluride, but we can&apos;t delete copies the employer has already saved. Contact the employer directly for those.
          </li>
          <li>Every job alert email also has an unsubscribe link that works instantly.</li>
          <li>
            More about what we collect and why is in our <Link href="/privacy">Privacy policy</Link>.
          </li>
        </ul>
      </div>
    </ContentPage>
  );
}
