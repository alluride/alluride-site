import Image from "next/image";
import type { ArticleImage } from "@/lib/resource-images";

/** Photo credit line. Creative Commons photos must name the photographer and link the photo and its license. */
export function PhotoCredit({ img }: { img: ArticleImage }) {
  if (!img.credit) return null;
  if (!img.creditUrl) return <>{img.credit}</>;
  return (
    <>
      <a href={img.creditUrl} target="_blank" rel="noopener noreferrer" className="underline">{img.credit}</a>
      {img.license && (
        <>
          {", "}
          <a href={img.license.url} target="_blank" rel="noopener noreferrer" className="underline">{img.license.name}</a>
          {" (cropped)"}
        </>
      )}
    </>
  );
}

/** A photo inside an article, with a caption and credit. */
export function ArticlePhoto({ img, caption }: { img: ArticleImage; caption: string }) {
  return (
    <figure>
      <div className="relative aspect-[8/5] overflow-hidden rounded-3xl bg-navy">
        <Image src={img.src} alt={img.alt} fill sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
      </div>
      <figcaption className="mt-2 text-xs text-muted">{caption} <PhotoCredit img={img} /></figcaption>
    </figure>
  );
}
