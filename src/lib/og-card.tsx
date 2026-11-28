import { ImageResponse } from "next/og";

// Branded share-image card (1200×630) used for link previews on Facebook, LinkedIn, X, texts and Slack.
export const OG_SIZE = { width: 1200, height: 630 };

const NAVY = "#161616";
const LIME = "#CDFC58";
const VIOLET = "#8C26F3";

/** Urbanist (the site's font) from Google Fonts; falls back to the default font if it can't be fetched. */
let fontCache: Promise<{ name: string; data: ArrayBuffer; weight: 500 | 800; style: "normal" }[]> | null = null;
function urbanist() {
  fontCache ??= Promise.all(
    ([500, 800] as const).map(async (weight) => {
      const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Urbanist:wght@${weight}`, { headers: { "User-Agent": "Mozilla/5.0" } })).text();
      const url = css.match(/src: url\((.+?)\) format/)?.[1];
      if (!url) throw new Error("font url not found");
      return { name: "Urbanist", data: await (await fetch(url)).arrayBuffer(), weight, style: "normal" as const };
    }),
  ).catch(() => {
    fontCache = null; // try again next time
    return [];
  });
  return fontCache;
}

export async function ogCard({ eyebrow, title, lines = [], badge }: { eyebrow: string; title: string; lines?: string[]; badge?: string }) {
  const fonts = await urbanist();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: NAVY, padding: "64px 72px", color: "white", fontFamily: fonts.length ? "Urbanist" : "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 800, letterSpacing: 8 }}>
            ALLU<span style={{ color: LIME }}>RIDE</span>
          </div>
          {badge ? (
            <div style={{ display: "flex", background: LIME, color: NAVY, borderRadius: 999, padding: "10px 26px", fontSize: 28, fontWeight: 800 }}>{badge}</div>
          ) : null}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 28, fontWeight: 700, color: VIOLET, textTransform: "uppercase", letterSpacing: 4 }}>{eyebrow}</div>
          <div style={{ display: "flex", marginTop: 16, fontSize: title.length > 48 ? 64 : 80, fontWeight: 800, lineHeight: 1.05 }}>{title}</div>
          {lines.filter(Boolean).map((l) => (
            <div key={l} style={{ display: "flex", marginTop: 18, fontSize: 36, color: "rgba(255,255,255,0.85)" }}>{l}</div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 28 }}>
          <div style={{ display: "flex", color: "rgba(255,255,255,0.75)" }}>Motorcycle &amp; powersports jobs</div>
          <div style={{ display: "flex", background: LIME, color: NAVY, borderRadius: 999, padding: "12px 30px", fontWeight: 800 }}>alluride.com</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
