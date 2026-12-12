import "server-only";
import { createSign } from "node:crypto";
import { SITE_URL } from "./site";

/*
 * Google Indexing API: tells Google the moment a job page goes live, changes or comes down, so it re-reads
 * the page (and its JobPosting markup) within minutes instead of days. Google supports this API only for
 * pages with JobPosting (or livestream) markup, so only job pages are sent, never other pages.
 *
 * Off until a Google Cloud service account is set up and its two values are in Vercel:
 *   GOOGLE_INDEXING_CLIENT_EMAIL  (…@….iam.gserviceaccount.com, added as an Owner in Search Console)
 *   GOOGLE_INDEXING_PRIVATE_KEY   (the "private_key" from its JSON key file)
 * Default quota: 200 pages a day. Free.
 */

const JOB_PAGE = new RegExp(`^${SITE_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/jobs/[a-z0-9-]+$`);
// Job pages share the /jobs/ path with listing pages like /jobs/near-me; those aren't job postings.
const NOT_JOBS = new Set(["near-me", "location", "role", "category"]);

let cached: { token: string; expires: number } | null = null;

const b64url = (s: string | Buffer) => Buffer.from(s).toString("base64url");

async function accessToken(email: string, key: string) {
  if (cached && cached.expires > Date.now() + 60_000) return cached.token;
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${b64url(
    JSON.stringify({
      iss: email,
      scope: "https://www.googleapis.com/auth/indexing",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  )}`;
  const signature = createSign("RSA-SHA256").update(unsigned).sign(key, "base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${signature}` }),
  });
  if (!res.ok) throw new Error(`token ${res.status}`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cached = { token: data.access_token, expires: Date.now() + data.expires_in * 1000 };
  return data.access_token;
}

/** Ask Google to re-read these job pages. Only the live site sends; quietly does nothing until set up. Never throws. */
export async function pingGoogleJobs(urls: string[]) {
  const email = process.env.GOOGLE_INDEXING_CLIENT_EMAIL;
  const key = process.env.GOOGLE_INDEXING_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (process.env.VERCEL_ENV !== "production" || !email || !key) return;
  const list = [...new Set(urls)]
    .filter((u) => JOB_PAGE.test(u) && !NOT_JOBS.has(u.split("/").pop()!))
    .slice(0, 100); // stays well inside Google's 200-a-day quota
  if (!list.length) return;
  try {
    const token = await accessToken(email, key);
    // URL_UPDATED for every change: Google re-reads the page and sees whether the job is live or expired.
    const results = await Promise.all(
      list.map((url) =>
        fetch("https://indexing.googleapis.com/v3/urlNotifications:publish", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ url, type: "URL_UPDATED" }),
        }).then((r) => r.status),
      ),
    );
    const failed = results.filter((s) => s !== 200);
    if (failed.length) console.error("Google Indexing API:", failed.length, "of", list.length, "failed, e.g.", failed[0]);
  } catch (err) {
    console.error("Google Indexing API failed:", (err as Error).message);
  }
}
