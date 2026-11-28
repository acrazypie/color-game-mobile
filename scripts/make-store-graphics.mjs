// Renders the Google Play feature graphics (1024×500) in store/ and store/it/:
// the app icon, the name and a phone showing a game, in the app's look
// (native/app.css: Slate's dark ground, teal accent, Syne for the name).
// Draws an HTML page and screenshots it with a headless Chromium:
// CHROME=/path/to/chrome, else Playwright's chrome-headless-shell in ~/.cache.
// Run: node scripts/make-store-graphics.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { TILES, geometry } from './icon-tiles.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const base = join(homedir(), '.cache/ms-playwright');
  if (existsSync(base)) {
    for (const d of readdirSync(base).filter((n) => n.startsWith('chromium_headless_shell-')).sort().reverse()) {
      const p = join(base, d, 'chrome-headless-shell-linux64/chrome-headless-shell');
      if (existsSync(p)) return p;
    }
  }
  throw new Error('make-store-graphics: no headless Chromium found; set CHROME=/path/to/chrome');
}

const LOCALES = {
  en: { dir: 'store', tagline: 'Find the different color', level: 'Level 8', score: 'Score', time: 'Time', hint: '+1s for every right tap' },
  it: { dir: 'store/it', tagline: 'Trova il colore diverso', level: 'Livello 8', score: 'Punteggio', time: 'Tempo', hint: '+1s per ogni tocco giusto' },
};

const font = (f) => pathToFileURL(join(root, 'web/fonts', f)).href;
const ACCENT = '#6bb6a3';
const SANS = "'Adwaita Sans', 'Inter', 'Roboto', 'Noto Sans', system-ui, sans-serif";

function iconHtml(size) {
  const tiles = TILES.map((t) => `<i style="background:linear-gradient(180deg, ${t.top}, ${t.flat})"></i>`).join('');
  // px, not %: percentage padding would resolve against the parent's width
  const { start, gap } = geometry(size);
  return `<div class="icon" style="width:${size}px;height:${size}px;border-radius:${size * 0.2237}px;padding:${start}px;gap:${gap}px">${tiles}</div>`;
}

function page(s) {
  // 8×8 board at level 8: pale lilac with one slightly lighter tile
  const cells = Array.from({ length: 64 }, (_, i) =>
    `<i style="background:${i === 26 ? 'rgb(221, 205, 250)' : 'rgb(203, 186, 238)'}"></i>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Syne; src: url("${font('syne-latin-700-normal.woff2')}") format("woff2"); font-weight: 700; }
* { box-sizing: border-box; margin: 0; }
html, body { width: 1024px; height: 500px; overflow: hidden; }
body { background: #1b1b1b; color: #efefef; font-family: ${SANS}; position: relative; }
.glow { position: absolute; inset: 0; background: radial-gradient(520px 420px at 800px 330px, rgba(107, 182, 163, 0.16), transparent 70%); }
.left { position: absolute; left: 64px; top: 0; bottom: 0; display: flex; align-items: center; gap: 40px; }
.icon { flex: none; background: #fff; display: grid; grid-template-columns: repeat(3, 1fr); box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45); }
.icon i { aspect-ratio: 1; border-radius: 21%; box-shadow: 0 2px 5px rgba(20, 32, 60, 0.12); }
h1 { font-family: Syne; font-weight: 700; font-size: 84px; line-height: 0.95; letter-spacing: -0.035em; }
h1 span { display: block; }
h1 .accent { color: ${ACCENT}; }
.tag { margin-top: 22px; font-size: 22px; color: #a3a3ad; }
.phone { position: absolute; left: 652px; top: 64px; width: 302px; height: 520px; border-radius: 44px; background: #1b1b1b; border: 1px solid rgba(255, 255, 255, 0.14); box-shadow: 0 30px 60px rgba(0, 0, 0, 0.5); padding: 26px 18px 0; overflow: hidden; }
.bar { display: flex; align-items: center; justify-content: space-between; }
.glass { width: 34px; height: 34px; border-radius: 50%; background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.16); display: grid; place-items: center; }
.glass svg { width: 15px; height: 15px; }
.level { font-family: Syne; font-size: 17px; }
.hud { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 20px; }
.hud small { display: block; font-size: 12px; color: #a3a3ad; }
.hud b { font-family: Syne; font-size: 36px; line-height: 1; font-variant-numeric: tabular-nums; }
.hud .end { text-align: right; }
.progress { height: 5px; border-radius: 3px; background: rgba(255, 255, 255, 0.08); margin-top: 10px; }
.progress i { display: block; width: 98%; height: 100%; border-radius: 3px; background: ${ACCENT}; }
.board { margin-top: 16px; padding: 8px; border-radius: 12px; background: #232323; display: grid; grid-template-columns: repeat(8, 1fr); gap: 5px; }
.board i { aspect-ratio: 1; border-radius: 16%; }
.hint { margin-top: 14px; text-align: center; font-size: 11px; color: #8d8d96; }
</style></head><body>
<div class="glow"></div>
<div class="left">
  ${iconHtml(150)}
  <div><h1><span>Color</span><span class="accent">Game</span></h1><p class="tag">${s.tagline}</p></div>
</div>
<div class="phone">
  <div class="bar">
    <span class="glass"><svg viewBox="0 0 24 24" fill="none" stroke="#efefef" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></span>
    <span class="level">${s.level}</span>
    <span class="glass"><svg viewBox="0 0 24 24" fill="none" stroke="#efefef" stroke-width="2.4" stroke-linecap="round"><path d="M9 5v14M15 5v14"/></svg></span>
  </div>
  <div class="hud"><div><small>${s.score}</small><b>7</b></div><div class="end"><small>${s.time}</small><b>59</b></div></div>
  <div class="progress"><i></i></div>
  <div class="board">${cells}</div>
  <p class="hint">${s.hint}</p>
</div>
</body></html>`;
}

const chrome = findChrome();
const tmp = await mkdtemp(join(tmpdir(), 'colorgame-store-'));
try {
  for (const [lang, s] of Object.entries(LOCALES)) {
    const html = join(tmp, `feature-${lang}.html`);
    await writeFile(html, page(s));
    const out = join(root, s.dir, 'feature-graphic.png');
    execFileSync(chrome, [
      '--headless', '--no-sandbox', '--hide-scrollbars', '--force-device-scale-factor=1',
      '--window-size=1024,500', '--allow-file-access-from-files', '--virtual-time-budget=2000',
      `--screenshot=${out}`, pathToFileURL(html).href,
    ], { stdio: 'pipe' });
    console.log(`${s.dir}/feature-graphic.png`);
  }
} finally {
  await rm(tmp, { recursive: true, force: true });
}
