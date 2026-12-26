// COAST CLEAR — THE RADAR: THE LOOK CHECK (the owner, Dec 20 — docs/coastclear.md "THE RADAR"), on the preview (no Firebase: the fake judge, a
// fixed test board; &still-state=1 = the approved stills' board). Run from tests/integration against a plain serve.mjs:
//   E2E_BASE=http://localhost:<port> node cc-look.mjs "<browser>" <shots dir> [--only stills|sizes|perf]
//   STILLS  THE HARD CHECK: night + day at 430 × 932 @3x in the stills' board state, beside the approved stills (side-by-side PNGs in <dir>/compare)
//   SIZES   every size the owner named + the moments (opening · mid · spotted · caught · a win's end), both looks (PNGs in <dir>/sizes): the name
//           plate's glass on screen, the board inside the face, the glass in the wells, nothing past the sides, every file 200, no page error
//   PERF    60 fps on a mid-range phone: 390 × 844 @3x, the CPU slowed 4 ×, a Chrome trace over A WHOLE GAME (digs, floods, beacons placed +
//           taken back, a chord, a spot — the drone's spotlight —, the last dig) up to the end screen's start: p95, NO LAYOUT, NO IMAGE DECODE
//           + (RADAR POLISH) two steady windows: mid-game with TWO lamps breathing, the CAUGHT end screen with all three breathing
//   ENDS    (RADAR POLISH) THE END STACK at every size the owner named, caught + clear, both looks (PNGs in <dir>/ends): the title, the line, the
//           harbor, NEXT HARBOR: ITS DAY stacked on the face above the buttons — nothing overlapping, nothing scrolling, square cells; the harbor's
//           square TODAY (the old CSS clamp, computed from the same fit) → NOW, ≥ 1.5 × at 390 × 844; the preview's DAY / NIGHT tag never on a
//           button or text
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
if (OUT) mkdirSync(OUT, { recursive: true });
let fails = 0, checks = 0;
const ok = (c, name) => { checks++; if (!c) { fails++; console.log('FAIL', name); } else console.log('ok  ', name); };
planned('cc-look', 111, () => checks, { part: !!ONLY || !OUT });   // (THE PLANNED COUNT: an end before it = a FAILURE — kit/planned.mjs)
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--mute-audio'], protocolTimeout: 600000 });

async function open(w, h, query = '', { dpr = 2 } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], bad = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon\.ico$/.test(r.url())) bad.push(`${r.status()} ${r.url()}`); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
  await p.goto(guardUrl(`${BASE}/tests/integration/coastclear-preview.html?${/toggle=1/.test(query) ? '' : 'toggle=0'}${query}`, 'cc-look'), { waitUntil: 'load' });
  await p.waitForFunction('window.__coastclear && window.__coastclear.ready() && !document.querySelector(".cc-screen.cc-bare") && !!document.querySelector(".cc-pic.is-on")', { timeout: 30000 });
  // (Dec 26: it waited for `--cc-dg`, a value the page no longer has — ten seconds a page, asking for a frame non-stop: Chrome then slows a screen that stands still to 15 frames a
  //  second, and the CAUGHT end screen's 60 fps check went red. The fit's own value now, asked for quietly)
  await p.waitForFunction('!!getComputedStyle(document.querySelector(".cc-screen")).getPropertyValue("--cc-end-cell")', { timeout: 10000, polling: 100 });
  const cdp = await p.createCDPSession();
  return { p, ctx, cdp, errs, bad, w, h, close: () => ctx.close() };
}
const geo = t => t.p.evaluate(() => {
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const q = s => document.querySelector(s), on = [...document.querySelectorAll('.cc-glass')].filter(g => getComputedStyle(g).opacity !== '0');
  const f = window.__coastclear.fitAll();
  return { vw: innerWidth, vh: innerHeight, face: R(q('.cc-face')), board: R(q('.cc-board')), glass: on.map(R), cell: window.__coastclear.fit().cell,
    top: f.top, s: f.s, give: f.give, overX: document.documentElement.scrollWidth - innerWidth };
});

// ============================================================================================================== STILLS
const STILLS_DIR = arg('--stills') || 'C:/Users/benja/Downloads/grok/coastclear/radar/approved';
if ((!ONLY || ONLY === 'stills') && OUT) {
  const dir = join(OUT, 'compare'); mkdirSync(dir, { recursive: true });
  for (const look of ['night', 'day']) {
    const t = await open(430, 932, `&still-state=1&look=${look}`, { dpr: 3 });
    await sleep(1200);
    const mine = join(dir, `${look}-shot.png`);
    await t.p.screenshot({ path: mine });
    const st = await t.p.evaluate(() => window.__coastclear.state());
    ok(st.clock === '1:35' && st.buoys === 5, `${look}: the stills' board — 1:35, five beacons (${st.clock}, ${st.buoys})`);
    await t.close();
    const still = join(STILLS_DIR, `still-${look}.png`);
    if (!existsSync(still)) { ok(false, `${look}: the still ${still}`); continue; }
    const ctx = await b.createBrowserContext(), p = await ctx.newPage();
    await p.setViewport({ width: 1310, height: 1440, deviceScaleFactor: 1 });
    const uri = f => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
    await p.setContent(`<body style="margin:0;background:#111;font:700 16px monospace;color:#ddd"><div style="display:flex;gap:20px">
      <figure style="margin:0"><figcaption style="height:30px;line-height:30px">THE APPROVED STILL — ${look}</figcaption><img src="${uri(still)}" style="width:645px;height:1398px;display:block"></figure>
      <figure style="margin:0"><figcaption style="height:30px;line-height:30px">THE GAME (430 × 932 @3x) — ${look}</figcaption><img src="${uri(mine)}" style="width:645px;height:1398px;display:block"></figure></div></body>`);
    await p.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
    await p.screenshot({ path: join(dir, `${look}-pair.png`), clip: { x: 0, y: 0, width: 1310, height: 1430 } });
    await ctx.close();
  }
}

// ============================================================================================================== SIZES
if (!ONLY || ONLY === 'sizes') {
  const dir = OUT && join(OUT, 'sizes'); if (dir) mkdirSync(dir, { recursive: true });
  const SIZES = [[430, 932], [390, 844], [393, 852], [402, 874], [375, 667], [375, 548], [390, 664], [430, 746], [1440, 900], [820, 1180]];
  for (const [w, h] of SIZES) for (const look of ['night', 'day']) {
    const t = await open(w, h, `&state=mid&look=${look}`);
    const g = await geo(t);
    const inFace = g.board.l >= g.face.l - 0.5 && g.board.r <= g.face.r + 0.5 && g.board.t >= g.face.t - 0.5 && g.board.b <= g.face.b + 0.5;
    const glassOk = g.glass.length === 2 && g.glass.every(r => r.t >= g.face.b - 0.5 && r.b <= g.vh + 0.5 && r.l >= -0.5 && r.r <= g.vw + 0.5 && r.h >= 37);
    ok(inFace && glassOk && g.overX <= 0 && !t.bad.length && !t.errs.length, `${w} × ${h} ${look}: the board in the face (${g.cell.toFixed(2)} pt squares), the glass in the wells (${g.glass.map(r => r.h.toFixed(0)).join(' / ')} pt tall), nothing past the sides${t.bad.length || t.errs.length ? ` — ${[...t.bad, ...t.errs].slice(0, 3).join(' · ')}` : ''}`);
    if (dir) await t.p.screenshot({ path: join(dir, `mid-${look}-${w}x${h}.png`) });
    await t.close();
  }
  // the moments + the ends at the phones (both looks)
  for (const [w, h] of [[430, 932], [390, 844], [390, 664], [375, 667]]) for (const look of ['night', 'day']) for (const [name, q] of [['opening', '&state=opening'], ['spotted', '&state=spotted2'], ['caught', '&end=caught&still=1'], ['win', '&end=clear&still=1']]) {
    const t = await open(w, h, `${q}&look=${look}`);
    await sleep(500);
    if (name === 'win' || name === 'caught') {
      const e = await t.p.evaluate(() => { const R = s => document.querySelector(s).getBoundingClientRect(); const f = R('.cc-end-face'), r = R('.cc-end-result'), btns = [...document.querySelectorAll('.cc-end-keys [data-end]')].map(x => x.getBoundingClientRect()); return { f: [f.top, f.bottom], r: [r.top, r.bottom], a: [0, Math.max(...btns.map(x => x.bottom))], btns: btns.map(x => x.height), vh: innerHeight }; });
      ok(e.r[0] >= e.f[0] - 1 && e.r[1] <= e.f[1] + 1 && e.a[1] <= e.vh + 0.5 && e.btns.length === 2 && e.btns.every(x => x >= 44), `${w} × ${h} ${look} ${name}: the result on the screen face, SHARE + BACK (${e.btns.map(x => x.toFixed(0)).join(' / ')} pt) on screen`);
    }
    if (dir) await t.p.screenshot({ path: join(dir, `${name}-${look}-${w}x${h}.png`) });
    await t.close();
  }
}

// ============================================================================================================== ENDS
if ((!ONLY || ONLY === 'ends')) {
  const dir = OUT && join(OUT, 'ends'); if (dir) mkdirSync(dir, { recursive: true });
  const { fitOf } = await import('../../js/games/coastclear/fit.js');
  const { wellOf, LOOKS: LK } = await import('../../js/games/coastclear/fit.js');
  // TODAY (the code before RADAR POLISH): css/coastclear.css's clamp — clamp(10, min((face h − end pb − 232) / 12, (face w − 64) / 9), 26)
  const todayOf = (W, H) => {
    const fit = fitOf({ W, H }), f = fit.face, s = fit.s;
    const wellsFoot = Math.max(...LK.flatMap(k => ['left', 'right'].map(sd => { const q = wellOf(fit, k, sd); return q.y + q.h; }))) + 4 * s;
    const footTop = Math.min(f.y + f.h + 8 * s, Math.min(fit.H - fit.mB, wellsFoot) - 122);
    return Math.max(10, Math.min(26, (f.h - Math.max(0, f.y + f.h - footTop + 6) - 232) / 12, (f.w - 64) / 9));
  };
  const rows = [];
  const SIZES = [[375, 548], [375, 667], [390, 664], [390, 844], [430, 746], [430, 932], [1440, 900]];
  for (const [w, h] of SIZES) for (const out of ['caught', 'clear']) for (const look of ['night', 'day']) {
    const t = await open(w, h, `&end=${out}&still=1&look=${look}&toggle=1`);
    await t.p.waitForFunction('!!document.querySelector(".cc-end.is-in .cc-end-map")', { timeout: 10000 }).catch(() => {});
    await sleep(400);
    const e = await t.p.evaluate(async (look) => {
      const R = el => { if (!el) return null; const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
      const q = s => document.querySelector(s), face = q('.cc-end-face');
      const rec = q('.cc-end-rec'), recOn = rec && rec.textContent.trim();
      const stack = [['head', q('.cc-end-head')], ['line', q('.cc-end-line')], ['map', q('.cc-end-map')], ['next', q('.cc-end-next')], ...(recOn ? [['rec', rec]] : [])].map(([k, el]) => ({ k, ...R(el) }));
      const mc = R(q('.cc-mc'));
      const { topRect } = await import('/js/games/coastclear/fit.js'), { PICS } = await import('/js/games/coastclear/art.js');
      const fit = window.__coastclear.fitAll(), root = R(q('.cc-screen'));
      const box = b => { const r = topRect(fit, b); return { l: root.l + r.x, t: root.t + r.y, r: root.l + r.x + r.w, b: root.t + r.y + r.h }; };
      const pad = (r, d) => r && { l: r.l - d, t: r.t - d, r: r.r + d, b: r.b + d };
      const keep = [['the name plate', box(PICS[look].name)], ['the LED', box(PICS[look].led)], ['the counter', box(PICS[look].ctr)], ['☰', pad(R(q('#pv-menu')), 4)], ['♫', pad(R(q('#pv-music')), 4)],
        ...[...document.querySelectorAll('.cc-end-keys [data-end]')].map((b, i) => [`button ${i + 1}`, R(b)]), ...stack.map(x => [x.k, x])];
      return { face: R(face), faceScroll: face.scrollHeight - face.clientHeight, docScroll: document.documentElement.scrollHeight - innerHeight, stack, mc,
        btns: [...document.querySelectorAll('.cc-end-keys [data-end]')].map(R), tag: R(q('#pv-look')), keep, fit: window.__coastclear.endFit(), vw: innerWidth, vh: innerHeight };
    }, look);
    const over = (a, b) => a && b && a.l < b.r - 0.5 && b.l < a.r - 0.5 && a.t < b.b - 0.5 && b.t < a.b - 0.5;
    const st = e.stack, inOrder = st.every((x, i) => !i || x.t >= st[i - 1].b - 0.5);
    const inFace = st.every(x => x.t >= e.face.t - 0.5 && x.b <= e.face.b + 0.5 && x.l >= e.face.l - 0.5 && x.r <= e.face.r + 0.5);
    const aboveFoot = st[st.length - 1].b <= Math.min(...e.btns.map(b => b.t)) - 0.5;
    const square = e.mc && Math.abs(e.mc.w - e.mc.h) < 0.6;
    const tagHits = e.keep.filter(([, r]) => over(e.tag, r)).map(([k]) => k);
    const today = todayOf(w, h), cell = e.mc ? e.mc.w : 0;
    ok(inOrder && inFace && aboveFoot && square && e.faceScroll <= 1 && e.docScroll <= 0 && e.btns.length === 2 && e.btns.every(b => b.h >= 44 && b.b <= e.vh + 0.5),
      `${w} × ${h} ${out} ${look}: the stack in order on the face above the buttons, nothing overlapping or scrolling, square cells — ${cell.toFixed(2)} pt (today ${today.toFixed(2)}, ${(cell / today).toFixed(2)} ×)`);
    ok(e.tag && !tagHits.length && e.tag.t >= 0 && e.tag.l >= 0 && e.tag.r <= e.vw, `${w} × ${h} ${out} ${look}: the DAY / NIGHT tag on nothing${tagHits.length ? ` — on ${tagHits.join(', ')}` : ''}`);
    if (w === 390 && h === 844) ok(cell >= today * 1.5 - 0.01, `390 × 844 ${out} ${look}: the harbor's square ≥ 1.5 × today's (${cell.toFixed(2)} ≥ ${(today * 1.5).toFixed(2)})`);
    rows.push({ size: `${w} × ${h}`, out, look, today, cell });
    if (dir) await t.p.screenshot({ path: join(dir, `${out}-${look}-${w}x${h}.png`) });
    await t.close();
  }
  console.log('\nTHE END BOARD — the harbor\'s square (pt), today → now');
  for (const r of rows.filter(x => x.look === 'night')) console.log(`  ${r.size.padEnd(12)} ${r.out.padEnd(7)} ${r.today.toFixed(2).padStart(6)} → ${r.cell.toFixed(2).padStart(6)}  (${(r.cell / r.today).toFixed(2)} ×)`);
}

// ============================================================================================================== PERF
if (!ONLY || ONLY === 'perf') {
  const t = await open(390, 844, '&state=opening&lat=60', { dpr: 3 });
  await sleep(2500);                                   // (the other look preloaded — the game's own 1.5 s; the glyph sheets in)
  // THE ROUTE: the solver's own deductions as real touches (pointer events on each square's centre — read ONCE before the trace): beacons on the
  // lights it finds (one placed + taken back + placed again), the safe squares dug (floods ripple), one light dug on purpose (a spot — the drone's
  // spotlight), then every safe square left → the end screen's start
  const route = await t.p.evaluate(() => {
    const P = window.__preview, v = window.__coastclear.view(), open = new Set(v.open.map(c => c[0])), steps = [];
    const cellXY = i => { const r = document.querySelector(`.cc-cell[data-i="${i}"]`).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const btn = m => { const r = document.querySelector(`.cc-mode-b[data-m="${m}"]`).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    let spot = false, beaconAgain = false;
    const found = new Set();
    for (const st of P.sol.log) {
      if (st.lit.length) { steps.push({ mode: 'buoy', xy: btn('buoy') }); for (const c of st.lit) { if (found.has(c)) continue; found.add(c); steps.push({ cell: c, xy: cellXY(c) }); if (!beaconAgain) { beaconAgain = true; steps.push({ cell: c, xy: cellXY(c) }, { cell: c, xy: cellXY(c) }); } } steps.push({ mode: 'dig', xy: btn('dig') }); }
      for (const c of st.safe) if (!open.has(c)) steps.push({ cell: c, xy: cellXY(c) });
      if (!spot && steps.length > 40) { const l = P.board.lights.find(x => !found.has(x)); if (l != null) { spot = true; found.add(l); steps.push({ spotAt: l, cell: l, xy: cellXY(l) }); } }
    }
    return steps;
  });
  await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await t.p.evaluate(() => { window.__ft = []; window.__fend = false; let l = 0; (function f(ts) { if (window.__fend) return; const s = window.__coastclear && window.__coastclear.state(); if (s && s.done) { window.__fend = true; console.timeStamp('cc-ending'); return; } if (l) window.__ft.push(ts - l); l = ts; requestAnimationFrame(f); })(); });
  await sleep(500);
  await t.p.tracing.start({ categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', ...(process.env.CC_DEBUG ? ['disabled-by-default-devtools.timeline.invalidationTracking'] : [])] });
  await t.p.evaluate(() => { window.__ft = []; });
  let id = 1;
  const touch = async ([x, y]) => { const pt = { x, y, id: id++ }; await t.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] }); await sleep(40); await t.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  for (const s of route) {
    if (await t.p.evaluate(() => window.__fend)) break;
    await touch(s.xy);
    await sleep(s.spotAt != null ? 1800 : s.mode ? 200 : 160);
  }
  await t.p.waitForFunction('window.__fend', { timeout: 30000 }).catch(() => {});
  const trace = JSON.parse(new TextDecoder().decode(await t.p.tracing.stop())), ft = await t.p.evaluate(() => window.__ft);
  const st = await t.p.evaluate(() => window.__coastclear.state());
  const ev = trace.traceEvents || trace;
  const mark = ev.find(e => e.name === 'TimeStamp' && e.args && e.args.data && e.args.data.message === 'cc-ending');
  const before = e => !mark || e.ts < mark.ts;
  const count = n => ev.filter(e => e.name === n && before(e)).length;
  const layouts = count('Layout'), decodes = ev.filter(e => before(e) && /^(Decode Image|ImageDecodeTask|Decode LazyPixelRef)$/.test(e.name)).length;
  if (process.env.CC_DEBUG) {
    for (const e of ev.filter(e => e.name === 'Layout' && before(e)).slice(0, 6)) console.log('     layout', JSON.stringify(e.args).slice(0, 400));
    const inv = {}; for (const e of ev.filter(e => e.name === 'LayoutInvalidationTracking' && before(e))) { const k = JSON.stringify(e.args.data && [e.args.data.reason, e.args.data.nodeName]).slice(0, 120); inv[k] = (inv[k] || 0) + 1; }
    console.log(Object.entries(inv).slice(0, 16).map(([k, n]) => `     inval ${n} × ${k}`).join('\n'));
    for (const e of ev.filter(e => before(e) && /Decode/.test(e.name)).slice(0, 8)) console.log('     decode', e.name, JSON.stringify(e.args).slice(0, 200));
    const by = {}; for (const e of ev.filter(e => before(e) && e.ph === 'X' && e.dur)) by[e.name] = (by[e.name] || 0) + e.dur / 1000;
    console.log('     time by event (ms):', Object.entries(by).sort((x, y) => y[1] - x[1]).slice(0, 14).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(' · '));
    const fails = {}; for (const e of ev.filter(e => before(e) && e.name === 'Animation' && e.args && e.args.data && (e.args.data.compositeFailed || e.args.data.unsupportedProperties))) { const k = JSON.stringify([e.args.data.name || e.args.data.id, e.args.data.compositeFailed, e.args.data.unsupportedProperties]).slice(0, 160); fails[k] = (fails[k] || 0) + 1; }
    console.log('     main-thread animations:', Object.entries(fails).slice(0, 12).map(([k, n]) => `${n} × ${k}`).join(' | ') || 'none');
    const nm = {}; for (const e of ev.filter(e => before(e) && e.name === 'Animation' && e.ph === 'b' && e.args && e.args.data)) { const k = e.args.data.name || '(waapi)'; nm[k] = (nm[k] || 0) + 1; } console.log('     animations started:', JSON.stringify(nm));
    const lay = ev.filter(e => e.name === 'Layout' && before(e)); console.log('     layout roots:', [...new Set(lay.map(e => JSON.stringify(e.args.endData && e.args.endData.layoutRoots && e.args.endData.layoutRoots.map(r => r.nodeName))))].slice(0, 6).join(' | '), '· dirty', lay.map(e => e.args.beginData && e.args.beginData.dirtyObjects).join(','));
  }
  const sorted = ft.slice().sort((x, y) => x - y), p95 = sorted[Math.floor(sorted.length * 0.95)] || 0, slow = ft.filter(v => v > 25).length;
  console.log(`     perf A WHOLE GAME (${route.length} touches, ${st.open} squares open, ${st.spots} spotted): ${ft.length} frames · median ${(sorted[Math.floor(sorted.length / 2)] || 0).toFixed(1)} ms · p95 ${p95.toFixed(1)} ms · over 25 ms: ${slow} · Layout ${layouts} · image decodes ${decodes} · Paint ${count('Paint')}${mark ? '' : ' (NO END MARK)'}`);
  ok(!!mark && st.done, `the whole game ran to the end screen's start (${st.out})`);
  ok(p95 <= 20 && slow <= Math.max(2, ft.length * 0.01), `60 fps through a whole game at 390 × 844 @3x, CPU slowed 4 × (p95 ${p95.toFixed(1)} ms; ${slow} of ${ft.length} frames over 25 ms)`);
  ok(layouts === 0, `NO LAYOUT through the game (${layouts} Layout events)`);
  ok(decodes === 0, `NO IMAGE DECODE through the game (${decodes})`);
  await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await t.close();
  // RADAR POLISH — THE LAMPS BREATHE, measured: two steady windows (6 s each — 2.4 breaths; the LED ticking, the sweep turning) at 390 × 844
  // @3x, the CPU slowed 4 ×: mid-game with TWO lamps breathing · the CAUGHT end screen with all THREE breathing (+ its countdown ticking)
  for (const [label, q, lit, look] of [['mid-game, 2 lamps breathing', '&state=spotted2', 2, 'night'], ['the CAUGHT end screen, 3 lamps breathing', '&end=caught&still=1', 3, 'night'], ['the CAUGHT end screen by day, 3 lamps breathing', '&end=caught&still=1&look=day', 3, 'day']]) {
    const w = await open(390, 844, q, { dpr: 3 });
    await sleep(2500);
    await w.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    // (Dec 26: a dot the size of one pixel moves with every frame. A screen that stands still + a loop that asks for frames non-stop: after ~6 s Chrome gives such a page every second
    //  frame, then every fourth — on any code, the CPU slowed or not. The limits below are what they were)
    await w.p.evaluate(() => { window.__ft = []; window.__fend = false; const dot = document.createElement('i'); dot.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;background:#fff;will-change:transform;pointer-events:none;z-index:99999'; document.body.append(dot);
      let l = 0, k = 0; (function f(ts) { if (window.__fend) { dot.remove(); return; } if (l) window.__ft.push(ts - l); l = ts; dot.style.transform = `translateX(${k++ % 2}px)`; requestAnimationFrame(f); })(); });
    await sleep(500);
    await w.p.tracing.start({ categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] });
    await w.p.evaluate(() => { window.__ft = []; });
    await sleep(6000);
    const tr = JSON.parse(new TextDecoder().decode(await w.p.tracing.stop()));
    const ft2 = await w.p.evaluate(() => { window.__fend = true; return window.__ft; }), br = await w.p.evaluate(() => window.__coastclear.breath());
    const ev2 = tr.traceEvents || tr, lay2 = ev2.filter(e => e.name === 'Layout').length, dec2 = ev2.filter(e => /^(Decode Image|ImageDecodeTask|Decode LazyPixelRef)$/.test(e.name)).length;
    const so = ft2.slice().sort((x, y) => x - y), q95 = so[Math.floor(so.length * 0.95)] || 0, sl = ft2.filter(v => v > 25).length;
    console.log(`     perf ${label}: ${ft2.length} frames · median ${(so[Math.floor(so.length / 2)] || 0).toFixed(1)} ms · p95 ${q95.toFixed(1)} ms · over 25 ms: ${sl} · Layout ${lay2} · image decodes ${dec2}`);
    ok(br && br.on && br.lit === lit && br.starts.every(x => x != null && Math.abs(x - br.starts[0]) < 0.01), `${label}: ${lit} lamps lit + breathing (${JSON.stringify(br)})`);
    ok(q95 <= 20 && sl <= Math.max(2, ft2.length * 0.01) && ft2.length >= 300, `${label}: 60 fps at 390 × 844 @3x, CPU slowed 4 × (p95 ${q95.toFixed(1)} ms; ${sl} of ${ft2.length} frames over 25 ms)`);
    ok(lay2 === 0 && dec2 === 0, `${label}: NO LAYOUT + NO IMAGE DECODE (${lay2} / ${dec2})`);
    await w.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await w.close();
  }
}

await b.close();
console.log(`\n${checks - fails} / ${checks} checks passed`);
process.exit(fails ? 1 : 0);
