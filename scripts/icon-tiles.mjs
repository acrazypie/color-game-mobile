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

const HUE = 178, D_COL = 20, D_ROW = 9, CHROMA = 0.05;

/** Nine tiles, row by row: flat colour and a slightly lighter top for the shade. */
export const TILES = [];
for (let row = 0; row < 3; row++) {
  for (let col = 0; col < 3; col++) {
    const step = row + col;
    let L = 0.93 - 0.085 * step - 0.012 * col;
    if (row === 1 && col === 1) L -= 0.12; // the odd one out
    const C = CHROMA + 0.022 * step;
    const h = HUE + D_COL * col + D_ROW * row;
    TILES.push({ flat: oklchToHex(L, C, h), top: oklchToHex(L + 0.025, C, h) });
  }
}

/** Board layout inside a square icon of `size` px (19.5% margin, gap 11.5% of the board). */
export function geometry(size) {
  const start = size * 0.195;
  const inner = size - 2 * start;
  const gap = inner * 0.115;
  const tile = (inner - 2 * gap) / 3;
  return { start, tile, gap, radius: tile * 0.21 };
}
