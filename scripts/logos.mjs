/**
 * Draws the logo variants and renders the app icons.
 *   node scripts/logos.mjs [variant]   (default: tisch)
 * Everything important stays inside the maskable safe zone (circle, r = 40 %).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${body}</svg>\n`;
const ground = (color) => `<rect width="512" height="512" fill="${color}"/>`;

const BLADE =
  "M-32 112C-62 98-122 62-122-14A122 124 0 1 1 122-14C122 62 62 98 32 112Z";
const racket = (transform, rubber, wood) =>
  `<g transform="${transform}"><rect x="-27" y="84" width="54" height="138" rx="14" fill="${wood}"/><path d="${BLADE}" fill="${rubber}"/></g>`;

const pips = () => {
  let out = "";
  for (let y = -4; y <= 4; y++)
    for (let x = -4; x <= 4; x++) {
      if (Math.hypot(x, y) > 4.3) continue;
      const isBall = x === 2 && y === -2;
      out += `<circle cx="${256 + x * 42}" cy="${256 + y * 42}" r="${isBall ? 30 : 13}" fill="${isBall ? "#fff" : "#e0397c"}"/>`;
    }
  return out;
};

const plate = (x) =>
  `<rect x="${x}" y="142" width="140" height="228" rx="16" fill="#171a24"/><path d="M${x} 256v-98a16 16 0 0 1 16-16h108a16 16 0 0 1 16 16v98z" fill="#343846"/><path d="M${x + 26} 182h88v34h-26v114h-36V216h-26z" fill="#fff"/><path d="M${x} 256h140" stroke="#000" stroke-width="7"/>`;

const LOGOS = {
  // Table from above, cropped: the net crosses the centre line, the ball lies next to it
  tisch: svg(
    `${ground("#1c5f6c")}<rect y="142" width="512" height="60" fill="#fff"/><rect x="241" y="202" width="30" height="310" fill="#fff"/><circle cx="356" cy="312" r="62" fill="#ff8b2b"/>`,
  ),
  // The table in perspective, ball above the net
  platte: svg(
    `${ground("#0f3d47")}<path d="M176 218h160l92 174H84z" fill="#2a8291" stroke="#fff" stroke-width="12" stroke-linejoin="round"/><path d="M256 218v174" stroke="#fff" stroke-width="7"/><path d="M118 252h276v42H118z" fill="#0f3d47" fill-opacity=".72"/><path d="M118 294v-42h276v42" fill="none" stroke="#fff" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><circle cx="318" cy="150" r="46" fill="#ff8b2b"/>`,
  ),
  // Backhand and forehand of the racket
  belag: svg(
    `${ground("#c2185f")}${racket("translate(300 226) rotate(38) scale(.98)", "#1b1519", "#e6bd8f")}${racket("translate(212 226) rotate(-38) scale(.98)", "#ffffff", "#e6bd8f")}`,
  ),
  // Blade made of pimples, one of them is the ball
  noppen: svg(`${ground("#1b1519")}${pips()}`),
  // Flip counter showing TT
  zaehlgeraet: svg(
    `${ground("#1d3fbf")}<g transform="translate(256 256) scale(1.14) translate(-256 -256)">${plate(108)}${plate(264)}<path d="M178 122v38M334 122v38" stroke="#ffd21f" stroke-width="16" stroke-linecap="round"/></g>`,
  ),
  // Ball in flight
  topspin: svg(
    `${ground("#ff7d1f")}<path d="M92 372C128 232 196 158 300 158" fill="none" stroke="#2b1200" stroke-width="30" stroke-linecap="round"/><path d="M172 392C190 306 228 254 290 236" fill="none" stroke="#2b1200" stroke-width="30" stroke-linecap="round"/><circle cx="332" cy="220" r="92" fill="#fff"/>`,
  ),
};

const variant = process.argv[2] ?? "tisch";
if (!LOGOS[variant]) throw new Error(`Unknown logo: ${variant}`);

mkdirSync("assets/logos", { recursive: true });
for (const [name, content] of Object.entries(LOGOS))
  writeFileSync(`assets/logos/${name}.svg`, content);
for (const name of ["tisch", "belag", "zaehlgeraet"])
  writeFileSync(`public/icons/logo-${name}.svg`, LOGOS[name]);

const png = (source, size) =>
  sharp(Buffer.from(source), { density: 300 }).resize(size, size).png().toBuffer();

for (const size of [180, 192, 512])
  writeFileSync(`public/icons/app-${size}.png`, await png(LOGOS[variant], size));

// Android only uses the alpha channel of the badge, so it is white on transparent
const badge = svg(
  `<rect x="40" y="90" width="432" height="76" rx="8" fill="#fff"/><rect x="228" y="166" width="44" height="300" rx="8" fill="#fff"/><circle cx="380" cy="300" r="74" fill="#fff"/>`,
);
writeFileSync("public/icons/badge-96.png", await png(badge, 96));

// ICO container with a single PNG image
const favicon = await png(LOGOS[variant], 32);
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
