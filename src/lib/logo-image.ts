import sharp from "sharp";

const NAVY = { r: 34, g: 15, b: 79, alpha: 1 };

/**
 * Turns any logo image into a clean PNG for Alluride's logo tiles. White or very light logos
 * (made for dark website headers) would vanish on a white tile, so they're placed on brand navy.
 * Converting also strips anything risky from SVG files.
 */
export async function prepareLogo(input: Buffer): Promise<Buffer> {
  const png = await sharp(input, { density: 300 })
    .resize({ width: 480, height: 240, fit: "inside", withoutEnlargement: false })
    .png()
    .toBuffer();

  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let sum = 0, opaque = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 40) continue;
    sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    opaque++;
  }
  const total = info.width * info.height;
  const transparentShare = 1 - opaque / total;
  const light = opaque > 0 && sum / opaque >= 200 && transparentShare >= 0.15;
  if (!light) return png;

  const pad = Math.round(Math.max(info.width, info.height) * 0.12);
  return sharp({
    create: { width: info.width + pad * 2, height: info.height + pad * 2, channels: 4, background: NAVY },
  })
    .composite([{ input: png, top: pad, left: pad }])
    .png()
    .toBuffer();
}
