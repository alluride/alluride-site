// Google Analytics 4 helpers. Safe to call anywhere in the browser: does nothing when GA isn't loaded
// (preview on your computer, admin pages, or no Measurement ID set).
//
// Never send personal details (names, emails, phone numbers, resume info) to Google.

type GtagParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";

/** Pages that are never tracked: your admin and the employer dashboard. */
export const isPrivatePath = (path: string) =>
  path.startsWith("/admin") || path.startsWith("/employer") || path.startsWith("/auth");

export function track(event: string, params: GtagParams = {}, attempt = 0) {
  if (typeof window === "undefined" || !GA_ID || process.env.NODE_ENV !== "production") return;
  if (isPrivatePath(window.location.pathname)) return;
  if (!window.gtag) {
    // GA loads just after the page; retry briefly so the first page view isn't lost
    if (attempt < 20) setTimeout(() => track(event, params, attempt + 1), 250);
    return;
  }
  window.gtag("event", event, params);
}
