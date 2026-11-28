// Builds the source images in assets/ that `npx capacitor-assets generate`
// turns into every iOS/Android icon and splash size, plus store/icon-512.png.
// The icon: a white tile with a 3×3 board whose nine tiles are all slightly
// different colours, teal in the top-left drifting to ocean blue in the
// bottom-right (OKLCH hue per column and row, lightness deepening towards the
// bottom-right). The centre tile is a step deeper than its place: the odd one
// out. Design: "New icon · colour variants", variant B.
// The Android 12+ splash icon is a vector of the same board with flat colours:
// scripts/make-splash-vector.mjs writes android/app/src/main/res/drawable*/splash_mark.xml.
// Run: npm run assets
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TILES, geometry, ICON_BG } from './icon-tiles.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'assets');
await mkdir(out, { recursive: true });

const SIZE = 1024;
const { start, tile, gap, radius } = geometry(SIZE);

/** The 3×3 board in 1024 units, each tile with a soft top-to-bottom shade and shadow. */
function board({ shadow = true } = {}) {
  let defs = '<defs><filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>';
  let shapes = '';
  TILES.forEach((t, i) => {
    const x = start + (i % 3) * (tile + gap);
    const y = start + Math.floor(i / 3) * (tile + gap);
    defs += `<linearGradient id="g${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.top}"/><stop offset="1" stop-color="${t.flat}"/></linearGradient>`;
    if (shadow) shapes += `<rect x="${x}" y="${y + 10}" width="${tile}" height="${tile}" rx="${radius}" fill="#14203c" fill-opacity="0.14" filter="url(#soft)"/>`;
    shapes += `<rect x="${x}" y="${y}" width="${tile}" height="${tile}" rx="${radius}" fill="url(#g${i})"/>`;
  });
  return defs + '</defs>' + shapes;
}

// size: output px; scale: how much of the 1024-unit canvas the drawing fills
function svgDoc({ size, bg, body, scale = 1 }) {
  const bgRect = bg ? `<rect width="${SIZE}" height="${SIZE}" fill="${bg}"/>` : '';
  const c = SIZE / 2;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${SIZE} ${SIZE}">` +
      bgRect +
      `<g transform="translate(${c} ${c}) scale(${scale}) translate(${-c} ${-c})">${body}</g></svg>`,
  );
}
// opaque: drop the alpha channel (the App Store rejects icons with one)
const render = (doc, file, { opaque = false, dir = out } = {}) => {
  const img = sharp(doc);
  return (opaque ? img.removeAlpha() : img).png().toFile(join(dir, file));
};

// iOS + legacy Android icon: the board on a full white square (iOS rounds the
// corners itself and rejects transparency), 1024px
await render(svgDoc({ size: 1024, bg: ICON_BG, body: board() }), 'icon-only.png', { opaque: true });

// Android adaptive icon: white background layer + the board; it is shrunk into
// the safe zone by capacitor-assets' 16.7% inset, so it matches icon-only.png
await render(svgDoc({ size: 1024, bg: ICON_BG, body: '' }), 'icon-background.png', { opaque: true });
await render(svgDoc({ size: 1024, body: board() }), 'icon-foreground.png');

// Splash: the white icon tile, centred on the app background (native/app.css)
// at about a fifth of the short side, 2732px (the largest iPad).
const card = (bg) =>
  `<rect x="0" y="0" width="${SIZE}" height="${SIZE}" rx="230" fill="${ICON_BG}"/>` + board() +
  (bg === '#F0EEE8' ? `<rect x="0.5" y="0.5" width="${SIZE - 1}" height="${SIZE - 1}" rx="230" fill="none" stroke="#000" stroke-opacity="0.06" stroke-width="2"/>` : '');
await render(svgDoc({ size: 2732, bg: '#F0EEE8', body: card('#F0EEE8'), scale: 0.26 }), 'splash.png', { opaque: true });
await render(svgDoc({ size: 2732, bg: '#1B1B1B', body: card('#1B1B1B'), scale: 0.26 }), 'splash-dark.png', { opaque: true });

// Play Store icon: 512px, full square (Play applies its own mask)
await render(svgDoc({ size: 512, bg: ICON_BG, body: board() }), 'icon-512.png', { opaque: true, dir: join(root, 'store') });

console.log('assets/: icon-only, icon-foreground, icon-background, splash, splash-dark; store/icon-512.png');
