/**
 * Draws the logo, the app icons and the pimples of the match date bars.
 *   node scripts/logos.mjs
 * Run it again after changing the motif or its size.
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

/** Round field of pimples, clearly bigger where the ball hits. */
const field = pips(56, 7, "#f6b48a", (x, y) =>
  Math.hypot(x - 256, y - 256) > 190
    ? 0
    : Math.max(8, 27 - Math.hypot(x - 312, y - 200) / 13),
);

/** Fewer and larger pimples, so they stay separate dots below 50 px. */
const coarseField = (color) =>
  pips(74, 5, color, (x, y) =>
    Math.hypot(x - 256, y - 256) > 190
      ? 0
      : Math.max(16, 35 - Math.hypot(x - 330, y - 182) / 15),
  );

// Night blue and apricot, see styles/design.css
const icon = (pimples, scale) =>
  svg(
    `${ground("#2b3a75")}<g transform="translate(256 256) scale(${scale}) translate(-256 -256)">${pimples}</g>`,
  );

// Launchers may only show the inner two thirds of a maskable icon (72 of 108 dp), so
// its motif has to be smaller than in the icons that are shown completely
const logo = icon(field, 1.05);
const maskable = icon(field, 0.76);
const small = icon(coarseField("#f6b48a"), 1.1);

const png = (source, size) =>
  sharp(Buffer.from(source), { density: 300 }).resize(size, size).png().toBuffer();

writeFileSync("public/icons/logo.svg", logo);
for (const size of [180, 192, 512])
  writeFileSync(`public/icons/app-${size}.png`, await png(logo, size));
for (const size of [192, 512])
  writeFileSync(`public/icons/maskable-${size}.png`, await png(maskable, size));

// Pimples of the match date bars: they shrink to the left until they are gone. Used as a
// mask, so only the shape counts
const row = Array.from(
  { length: 26 },
  (_, i) => `<circle cx="${i * 12 + 6}" cy="6" r="${((i / 25) * 3.2).toFixed(2)}"/>`,
).join("");
writeFileSync(
  "public/icons/pimple-row.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" width="312" height="12" viewBox="0 0 312 12">${row}</svg>\n`,
);

// Android only uses the alpha channel of the badge
const badge = svg(coarseField("#fff")).replace("0 0 512 512", "56 56 400 400");
writeFileSync("public/icons/badge-96.png", await png(badge, 96));

// ICO container with a single PNG image
const favicon = await png(small, 32);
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
