// THE LEGENDS PASS (Dec 10 — docs/harbor/passes/legends.md) — NO QUARTER + THE REAPER's art: Grok's masters + FX plates → assets/vault/ml/*.webp.
// RAW ART OFF GIT (docs/harbor.md): the masters are READ from <NS_ART_SRC>\military-cards\ — or, while that folder is not there, from the owner's
// delivery Downloads\grok\military-cards\ — and NEVER copied into the repo; only the baked outputs are. The picks (the owner, Dec 8): noquarter-master
// + its fx-smoke / fx-mist / fx-eyes; reaper-master (waist-up — the -backup full figure is NOT used) + its fx-eyes / fx-fog / fx-smoke.
// Built like the JAYWALK cards (scripts/build-jaywalk-cards.mjs): the masters converted (1280 × 720, nothing painted); the FX plates are light on
// PURE BLACK (Grok black-pointed them — notes.txt) → light WITH ALPHA (alpha = the brightest channel, the colour divided out — drawn they add back
// exactly the plate's light, never a black box), cropped to their light (js/fx/ml-specs.js#PLATES) + halved. NO QUARTER's eye plate is RED on
// Grok's sheet; the master's eyes are molten ember — the build recolours it toward molten orange (its white-hot cores kept).
//   node scripts/build-military-cards.mjs "<browser>"      (needs scripts/serve.mjs on :5173 — any page: it only lends its canvas)
import puppeteer from '../tests/integration/kit/puppeteer.mjs';
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ART_SRC } from './art-src.mjs';
import { PLATES } from '../js/fx/ml-specs.js';

const BROWSER = process.argv[2], BASE = process.env.E2E_BASE || 'http://localhost:5173';
const DELIVERED = 'C:\\Users\\benja\\Downloads\\grok\\military-cards';
/** a master's path: NS_ART_SRC first, then the delivery folder; missing in both = the build STOPS, saying where it looked */
function master(file) {
  const a = join(ART_SRC, 'military-cards', file), b = join(DELIVERED, file);
  if (existsSync(a)) return a;
  if (existsSync(b)) return b;
  throw new Error(`RAW ART OFF GIT — the card master "${file}" is missing: looked in ${a} (NS_ART_SRC = ${ART_SRC}) and in ${b}. Only the baked outputs go into git.`);
}
const FILES = { noquarter: 'noquarter-master.png', reaper: 'reaper-master.png',
  'nq-smoke': 'noquarter-fx-smoke.png', 'nq-mist': 'noquarter-fx-mist.png', 'nq-eyes': 'noquarter-fx-eyes.png',
  'rp-smoke': 'reaper-fx-smoke.png', 'rp-fog': 'reaper-fx-fog.png', 'rp-eyes': 'reaper-fx-eyes.png' };
const sources = Object.fromEntries(Object.entries(FILES).map(([n, f]) => [n, `data:image/png;base64,${readFileSync(master(f)).toString('base64')}`]));
const OUT = new URL('../assets/vault/ml/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: BROWSER, headless: 'new' });
const p = await b.newPage();
await p.goto(`${BASE}/404.html`);
const files = await p.evaluate(async (PLATES, SRC) => {
  const load = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(n)); i.src = SRC[n]; });
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const webp = (c, q = 0.86) => c.toDataURL('image/webp', q);
  const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const of = img => { const c = canvas(img.width, img.height); c.getContext('2d').drawImage(img, 0, 0); return c; };
  /** light on black → light with alpha (+ an optional recolour of the normalised colour) */
  function lightAlpha(c, recolour = null, fade = null) {
    const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), px = d.data;
    for (let i = 0; i < px.length; i += 4) {
      const m = Math.max(px[i], px[i + 1], px[i + 2]);
      if (m < 3) { px[i] = px[i + 1] = px[i + 2] = px[i + 3] = 0; continue; }
      const s = 255 / m;
      let r = Math.min(255, px[i] * s), g = Math.min(255, px[i + 1] * s), bl = Math.min(255, px[i + 2] * s);
      if (recolour) [r, g, bl] = recolour(r, g, bl);
      const q = i / 4, f = fade ? fade((q % c.width) / c.width, Math.floor(q / c.width) / c.height) : 1;
      px[i] = r; px[i + 1] = g; px[i + 2] = bl; px[i + 3] = m * f;
    }
    x.putImageData(d, 0, 0); return c;
  }
  function crop(img, sx, sy, sw, sh, k) { const c = canvas(Math.round(sw * k), Math.round(sh * k)), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height); return c; }
  const out = {}, report = {};
  for (const n of ['noquarter', 'reaper']) { const img = await load(n); report[n] = [img.width, img.height]; out[n] = webp(of(img), 0.84); }
  // (MOLTEN: Grok's red ovals → the master's ember orange — the green raised toward orange, the blue held down; a white-hot core stays white)
  const molten = (r, g, bl) => [r, Math.min(255, g * 0.55 + 112), Math.min(255, bl * 0.7)];
  for (const [n, [bx, by, bw, bh]] of Object.entries(PLATES)) {
    const img = await load(n), c = crop(img, bx, by, bw, bh, 0.5);
    // (the smoke plates RISE in the effect: their foot — cut by Grok's frame — faded over the lowest 30 % so no edge ever shows; the left 12 % too)
    const fade = /-smoke$/.test(n) ? (u, v) => sm(1, 0.7, v) * sm(0, 0.12, u) : null;
    out[`ml-${n}`] = webp(lightAlpha(c, n === 'nq-eyes' ? molten : null, fade), 0.86);
    report[n] = [c.width, c.height];
  }
  return { out, report };
}, PLATES, sources);
for (const [n, url] of Object.entries(files.out)) {
  const buf = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(new URL(`${n}.webp`, OUT), buf);
  console.log(`${n}.webp  ${(buf.length / 1024).toFixed(1)} KB`);
}
console.log(JSON.stringify(files.report));
await b.close();
