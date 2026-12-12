// Cover images for Resources articles (public/images/resources). Unsplash photos are free for
// commercial use (Unsplash License); Wikimedia Commons photos need the credit and license link shown; AI images were made in Canva. Add a line here for each new article.
export type ArticleImage = {
  src: string;
  alt: string;
  credit?: string;
  /** Creative Commons photos: link to the original photo and its license (required by the license). */
  creditUrl?: string;
  license?: { name: string; url: string };
};

const CC_BY_SA_4 = { name: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" };

/** Photos inside the UTV brands article (Wikimedia Commons). */
export const UTV_PHOTOS = {
  canAm: {
    src: "/images/resources/utv-can-am-maverick-race.webp",
    alt: "Red Can-Am Maverick race side-by-side with a full cage and white wheels, parked in a race paddock",
    credit: "Photo: RL GNZLZ",
    creditUrl: "https://commons.wikimedia.org/wiki/File:Can-am_Maverick_X_(54719524316).jpg",
    license: CC_BY_SA_4,
  },
  honda: {
    src: "/images/resources/utv-honda-pioneer-1000.webp",
    alt: "Side view of a muddy camouflage 2022 Honda Pioneer 1000-5 side-by-side with a roof, parked by the woods",
    credit: "Photo: Big Blue Gnu",
    creditUrl: "https://commons.wikimedia.org/wiki/File:2022_Honda_Pioneer_1000-5_Forest,_side,_roofed.jpg",
    license: CC_BY_SA_4,
  },
  kawasaki: {
    src: "/images/resources/utv-kawasaki-mule-pro-fxt.webp",
    alt: "Tan Kawasaki MULE PRO-FXT 1000 utility side-by-side with two rows of seats and a windshield",
    credit: "Photo: TaurusEmerald",
    creditUrl: "https://commons.wikimedia.org/wiki/File:Kawasaki_Mule_PRO-FXT_1000_LE_Sonoma_2024.jpg",
    license: CC_BY_SA_4,
  },
  deere: {
    src: "/images/resources/utv-john-deere-gator-xuv865m.webp",
    alt: "Green John Deere Gator XUV865M with an enclosed cab, on display in front of tractors",
    credit: "Photo: MarcelX42",
    creditUrl: "https://commons.wikimedia.org/wiki/File:John_Deere_Gator_XUV865M_agra_2022_(DSC05563).jpg",
    license: CC_BY_SA_4,
  },
  kubota: {
    src: "/images/resources/utv-kubota-rtv-x.webp",
    alt: "Orange and black Kubota RTV-X utility vehicle with a cargo bed and an open cab",
    credit: "Photo: TaurusEmerald",
    creditUrl: "https://commons.wikimedia.org/wiki/File:Kubota_RTV-X_Sonoma_2026.jpg",
    license: CC_BY_SA_4,
  },
} satisfies Record<string, ArticleImage>;

export const ARTICLE_IMAGES: Record<string, ArticleImage> = {
  "utv-brands-and-models": {
    src: "/images/resources/utv-brands-polaris-rzr-pro-xp.webp",
    alt: "Blue Polaris RZR Pro XP side-by-side on a dealership showroom floor",
    credit: "Photo: DestinationFearFan",
    creditUrl: "https://commons.wikimedia.org/wiki/File:2021_Polaris_RZR_Pro_XP.jpg",
    license: CC_BY_SA_4,
  },
  "snowmobile-mechanic-career-guide": {
    src: "/images/resources/snowmobile-mechanic-career-guide.webp",
    alt: "A rider in a helmet and goggles carving a white Ski-Doo snowmobile through powder beside a birch forest",
    credit: "Photo: Nate Johnston on Unsplash",
  },
  "harley-davidson-dealership-jobs": {
    src: "/images/resources/harley-davidson-dealership-jobs.webp",
    alt: "Harley-Davidson Motor Cycles Bar & Shield sign on a dark building against a sunset sky",
  },
  "what-a-flat-rate-technician-really-earns-and-how-to-earn-more": {
    src: "/images/resources/flat-rate-technician-pay.webp",
    alt: "A technician's hands working on a motorcycle engine",
    credit: "Photo: Unsplash",
  },
  "how-to-become-a-motorcycle-technician": {
    src: "/images/resources/become-a-motorcycle-technician.webp",
    alt: "A motorcycle technician building a bike in a workshop",
    credit: "Photo: Unsplash",
  },
  "how-to-write-a-powersports-job-post-that-gets-applicants": {
    src: "/images/resources/write-a-job-post.webp",
    alt: "A hiring manager writing notes next to a laptop",
    credit: "Photo: Unsplash",
  },
  "free-volunteer-listings-for-motorcycle-nonprofits": {
    src: "/images/resources/volunteer-riders-huddle.webp",
    alt: "A group of smiling riders in helmets and riding jackets huddled in a circle, seen from below against a blue sky",
  },
  "motorcycle-industry-jobs-guide": {
    src: "/images/resources/dealership-or-factory.webp",
    alt: "A large motorcycle dealership showroom floor filled with rows of motorcycles",
    credit: "Photo: Unsplash",
  },
  "dealership-or-factory-choosing-your-first-move-in-the-industry": {
    src: "/images/resources/dealership-or-factory.webp",
    alt: "A large motorcycle dealership showroom floor filled with rows of motorcycles",
    credit: "Photo: Unsplash",
  },
  "service-advisor-interview-questions-answered": {
    src: "/images/resources/service-advisor-interview.webp",
    alt: "Two people shaking hands across a desk during a job interview",
    credit: "Photo: Unsplash",
  },
  "parts-counter-jobs-at-powersports-dealerships": {
    src: "/images/resources/parts-counter-jobs.webp",
    alt: "Close-up of a motorcycle's front brake caliper and disc",
    credit: "Photo: Unsplash",
  },
};
