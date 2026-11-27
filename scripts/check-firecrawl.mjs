// Checks the Firecrawl key works with one plain read of example.com (uses 1 credit). Never prints the key.
// Run from the site folder:  node --env-file=.env.local scripts/check-firecrawl.mjs
const key = process.env.FIRECRAWL_API_KEY;
if (!key) throw new Error("FIRECRAWL_API_KEY is empty in .env.local");
const res = await fetch("https://api.firecrawl.dev/v2/scrape", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
  body: JSON.stringify({ url: "https://example.com", formats: ["markdown"] }),
});
const body = await res.json().catch(() => ({}));
console.log(`Firecrawl: HTTP ${res.status}, success=${!!body.success}, page text ${body.data?.markdown?.length ?? 0} chars`);
if (!body.success) console.log(`Reason: ${body.error ?? "unknown"}`);
