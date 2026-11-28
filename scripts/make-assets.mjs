// Builds the source images in assets/ that `npx capacitor-assets generate`
// turns into every iOS/Android icon and splash size.
// The mark follows Slate's icon language: a near-black ground, quiet grey
// shapes, and one accent shape with a soft halo. Here it is a 3×3 board of
// hollow tiles with one filled "odd" tile (design option 1). The website keeps
// its own favicon (web/icons/favicon.svg), which this no longer reads.
// The Android 12+ splash icon is a hand-written vector of the same mark:
// android/app/src/main/res/drawable/splash_mark.xml.
// Run: npm run assets
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'assets');
await mkdir(out, { recursive: true });

const SIZE = 1024;
const TILE = 150; // tile size; outlines are drawn inside it
const GAP = 56;
const START = (SIZE - (3 * TILE + 2 * GAP)) / 2; // 231
const ODD = { col: 2, row: 1 }; // middle row, right column
const STROKE = 14;
const HALO = 28; // halo reaches this far around the odd tile

/** The 3×3 mark in 1024 units. cells: outline grey; accent: the odd tile. */
function mark({ cells, accent }) {
  let s = '';
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const x = START + col * (TILE + GAP);
      const y = START + row * (TILE + GAP);
      if (col === ODD.col && row === ODD.row) {
        s += `<rect x="${x - HALO}" y="${y - HALO}" width="${TILE + 2 * HALO}" height="${TILE + 2 * HALO}" rx="58" fill="${accent}" fill-opacity="0.18"/>`;
        s += `<rect x="${x}" y="${y}" width="${TILE}" height="${TILE}" rx="38" fill="${accent}"/>`;
      } else {
        const h = STROKE / 2;
        s += `<rect x="${x + h}" y="${y + h}" width="${TILE - STROKE}" height="${TILE - STROKE}" rx="32" fill="none" stroke="${cells}" stroke-width="${STROKE}"/>`;
      }
    }
  }
  return s;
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
const render = (doc, file, { opaque = false } = {}) => {
  const img = sharp(doc);
  return (opaque ? img.removeAlpha() : img).png().toFile(join(out, file));
};

// Icon: Slate's icon ground and grey, the default accent (teal, see native/ui.js).
const ICON = { bg: '#0A0A0A', cells: '#5C5C66', accent: '#6BB6A3' };
// Splash: the app's backgrounds (native/app.css), with the light theme's accent shade.
const DARK = { bg: '#1B1B1B', cells: '#5C5C66', accent: '#6BB6A3' };
const LIGHT = { bg: '#F0EEE8', cells: '#8A8A94', accent: '#2E7266' };

// iOS + legacy Android icon: the mark on a full square (iOS rounds the
// corners itself and rejects transparency), 1024px
await render(svgDoc({ size: 1024, bg: ICON.bg, body: mark(ICON) }), 'icon-only.png', { opaque: true });

// Android adaptive icon: background layer + foreground mark; it is shrunk into the
// safe zone by capacitor-assets' 16.7% inset, so it matches icon-only.png
await render(svgDoc({ size: 1024, bg: ICON.bg, body: '' }), 'icon-background.png', { opaque: true });
await render(svgDoc({ size: 1024, body: mark(ICON) }), 'icon-foreground.png');

// Splash: the mark centred on the theme background (2732px, the largest iPad),
// about a fifth of the short side so it stays modest on phones.
await render(svgDoc({ size: 2732, bg: LIGHT.bg, body: mark(LIGHT), scale: 0.36 }), 'splash.png', { opaque: true });
await render(svgDoc({ size: 2732, bg: DARK.bg, body: mark(DARK), scale: 0.36 }), 'splash-dark.png', { opaque: true });

console.log('assets/: icon-only, icon-foreground, icon-background, splash, splash-dark');
