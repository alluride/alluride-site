import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";

export const metadata: Metadata = {
  title: "Accessibility",
  description: "Alluride's commitment to an accessible job board for everyone, and how to tell us about a problem.",
  alternates: { canonical: "/accessibility" },
};

export default function AccessibilityPage() {
  return (
    <ContentPage eyebrow="Accessibility" title="Accessibility statement" updated="November 27, 2026">
      <div className="prose-a">
        <p>
          Everyone should be able to find their next job on Alluride, including people who use screen readers, keyboard
          navigation, magnification or other assistive technology.
        </p>
        <h2>Our goal</h2>
        <p>
          We aim to meet the <strong>Web Content Accessibility Guidelines (WCAG) 2.2, level AA</strong>. We design and test
          with that standard in mind, including:
        </p>
        <ul>
          <li>Text and buttons with strong color contrast</li>
          <li>Every page, menu, filter and form usable with a keyboard alone, with a visible focus outline</li>
          <li>A &quot;Skip to content&quot; link at the top of every page</li>
          <li>Descriptive text for images and clear labels on form fields</li>
          <li>Layouts that work on phones and when text is enlarged</li>
          <li>Animations that stop when your device is set to reduce motion</li>
        </ul>
        <h2>Known limitations</h2>
        <p>
          Some job descriptions come from employers and may not always follow these guidelines. Company logos come from
          the companies themselves and are shown next to the company name.
        </p>
        <h2>Tell us about a problem</h2>
        <p>
          If something on Alluride is hard to use, please <Link href="/contact">contact us</Link> and describe the page and
          the problem. We&apos;ll do our best to fix it, and to help you apply for any job in the meantime.
        </p>
      </div>
    </ContentPage>
  );
}
