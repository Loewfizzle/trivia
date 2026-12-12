// LOAD FIX 3 — NO BLACK TILES: bakes every card DRAWN IN CODE (js/vault/stills.js#STILLS) — its effect's own FIRST LIVE FRAME (THE CARD + TAP
// FIX: renderer.js#startAt, not the reduced-motion frame — the swap still → live changes nothing; the effect's 2D path, its tint) as the strip (360 × 64) and the full card (370 × 233 — the card's real width on a 402-pt phone) — into assets/vault/still/<card>-s.webp / -f.webp,
// then writes the GENERATED block at the end of css/vault.css that makes each one the card's material wherever its effect is NOT painting it
// (`:not(.fx-on)` — fx/renderer.js marks a painted slot). Generalises PD-5B's scripts/build-pd-cards.mjs (PRISM DROP's full cards keep theirs).
// Re-run after an edit to a listed card's effect (or a new row in STILLS):
//   node scripts/build-card-stills.mjs "<browser>"      (needs scripts/serve.mjs on :5173)   · --check = exit 1 when css/vault.css's block is stale   · --missing = write only the stills not on disk yet
// THE GARDEN PARTY PASS — kind `w` (THE LAST FOUR SLIM CARDS: inferno, noir, marquee-gold; NEON CAMO already matched — kept `s`): the strip's still baked TRANSPARENT with the
// LISTS' own options (stills.js#STILL_OPTS — calm 1, seed 1: a list strip's calm drew INFERNO's flames shorter than the calm-0 bake) at EVERY width
// step (stills.js#stillWidths — the effects lay out by the width: MARQUEE GOLD's bulb count steps every 10 pt), laid over the card's OWN material
// by `.vl-mat::before`, the width picked by a container query on the material + stretched to the strip (measured: the best fit).
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { STILLS, stillWidths, STILL_OPTS } from '../js/vault/stills.js';
import { HERO } from '../js/vault/hero.js';
import { GIFT_SPECS } from '../js/fx/gift-specs.js';
import { OC_SPECS } from '../js/fx/oc-specs.js';
import { JW_SPECS } from '../js/fx/jw-specs.js';
import { ML_SPECS } from '../js/fx/ml-specs.js';
import { GP_SPECS } from '../js/fx/gp-specs.js';
import { BTC } from '../js/fx/btc-specs.js';
// THE TWO GIFTS PASS — the inbox's SQUISHED SLIM CARD (the owner: DIMETIME's BUZZED on SIDEWAYS' end board — squished, then it snaps): a strip still
// was STRETCHED (100% 100%) to its strip's box, so at any height but 64 (the end board's 46 → 72, HOLD'EM's 50) its picture was squashed and the live
// frame snapped it back. An ART card's layers are mapped from its picture WIDTH-LED (every *Map: k = w / art width on a strip — a strip is always
// far wider than its picture's band), so its still shown at the strip's width (100% auto) at the picture's OWN vertical crop % is EXACT at every
// height + width: the picture's offset (h − art h · k) · py and the still's (h − still h) · py are the same line. → `py`: that crop %, or null
export function artPy(card) {
  const G = GIFT_SPECS[card]; if (G) return (G.stripArt ? (G.stripArt.crop || [50, 50]) : G.strip)[1];
  for (const T of [OC_SPECS, JW_SPECS, ML_SPECS, GP_SPECS]) if (T[card]) return T[card].strip[1];
  if (card === BTC.card) return BTC.strip[1];
  return null;
}

const ROOT = new URL('../', import.meta.url);
const CSS = new URL('css/vault.css', ROOT), OUT = new URL('assets/vault/still/', ROOT);
const A = '/* CARD STILLS (GENERATED: node scripts/build-card-stills.mjs — LOAD FIX 3, NO BLACK TILES; js/vault/stills.js) */', Z = '/* /CARD STILLS */';
const SIZES = { s: [360, 64], f: [370, 233], o: [360, 64], l: [360, 64], w: [380, 64] };   // (CITY PART 2: l = THE SLIM-CARD LAYER — transparent, the GENERATED ::before rule)   // (CITY C: o = a strip still baked TRANSPARENT — layered over the card's own material by a hand-written rule)

/** the CSS block for a set of cards ({ card: { mat, kinds } }) — strips first, then the full cards (they win on the after-match tile, which wears both) */
export function stillsBlock(rows) {
  // (THE TWO GIFTS PASS: an ART card's layer at the strip's width + its picture's own crop — exact at every height; a code-drawn one stretched as before)
  const fitOf = r => (r.py != null ? `0 ${r.py}% / 100% auto` : '0 0 / 100% 100%');
  // (CITY C — THE STRIP MATCH: a strip's still sits at its HERO's centre across (vault/hero.js — 66 % when none): a list row narrower than the
  //  360-pt bake keeps the hero where the effect draws it (x proportional, size by height) — no swap when the live frame fades in)
  const line = (sel, file, px = 50) => `${sel}:not(.fx-on) > .vl-mat { background: #05060a url('../assets/vault/still/${file}') ${px}% 50% / cover no-repeat; }`;
  const s = rows.filter(r => r.kinds.includes('s')).map(r => line(`.vl-s-${r.mat}${/[lw]/.test(r.kinds) ? ':not(.vl-strip)' : ''}:not(.vl-fc)`, `${r.card}-s.webp`, r.hx != null ? r.hx : 66));
  // (THE CARD + TAP FIX, Dec 1: a FULL CARD wears ITS OWN layer — the strip's `s` rule had won over it since THE OLD REDS (its `:not(.vl-strip)` counts as a
  //  class): every full card of those flashed the slim picture blown up until its effect painted. Transparent over the card's own material, as a strip's `l`;
  //  the after-match tile (both classes, never .vl-fc) keeps the picture as its background)
  const f = rows.filter(r => r.kinds.includes('f')).flatMap(r => [line(`.vl-fcm-${r.mat}:not(.vl-strip):not(.vl-fc)`, `${r.card}-f.webp`),
    `.vl-fc.vl-s-${r.mat}:not(.fx-on) > .vl-mat::before { content: ''; position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none; background: url('../assets/vault/still/${r.card}-f.webp') 0 0 / 100% 100% no-repeat; }`]);
  // (CITY PART 2 — THE SLIM-CARD LAYER: the effect's layer, baked transparent at the strip's 360 × 64, stretched to the strip's box over the card's
  //  OWN CSS picture until the effect paints — .vl-mat::before is free on every material)
  // (THE GARDEN PARTY PASS — THE REVIEW: the layers are the SLIM strip's — scoped to .vl-strip: a full card / the level-up swatch carry vl-s-<mat> too)
  const l = rows.filter(r => r.kinds.includes('l')).flatMap(r => [`.vl-strip.vl-s-${r.mat}:not(.fx-on) > .vl-mat::before { content: ''; position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none; background: url('../assets/vault/still/${r.card}-l.webp') ${fitOf(r)} no-repeat; }`,
    // (CUSTOMIZE's mini tile — far under 360 pt: the layer cover-cropped at the hero, never squeezed)
    `.vl-strip.vl-dt-mini.vl-s-${r.mat}:not(.fx-on) > .vl-mat::before { background: url('../assets/vault/still/${r.card}-l.webp') ${r.hx != null ? r.hx : 66}% 50% / cover no-repeat; }`]);
  // (THE GARDEN PARTY PASS — kind w: the material a container; its ::before = the transparent still of the nearest width, stretched)
  const w = rows.filter(r => r.kinds.includes('w')).flatMap(r => {
    const sel = `.vl-strip.vl-s-${r.mat}:not(.fx-on) > .vl-mat`, ws = r.widths, url = W => `url('../assets/vault/still/${r.card}-w${W}.webp')`;
    const mid = ws.reduce((a, W) => (Math.abs(W - 380) < Math.abs(a - 380) ? W : a), ws[0]);
    // (THE TWO GIFTS PASS — A SLIM CARD AT ANY HEIGHT: the bake is picked by the strip's ASPECT — the renderer draws every strip as the 64-pt layout
    //  of width w × 64 / h, scaled (fx/renderer.js#slotScale) — so the bake of that logical width IS its first live frame; fitted to the box, it is off
    //  by at most half a step across (~±3 %), never squashed. At 64 pt tall it picks the same bake as before)
    const lines = [`${sel} { container-type: size; }`, `${sel}::before { content: ''; position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none; background: ${url(mid)} 0 0 / 100% 100% no-repeat; }`];
    ws.forEach((W, i) => {
      const lo = i ? (ws[i - 1] + W) / 2 : null, hi = i < ws.length - 1 ? (W + ws[i + 1]) / 2 : null;
      const q = [lo != null ? `(min-aspect-ratio: ${lo * 100} / 6400)` : '', hi != null ? `(max-aspect-ratio: ${hi * 100 - 2} / 6400)` : ''].filter(Boolean).join(' and ');
      lines.push(`@container ${q} { ${sel}::before { background-image: ${url(W)}; } }`);
    });
    // (CUSTOMIZE's mini tile — far under 280 pt: the middle width cover-cropped at the hero, as the old strip still was)
    lines.push(`.vl-strip.vl-dt-mini.vl-s-${r.mat}:not(.fx-on) > .vl-mat::before { background: ${url(mid)} ${r.hx != null ? r.hx : 66}% 50% / cover no-repeat; }`);
    return lines;
  });
  return [A, ...s, ...f, ...l, ...w, Z].join('\n');
}
export function withBlock(css, block) {
  const i = css.indexOf(A), j = css.indexOf(Z);
  const bare = i >= 0 && j > i ? css.slice(0, i).replace(/\s*$/, '') + css.slice(j + Z.length) : css.replace(/\s*$/, '');
  return `${bare.replace(/\s*$/, '')}\n\n${block}\n`;
}
/** the cards' materials, read from js/vault/strip.js's LOOKS (no DOM needed) */
export function stillRows() {
  const src = readFileSync(new URL('js/vault/strip.js', ROOT), 'utf8');
  return Object.entries(STILLS).map(([card, kinds]) => {
    const m = src.match(new RegExp(`'${card}': \\{ mat: '([\\w-]+)'`));
    if (!m) throw new Error(`${card}: no LOOKS row in js/vault/strip.js`);
    const hb = HERO[card] && HERO[card][0];   // (CITY C: the hero's centre across → the strip still's x)
    return { card, mat: m[1], kinds, hx: hb ? Math.round((hb[0] + hb[2] / 2) * 100) : null, py: artPy(card), ...(kinds.includes('w') ? { widths: stillWidths(card), wopts: STILL_OPTS } : {}) };
  });
}

if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('scripts/build-card-stills.mjs')) {
  const rows = stillRows(), css = readFileSync(CSS, 'utf8'), next = withBlock(css, stillsBlock(rows));
  if (process.argv.includes('--check')) {
    const missing = rows.flatMap(r => [...r.kinds].flatMap(k => (k === 'w' ? r.widths.map(W => `${r.card}-w${W}.webp`) : [`${r.card}-${k}.webp`]))).filter(f => !existsSync(new URL(f, OUT)));
    if (next !== css || missing.length) { console.log(`THE CARD STILLS are stale — node scripts/build-card-stills.mjs${missing.length ? ` (missing ${missing.join(', ')})` : ''}`); process.exit(1); }
    console.log('THE CARD STILLS are current'); process.exit(0);
  }
  const puppeteer = (await import('../tests/integration/kit/puppeteer.mjs')).default;
  const BROWSER = process.argv[2], BASE = process.env.E2E_BASE || 'http://localhost:5173';
  mkdirSync(OUT, { recursive: true });
  const b = await puppeteer.launch({ executablePath: BROWSER, headless: 'new' });
  const p = await b.newPage();
  // THE SOURCE's code (js/fx/dev-source.js#CODE_URL): a snapshot of the city's own code, written with the stills that show it (--code = a fresh one)
  const SRC = ['js/core/harbor-schedule.js', 'js/fx/renderer.js', 'js/core/progress.js', 'js/core/harbor-beat.js'], CODE = new URL('assets/vault/dev-code.txt', ROOT);
  if (!existsSync(CODE) || process.argv.includes('--code')) {
    const all = SRC.flatMap(f => readFileSync(new URL(f, ROOT), 'utf8').split('\n')).map(x => x.trim()).filter(x => x.length > 5 && !/^(\/\/|\*|\/\*)/.test(x)).map(x => x.slice(0, 34).trim());
    writeFileSync(CODE, all.filter((x, i) => i % Math.max(1, Math.floor(all.length / 480)) === 0).join('\n') + '\n');
  }
  await p.goto(`${BASE}/404.html`);
  const files = await p.evaluate(async (rows, SIZES, OPTS) => {
    const link = document.createElement('link'); link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=JetBrains+Mono:wght@400;700&family=Orbitron:wght@700;900&display=swap';
    document.head.append(link);
    await new Promise(r => { link.onload = r; link.onerror = r; setTimeout(r, 4000); });
    for (const f of ['900 40px Orbitron', '700 20px "Chakra Petch"', '700 20px "JetBrains Mono"']) await document.fonts.load(f).catch(() => {});
    const { LOOKS, fxOpts } = await import('/js/vault/strip.js');
    const { FX } = await import('/js/fx/index.js');
    const { startAt, setSlotStill } = await import('/js/fx/renderer.js');
    const draw = (fx, card, W, H, full, clear = false, o = null) => {
      const k = o && card === 'card-dev-source' ? 2.5 : o && card !== 'card-gift-buzzed' ? 1.5 : 2;   // (THE STALL FIX PASS: THE SOURCE's strip stills 2.5× — its 4-pt code at the end board's 72-pt strip (2.25 px a pt) read soft from 2×: card-swap mean 6.1)   // (THE SOURCE: its 4-pt code goes soft at 1.5×; the SEEING-STARS gift: its halftone + the spiral's edges too)   // (kind w: 1.5× — a lossless alpha at 2× was ~35 KB a width; the still only stands until the effect paints)
      const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
      const x = c.getContext('2d'); x.scale(k, k);
      if (!clear) { x.fillStyle = '#05060a'; x.fillRect(0, 0, W, H); }
      const opts = fxOpts(card, o || (full ? { radius: 18, full, seed: 3, calm: 0 } : clear ? OPTS : { ...OPTS, radius: 0 })), t0 = startAt(fx);
      setSlotStill(t0);
      fx.draw(x, { w: W, h: H, x: 0, y: 0, opts }, t0, { still: false, dpr: 2, q: 1, calm: opts.calm || 0 });
      return c;
    };
    // (a first pass starts every effect's own loads — sprites, plates, fonts — then the real one)
    const pass = () => { for (const r of rows) { const fx = FX[LOOKS[r.card].fx]; for (const k of r.kinds) try { if (k === 'w') { for (const W of r.widths) draw(fx, r.card, W, 64, false, true, r.wopts); } else draw(fx, r.card, ...SIZES[k], k === 'f', k === 'f' || k === 'o' || k === 'l'); } catch { /* the next pass */ } } };
    pass();
    // (THE OLD REDS: until nothing new arrives — an effect may ask for its next plates only once its first are in)
    for (let seen = -1, n = performance.getEntriesByType('resource').length; seen !== n || performance.now() < 4500; seen = n, n = performance.getEntriesByType('resource').length) { await new Promise(r => setTimeout(r, 1500)); pass(); }
    const out = {};
    for (const r of rows) {
      const fx = FX[LOOKS[r.card].fx];
      for (const k of r.kinds) {
        if (k === 'w') { for (const W of r.widths) out[`${r.card}-w${W}`] = { url: draw(fx, r.card, W, 64, false, true, r.wopts).toDataURL('image/webp', r.card === 'card-gift-buzzed' ? 0.92 : 0.8), lit: 1 }; continue; }
        const [W, H] = SIZES[k], c = draw(fx, r.card, W, H, k === 'f', k === 'f' || k === 'o' || k === 'l');
        const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let lit = 0;
        for (let i = 0; i < d.length; i += 4) if (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2] > 40) lit++;
        out[`${r.card}-${k}`] = { url: c.toDataURL('image/webp', 0.84), lit: +(lit / (d.length / 4)).toFixed(3) };
      }
    }
    return out;
  }, rows, SIZES, STILL_OPTS);
  // (THE STALL FIX PASS — --missing: only the stills not on disk yet are written (the new narrow widths) — every other file left byte for byte)
  const MISSING = process.argv.includes('--missing');
  for (const [n, o] of Object.entries(files)) {
    if (MISSING && existsSync(new URL(`${n}.webp`, OUT))) continue;
    const buf = Buffer.from(o.url.split(',')[1], 'base64');
    writeFileSync(new URL(`${n}.webp`, OUT), buf);
    console.log(`assets/vault/still/${n}.webp ${(buf.length / 1024).toFixed(1)} KB · lit ${(o.lit * 100).toFixed(1)} %${o.lit < 0.02 ? '  ⚠ nearly dark' : ''}`);
  }
  await b.close();
  writeFileSync(CSS, next);
  console.log(`css/vault.css: THE CARD STILLS — ${rows.length} cards`);
}
