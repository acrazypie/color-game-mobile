// The app icon's nine tile colours and layout, shared by make-assets.mjs,
// make-splash-vector.mjs and make-store-graphics.mjs.
// Colours are defined in OKLCH (as in the design mock-up) and converted to sRGB
// hex here: hue drifts 20° per column and 9° per row from teal (178°), lightness
// deepens towards the bottom-right, chroma grows with it; the centre tile is a
// step deeper (the odd one out).

export const ICON_BG = '#FFFFFF';

function oklchToHex(L, C, h) {
  // reduce chroma until the colour fits in sRGB
  for (let k = 0; k <= 20; k++) {
    const c = C * (1 - k / 20);
    const a = c * Math.cos((h * Math.PI) / 180);
    const b = c * Math.sin((h * Math.PI) / 180);
    let l = L + 0.3963377774 * a + 0.2158037573 * b;
    let m = L - 0.1055613458 * a - 0.0638541728 * b;
    let s = L - 0.0894841775 * a - 1.291485548 * b;
    l = l ** 3; m = m ** 3; s = s ** 3;
    const lin = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
    if (lin.every((v) => v >= -1e-4 && v <= 1 + 1e-4)) {
      return '#' + lin.map((v) => {
        v = Math.max(0, Math.min(1, v));
        const g = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
        return Math.round(g * 255).toString(16).padStart(2, '0');
      }).join('').toUpperCase();
    }
  }
  throw new Error('icon-tiles: colour out of range');
}

const HUE = 178, D_COL = 20, D_ROW = 9, CHROMA = 0.05, D_CHROMA = 0.022;

/**
 * Nine tiles, row by row: flat colour and a slightly lighter top for the shade.
 * `hue`/`chroma`/`dChroma` move the whole board to another colour; the defaults
 * are the app icon's teal.
 */
export function tilesFor({ hue = HUE, chroma = CHROMA, dChroma = D_CHROMA } = {}) {
  const tiles = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const step = row + col;
      let L = 0.93 - 0.085 * step - 0.012 * col;
      if (row === 1 && col === 1) L -= 0.12; // the odd one out
      const C = chroma + dChroma * step;
      const h = hue + D_COL * col + D_ROW * row;
      tiles.push({ flat: oklchToHex(L, C, h), top: oklchToHex(L + 0.025, C, h) });
    }
  }
  return tiles;
}

export const TILES = tilesFor();

/** sRGB hex → OKLCH hue in degrees (for placing an accent colour on the icon's hue wheel). */
export function hueOf(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360;
}

/**
 * The app icon in each of the ten accents (native/ui.js ACCENTS, dark-theme
 * shade). Teal is the default icon (the PNGs from `npm run assets`); the other
 * nine are the launcher icons Settings › App icon switches between.
 * The board starts 25° before the accent's hue so the accent sits in its middle,
 * as teal (178°) sits in the middle of the default icon. Chalk is a neutral grey.
 */
export const ACCENT_ICONS = [
  ['teal', '#6bb6a3'], ['lime', '#d4ee5e'], ['violet', '#bb86fc'], ['apricot', '#e49c69'], ['amber', '#e0b84c'],
  ['sage', '#8bc48a'], ['pink', '#e58fb4'], ['coral', '#f0785a'], ['periwinkle', '#8fa8ff'], ['chalk', '#f0eee8'],
].map(([name, hex]) => ({
  name,
  tiles: name === 'teal' ? TILES
    : name === 'chalk' ? tilesFor({ hue: hueOf(hex), chroma: 0.004, dChroma: 0.004 })
    : tilesFor({ hue: hueOf(hex) - 25 }),
}));

/** Board layout inside a square icon of `size` px (19.5% margin, gap 11.5% of the board). */
export function geometry(size) {
  const start = size * 0.195;
  const inner = size - 2 * start;
  const gap = inner * 0.115;
  const tile = (inner - 2 * gap) / 3;
  return { start, tile, gap, radius: tile * 0.21 };
}
