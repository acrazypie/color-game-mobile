// Builds the source images in assets/ that `npx capacitor-assets generate`
// turns into every iOS/Android icon and splash size.
// Everything is derived from web/icons/favicon.svg (64-unit viewBox: rounded
// square + 2×2 grid with one green tile), so the app icon always matches the
// website's.
// Run: npm run assets
import sharp from 'sharp';
import { readFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'assets');
await mkdir(out, { recursive: true });

const svg = await readFile(join(root, 'web/icons/favicon.svg'), 'utf8');

// The 2×2 mark without its background square: every <rect> after the first.
const rects = svg.match(/<rect\b[^>]*\/>/g);
if (!rects || rects.length < 5) throw new Error('make-assets: unexpected favicon.svg');
const markRects = rects.slice(1);
const CELL = '#5c5c66';
const ODD = '#4ade80';
if (!markRects.some((r) => r.includes(CELL)) || !markRects.some((r) => r.includes(ODD))) {
  throw new Error('make-assets: favicon.svg colours changed, update CELL/ODD');
}
function mark({ cells, accent }) {
  return markRects.join('').replaceAll(`fill="${CELL}"`, `fill="${cells}"`).replace(`fill="${ODD}"`, `fill="${accent}"`);
}

// size: output px; scale: how much of the 64-unit canvas the drawing fills
function svgDoc({ size, bg, body, scale = 1 }) {
  const bgRect = bg ? `<rect width="64" height="64" fill="${bg}"/>` : '';
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">` +
      bgRect +
      `<g transform="translate(32 32) scale(${scale}) translate(-32 -32)">${body}</g></svg>`,
  );
}
// opaque: drop the alpha channel (the App Store rejects icons with one)
const render = (doc, file, { opaque = false } = {}) => {
  const img = sharp(doc);
  return (opaque ? img.removeAlpha() : img).png().toFile(join(out, file));
};

// colours from web/css/style.css (--bg, --dim, --accent per theme)
const DARK = { bg: '#0a0a0a', cells: '#5c5c66', accent: '#4ade80' };
const LIGHT = { bg: '#fafafa', cells: '#8a8a94', accent: '#2d9d4f' };

// iOS + legacy Android icon: the favicon on a full square (iOS rounds the
// corners itself and rejects transparency), 1024px
await render(svgDoc({ size: 1024, bg: DARK.bg, body: mark(DARK) }), 'icon-only.png', { opaque: true });

// Android adaptive icon: background layer + foreground mark; it is shrunk into the
// safe zone by capacitor-assets' 16.7% inset, so it matches icon-only.png
await render(svgDoc({ size: 1024, bg: DARK.bg, body: '' }), 'icon-background.png', { opaque: true });
await render(svgDoc({ size: 1024, body: mark(DARK) }), 'icon-foreground.png');

// Splash: 2×2 mark centred on the theme background (2732px, the largest iPad).
// The mark is ~18% of the short side so it stays modest on phones.
await render(svgDoc({ size: 2732, bg: LIGHT.bg, body: mark(LIGHT), scale: 0.3 }), 'splash.png', { opaque: true });
await render(svgDoc({ size: 2732, bg: DARK.bg, body: mark(DARK), scale: 0.3 }), 'splash-dark.png', { opaque: true });

console.log('assets/: icon-only, icon-foreground, icon-background, splash, splash-dark');
