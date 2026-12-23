// LIGHTS OUT P3 — THE MODELS LAB in a real browser (docs/lightsout.md "THE MODELS LAB" · "THE NUMBERS — P3"): /lightsout-models at
// 390 × 844 @3 — every model loads, every clip button plays, the panel fits 390, THE FPS + DRAW CALLS on the stress scene (4× CPU
// throttle), THE ALLOCATION GUARD (the horde's own code makes no objects a frame — Chromium's sampler, HIGH RISE's way), the shots.
// The page is the TEST PAGE: zero server calls — a plain `node scripts/serve.mjs` is enough (no emulators).
//   node tests/integration/lightsout-models.mjs "<chromium>" [--measure] [--sweep] [--shots=<dir>] [--only=lineup,stress,count]
//     (no flag)   the checks (each scene ~6 s) + a short 4× stress measure (8 s) — what the pass's final run does
//     --measure   THE TABLE: day + night × tier 2 / 1 / 0, 1× and 4×, 20 s each (+ the thumb camera's row)
//     --sweep[=64,80,96,112,128]   THE COUNT SWEEP (P4) ALONE, no checks: the stress scene by night, tier 2, 4× CPU, a row a count (fps, the
//                 1 % low, the busiest frame's calls + triangles) + where the frame rate breaks (the first count under 60 fps / under a 55
//                 1 % low), then the default scene (64) by day + night at 1× and 4×; 20 s a row (LOM_S)
//     --shots=D   the owner's pictures at 390 × 844 @3 → D (lineup day + night, stress day + night, the brute aiming, the overlord)
//     --shots=D --bosses=<tag> [--yaws=…]   THE BOSSES' SET only (a re-pack's before / after pair — below)
//   LOM_S (the measure's seconds) · LOM_Q (extra query) · E2E_BASE
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BASE = guardUrl(process.env.E2E_BASE || 'http://localhost:5173');
const argv = process.argv.slice(2), MEASURE = argv.includes('--measure');
const SHOTS = (argv.find(a => a.startsWith('--shots=')) || '').slice(8);
const ONLY = (argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const SWEEP = argv.find(a => a === '--sweep' || a.startsWith('--sweep='));
const SECS = Number(process.env.LOM_S) || (MEASURE || SWEEP ? 20 : 8);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };

const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] });

async function open(q, { w = 390, h = 844, dpr = 3 } = {}) {
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
  await p.goto(`${BASE}/lightsout-models${q}${process.env.LOM_Q ? `${q ? '&' : '?'}${process.env.LOM_Q}` : ''}`, { waitUntil: 'load' });
  const t = Date.now() + 30000;
  while (Date.now() < t && !(await p.evaluate('!!(window.__lom && window.__lom.ready && window.__lom.meter.frames > 20)'))) await sleep(100);
  return { p, ctx, errs };
}

/** frames over `secs` s → fps avg + 1 % low (the page's own meter, read at the end) + the busiest frame's calls + triangles */
async function measure(p, secs, throttle) {
  const cdp = await p.target().createCDPSession();
  if (throttle > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
  await sleep(3000);   // (the throttle settles; the tiers are pinned in a measure)
  await p.evaluate(`(() => { const m = window.__lom.meter; window.__lomF0 = m.frames; window.__lomT0 = performance.now(); })()`);
  await sleep(secs * 1000);
  const r = await p.evaluate(`(() => { const m = window.__lom.meter; return { fps: (m.frames - window.__lomF0) * 1000 / (performance.now() - window.__lomT0), meterFps: m.fps, low: m.low, calls: m.callsMax, tris: m.trisMax, mb: m.mb, tier: m.tier, work: m.work }; })()`);
  if (throttle > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  return r;
}

const fmt = r => `${r.fps.toFixed(1)} fps (meter ${r.meterFps.toFixed(1)}, 1% low ${r.low.toFixed(1)}) · ${r.calls} calls · ${Math.round(r.tris / 1000)}k tris · ${r.mb.toFixed(2)} MB · tier ${r.tier}`;
const want = k => !ONLY.length || ONLY.includes(k);

// THE BOSSES' SET (P4 — THE BOSSES' LOOK FIX): `--shots=D --bosses=<tag>` = only the brute + the overlord, big, still (orbit=0), day + night
//   → D/brute-<tag>-day.png · brute-<tag>-night.png · overlord-<tag>-day.png · overlord-<tag>-night.png (a re-pack's before / after pair);
//   `--yaws=a,b,…` adds each of those from more sides (the lab's `?yaw=<degrees>`) → …-<tag>-day-y<a>.png (the look for holes)
const BOSSES = (argv.find(a => a.startsWith('--bosses=')) || '').slice(9);
const YAWS = (argv.find(a => a.startsWith('--yaws=')) || '').slice(7).split(',').filter(Boolean);
if (SHOTS && BOSSES) {
  mkdirSync(SHOTS, { recursive: true });
  for (const who of ['brute', 'overlord']) for (const look of ['day', 'night']) for (const yaw of [null, ...YAWS]) {
    const name = `${who}-${BOSSES}-${look}${yaw == null ? '' : `-y${yaw}`}`;
    const { p, ctx, errs } = await open(`?view=${who}&orbit=0&tier=2${look === 'night' ? '&night=1' : ''}${yaw == null ? '' : `&yaw=${yaw}`}`);
    await sleep(who === 'brute' ? 1500 : 2000);
    await p.screenshot({ path: join(SHOTS, `${name}.png`) });
    console.log(`shot ${name}.png${errs.length ? ` — errors: ${errs.join(' | ')}` : ''}`);
    await ctx.close();
  }
} else if (SHOTS) {
  mkdirSync(SHOTS, { recursive: true });
  for (const [name, q, wait] of [['lineup-day', '?tier=2', 1500], ['lineup-night', '?night=1&tier=2', 1500], ['stress-day', '?stress=1&tier=2', 4000], ['stress-night', '?stress=1&night=1&tier=2', 4000],
    ['brute-aim', '?view=brute&orbit=0&tier=2', 1500], ['brute-aim-night', '?view=brute&orbit=0&night=1&tier=2', 1500], ['overlord-hover', '?view=overlord&orbit=0&tier=2', 2000], ['overlord-hover-night', '?view=overlord&orbit=0&night=1&tier=2', 2000],
    ['stress-thumb-night', '?stress=1&night=1&zoom=1&tier=2', 4000]]) {
    const { p, ctx, errs } = await open(q);
    await sleep(wait);
    await p.screenshot({ path: join(SHOTS, `${name}.png`) });
    console.log(`shot ${name}.png${errs.length ? ` — errors: ${errs.join(' | ')}` : ''}`);
    await ctx.close();
  }
}

if ((!SHOTS && !SWEEP) || argv.includes('--checks')) {
  if (want('lineup')) {
    const { p, ctx, errs } = await open('?tier=2');
    const L = await p.evaluate('({ missing: window.__lom.missing, sizes: window.__lom.sizes(), counts: window.__lom.counts() })');
    ok(L.missing.length === 0, `LINEUP: every model loaded (${L.missing.join(' ') || 'all 7'})`);
    for (const [n, clips] of [['trooper', ['idle', 'run', 'runShoot', 'runBack', 'runLeft', 'runRight', 'downed', 'revive']], ['walker', ['walk', 'attack', 'death']], ['swarmer', ['run']], ['brute', ['walk', 'idle', 'aim', 'fire', 'death']]])
      ok(L.sizes[n] && JSON.stringify(Object.keys(L.sizes[n].clips).sort()) === JSON.stringify([...clips].sort()), `${n}: the kept clips are exactly ${clips.join(' · ')} (${L.sizes[n] ? Object.keys(L.sizes[n].clips).join(' · ') : 'missing'})`);
    ok(!L.sizes.swarmer || !('attack' in L.sizes.swarmer.clips || 'death' in L.sizes.swarmer.clips || 'hit' in L.sizes.swarmer.clips), 'THE SWARMER NEVER STANDS UP: no upright clip shipped');
    for (const [n, h] of [['trooper', 1.85], ['walker', 1.4], ['swarmer', 1.9], ['brute', 2.59], ['overlord', 5.55]]) ok(L.sizes[n] && Math.abs(L.sizes[n].size[1] - h) < 0.06, `${n}: real size — ${L.sizes[n] && L.sizes[n].size[1]} m tall (the delivery's ${h})`);
    // P4 — THE BOSSES' LOOK FIX: the full delivered meshes arrive (never collapsed), the overlord's cape weights are read from the normal's spare byte
    ok(L.sizes.brute && L.sizes.overlord && L.sizes.brute.tris >= 7643 && L.sizes.overlord.tris === 14503, `THE BOSSES: the full delivered mesh (brute ${L.sizes.brute && L.sizes.brute.tris} · overlord ${L.sizes.overlord && L.sizes.overlord.tris} triangles)`);
    const sway = await p.evaluate(`(() => { let r = null; window.__lom.scene.traverse(o => { const a = o.geometry && o.geometry.attributes && o.geometry.attributes.sway; if (a && !r) { let n = 0; for (let i = 0; i < a.count; i++) if (a.array[i] > 0.05) n++; r = { n, all: a.count }; } }); return r; })()`);
    ok(sway && sway.n > sway.all * 0.25 && sway.n < sway.all * 0.6, `THE OVERLORD's cape: its sway weights arrive (${sway ? `${sway.n} of ${sway.all} vertices move` : 'none'})`);
    // every clip button: each plays without an error
    for (const [k, n] of [['trooper', 9], ['walker', 4], ['swarmer', 4], ['brute', 6], ['boss', 4]]) for (let i = 0; i < n; i++) { await p.evaluate(`window.__lom.act('${k}', ${i})`); await sleep(260); }
    await sleep(1200);
    // the panel + the dock fit 390
    const fit = await p.evaluate(`[...document.querySelectorAll('.lom-panel, .lom-bar, .lom-dock, .lom-b')].every(e => { const r = e.getBoundingClientRect(); return r.left >= -0.5 && r.right <= innerWidth + 0.5; })`);
    ok(fit, 'the panel, the bar and every button fit 390 pt');
    const small = await p.evaluate(`[...document.querySelectorAll('.lom-b')].filter(e => { const r = e.getBoundingClientRect(); return r.height < 43.5 || r.width < 43.5; }).length`);
    ok(small === 0, `every button's tap area ≥ 44 × 44 (${small} smaller)`);
    ok(errs.length === 0, `LINEUP: no page error (${errs.join(' | ')})`);
    await ctx.close();
  }
  if (want('stress')) {
    const { p, ctx, errs } = await open('?stress=1&night=1&tier=2&panel=0');
    const c = await p.evaluate('window.__lom.counts()');
    ok(c.troopers === 4 && c.walkers + c.swarmers === 64, `STRESS: 4 troopers + 64 aliens (${c.walkers} walkers + ${c.swarmers} swarmers)`);
    const r = await measure(p, SECS, 4);
    console.log(`  STRESS night, tier 2, 4× CPU: ${fmt(r)}`);
    ok(r.calls <= 40, `STRESS: the busiest frame ≤ 40 draw calls (${r.calls}) — one per enemy kind however many`);
    ok(errs.length === 0, `STRESS: no page error (${errs.join(' | ')})`);
    // THE ALLOCATION GUARD: the horde's own frame code (horde.js · bosses.js · models.js · the lab's frame) makes no OBJECTS
    await sleep(Number(process.env.LOM_WARM) || 12000);   // (V8 keeps tiering a busy page's functions for a while: its own records are not the frame's garbage)
    const cdp = await p.target().createCDPSession();
    await cdp.send('HeapProfiler.enable'); await cdp.send('HeapProfiler.collectGarbage');
    await cdp.send('HeapProfiler.startSampling', { samplingInterval: 4, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
    const t0 = Date.now(); await sleep(Number(process.env.LOM_ALLOC_S) || 15000); const secs = (Date.now() - t0) / 1000;
    const { profile } = await cdp.send('HeapProfiler.stopSampling');
    const site = new Map();
    (function walk(n, js) { const f = n.callFrame, own = f.url ? `${f.functionName || '(anonymous)'} ${f.url.replace(BASE, '').replace(/\?.*$/, '')}:${f.lineNumber + 1}` : null; site.set(n.id, own || (js ? `${js}${process.env.LOM_LEAF ? ` → ${f.functionName || '?'}` : ''}` : f.functionName)); for (const ch of n.children || []) walk(ch, own || js); })(profile.head, '');
    const per = new Map(), sizes = new Map(); let own = 0;
    // (ONE-OFFS — HIGH RISE's rule: a big allocation (≥ 1 KB) seen at most 3 times at one site in the whole window — the engine's own
    //  records for a function it just optimized, a store growing once — is not garbage a FRAME makes: listed, never counted)
    const seen = new Map();
    for (const q of profile.samples || []) { const k = `${site.get(q.nodeId)}|${q.size}`; seen.set(k, (seen.get(k) || 0) + 1); }
    let once = 0;
    for (const q of profile.samples || []) {
      if (q.size === 12) continue;   // (a boxed number — Chromium's own, never Safari's: HIGH RISE's rule)
      const s = site.get(q.nodeId) || '?';
      if (!/\/js\/games\/lightsout\//.test(s)) continue;   // (the panel's words are off: ?panel=0 — the lab's own text, not the horde)
      if (q.size >= 1024 && seen.get(`${s}|${q.size}`) <= 3) { once += q.size; continue; }
      own += q.size; per.set(s, (per.get(s) || 0) + q.size);
      if (!sizes.has(s)) sizes.set(s, new Map()); sizes.get(s).set(q.size, (sizes.get(s).get(q.size) || 0) + 1);
    }
    const kbs = own / 1024 / secs;
    console.log(`  ALLOCATION (the horde's own code, ${secs.toFixed(0)} s of the stress scene): ${kbs.toFixed(2)} KB/s (one-offs, not counted: ${(once / 1024).toFixed(0)} KB in all)${per.size ? ` — ${[...per.entries()].sort((x, y) => y[1] - x[1]).slice(0, 6).map(([s, v]) => `${s} ${(v / 1024 / secs).toFixed(2)} (${[...sizes.get(s).entries()].sort((x, y) => y[0] * y[1] - x[0] * x[1]).slice(0, 4).map(([z, c]) => `${z} B × ${c}`).join(', ')})`).join(' · ')}` : ''}`);
    ok(kbs <= 1, `ZERO GARBAGE: the horde's frame code makes ≤ 1 KB of objects a second on the stress scene (${kbs.toFixed(2)})`);
    await ctx.close();
  }
  if (want('count')) {   // P4: ?count= goes to 128 (the lab's own cap — every pool sized from it once), and no further
    const { p, ctx, errs } = await open('?stress=1&night=1&tier=2&panel=0&count=999');
    const c = await p.evaluate('window.__lom.counts()');
    ok(c.troopers === 4 && c.walkers + c.swarmers === 128, `COUNT: ?count=999 → the cap, 128 aliens (${c.walkers} walkers + ${c.swarmers} swarmers)`);
    await sleep(2500);
    const calls = await p.evaluate('window.__lom.meter.callsMax');
    ok(calls <= 40, `COUNT: 128 aliens are the same draw calls as 64 (${calls}, the busiest frame ≤ 40)`);
    ok(errs.length === 0, `COUNT: no page error (${errs.join(' | ')})`);
    await ctx.close();
  }
}

if (SWEEP) {
  const counts = (SWEEP.slice(8) || '64,80,96,112,128').split(',').map(Number).filter(n => n > 0);
  console.log(`\nTHE COUNT SWEEP — the stress scene, night, tier 2, ${SECS} s a row\n| aliens | CPU | fps | 1 % low | draw calls (busiest) | triangles |\n| --- | --- | --- | --- | --- | --- |`);
  let under60 = 0, under55 = 0;
  for (const n of counts) {
    const { p, ctx, errs } = await open(`?stress=1&night=1&tier=2&count=${n}`);
    const c = await p.evaluate('window.__lom.counts()');
    const r = await measure(p, SECS, 4);
    if (!under60 && r.fps < 59.5) under60 = n;   // (60.0 ± the meter's rounding: under 59.5 = it missed frames)
    if (!under55 && r.low < 55) under55 = n;
    console.log(`| ${c.walkers + c.swarmers} (${c.walkers} walkers + ${c.swarmers} swarmers) | 4× | ${r.fps.toFixed(1)} | ${r.low.toFixed(1)} | ${r.calls} | ${Math.round(r.tris / 1000)}k |${errs.length ? ` errors: ${errs.join(' | ')}` : ''}`);
    await ctx.close();
  }
  console.log(`WHERE IT BREAKS: the first count under 60 fps = ${under60 || `none up to ${counts[counts.length - 1]}`} · the first count with a 1 % low under 55 = ${under55 || `none up to ${counts[counts.length - 1]}`}`);
  console.log(`\nTHE DEFAULT SCENE (64 aliens), tier 2\n| look | CPU | fps | 1 % low | draw calls (busiest) | triangles | MB loaded |\n| --- | --- | --- | --- | --- | --- | --- |`);
  for (const look of ['day', 'night']) for (const th of [1, 4]) {
    const { p, ctx, errs } = await open(`?stress=1&tier=2${look === 'night' ? '&night=1' : ''}`);
    const r = await measure(p, SECS, th);
    console.log(`| ${look} | ${th}× | ${r.fps.toFixed(1)} | ${r.low.toFixed(1)} | ${r.calls} | ${Math.round(r.tris / 1000)}k | ${r.mb.toFixed(2)} |${errs.length ? ` errors: ${errs.join(' | ')}` : ''}`);
    await ctx.close();
  }
}

if (MEASURE) {
  console.log('\n| scene | look | tier | CPU | fps | 1 % low | draw calls (busiest) | triangles | MB loaded |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const [scene, q] of [['STRESS (the arena)', '?stress=1'], ['STRESS (thumb camera)', '?stress=1&zoom=1'], ['LINEUP', '']]) {
    for (const look of ['day', 'night']) for (const tier of [2, 1, 0]) for (const th of [1, 4]) {
      if (scene !== 'STRESS (the arena)' && (tier !== 2 || th !== 4)) continue;
      const { p, ctx, errs } = await open(`${q}${q ? '&' : '?'}tier=${tier}${look === 'night' ? '&night=1' : ''}`);
      const r = await measure(p, SECS, th);
      console.log(`| ${scene} | ${look} | ${tier} | ${th}× | ${r.fps.toFixed(1)} | ${r.low.toFixed(1)} | ${r.calls} | ${Math.round(r.tris / 1000)}k | ${r.mb.toFixed(2)} |${errs.length ? ` errors: ${errs.join(' | ')}` : ''}`);
      await ctx.close();
    }
  }
}
await b.close();
console.log(`\n${checks - fails.length} / ${checks}${fails.length ? ` — FAILED: ${fails.join(' · ')}` : ''}`);
process.exit(fails.length ? 1 : 0);
