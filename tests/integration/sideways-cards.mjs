// SIDEWAYS — THE CARDS PASS on real pages (docs/sideways.md "THE BACKFIRES" · "WHAT'S NEW" · "THE CARDS"; the lab + a ghost that drives, the test
// page, the card preview):
//   node tests/integration/sideways-cards.mjs "<chromium>" [<shots folder>] [--only=bf,gate,wn,close,cards] [--sizes=390x844,402x874,430x932,1440x900]
//   bf     BIG GEAR (the ghost from stage 11 — the GEAR UP into 12): the double pop (`bf` #5, then #4 ≈ 0.2 s later), NO BIG BANG (`gear.big`), the
//          tailpipe FLASH's sprites live (+ the shots AT it — night + day, a phone + 1440) · a long drift's exit pops: only #1 – #3, never two
//          within 4 s, the burst it voices hushed · no page error
//   gate   60 fps: the frames from 1 s before BIG GEAR to 6 s after (the double pop, the drift exits after) + a whole stretch — night + day, the
//          middle tier, 1× + 4× CPU (THE TIMING RUN: kit/run-lock.mjs — a quiet machine); GATE_Q='seed=187&bot=great&from=17' = the densest road
//          (BIG GEAR into stage 18) with THE SCORE's fade counted (the board + HUD pass)
//   wn     WHAT'S NEW on /sideways-play?whatsnew=1 — over the title (no run starts under it), "NEW ON THE ROAD", U1's two lines each with its icon,
//          17 px + inside the sheet at every size, ONE tap (GOT IT) closes it, the run then starts as ever · without the switch: none
//   close  U1 — SO CLOSE + YOUR STREAK in the console's real end frame (swend-preview.html): every line at 390 × 844 + 375 × 667 — one line, whole,
//          the card as tall as with REACHED · never beside NEW BEST, the hint, a run not counted, a match
//   cards  the three cards' slim strips at 390 with a 12-letter name (W × 12) + the full cards (fullcard-preview.html): the car WHOLE + clear of
//          the plate and the tier gem (the hero box measured on the page) — the shots
// Never the live site (kit/live-guard.mjs). Needs `node scripts/serve.mjs` (E2E_BASE, default :5173).
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { takeRunLock } from './kit/run-lock.mjs';
import { createRun, resetRun, tick } from '../../js/games/sideways/engine.js';
import { TUNE } from '../../js/games/sideways/tuning.js';
import { createBot } from '../../js/games/sideways/bot.js';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const argv = process.argv.slice(2), OUT = argv.slice(1).find(a => !a.startsWith('--')) || null;
const arg = (n, d) => { const a = argv.find(x => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const ONLY = arg('only', '').split(',').filter(Boolean), want = n => !ONLY.length || ONLY.includes(n);
const SIZES = arg('sizes', '390x844,402x874,430x932,1440x900').split(',').map(s => s.split('x').map(Number));
if (OUT) mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (p, js, ms = 60000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* loading */ } await sleep(15); } return false; };
const READY = "!!window.__sw && !!window.__sw.view && window.__sw.state() !== 'load' && window.__sw.view.meter.calls > 0";
async function open(path, { w = 390, h = 844, dpr = 2 } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], logs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  // (a failed load is judged by its URL — the console's own line names none: a preview page's missing favicon is no error)
  p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) logs.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) logs.push(`${r.status()} ${r.url()}`); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
  await p.goto(guardUrl(`${BASE}/${path}`, path.split('?')[0]), { waitUntil: 'load' });
  const cdp = await p.createCDPSession();
  return { p, ctx, cdp, errs, logs, close: () => ctx.close() };
}
const noErrors = (t, name) => ok(!t.errs.length && !t.logs.some(l => !/favicon/.test(l)), `${name}: no page error (${[...t.errs, ...t.logs].slice(0, 2).join(' | ') || 'clean'})`);
const snap = async (t, name) => { if (OUT) await t.p.screenshot({ path: join(OUT, `${name}.png`) }); };
// the lab's events → window.__bf (each pop: its take + the picture's clock; each gear's `big`; the hushed pops)
const listen = t => t.p.evaluate(() => {
  const s = window.__sw, B = (window.__bf = { pops: [], gears: [], hushed: 0, pops0: 0 });
  s.fx.on('bf', p => B.pops.push([p.k, performance.now(), s.R.car.t]));
  s.fx.on('gear', p => B.gears.push([p.big, s.R.car.stage + ((s.R.T && s.R.T.from) || 0), performance.now()]));   // (the ROAD's stage: the lab's `from` + the run's GEAR UPs)
  s.fx.on('pop', p => { B.pops0++; if (p.hush) B.hushed++; });
});

// (U1: THE ROAD IS PICKED, never pinned — a new rule set steers the test ghost another way (v15: one more gem, out before the GEAR UP on road 3): the first
//  road where the lab's own ghost is past BIG GEAR and 40 s on)
const bfSeed = () => {
  for (let seed = 1; seed < 60; seed++) {
    const R = createRun(), g = createBot('great', seed, { lite: true }); resetRun(R, seed, { ...TUNE, from: 10 });
    let at = -1;
    while (R.car.st === 0 && (at < 0 || R.car.t < at + 2400)) { tick(R, g.held(R)); if (at < 0 && R.car.stage >= 1) at = R.car.t; }
    if (at >= 0 && R.car.st === 0) return seed;
  }
  throw new Error('no road for BIG GEAR in 60 seeds');
};
if (want('bf')) {
  const SEED = bfSeed();
  for (const [w, h] of [SIZES[0], SIZES[SIZES.length - 1]]) for (const look of ['night', 'day']) {
    const tag = `BF ${w} ${look}`, t = await open(`sideways-lab?seed=${SEED}&bot=great&from=10&look=${look}`, { w, h, dpr: w > 700 ? 1 : 2 });
    ok(await waitFor(t.p, READY), `${tag}: the lab is up`);
    await listen(t); await t.p.evaluate(() => window.__sw.start());
    // BIG GEAR — the GEAR UP into stage 12 (the run starts on road stage 10 = shown 11): the double pop, shot AT its flash
    const big = await waitFor(t.p, 'window.__bf.pops.some(x => x[0] === 5)', 90000);
    ok(big, `${tag}: BIG GEAR's first pop (#5)`);
    if (big) {
      await snap(t, `bf-${w}-${look}-a-big5`);
      const live = await t.p.evaluate(() => window.__sw.fx.stats().alive);
      await sleep(240);
      const B = await t.p.evaluate(() => window.__bf);
      const g = B.gears.find(x => x[0]), p5 = B.pops.find(x => x[0] === 5), p4 = B.pops.find(x => x[0] === 4);
      ok(!!g && g[1] === 11, `${tag}: the gear was BIG — the GEAR UP into stage 12 (road stage ${g && g[1]})`);
      ok(B.gears.filter(x => !x[0]).every(x => ![11, 14, 17].includes(x[1])), `${tag}: every other GEAR UP is not (${B.gears.map(x => `${x[1] + 1}${x[0] ? '★' : ''}`).join(' ')})`);
      ok(!!p4 && p4[2] - p5[2] >= 9 && p4[2] - p5[2] <= 18, `${tag}: #4 follows ≈ 0.2 s later on the run's clock (${p4 ? p4[2] - p5[2] : '—'} ticks — 12 = 0.2 s; ${p4 ? Math.round(p4[1] - p5[1]) : '—'} ms of this headless page's wall clock)`);
      ok(live > 0, `${tag}: sprites alive at the flash (${live})`);
    }
    // the drift exits: only #1 – #3, never two within 4 s (the run's own clock: 60 ticks a second)
    await sleep(w > 700 ? 6000 : 14000);
    const B = await t.p.evaluate(() => window.__bf), dr = B.pops.filter(x => x[0] <= 3);
    const gaps = dr.slice(1).map((x, i) => (x[2] - dr[i][2]) / 60);
    console.log(`     ${tag}: ${dr.length} drift pops (${dr.map(x => `#${x[0]}`).join(' ')}) · gaps ${gaps.map(x => x.toFixed(1)).join(' ')} s · ${B.hushed} of ${B.pops0} burst pops hushed`);
    ok(dr.every(x => x[0] >= 1 && x[0] <= 3), `${tag}: a drift pop is #1 – #3`);
    ok(gaps.every(x => x >= 4 - 1e-6), `${tag}: never two within 4 s`);
    ok(!dr.length || B.hushed > 0, `${tag}: a drift pop voices its burst (its crackle hushed)`);
    noErrors(t, tag);
    await t.close();
  }
}

if (want('gate')) {
  const unlock = await takeRunLock({ label: 'sideways-cards gate' });
  try {
    for (const rate of [1, 4]) for (const look of ['night', 'day']) {
      const tag = `GATE ${look} ${rate}× CPU`, t = await open(`sideways-lab?${process.env.GATE_Q || `seed=${bfSeed()}&bot=great&from=10`}&tier=1&look=${look}`, { dpr: 3 });   // (GATE_Q — THE SCORE OUT OF THE WAY: the densest road, from=17's BIG GEAR into stage 18)
      if (!(await waitFor(t.p, READY))) { ok(false, `${tag}: the lab is up`); await t.close(); continue; }
      await listen(t); await t.p.evaluate(() => window.__sw.start());
      await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.t > 60", 30000);
      if (rate > 1) await t.cdp.send('Emulation.setCPUThrottlingRate', { rate });
      const r = await t.p.evaluate(() => new Promise(res => {
        const s = window.__sw, G = [], t0 = performance.now();
        let last = 0, big = -1, cov = 0, faded = 0;
        const f = now => {
          if (big < 0 && window.__bf.pops.some(x => x[0] === 5)) big = now;
          if (last) G.push(now, now - last);
          if (big > 0 && now - big <= 6000) { cov += s.view.scoreCover; if (s.hudRec[17] < 0.99) faded++; }   // (the score's fade at work in the window)
          last = now;
          if ((big > 0 && now - big > 6500) || now - t0 > 120000 || s.state() !== 'run') {
            let worst = 0, n = 0, late = 0, sum = 0;
            for (let i = 0; i < G.length; i += 2) if (big > 0 && G[i] > big - 1000 && G[i] <= big + 6000) { n++; sum += G[i + 1]; if (G[i + 1] > worst) worst = G[i + 1]; if (G[i + 1] > 20) late++; }
            res({ big: big > 0, worst, n, late, cov, faded, fps: n ? 1000 * n / sum : 0, drift: window.__bf.pops.filter(x => x[0] <= 3).length, state: s.state() });
          } else requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
      }));
      console.log(`     ${tag}: ${r.fps.toFixed(1)} fps over ${r.n} frames round BIG GEAR · the longest ${r.worst.toFixed(1)} ms · over 20 ms ${r.late} · drift pops ${r.drift} · the score covered ${r.cov} frames, fading / faded ${r.faded}`);
      ok(r.big, `${tag}: BIG GEAR came (${r.state})`);
      if (rate === 1) ok(r.fps >= 58 && r.late <= Math.max(2, r.n * 0.02), `${tag}: a steady 60 round BIG GEAR — ${r.fps.toFixed(1)} fps, ${r.late} long of ${r.n}`);
      else ok(r.worst < 50, `${tag}: no big frame round BIG GEAR — the longest ${r.worst.toFixed(1)} ms (3 frames = 50 ms the line)`);
      noErrors(t, tag);
      await t.close();
    }
  } finally { unlock(); }
}

if (want('wn')) {
  for (const [w, h] of SIZES) for (const look of ['night', 'day']) {
    const tag = `WN ${w} ${look}`, t = await open(`sideways-play?whatsnew=1&look=${look}&seed=3`, { w, h, dpr: w > 700 ? 1 : 3 });
    ok(await waitFor(t.p, "!!window.__swPlay && window.__swPlay.state() === 'ready'"), `${tag}: the test page's title`);
    ok(await waitFor(t.p, "!!document.querySelector('.gk-wn-sideways .gk-wn-ok')", 15000), `${tag}: WHAT'S NEW over the title`);
    await sleep(500);
    const c = await t.p.evaluate(() => {
      const sh = document.querySelector('.gk-wn-sideways'), panel = sh.querySelector('.sh-panel') || sh, pr = panel.getBoundingClientRect();
      const lines = [...sh.querySelectorAll('.gk-wn-line')].map(l => { const r = l.getBoundingClientRect(), ic = l.querySelector('.sw-wn-ic'); return { t: l.textContent, fs: parseFloat(getComputedStyle(l).fontSize), inside: r.left >= pr.left - 0.5 && r.right <= pr.right + 0.5 && l.scrollWidth <= l.clientWidth + 1, icon: !!ic && ic.getBoundingClientRect().width >= 20 }; });
      return { title: (sh.querySelector('.sh-title, h2, [role=heading]') || {}).textContent || sh.textContent.slice(0, 40), lines, inView: pr.top >= 0 && pr.bottom <= innerHeight + 0.5 };
    });
    ok(/NEW ON THE ROAD/.test(c.title), `${tag}: "NEW ON THE ROAD" (${c.title})`);
    ok(c.lines.length === 2 && c.lines.every(l => l.icon), `${tag}: two lines, each with its icon`);
    ok(c.lines.every(l => l.fs >= 17 && l.inside), `${tag}: 17 px+ and inside the sheet (${c.lines.map(l => `${l.fs}${l.inside ? '' : '✗'}`).join(' ')})`);
    ok(c.inView, `${tag}: the whole sheet on the screen`);
    ok(c.lines[0].t === 'FAIRER GEMS: touch one and it counts' && c.lines[1].t === 'SNOW AND STORM: they come much sooner', `${tag}: the owner's two lines, word for word`);
    ok((await t.p.evaluate("window.__swPlay.state()")) === 'ready', `${tag}: no run started under it`);
    await snap(t, `wn-${w}-${look}`);
    await t.p.click('.gk-wn-sideways .gk-wn-ok');
    ok(await waitFor(t.p, "!document.querySelector('.gk-wn-sideways')", 3000), `${tag}: ONE tap (GOT IT) closes it`);
    noErrors(t, tag);
    await t.close();
  }
  const t = await open('sideways-play?seed=3');
  await waitFor(t.p, "!!window.__swPlay && window.__swPlay.state() === 'ready'");
  await sleep(2500);
  ok(!(await t.p.evaluate("!!document.querySelector('.gk-wn-sideways')")), 'WN: the test page without the switch shows none (only the cartridge asks)');
  await t.close();
}

if (want('close')) {
  const P = 'tests/integration/swend-preview.html?', S = '&s=14&long=9';
  const LINES = [['best2', 'c=34&g=3&best=36', '2 CORNERS FROM YOUR BEST'], ['best1', 'c=128&g=11&best=129', '1 CORNER FROM YOUR BEST'], ['gems2', 'c=52&gm=6&g=4&best=90&own=none', '2 GEMS FROM GOLD RUSH'],
    ['gem1', 'c=52&gm=7&g=4&best=90&own=none', '1 GEM FROM GOLD RUSH'], ['cop', 'c=52&gm=1&wk=1&g=4&best=90&own=none', '1 COP FROM SHAKEDOWN'], ['best10', 'c=120&g=11&best=130', '10 CORNERS FROM YOUR BEST'],
    ['fog', 'c=15&gm=2&g=1&best=15', '3 CORNERS FROM THE FOG'], ['snow', 'c=33&gm=2&g=3&best=33', '3 CORNERS FROM THE SNOW'], ['storm', 'c=63&g=6&best=63', '1 CORNER FROM THE STORM'], ['tunnel', 'c=147&gm=4&g=13&best=147', '10 CORNERS FROM THE TUNNEL']];
  const NONE = [['newbest', 'c=34&gm=2&g=3&best=33&nb=1', 'REACHED THE NEON FOG'], ['refused', 'c=34&g=3&best=36&rjw=thumb', 'REACHED THE NEON FOG'], ['hint', 'c=9&g=0&best=11&e=200', ''], ['match', 'c=34&g=3&best=36&mode=match', 'REACHED THE NEON FOG'], ['owned', 'c=52&gm=7&g=4&best=90&own=card-goldrush', 'REACHED THE SNOW'], ['unknown', 'c=52&gm=7&g=4&best=90', 'REACHED THE SNOW'], ['corrected', 'c=34&g=3&best=36&srv=80', 'REACHED THE NEON FOG']];
  const read = t => t.p.evaluate(() => { const q = s => document.querySelector(s), l = q('.sw-ec-reach'), r = l.getBoundingClientRect(), e = q('.sw-fin .sw-ec'), f = q('.sw-final .final'), bar = q('.sw-final .final-bar').getBoundingClientRect(), k = q('.sw-ec-sk'), kr = k.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(l); const gr = g.getBoundingClientRect(), cs = getComputedStyle(l), rt = e => { const q = document.createRange(); q.selectNodeContents(e); return q.getBoundingClientRect(); }, pf = rt(q('.sw-ec-pf')), sr = rt(k), be = rt(q('.sw-ec-best'));
    return { airUp: gr.top - Math.max(pf.bottom, k.textContent ? sr.bottom : 0), airDn: be.top - gr.bottom, one: Math.abs(pf.top - sr.top) < 2, sL: Math.min(pf.left, sr.left), sR: innerWidth - Math.max(pf.right, sr.right), dot: getComputedStyle(k, '::before').content, t: l.textContent, sk: k.textContent, skIn: kr.left >= 0 && kr.right <= innerWidth && k.scrollWidth <= k.clientWidth + 1, close: l.classList.contains('is-close'), lines: g.getClientRects().length, l: Math.round(gr.left), r: Math.round(innerWidth - gr.right), h: Math.round(e.getBoundingClientRect().height * 10) / 10, fs: cs.fontSize, fw: cs.fontWeight, col: cs.color, over: f.scrollHeight - f.clientHeight, bar: bar.bottom <= innerHeight, lh: r.height }; });
  for (const [w, h] of [[390, 844], [375, 667]]) {
    const at = async (n, q, look) => { const t = await open(`${P}${q}${S}&look=${look}`, { w, h, dpr: 3 }); await waitFor(t.p, "document.body.dataset.ready === '1'", 30000); const c = await read(t); await snap(t, `close-${w}-${n}-${look}`); return [t, c]; };
    const [t0, base] = await at('reached', 'c=34&g=3&best=90', 'night'); await t0.close();
    ok(base.t === 'REACHED THE NEON FOG' && base.sk === 'STREAK 14 · YOUR LONGEST' && base.skIn, `CLOSE ${w}: nothing near — "${base.t}" · "${base.sk}"`);
    for (const [n, q, say] of LINES) {
      const look = LINES.findIndex(x => x[0] === n) % 2 ? 'day' : 'night', [t, c] = await at(n, q, look);
      ok(c.t === say && c.close && c.lines === 1 && c.l >= 8 && c.r >= 8, `CLOSE ${w} ${look}: "${c.t}" — one line, ${c.l} / ${c.r} px of air`);
      ok(c.h <= base.h + 0.6 && c.bar && c.over <= base.over, `CLOSE ${w} ${n}: the card no taller (${c.h} · REACHED's ${base.h}), the bar on the screen`);
      ok(c.airUp >= 8 && c.airDn >= 8, `CLOSE ${w} ${n}: ${c.airUp.toFixed(1)} px of air over it, ${c.airDn.toFixed(1)} under`);
      ok(c.fs === (w <= 375 ? '14px' : '15px') && c.fw === '900' && c.col === 'rgb(255, 255, 255)', `CLOSE ${w} ${n}: ${c.fs} · ${c.fw} · ${c.col}`);
      noErrors(t, `CLOSE ${w} ${n}`); await t.close();
    }
    // U2 — "12 PERFECTS · STREAK 14" on one line (not the longest); with YOUR LONGEST two, as before
    ok(!base.one, `CLOSE ${w}: … · YOUR LONGEST keeps its own line`);
    for (const [n, q] of [['one', 'c=52&gm=6&g=4&best=90&own=none'], ['one-wide', 'c=128&g=11&best=130']]) {
      const [t, c] = await at(n, `${q}&s=${n === 'one' ? 14 : 114}&long=200&x=`, 'night');
      ok(c.one && /·/.test(c.dot) && c.sL >= 12 && c.sR >= 12 && c.airUp >= 8 && c.airDn >= 8, `CLOSE ${w} ${n}: PERFECTS · ${c.sk} on ONE line (${c.sL.toFixed(0)} / ${c.sR.toFixed(0)} px at its sides), ${c.airUp.toFixed(1)} + ${c.airDn.toFixed(1)} px of air`);
      ok(c.h <= (w === 375 ? 148.3 : 219.5) && c.bar, `CLOSE ${w} ${n}: the card no taller than before U2 (${c.h})`); await t.close();
    }
    if (w === 390) for (const [n, q, say] of NONE) { const [t, c] = await at(n, q, 'night'); ok(c.t === say && !c.close, `CLOSE: ${n} — never (the line: "${c.t}")`); if (n === 'match') ok(c.sk === 'BEST STREAK 14', `a match's streak as it was: "${c.sk}"`); await t.close(); }
  }
}

if (want('cards')) {
  for (const [name, lv] of [['WWWWWWWWWWWW', 100], ['MAXIMILIANOS', 100], ['AMBER', 12]]) {
    const t = await open(`tests/integration/fullcard-preview.html?cards=card-goldrush,card-shakedown,card-endofline&strip=1&name=${name}&lv=${lv}`, { w: 390, h: 1400, dpr: 3 });
    ok(await waitFor(t.p, "document.querySelectorAll('.vl-strip').length >= 3", 20000), `CARDS ${name}: the three slim strips + the full cards`);
    await sleep(1500);
    const r = await t.p.evaluate(() => [...document.querySelectorAll('.vl-strip')].slice(0, 3).map(s => {
      const R = s.getBoundingClientRect(), pl = s.querySelector('.vl-plate'), P = pl ? pl.getBoundingClientRect() : null, bg = getComputedStyle(s.querySelector('.vl-mat')).backgroundImage;
      return { w: R.width, plateR: P ? (P.right - R.left) / R.width : 0, nameFits: !!pl && [...pl.querySelectorAll('*')].every(e => e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).textOverflow === 'ellipsis'), art: /assets\/vault\/sw\//.test(bg) };
    }));
    const { HERO } = await import('../../js/vault/hero.js');
    r.forEach((x, i) => {
      const id = ['card-goldrush', 'card-shakedown', 'card-endofline'][i], hb = HERO[id][0];
      ok(x.art, `CARDS ${name} ${id}: its art on the strip`);
      ok(x.plateR <= hb[0] + 0.01, `CARDS ${name} ${id}: the name's plate ends before the car (${x.plateR.toFixed(3)} ≤ ${hb[0].toFixed(3)})`);
    });
    await snap(t, `cards-390-${name}`);
    noErrors(t, `CARDS ${name}`);
    await t.close();
  }
}

await b.close();
console.log(`\n${checks - fails.length} / ${checks} OK${fails.length ? `\nFAILED:\n  ${fails.join('\n  ')}` : ''}`);
process.exit(fails.length ? 1 : 0);
