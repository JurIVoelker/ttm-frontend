/**
 * Draws the logo in every palette and renders the app icons.
 *   node scripts/logos.mjs [palette]   (default: belag)
 * Everything important stays inside the maskable safe zone (circle, r = 40 %).
 */
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${body}</svg>\n`;
const ground = (color) => `<rect width="512" height="512" fill="${color}"/>`;

/** Grid of pimples; `radius` returns the size of each one (0 = none). */
const pips = (step, count, color, radius) => {
  let out = "";
  const middle = (count - 1) / 2;
  for (let row = 0; row < count; row++)
    for (let col = 0; col < count; col++) {
      const x = 256 + (col - middle) * step;
      const y = 256 + (row - middle) * step;
      const r = radius(x, y);
      if (r > 0) out += `<circle cx="${x}" cy="${y}" r="${+r.toFixed(1)}"/>`;
    }
  return `<g fill="${color}">${out}</g>`;
};

/**
 * Round field of pimples, slightly bigger where the ball hits. Few and large, so
 * they stay separate dots in small sizes.
 */
const field = (color) =>
  pips(74, 5, color, (x, y) =>
    Math.hypot(x - 256, y - 256) > 190 ? 0 : 30 - Math.hypot(x - 330, y - 182) / 36,
  );

// Ground and pimples; keys and colors belong to the palettes in styles/design.css
const LOGOS = Object.fromEntries(
  Object.entries({
    belag: ["#a92f2a", "#ffffff"],
    ball: ["#1b1f24", "#f58534"],
    pflaume: ["#6b2c5c", "#ffb27d"],
    nacht: ["#2b3a75", "#ff8166"],
    oliv: ["#525c22", "#f1e3b4"],
  }).map(([name, [back, dots]]) => [name, svg(ground(back) + field(dots))]),
);

const variant = process.argv[2] ?? "belag";
if (!LOGOS[variant]) throw new Error(`Unknown palette: ${variant}`);

for (const [name, content] of Object.entries(LOGOS))
  writeFileSync(`public/icons/logo-${name}.svg`, content);

const png = (source, size) =>
  sharp(Buffer.from(source), { density: 300 }).resize(size, size).png().toBuffer();

// The margin of the safe zone makes the motif too small where nothing is masked,
// so the plain icons are cropped a little tighter (web.dev/articles/maskable-icon)
const tight = LOGOS[variant].replace("0 0 512 512", "36 36 440 440");
for (const size of [180, 192, 512])
  writeFileSync(`public/icons/app-${size}.png`, await png(tight, size));
for (const size of [192, 512])
  writeFileSync(`public/icons/maskable-${size}.png`, await png(LOGOS[variant], size));

// Android only uses the alpha channel of the badge
const badge = svg(field("#fff")).replace("0 0 512 512", "56 56 400 400");
writeFileSync("public/icons/badge-96.png", await png(badge, 96));

// ICO container with a single PNG image
const favicon = await png(tight, 32);
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header.writeUInt8(32, 6);
header.writeUInt8(32, 7);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(favicon.length, 14);
header.writeUInt32LE(22, 18);
writeFileSync("public/favicon.ico", Buffer.concat([header, favicon]));
