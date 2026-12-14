// THE BOUNCER B1 — THE LAB in a real browser (docs/bouncer.md "THE PROOFS"; the page: /bouncer-lab — js/games/bouncer/lab.js).
//   node tests/integration/bouncer-lab.mjs "<chromium>" [<shots folder>] [--only=load,cards,input,run,replay,layout,shots,speed,alloc,webkit] [--secs=20]
// The page is the LOCAL server's (a plain scripts/serve.mjs — no emulators: NEVER THE LIVE SITE). A pass's screenshots go to
// Downloads\NEON\<pass>\, never the repo.
//   load    the page opens; it asks NOTHING of a server (no /api, no database, no socket — the request list); the LAB tab, the panel
//   cards   HOW TO PLAY (OK + "Don't show again", kept on the device) → TONIGHT (the house rule) → BANNED TONIGHT's 2 s → the door
//   input   A REAL THUMB (CDP touches): the LEFT half = TURN AWAY, the RIGHT half = LET IN; the call lands on the next tick and is drawn
//           in the next frame (the page's own PRESS → DRAWN stopwatch); THE LOCK holds a double tap; the buzzer drops a tap; a strike
//   run     an oracle with a real thumb works the door, then misses three: the end card; THE REPLAY LINE green; the log replays in Node
//   replay  the run's ONE string pasted into a fresh page plays back to the same score
//   layout  390 / 402 / 430 upright: the rope guest ≈ 60 % of the height, nothing a guest wears reaches the sign, the next guest reads
//           behind, the HUD / the sign / the labels never overlap, every card inside the screen
//   shots   every screen at 390 / 402 / 430 + 1440 × 900 (the fresh-eyes reviewer judges these)
//   speed   a 4× CPU throttle, a bot at the door on the busiest night: fps, frame p95 / p99, late frames
//   alloc   ZERO GARBAGE IN PLAY: Chromium's allocation sampler — the objects the lab's own code makes a second
//   webkit  (Playwright's WebKit when it is installed — the iPhone's engine) the page, real taps, a run, the same hash in Node
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { replay } from '../../js/games/bouncer/engine.js';
import { tuneOf } from '../../js/games/bouncer/engine.js';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const argv = process.argv.slice(2), OUT = argv.slice(1).find(a => !a.startsWith('--')) || null;
const ONLY = (argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const SECS = Number((argv.find(a => a.startsWith('--secs=')) || '').slice(7)) || 20;
const want = name => !ONLY.length || ONLY.includes(name);
if (OUT) mkdirSync(OUT, { recursive: true });
// (a run that MEASURES — speed / alloc asked for by name — takes the machine's TIMING lock: kit/run-lock.mjs)
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, timing: ONLY.includes('speed') || ONLY.includes('alloc'), args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (p, js, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* loading */ } await sleep(30); } return false; };
const READY = "!!window.__bn && window.__bn.state !== 'boot' && window.__bn.view.info().u > 1";
const SIZES = [[390, 844], [402, 874], [430, 932]];

async function open(q = '', { w = 390, h = 844, dpr = 2, how = false } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], logs = [], reqs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`${m.type()}: ${m.text()}`); });
  p.on('request', r => reqs.push(`${r.method()} ${r.url()}`));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
  if (!how) await p.evaluateOnNewDocument(() => { try { localStorage.setItem('bn:how:off', '1'); } catch { /* */ } });   // (a phone that has seen HOW TO PLAY)
  await p.goto(guardUrl(`${BASE}/bouncer-lab${q ? `?${q}` : ''}`, 'bouncer-lab'), { waitUntil: 'load' });
  const cdp = await p.createCDPSession();
  return { p, ctx, cdp, errs, logs, reqs, w, h, close: () => ctx.close() };
}
const touch = (cdp, type, x = 0, y = 0) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [] : [{ x, y, id: 1 }] });
const tap = async (t, x, y) => { await touch(t.cdp, 'touchStart', x, y); await touch(t.cdp, 'touchEnd'); };
const tapEl = async (t, sel) => { const r = await t.p.evaluate(s => { const q = document.querySelector(s).getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, sel); await tap(t, r[0], r[1]); };
const noErrors = (t, name) => ok(!t.errs.length && !t.logs.some(l => /^error/.test(l) && !/favicon/.test(l)), `${name}: no page error (${[...t.errs, ...t.logs.filter(l => /^error/.test(l))].slice(0, 2).join(' | ') || 'clean'})`);
const snap = async (t, name) => { if (OUT) await t.p.screenshot({ path: join(OUT, `${name}.png`) }); };
const st = p => p.evaluate(() => { const s = window.__bn, R = s.R; return { state: s.state, t: R.t, ph: R.ph, i: R.i, n: R.n, score: R.score, strikes: R.strikes, streak: R.streak, ln: R.ln, rule: R.rule, ci: R.ci, queue: s.queue(), paused: s.paused }; });
/** the oracle's eyes (the page's own verdict) + "the door takes calls now" */
const eyes = p => p.evaluate(async () => { const N = await import('/js/games/bouncer/night.js'), E = await import('/js/games/bouncer/engine.js'); window.__right = () => N.verdict(window.__bn.R.N, window.__bn.R.i, window.__bn.R.rule); window.__can = () => window.__bn.state === 'run' && E.canCall(window.__bn.R); });
const sideX = (t, right) => (right ? t.w * 0.8 : t.w * 0.2);
/** hold the run still at a moment (the page's own freeze) */
const holdAt = (p, body) => p.evaluate(`window.__bn.hold = R => (${body})`);
const toDoor = async t => { await tapEl(t, '.bn-night .final-bar'); return waitFor(t.p, "window.__bn.state === 'run'"); };

if (want('load')) {
  const t = await open('seed=7');
  ok(await waitFor(t.p, READY), 'LOAD: the lab is up');
  const d = await t.p.evaluate(() => ({
    robots: document.querySelector('meta[name=robots]').content, state: window.__bn.state, links: document.querySelectorAll('a:not(.bn-sw)').length,
    panel: document.querySelector('.bn-panel').hidden, tab: (() => { const r = document.querySelector('.bn-tab').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })(),
    touchAction: getComputedStyle(document.querySelector('.bn-stage')).touchAction, select: getComputedStyle(document.querySelector('.bn-stage')).userSelect || getComputedStyle(document.querySelector('.bn-stage')).webkitUserSelect,
    viewport: document.querySelector('meta[name=viewport]').content, look: document.body.dataset.look || '', canv: [...document.querySelectorAll('.bn-stage canvas')].map(c => c.className),
    night: !document.querySelector('.bn-night').hidden && document.querySelector('.bn-night').textContent, info: window.__bn.view.info(),
  }));
  ok(d.robots === 'noindex, nofollow' && d.links === 0, 'LOAD: noindex, nofollow; the page links to nothing but its own switches');
  ok(d.state === 'night' && /TONIGHT/.test(d.night) && /THE HOUSE RULE/.test(d.night) && /OPEN THE DOOR/.test(d.night), 'LOAD: a phone that knows the game lands on TONIGHT (the weather, the props, THE HOUSE RULE, OPEN THE DOOR)');
  ok(d.panel && d.tab[0] === 0 && d.tab[1] === 0 && d.tab[2] >= 44 && d.tab[3] >= 44, `LOAD: the LAB tab is the top-left corner (${d.tab[2]} × ${d.tab[3]} pt of touch); THE PANEL IS CLOSED`);
  ok(d.touchAction === 'none' && d.select === 'none' && !/user-scalable/.test(d.viewport), `LOAD: the stage — touch-action ${d.touchAction}, user-select ${d.select}; the viewport keeps its zoom meta`);
  ok(d.canv.join() === 'bn-bg,bn-line,bn-sign-c' && d.info.dpr === 2 && d.info.w === 780 && d.info.h === 1688, `LOAD: three canvases (the street · the line · the sign's icons), ${d.info.w} × ${d.info.h} @${d.info.dpr}`);
  // ZERO SERVER CALLS: every request is this site's own file or a font
  const site = new URL(BASE).host, bad = t.reqs.filter(r => { const u = new URL(r.split(' ')[1]); return !r.startsWith('GET') || /\/api\//.test(u.pathname) || /firebase|googleapis\.com\/(?!css2)|gstatic\.com\/firebasejs/.test(u.href) || (u.host !== site && !/fonts\.(googleapis|gstatic)\.com/.test(u.host)); });
  ok(bad.length === 0 && t.reqs.length >= 10, `LOAD: ZERO SERVER CALLS — ${t.reqs.length} requests, all this site's own files + the fonts (${bad.slice(0, 2).join(' | ') || 'none else'})`);
  const mods = t.reqs.filter(r => /\/js\//.test(r)).map(r => new URL(r.split(' ')[1]).pathname).sort();
  ok(mods.join() === ['/js/audio/settings.js', '/js/games/bouncer/bot.js', '/js/games/bouncer/engine.js', '/js/games/bouncer/lab.js', '/js/games/bouncer/night.js', '/js/games/bouncer/tuning.js', '/js/games/bouncer/view.js', '/js/games/lightsout/rng.js', '/js/ui/dom.js'].join(), `LOAD: nine modules, no more (${mods.length}) — no firebase.js, no app shell`);
  await tapEl(t, '.bn-tab'); await sleep(300);
  const pn = await t.p.evaluate(() => ({ hidden: document.querySelector('.bn-panel').hidden, text: document.querySelector('.bn-panel').textContent, state: window.__bn.state, sw: [...document.querySelectorAll('.bn-sw')].map(a => a.getBoundingClientRect().height) }));
  ok(!pn.hidden && pn.state === 'night', 'PANEL: a tap on the tab opens it — and starts no run');
  ok(/fps \d/.test(pn.text) && /frame p95/.test(pn.text) && /p99/.test(pn.text) && /over 20 ms/.test(pn.text) && /PRESS → DRAWN/.test(pn.text) && /seed 7 \(\?seed=\)/.test(pn.text) && /THE REPLAY LINE/.test(pn.text), 'PANEL: THE FEEL METER — fps, frame p95 / p99, frames over 20 ms, PRESS → DRAWN, the seed, THE REPLAY LINE');
  ok(/FORCE A HOUSE RULE/.test(pn.text) && /FORCE A PROP FAMILY/.test(pn.text) && /JUMP TO A RULE LAYER/.test(pn.text) && /SPEED ×/.test(pn.text) && pn.sw.length >= 30 && pn.sw.every(x => x >= 40), `PANEL: the seed, FORCE a house rule, FORCE a prop family, JUMP to a rule layer, speed × (${pn.sw.length} switches, each ≥ 40 pt)`);
  await snap(t, 'panel-390');
  noErrors(t, 'LOAD');
  await t.close();
  // the switches reach the engine
  const f = await open('seed=7&house=pairs&family=jacket&layer=3&speed=150&clock=1');
  ok(await waitFor(f.p, READY), 'SWITCHES: the page');
  const c = await f.p.evaluate(() => { const s = window.__bn, N = s.R.N; return { house: N.house, family: N.family, from: s.conf.T.from, speed: s.conf.T.speedPct, mode: s.conf.mode, i: s.R.i, mark: document.querySelector('.bn-sign-m').textContent, words: document.querySelector('.bn-sign-w').textContent }; });
  ok(c.house === 1 && c.family === 2 && c.speed === 150 && c.mode === 1 && c.from >= 20 && c.i === c.from && c.mark === '2' && c.words.length > 3, `SWITCHES: ?house=pairs&family=jacket&layer=3&speed=150&clock=1 → PAIRS ALL NIGHT on JACKET NIGHT, from guest ${c.from}, 150 %, the match clock; the sign's mark "${c.mark}"`);
  await f.close();
}

if (want('cards')) {
  // a first-ever visit: HOW TO PLAY
  const t = await open('seed=11', { how: true });
  ok(await waitFor(t.p, READY), 'CARDS: the lab (a first-ever visit)');
  const how = await t.p.evaluate(() => { const c = document.querySelector('.bn-how'), r = c.getBoundingClientRect(), box = c.querySelector('input').getBoundingClientRect(), lab = c.querySelector('label').getBoundingClientRect(); return { state: window.__bn.state, text: c.textContent, r: [r.left, r.top, r.right, r.bottom], rows: c.querySelectorAll('.bn-how-row').length, pics: c.querySelectorAll('.bn-how-pic').length, lab: lab.height, font: parseFloat(getComputedStyle(c.querySelector('label')).fontSize), box: box.width }; });
  ok(how.state === 'how' && how.rows === 4 && how.pics === 4 && /TAP A HALF/.test(how.text) && /THE SIGN IS THE RULE/.test(how.text) && /THE GOLD STAR/.test(how.text) && /REMEMBER THE TROUBLEMAKER/.test(how.text) && /3 STRIKES/.test(how.text), 'HOW TO PLAY: four picture rows — the halves, the sign, the VIP star, remember the troublemaker — + three strikes');
  ok(/Don’t show again/.test(how.text) && how.lab >= 44 && how.font >= 16 && how.r[0] >= 0 && how.r[1] >= 0 && how.r[2] <= 390 && how.r[3] <= 844, `HOW TO PLAY: OK + "Don't show again" (${how.lab} pt of touch, ${how.font} px); the card is inside the screen`);
  await snap(t, 'how-390');
  await tapEl(t, '.bn-how .final-bar');
  ok(await waitFor(t.p, "window.__bn.state === 'night'") && await t.p.evaluate(() => localStorage.getItem('bn:how:off')) === null, 'HOW TO PLAY: OK without the box → TONIGHT; nothing kept (it shows again next time)');
  await t.close();
  const u = await open('seed=11', { how: true });
  await waitFor(u.p, READY);
  await tapEl(u, '.bn-how-skip input'); await tapEl(u, '.bn-how .final-bar');
  ok(await waitFor(u.p, "window.__bn.state === 'night'") && await u.p.evaluate(() => localStorage.getItem('bn:how:off')) === '1', 'HOW TO PLAY: the box ticked + OK → kept on this device');
  await u.p.reload({ waitUntil: 'load' });
  ok(await waitFor(u.p, READY) && (await st(u.p)).state === 'night', 'HOW TO PLAY: the next visit starts at TONIGHT');
  // TONIGHT → the door: BANNED TONIGHT for 2 s, no tap counts in it, then the line walks
  const n = await u.p.evaluate(() => { const c = document.querySelector('.bn-night'), N = window.__bn.R.N; return { text: c.textContent, house: N.house, nban: N.nban, mark: c.querySelector('.bn-night-mark').textContent, ph: window.__bn.R.ph }; });
  ok(n.house >= 1 && n.mark.length >= 1 && /THE WEATHER/.test(n.text) && /RULES ARE ABOUT/.test(n.text) && /NIGHT/.test(n.text), `TONIGHT: the weather · the props the rules read · THE HOUSE RULE with its mark "${n.mark}"`);
  await snap(u, 'night-390');
  ok(await toDoor(u), 'TONIGHT: OPEN THE DOOR');
  await sleep(500);
  const ban = await u.p.evaluate(() => { const el = document.querySelector('.bn-banned'); return { hidden: el.hidden, text: el.textContent, ph: window.__bn.R.ph, t: window.__bn.R.t }; });
  ok(!ban.hidden && ban.ph === 0 && /BANNED TONIGHT/.test(ban.text) && /ALWAYS TURN THEM AWAY/.test(ban.text) && / \+ /.test(ban.text), `BANNED TONIGHT: the troublemaker is up — "${ban.text.replace(/BANNED TONIGHT|REMEMBER.*/g, '').trim()}" (TWO traits)`);
  await snap(u, 'banned-390');
  await tap(u, 300, 500); await tap(u, 90, 500);
  ok(await waitFor(u.p, 'window.__bn.R.ph === 1 || window.__bn.R.ph === 2') && await u.p.evaluate(() => window.__bn.R.t >= 120 && window.__bn.R.ln === 0 && window.__bn.R.strikes === 0 && document.querySelector('.bn-banned').hidden), 'BANNED TONIGHT: 2 s, a tap in it does nothing, then it is gone for the whole run');
  noErrors(u, 'CARDS');
  await u.close();
}

if (want('input')) {
  const t = await open('seed=21&house=plain');
  ok(await waitFor(t.p, READY) && await toDoor(t), 'INPUT: the door is open');
  await eyes(t.p);
  ok(await waitFor(t.p, 'window.__can()'), 'INPUT: a guest can be called');
  // six right calls by a REAL THUMB, each on its own half
  const sides = [];
  for (let k = 0; k < 6; k++) {
    await waitFor(t.p, 'window.__can() && window.__bn.queue() === 0');
    const a = await st(t.p), right = await t.p.evaluate(() => window.__right());
    await tap(t, sideX(t, right), 600);
    ok(await waitFor(t.p, `window.__bn.R.ln === ${a.ln + 1}`, 4000), `INPUT: tap ${k + 1} on the ${right ? 'RIGHT' : 'LEFT'} half = ${right ? 'LET IN' : 'TURN AWAY'}`);
    const c = await st(t.p), log = await t.p.evaluate(() => [...window.__bn.R.log.subarray(window.__bn.R.ln * 3 - 3, window.__bn.R.ln * 3)]);
    sides.push(right);
    if (k === 0) ok(log[0] === a.i && log[1] === (right ? 2 : 1) && c.score > a.score && c.strikes === 0 && c.i === a.i + 1, `INPUT: the call = guest ${log[0]} · side ${log[1]} · tick ${log[2]}; the score rose, the next guest stepped up`);
  }
  ok(sides.includes(1) && sides.includes(0), 'INPUT: both halves were used');
  const m = await t.p.evaluate(() => { const x = window.__bn.readMeter(); return { pn: x.pn, fr: x.frP95, ms: x.pressP95, ev: x.evP95 }; });
  console.log(`     PRESS → DRAWN: p95 ${m.fr} frame / ${m.ms.toFixed(1)} ms (from the page hearing the press) · from the touch's own stamp ${m.ev.toFixed(1)} ms · ${m.pn} taps`);
  ok(m.pn >= 6 && m.fr <= 2 && m.ms <= 34, `INPUT: PRESS → DRAWN within 2 frames (p95 ${m.fr} fr / ${m.ms.toFixed(1)} ms)`);
  // THE LOCK: two taps 40 ms apart — the second waits for the next guest's lock, it is never lost and never lands unseen
  await waitFor(t.p, 'window.__can() && window.__bn.queue() === 0');
  const a = await st(t.p), r1 = await t.p.evaluate(() => window.__right());
  await tap(t, sideX(t, r1), 600); await sleep(40); await tap(t, sideX(t, r1), 600);
  ok(await waitFor(t.p, `window.__bn.R.ln >= ${a.ln + 2} || window.__bn.R.strikes > 0`, 4000), 'THE LOCK: the second tap of a double tap is a call too');
  const lg = await t.p.evaluate(() => [...window.__bn.R.log.subarray(window.__bn.R.ln * 3 - 6, window.__bn.R.ln * 3)]);
  ok(lg[5] - lg[2] >= 8 && lg[3] === lg[0] + 1, `THE LOCK: it waited for the next guest's lock (${lg[5] - lg[2]} ticks after the first — never under 8)`);
  // a WRONG call: a strike, the buzzer with what was missed, the line stands 0.5 s — a tap in it is dropped
  await waitFor(t.p, "window.__bn.R.ph !== 3 && window.__can() && window.__bn.queue() === 0", 8000);
  const b0 = await st(t.p), r2 = await t.p.evaluate(() => window.__right());
  await tap(t, sideX(t, !r2), 600);
  ok(await waitFor(t.p, `window.__bn.R.strikes === ${b0.strikes + 1}`, 4000), 'THE BUZZER: the wrong half = a strike');
  await tap(t, sideX(t, true), 600); await tap(t, sideX(t, false), 600);
  const bz = await t.p.evaluate(() => ({ ph: window.__bn.R.ph, i: window.__bn.R.i, t: document.querySelector('.bn-buzz-t').textContent, w: document.querySelector('.bn-buzz-w').textContent, on: [...document.querySelectorAll('.bn-strike.is-on')].length, k: document.querySelector('.bn-buzz').classList.contains('is-on'), streak: document.querySelector('.bn-mult').textContent }));
  ok(bz.ph === 3 && bz.i === b0.i && bz.t === 'WRONG CALL' && bz.w.length > 8 && bz.on === b0.strikes + 1 && bz.k && bz.streak === '×1', `THE BUZZER: the line stands, the missed guest stays — "${bz.w}"; a strike mark filled; the streak is gone`);
  await snap(t, 'buzzer-390');
  await waitFor(t.p, 'window.__bn.R.ph !== 3');
  const b1 = await st(t.p);
  ok(b1.ln === b0.ln + 1 && b1.i === b0.i + 1 && b1.queue === 0, 'THE BUZZER: the taps made in it were dropped (no call, nothing queued)');
  // TOO SLOW: nobody taps
  ok(await waitFor(t.p, `window.__bn.R.slows === 1`, 9000), 'TOO SLOW: a guest left at the rope past their window = a strike');
  const sl = await t.p.evaluate(() => ({ t: document.querySelector('.bn-buzz-t').textContent, ln: window.__bn.R.ln }));
  ok(sl.t === 'TOO SLOW' && sl.ln === b1.ln, 'TOO SLOW: the buzzer says so; no call in the log');
  // the page never scrolled, selected or zoomed
  const pg = await t.p.evaluate(() => ({ y: scrollY, sel: String(getSelection()), vv: visualViewport ? visualViewport.scale : 1 }));
  ok(pg.y === 0 && pg.sel === '' && pg.vv === 1, 'INPUT: nothing scrolled, selected or zoomed');
  noErrors(t, 'INPUT');
  await t.close();
}

if (want('run')) {
  const t = await open('seed=33');
  ok(await waitFor(t.p, READY) && await toDoor(t), 'RUN: the door is open');
  await eyes(t.p);
  // the oracle's eyes, a thumb's hands: 45 right calls, every one a real touch — through rule changes
  let made = 0; const t0 = Date.now();
  while (made < 45 && Date.now() - t0 < 120000) {
    if (!await waitFor(t.p, "window.__bn.state !== 'run' || (window.__can() && window.__bn.queue() === 0)", 15000)) break;
    const s = await st(t.p); if (s.state !== 'run') break;
    const right = await t.p.evaluate(() => window.__right());
    await tap(t, sideX(t, right), 640);
    await waitFor(t.p, `window.__bn.R.ln > ${s.ln} || window.__bn.R.ph === 4`, 3000);
    made++;
  }
  const mid = await st(t.p);
  ok(mid.state === 'run' && mid.strikes === 0 && mid.ln >= 40 && mid.ci >= 3 && mid.streak >= 40, `RUN: ${mid.ln} right calls by real touches through ${mid.ci} rule changes — no strike, the streak ${mid.streak}`);
  const hud = await t.p.evaluate(() => ({ score: document.querySelector('.bn-score').textContent, mult: document.querySelector('.bn-mult').textContent, speed: document.querySelector('.bn-speed').textContent, words: document.querySelector('.bn-sign-w').textContent, R: window.__bn.R.score, tier: window.__bn.R.tier }));
  ok(hud.score === String(hud.R) && hud.mult === '×4' && hud.speed === `SPEED ${hud.tier}` && hud.words.length > 3, `RUN: the HUD — ${hud.score} points · STREAK ${hud.mult} (THE CAP) · ${hud.speed} · the sign "${hud.words}"`);
  await snap(t, 'run-390');
  // three misses end it
  for (let k = 0; k < 3; k++) {
    if (!await waitFor(t.p, "window.__bn.state !== 'run' || (window.__bn.R.ph !== 3 && window.__can() && window.__bn.queue() === 0)", 15000)) break;
    if ((await st(t.p)).state !== 'run') break;
    const right = await t.p.evaluate(() => window.__right());
    await tap(t, sideX(t, !right), 640);
    await waitFor(t.p, `window.__bn.R.strikes > ${k} || window.__bn.state !== 'run'`, 4000);
  }
  ok(await waitFor(t.p, "window.__bn.state === 'end'", 15000), 'RUN: three strikes end the night');
  const e = await t.p.evaluate(() => { const c = document.querySelector('.bn-end'), r = c.getBoundingClientRect(); return { text: c.textContent, num: c.querySelector('.bn-end-num').textContent, last: window.__bn.last, replay: document.querySelector('.bn-replay').textContent, r: [r.left, r.top, r.right, r.bottom], best: localStorage.getItem('bn:lab:best') }; });
  ok(e.num === String(e.last.score) && /Guests let in/.test(e.text) && /Turned away/.test(e.text) && /Best streak/.test(e.text) && /The last strike: WRONG CALL/.test(e.text) && /PLAY AGAIN/.test(e.text), `THE END: the score ${e.num}, guests let in / turned away, the best streak, the cause`);
  ok(e.last.strikes === 3 && e.last.wrongs + e.last.slows === 3 && e.last.lets + e.last.aways === e.last.rights + e.last.wrongs && e.best === String(e.last.score) && e.r[0] >= 0 && e.r[3] <= 844, `THE END: the counts add up (${e.last.lets} in · ${e.last.aways} away · best streak ${e.last.best}); this browser keeps the best`);
  ok(e.last.same && /^✓ REPLAY = LIVE/.test(e.replay), `THE REPLAY LINE: green (${e.replay.slice(0, 90)}…)`);
  const cf = await t.p.evaluate(() => ({ from: window.__bn.conf.T.from, speedPct: window.__bn.conf.T.speedPct, mode: window.__bn.conf.mode, family: window.__bn.conf.family, house: window.__bn.conf.house }));
  const v = replay(33, e.last.log, { T: tuneOf({ from: cf.from, speedPct: cf.speedPct }), mode: cf.mode, family: cf.family, house: cf.house });
  ok(v.ok && v.hash === e.last.hash && v.score === e.last.score && v.endTick === e.last.endTick, `THE REPLAY: the page's log replays in Node to the same score + hash (${v.hash.toString(16)})`);
  await snap(t, 'end-390');
  // PLAY AGAIN: the same night with ?seed= — TONIGHT, then the door
  await tapEl(t, '.bn-end .final-bar');
  ok(await waitFor(t.p, "window.__bn.state === 'night'") && (await t.p.evaluate(() => window.__bn.seed)) === 33 && await toDoor(t) && (await st(t.p)).score === 0, 'PLAY AGAIN: TONIGHT again (the same night with ?seed=), a fresh run');
  noErrors(t, 'RUN');
  await t.close();
}

if (want('replay')) {
  // a bot's run → its ONE string → pasted into a fresh page → played back to the same end
  const t = await open('seed=5&bot=decent&speed=300');
  ok(await waitFor(t.p, READY) && await toDoor(t), 'REPLAY LINE: a bot works the door (at 3 × the speed)');
  ok(await waitFor(t.p, "window.__bn.state === 'end'", 120000), 'REPLAY LINE: its run ended');
  const a = await t.p.evaluate(() => ({ last: window.__bn.last, shown: document.querySelector('.bn-panel').textContent.includes(window.__bn.last.line) }));
  ok(a.last.same && /^bn1\.5\.fxhxm0r0s8c\.[LR0-9a-z]+$/.test(a.last.line) && a.shown, `REPLAY LINE: a run as ONE string (${a.last.line.length} characters: "${a.last.line.slice(0, 34)}…") — on the panel`);
  await t.close();
  const u = await open('seed=999&panel=1');
  await waitFor(u.p, READY);
  await u.p.evaluate(line => { const el = document.querySelector('.bn-line-in'); el.value = line; }, a.last.line);
  await u.p.evaluate(() => document.querySelector('.bn-go').click());
  ok(await waitFor(u.p, "window.__bn.state === 'ghost'", 5000), 'REPLAY LINE: pasted + PLAY THIS LINE BACK → it plays');
  ok(await waitFor(u.p, "window.__bn.state === 'end'", 120000), 'REPLAY LINE: the playback ended');
  const g = await u.p.evaluate(() => ({ last: window.__bn.last, replay: document.querySelector('.bn-replay').textContent }));
  ok(g.last.ghost && g.last.seed === 5 && g.last.score === a.last.score && g.last.hash === a.last.hash && g.last.endTick === a.last.endTick && /^✓/.test(g.replay), `REPLAY LINE: the same night, the same calls, the same end — ${g.last.score} points, hash ${g.last.hash.toString(16)}`);
  await u.p.evaluate(() => { document.querySelector('.bn-line-in').value = 'bn1.nonsense'; document.querySelector('.bn-go').click(); });
  ok(/not a replay line/.test(await u.p.evaluate(() => document.querySelector('.bn-replay').textContent)), 'REPLAY LINE: a broken line is refused, in words');
  noErrors(u, 'REPLAY LINE');
  await u.close();
}

if (want('layout')) {
  for (const [w, h] of SIZES) {
    const t = await open('seed=7&house=plain', { w, h });
    ok(await waitFor(t.p, READY) && await toDoor(t), `LAYOUT ${w}: the door`);
    await waitFor(t.p, 'window.__bn.R.ph === 2');
    const g = await t.p.evaluate(() => {
      const i = window.__bn.view.info(), box = s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
      return { i, sign: box('.bn-sign'), hudL: box('.bn-hud-l'), hudR: box('.bn-hud-r'), tab: box('.bn-tab'), labA: box('.bn-away .bn-lab'), labL: box('.bn-let .bn-lab'), ghostA: box('.bn-away .bn-ghost'), ghostL: box('.bn-let .bn-ghost'), words: box('.bn-sign-w'), wordsIn: document.querySelector('.bn-sign-w').scrollWidth <= document.querySelector('.bn-sign-w').clientWidth + 1 };
    });
    const { u, head, hor, signB, W, H } = g.i, vis = (H - head) / H;
    ok(vis >= 0.55 && vis <= 0.66 && Math.abs(H - head - 72 * u) < 1.5, `LAYOUT ${w} × ${h}: the rope guest fills ${(vis * 100).toFixed(0)} % of the height, head to knees (${(72 * u).toFixed(0)} pt)`);
    ok(head - 17 * u >= signB - 0.5 && Math.abs(signB - g.sign[3]) < 1, `LAYOUT ${w}: nothing a guest wears reaches the sign (the tallest thing — an umbrella — tops out ${(head - 17 * u - signB).toFixed(1)} pt under it)`);
    // the NEXT guest (0.28 W to their own side, 0.47 ×) reads behind the one at the rope: their head is clear of the front guest's head,
    // above the front guest's shoulder line, and their raised hand (the cuff, the small thing) is outside the front guest's arm
    const nx = 0.28 * W, ns = 0.47 * u, headL = nx - 6.6 * ns, hand = nx + 9 * ns, armEdge = 17.4 * u, nHeadBottom = hor + 0.47 * 6 * u + 14 * ns, shoulder = head + 16.6 * u;
    ok(headL > 6.6 * u + 6 && nHeadBottom < shoulder && hand > armEdge + 4 && nx + 24.4 * ns <= W / 2 - 1, `LAYOUT ${w}: the NEXT guest reads behind — head ${(headL - 6.6 * u).toFixed(0)} pt clear of the front head, ${(shoulder - nHeadBottom).toFixed(0)} pt above the shoulder line, the raised hand ${(hand - armEdge).toFixed(0)} pt outside the arm, the widest thing they carry ${(W / 2 - nx - 24.4 * ns).toFixed(0)} pt inside the screen's edge`);
    // a PAIR at the rope fits the width
    ok(0.215 * W + 17.4 * u * 0.7 <= W / 2 - 8 && 0.215 * W + 24.4 * u * 0.7 - W / 2 <= 15, `LAYOUT ${w}: a pair at the rope fits side by side (${(W / 2 - 0.215 * W - 17.4 * u * 0.7).toFixed(0)} pt to spare a side; only the widest held thing may reach ${(0.215 * W + 24.4 * u * 0.7 - W / 2).toFixed(0)} pt past the edge)`);
    const hit = (a, b2) => a[0] < b2[2] && b2[0] < a[2] && a[1] < b2[3] && b2[1] < a[3];
    ok(!hit(g.hudL, g.sign) && !hit(g.hudR, g.sign) && !hit(g.hudL, g.tab) && !hit(g.hudL, g.hudR) && g.hudR[2] <= W - 44 && g.hudL[0] >= 44, `LAYOUT ${w}: the HUD — score + streak left, strikes + speed right — clear of the sign, the LAB tab and both 44 pt corners`);
    ok(g.sign[0] >= 8 && g.sign[2] <= W - 8 && g.wordsIn && g.labA[0] >= 8 && g.labL[2] <= W - 4 && !hit(g.labA, g.labL) && g.ghostA[3] <= g.labA[1] + 2 && g.labA[3] <= H, `LAYOUT ${w}: the sign inside the screen, its words on one line; TURN AWAY + LET IN in their corners under their marks`);
    // every sign this night can show fits its box
    const fit = await t.p.evaluate(async () => {
      const N = await import('/js/games/bouncer/night.js'), T = await import('/js/games/bouncer/tuning.js'), el = document.querySelector('.bn-sign-w'); let worst = 0, n = 0, long = '';
      for (const F of T.FAMILIES) { const rules = []; for (const a of [...F.main, ...F.side]) rules.push(N.ruleOf(a, 1), N.ruleOf(a, 0)); for (const a of F.main) for (const b of F.side) rules.push(N.ruleOf(a, 1, b, 1), N.ruleOf(a, 1, b, 0), N.ruleOf(b, 1, a, 0)); rules.push(N.R_SAME);
        for (const r of rules) { const words = N.ruleWords(r), two = !N.ruleSame(r) && N.ruleB(r) >= 0 && N.ruleBW(r), main = two ? words.replace(/ GET IN$/, '') : words; el.textContent = main; el.classList.toggle('is-long', main.length > 19 && main.length <= 25); el.classList.toggle('is-longer', main.length > 25); n++; const over = el.scrollWidth - el.clientWidth; if (over > worst) { worst = over; long = main; } } }
      return { worst, n, long, px: parseFloat(getComputedStyle(el).fontSize) };
    });
    ok(fit.worst <= 0 && fit.n >= 70, `LAYOUT ${w}: all ${fit.n} signs fit their box on one line (the smallest words 13 px)${fit.worst > 0 ? ` — "${fit.long}" is ${fit.worst} px over` : ''}`);
    noErrors(t, `LAYOUT ${w}`);
    await t.close();
  }
}

if (want('shots')) {
  const ONE_S = (argv.find(x => x.startsWith('--shot=')) || '').slice(7);   // (--shot=15: the screens whose name starts so)
  const shot = async (name, q, { w = 390, h = 844, hold = null, door = true, how = false, wait = null } = {}) => {
    if (ONE_S && !name.startsWith(ONE_S)) return;
    const t = await open(q, { w, h, dpr: w > 700 ? 1 : 3, how });
    let got = await waitFor(t.p, READY);
    if (door && got) { if (hold) await holdAt(t.p, hold); got = await toDoor(t); if (hold) got = await waitFor(t.p, 'window.__bn.paused', 90000); }
    if (wait) got = got && await waitFor(t.p, wait, 90000);
    await sleep(350);
    await snap(t, `${name}-${w}`);
    ok(got, `SHOTS: ${name} at ${w} × ${h}`);
    noErrors(t, `SHOTS ${name} ${w}`);
    await t.close();
  };
  const AT_ROPE = 'R.ph === 2 && R.wn < R.win - 6';
  const ONE_W = Number((argv.find(x => x.startsWith('--w=')) || '').slice(4)) || 0;   // (--w=390: one size, for a quick look)
  for (const [w, h] of [...SIZES, [1440, 900]].filter(z => !ONE_W || z[0] === ONE_W)) {
    await shot('01-how', 'seed=7', { w, h, door: false, how: true });
    await shot('02-tonight', 'seed=7', { w, h, door: false });
    await shot('03-banned', 'seed=7', { w, h, hold: 'R.ph === 0 && R.phT < 80' });
    await shot('04-door-simple', 'seed=7&house=plain&family=head&bot=ace', { w, h, hold: `${AT_ROPE} && R.i >= 2` });
    await shot('05-combined', 'seed=7&house=plain&family=head&layer=3&bot=ace', { w, h, hold: `${AT_ROPE} && R.ci >= 4 && R.i >= R.N.sAt[4] + 2` });
    await shot('06-pair', 'seed=7&house=pairs&family=jacket&bot=ace', { w, h, hold: `${AT_ROPE} && (R.N.gF[R.i & 63] & 1) && R.i >= 2` });
    await shot('07-hands', 'seed=9&house=plain&family=hands&layer=3&bot=ace', { w, h, hold: `${AT_ROPE} && R.i >= R.T.from + 5` });
    await shot('08-wrist-vip', 'seed=4&house=vip&family=jacket&bot=ace', { w, h, hold: `${AT_ROPE} && (R.N.gF[R.i & 63] & 2)` });
    await shot('09-wristband', 'seed=12&house=plain&family=wrist&bot=ace', { w, h, hold: `${AT_ROPE} && R.i >= 3` });
    await shot('10-buzzer', 'seed=7&house=plain&bot=rookie', { w, h, hold: 'R.ph === 3 && R.phT < 22' });
    await shot('11-dark', 'seed=7&house=dark&bot=ace', { w, h, hold: `${AT_ROPE} && R.dark === 1` });
    await shot('12-end', 'seed=7&bot=rookie&speed=300', { w, h, wait: "window.__bn.state === 'end'" });
    await shot('13-late', 'seed=3&layer=5&bot=ace', { w, h, hold: `${AT_ROPE} && R.i >= 150` });
    await shot('14-double', 'seed=7&house=double', { w, h, hold: 'R.ph === 0 && R.phT < 100' });
    await shot('15-same', 'seed=7&house=same&family=head&layer=3&bot=ace', { w, h, hold: `${AT_ROPE} && (R.rule >> 12) & 1 && R.i > R.N.sAt[R.ci] + 1` });
  }
}

if (want('speed')) {
  // the busiest night (PAIRS ALL NIGHT, late: the most figures a frame), a bot at the door, 390 × 844 @3 (the view draws at 2), a 4× CPU throttle
  for (const [name, q] of [['pairs · late · downpour', 'seed=3&bot=ace&auto=1&layer=5&house=pairs&family=jacket'], ['a plain night from the start', 'seed=8&bot=sharp&auto=1&house=plain']]) {
    const t = await open(q, { dpr: 3 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__bn.state === 'run' && window.__bn.R.t > 200"), `SPEED (${name}): a bot works the door`);
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await t.cdp.send('HeapProfiler.enable'); await t.cdp.send('HeapProfiler.collectGarbage');
    const r = await t.p.evaluate(secs => new Promise(res => {
      const gaps = [], t0 = performance.now(), m0 = performance.memory ? performance.memory.usedJSHeapSize : 0, runs0 = window.__bn.runs, g0 = window.__bn.R.n;
      let last = 0, skip = 30;
      const f = now => {
        if (skip > 0) skip--; else if (last) gaps.push(now - last);
        last = now;
        if (now - t0 < secs * 1000) requestAnimationFrame(f);
        else { gaps.sort((a, b2) => a - b2); const sum = gaps.reduce((a, b2) => a + b2, 0); res({ frames: gaps.length, fps: 1000 * gaps.length / sum, p95: gaps[Math.floor(gaps.length * 0.95)], p99: gaps[Math.floor(gaps.length * 0.99)], late: gaps.filter(g => g > 20).length, runs: window.__bn.runs - runs0, guests: window.__bn.R.n - g0, grew: performance.memory ? (performance.memory.usedJSHeapSize - m0) / 1048576 : 0 }); }
      };
      requestAnimationFrame(f);
    }), SECS);
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    console.log(`     ${name}: ${r.fps.toFixed(1)} fps · frame p95 ${r.p95.toFixed(1)} · p99 ${r.p99.toFixed(1)} ms · over 20 ms ${r.late} / ${r.frames} · heap +${r.grew.toFixed(2)} MB in ${SECS} s (${r.runs} runs ended in it)`);
    ok(r.fps >= 58 && r.late <= Math.max(3, r.frames * 0.01), `SPEED (${name} · 4× CPU): a steady 60 — ${r.fps.toFixed(1)} fps, ${r.late} of ${r.frames} frames over 20 ms`);
    ok(r.grew < 3, `SPEED (${name}): the heap grew ${r.grew.toFixed(2)} MB in ${SECS} s of play`);
    noErrors(t, `SPEED ${name}`);
    await t.close();
  }
}

if (want('alloc')) {
  // ZERO GARBAGE IN PLAY (HIGH RISE's guard — the same accounting as SIDEWAYS's lab): Chromium's allocation sampler at a rate that sees
  // (nearly) every allocation, a bot at the door. A 12-byte allocation is a BOXED NUMBER (Chromium's way of holding a fraction in code its
  // optimizer has not reached; Safari allocates nothing for one) — anything else is an OBJECT / a STRING: what the guard counts.
  const S = Number(process.env.ALLOC_S) || 15;
  const t = await open('seed=3&bot=ace&auto=1&layer=5&house=pairs&family=jacket', { dpr: 3 });
  ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__bn.state === 'run' && window.__bn.R.t > 400"), 'ALLOC: a bot works the door (pairs, late)');
  await t.cdp.send('HeapProfiler.enable'); await t.cdp.send('HeapProfiler.collectGarbage');
  const g0 = await t.p.evaluate(() => window.__bn.R.rights + window.__bn.runs * 1000);
  await t.cdp.send('HeapProfiler.startSampling', { samplingInterval: 4, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
  await sleep(S * 1000);
  const { profile } = await t.cdp.send('HeapProfiler.stopSampling');
  const g1 = await t.p.evaluate(() => window.__bn.R.rights + window.__bn.runs * 1000);
  const site = new Map();
  const walk = n => { const u = n.callFrame.url; site.set(n.id, [/\/js\/games\/bouncer\//.test(u) ? 'own' : u ? 'other' : 'engine', `${n.callFrame.functionName || '(anon)'} ${u.split('/').pop()}:${n.callFrame.lineNumber + 1}`]); for (const c of n.children || []) walk(c); };
  walk(profile.head);
  const seen = new Map();
  for (const q of profile.samples || []) { const k = `${q.nodeId}:${q.size}`; seen.set(k, (seen.get(k) || 0) + 1); }
  const sum = { own: [0, 0, 0], other: [0, 0, 0], engine: [0, 0, 0] }, top = new Map(), box = new Map();
  for (const q of profile.samples || []) {
    const [who, name] = site.get(q.nodeId) || ['engine', '?'], kind = q.size === 12 ? 1 : seen.get(`${q.nodeId}:${q.size}`) >= 3 ? 0 : 2;
    sum[who][kind] += q.size;
    if (kind === 0 && who === 'own') top.set(`${name} (${q.size} bytes)`, (top.get(`${name} (${q.size} bytes)`) || 0) + q.size);
    if (kind === 1 && who === 'own') box.set(name, (box.get(name) || 0) + q.size);
  }
  const kb = v => (v / 1024 / S).toFixed(1);
  console.log(`     objects made again and again — the lab's own code ${kb(sum.own[0])} KB / s · the browser's own ${kb(sum.engine[0] + sum.other[0])} — once only: own ${kb(sum.own[2])} — boxed numbers: own ${kb(sum.own[1])} KB / s · ${g1 - g0} calls in ${S} s`);
  for (const [name, v] of [...top].sort((a, b2) => b2[1] - a[1]).slice(0, 6)) console.log(`       ${kb(v).padStart(6)} KB / s  ${name}`);
  for (const [name, v] of [...box].sort((a, b2) => b2[1] - a[1]).slice(0, 6)) console.log(`       ${kb(v).padStart(6)} KB / s  boxed numbers in ${name}`);
  ok(sum.own[0] / 1024 / S <= 6, `ALLOC: ZERO GARBAGE IN PLAY — the lab's own code makes ${kb(sum.own[0])} KB of objects a second while a bot calls ${((g1 - g0) / S).toFixed(1)} guests a second (the line: 6 — HIGH RISE's is 12; what is left = the HUD's words at a call)`);
  await t.close();
}

await b.close();

// ---- WebKit (JavaScriptCore — the iPhone's engine) through Playwright at ~/wk, when it is installed (the cloud has none: skipped, named)
if (want('webkit')) {
  const wk = process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs');
  if (!existsSync(wk)) console.log('SKIP webkit: the Playwright WebKit is not installed here');
  else {
    const { webkit } = await import(pathToFileURL(wk).href), wb = await webkit.launch();
    try {
      const ctx = await wb.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' }), p = await ctx.newPage(), errs = [];
      p.on('pageerror', e => errs.push(String(e.message || e)));
      await p.goto(guardUrl(`${BASE}/bouncer-lab?seed=17`, 'bouncer-lab'), { waitUntil: 'load' });
      ok(await waitFor(p, READY, 40000) && await p.evaluate(() => window.__bn.state) === 'how', 'WEBKIT: the lab is up — a first visit: HOW TO PLAY');
      if (OUT) await p.screenshot({ path: join(OUT, 'webkit-402-how.png') });
      await p.tap('.bn-how .final-bar');
      ok(await waitFor(p, "window.__bn.state === 'night'", 8000), 'WEBKIT: OK → TONIGHT');
      await p.tap('.bn-night .final-bar');
      ok(await waitFor(p, "window.__bn.state === 'run'", 8000), 'WEBKIT: OPEN THE DOOR');
      await eyes(p);
      let made = 0; const t0 = Date.now();
      while (made < 30 && Date.now() - t0 < 90000) {
        if (!await waitFor(p, "window.__bn.state !== 'run' || (window.__can() && window.__bn.queue() === 0)", 15000)) break;
        if (await p.evaluate(() => window.__bn.state) !== 'run') break;
        const ln = await p.evaluate(() => window.__bn.R.ln), right = await p.evaluate(() => window.__right());
        await p.touchscreen.tap(right ? 320 : 80, 620);
        await waitFor(p, `window.__bn.R.ln > ${ln} || window.__bn.R.ph === 4`, 3000);
        made++;
        if (made === 12 && OUT) await p.screenshot({ path: join(OUT, 'webkit-402-door.png') });
      }
      const mid = await p.evaluate(() => ({ ln: window.__bn.R.ln, strikes: window.__bn.R.strikes, state: window.__bn.state }));
      ok(mid.ln >= 25 && mid.strikes === 0, `WEBKIT: ${mid.ln} right calls by real taps, no strike`);
      ok(await waitFor(p, "window.__bn.state === 'end'", 60000), 'WEBKIT: left alone, three guests walk (TOO SLOW ×3): the end');
      const r = await p.evaluate(() => ({ last: window.__bn.last, replay: document.querySelector('.bn-replay').textContent, conf: { from: window.__bn.conf.T.from, speedPct: window.__bn.conf.T.speedPct, mode: window.__bn.conf.mode, family: window.__bn.conf.family, house: window.__bn.conf.house } }));
      ok(r.last.same && /^✓ REPLAY = LIVE/.test(r.replay) && r.last.slows === 3, `WEBKIT: THE REPLAY LINE is green (${r.last.score} points, tick ${r.last.endTick})`);
      const v = replay(17, r.last.log, { T: tuneOf({ from: r.conf.from, speedPct: r.conf.speedPct }), mode: r.conf.mode, family: r.conf.family, house: r.conf.house });
      ok(v.ok && v.hash === r.last.hash && v.score === r.last.score, `WEBKIT: its log replays to the same hash in Node — JavaScriptCore = V8 (${v.hash.toString(16)})`);
      // the engine itself, 40 seeded nights with a bot: the same hash in JavaScriptCore as in Node
      const wkHashes = await p.evaluate(async () => { const E = await import('/js/games/bouncer/engine.js'), B = await import('/js/games/bouncer/bot.js'), R = E.createRun(), bot = B.createBot('sharp', 1), out = []; for (let s = 0; s < 40; s++) { const seed = (Math.imul(s + 1, 2654435761) ^ 0xb0c5) >>> 0; E.resetRun(R, seed, { mode: s % 5 === 4 ? 1 : 0 }); B.resetBot(bot, seed); while (!E.isOver(R)) E.tick(R, B.botInput(bot, R)); out.push(E.resultOf(R).hash); } return out; });
      const E = await import('../../js/games/bouncer/engine.js'), B = await import('../../js/games/bouncer/bot.js'), R = E.createRun(), bot = B.createBot('sharp', 1), nodeHashes = [];
      for (let s = 0; s < 40; s++) { const seed = (Math.imul(s + 1, 2654435761) ^ 0xb0c5) >>> 0; E.resetRun(R, seed, { mode: s % 5 === 4 ? 1 : 0 }); B.resetBot(bot, seed); while (!E.isOver(R)) E.tick(R, B.botInput(bot, R)); nodeHashes.push(E.resultOf(R).hash); }
      ok(wkHashes.join() === nodeHashes.join(), 'WEBKIT: 40 seeded nights with a bot end on the SAME hash in JavaScriptCore and in Node (the engine is cross-engine safe)');
      ok(errs.length === 0, `WEBKIT: no page error (${errs[0] || 'clean'})`);
      if (OUT) await p.screenshot({ path: join(OUT, 'webkit-402-end.png') });
      await ctx.close();
    } finally { await wb.close(); }
  }
}
console.log(`\n${checks - fails.length} / ${checks} checks passed${fails.length ? `\nFAILED:\n  ${fails.join('\n  ')}` : ' — ALL GREEN'}`);
process.exit(fails.length ? 1 : 0);
