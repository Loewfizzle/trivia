// SIDEWAYS U11 — ONE LONG SITTING (docs/sideways.md "U11"): PLAY AGAIN after PLAY AGAIN on ONE page, never a reload — does it stay as quick + as small as it began?
//   node tests/integration/sideways-sitting.mjs "<chromium>" [<shots folder>] [--looks=night,day] [--runs=15] [--base=http://localhost:5173] [--shared]
// /sideways-play?district=mouth (the real screen, its own end screen): a ghost drives the SAME road every run (one seed, one set of dice), then lets go = OUT.
//   a SHORT run lets go at tick 215, in the storm before the bridge · a MOUTH run (the 2nd, the middle one, the last but one) drives on, through THE MOUTH, into TUNNEL CITY
// PLAY AGAIN: a real touch half a second after the end screen stands; the first touch has to answer, and must not start the next run by itself.
// After every run, back on the title, garbage collected: the JS heap · three.js' geometries + textures · the shader programs; and the run's own frames over the
//   same 3 s of road (ticks 30 … 210) — the gap between two pictures, and the page's own work in each (a slow creep hides under a steady 60).
// A frame script: it waits for a quiet machine (kit/run-lock.mjs). --shared = beside other suites (its frame lines are then only as good as the machine was quiet).
// The page is the LOCAL server's (NEVER THE LIVE SITE).
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const argv = process.argv.slice(2).filter(a => !a.startsWith('--')), arg = (n, d) => { const a = process.argv.find(x => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const OUT = argv[1] || '', BASE = arg('base', 'http://localhost:5173'), LOOKS = arg('looks', 'night,day').split(','), RUNS = Math.max(8, Number(arg('runs', '15')) || 15);
const SEED = 7, LET_GO = 215, FROM_T = 30, TO_T = 210, CITY_IN = 420;   // (CITY_IN: samples past the city's start where a mouth run lets go)
const MOUTH = new Set([2, Math.round(RUNS / 2), RUNS - 1]), WARM = 3;   // (WARM: every picture, model and shader the sitting needs has been on the screen once: a short run, a mouth run, a short run)
if (OUT) mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, timing: !process.argv.includes('--shared'), args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
const fails = []; let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (p, js, ms = 40000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* loading */ } await sleep(40); } return false; };
const pct = (a, q) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * q))] : NaN; };
const med = a => pct(a, 0.5), spread = a => Math.max(...a) - Math.min(...a);

/** in the page before its own code: every frame's gap, the work done in it (all the page's frame callbacks) and where the car was — into arrays made once (the watcher keeps nothing) */
const WATCH = () => {
  const N = 4000, W = window.__sit = { n: 0, gap: new Float32Array(N), work: new Float32Array(N), t: new Int32Array(N), idx: new Int32Array(N), endAt: 0, tapAt: 0, letGo: 0, cityIn: 0 };
  const raf = window.requestAnimationFrame.bind(window); let last = 0, work = 0;
  window.requestAnimationFrame = cb => raf(now => { const a = performance.now(); try { cb(now); } finally { work += performance.now() - a; } });
  const look = now => {
    raf(look);
    const s = window.__swPlay, st = s && s.state ? s.state() : '';
    // (this callback is asked for first, so it runs first in a frame: `work` is the frame before's)
    if (st === 'run') {
      const K = s.R.car;
      if (last && W.n < N) { W.gap[W.n] = now - last; W.work[W.n] = work; W.t[W.n] = K.t; W.idx[W.n] = s.D[4]; W.n++; }
      if (W.letGo && K.t >= W.letGo) { W.letGo = 0; s.driver(null); }
      if (W.cityIn) { const at = s.view.districtInfo().tunnelAt; if (at > 0 && s.D[4] >= at + W.cityIn) { W.cityIn = 0; s.driver(null); } }
    }
    last = now; work = 0;
    if (!W.endAt) { const e = document.querySelector('.sw-end'); if (e && !e.hidden) W.endAt = performance.now(); }
  };
  raf(look);
  window.addEventListener('pointerup', () => { W.tapAt = performance.now(); }, { capture: true, passive: true });
};

for (const look of LOOKS) {
  const t0 = Date.now(), ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(`${m.text()} ${(m.location() || {}).url || ''}`)) errs.push(m.text()); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument(WATCH);
  await p.goto(guardUrl(`${BASE}/sideways-play?district=mouth&seed=${SEED}&look=${look}&tier=2`, 'sideways-play'), { waitUntil: 'load' });
  ok(await waitFor(p, "!!window.__swPlay && !!window.__swPlay.view && window.__swPlay.state() === 'ready' && window.__swPlay.view.meter.calls > 0", 60000), `${look}: the title`);
  await p.evaluate(async () => { await window.__swPlay.ready; window.__swPlay.hooks({ testBot: 'ace' }); await import('/js/games/sideways/bot.js'); });   // (the local test's ghost on the page's own stage)
  const centre = sel => p.evaluate(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, at = document.elementFromPoint(x, y); return { x, y, on: !!at && e.contains(at) }; }, sel);
  const rows = []; let mouths = 0, whole = true;
  for (let n = 1; n <= RUNS; n++) {
    const far = MOUTH.has(n), name = `${look}, run ${n}${far ? ' (THE MOUTH)' : ''}`;
    // ---- the run: the ghost takes the wheel on the title, a real touch on TAP TO DRIVE
    await p.evaluate((letGo, cityIn) => { const W = window.__sit, s = window.__swPlay; W.n = 0; W.endAt = 0; W.tapAt = 0; W.letGo = letGo; W.cityIn = cityIn; s.share = null; s.driver('ace'); }, far ? 0 : LET_GO, far ? CITY_IN : 0);
    await sleep(120);
    const go = await centre('.sw-drive'); await p.touchscreen.tap(go.x, go.y);
    if (!await waitFor(p, "window.__swPlay.state() !== 'ready'", 3000)) { ok(false, `${name}: TAP TO DRIVE answers`); whole = false; break; }
    if (far && OUT && await waitFor(p, '(() => { const s = window.__swPlay, a = s.view.districtInfo().tunnelAt; return a > 0 && s.D[4] >= a + 250; })()', 30000)) await p.screenshot({ path: join(OUT, `sitting-${look}-${n}.png`) });
    if (!await waitFor(p, 'window.__sit.endAt > 0', 45000)) { ok(false, `${name}: the end screen comes`); whole = false; break; }
    // ---- PLAY AGAIN: one touch, half a second after it stands
    const played = await p.evaluate(() => window.__swPlay.view.district[9]);   // (a new run's reset clears the count)
    const bar = await centre('.sw-ec-again'), left = await p.evaluate(() => 500 - (performance.now() - window.__sit.endAt)); if (left > 0) await sleep(left);
    await p.touchscreen.tap(bar.x, bar.y);
    const tap = await p.evaluate(() => new Promise(res => requestAnimationFrame(() => requestAnimationFrame(() => res({ gone: document.querySelector('.sw-end').hidden, state: window.__swPlay.state(), after: window.__sit.tapAt - window.__sit.endAt })))));
    if (OUT && n === 1) await p.screenshot({ path: join(OUT, `sitting-${look}-again.png`) });
    await waitFor(p, '!!window.__swPlay.share', 8000); await sleep(600);   // (the share card: drawn + encoded off the end screen; it is let go at the next run's end)
    const r = await p.evaluate(async (a, z) => {
      const s = window.__swPlay, W = window.__sit, wait = ms => new Promise(q => setTimeout(q, ms)), at = s.view.districtInfo().tunnelAt, L = s.last;
      const road = { gap: [], work: [] }, city = { gap: [], work: [] }; let inCity = 0;
      for (let i = 0; i < W.n; i++) { if (W.t[i] >= a && W.t[i] < z) { road.gap.push(W.gap[i]); road.work.push(W.work[i]); } if (W.idx[i] > 0 && L.stage > 0 && W.t[i] > z + 110) { city.gap.push(W.gap[i]); city.work.push(W.work[i]); } }
      inCity = L.stage; window.gc(); await wait(60); window.gc(); await wait(30);
      const m = s.view.renderer.info.memory;
      return { road, city, inCity, at, tick: L.outTick, hash: L.hash, heap: performance.memory.usedJSHeapSize / 1048576, geo: m.geometries, tex: m.textures, prog: s.view.programs(), state: s.state(), gl: s.gl().rebuilds };
    }, FROM_T, TO_T);
    const row = { n, far, ...r, tap, med: med(r.road.gap), p95: pct(r.road.gap, 0.95), work: med(r.road.work), workP: pct(r.road.work, 0.95) }; rows.push(row);
    console.log(`     ${name.padEnd(26)} heap ${r.heap.toFixed(2)} MB · ${r.geo} geometries · ${r.tex} textures · ${r.prog} programs · OUT at tick ${r.tick} · frame ${row.med.toFixed(1)} / p95 ${row.p95.toFixed(1)} ms, work ${row.work.toFixed(1)} / ${row.workP.toFixed(1)} ms (${r.road.gap.length})${far ? ` · in the city ${med(r.city.gap).toFixed(1)} / ${pct(r.city.gap, 0.95).toFixed(1)}, work ${med(r.city.work).toFixed(1)} / ${pct(r.city.work, 0.95).toFixed(1)}` : ''} · PLAY AGAIN at ${Math.round(tap.after)} ms`);
    if (!(bar.on && tap.gone && tap.state === 'ready' && r.state === 'ready')) ok(false, `${name}: PLAY AGAIN's first touch, ${Math.round(tap.after)} ms after it stood — on the bar ${bar.on}, the end screen gone ${tap.gone}, then '${tap.state}' … '${r.state}' (asked: ready, ready)`);
    if (played !== (far ? 1 : 0) || (far && r.inCity < 1)) ok(false, `${name}: THE MOUTH played ${played} time(s) (asked: ${far ? 1 : 0}), stage +${r.inCity}`);
    mouths += played;
  }
  if (whole) {
    const A = rows.slice(WARM - 1), last = rows.slice(-3), short = rows.filter(r => !r.far), far = rows.filter(r => r.far), one = rows[0], end = short[short.length - 1];
    ok(rows.every(r => r.tap.gone && r.tap.state === 'ready' && r.state === 'ready' && r.tap.after >= 450 && r.tap.after < 900), `${look}: PLAY AGAIN answered the first touch ${rows.filter(r => r.tap.gone && r.state === 'ready').length} of ${RUNS} times (${Math.round(Math.min(...rows.map(r => r.tap.after)))} … ${Math.round(Math.max(...rows.map(r => r.tap.after)))} ms after it stood), and never started a run by itself`);
    ok(mouths === far.length && far.length === MOUTH.size, `${look}: ${far.length} runs through THE MOUTH, it played ${mouths} times`);
    ok(short.every(r => r.tick === one.tick), `${look}: every short run is the same run (OUT at tick ${one.tick})`);
    const grew = med(last.map(r => r.heap)) - rows[WARM - 1].heap;
    ok(grew <= 1, `${look}: NO LEAK — the last three runs' heap against run ${WARM}'s: ${grew >= 0 ? '+' : ''}${grew.toFixed(2)} MB over ${RUNS - WARM} runs (the line: 1)`);
    for (const [k, w] of [['geo', 'geometries'], ['tex', 'textures'], ['prog', 'programs']]) ok(spread(A.map(r => r[k])) === 0, `${look}: ${w} flat from run ${WARM} on (${[...new Set(A.map(r => r[k]))].join(', ')}; the first runs ${rows.slice(0, WARM).map(r => r[k]).join(' → ')})`);
    ok(rows.every(r => r.road.gap.length > 120 && r.gl === 0), `${look}: three seconds of frames in every run, the picture never rebuilt (${Math.min(...rows.map(r => r.road.gap.length))} at the least)`);
    ok(end.med <= one.med + 1 && end.p95 <= one.p95 + 1, `${look}: run ${end.n} is as smooth as run 1 — the middle frame ${one.med.toFixed(1)} → ${end.med.toFixed(1)} ms, p95 ${one.p95.toFixed(1)} → ${end.p95.toFixed(1)}`);
    ok(end.work <= one.work + 1 && end.workP <= one.workP + 1, `${look}: … and the page works no harder — ${one.work.toFixed(1)} → ${end.work.toFixed(1)} ms a frame, p95 ${one.workP.toFixed(1)} → ${end.workP.toFixed(1)}`);
    const c0 = far[0], c1 = far[far.length - 1];
    ok(med(c1.city.gap) <= med(c0.city.gap) + 1 && pct(c1.city.gap, 0.95) <= pct(c0.city.gap, 0.95) + 1, `${look}: … nor in the city (run ${c0.n} → ${c1.n}): the middle frame ${med(c0.city.gap).toFixed(1)} → ${med(c1.city.gap).toFixed(1)} ms, p95 ${pct(c0.city.gap, 0.95).toFixed(1)} → ${pct(c1.city.gap, 0.95).toFixed(1)}`);
  }
  ok(!errs.length, `${look}: no page error (${errs.slice(0, 2).join(' | ') || 'clean'})`);
  console.log(`     ${look}: ${Math.round((Date.now() - t0) / 1000)} s`);
  await ctx.close();
}

await b.close();
console.log(fails.length ? `\n${fails.length} of ${checks} FAILED\n${fails.join('\n')}` : `\nALL ${checks} OK`);
process.exit(fails.length ? 1 : 0);
