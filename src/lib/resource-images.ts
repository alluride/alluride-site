// Cover images for Resources articles (public/images/resources). Unsplash photos are free for
// commercial use (Unsplash License); AI images were made in Canva. Add a line here for each new article.
export type ArticleImage = { src: string; alt: string; credit?: string };

export const ARTICLE_IMAGES: Record<string, ArticleImage> = {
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
