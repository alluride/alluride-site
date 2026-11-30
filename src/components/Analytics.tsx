"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { GA_ID, isPrivatePath, track } from "@/lib/analytics";
import { CONSENT_KEY } from "./CookieBanner";

// EU/EEA countries plus the UK and Switzerland: analytics stays OFF there unless consent is given
// (Google Consent Mode v2). Elsewhere (incl. the US) analytics runs; ad features are always off.
const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU",
  "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
];

function PageViews() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  useEffect(() => {
    if (isPrivatePath(pathname)) return;
    const qs = searchParams.toString();
    track("page_view", {
      page_path: pathname + (qs ? `?${qs}` : ""),
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [pathname, searchParams]);

  // "Post a job" clicks anywhere on the site (employer interest)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (link?.getAttribute("href")?.startsWith("/post-a-job")) {
        track("post_job_click", { link_text: link.textContent?.trim().slice(0, 40) });
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}

/**
 * Loads Google Analytics 4 on the live site only (not on the preview on your computer).
 * Page views are sent by us (not automatically) so private pages are never recorded.
 */
export function Analytics() {
  if (!GA_ID || process.env.NODE_ENV !== "production") return null;
  return (
    <>
      <Script id="ga-consent" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:${JSON.stringify(CONSENT_REGIONS)}});
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
try{var c=JSON.parse(localStorage.getItem(${JSON.stringify(CONSENT_KEY)})||'null');if(c&&(c.v==='granted'||c.v==='denied')&&Date.now()-c.t<31536000000)gtag('consent','update',{analytics_storage:c.v});}catch(e){}
gtag('js',new Date());
gtag('config','${GA_ID}',{send_page_view:false});`}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Suspense fallback={null}>
        <PageViews />
      </Suspense>
    </>
  );
}
