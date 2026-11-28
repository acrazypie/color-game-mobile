// Renders the Google Play screenshots (store/{phone,tablet7,tablet10}/ and the
// same under store/it/): the real Android app, in a PREVIEW build with the fake
// Capacitor, played to each state in headless Chromium and framed under a
// caption in the app's look. Boards are drawn from a fixed seed, so a rerun
// gives the same pictures.
// Needs Node 22+ (global WebSocket) and a headless Chromium: CHROME=/path, else
// Playwright's chrome-headless-shell in ~/.cache (as make-store-graphics.mjs).
// Rebuilds www/ for the preview and puts the normal build back afterwards.
// Run: node scripts/make-store-screenshots.mjs
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readdirSync } from 'node:fs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const www = join(root, 'www');

// --- captions (two lines; the second is in the accent) ---
const SHOTS = {
  en: [
    ['01-home', 'Free · No ads · Offline', 'Find the', 'different color.'],
    ['02-play', '60 seconds on the clock', 'Tap the odd', 'tile out.'],
    ['03-play-8x8', 'Grids grow to 8 × 8', 'Harder with', 'every level.'],
    ['04-game-over', 'Game over details', 'See the one', 'you missed.'],
    ['05-settings', 'Colorblind mode', 'Made for', 'every eye.'],
  ],
  it: [
    ['01-home', 'Gratis · Senza pubblicità · Offline', 'Trova il', 'colore diverso.'],
    ['02-play', '60 secondi sul timer', 'Tocca la casella', 'diversa.'],
    ['03-play-8x8', 'Griglie fino a 8 × 8', 'Più difficile', 'a ogni livello.'],
    ['04-game-over', 'Dettagli di fine partita', 'Guarda quella', 'che ti è sfuggita.'],
    ['05-settings', 'Modalità daltonici', 'Pensato per', 'ogni vista.'],
  ],
};
const OUT = { en: 'store', it: 'store/it' };

// --- sizes: output px = css × scale; the app runs at `app` css px, shown at `fit` ---
const SIZES = {
  phone: { css: [540, 960], scale: 2, app: [390, 844], fit: 0.84 },
  tablet7: { css: [576, 1024], scale: 2, app: [520, 832], fit: 0.9 },
  tablet10: { css: [540, 960], scale: 3, app: [600, 960], fit: 0.73 },
};

const ACCENT = '#6bb6a3';
// the version Settings › Updates shows as up to date
const VERSION = /versionName "([^"]+)"/.exec(await readFile(join(root, 'android/app/build.gradle'), 'utf8'))[1];
const SANS = "'Adwaita Sans', 'Inter', 'Roboto', 'Noto Sans', system-ui, sans-serif";

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const base = join(homedir(), '.cache/ms-playwright');
  if (existsSync(base)) {
    for (const d of readdirSync(base).filter((n) => n.startsWith('chromium_headless_shell-')).sort().reverse()) {
      const p = join(base, d, 'chrome-headless-shell-linux64/chrome-headless-shell');
      if (existsSync(p)) return p;
    }
  }
  throw new Error('make-store-screenshots: no headless Chromium found; set CHROME=/path/to/chrome');
}

// The page that frames the app: caption on top, the app in an iframe below.
// Its script sets the app's saved values, loads it, plays to the shot and sets
// window.__ready when the picture is ready.
function composePage({ lang, shot, tag, line1, line2, size }) {
  const s = SIZES[size];
  const [W, H] = s.css;
  const [aw, ah] = s.app;
  const fw = Math.round(aw * s.fit), fh = Math.round(ah * s.fit);
  const top = 222;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Syne; src: url("/fonts/syne-latin-700-normal.woff2") format("woff2"); font-weight: 700; }
* { box-sizing: border-box; margin: 0; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
body { background: #1b1b1b; color: #efefef; font-family: ${SANS}; position: relative; }
.glow { position: absolute; inset: 0; background: radial-gradient(${W * 0.9}px ${H * 0.55}px at 50% 70%, rgba(107, 182, 163, 0.13), transparent 70%); }
.cap { position: absolute; left: 40px; right: 40px; top: 48px; }
.tag { font-size: 15px; font-weight: 600; color: ${ACCENT}; }
h1 { margin-top: 12px; font-family: Syne; font-weight: 700; font-size: ${line1.length + line2.length > 30 ? 40 : 46}px; line-height: 1.02; letter-spacing: -0.035em; }
h1 span { display: block; }
h1 .accent { color: ${ACCENT}; }
.frame { position: absolute; left: ${(W - fw) / 2 - 8}px; top: ${top}px; width: ${fw + 16}px; height: ${fh + 16}px; padding: 8px; border-radius: 40px; background: #0e0e0e; border: 1px solid rgba(255, 255, 255, 0.12); box-shadow: 0 30px 70px rgba(0, 0, 0, 0.55); }
.screen { width: ${fw}px; height: ${fh}px; border-radius: 32px; overflow: hidden; position: relative; }
iframe { border: 0; width: ${aw}px; height: ${ah}px; transform: scale(${s.fit}); transform-origin: 0 0; }
</style></head><body>
<div class="glow"></div>
<div class="cap"><p class="tag">${tag}</p><h1><span>${line1}</span><span class="accent">${line2}</span></h1></div>
<div class="frame"><div class="screen"><iframe id="app"></iframe></div></div>
<script>
const LANG = ${JSON.stringify(lang)}, SHOT = ${JSON.stringify(shot)};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// saved values, as Preferences (preview-prefs:) and its localStorage mirror
localStorage.clear();
const set = (k, v) => { localStorage.setItem('preview-prefs:' + k, v); localStorage.setItem(k, v); };
set('__colorgame_migrated', '1');
set('theme', 'dark');
set('lang', LANG);
set('best', '37');
set('native:stats', JSON.stringify({ played: 48, total: 1104 }));
set('native:kofiNever', '1');
set('native:updateCheck', String(Date.now())); // no update dot
set('native:colorblind', SHOT === '05-settings' ? '1' : '0');
// a fixed seed, so every run draws the same boards
function seeded(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
window.__ready = new Promise((done) => {
  const frame = document.getElementById('app');
  frame.addEventListener('load', async () => {
    const w = frame.contentWindow, d = frame.contentDocument;
    // Settings › Updates: this version, up to date, without asking GitHub
    w.Capacitor.Plugins.App.getInfo = () => Promise.resolve({ version: ${JSON.stringify(VERSION)}, build: '1' });
    const realFetch = w.fetch.bind(w);
    w.fetch = (url, o) => String(url).includes('api.github.com')
      ? Promise.resolve({ ok: true, json: () => Promise.resolve({ tag_name: 'v' + ${JSON.stringify(VERSION)}, assets: [] }) })
      : realFetch(url, o);
    await w.ColorStorage.ready;
    await d.fonts.ready;
    while (d.documentElement.lang !== LANG) await sleep(50);
    await sleep(300);
    w.Math.random = seeded({ '02-play': 14, '03-play-8x8': 5, '04-game-over': 5 }[SHOT] || 1);
    const tapRight = () => d.querySelector('#grid-container [data-correct="true"]').click();
    if (SHOT === '02-play') { w.ColorGame.start(); for (let i = 0; i < 3; i++) tapRight(); }
    if (SHOT === '03-play-8x8' || SHOT === '04-game-over') { w.ColorGame.start(); for (let i = 0; i < 7; i++) tapRight(); }
    if (SHOT === '04-game-over') {
      const tiles = Array.from(d.querySelectorAll('#grid-container .grid-item'));
      tiles.find((t, i) => i === 0 && t.dataset.correct !== 'true' || i === 1).click();
    }
    if (SHOT === '05-settings') { d.querySelector('.app-gear').click(); }
    await sleep(1200); // screen and sheet animations
    done(true);
  });
  frame.src = '/index.html';
});
</script></body></html>`;
}

// --- a static server for www/ plus the compose pages ---
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml' };
const pages = new Map();
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (pages.has(path)) { res.writeHead(200, { 'content-type': 'text/html' }); res.end(pages.get(path)); return; }
  const file = normalize(join(www, path === '/' ? 'index.html' : path));
  if (!file.startsWith(www)) { res.writeHead(403); res.end(); return; }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});

// --- a minimal DevTools protocol client ---
async function devtools(chrome) {
  const proc = spawn(chrome, ['--headless', '--no-sandbox', '--hide-scrollbars', '--remote-debugging-port=0', '--disable-gpu', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((resolve, reject) => {
    let buf = '';
    proc.stderr.on('data', (d) => { buf += d; const m = /DevTools listening on (ws:\/\/\S+)/.exec(buf); if (m) resolve(m[1]); });
    proc.on('exit', () => reject(new Error('chrome exited: ' + buf)));
  });
  const port = new URL(wsUrl).port;
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = targets.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const waiting = new Map();
  ws.addEventListener('message', (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && waiting.has(msg.id)) {
      const { resolve, reject } = waiting.get(msg.id);
      waiting.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const n = ++id;
    waiting.set(n, { resolve, reject });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  return { send, close: () => { ws.close(); proc.kill(); } };
}

// --- run ---
execFileSync(process.execPath, [join(root, 'scripts/build-web.mjs')], { env: { ...process.env, PREVIEW: 'android' }, stdio: 'ignore' });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const cdp = await devtools(findChrome());
try {
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  for (const [lang, shots] of Object.entries(SHOTS)) {
    for (const [size, s] of Object.entries(SIZES)) {
      await mkdir(join(root, OUT[lang], size), { recursive: true });
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: s.css[0], height: s.css[1], deviceScaleFactor: s.scale, mobile: false });
      for (const [shot, tag, line1, line2] of shots) {
        const path = `/__compose-${lang}-${size}-${shot}.html`;
        pages.set(path, composePage({ lang, shot, tag, line1, line2, size }));
        await cdp.send('Page.navigate', { url: base + path });
        await new Promise((r) => setTimeout(r, 300));
        const r = await cdp.send('Runtime.evaluate', { expression: 'window.__ready', awaitPromise: true, timeout: 20000 });
        if (r.exceptionDetails) throw new Error(`${lang}/${size}/${shot}: ${r.exceptionDetails.text}`);
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
        await writeFile(join(root, OUT[lang], size, `${shot}.png`), Buffer.from(data, 'base64'));
        console.log(`${OUT[lang]}/${size}/${shot}.png`);
      }
    }
  }
} finally {
  cdp.close();
  server.close();
  execFileSync(process.execPath, [join(root, 'scripts/build-web.mjs')], { stdio: 'ignore' });
}
