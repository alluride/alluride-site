import Image from "next/image";
import { LogoMark } from "./Logo";
import { ARTICLE_IMAGES } from "@/lib/resource-images";

const tones = {
  navy: "bg-navy text-violet",
  violet: "bg-violet text-white",
  lime: "bg-lime text-violet-ink",
} as const;

/** An article's cover photo, or the branded color block with the Alluride "A" when it has none. */
export function ArticleCover({ slug, tone, className, sizes, priority = false }: {
  slug: string; tone: keyof typeof tones; className: string; sizes: string; priority?: boolean;
}) {
  const img = ARTICLE_IMAGES[slug];
  if (img) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image src={img.src} alt={img.alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }
  return (
    <div aria-hidden="true" className={`flex items-end justify-center overflow-hidden ${tones[tone]} ${className}`}>
      <LogoMark className="h-36 w-36 translate-y-6" />
    </div>
  );
}
