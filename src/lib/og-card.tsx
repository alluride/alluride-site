import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Branded share-image card (1200×630) used for link previews on Facebook, LinkedIn, X, texts and Slack.
// Matches the site (Colors V3): violet "A" mark + ALLURIDE wordmark, Anton headlines, near-black, violet and lime.
export const OG_SIZE = { width: 1200, height: 630 };

const NAVY = "#161616";
const LIME = "#CDFC58";
const VIOLET = "#8C26F3";
const VIOLET_SOFT = "#C98BFF";

type Font = { name: string; data: ArrayBuffer; weight: 400 | 500 | 800; style: "normal" };

/** Fonts from Google Fonts (Anton for headlines, Urbanist for text); falls back to the default font if they can't be fetched. */
let fontCache: Promise<Font[]> | null = null;
async function googleFont(family: string, weight: 400 | 500 | 800): Promise<Font> {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${family}:wght@${weight}`, { headers: { "User-Agent": "Mozilla/5.0" } })).text();
  const url = css.match(/src: url\((.+?)\) format/)?.[1];
  if (!url) throw new Error("font url not found");
  return { name: family, data: await (await fetch(url)).arrayBuffer(), weight, style: "normal" };
}
function fonts() {
  fontCache ??= Promise.all([googleFont("Anton", 400), googleFont("Urbanist", 500), googleFont("Urbanist", 800)]).catch(() => {
    fontCache = null; // try again next time
    return [];
  });
  return fontCache;
}

/** The home page photo, used on the main site card. */
async function heroPhoto() {
  try {
    const data = await readFile(join(process.cwd(), "public", "images", "og-hero.jpg"));
    return `data:image/jpeg;base64,${data.toString("base64")}`;
  } catch {
    return null;
  }
}

/** The Alluride "A" mark (same path as components/Logo.tsx). */
function Mark({ size }: { size: number }) {
  return (
    <svg width={size} height={(size * 680) / 745} viewBox="140 170 745 680">
      <path
        fill={VIOLET}
        d="M242 663 L440 270 Q452 247 475 239 L610 183 L573 253 L872 837 L697 768 Q640 650 520 642 Q400 640 330 775 L152 840 Q300 580 580 570 L603 570 L512 375 L428 553 Q320 590 242 663 Z"
      />
    </svg>
  );
}

const gradientText = (from: string, via: string, to: string) => ({
  backgroundImage: `linear-gradient(90deg, ${from}, ${via}, ${to})`,
  backgroundClip: "text" as const,
  color: "transparent",
});

export async function ogCard({
  eyebrow,
  title,
  lines = [],
  badge,
  home = false,
}: {
  eyebrow: string;
  title: string;
  lines?: string[];
  badge?: string;
  /** The main site card: "The ultimate ride starts here." with the home page photo. */
  home?: boolean;
}) {
  const [f, photo] = await Promise.all([fonts(), home ? heroPhoto() : Promise.resolve(null)]);
  const heading = f.length ? "Anton" : "sans-serif";
  const body = f.length ? "Urbanist" : "sans-serif";
  const titleSize = home ? 92 : title.length > 60 ? 64 : title.length > 36 ? 76 : 92;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: NAVY, color: "white", fontFamily: body }}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
          <img src={photo} width={1200} height={630} style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, objectFit: "cover" }} />
        ) : null}
        {photo ? (
          <div
            style={{
              position: "absolute", top: 0, left: 0, width: 1200, height: 630, display: "flex",
              backgroundImage: "linear-gradient(90deg, rgba(22,22,22,0.97) 0%, rgba(22,22,22,0.9) 38%, rgba(22,22,22,0.45) 62%, rgba(22,22,22,0.15) 100%)",
            }}
          />
        ) : (
          <div
            style={{
              position: "absolute", top: 0, left: 0, width: 1200, height: 630, display: "flex",
              backgroundImage: "radial-gradient(700px 420px at 100% 0%, rgba(140,38,243,0.85), rgba(140,38,243,0) 70%)",
            }}
          />
        )}

        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: "56px 72px" }}>
          {/* Logo + optional badge */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center" }}>
              <Mark size={64} />
              <div style={{ display: "flex", marginLeft: 16, fontFamily: heading, fontSize: 48, letterSpacing: 4, lineHeight: 1 }}>ALLURIDE</div>
            </div>
            {badge ? (
              <div style={{ display: "flex", background: LIME, color: NAVY, borderRadius: 999, padding: "10px 26px", fontSize: 28, fontWeight: 800 }}>{badge}</div>
            ) : null}
          </div>

          {/* Eyebrow, headline, details */}
          <div style={{ display: "flex", flexDirection: "column", maxWidth: home ? 640 : 1056 }}>
            <div style={{ display: "flex", fontSize: 26, fontWeight: 800, color: LIME, textTransform: "uppercase", letterSpacing: 4 }}>{eyebrow}</div>
            {home ? (
              <div style={{ display: "flex", flexDirection: "column", marginTop: 14, fontFamily: heading, fontSize: titleSize, lineHeight: 1.02, textTransform: "uppercase" }}>
                <div style={{ display: "flex" }}>The ultimate</div>
                <div style={{ display: "flex", ...gradientText(VIOLET, VIOLET_SOFT, LIME) }}>ride</div>
                <div style={{ display: "flex" }}>
                  starts&nbsp;<span style={gradientText(LIME, "#E6FFA0", VIOLET_SOFT)}>here.</span>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", marginTop: 14, fontFamily: heading, fontSize: titleSize, lineHeight: 1.04, textTransform: "uppercase" }}>{title}</div>
            )}
            {lines.filter(Boolean).map((l) => (
              <div key={l} style={{ display: "flex", marginTop: 18, fontSize: 32, color: "rgba(255,255,255,0.88)" }}>{l}</div>
            ))}
          </div>

          {/* Footer */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 28 }}>
            <div style={{ display: "flex", color: "rgba(255,255,255,0.8)" }}>{home ? "Find jobs. Post jobs." : "Motorcycle & powersports jobs"}</div>
            <div style={{ display: "flex", background: LIME, color: NAVY, borderRadius: 999, padding: "12px 30px", fontWeight: 800 }}>alluride.com</div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: f },
  );
}
