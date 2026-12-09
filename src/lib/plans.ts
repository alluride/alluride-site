// Alluride's employer plans (from the pricing mockup). Change prices here; Stripe uses these numbers.

export type PlanKey = "single" | "featured" | "extended" | "unlimited" | "volunteer";

export const PLANS: Record<PlanKey, {
  name: string;
  price: number; // US dollars
  per: string;
  days: number; // how long a listing stays live
  featuredDays?: number;
  recurring?: boolean;
  /** Unlimited only: price for 12 months paid upfront (renews yearly). */
  yearlyPrice?: number;
  blurb: string;
  includes: string[];
}> = {
  single: {
    name: "Single Post",
    price: 159,
    per: "per listing",
    days: 30,
    blurb: "One role, one month. Ideal for that next hire.",
    includes: ["One listing for 30 days", "Applications delivered to your Alluride dashboard, ranked for you", "A views and applications report", "Listed in Google's job search"],
  },
  featured: {
    name: "Featured Post",
    price: 249,
    per: "per listing",
    days: 30,
    featuredDays: 7,
    blurb: "Put your listing in front of more candidates.",
    includes: ["Everything in Single Post", "Seven days pinned and highlighted at the top", "Placement in the Alluride jobs newsletter"],
  },
  extended: {
    name: "120-Day Post",
    price: 299,
    per: "per listing",
    days: 120,
    blurb: "One listing that stays up for four months.",
    includes: ["One listing for 120 days", "Applications delivered to your Alluride dashboard, ranked for you", "A views and applications report"],
  },
  unlimited: {
    name: "Unlimited",
    price: 199,
    per: "/ month",
    days: 30,
    recurring: true,
    yearlyPrice: 2149,
    blurb: "For teams that hire all year round.",
    includes: ["Unlimited listings, 30 days each", "Applications for every listing in your dashboard, ranked for you", "A views and applications report for each listing", "Plan covers one location"],
  },
  volunteer: {
    name: "Volunteer Post",
    price: 0,
    per: "for verified nonprofits",
    days: 60,
    blurb: "Free for verified motorcycle nonprofits.",
    includes: ["One volunteer listing for 60 days", "Volunteer sign-ups delivered to your Alluride dashboard", "Listed in Google's job search as a volunteer role"],
  },
};

/** Free volunteer posts: only verified nonprofits, only Volunteer job types. */
export const VOLUNTEER_DAYS = 60;

export const ONE_TIME_PLANS: PlanKey[] = ["single", "featured", "extended"];
