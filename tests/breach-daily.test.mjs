// BREACH P4a — THE DAILY's JUDGE (js/games/breach/daily.js — the pure half of api/_lib/breach-daily.js; docs/breach.md "THE DAILY").
// The server replays the run's log with THE ENGINE itself: a perfect 150-tap run = 100 (+ the file's gate + the card's flag) · a loss at each
// stage scores where it stood · a forged score / impossible timing is refused · ONE try (a finished record takes nothing more) · THE FREE RETURN
// (a dead page's leave recorded at START; the second = LOCKED OUT) · THE TIE-BREAK (the total answer time, then the finish) · THE HOLD.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, newRun, step, advance, playMs, lengthOf, pointsOf, totalTaps, codeOf, replay } from '../js/games/breach/engine.js';
import { packLog, parseLog, judgeLog, resultOf, finalOf, beginRecord, checkpoint, scoreRecord, tieOf, flagsOf, crackedRecord, endViewOf, abandonedRecord, abandonRecord, runViewOf, newRecord, tooFast, LOG, BR_HOLD, ABANDON_MS } from '../js/games/breach/daily.js';

const SEED = 0x5eed2026, T0 = 4000;   // (the touch that starts the run: 4 s after the server's start stamp)
const over = s => s.phase === 'locked' || s.phase === 'granted';
/**
 * a bot run on the day's code: `gap` ms from the clock's start to each tap · `wrongAt` = the good-tap count at which it presses a WRONG key ·
 * `stallAt` = the good-tap count after which it stops tapping · `leaveAt` = [good-tap counts] where it leaves (and comes back `away` ms later)
 */
function botRun(seed, { gap = 300, wrongAt = -1, stallAt = -1, leaveAt = [], away = 20_000, cfg = CONFIG } = {}) {
  const ev = [{ t: 'start', at: T0 }];
  let s = step(newRun(seed, cfg), ev[0]), good = 0, guard = 0;
  const left = new Set(leaveAt);
  while (!over(s) && guard++ < 5000) {
    if (s.phase === 'line') { s = advance(s, s.at + cfg.lineMs); continue; }
    if (s.phase === 'play') { s = advance(s, s.at + playMs(lengthOf(s.round, cfg), cfg)); continue; }
    if (s.phase === 'clear') { s = advance(s, s.at + cfg.clearMs); continue; }
    if (s.phase === 'away') { const b = { t: 'back', at: s.at + away }; ev.push(b); s = step(s, b); continue; }
    // input
    if (left.has(good)) { left.delete(good); const l = { t: 'leave', at: s.last + 200 }; ev.push(l); s = step(s, l); continue; }
    if (good === stallAt) break;
    const at = s.last + gap, k = good === wrongAt ? (s.code[s.idx] + 1) % cfg.keys : s.code[s.idx];
    const e = { t: 'tap', k, at }; ev.push(e); s = step(s, e);
    if (!(s.phase === 'locked' && s.end === 'wrong')) good++;
  }
  return { ev, state: s, log: packLog(ev), end: s.t };
}
const elapsedOf = r => r.end + 1000;   // (the server's clock at the finish: a second after the last event)
const rec = (log, n) => ({ st: 1, ev: log, n });

test('THE LOG: the events ⇄ one string, exactly; anything else does not read', () => {
  const ev = [{ t: 'start', at: 4000 }, { t: 'tap', k: 3, at: 7210 }, { t: 'leave', at: 9000 }, { t: 'back', at: 15000 }, { t: 'tap', k: 0, at: 20123 }];
  assert.equal(packLog(ev), 's4000,k3.7210,l9000,b15000,k0.20123');
  assert.deepEqual(parseLog(packLog(ev)), ev);
  assert.deepEqual(parseLog(''), []);
  for (const bad of ['s4000,', 'x1', 'k9', 'k3.-5', 's1.5', 'k10.5', 'k3,7210', ' s1', 's123456789']) assert.equal(parseLog(bad), null, JSON.stringify(bad));
  assert.equal(parseLog('s1,' + 'k1.2,'.repeat(3000) + 'k1.2'), null, 'longer than LOG.maxChars');
});

test('A PERFECT RUN (the whole code, 150 taps) = 100 — GRANTED, the file\'s gate, THE CARD\'s flag; its answer time = the taps\' own', () => {
  const r = botRun(SEED, { gap: 300 });
  assert.equal(r.state.phase, 'granted');
  const j = judgeLog(SEED, r.ev, { elapsed: elapsedOf(r) });
  assert.ok(j.ok, j.why);
  assert.equal(j.good, totalTaps(), '150 good taps');
  assert.equal(j.ans, 150 * 300, 'every answer 300 ms from its clock\'s start');
  assert.deepEqual(resultOf(j.state), { taps: 150, layer: 15, points: 100, end: 'granted', granted: true });
  // through the server's steps
  let R = beginRecord(null, { seed: SEED, startedAt: 1000, now: 1000 });
  assert.deepEqual(R, newRecord(1000));
  const c = checkpoint(R, { add: r.log }, { seed: SEED, startedAt: 1000, now: 1000 + elapsedOf(r) });
  assert.ok(c.record && c.record.e, 'the run is over: finished');
  assert.deepEqual(c.resp, { n: r.ev.length, done: true, layer: 15, points: 100, end: 'granted' });
  R = c.record;
  assert.equal(scoreRecord(R, SEED), 100);
  assert.deepEqual(flagsOf(R, SEED), { crack: 1 });
  assert.equal(crackedRecord(R, SEED), true);
  assert.deepEqual(tieOf(R, SEED), { t: 45000, at: R.e });
  assert.deepEqual(endViewOf(R, SEED), { v: 1, layer: 15, points: 100, end: 'granted', granted: true, at: R.e });
  assert.equal(JSON.stringify(endViewOf(R, SEED)).includes('150'), false, 'the end view never carries the taps (the code\'s length)');
  // another day's code: the same log does not crack it
  assert.notEqual(scoreRecord(R, SEED + 1), 100);
});

test('A LOSS AT EACH STAGE scores where it stood: a wrong key (LAYER 01 · 05 · 10 · 15), the tap clock, the second leave — never the file, never the card', () => {
  const before = r => { let n = 0; for (let i = 0; i < r; i++) n += lengthOf(i); return n; };
  for (const layer of [1, 5, 10, 15]) {
    const at = before(layer - 1) + 2, r = botRun(SEED, { wrongAt: at });
    assert.equal(r.state.end, 'wrong');
    const c = checkpoint(newRecord(0), { add: r.log }, { seed: SEED, startedAt: 0, now: elapsedOf(r) });
    assert.equal(c.resp.done, true); assert.equal(c.resp.layer, layer); assert.equal(c.resp.end, 'wrong');
    assert.equal(scoreRecord(c.record, SEED), pointsOf(at), `LAYER ${layer}: ${at} good taps → ${pointsOf(at)}`);
    assert.ok(scoreRecord(c.record, SEED) < 100);
    assert.equal(flagsOf(c.record, SEED), null); assert.equal(crackedRecord(c.record, SEED), false);
  }
  // the clock: it stops tapping in LAYER 03 — the phone closes the run (fin) and the server lets the clock run out where it stood
  const st = botRun(SEED, { stallAt: before(2) + 1 });
  const c = checkpoint(newRecord(0), { add: st.log, fin: 1 }, { seed: SEED, startedAt: 0, now: elapsedOf(st) + 6000 });
  assert.equal(c.resp.end, 'clock'); assert.equal(c.resp.layer, 3); assert.equal(scoreRecord(c.record, SEED), pointsOf(before(2) + 1));
  // the second leave: LOCKED OUT ('left')
  const lv = botRun(SEED, { leaveAt: [4, 9] });
  assert.equal(lv.state.end, 'left');
  const c2 = checkpoint(newRecord(0), { add: lv.log }, { seed: SEED, startedAt: 0, now: elapsedOf(lv) });
  assert.equal(c2.resp.end, 'left'); assert.equal(c2.resp.done, true);
  // (left at the 5th good tap — LAYER 02's 2nd key — then LAYER 02 replayed whole (counted ONCE: 4), LAYER 03's 1st key, then the second leave:
  //  3 + 4 + 1 = 8 taps, though the bot pressed nine good keys)
  assert.equal(scoreRecord(c2.record, SEED), pointsOf(8));
  // never started (the daily opened, no touch): the floor
  assert.equal(scoreRecord({ ...newRecord(0), e: 5 }, SEED), 10);
});

test('FORGED + IMPOSSIBLE: the phone\'s claimed score is never read; out of order, ahead of the server\'s clock, after the end, superhuman taps — refused, nothing stored', () => {
  const r = botRun(SEED);
  // the claim: a record holding a LOSING log scores what the log proves, whatever a phone says
  const lose = botRun(SEED, { wrongAt: 7 }), L = checkpoint(newRecord(0), { add: lose.log }, { seed: SEED, startedAt: 0, now: elapsedOf(lose) }).record;
  assert.equal(scoreRecord({ ...L, score: 100, points: 100 }, SEED), pointsOf(7));
  // keys tapped BEFORE the playback ended (outside THE GRACE) do nothing: knowing the code early earns nothing — the clock runs out
  const early = [{ t: 'start', at: T0 }], s0 = step(newRun(SEED), early[0]);
  const playAt = s0.at + CONFIG.lineMs;
  codeOf(SEED).slice(0, 3).forEach((k, i) => early.push({ t: 'tap', k, at: playAt + 50 + i * 60 }));
  const je = judgeLog(SEED, early, { elapsed: 60_000 });
  assert.ok(je.ok); assert.equal(je.good, 0); assert.equal(resultOf(je.state).points, 10, 'locked out by the clock with nothing');
  const bad = (log, why, extra = {}) => {
    const c = checkpoint(newRecord(0), { add: log, ...extra }, { seed: SEED, startedAt: 0, now: extra.now ?? elapsedOf(r) });
    assert.ok(c.refused, `${why}: refused`); assert.equal(c.status, 422); assert.equal(c.refused, why); assert.equal(c.record, undefined, 'nothing stored');
  };
  const ev = parseLog(r.log);
  const swap = ev.slice(); [swap[5], swap[6]] = [swap[6], swap[5]];
  bad(packLog(swap), 'out_of_order');
  bad(r.log, 'ahead_of_clock', { now: 30_000 });   // (the whole 2.8-min run "played" 30 s after the start stamp)
  bad(r.log + `,k0.${r.end + 500}`, 'after_end');
  const fast = [{ t: 'start', at: T0 }], f0 = step(newRun(SEED), fast[0]), end1 = f0.at + CONFIG.lineMs + playMs(3);
  codeOf(SEED).slice(0, 3).forEach((k, i) => fast.push({ t: 'tap', k, at: end1 + 100 + i * (LOG.minGapMs - 5) }));
  bad(packLog(fast), 'too_fast');
  bad('k1.5', 'bad_start'); bad('s5,s9', 'bad_start');
  bad(r.log.replace(/k(\d)\./, 'k7.'), 'bad_key');
  assert.equal(checkpoint(newRecord(0), { add: 'nonsense' }, { seed: SEED, startedAt: 0, now: 1 }).refused, 'bad_log');
  assert.equal(checkpoint(newRecord(0), { add: 7 }, { seed: SEED, startedAt: 0, now: 1 }).refused, 'bad_log');
  assert.equal(judgeLog(SEED, Array.from({ length: LOG.maxEvents + 1 }, (_, i) => (i ? { t: 'tap', k: 0, at: 5 } : { t: 'start', at: 1 }))).why, 'too_long');
});

test('ONE TRY: a finished record takes nothing more; START never re-opens it; a checkpoint before START is refused', () => {
  const r = botRun(SEED, { wrongAt: 12 }), c = checkpoint(newRecord(0), { add: r.log }, { seed: SEED, startedAt: 0, now: elapsedOf(r) });
  assert.equal(checkpoint(c.record, { add: r.log }, { seed: SEED, startedAt: 0, now: elapsedOf(r) + 9 }).refused, 'done');
  assert.equal(checkpoint(c.record, { add: botRun(SEED).log }, { seed: SEED, startedAt: 0, now: 999_999 }).refused, 'done', 'never a second run over a lost one');
  assert.equal(beginRecord(c.record, { seed: SEED, startedAt: 0, now: 10 ** 7 }), c.record, 'START: the same record — nothing written');
  assert.equal(checkpoint(null, { add: 's1' }, { seed: SEED, startedAt: 0, now: 5 }).refused, 'not_started');
});

test('CHECKPOINTS: only a log that EXTENDS the stored one is kept; an older copy arriving late changes nothing; another log is out of step', () => {
  const r = botRun(SEED, { wrongAt: 40 }), ev = parseLog(r.log), part = n => packLog(ev.slice(0, n));
  let R = newRecord(0);
  const a = checkpoint(R, { add: part(1) }, { seed: SEED, startedAt: 0, now: T0 + 50 });   // (the run's start)
  assert.equal(a.record.ev, part(1)); assert.equal(a.resp.done, false); R = a.record;
  const b = checkpoint(R, { add: part(20) }, { seed: SEED, startedAt: 0, now: ev[19].at + 300 });
  assert.equal(b.record.ev, part(20)); R = b.record;
  const late = checkpoint(R, { add: part(9) }, { seed: SEED, startedAt: 0, now: ev[19].at + 400 });
  assert.equal(late.record, R, 'an older copy: the same record (nothing written)');
  const other = parseLog(part(20)); other[12] = { ...other[12], at: other[12].at + 1 };
  assert.equal(checkpoint(R, { add: packLog(other) }, { seed: SEED, startedAt: 0, now: ev[19].at + 500 }).refused, 'out_of_step', 'what the server holds is never taken back');
  assert.equal(checkpoint(R, { add: part(20) + 'x' }, { seed: SEED, startedAt: 0, now: ev[19].at + 500 }).refused, 'out_of_step');
  const fin = checkpoint(R, { add: r.log }, { seed: SEED, startedAt: 0, now: elapsedOf(r) });
  assert.equal(fin.resp.done, true); assert.equal(scoreRecord(fin.record, SEED), pointsOf(40));
});

test('THE FREE RETURN: a leave = that round replays from its line (scored once); a dead page\'s leave is recorded at START; the second = LOCKED OUT', () => {
  // an honest leave + back mid-run, then the whole code: still 100, the replayed round counted once
  const r = botRun(SEED, { leaveAt: [20] });
  assert.equal(r.state.phase, 'granted'); assert.equal(r.state.returns, 1);
  const c = checkpoint(newRecord(0), { add: r.log }, { seed: SEED, startedAt: 0, now: elapsedOf(r) });
  assert.equal(scoreRecord(c.record, SEED), 100);
  // a page that DIED mid-run (its leave never reached the server): START records it at the last moment the server heard
  const ev = parseLog(botRun(SEED).log).slice(0, 30), S = { seed: SEED, startedAt: 0 };
  let R = checkpoint(newRecord(0), { add: packLog(ev) }, { ...S, now: ev[29].at + 100 }).record;
  const B = beginRecord(R, { ...S, now: ev[29].at + 60_000 });
  assert.notEqual(B, R, 'START wrote the leave');
  const evB = parseLog(B.ev);
  assert.deepEqual(evB.slice(0, 30), ev, 'everything the server held kept'); assert.deepEqual(evB[30], { t: 'leave', at: ev[29].at });
  assert.ok(!B.e, 'one return: the run goes on');
  assert.equal(beginRecord(B, { ...S, now: ev[29].at + 70_000 }), B, 'START again while AWAY: nothing more (the phone sends its return)');
  // it comes back and plays on (its log extends the server's), then dies AGAIN → START = the second leave = LOCKED OUT, finished
  const j = judgeLog(SEED, evB), back = { t: 'back', at: ev[29].at + 61_000 };
  let s = step(j.state, back); const more = [back];
  s = advance(s, s.at + CONFIG.lineMs); s = advance(s, s.at + playMs(lengthOf(s.round)));
  for (let i = 0; i < 2; i++) { const e = { t: 'tap', k: s.code[s.idx], at: s.last + 300 }; more.push(e); s = step(s, e); }
  const C = checkpoint(B, { add: packLog([...evB, ...more]) }, { ...S, now: more[2].at + 100 });
  assert.ok(C.record && !C.record.e);
  const D = beginRecord(C.record, { ...S, now: more[2].at + 50_000 });
  assert.ok(D.e, 'the second leave: the run is finished'); assert.equal(resultOf(judgeLog(SEED, parseLog(D.ev)).state).end, 'left');
  assert.ok(scoreRecord(D, SEED) < 100);
  // a return HOURS later (the free return has no clock of its own — the day's close ends a run): its times still read + judge
  const late = { t: 'back', at: ev[29].at + 3 * 3600_000 };
  const L = checkpoint(B, { add: packLog([...evB, late]) }, { ...S, now: late.at + 100 });
  assert.ok(L.record && !L.refused, `a back 3 h later is kept (${L.refused || ''})`);
  // a run never started (no touch yet): START changes nothing
  const N = newRecord(5); assert.equal(beginRecord(N, { ...S, now: 99 }), N);
});

test('THE TIE-BREAK: the same points → the faster recall first (the total answer time), then the earlier finish', () => {
  const fast = botRun(SEED, { gap: 240 }), slow = botRun(SEED, { gap: 420 });
  const A = checkpoint(newRecord(0), { add: fast.log }, { seed: SEED, startedAt: 0, now: elapsedOf(fast) }).record;
  const B = checkpoint(newRecord(0), { add: slow.log }, { seed: SEED, startedAt: 0, now: elapsedOf(slow) }).record;
  assert.equal(scoreRecord(A, SEED), 100); assert.equal(scoreRecord(B, SEED), 100);
  assert.ok(tieOf(A, SEED).t < tieOf(B, SEED).t, `${tieOf(A, SEED).t} < ${tieOf(B, SEED).t}`);
  assert.equal(tieOf(A, SEED).t, 150 * 240);
  // THE GRACE: a first tap held in the last 150 ms of the playback answers at its end — 0 ms, never negative
  const g = [{ t: 'start', at: T0 }], s0 = step(newRun(SEED), g[0]), end = s0.at + CONFIG.lineMs + playMs(3);
  g.push({ t: 'tap', k: codeOf(SEED)[0], at: end - 100 });
  const jg = judgeLog(SEED, g); assert.ok(jg.ok); assert.equal(jg.good, 1); assert.equal(jg.ans, 0);
  assert.equal(tieOf({ ...newRecord(0), ev: '' }, SEED), null, 'not finished: no time');
});

test('THE HOLD: an average answer under 170 ms over 30+ taps is HELD (never refused) — an honest fast run is not', () => {
  const bot = botRun(SEED, { gap: 120 }), c = checkpoint(newRecord(0), { add: bot.log }, { seed: SEED, startedAt: 0, now: elapsedOf(bot) });
  assert.ok(c.record.e && c.record.hh === 1 && c.record.hm === 120, 'held, with its average'); assert.equal(scoreRecord(c.record, SEED), 100, 'scored all the same');
  const human = botRun(SEED, { gap: 260 }), h = checkpoint(newRecord(0), { add: human.log }, { seed: SEED, startedAt: 0, now: elapsedOf(human) });
  assert.ok(h.record.e && !h.record.hh);
  // THE REVIEW's bypass: a superhuman run that simply STOPS sending (never finished) is held all the same — the mark rides every stored log,
  // START's leave + the 2-hour settle keep it; an honest run's mark is never set
  const part = packLog(parseLog(bot.log).slice(0, 120));
  const P = checkpoint(newRecord(0), { add: part }, { seed: SEED, startedAt: 0, now: parseLog(part).at(-1).at + 500 }).record;
  assert.ok(!P.e && P.hh === 1, 'held while still running');
  const B = beginRecord(P, { seed: SEED, startedAt: 0, now: P.at + 60_000 }); assert.equal(B.hh, 1, 'START\'s leave keeps it');
  const X = abandonRecord(B, { now: B.at + ABANDON_MS + 1 }); assert.ok(X.e && X.hh === 1, 'the settle keeps it: HELD, never counted as it stood');
  const H = checkpoint(newRecord(0), { add: packLog(parseLog(human.log).slice(0, 120)) }, { seed: SEED, startedAt: 0, now: 10 ** 7 }).record;
  assert.equal(H.hh, undefined);
  assert.equal(tooFast({ ans: 29 * 100, good: 29 }), false, 'under 30 taps: never held');
  assert.equal(tooFast({ ans: 30 * (BR_HOLD.avgMs - 1), good: 30 }), true); assert.equal(tooFast({ ans: 30 * BR_HOLD.avgMs, good: 30 }), false);
});

test('THE SERVER\'s REPLAY = THE GAME\'s: every bot run judged to exactly the engine\'s own result (400 runs, all shapes)', () => {
  let n = 0;
  for (let i = 0; i < 400; i++) {
    const seed = (0x9e3779b9 * (i + 1)) >>> 0, opt = [{}, { wrongAt: i % 150 }, { stallAt: i % 120 }, { leaveAt: [i % 60] }, { leaveAt: [i % 50, (i % 50) + 7] }][i % 5];
    const r = botRun(seed, { gap: 200 + (i % 9) * 40, ...opt });
    const j = judgeLog(seed, r.ev, { elapsed: elapsedOf(r) });
    assert.ok(j.ok, `${i}: ${j.why}`);
    const eng = finalOf(replay(seed, r.ev));
    assert.deepEqual(resultOf(j.state), resultOf(eng), `${i}`);
    n++;
  }
  assert.equal(n, 400);
});

test('START\'s view + the settle: the seed (the day\'s code for everyone) + the log so far; a run untouched for 2 h is settled where it stood', () => {
  const r = botRun(SEED, { stallAt: 10 }), R = checkpoint(newRecord(0), { add: r.log }, { seed: SEED, startedAt: 0, now: elapsedOf(r) }).record;
  assert.deepEqual(runViewOf(R, SEED), { v: 1, seed: SEED >>> 0, ev: r.log, n: r.ev.length, done: false });
  assert.equal(abandonedRecord(R, R.at + ABANDON_MS), false); assert.equal(abandonedRecord(R, R.at + ABANDON_MS + 1), true);
  const X = abandonRecord(R, { now: 123 });
  assert.equal(X.e, 123); assert.equal(scoreRecord(X, SEED), pointsOf(10), 'scored where it stood (the clock ran out)');
  assert.equal(runViewOf(X, SEED).done, true); assert.equal(runViewOf(X, SEED).end.points, pointsOf(10));
});

// ---- BREACH P4b — THE GO (the fresh-eyes review): the day's code is handed ONLY with a start the SERVER recorded on its own clock
test('P4b — THE GO: START hands no code before the run has started; `go` writes the start (the server\'s clock) THEN hands the code; a second go changes nothing', async () => {
  const { checkpoint: cp, runViewOf: view, newRecord: fresh } = await import('../js/games/breach/daily.js');
  const seed = 987654, st = 1_000_000;
  const rec0 = fresh(st);
  assert.equal(view(rec0, seed).seed, undefined, 'no code before THE GO');
  const g = cp(rec0, { go: 1 }, { seed, startedAt: st, now: st + 4321 });
  assert.equal(g.record.ev, 's4321'); assert.equal(g.record.n, 1); assert.equal(g.resp.seed, seed); assert.equal(g.resp.ev, 's4321');
  assert.equal(view(g.record, seed).seed, seed, 'started: the code with the log (a resume)');
  const g2 = cp(g.record, { go: 1 }, { seed, startedAt: st, now: st + 9999 });
  assert.equal(g2.record, g.record, 'nothing written'); assert.equal(g2.resp.ev, 's4321');
  const done = { ...g.record, e: st + 50_000 };
  assert.equal(cp(done, { go: 1 }, { seed, startedAt: st, now: st + 60_000 }).refused, 'done');
});
