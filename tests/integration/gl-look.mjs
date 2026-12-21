// GLOW WORDS — THE PAD MACHINE: THE LOOK CHECK (the owner, Dec 21 — docs/glow.md "THE PAD MACHINE"), on the preview (no Firebase: the
// server's pure judge in the page, a fixed test grid; &still-state=1 = the approved stills' screen). Run against a plain serve.mjs:
//   E2E_BASE=http://localhost:<port> node gl-look.mjs "<browser>" <shots dir> [--only stills|sizes|perf]
//   STILLS  THE HARD CHECK: night + day at 390 × 844 @3x in the stills' state (GLOWS traced, 023, 13 cells, the same found words), beside the
//           approved stills (side-by-side PNGs in <dir>/compare) + the letters centred on their pads, every live part inside its painted box
//   SIZES   every size the owner named, both looks: the run mid-word, the welcome, the rules card, the end card (PNGs in <dir>/sizes) — the pads
//           on the painted well, the corners above the machine, the cards inside the screen, the end card with no page scroll, no page error
//   PERF    60 fps: 390 × 844 @3x, the CPU slowed 4 ×, swiping 7 s (THE 60 FPS CHECK's paths) under a Chrome trace: p95, NO LAYOUT, NO IMAGE DECODE
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { planned } from './kit/planned.mjs';

const argv = process.argv.slice(2), BROWSER = argv[0];
const arg = n => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1]; };
const BASE = arg('--base') || process.env.E2E_BASE || 'http://localhost:5173';
const OUT = argv[1] && !argv[1].startsWith('--') ? argv[1] : null;
const ONLY = arg('--only');
const STILLS_DIR = arg('--stills') || 'C:/Users/benja/Downloads/grok/glowwords/stills';
if (OUT) mkdirSync(OUT, { recursive: true });
let fails = 0, checks = 0;
const ok = (c, name) => { checks++; if (!c) { fails++; console.log('FAIL', name); } else console.log('ok  ', name); };
planned('gl-look', 92, () => checks, { part: !!ONLY || !OUT });   // (THE PLANNED COUNT: an end before it = a FAILURE — kit/planned.mjs)
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--mute-audio'], protocolTimeout: 600000 });

async function open(w, h, query, { dpr = 2, wait = 'ready' } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], bad = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon\.ico$/.test(r.url())) bad.push(`${r.status()} ${r.url()}`); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
  await p.goto(guardUrl(`${BASE}/tests/integration/glow-preview.html?${query}`, 'gl-look'), { waitUntil: 'load' });
  await p.waitForFunction('document.body.dataset.ready', { timeout: 40000 });
  await p.waitForFunction(() => !!document.querySelector('.gl-pic.is-on'), { timeout: 15000 }).catch(() => {});
  await sleep(500);
  const cdp = await p.createCDPSession();
  return { p, ctx, cdp, errs, bad, w, h, close: () => ctx.close() };
}
/** every box on screen */
const geo = t => t.p.evaluate(() => {
  const r = e => { if (!e) return null; const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom, w: q.width, h: q.height }; };
  const G = window.__glowRun, fit = G && G.fit && G.fit(), M = G && G.machine && G.machine();
  const pads = [...document.querySelectorAll('.gl-face')].map(r);
  const letters = [...document.querySelectorAll('.gl-cell .gl-off')].map(r);
  return { vw: innerWidth, vh: innerHeight, scroll: document.scrollingElement.scrollHeight > innerHeight + 1 || document.scrollingElement.scrollWidth > innerWidth + 1,
    pads, letters, board: r(document.querySelector('.gl-board')), back: r(document.querySelector('.dy-back')), machine: fit && fit.machine, well: fit && fit.rect && fit.rect([64.5, 1110.8, 1221.9, 2268.2]),
    boxes: M && M.boxes(), card: r(document.querySelector('.gl-card')), end: r(document.querySelector('.gl-end-in')), foot: r(document.querySelector('.gl-end-foot')),
    list: (() => { const l = document.querySelector('.gl-end-list'); return l ? { ...r(l), sh: l.scrollHeight, ch: l.clientHeight } : null; })() };
});

// ============================================================================================================== STILLS
if ((!ONLY || ONLY === 'stills') && OUT) {
  const dir = join(OUT, 'compare'); mkdirSync(dir, { recursive: true });
  for (const look of ['night', 'day']) {
    const t = await open(390, 844, `view=run&still-state=1&look=${look}`, { dpr: 3 });
    await sleep(900);
    const mine = join(dir, `${look}-shot.png`);
    await t.p.screenshot({ path: mine });
    const g = await geo(t), st = await t.p.evaluate(() => window.__glowRun.machine().lcd.state());
    ok(st.word === 'GLOWS' && st.plus === '+4' && st.found === 7 && st.shownScore === 23 && st.meter === 13 && st.words[0] === 'GLOWS', `${look}: the stills' state — GLOWS +4 · FOUND 07 · 023 · 13 cells · GLOWS SWAN LAWS … (${st.word} ${st.plus} ${st.found} ${st.shownScore} ${st.meter})`);
    const off = g.letters.map((l, i) => Math.hypot((l.l + l.r) / 2 - (g.pads[i].l + g.pads[i].r) / 2, (l.t + l.b) / 2 - (g.pads[i].t + g.pads[i].b) / 2));
    ok(Math.max(...off) < 3, `${look}: every letter centred on its pad (the most off ${Math.max(...off).toFixed(2)} pt)`);
    ok(!t.errs.length && !t.bad.length, `${look}: no page error, every file 200 ${[...t.errs, ...t.bad].slice(0, 2).join(' · ')}`);
    await t.close();
    const still = join(STILLS_DIR, `still-${look}.png`);
    if (!existsSync(still)) { ok(false, `${look}: the still ${still}`); continue; }
    const ctx = await b.createBrowserContext(), p = await ctx.newPage();
    await p.setViewport({ width: 1190, height: 1340, deviceScaleFactor: 1 });
    const uri = f => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
    await p.setContent(`<body style="margin:0;background:#111;font:700 16px monospace;color:#ddd"><div style="display:flex;gap:20px">
      <figure style="margin:0"><figcaption style="height:30px;line-height:30px">THE APPROVED STILL — ${look}</figcaption><img src="${uri(still)}" style="width:585px;height:1269px;display:block"></figure>
      <figure style="margin:0"><figcaption style="height:30px;line-height:30px">THE GAME (390 × 844 @3x) — ${look}</figcaption><img src="${uri(mine)}" style="width:585px;height:1266px;display:block"></figure></div></body>`);
    await p.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
    await p.screenshot({ path: join(dir, `${look}-pair.png`), clip: { x: 0, y: 0, width: 1190, height: 1310 } });
    await ctx.close();
  }
}

// ============================================================================================================== SIZES
if (!ONLY || ONLY === 'sizes') {
  const dir = OUT && join(OUT, 'sizes'); if (dir) mkdirSync(dir, { recursive: true });
  const SIZES = [[390, 844], [430, 932], [393, 852], [402, 874], [375, 667], [375, 548], [390, 664], [430, 746], [1440, 900], [820, 1180]];
  for (const [w, h] of SIZES) for (const look of ['night', 'day']) {
    for (const [name, q] of [['run', 'view=run&found=7&mid=1'], ['welcome', 'view=welcome&visits=3'], ['rules', 'view=welcome&visits=0'], ['end', 'view=end&found=14']]) {
      const t = await open(w, h, `${q}&look=${look}`);
      if (name === 'end') await sleep(700);
      const g = await geo(t), tag = `${w} × ${h} ${look} ${name}`;
      const inV = r => !r || (r.l >= -0.5 && r.t >= -0.5 && r.r <= g.vw + 0.5 && r.b <= g.vh + 0.5);
      const lines = [];
      if (name === 'run') {
        const padsOk = g.pads.length === 16 && g.pads.every(inV);
        const pad = Math.min(...g.pads.map(p => Math.min(p.w, p.h)));
        const cornersOk = !g.back || !g.machine || g.back.b <= g.machine.y + 1;
        const boxesOk = g.boxes && ['lcd', 'score', 'strip', 'plate', 'meter'].every(k => inV({ l: g.boxes[k].x, t: g.boxes[k].y, r: g.boxes[k].x + g.boxes[k].w, b: g.boxes[k].y + g.boxes[k].h }));
        ok(padsOk && cornersOk && boxesOk && !g.scroll && !t.errs.length && !t.bad.length, `${tag}: the pads on screen (${pad.toFixed(2)} pt), every live part inside the screen, ‹ above the machine (${g.back ? g.back.b.toFixed(0) : '-'} ≤ ${g.machine ? g.machine.y.toFixed(0) : '-'}), no scroll${t.errs.length || t.bad.length ? ` — ${[...t.errs, ...t.bad].slice(0, 2).join(' · ')}` : ''}`);
      } else if (name === 'end') {
        const fits = g.end && inV(g.end) && g.foot && g.foot.b <= g.vh + 0.5;
        ok(fits && !g.scroll && g.list && g.list.h >= 40 && !t.errs.length, `${tag}: the end card inside the screen (${g.end ? `${g.end.t.toFixed(0)}–${g.end.b.toFixed(0)} of ${g.vh}` : 'none'}), SHARE + BACK on screen, the list ${g.list ? g.list.h.toFixed(0) : 0} pt (scrolls inside: ${g.list && g.list.sh > g.list.ch ? 'yes' : 'no need'}), no page scroll`);
      } else {
        ok(g.card && inV(g.card) && !g.scroll && !t.errs.length, `${tag}: the card inside the screen (${g.card ? `${g.card.t.toFixed(0)}–${g.card.b.toFixed(0)} of ${g.vh}` : 'none'}), no scroll`);
      }
      if (dir) await t.p.screenshot({ path: join(dir, `${name}-${look}-${w}x${h}.png`) });
      await t.close();
    }
  }
}

// ============================================================================================================== PERF
if (!ONLY || ONLY === 'perf') {
  for (const look of ['night', 'day']) {
    const t = await open(390, 844, `view=run&found=6&look=${look}`, { dpr: 3 });
    await sleep(800);
    const fb = await t.p.evaluate(() => { const r = document.querySelector('.gl-board').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width }; });
    const c2 = i => [fb.x + ((i % 4) + 0.5) * fb.w / 4, fb.y + (Math.floor(i / 4) + 0.5) * fb.w / 4];
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await t.p.evaluate(() => { window.__ft = []; let l = 0; (function f(ts) { if (window.__fend) return; if (l) window.__ft.push(ts - l); l = ts; requestAnimationFrame(f); })(); });
    await sleep(400);
    await t.p.tracing.start({ categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', ...(process.env.GL_DEBUG ? ['disabled-by-default-devtools.timeline.invalidationTracking'] : [])] });
    await t.p.evaluate(() => { window.__ft = []; });
    const t00 = Date.now();
    const paths = [[0, 1, 2, 3], [4, 5, 6, 7, 11], [12, 9, 6, 3], [15, 10, 5, 0], [8, 9, 13, 14, 10], [1, 5, 9, 13], [2, 6, 10, 14, 15, 11, 7]];
    while (Date.now() - t00 < 7000) for (const path of paths) {
      const [x, y] = c2(path[0]); await t.p.mouse.move(x, y); await t.p.mouse.down();
      for (let k = 1; k < path.length; k++) { const [a, bb] = c2(path[k - 1]), [c, d] = c2(path[k]); for (let s = 1; s <= 5; s++) await t.p.mouse.move(a + (c - a) * s / 5, bb + (d - bb) * s / 5); }
      await t.p.mouse.up();
    }
    // (a real word too: the moment — the LCD flash, the score rolling up, the sparks, the strip)
    await t.p.evaluate(() => window.__gwMoment && window.__gwMoment('long'));
    await sleep(900);
    await t.p.evaluate(() => { window.__fend = true; });
    const trace = JSON.parse(new TextDecoder().decode(await t.p.tracing.stop())), ft = (await t.p.evaluate(() => window.__ft)).slice(5);
    const ev = trace.traceEvents || trace;
    const count = n => ev.filter(e => e.name === n).length;
    const layouts = count('Layout'), decodes = ev.filter(e => /^(Decode Image|ImageDecodeTask|Decode LazyPixelRef)$/.test(e.name)).length;
    if (process.env.GL_DEBUG) {
      const inv = {}; for (const e of ev.filter(e => e.name === 'LayoutInvalidationTracking')) { const k = JSON.stringify(e.args.data && [e.args.data.reason, e.args.data.nodeName]).slice(0, 140); inv[k] = (inv[k] || 0) + 1; }
      console.log(Object.entries(inv).slice(0, 20).map(([k, n]) => `     inval ${n} × ${k}`).join('\n'));
      for (const e of ev.filter(e => /Decode/.test(e.name)).slice(0, 8)) console.log('     decode', e.name, JSON.stringify(e.args).slice(0, 200));
    }
    const sorted = ft.slice().sort((x, y) => x - y), p95 = sorted[Math.floor(sorted.length * 0.95)] || 0, long = ft.filter(x => x > 20).length;
    console.log(`     perf ${look} (390 × 844 @3, 4× CPU, swiping 7 s + a word's moment): ${ft.length} frames · p50 ${(sorted[Math.floor(sorted.length / 2)] || 0).toFixed(1)} ms · p95 ${p95.toFixed(1)} ms · over 20 ms ${long} · Layout ${layouts} · image decodes ${decodes}`);
    ok(p95 <= 20 && long / Math.max(1, ft.length) <= 0.05, `${look}: 60 fps — p95 ${p95.toFixed(1)} ms, ${long} of ${ft.length} frames over 20 ms`);
    ok(layouts === 0, `${look}: NO LAYOUT while swiping (${layouts} Layout events)`);
    ok(decodes === 0, `${look}: NO IMAGE DECODE while swiping (${decodes})`);
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await t.close();
  }
}

await b.close();
console.log(fails ? `\n${fails} OF ${checks} FAILED` : `\nALL GREEN — ${checks} checks`);
process.exit(fails ? 1 : 0);
