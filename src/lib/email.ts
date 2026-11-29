import "server-only";
import { SITE_URL } from "./site";

/*
 * Sends Alluride's emails through Resend (https://resend.com) with plain web requests.
 * Settings (site/.env.local, and Vercel later):
 *   RESEND_API_KEY   the Resend key (re_…). Without it, emails are skipped and logged, never an error for visitors.
 *   EMAIL_FROM       e.g. "Alluride <jobs@alluride.com>" (must be on a domain verified in Resend)
 *   EMAIL_REPLY_TO   where replies go (Eric's inbox)
 *   SITE_ORIGIN      the site's address for links in emails (http://localhost:3000 while building)
 *   MAILING_ADDRESS  postal address shown in job-alert emails (required by US anti-spam law before alerts go out)
 */

const FROM = process.env.EMAIL_FROM || "Alluride <jobs@alluride.com>";
export const ORIGIN = (process.env.SITE_ORIGIN || SITE_URL).replace(/\/$/, "");
export const emailReady = () => !!process.env.RESEND_API_KEY;

export type Email = {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  headers?: Record<string, string>;
};

const payload = (e: Email) => ({
  from: FROM,
  to: Array.isArray(e.to) ? e.to : [e.to],
  subject: e.subject,
  html: e.html,
  text: e.text,
  reply_to: e.replyTo || process.env.EMAIL_REPLY_TO || undefined,
  headers: e.headers,
});

async function resend(path: string, body: unknown) {
  const res = await fetch(`https://api.resend.com${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

/** Sends one email. Never throws: a failed email must not break an application or a payment. */
export async function sendEmail(e: Email): Promise<boolean> {
  if (!emailReady()) {
    console.log(`[email skipped: no RESEND_API_KEY] "${e.subject}"`);
    return false;
  }
  try {
    await resend("/emails", payload(e));
    return true;
  } catch (err) {
    console.error(`Email "${e.subject}" failed:`, (err as Error).message);
    return false;
  }
}

/** Sends up to 100 emails in one request (weekly job alerts). Returns how many were accepted. */
export async function sendBatch(list: Email[]): Promise<number> {
  if (!emailReady() || list.length === 0) return 0;
  let sent = 0;
  for (let i = 0; i < list.length; i += 100) {
    const chunk = list.slice(i, i + 100);
    try {
      await resend("/emails/batch", chunk.map(payload));
      sent += chunk.length;
    } catch (err) {
      console.error("Batch email failed:", (err as Error).message);
    }
    await new Promise((r) => setTimeout(r, 600)); // stay under Resend's rate limit
  }
  return sent;
}

// ---------- Branded layout ----------

export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const NAVY = "#161616";
const LIME = "#CDFC58";
const SAND = "#F6F6F7";
const MUTED = "#55555F";
const VIOLET = "#8C26F3";

export const button = (href: string, label: string) =>
  `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0"><tr><td style="background:${LIME};border-radius:999px"><a href="${esc(href)}" style="display:inline-block;padding:14px 28px;font-weight:700;color:${NAVY};text-decoration:none;font-size:16px">${esc(label)}</a></td></tr></table>`;

export const p = (html: string) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.6;color:${NAVY}">${html}</p>`;
export const small = (html: string) => `<p style="margin:0 0 10px;font-size:13px;line-height:1.5;color:${MUTED}">${html}</p>`;
export const h1 = (text: string) => `<h1 style="margin:0 0 16px;font-size:24px;line-height:1.25;color:${NAVY}">${esc(text)}</h1>`;

/** Rows like "Phone: 555…" in a soft box. Values are escaped. */
export const details = (rows: [string, string][]) =>
  `<table role="presentation" cellspacing="0" cellpadding="0" width="100%" style="margin:8px 0 18px;background:${SAND};border-radius:16px"><tr><td style="padding:16px 18px">${rows
    .map(([k, v]) => `<p style="margin:0 0 6px;font-size:14px;color:${NAVY}"><strong>${esc(k)}:</strong> ${esc(v)}</p>`)
    .join("")}</td></tr></table>`;

/** Wraps email content in Alluride's header and footer. `footer` is extra HTML (e.g. unsubscribe). */
export function layout(content: string, footer = "") {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:${SAND};font-family:Urbanist,Segoe UI,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${SAND}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px">
<tr><td style="background:${NAVY};border-radius:20px 20px 0 0;padding:20px 24px">
<a href="${ORIGIN}" style="color:#ffffff;text-decoration:none;font-weight:800;letter-spacing:3px;font-size:18px"><img src="${SITE_URL}/images/email-logo.png" width="174" height="31" alt="ALLURIDE" style="display:block;border:0;height:31px;width:174px;color:#ffffff;font-weight:800;letter-spacing:3px;font-size:18px"></a></td></tr>
<tr><td style="padding:0;font-size:0;line-height:0"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td width="70%" height="5" style="background:${VIOLET};font-size:0;line-height:0">&nbsp;</td><td width="30%" height="5" style="background:${LIME};font-size:0;line-height:0">&nbsp;</td></tr></table></td></tr>
<tr><td style="background:#ffffff;border-radius:0 0 20px 20px;padding:28px 24px">${content}</td></tr>
<tr><td style="padding:16px 8px;text-align:center">${small(`Alluride · Motorcycle &amp; powersports jobs · <a href="${ORIGIN}" style="color:${MUTED}">alluride.com</a>`)}${footer}</td></tr>
</table></td></tr></table></body></html>`;
}

/** Plain-text version: strips tags so every email also reads well without HTML. */
export const textOf = (html: string) =>
  html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|h1|tr|table)>/gi, "\n")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/gi, "$2 ($1)")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, "\n\n")
    .trim();
