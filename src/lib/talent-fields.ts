// Talent profile wording and choices (safe to use in the browser too).

/** Saved word-for-word with every profile, so we always know what each person agreed to. */
export const TALENT_CONSENT_TEXT =
  "I want powersports employers to be able to find me on Alluride. Alluride may show my profile (first name, last initial, headline, experience, skills and general location) to employers, and will only share my contact details and resume with an employer after I accept their introduction. I can hide or delete my profile at any time.";

export const APPLY_OPT_IN_TEXT =
  "Also let other powersports employers find me on Alluride (creates a free talent profile you can hide or delete anytime).";

export const CERTIFICATIONS = [
  "MMI (Motorcycle Mechanics Institute)",
  "UTI (Universal Technical Institute)",
  "WyoTech",
  "Harley-Davidson",
  "Honda",
  "Yamaha",
  "Kawasaki",
  "Suzuki",
  "BMW Motorrad",
  "Ducati",
  "KTM",
  "Polaris",
  "BRP / Can-Am",
  "Triumph",
  "MSF RiderCoach",
  "ASE",
] as const;

export const AVAILABILITY = {
  now: "Available now",
  two_weeks: "Available in 2 weeks",
  month: "Available in a month or more",
  exploring: "Just exploring",
} as const;
export type Availability = keyof typeof AVAILABILITY;
