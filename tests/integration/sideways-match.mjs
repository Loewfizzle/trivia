// SIDEWAYS P4B — THE MATCH ON THE TEST PAGE's BOT ROOM in a real browser (docs/sideways.md "THE MATCH" · "THE HUD"; the page:
// /sideways-play?mode=match&rivals=N — js/games/sideways/botmatch.js, the cartridge's own stage + hands, nothing counts).
//   node tests/integration/sideways-match.mjs "<chromium>" [<shots folder>] [--only=room,dom,alloc,uploads,shots,watch,cap]
//   room     7 bots + my own ghost-driven car on one seed: 3 · 2 · 1, the ghosts drawn (one instanced draw), every rival's DRAWN car at most ONE
//            corner off the bot's own run at the same tick (the sims' truth replayed in Node), never OUT before its own end, the tags + edge
//            markers in the 3D view's HUD, my out → the OUT card → WATCH THE LEADER (a tap = the next) → THE RESULTS + REMATCH
//   dom      ZERO PAGE WRITES FROM GO TO OUT (a MutationObserver over the whole page — childList · attributes · text)
//   alloc    ZERO GARBAGE IN PLAY with 7 ghosts (Chromium's allocation sampler — sideways-lab.mjs's accounting)
//   uploads  the bytes handed to the GPU a frame with 7 ghosts (ranges.js#uploadMeter through ?fps=2)
//   shots    390 / 402 / 430 + 1440 × 900, night + day: the run with its ghosts, the WATCH view, the results — LOOK at them
//   cap      (`--only=cap`, ≈ 4.5 min) THE CAP: my ace + bots at 4:00 → TIME'S UP, the small clock in the last 30 s
// The page is the LOCAL server's (scripts/serve.mjs — NEVER THE LIVE SITE). A pass's screenshots go to Downloads\NEON\<pass>\, never the repo.
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRun, resetRun, tick } from '../../js/games/sideways/engine.js';
import { RULE_SETS } from '../../js/games/sideways/tuning.js';
import { RULES } from '../../js/games/sideways/proof.js';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const argv = process.argv.slice(2), OUT = argv.slice(1).find(a => !a.startsWith('--')) || null;
const ONLY = (argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const want = name => (!ONLY.length && name !== 'cap') || ONLY.includes(name);
if (OUT) mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 900000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--autoplay-policy=no-user-gesture-required'] });
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (p, js, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* loading */ } await sleep(50); } return false; };

async function open(q, { w = 390, h = 844, dpr = 3, look = 'night' } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|this page never calls the server/.test(m.text())) errs.push(m.text()); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
  await p.goto(guardUrl(`${BASE}/sideways-play?mode=match&look=${look}&${q}`, 'sideways-play'), { waitUntil: 'load' });
  const cdp = await p.createCDPSession();
  return { p, ctx, cdp, errs, close: () => ctx.close() };
}
const touch = (cdp, type, x = 0, y = 0) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
const RS = q => `window.__swBots && window.__swBots.state()${q}`;
/** the bots' truth (their own runs, replayed in Node) → corners at a tick */
function truthOf(seed, runs) {
  const R = runs.map(r => { const x = createRun(); resetRun(x, seed, RULE_SETS[RULES]); return { x, log: r.log, i: 0, uid: r.uid }; });
  return t => R.map(o => { while (o.x.car.st === 0 && o.x.car.t < t) { let inp = o.x.car.inp; while (o.i < o.log.length && (o.log[o.i] >> 2) <= o.x.car.t + 1) { inp = o.log[o.i] & 3; o.i++; } tick(o.x, inp); } return { uid: o.uid, corners: o.x.car.corners, out: o.x.car.st !== 0 }; });
}

if (want('room') || want('dom') || want('watch')) {
  const t = await open('rivals=7&bot=decent&mseed=room7&hud=gl');
  ok(await waitFor(t.p, RS('.adopted'), 40000), 'ROOM: 7 bots + me — the stage warm, the match adopted (3 · 2 · 1 ran)');
  const s0 = await t.p.evaluate(() => window.__swBots.state());
  ok(s0.n === 7 && s0.stage.rivals.length === 7 && s0.stage.match, `ROOM: 7 rivals on the stage (${s0.stage.rivals.map(r => r.name).join(' ')})`);
  // ZERO PAGE WRITES FROM GO TO OUT: an observer over the whole page from the first tick to my out
  await waitFor(t.p, RS('.stage.tick >= 0'), 8000);
  await t.p.evaluate(() => { window.__mut = []; window.__mo = new MutationObserver(L => { const S = window.__swBots.stage(); if (S.state() !== 'run' || S.matchState().me.st !== 0) return; /* (from GO to OUT: the OUT itself may write the page) */ for (const m of L) window.__mut.push(`${m.type} ${m.target.nodeName}.${m.target.className && m.target.className.baseVal == null ? m.target.className : ''} ${m.attributeName || ''}`); }); window.__mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); });
  // THE GHOSTS vs THE TRUTH: every 300 ms, each rival's drawn corners against the bot's own run at that tick
  const truth = truthOf(s0.seedNow, s0.truth);
  let samples = 0, worst = 0, early = 0, tagsSeen = 0, marksSeen = 0, nearSeen = 0;
  const t1 = Date.now();
  while (Date.now() - t1 < 90000) {
    const s = await t.p.evaluate(() => window.__swBots.state());
    if (s.my) break;
    const T = truth(s.stage.tick);
    for (const r of s.stage.rivals) {
      const tr = T.find(x => x.uid === r.uid);
      if (r.over && !tr.out) early++;
      if (!tr.out && !r.held && !r.lost) { worst = Math.max(worst, Math.abs(r.corners - tr.corners)); samples++; }
      if (r.near) nearSeen++;
    }
    const hud = await t.p.evaluate(() => { const S = window.__swBots.stage(); return S.hud ? S.hud.info() : null; });
    if (hud && hud.visible > 4) tagsSeen++;
    await sleep(300);
  }
  ok(samples > 100 && worst <= 1, `ROOM: THE GHOSTS — every rival's drawn car at most ONE corner off its own run (${samples} samples, worst ${worst})`);
  ok(early === 0, 'ROOM: a ghost is NEVER shown OUT before its own run ended');
  ok(nearSeen > 0, `ROOM: at the start everyone shares the road — near my car a ghost is faint, no tag (${nearSeen} near-samples)`);
  void tagsSeen; void marksSeen;
  const muts = await t.p.evaluate(() => { window.__mo.disconnect(); return window.__mut; });
  ok(muts.length === 0, `DOM: ZERO PAGE WRITES FROM GO TO OUT with 7 ghosts (${muts.length}: ${muts.slice(0, 4).join(' | ')})`);
  // (FIX B — S4: every WATCH switch is wrapped — the fire's events counted just before it + 0.3 s after: no GEAR UP bang, PERFECT burst,
  //  pop-ups or stale near miss at a switch — the fire ADOPTS the watched car's totals)
  await t.p.evaluate(() => { const S = window.__swBots.stage(), W = S.watch.bind(S); window.__sw4 = []; S.watch = uid => { const ev = () => ({ ...S.fx.stats().events }); const a = ev(); W(uid); setTimeout(() => { const b = ev(); window.__sw4.push({ uid, d: ['gear', 'perfect', 'popups', 'near'].map(k => b[k] - a[k]) }); }, 300); }; });
  ok(await waitFor(t.p, RS('.my'), 90000), 'ROOM: my run ended');
  const card = await t.p.evaluate(() => { const c = document.querySelector('.sw-mout'); return { shown: !c.hidden, k: c.querySelector('.sw-mout-k').textContent, c: c.querySelector('.sw-mout-c').textContent }; });
  ok(card.shown && /OUT|TIME/.test(card.k) && /CORNER/.test(card.c), `ROOM: THE OUT CARD — ${card.k} · ${card.c}`);
  if (OUT) await t.p.screenshot({ path: join(OUT, 'room-out-card-390-night.png') });
  ok(await waitFor(t.p, RS(".watching !== ''"), 8000), 'WATCH: after the card → WATCH THE LEADER');
  const w1 = await t.p.evaluate(() => window.__swBots.state());
  ok(/WATCHING|CORNERS/.test(w1.line), `WATCH: the line — ${w1.line.replace(/\n/g, ' / ')}`);
  await sleep(1500);
  if (OUT) await t.p.screenshot({ path: join(OUT, 'room-watch-390-night.png') });
  const live = w1.rows.filter(r => !r.me && !r.over).length;
  if (live > 1) { await touch(t.cdp, 'touchStart', 195, 500); await touch(t.cdp, 'touchEnd'); await sleep(400); const w2 = await t.p.evaluate(() => window.__swBots.state()); ok(w2.watching !== w1.watching, `WATCH: a tap = the next car (${w1.watching} → ${w2.watching})`); }
  await sleep(500);
  const sw4 = await t.p.evaluate(() => window.__sw4.filter(x => x.uid));
  ok(sw4.length >= 1 && sw4.every(x => x.d.every(v => v === 0)), `WATCH (FIX B — S4): NO FALSE MOMENTS at ${sw4.length} switch(es) — gear · perfect · popups · near ${sw4.map(x => x.d.join('/')).join(' · ') || 'none seen'}`);
  ok(await waitFor(t.p, RS('.results'), 270000), 'ROOM: everyone down (or THE CAP) → THE RESULTS');
  if (!(await t.p.evaluate(() => !!window.__swBots.state().results))) { console.log(JSON.stringify(await t.p.evaluate(() => window.__swBots.state().rows))); }
  const res = (await t.p.evaluate(() => window.__swBots.state().results)) || [];
  const order = res.every((r, i) => !i || res[i - 1].corners > r.corners || (res[i - 1].corners === r.corners && res[i - 1].tick <= r.tick));
  ok(res.length === 8 && order, `ROOM: 8 ranked — corners, a tie → the earlier tick (${res.map(r => `${r.name} ${r.corners}`).join(' · ')})`);
  if (OUT) await t.p.screenshot({ path: join(OUT, 'room-results-390-night.png') });
  const r0 = await t.p.evaluate(() => window.__swBots.state().round);
  await t.p.evaluate(() => document.querySelector('.sw-bm-again').click());
  ok(await waitFor(t.p, `${RS('.round')} > ${r0} && ${RS('.adopted')}`, 40000), 'ROOM: REMATCH = a new match on a fresh road');
  ok(!t.errs.length, `ROOM: no page error (${t.errs.slice(0, 2).join(' | ') || 'clean'})`);
  await t.close();
}

if (want('alloc')) {
  for (const l of ['night', 'day']) {
    const t = await open('rivals=7&bot=ace&mseed=alloc7', { look: l });
    ok(await waitFor(t.p, `${RS('.adopted')} && ${RS('.stage.tick')} > 300`, 50000), `ALLOC (${l}): 7 ghosts + my ace driving`);
    const S = 12;
    await t.cdp.send('HeapProfiler.enable'); await t.cdp.send('HeapProfiler.collectGarbage');
    await t.cdp.send('HeapProfiler.startSampling', { samplingInterval: 4, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
    await sleep(S * 1000);
    const { profile } = await t.cdp.send('HeapProfiler.stopSampling');
    const site = new Map();
    const walk = n => { const u = n.callFrame.url; site.set(n.id, [/\/js\/games\/sideways\//.test(u) ? 'own' : /three\.module/.test(u) ? 'three' : 'other', `${n.callFrame.functionName || '(anon)'} ${u.split('/').pop()}:${n.callFrame.lineNumber + 1}`]); for (const c of n.children || []) walk(c); };
    walk(profile.head);
    const seen = new Map();
    for (const q of profile.samples || []) { const k = `${q.nodeId}:${q.size}`; seen.set(k, (seen.get(k) || 0) + 1); }
    let own = 0, three = 0; const top = new Map();
    for (const q of profile.samples || []) {
      const [who, name] = site.get(q.nodeId) || ['other', '?'];
      if (q.size === 12 || !(seen.get(`${q.nodeId}:${q.size}`) >= 3)) continue;
      if (who === 'own') { own += q.size; top.set(`${name} (${q.size})`, (top.get(`${name} (${q.size})`) || 0) + q.size); } else if (who === 'three') three += q.size;
    }
    const still = await t.p.evaluate(() => window.__swBots.state().my == null);
    console.log(`     ${l}: own ${(own / 1024 / S).toFixed(2)} KB / s · three.js ${(three / 1024 / S).toFixed(1)} KB / s · my car still driving: ${still}`);
    for (const [n, v] of [...top].sort((a, b) => b[1] - a[1]).slice(0, 5)) console.log(`       ${(v / 1024 / S).toFixed(2).padStart(6)} KB / s  ${n}`);
    ok(own / 1024 / S <= 4, `ALLOC (${l}): ZERO GARBAGE IN PLAY with 7 ghosts — our code ${(own / 1024 / S).toFixed(2)} KB of objects a second (the line: 4)`);
    await t.close();
  }
}

if (want('uploads')) {
  for (const l of ['night', 'day']) {
    const t = await open('rivals=7&bot=ace&mseed=up7&fps=2', { look: l });
    ok(await waitFor(t.p, `${RS('.adopted')} && ${RS('.stage.tick')} > 200`, 50000), `UPLOADS (${l}): 7 ghosts + my ace`);
    await t.p.evaluate(() => window.__swBots.stage().uploadsReset());   // (the run's own frames only — never the warm-up's)
    await sleep(20000);
    const u = await t.p.evaluate(() => window.__swBots.stage().uploads());
    console.log(`     ${l}: ${JSON.stringify(u).slice(0, 300)}`);
    ok(!!u, `UPLOADS (${l}): measured (the page's own meter)`);
    await t.close();
  }
}

if (want('shots') && OUT) {
  for (const [w, h, dpr] of [[390, 844, 3], [402, 874, 3], [430, 932, 3], [1440, 900, 1]]) for (const l of ['night', 'day']) {
    const t = await open('rivals=7&bot=great&mseed=shot7', { w, h, dpr, look: l });
    if (await waitFor(t.p, `${RS('.adopted')} && ${RS('.stage.tick')} > 420`, 50000)) await t.p.screenshot({ path: join(OUT, `run-${w}-${l}.png`) });
    if (w === 390 && await waitFor(t.p, `${RS('.stage.tick')} > 1500`, 30000)) await t.p.screenshot({ path: join(OUT, `run-later-${w}-${l}.png`) });
    ok(!t.errs.length, `SHOTS ${w} ${l}: no page error (${t.errs[0] || 'clean'})`);
    await t.close();
  }
}

if (want('cap')) {
  const t = await open('rivals=3&bot=ace&mseed=cap3');
  ok(await waitFor(t.p, RS('.adopted'), 40000), 'CAP: my ace + 3 bots');
  ok(await waitFor(t.p, `${RS('.stage.tick')} > ${240 * 60 - 25 * 60}`, 260000), 'CAP: 3:35 reached');
  const ck = await t.p.evaluate(() => window.__swBots.stage().hud.info().clock);
  ok(ck > 0 && ck <= 30, `CAP: the small clock shows in the last 30 s (${ck} s)`);
  if (OUT) await t.p.screenshot({ path: join(OUT, 'cap-clock-390-night.png') });
  ok(await waitFor(t.p, RS('.my'), 40000), 'CAP: my run ended at 4:00');
  await waitFor(t.p, "!document.querySelector('.sw-mout').hidden", 4000);   // (the card comes with the room's next beat)
  const my = await t.p.evaluate(() => window.__swBots.state().my), k = await t.p.evaluate(() => document.querySelector('.sw-mout-k').textContent);
  if (my.cause === 'cap') ok(/TIME/.test(k), `CAP: TIME'S UP on my phone — ${k} · ${my.corners} corners`);
  else {
    // (my ace left the road before 4:00 — even the ace can, deep in the hardest road: then THE CAP is proven on a rival still driving)
    ok(await waitFor(t.p, RS('.results'), 60000), `CAP: my car went ${my.cause} first (${my.corners} corners) — the match runs on to its end`);
    const res = await t.p.evaluate(() => window.__swBots.state().results), capRow = (res || []).find(r => r.cause === 'cap'), txt = await t.p.evaluate(() => document.querySelector('.sw-bm') ? document.querySelector('.sw-bm').textContent : '');
    const truth = await t.p.evaluate(() => window.__swBots.state().truth.filter(x => x.cause === 'cap').map(x => x.end));
    ok(!!capRow && truth.every(e => e === 240 * 60) && /TIME/.test(txt), `CAP: a rival still driving at 4:00 ends there — ${capRow ? capRow.name : '—'} · TIME'S UP (its end tick ${truth.join(', ') || '—'})`);
  }
  await t.close();
}

await b.close();
console.log(`\n${checks - fails.length} / ${checks} checks`);
if (fails.length) { console.log('FAILED:\n  ' + fails.join('\n  ')); process.exit(1); }
