// SIDEWAYS — v13: GOLD GEMS + SMART TRAFFIC on a real page (docs/sideways.md "v13 — GOLD GEMS + SMART TRAFFIC"; the lab + a ghost that drives):
//   node tests/integration/sideways-v13.mjs "<chromium>" [<shots folder>] [--only=gem,smart] [--sizes=390x844,430x932,1440x900] [--looks=night,day]
//   gem    a gem COMES (drawn ahead: the gem + its halo + its pool), THE GRAB (the engine's +1 → the burst + "+1" + the `gem` event + the chime's
//          voice), the grabbed gem gone, the score = the road's corners + the gems — night + day, the shots before / at / after
//   smart  a LANE CHANGE (its blinker on — the row's signal — then the car across the road mid-move, drawn where the engine has it) + a BRAKE
//          (the semi's caution, then its brake lights + the `brake` event — the air brake) — night + day, the shots
// The page is the LAB (never the live site: kit/live-guard.mjs). Needs `node scripts/serve.mjs` (E2E_BASE, default :5173).
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const argv = process.argv.slice(2), OUT = argv.slice(1).find(a => !a.startsWith('--')) || null;
const arg = (n, d) => { const a = argv.find(x => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const ONLY = arg('only', '').split(',').filter(Boolean), want = n => !ONLY.length || ONLY.includes(n);
const SIZES = arg('sizes', '390x844,430x932,1440x900').split(',').map(s => s.split('x').map(Number)), LOOKS = arg('looks', 'night,day').split(',');
if (OUT) mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (p, js, ms = 60000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* loading */ } await sleep(20); } return false; };
const READY = "!!window.__sw && !!window.__sw.view && window.__sw.state() !== 'load' && window.__sw.view.meter.calls > 0";
async function open(q, { w = 390, h = 844, dpr = 2 } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], logs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error') logs.push(m.text()); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
  await p.goto(guardUrl(`${BASE}/sideways-lab?${q}`, 'sideways-lab'), { waitUntil: 'load' });
  const cdp = await p.createCDPSession();
  return { p, ctx, cdp, errs, logs, close: () => ctx.close() };
}
const start = async t => { await t.p.evaluate(() => { window.__v13 = { gem: 0, brake: 0 }; window.__sw.fx.on('gem', () => window.__v13.gem++); window.__sw.fx.on('brake', () => window.__v13.brake++); window.__sw.start(); }); };
const noErrors = (t, name) => ok(!t.errs.length && !t.logs.some(l => !/favicon/.test(l)), `${name}: no page error (${[...t.errs, ...t.logs].slice(0, 2).join(' | ') || 'clean'})`);
const snap = async (t, name) => { if (OUT) await t.p.screenshot({ path: join(OUT, `${name}.png`) }); };

if (want('gem')) {
  // seed 3: the run's first gem is THE INSIDE of its 3rd corner (~6 s) · seed 1: THE SQUEEZE beside a car (~10 s) — the great ghost grabs both
  for (const [w, h] of SIZES) for (const look of LOOKS) for (const seed of [3, 1]) {
    const tag = `GEM ${w} ${look} seed ${seed}`, t = await open(`seed=${seed}&look=${look}&bot=great`, { w, h, dpr: w > 700 ? 1 : 2 });
    ok(await waitFor(t.p, READY), `${tag}: the lab is up`); await start(t);
    // a gem 30 – 45 m ahead of the car: on the picture, drawn
    const near = await waitFor(t.p, "(() => { const s = window.__sw, C = s.R.course, K = s.R.car; for (let g = K.gi; g < C.gN; g++) { const d = (C.gA[g & 31] - K.al) / 1024; if (d > 28 && d < 45) return true; } return false; })()", 40000);
    ok(near, `${tag}: a gem comes`);
    const g0 = await t.p.evaluate(() => window.__sw.view.gemState());
    ok(g0.drawn >= 1, `${tag}: drawn ahead (${g0.drawn} gem${g0.drawn === 1 ? '' : 's'} in the window)`);
    await snap(t, `gem-${w}-${look}-${seed}-a-coming`);
    if (await waitFor(t.p, "(() => { const s = window.__sw, C = s.R.course, K = s.R.car; for (let g = K.gi; g < C.gN; g++) { const d = (C.gA[g & 31] - K.al) / 1024; if (d > 14 && d < 20) return true; } return false; })()", 8000)) await snap(t, `gem-${w}-${look}-${seed}-a2-near`);
    const got = await waitFor(t.p, 'window.__sw.R.car.gm > 0', 30000);
    ok(got, `${tag}: THE GRAB (the engine's gems: ${await t.p.evaluate('window.__sw.R.car.gm')})`);
    if (got) {
      await sleep(90); await snap(t, `gem-${w}-${look}-${seed}-b-grab`);
      await sleep(330); await snap(t, `gem-${w}-${look}-${seed}-c-plus1`);
      const s = await t.p.evaluate(() => ({ ev: window.__v13.gem, st: window.__sw.view.gemState(), K: { c: window.__sw.R.car.corners, rk: window.__sw.R.car.rk, gm: window.__sw.R.car.gm } }));
      ok(s.ev >= 1, `${tag}: the \`gem\` event fired (${s.ev}) — the burst + the chime hang on it`);
      ok(s.st.grabs >= 1 && s.st.plus > 0, `${tag}: the view saw the grab — the "+1" up (its start ${s.st.plus.toFixed(2)} s)`);
      ok(s.K.c === s.K.rk + s.K.gm, `${tag}: ONE score — ${s.K.c} = ${s.K.rk} road corners + ${s.K.gm} gems`);
    }
    noErrors(t, tag); await t.close();
  }
}

if (want('smart')) {
  // from stage 10 · seed 113: a LANE CHANGE starts ~10 s in, a BRAKE ~30 s (the lite ace drives — tests/../probes/links.mjs found them)
  const SIG = "(sg => { const s = window.__sw, C = s.R.course, t = s.R.car.t; for (let id = 0; id < 128; id++) { if (C.tbt[id] < 0 || C.tbh[id] !== sg) continue; const u = t - C.tbt[id]; if (sg === 1 ? u > 20 && u < 50 : u > 75 && u < 140) return true; } return false; })";
  const MID = "(() => { const s = window.__sw, C = s.R.course, t = s.R.car.t; for (let id = 0; id < 128; id++) if (C.tbh[id] === 1 && C.tbt[id] >= 0 && t - C.tbt[id] > 78 && t - C.tbt[id] < 92) return true; return false; })()";
  for (const [w, h] of SIZES) for (const look of LOOKS) {
    const tag = `SMART ${w} ${look}`, t = await open(`seed=113&from=9&look=${look}&bot=ace`, { w, h, dpr: w > 700 ? 1 : 2 });
    ok(await waitFor(t.p, READY), `${tag}: the lab is up`); await start(t);
    const blink = await waitFor(t.p, `${SIG}(1)`, 45000);
    ok(blink, `${tag}: a car SIGNALS (its blinker on, the warning before the move)`);
    if (blink) await snap(t, `smart-${w}-${look}-a-blinker`);
    const mid = await waitFor(t.p, MID, 8000);
    ok(mid, `${tag}: … then CHANGES LANE (mid-move)`);
    if (mid) await snap(t, `smart-${w}-${look}-b-lane-change`);
    const brake = await waitFor(t.p, `${SIG}(2)`, 60000);
    ok(brake, `${tag}: a SEMI BRAKES (its caution on, then braking)`);
    if (brake) { await snap(t, `smart-${w}-${look}-c-brake`); ok(await waitFor(t.p, 'window.__v13.brake > 0', 4000), `${tag}: the \`brake\` event fired (the air brake)`); }
    noErrors(t, tag); await t.close();
  }
}

await b.close();
console.log(`\n${checks - fails.length} / ${checks} checks${fails.length ? ` — FAILED:\n  ${fails.join('\n  ')}` : ''}`);
process.exit(fails.length ? 1 : 0);
