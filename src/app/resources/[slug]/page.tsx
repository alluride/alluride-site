import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCover } from "@/components/ArticleCover";
import { PhotoCredit } from "@/components/ArticlePhoto";
import { ContentPage } from "@/components/ContentPage";
import { ARTICLE_IMAGES } from "@/lib/resource-images";
import { toJsonLdScript } from "@/lib/job-schema";
import { ARTICLES, getArticle } from "@/lib/resources";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const instant = false;

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/resources/[slug]">): Promise<Metadata> {
  const a = getArticle((await params).slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.description,
    alternates: { canonical: `/resources/${a.slug}` },
    openGraph: {
      type: "article", title: a.title, description: a.description, publishedTime: a.published,
      ...(ARTICLE_IMAGES[a.slug] ? { images: [{ url: ARTICLE_IMAGES[a.slug].src, alt: ARTICLE_IMAGES[a.slug].alt }] } : {}),
    },
  };
}

const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

export default async function ArticlePage({ params }: PageProps<"/resources/[slug]">) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const others = ARTICLES.filter((x) => x.slug !== a.slug);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    datePublished: a.published,
    author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/resources/${a.slug}`,
    ...(a.video ? {
      video: {
        "@type": "VideoObject",
        name: a.video.title,
        description: a.video.description,
        thumbnailUrl: `${SITE_URL}${a.video.poster}`,
        uploadDate: a.video.uploaded,
        duration: `PT${a.video.seconds}S`,
        embedUrl: `https://www.youtube.com/embed/${a.video.id}`,
      },
    } : {}),
  };

  return (
    <ContentPage
      eyebrow={`${a.tag} · ${a.readMinutes} min read`}
      title={a.title}
      updated={longDate(a.published)}
      crumbs={[{ href: "/resources", label: "Resources" }]}
      white
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={toJsonLdScript(articleJsonLd)} />
      {ARTICLE_IMAGES[a.slug] && (
        <figure className="mb-8">
          <ArticleCover slug={a.slug} tone={a.tone} className="aspect-[3/2] rounded-3xl" sizes="(min-width: 768px) 768px, 100vw" priority />
          {ARTICLE_IMAGES[a.slug].credit && <figcaption className="mt-2 text-xs text-muted"><PhotoCredit img={ARTICLE_IMAGES[a.slug]} /></figcaption>}
        </figure>
      )}
      {/* Short direct answer first (helps readers, Google and AI answers) */}
      <p className="rounded-3xl bg-lavender p-6 text-lg">
        <strong className="block text-xs font-bold uppercase tracking-wider text-violet-ink">The short answer</strong>
        {a.answer}
      </p>
      <div className="prose-a mt-8">
        <a.Body />
      </div>
      <aside className="mt-14 border-t border-navy/10 pt-8">
        <h2 className="font-heading text-xl font-extrabold">More career guides</h2>
        <ul className="mt-4 space-y-2">
          {others.map((o) => (
            <li key={o.slug}><Link href={`/resources/${o.slug}`} className="font-semibold underline">{o.title}</Link></li>
          ))}
        </ul>
      </aside>
    </ContentPage>
  );
}
