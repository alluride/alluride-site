// Draws Alluride's background pattern: soft "topographic" contour lines.
// The tile repeats seamlessly in both directions (every line's shape is periodic).
// Run: node scripts/make-contours.mjs  ->  public/images/contours.svg
import { writeFileSync } from "node:fs";

const W = 1200; // tile width
const H = 900; // tile height
const N = 30; // lines per tile (H / N = spacing)
const GAP = H / N;
const STEP = 10; // sampling step along each line (px)
const TAU = Math.PI * 2;

const lines = [];
for (let i = -2; i <= N + 2; i++) {
  const t = (TAU * i) / N; // periodic in i, so line N matches line 0 one tile lower
  const amp = 26 + 12 * Math.sin(t);
  const p1 = 0.9 * Math.sin(t + 1);
  const p2 = 0.7 * Math.cos(t);
  const p3 = 0.5 * Math.sin(2 * t);
  let d = "";
  for (let x = 0; x <= W; x += STEP) {
    const u = (TAU * x) / W;
    const f = 0.62 * Math.sin(u + p1) + 0.28 * Math.sin(2 * u + p2) + 0.1 * Math.sin(3 * u + p3);
    const y = i * GAP + amp * f;
    d += `${x === 0 ? "M" : "L"}${x} ${Math.round(y)}`;
  }
  lines.push(`<path d="${d}"/>`);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g fill="none" stroke="#220F4F" stroke-opacity="0.11" stroke-width="1.2">${lines.join("")}</g></svg>`;
writeFileSync(new URL("../public/images/contours.svg", import.meta.url), svg);
console.log(`contours.svg: ${(svg.length / 1024).toFixed(1)} KB`);
