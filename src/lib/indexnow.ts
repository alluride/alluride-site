import "server-only";
import { pingGoogleJobs } from "./google-indexing";
import { SITE_URL } from "./site";
import { createAdminClient } from "./supabase/server";

/*
 * IndexNow: tells Bing (and Yahoo, DuckDuckGo, Copilot, Yandex…) the moment a job goes live, changes
 * or comes down, instead of waiting for them to re-read the sitemap.
 * The key is public by design: it must also be served at https://alluride.com/<KEY>.txt (public/ folder).
 */
export const INDEXNOW_KEY = "f05e100a61ccdac0050d58f58c1dc130";

/** Only the live site pings (not local builds or Vercel previews). Never throws.
 *  Also tells Google about the job pages in the list (Indexing API, once it's set up). */
export async function pingIndexNow(urls: string[]) {
  await Promise.all([pingBing(urls), pingGoogleJobs(urls)]);
}

async function pingBing(urls: string[]) {
  if (process.env.VERCEL_ENV !== "production") return;
  const list = [...new Set(urls)].filter((u) => u.startsWith(SITE_URL)).slice(0, 10_000);
  if (!list.length) return;
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(SITE_URL).host,
        key: INDEXNOW_KEY,
        keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
        urlList: list,
      }),
    });
    if (!res.ok && res.status !== 202) console.error("IndexNow ping failed:", res.status);
  } catch (err) {
    console.error("IndexNow ping failed:", (err as Error).message);
  }
}

/** Page addresses for these jobs (look them up BEFORE deleting jobs). Includes the jobs list. */
export async function jobUrls(ids: string[]) {
  if (!ids.length) return [];
  const { data } = await createAdminClient().from("jobs").select("slug, kind").in("id", ids);
  const urls = (data ?? [])
    .filter((j) => j.kind !== "general")
    .map((j) => `${SITE_URL}/jobs/${j.slug}`);
  return urls.length ? [...urls, `${SITE_URL}/jobs`] : [];
}

/** Look up these jobs' addresses and ping. For jobs that still exist. */
export async function pingJobs(ids: string[]) {
  await pingIndexNow(await jobUrls(ids));
}
