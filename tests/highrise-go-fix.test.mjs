// HIGH RISE GO FIX (Nov 28 — docs/games/passes/highrise-go-fix.md), the unit half: THE SOLO GO STAMP (a transaction never applied locally —
// the run starts from the server's committed GO only) · a transaction the line dropped · THE LINE BACK + PLAY AGAIN's fresh GO · an unproven
// run's match ends (`game.x`) · THE MATCH END GRACE · CONNECTING… · the daily's GO untouched. The SDK's own half (a look at the node while
// the write is in the air): tests/integration/rules.test.mjs "THE SOLO GO's PROBE" + e2e-highrise.mjs step 8.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { soloGo, droppedWrite, GO_WAIT_MS, GO_LOOK_MS, GO_LATE_MS } from '../js/games/highrise/go.js';
import { lineBack, QUICK_GO_MS, FRESH_GO_MS, START_LATE_MS } from '../js/games/highrise/line.js';
import { createGame, nextStep, nextRun, scoreMatchNode } from '../js/games/highrise/director.js';
import { END_GRACE_MS, capAt } from '../js/games/highrise/match.js';
import * as FM from '../js/games/freefall/match.js';
import { CLOCK, packFrom } from '../js/games/highrise/proof.js';
import { seedOf, matchStart, GO_LEAD_MS } from '../js/games/highrise/logic.js';
import { gaussBot, playBot } from '../js/games/highrise/bot.js';
import { createRun, stepTo, tap, isOver, resultOf } from '../js/games/highrise/engine.js';
import { TICK_HZ, MODES, FLOOR_TICKS_MAX } from '../js/games/highrise/tuning.js';
import { highriseMatch, verifyNode } from '../api/_lib/highrise.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const code = f => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const ms = tick => Math.round(tick * 1000 / TICK_HZ);
const SRV = 1_800_000_000_000;   // (the server's clock at t = 0 of a line)

/** a phone's line + mirror, as the SDK has them: a write leaves at once, COMMITS on the server after `up`, is answered after `down` more; the
 *  mirror shows `est(t)` — the phone's own estimate — from the moment a PLAIN SET is written (never for a transaction that is not applied
 *  locally), and the server's value once it is committed + pushed (`down`). `read` = the mirror's answer (the SDK answers a get from it) */
function phone({ up, down = 60, skew = 0, applyLocally = false }) {
  let t = 0, seq = 0;
  const q = [], looks = [];
  const timer = (fn, d) => q.push({ at: t + d, fn, n: seq++ });
  const flush = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
  const P = {
    committed: 0, mirror: null, writes: 0, looks,
    io: {
      now: () => t, timer, stale: () => false,
      write: () => new Promise(res => {
        P.writes++;
        if (applyLocally && !P.mirror) P.mirror = { go: SRV + t + skew };
        timer(() => { if (!P.committed) P.committed = SRV + t; timer(() => { P.mirror = { go: P.committed }; res(); }, down); }, up);
      }),
      read: () => { looks.push({ t, go: P.mirror ? P.mirror.go : 0, committed: P.committed }); return Promise.resolve(P.mirror); },
    },
    async run(d) { const end = t + d; await flush(); for (;;) { q.sort((a, b) => a.at - b.at || a.n - b.n); if (!q.length || q[0].at > end) break; const x = q.shift(); t = x.at; x.fn(); await flush(); } t = end; },
  };
  return P;
}
const settle = async (P, p, d = GO_WAIT_MS + 500) => { let v; p.then(x => { v = x; }); await P.run(d); return v; };

test('THE PROBE (PURE — the mirror as the SDK keeps it): a look at the node while the write is in the air NEVER yields an estimate — the old plain set did (the control): it took the phone\'s guess, the server stamped another GO', async () => {
  let wrong = 0;
  for (let i = 0; i < 40; i++) {
    const up = 1400 + i * 150, skew = (i % 9 - 4) * 40;   // (the write is in the air past the first look, GO_LOOK_MS)
    const N = phone({ up, skew }), r = await settle(N, soloGo(N.io));
    assert.equal(r.go, N.committed, `up ${up}: the server's committed GO — exactly`);
    for (const l of N.looks) assert.ok(l.go === 0 || l.go === l.committed, `a look at ${l.t} ms never sees anything but the committed GO`);
    assert.ok(N.looks.some(l => l.go === 0 && l.t < up), 'the node WAS looked at while the write was in the air');
    assert.equal(N.writes, 1);
    const O = phone({ up, skew, applyLocally: true }), o = await settle(O, soloGo(O.io));
    if (o.go !== O.committed) wrong++;
  }
  assert.equal(wrong, 40, 'the control (a plain set): every one of them started on the estimate');
});

test('A DELAYED COMMIT still proves + counts; THE SERVER\'s REPLAY = THE PHONE\'s TOWER — 50 seeds (the phone\'s clock up to ±2 s off, the commit up to 8 s late)', async () => {
  for (let i = 0; i < 50; i++) {
    const CODE = 'WORD', M = `mgo${i.toString(36)}x`, up = 40 + (i * 163) % 8000, down = 30 + (i * 37) % 900;
    const P = phone({ up, down, skew: (i * 811) % 4000 - 2000 }), r = await settle(P, soloGo(P.io));
    assert.ok(r && r.go === P.committed, `${i}: proven (${up} ms up, ${down} ms down)`);
    // the phone climbs on the seed of THAT GO; its taps go up a second at a time, stamped by the server on arrival
    const live = createRun({ seed: seedOf(CODE, M, r.go), mode: 'solo' }), taps = playBot(live, gaussBot({ sigmaMs: [10, 25, 40, 60][i % 4], seed: `gofix${i}` }), { maxFloor: 60 });
    if (!isOver(live)) stepTo(live, live.t + FLOOR_TICKS_MAX + 60);
    const want = resultOf(live), c = {};
    let k = 0, n = 0;
    while (k < taps.length) { const until = taps[k] + TICK_HZ; let e = k; while (e < taps.length && taps[e] <= until) e++; c[n++] = { s: packFrom(taps, k, e), at: P.committed + ms(taps[e - 1]) + 120 }; k = e; }
    const V = verifyNode({ code: CODE, matchId: M, node: { go: P.committed, c, e: { f: want.floor, t: want.tick, w: want.cause } } });
    assert.ok(V.ok && !V.cut, `${i}: the server takes it whole (${V.why || ''})`);
    assert.deepEqual([V.floor, V.perfects, V.cause, V.tick], [want.floor, want.perfects, want.cause, want.tick], `${i}: the server's replay = the phone's tower`);
  }
});

test('A TRANSACTION THE LINE DROPPED (the SDK rejects it with "disconnect"): no refusal, no try spent — sent again; a refusal AFTER a drop = the 5 s window ("no answer", never the re-publish alarm); anything else refused stays a refusal', async () => {
  assert.ok(droppedWrite(new Error('disconnect')) && droppedWrite('disconnect') && !droppedWrite(new Error('PERMISSION_DENIED: Permission denied')) && !droppedWrite(null) && !droppedWrite(new Error('maxretry')));
  const rig = plan => {   // plan: one answer a write — [ms, 'ok' | 'disconnect' | 'refused']
    let t = 0, seq = 0; const q = [], at = []; let node = null;
    const timer = (fn, d) => q.push({ at: t + d, fn, n: seq++ }), flush = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
    const io = { now: () => t, timer, stale: () => false, read: () => Promise.resolve(node),
      write: () => new Promise((res, rej) => { const [d, what] = plan[Math.min(at.length, plan.length - 1)]; at.push(t); timer(() => { if (what === 'ok') { node = { go: SRV + t }; res(); } else rej(new Error(what === 'refused' ? 'PERMISSION_DENIED' : what)); }, d); }) };
    return { io, at, node: () => node, async run(d) { const end = t + d; await flush(); for (;;) { q.sort((a, b) => a.at - b.at || a.n - b.n); if (!q.length || q[0].at > end) break; const x = q.shift(); t = x.at; x.fn(); await flush(); } t = end; } };
  };
  const A = rig([[5200, 'disconnect'], [300, 'ok']]), a = await settle(A, soloGo(A.io));
  assert.ok(a && a.go > 0, 'dropped after 5.2 s (past GO_LATE_MS) → sent again → PROVEN (it used to be given up as late)'); assert.equal(A.at.length, 2);
  const B = rig([[300, 'disconnect'], [60, 'disconnect'], [60, 'disconnect'], [60, 'disconnect'], [60, 'disconnect'], [60, 'disconnect'], [60, 'disconnect'], [60, 'disconnect'], [60, 'ok']]), b = await settle(B, soloGo(B.io));
  assert.ok(b && b.go > 0, 'eight drops spend no try'); assert.ok(B.at[8] - B.at[7] >= 400, '… and are never a storm');
  const C = rig([[4000, 'disconnect'], [60, 'refused']]), c = await settle(C, soloGo(C.io));
  assert.deepEqual(c, { why: 'no answer' }, 'refused behind a drop: the window closed — NO CONNECTION, never "refused" (the alarm)'); assert.equal(C.at.length, 2);
  const D = rig([[60, 'refused']]), d = await settle(D, soloGo(D.io));
  assert.deepEqual(d, { why: 'refused' }); assert.equal(D.at.length, 7);
  assert.equal(GO_LATE_MS, 4500); assert.equal(GO_LOOK_MS, 1250);
});

test('THE LINE BACK (line.js#lineBack): the server\'s answer = true at once; a dead line = false at QUICK_GO_MS (~3 s); back inside the wait = true; a hung ask never blocks the next; the run stopped waiting = false', async () => {
  assert.equal(QUICK_GO_MS, 3000); assert.ok(FRESH_GO_MS > QUICK_GO_MS && FRESH_GO_MS < GO_WAIT_MS, 'a fresh GO: never the first start\'s 9 s');
  const rig = (ask, stale = () => false) => { let t = 0, seq = 0; const q = [], asks = []; const timer = (fn, d) => q.push({ at: t + d, fn, n: seq++ }), flush = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
    const p = lineBack({ ask: () => { asks.push(t); return ask(t, timer); }, now: () => t, timer, stale: () => stale(t) });
    return { p, asks, async run(d) { let v; p.then(x => { v = { x, t }; }); const end = t + d; await flush(); for (;;) { q.sort((a, b) => a.at - b.at || a.n - b.n); if (v || !q.length || q[0].at > end) break; const x = q.shift(); t = x.at; x.fn(); await flush(); } return v; } }; };
  const ok = rig((t, timer) => new Promise(r => timer(r, 90))); assert.deepEqual(await ok.run(4000), { x: true, t: 90 });
  const off = rig(() => Promise.reject(new Error('Client is offline'))), o = await off.run(6000);
  assert.ok(o.x === false && o.t >= 3000 && o.t <= 3300, `a dead line costs ~3 s (${o.t})`); assert.ok(off.asks.length <= 11);
  const hang = rig(() => new Promise(() => {})), hv = await hang.run(6000);
  assert.ok(hv.x === false && hv.t <= 3300);
  const late = rig((t, timer) => (t < 1900 ? new Promise(() => {}) : new Promise(r => timer(r, 80)))), l = await late.run(6000);
  assert.ok(l.x === true && l.t < 3000, `the line back at 1.9 s is found (${l.t}) beside the ask that still hangs`);
  assert.equal((await rig(() => new Promise(() => {}), t => t > 500).run(6000)).x, false);
});

test('PLAY AGAIN AFTER AN UNPROVEN RUN — the match ends (`game.x`: director.js), THE INSTANT AGAIN\'s next run is a match of its own; a run with chunks (a PROVEN one) still ends on its own `e` alone', () => {
  const g = createGame({ matchId: 'mun1', settings: {}, participants: { u1: true }, now: SRV, seed: 's' });
  const at = (runs, x) => nextStep(x ? { ...g, x } : g, { now: SRV + 60000, live: { runs }, code: 'WORD' });
  assert.equal(at({}), null, 'an unproven run: no GO, no `e` — the match stood for ever');
  const fin = at({}, { u1: 1 });
  assert.equal(fin.phase, 'final'); assert.equal(fin.results.u1.f, 0, 'nothing to count');
  const late = at({ u1: { go: SRV + 9000 } }, { u1: 1 });
  assert.equal(late.phase, 'final', 'a GO that landed late, never started on: it ends too'); assert.equal(late.results.u1.f, 0);
  assert.equal(at({ u1: { go: SRV + 900, c: { 0: { s: '1c', at: SRV + 2000 } } } }, { u1: 1 }), null, 'a run with taps in the node is never ended by the mark');
  assert.equal(at({}, { u2: 1 }), null);
  const n = nextRun({ ...g, ...fin }, { matchId: 'mun2', now: SRV + 61000 });
  assert.ok(n && n.matchId === 'mun2' && n.phase === 'play' && !n.x, 'the next run: its own match, its own GO — the mark stays behind');
  // a MATCH (2+) never reads the mark
  const m = { ...createGame({ matchId: 'mm2', settings: {}, participants: { u1: true, u2: true }, now: SRV, seed: 's' }), phase: 'play', playAt: SRV, seed: 's', g0: SRV, x: { u1: 1, u2: 1 } };
  assert.equal(nextStep(m, { now: SRV + 1000, live: { runs: { u1: { go: SRV }, u2: { go: SRV } } }, code: 'WORD', online: { u1: true, u2: true } }), null);
});

test('… the view: the line FIRST (a read no mirror and no queued write can answer), the mark only for an unproven run, nothing for a room of more than one / not the host; a dead line = NOT COUNTED — NO CONNECTION; a GO older than START_LATE_MS is never started on', () => {
  const v = code('js/games/highrise/view.js');
  assert.match(v, /if \(spent \|\| matchLeft\(\)\) \{ again\(unproven\); return; \}/, 'a spent GO → a fresh one is tried');
  assert.ok(v.includes('lineBack({ ask: () => dbGet(dbRef(`rooms/${code}/hr/0`)),'), 'a path no listener + no write of this phone is on (rooms/$code/pt holds a queued stamp: the SDK would answer from it)');
  assert.match(v, /if \(!ok \|\| !on\(\)\) return 'no answer';\s*if \(!atFinal\(\) && !ranProven\) \{\s*marked = true;/, 'a dead line: nothing written · a proven run ends on its own `e`');
  assert.match(v, /if \(gone \|\| !g \|\| g\.matchId !== m \|\| !alone \|\| !isHost\(\) \|\| !mine\(g\) \|\| dup\(\)\) \{ no\('again'\); return; \}/);
  assert.match(v, /freshAt = now\(\);\s*return lazyImport\(import\('\.\.\/kit\/again\.js'\), '\.\.\/kit\/again\.js'(?:, import\.meta\.url)?\)\.then\(A => A\.instantAgain\(\)\);/, 'THE INSTANT AGAIN (lazy)');
  assert.match(v, /const quick = performance\.now\(\) - freshAt < QUICK_GO_MS, total = quick \? FRESH_GO_MS : GO_WAIT_MS;/, 'the fresh match\'s GO: the short budget');
  assert.match(v, /!marked && \(!started \|\| S\.state\(\)\.shown\)\) showFinal\(g\);/, 'an unproven run\'s marked-ended match never shows a podium');
  assert.ok(START_LATE_MS === 2500 && START_LATE_MS * TICK_HZ / 1000 < FLOOR_TICKS_MAX * 0.6, 'a late GO leaves at least 40 % of the first slab\'s fuse');
  // a PROVEN run's tail still owed to the room is never dropped by PLAY AGAIN on the NO SIGNAL card
  assert.match(v, /const logTaps = \(\) => endTaps \|\| \(S \? S\.taps\(\) : NO_TAPS_LOG\);/); assert.match(v, /if \(proven && S && !isMatch\) endTaps = S\.taps\(\);/);
  // THE DAILY's GO is the server's START — untouched; the stage writes nothing
  assert.doesNotMatch(code('js/games/highrise/daily-run.js'), /soloGo|lineBack|runTransaction|from '\.\/go\.js'|connecting/);
  assert.doesNotMatch(code('js/games/highrise/stage.js'), /firebase|dbRef|runTransaction/);
});

test('THE MATCH END GRACE 9 s (FREEFALL\'s): a match capped on a 5 s-late line scores the same floor on the host\'s podium as on the server', () => {
  assert.equal(END_GRACE_MS, 9000); assert.equal(END_GRACE_MS, FM.END_GRACE_MS); assert.ok(END_GRACE_MS > CLOCK.behind * 1000 / TICK_HZ, 'past the judge\'s own lateness (8 s)');
  const CODE = 'MOON', M = 'mgrace', g0 = SRV, S = matchStart(CODE, M, { u1: { go: g0 } });
  assert.equal(S.playAt, g0 + GO_LEAD_MS);
  // a careful player (every slab on its second pass: the 6:00 cap comes first) on a line 5 s late
  const r = createRun({ seed: S.seed, mode: 'match' }), taps = [];
  while (!isOver(r)) { stepTo(r, r.s0); if (r.st !== 'slide') break; const tk = r.s0 + Math.floor(r.S / 2) + r.S; if (!tap(r, tk)) break; taps.push(tk); }
  stepTo(r, MODES.match.capTicks);
  const want = resultOf(r);
  assert.equal(want.cause, 'cap');
  const chunk = i => ({ s: packFrom(taps, i, i + 1), at: S.playAt + ms(taps[i]) + 5000 });
  const node = upTo => { const c = {}; for (let i = 0; i < taps.length; i++) { const k = chunk(i); if (k.at <= upTo) c[i] = k; } return { go: g0, rs: 'classic', c }; };   // (ENDLESS: a CLASSIC match — its nodes name their set)
  const game = { ...createGame({ matchId: M, settings: {}, participants: { u1: true, u2: true }, now: g0 - 1000, seed: '' }), phase: 'play', playAt: S.playAt, seed: S.seed, g0 };
  const other = { go: g0 + 9, rs: 'classic', e: { f: 0, t: 0, w: 'slow' } }, cap = capAt(game, 'classic'), all = { u1: node(Infinity), u2: other };
  assert.ok(ms(taps[taps.length - 1]) + S.playAt + 5000 > cap + 4000, 'its last drops land after the OLD 4 s grace');
  const old = scoreMatchNode(game, node(cap + 4000));
  assert.ok(old.f < want.floor, `the old step scored it short (${old.f} of ${want.floor})`);
  assert.equal(nextStep(game, { now: cap + END_GRACE_MS - 1, live: { runs: { u1: node(cap + END_GRACE_MS - 1), u2: other } }, code: CODE, online: { u1: true, u2: true } }), null, 'the room still waits');
  const fin = nextStep(game, { now: cap + END_GRACE_MS, live: { runs: { u1: node(cap + END_GRACE_MS), u2: other } }, code: CODE, online: { u1: true, u2: true } });
  const srv = highriseMatch({ code: CODE, matchId: M, uids: ['u1', 'u2'], nodes: all });
  assert.deepEqual([fin.phase, fin.results.u1.f, fin.results.u1.w], ['final', want.floor, 'cap']);
  assert.deepEqual([srv.game.results.u1.f, srv.game.results.u1.p, srv.game.results.u1.w], [fin.results.u1.f, fin.results.u1.p, fin.results.u1.w], 'the host\'s podium = the server');
});

test('CONNECTING… — the cartridge only, only while GO is waited for, only after ~0.5 s; in the tip\'s own place (nothing moves, no pill), gone with the wait', () => {
  const s = read('js/games/highrise/stage.js'), css = read('css/highrise-play.css');
  assert.match(s, /const connL = h\('div\.hi-start-l\.hi-start-conn', \{ role: 'status', hidden: true \}, 'CONNECTING…'\);/);
  assert.match(s, /const CONN_AFTER_MS = 500;/); assert.match(s, /if \(G && o\.connecting\) \{ connOn\(m\); const off = \(\) => \{ if \(m === startN\) connOff\(\); \}; Promise\.resolve\(G\)\.then\(off, off\); \}/);
  assert.match(s, /setNote\(''\); connOff\(\);/, 'a run handed in (proven or not) = the word is gone');
  assert.match(read('js/games/highrise/view.js'), /connecting: true,/); assert.doesNotMatch(read('js/games/highrise/play.js'), /connecting/);
  const rule = css.match(/\.hi-start-conn \{[^}]*\}/)[0];
  assert.doesNotMatch(rule, /border|background|radius/, 'no pill, no plate');
  assert.ok(css.includes('.hi-stage.is-connecting .hi-start-l:not(.hi-start-conn) { display: none; }'));
});

test('THE HUD MEASURE (lab only): `?fps=2` · `&hud=0` · `&empty=1` are the test page’s alone — the cartridge + the daily never pass them; in play nothing is written; `&hud=0` hides EVERY layer but the canvas’s', () => {
  const p = read('js/games/highrise/play.js'), s = read('js/games/highrise/stage.js'), css = read('css/highrise-play.css'), e = code('js/games/highrise/empty.js');
  assert.ok(p.includes("const FPS = Q.get('fps') === '1' ? 1 : Q.get('fps') === '2' ? 2 : 0,") && p.includes("fps: FPS, noHud: Q.get('hud') === '0',"));
  assert.match(p, /else if \(Q\.get\('empty'\) === '1'\) lazyImport\(import\('\.\/empty\.js'\), '\.\/empty\.js'(?:, import\.meta\.url)?\)/);
  assert.ok(s.includes('const FPS2 = PAGE && o.fps === 2, HUD0 = PAGE && !!o.noHud;'), 'a stage that is not the test page’s never takes them');
  for (const f of ['view.js', 'daily-run.js', 'index.js']) assert.doesNotMatch(code(`js/games/highrise/${f}`), /noHud|empty\.js|fps:/, `${f}: never`);
  assert.match(s, /function fpsSum\(\) \{\s*if \(!shown \|\| summed\) return;/, 'written once, with the end card — nothing in play');
  assert.ok(css.includes('.hi-stage.is-nohud.is-live:not(.is-over) > :not(.hi-play), .hi-stage.is-nohud.is-live:not(.is-over) > :not(.hi-play) * { visibility: hidden !important; }'));
  assert.doesNotMatch(e, /^import /m, 'THE CONTROL: no game, no three.js'); assert.match(e, /gl\.clear\(gl\.COLOR_BUFFER_BIT\);/); assert.doesNotMatch(e, /drawArrays|drawElements|fetch\(|firebase/);
  assert.match(e, /HITCH_MS = 33, HITCH_X = 1\.5/); assert.match(s, /const HITCH_MS = 33, HITCH_X = 1\.5;/, 'the same rule as the game’s counter');
  assert.doesNotMatch(read('js/games/preload-graph.js'), /highrise\/empty\.js/, 'not in the cartridge’s graph');
});

test('THE HELD RUN is not a held DAY: `held: true` is THE HELD RUN\'s flag, the review HOLD is `heldDay` (THE ANTI-CHEAT PASS: the judge\'s own `hh`, never a hold); COUNTS FROM TOMORROW comes from `counted === false` / `gated` alone, on the card and the ticket', async () => {
  const srv = code('api/_lib/highrise-daily.js'), d = code('js/games/highrise/daily-run.js'), api = code('api/daily.js');
  assert.match(srv, /held: true/); assert.match(srv, /heldDay: \(\{ record \}\) => !!\(record && record\.hh\)/, 'the review HOLD = the judge\'s own `hh`');
  assert.match(api, /const held = !!\(typeof cart\.heldDay === 'function' && record && cart\.heldDay\(\{ record \}\)\);/, 'a held DAY is asked of `heldDay` — never of `held`');
  assert.equal((d.match(/COUNTS FROM TOMORROW/g) || []).length, 0, 'the words = today-logic.js#COUNTS_FROM_TOMORROW'); assert.match(d, /if \(r && r\.counted === false\) \{ C\.note\.textContent = r\.held \? BEING_CHECKED : COUNTS_FROM_TOMORROW; return; \}/);
  const { ticketState, COUNTS_FROM_TOMORROW } = await import('../js/daily/today-logic.js');
  const row = { id: 'highrise', measure: 'floors', holds: 3, hook: 'One shot.' }, lineOf = (id, v) => `${v} FLOORS`;
  const base = { day: 'd20261128', mine: { highrise: 84 }, started: {}, gated: {}, best: {}, place: { highrise: { p: 2, n: 5 } }, stand: {} };
  // held (in flight) · held + finished · the same from a same-day profile
  const mid = ticketState({ ...base, mine: {}, started: { highrise: true }, prog: { highrise: { f: 47 } } }, row, { lineOf });
  assert.equal(mid.act, 'RESUME'); assert.notEqual(mid.line.text, COUNTS_FROM_TOMORROW);
  for (const extra of [{}, { prog: { highrise: { f: 47 } } }, { held: { highrise: true } }, { rf: {} }]) { const t = ticketState({ ...base, ...extra }, row, { lineOf }); assert.equal(t.st, 'done'); assert.notEqual(t.line.text, COUNTS_FROM_TOMORROW, JSON.stringify(extra)); }
  assert.equal(ticketState({ ...base, gated: { highrise: true } }, row, { lineOf }).line.text, COUNTS_FROM_TOMORROW, 'a same-day profile: yes');
});
