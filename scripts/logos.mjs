/**
 * Draws the logo variants and renders the app icons.
 *   node scripts/logos.mjs [variant]   (default: treffer)
 * Everything important stays inside the maskable safe zone (circle, r = 40 %).
 */
import { mkdirSync, writeFileSync } from "node:fs";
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

const hit = (color) =>
  pips(74, 5, color, (x, y) =>
    Math.hypot(x - 256, y - 256) > 190
      ? 0
      : Math.max(15, 35 - Math.hypot(x - 330, y - 182) / 14),
  );

const LOGOS = {
  // Corner of the table with its white line; the ball clips the edge ("Kantenball")
  ecke: svg(
    `${ground("#e2ac2e")}<path d="M104 222H512V512H104z" fill="#1c5f6c"/><path d="M144 512V262H512" fill="none" stroke="#fff" stroke-width="34"/><circle cx="316" cy="196" r="96" fill="#1c5f6c"/><circle cx="316" cy="196" r="76" fill="#fff"/>`,
  ),
  // Lineup as a ranking, first place is the ball
  rangliste: svg(
    `${ground("#1c5f6c")}<rect x="196" y="140" width="216" height="52" rx="26" fill="#fff"/><rect x="196" y="230" width="168" height="52" rx="26" fill="#fff" fill-opacity=".8"/><rect x="196" y="320" width="120" height="52" rx="26" fill="#fff" fill-opacity=".6"/><circle cx="132" cy="166" r="40" fill="#e2ac2e"/><circle cx="132" cy="256" r="16" fill="#fff" fill-opacity=".8"/><circle cx="132" cy="346" r="16" fill="#fff" fill-opacity=".6"/>`,
  ),
  // Table from above, cropped: the net crosses the centre line, the ball lies next to it
  tisch: svg(
    `${ground("#1c5f6c")}<rect y="142" width="512" height="60" fill="#fff"/><rect x="241" y="202" width="30" height="310" fill="#fff"/><circle cx="356" cy="312" r="62" fill="#ff8b2b"/>`,
  ),
  // The table in perspective, ball above the net
  platte: svg(
    `${ground("#0f3d47")}<path d="M176 218h160l92 174H84z" fill="#2a8291" stroke="#fff" stroke-width="12" stroke-linejoin="round"/><path d="M256 218v174" stroke="#fff" stroke-width="7"/><path d="M118 252h276v42H118z" fill="#0f3d47" fill-opacity=".72"/><path d="M118 294v-42h276v42" fill="none" stroke="#fff" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><circle cx="318" cy="150" r="46" fill="#ff8b2b"/>`,
  ),
  // Round blade of pimples, bigger where the ball hits. Few and large, so they
  // stay separate dots in small sizes
  treffer: svg(`${ground("#0f3a43")}${hit("#e2ac2e")}`),
  // Racket with a pimpled rubber, same picture as the page header
  noppen: svg(
    `${ground("#0f3a43")}<g transform="rotate(40 256 256) translate(0 -52)"><rect x="224" y="350" width="64" height="150" rx="18" fill="#f6e7c4"/><path d="M226 392C186 376 114 330 114 236A142 142 0 0 1 398 236C398 330 326 376 286 392Z" fill="#e2ac2e"/>${pips(50, 7, "#0f3a43", (x, y) =>
      Math.hypot(x - 256, y - 236) < 112 ? 13 : 0,
    )}</g>`,
  ),
  // Ball in flight
  topspin: svg(
    `${ground("#ff7d1f")}<path d="M92 372C128 232 196 158 300 158" fill="none" stroke="#2b1200" stroke-width="30" stroke-linecap="round"/><path d="M172 392C190 306 228 254 290 236" fill="none" stroke="#2b1200" stroke-width="30" stroke-linecap="round"/><circle cx="332" cy="220" r="92" fill="#fff"/>`,
  ),
};

const variant = process.argv[2] ?? "treffer";
if (!LOGOS[variant]) throw new Error(`Unknown logo: ${variant}`);

mkdirSync("assets/logos", { recursive: true });
for (const [name, content] of Object.entries(LOGOS))
  writeFileSync(`assets/logos/${name}.svg`, content);
for (const [design, name] of [
  ["noppen", variant],
  ["tisch", "tisch"],
])
  writeFileSync(`public/icons/logo-${design}.svg`, LOGOS[name]);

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
const badge = svg(hit("#fff")).replace("0 0 512 512", "56 56 400 400");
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
