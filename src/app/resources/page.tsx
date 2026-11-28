import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { ArticleCover } from "@/components/ArticleCover";
import { ARTICLES } from "@/lib/resources";

export const metadata: Metadata = {
  title: "Career Resources for the Motorcycle & Powersports Industry",
  description: "Guides for motorcycle and powersports careers: becoming a technician, pay, parts counter jobs, interview prep, and hiring tips for employers.",
  alternates: { canonical: "/resources" },
};

export default function ResourcesPage() {
  return (
    <ContentPage
      wide
      eyebrow="Career resources"
      title="Ride the career path with confidence"
      intro="Practical guides for building a career in the motorcycle and powersports industry."
    >
      <ul className="grid gap-6 md:grid-cols-3">
        {ARTICLES.map((a) => (
          <li key={a.slug}>
            <article className="flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-navy/5">
              <ArticleCover slug={a.slug} tone={a.tone} className="h-44" sizes="(min-width: 768px) 33vw, 100vw" />
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-violet-ink">{a.tag} · {a.readMinutes} min read</p>
                <h2 className="mt-2 font-heading text-lg font-bold leading-snug">
                  <Link href={`/resources/${a.slug}`} className="hover:underline">{a.title}</Link>
                </h2>
                <p className="mt-2 text-sm text-muted">{a.description}</p>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </ContentPage>
  );
}
