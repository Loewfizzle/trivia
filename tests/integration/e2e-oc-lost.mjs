// OVERCLOCK SOLO — THE LOST LINE (OC SOLO — BUG HUNT, Dec 22; docs/overclock.md "OC SOLO — BUG HUNT"): an honest QUICK solo run on a bad line is a
// COUNTED run, or the end screen says it isn't. Each phone is one story, all at once (tests/integration/kit/oc-solo-rig.mjs — THE LINE):
//   SLOW   — 600 ms a round trip, every message: THE GO still comes back inside the walk; the run counts
//   DROP10 / DROP40 / DROP180 — no signal from the middle of challenge 3 for 10 s / 40 s / 3 min, then back: the run counts
//   LOCK   — the phone locked (its page frozen, its line gone) in the last challenge for longer than LEAF_GRACE_MS, then back: the run counts
//   CLOSED — the last answer given on a dead line, the page closed, opened again in a NEW tab: the run counts, that challenge with it
//            (the end screen itself never comes before the last leaf has landed: the step to it waits behind it on the same line)
//   AGAIN  — PLAY AGAIN at once on the slow line, twice: every run counts once
//   REFRESH — the page loaded again in the middle of every challenge + on the end screen · CPU — a phone 4 × slower, STANDARD
//   RX     — SIGNAL LOCK through its real screen, refreshed in the middle, 4 × slower: the server's points = the phone's
//   NOGO   — a GO that never comes: the run plays, pays nothing, and THE END SCREEN SAYS SO (one line, no SHARE)
//   node e2e-oc-lost.mjs [--base http://localhost:5173] [--only slow,drop10,…]   (serve.mjs --emu + the emulators)
import { ocRig } from './kit/oc-solo-rig.mjs';
import { planned } from './kit/planned.mjs';
planned('e2e-oc-lost', 47, () => results.length, { part: process.argv.some(a => a.startsWith('--only')) });

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const BASE = opt('base', 'http://localhost:5173'), ONLY = (opt('only', '') || '').split(',').filter(Boolean);
const on = k => !ONLY.length || ONLY.includes(k);
const t0 = Date.now(), results = [];
const { settle } = await import('./kit/settle.mjs');
const { browser, sleep, dbGet, ok, S, UP, DRIVER, phone, playRun, waitOutcome, startSolo, pidOf, vicScore, fmt } = await ocRig({ BASE, results, t0 });
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s]`, ...a);

const started = P => P.waitFor(`!!(${S}.game && ${S}.game.id === 'overclock' && ${S}.game.phase !== 'final')`, 60000);
const sums = P => P.ev(`(() => { const s = ${S}, r = (s.game || {}).results || {}; return Object.keys(r).map(k => (r[k][s.uid] || {}).pts || 0); })()`).catch(() => []);
const add = a => a.reduce((x, y) => x + y, 0);
/** the server's own points a challenge (its judge over the node, in Node) — the difference list */
const { judgeRun } = await import('../../api/_lib/overclock.js');
async function serverPts(code, m, uid) { const node = await dbGet(`rooms/${code}/ocs/${m}/${uid}`), ps = await dbGet(`rooms/${code}/game/ps`); const J = judgeRun({ code, matchId: m, uid, node, ps, now: Date.now(), nightAt: 1 }); return J.ok ? { pts: Object.values(J.results).map(r => r[uid].pts), order: J.order } : { why: J.why }; }
/** the run's end: counted once, the server's number on screen */
async function counted(P, tag, code, m, { ms = 150_000, screen = true } = {}) {
  const uid = await P.ev(`${S}.uid`);
  const mine = await sums(P), sv = await serverPts(code, m, uid).catch(e => ({ why: e.message }));
  const o = await waitOutcome(P, code, m, ms);
  log(`   ${tag}: phone ${add(mine)} [${mine}] · server ${sv.pts ? `${add(sv.pts)} [${sv.pts}] ${sv.order}` : sv.why} · outcome ${JSON.stringify(o).slice(0, 220)}`);
  const rec = await dbGet(`results/${code}_${m}`);
  ok(o && !o.none && !o.skip && o.sc > 0 && rec && rec.st === 'done' && rec.sv === 1, `${tag}: the honest run COUNTED (${o && o.sc}${o && (o.skip || o.error) ? ` · ${o.skip || o.error}` : ''})`);
  if (screen) {
    await P.waitFor(`(document.querySelector('.oc-vic-solo-n') || {}).textContent === ${JSON.stringify(fmt(o && o.sc))}`, 60_000);
    await sleep(1600);
    ok(!!(o && o.sc) && (await vicScore(P)) === fmt(o.sc), `${tag}: the end screen's number = the server's (${await vicScore(P)} = ${fmt(o && o.sc)})`);
  }
  return o;
}
/** the counted plays, once they are `want` (the server's own write, seen a moment after its answer) */
const playsOf = (pid, want = 1) => settle(() => plays(pid), n => n === want);
/** … until the trap has sprung: never for ever */
const sprung = async (P, ms = 12 * 60_000) => { const end = Date.now() + ms; while (!P.line.dead) { if (Date.now() > end) throw new Error('the last answer never left the phone'); await sleep(20); } };
const plays = async pid => (await dbGet(`pstats/${pid}/cp`)) || 0;
/** fn() the moment challenge ci is open (its play is on) */
const atPlay = async (P, ci, fn) => { await P.waitFor(`(() => { const g = ${S}.game; return !!g && g.ci === ${ci} && g.phase === 'play'; })()`, 5 * 60_000); return fn(); };
/** the last challenge's leaf leaving the phone (the DONE write that carries it) */
const LAST_LEAF = /ocs\/[^"]*\/c\/5"/;
const LISTS = ['trivia', 'truefalse', 'math', 'pattern', 'spellcheck', 'stroop', 'oddone', 'compass'];
const jobs = [];
const job = (k, f) => { if (on(k)) jobs.push(f().catch(e => ok(false, `${k.toUpperCase()} stopped: ${e && e.message}`))); };

job('slow', async () => {
  const P = await phone('Slow', { delay: 300 }), pid = await pidOf(P);
  await startSolo(P, 'quick'); await started(P);
  ok((await P.ev(`${S}.game.pv || 0`)) === 1, 'SLOW (600 ms a round trip): THE GO came back inside the walk — the run is PROVEN');
  const code = await P.ev(`${S}.code`), g = await playRun(P);
  await counted(P, 'SLOW', code, g.m);
  { const n = await playsOf(pid); ok(n === 1, `SLOW: one counted play (${n})`); }
  ok(!P.errs.length, `SLOW: no page errors ${P.errs.join(' | ')}`);
});
for (const [k, secs] of [['drop10', 10], ['drop40', 40], ['drop180', 180]]) job(k, async () => {
  const T = k.toUpperCase(), P = await phone(`Dr${secs}`, {}), pid = await pidOf(P);
  await startSolo(P, 'quick'); await started(P);
  const code = await P.ev(`${S}.code`);
  const lost = atPlay(P, 2, async () => { P.cut(); log(`${T}: the signal goes (challenge 3)`); await sleep(secs * 1000); await P.back(); log(`${T}: the signal is back — ${await P.ev(`${S}.game.phase + ' ' + ${S}.game.ci`)}`); });
  const g = await playRun(P); await lost;
  await counted(P, T, code, g.m);
  { const n = await playsOf(pid); ok(n === 1, `${T}: one counted play (${n})`); }
  ok(!P.errs.length, `${T}: no page errors ${P.errs.join(' | ')}`);
});
job('lock', async () => {
  const P = await phone('Lock', {}), pid = await pidOf(P);
  await startSolo(P, 'quick'); await started(P);
  const code = await P.ev(`${S}.code`), cdp = await P.ctx.newCDPSession(P.p);
  await cdp.send('Debugger.enable');
  P.line.trap = LAST_LEAF;
  const run = playRun(P);
  await sprung(P);   // (the last answer is given: its leaf + the board's done never arrive)
  cdp.send('Debugger.pause').catch(() => {});
  log('LOCK: the phone is locked at the last challenge'); await sleep(140_000);
  await cdp.send('Debugger.resume').catch(() => {}); await cdp.send('Debugger.disable').catch(() => {}); await P.back();
  log('LOCK: open again');
  const g = await run;
  await counted(P, 'LOCK', code, g.m, { ms: 200_000 });
  { const n = await playsOf(pid); ok(n === 1, `LOCK: one counted play (${n})`); }
});
job('closed', async () => {
  const P = await phone('Closed', {}), pid = await pidOf(P);
  await startSolo(P, 'quick'); await started(P);
  const code = await P.ev(`${S}.code`);
  P.line.trap = LAST_LEAF;
  playRun(P).catch(() => {});
  await sprung(P);
  await sleep(4000);
  log(`CLOSED: the page closes — the last answer given, its leaf never left (${await P.ev(`${S}.game.phase`)})`);
  await P.p.close(); await sleep(3000); P.line.dead = false; P.line.socks.clear();
  P.p = await P.ctx.newPage();
  const p = P.p;
  P.ev = (js, arg) => p.evaluate(js, arg);
  P.waitFor = async (js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(100); } return false; };
  await p.goto(`${BASE}/?emu&slot=${P.slot}&city=2&when=2026-11-10T20:30&conngrace=4000`);
  await P.waitFor(`!!window.__arcade && !!(${S}.ready && ${S}.uid)`, 60000);
  log(`CLOSED: open again — ${await P.ev(`JSON.stringify([${S}.code, (${S}.game || {}).phase, (${S}.game || {}).ci])`)}`);
  await P.waitFor(`!!${S}.game && ${S}.game.phase === 'final'`, 60000);
  const m = await P.ev(`${S}.game.matchId`), uid = await P.ev(`${S}.uid`);
  await counted(P, 'CLOSED', code, m, { ms: 200_000, screen: false });
  const sv = await serverPts(code, m, uid);
  ok(sv.pts && sv.pts[5] >= 180, `CLOSED: … with the last challenge he had finished (${sv.pts && sv.pts[5]} points for it)`);
  { const n = await playsOf(pid); ok(n === 1, `CLOSED: one counted play (${n})`); }
});
/** the page loaded again, the run's own driver back in it */
const reload = async (P, away = 0) => { const at = P.p.url(); if (away) { await P.p.goto('about:blank'); await sleep(away); await P.p.goto(at); } else await P.p.reload(); await P.waitFor(`!!window.__arcade && !!(${S}.ready && ${S}.uid && ${S}.game)`, 90000); await P.ev(DRIVER); };
job('refresh', async () => {
  // a refresh in the middle of EVERY challenge (some of it answered), between two, and on the end screen
  const P = await phone('Fresh', {}), pid = await pidOf(P), hit = new Set();
  await startSolo(P, 'quick'); await started(P);
  const code = await P.ev(`${S}.code`);
  const g = await playRun(P, { onPlay: async g => {
    if (hit.has(g.ci)) return false;
    hit.add(g.ci);
    if (LISTS.includes(g.type)) { P.ev(o => { window.__ocDrive(o); }, { right: true }).catch(() => {}); await sleep(150); }   // (a few answers in; the rest after it)
    await reload(P);
    return true;
  } });
  ok(hit.size === 6, `REFRESH: every challenge refreshed (${g.order})`);
  await reload(P);
  await counted(P, 'REFRESH', code, g.m);
  { const n = await playsOf(pid); ok(n === 1, `REFRESH: one counted play (${n})`); }
  ok(!P.errs.length, `REFRESH: no page errors ${P.errs.join(' | ')}`);
});
job('cpu', async () => {
  // a slow phone: 4 × slower, a STANDARD run — through SIGNAL LOCK's own screen where it is dealt
  const P = await phone('Cpu', {}), pid = await pidOf(P), cdp = await P.ctx.newCDPSession(P.p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await startSolo(P, 'standard'); await started(P);
  const code = await P.ev(`${S}.code`), g = await playRun(P);
  ok(g.pv === 1, 'CPU (4 × slower): the run is proven');
  await counted(P, 'CPU', code, g.m);
  { const n = await playsOf(pid); ok(n === 1, `CPU: one counted play (${n})`); }
});
job('rx', async () => {
  // SIGNAL LOCK through its REAL screen (the flash tapped by a finger ~300 ms after it): refreshed after two rounds, and the phone 4 × slower
  const P = await phone('Rx', {}), cdp = await P.ctx.newCDPSession(P.p);
  let ci = -1, code = '';
  for (let i = 0; i < 24 && ci < 0; i++) {   // (its order is the server's: start again until SIGNAL LOCK is early in the run)
    await startSolo(P, 'quick'); await started(P);
    ci = await P.ev(`${S}.game.pv === 1 ? ${S}.game.order.indexOf('reflex') : -1`); code = await P.ev(`${S}.code`);
    if (ci < 0) { await P.ev("import('/js/room.js').then(R => R.leaveRoom())"); await P.waitFor(`!${S}.code`, 20000); await sleep(400); }
  }
  ok(ci >= 0, `RX: SIGNAL LOCK is challenge ${ci + 1}`);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const taps = () => P.ev(`(async () => { let seen = 0; for (;;) { const s = window.__oc && window.__oc.state(), w = document.querySelector('.oc-rx'); if (!w || !s || s.done) return seen; if (w.dataset.mode === 'go') { await new Promise(r => setTimeout(r, 280)); const f = document.querySelector('.oc-rx-flash'); f.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); seen++; while (w.dataset.mode === 'go') await new Promise(r => setTimeout(r, 20)); } await new Promise(r => setTimeout(r, 15)); } })()`);
  let again = false;
  const g = await playRun(P, { onPlay: async g => {
    if (g.type !== 'reflex') return false;
    if (!again) { again = true; taps().catch(() => {}); await P.waitFor(`(window.__oc.state() || {}).p >= 2`, 20000); await reload(P, 5000); return true; }
    await taps(); await sleep(600);
    return true;
  } });
  const uid = await P.ev(`${S}.uid`), mine = await P.ev(`${S}.game.results[${ci}]['${uid}'].pts`), sv = await serverPts(code, g.m, uid), L = await dbGet(`rooms/${code}/ocs/${g.m}/${uid}/c/${ci}`);
  ok(sv.pts && sv.pts[ci] === mine && mine > 0, `RX: SIGNAL LOCK refreshed in the middle (5 s away), on a slow phone — the server's points = the phone's (${sv.pts && sv.pts[ci]} = ${mine}; ${L.a})`);
  await counted(P, 'RX', code, g.m);
});
job('again', async () => {
  const P = await phone('Again', { delay: 300 }), pid = await pidOf(P), runs = [];
  await startSolo(P, 'quick');
  for (let k = 1; k <= 3; k++) {
    if (!await P.waitFor(`!!(${S}.game && ${S}.game.id === 'overclock' && ${S}.game.phase !== 'final' && !${JSON.stringify(runs.map(r => r.m))}.includes(${S}.game.matchId))`, 60000)) throw new Error(`run ${k} never started`);
    const code = await P.ev(`${S}.code`), pv = await P.ev(`${S}.game.pv || 0`), g = await playRun(P);
    ok(pv === 1, `AGAIN run ${k}: proven`);
    runs.push({ code, m: g.m });
    if (k < 3) { await P.waitFor("!!document.querySelector('.final-again')", 30000); await P.ev("document.querySelector('.final-again').click()"); log(`AGAIN: PLAY AGAIN after run ${k}`); }
  }
  for (const [i, r] of runs.entries()) await counted(P, `AGAIN run ${i + 1}`, r.code, r.m, { ms: 240_000, screen: false });
  ok((await plays(pid)) === 3, `AGAIN: three counted plays (${await plays(pid)})`);
});
job('nogo', async () => {
  const P = await phone('Nogo', {}), pid = await pidOf(P);
  P.line.eat = /ocs\/[^"]*".*"go"/;   // (THE GO's write is lost on the way)
  await startSolo(P, 'quick'); await started(P);
  const code = await P.ev(`${S}.code`), pv = await P.ev(`${S}.game.pv || 0`);
  const g = await playRun(P);
  ok(pv === 0, 'NOGO: the run plays unproven');
  await P.waitFor("!!document.querySelector('.oc-vic-solo-n')", 60000); await sleep(2500); await P.waitFor("/NOT COUNTED/.test((document.querySelector('.oc-vic-note') || {}).textContent || '')", 30000);
  const line = await P.ev("(document.querySelector('.oc-vic-note') || {}).textContent || ''"), share = await P.ev("!!document.querySelector('.final-share')");
  ok(/NOT COUNTED/.test(line), `NOGO: the end screen says it ("${line}")`);
  ok(!share, 'NOGO: no SHARE for a run that does not count');
  ok((await plays(pid)) === 0, 'NOGO: nothing paid');
  log(JSON.stringify(await waitOutcome(P, code, g.m, 20000)));
});
await Promise.allSettled(jobs);
await browser.close();
const bad = results.filter(r => !r.ok);
console.log(`\n${results.length - bad.length} / ${results.length} OK${bad.length ? `\nFAILED:\n  ${bad.map(r => r.what).join('\n  ')}` : ''}  (${((Date.now() - t0) / 60000).toFixed(1)} min)`);
process.exit(bad.length ? 1 : 0);
