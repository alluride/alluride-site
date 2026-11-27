import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { LogoMark } from "@/components/Logo";
import { ARTICLES } from "@/lib/resources";

export const metadata: Metadata = {
  title: "Career Resources for the Motorcycle & Powersports Industry",
  description: "Guides for motorcycle and powersports careers: technician pay, choosing between a dealership and a brand, and interview prep.",
  alternates: { canonical: "/resources" },
};

const tones = {
  navy: "bg-navy text-violet",
  violet: "bg-violet text-navy",
  lime: "bg-lime text-violet-ink",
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
              <div aria-hidden="true" className={`flex h-40 items-end justify-center overflow-hidden ${tones[a.tone]}`}>
                <LogoMark className="h-36 w-36 translate-y-6" />
              </div>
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
