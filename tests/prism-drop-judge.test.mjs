// THE DROP A — Group 2's PURE half (js/games/prism/drop-judge.js): the server's record through a whole run on a fake clock — the checkpoints'
// incremental replay, the finish's whole replay + THE SLOW-MOTION CHECK, a refresh = one of the 3 pauses (backdated to the checkpoint), the
// player pauses' caps, THE ROOM WINS' free pause, a log from the future, a run in slow motion, a lost answer (resync), an abandoned run.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDropRun, input, stepTo, replay, TICK, COUNT_MS, END_TICK, scoreOf } from '../js/games/prism/drop.js';
import { act, begin, newRecord, upload, judgeFinish, joinChunks, joinPrefix, rescueFinish, clockOffset, OFF_RESET_MS, abandoned, abandon, dueMs, clockOf, storable, chunkKey, keep, STORE_MAX, LATE_PLAY_MS, isPaused, PAUSES, ROOM_FREE, PAUSE_MS, CK_MS, SLOW_TOL_MS, MAX_TAIL_MS } from '../js/games/prism/drop-judge.js';
import { dropKey } from '../js/games/prism/bot.js';
import { rngFrom } from '../js/core/rng.js';

const SEED = '123456789';
/** the server: a record + the chunks, a clock */
function server(st = 1_000_000) {
  const S = { now: st, rec: begin(null, { startedAt: st, now: st }), chunks: {} };
  S.calls = 0;
  S.move = (action, body = {}, room = false) => {
    S.calls++;
    // (the stash, as api/_lib/drop.js: the record's room taken first, then the chunk — only what is NEW in it, only when the judge would take it; else `ns`)
    if (body.add) { const c = keep(S.rec, body, { now: S.now, action }); if (c) { S.rec = c.record; S.chunks[c.key] = c.add; } else body = { ...body, ns: 1 }; }
    const r = act({ action, body, record: S.rec, now: S.now, seed: SEED, room });
    if (r.record) S.rec = r.record;
    return r;
  };
  S.finish = () => judgeFinish(S.rec, joinChunks(S.chunks, S.rec.len), { seed: SEED });
  return S;
}
/** the phone: the run + its sent length, a bot; `speed` < 1 = slow motion */
function phone(S, { speed = 1, every = 80, rnd = rngFrom('p') } = {}) {
  const P = { run: createDropRun(SEED), sent: 0, plan: null, next: 0, pm: 0, go: S.rec.go, paused: false };
  P.tick = () => Math.floor((((S.now - P.go - P.pm) * speed)) / TICK);
  P.frame = () => {
    if (P.paused || P.run.over) return;
    stepTo(P.run, P.tick());
    if (P.run.over) return;
    if (S.now >= P.next) { P.next = S.now + every; const r = dropKey(P.run.eng, P.plan, { rnd }); P.plan = r.plan; if (r.code) input(P.run, r.code); }
  };
  P.body = (extra = {}) => { const b = { at: P.sent, add: P.run.log.slice(P.sent), k: P.run.k, ...(P.run.over ? { fin: 1 } : {}), ...extra }; return b; };
  P.send = (action = 'checkpoint') => { const b = P.body(); const r = S.move(action, b); if (r.resp && !r.resp.resync && !r.refused) P.sent = b.at + b.add.length; return r; };
  return P;
}
/** run the clock: frames of ~16 ms, a checkpoint every CK_MS */
function runFor(S, P, ms, { ck = true } = {}) {
  const until = S.now + ms;
  let nextCk = S.now + CK_MS;
  while (S.now < until && !P.run.over) {
    S.now += 16; P.frame();
    if (ck && S.now >= nextCk) { nextCk += CK_MS; const r = P.send(); if (r.refused) return r; }
  }
  return null;
}

test('A WHOLE RUN: a checkpoint every 30 s (bounded, NEVER replayed) → the final upload → the finish replays the whole log ONCE = the same score; ≲ 30 calls', () => {
  const S = server(); const P = phone(S);
  S.now = S.rec.go;
  runFor(S, P, 10 * 60_000);
  assert.ok(P.run.over, 'the bot topped out');
  const last = P.send();
  assert.ok(!last.refused, last.refused);
  assert.equal(S.rec.e, 1); assert.equal(S.rec.o, 'fin');
  assert.equal(S.rec.k, P.run.k);
  const mins = P.run.k * TICK / 60_000;
  assert.ok(S.calls <= Math.ceil(mins * 2) + 2 && S.calls <= 30, `${S.calls} uploads for ${mins.toFixed(1)} min of play (the start + the finish on top)`);
  assert.equal(S.rec.sv, undefined, 'no snapshot kept — nothing was replayed on the way');
  // (THE WORK ITSELF, not the wall clock: a PC busy with other suites parks this process for 0.3 s — red for the neighbours’ work, Dec 24. The same limit)
  const w0 = process.cpuUsage(), F = S.finish(), w = process.cpuUsage(w0), work = (w.user + w.system) / 1000;
  assert.ok(F.score != null, `scored: ${F.refused}`);
  assert.equal(F.score, scoreOf(P.run.k * TICK, P.run.eng.lines));
  assert.ok(F.ms > 0 && work < 200, `the finish's whole replay ${work.toFixed(1)} ms of work`);
  // once ended, nothing else moves it
  assert.equal(S.move('checkpoint', P.body()).refused, 'done');
});

test('A REFRESH: back at the LATEST checkpoint, the time since a PLAYER PAUSE (one of the 3, backdated) — RESUME continues; no pause left → ended at the checkpoint', () => {
  const S = server(); let P = phone(S);
  S.now = S.rec.go;
  runFor(S, P, 65_000);
  const ckK = S.rec.k, ckT = S.rec.t;
  assert.ok(ckK > 0, 'a checkpoint reached the server');
  S.now += 4000;                                                   // the phone dies 4 s after a checkpoint …
  S.now += 30_000;                                                 // … and comes back 30 s later
  const lost = dueMs(S.rec, S.now) - ckT;                          // (the play since that checkpoint — gone; the time a pause)
  S.rec = begin(S.rec, { startedAt: S.rec.st, now: S.now });
  assert.equal(S.rec.pz.n, 1, 'one of the 3 pauses used');
  assert.equal(S.rec.pz.rf, 1);
  assert.ok(Math.abs(dueMs(S.rec, S.now) - ckT) < 1, 'the clock stands at the checkpoint (never ahead of the board)');
  assert.equal(S.move('checkpoint', { at: S.rec.len, add: '', k: ckK + 10 }).refused, 'paused', 'nothing but a resume while paused');
  // the phone rebuilds from the stored log (the start's answer) and resumes
  const log = joinChunks(S.chunks, S.rec.len);
  const R = replay(log, SEED, { to: S.rec.k });
  assert.ok(R.ok);
  P = phone(S); P.run = R.run; P.run.log = log; P.sent = log.length;
  const r = S.move('resume');
  P.pm = r.resp.pm; P.go = r.resp.go;
  assert.ok(Math.abs(P.tick() - ckK) <= 1, `the phone's clock at the checkpoint (${P.tick()} vs ${ckK})`);
  assert.ok(lost > 34_000 && Math.abs(S.rec.pz.ms - lost) < 50, `the pause = the time since the checkpoint (${S.rec.pz.ms} vs ${lost})`);
  const bad = runFor(S, P, 35_000);
  assert.equal(bad, null, 'the run goes on — its checkpoints accepted');
  if (!S.rec.e) P.send();
  assert.ok(S.rec.k > ckK + 600, 'the run went on past the checkpoint');
  if (S.rec.e) return;   // (the bot topped out in that stretch — the refresh + resume above is what this test is for)
  // two more refreshes use the other two; the 4th ends the run at its last checkpoint
  for (let i = 2; i <= PAUSES; i++) { S.now += 5000; S.rec = begin(S.rec, { startedAt: S.rec.st, now: S.now }); assert.equal(S.rec.pz.n, i); S.move('resume'); }
  const before = S.rec.t;
  S.now += 9000;
  S.rec = begin(S.rec, { startedAt: S.rec.st, now: S.now });
  assert.equal(S.rec.e, 1); assert.equal(S.rec.o, 'abandoned'); assert.equal(S.rec.t, before, 'ended AT its last checkpoint');
  const F = S.finish();
  assert.ok(F.score != null && F.t === before, `scored from the checkpoint — ONE replay there (${F.refused || ''})`);
});

test('PLAYER PAUSES: 3 a run, the board\'s clock stopped (server-timed), a 4th refused; 20 minutes in all — over it the run ends at its checkpoint', () => {
  const S = server(); const P = phone(S);
  S.now = S.rec.go;
  runFor(S, P, 8000);
  for (let i = 1; i <= PAUSES; i++) {
    const r = P.send('ppause');
    assert.ok(!r.refused, r.refused);
    assert.equal(S.rec.pz.n, i); P.paused = true;
    const k0 = S.rec.k;
    S.now += 60_000;
    assert.ok(Math.abs(dueMs(S.rec, S.now) - S.rec.t) < 200, 'the clock stands still while paused');
    const back = S.move('resume');
    P.pm = back.resp.pm; P.paused = false;
    assert.ok(Math.abs(P.tick() - k0) < 30, 'back where it paused');
    runFor(S, P, 3000);
  }
  assert.equal(P.send('ppause').refused, undefined, 'a 4th with a chunk: the chunk lands …');
  assert.equal(S.rec.pz.at, undefined, '… but no pause opens');
  assert.equal(S.move('ppause', {}).refused, 'pause_limit');
  // the 20 minutes: a fresh run, one long pause
  const S2 = server(); const P2 = phone(S2);
  S2.now = S2.rec.go; runFor(S2, P2, 7000);
  P2.send('ppause');
  S2.now += PAUSE_MS + 1000;
  assert.ok(abandoned(S2.rec, S2.now), 'over the 20 minutes: abandoned');
  const r = S2.move('resume');
  assert.equal(S2.rec.e, 1); assert.equal(S2.rec.o, 'pause_over'); assert.equal(r.resp.e, 1);
  assert.ok(S2.finish().score != null);
});

test('THE ROOM WINS: a room pause uses none of the 3 (only with the room checked); a resume closes it', () => {
  const S = server(); const P = phone(S);
  S.now = S.rec.go; runFor(S, P, 7000);
  assert.equal(S.move('pause', P.body(), false).refused, 'no_room_game');
  const r = P.send('pause'); void r;
  const r2 = S.move('pause', P.body(), true);
  assert.ok(!r2.refused);
  assert.equal(S.rec.pz.kd, 'r'); assert.equal(S.rec.pz.n || 0, 0, 'none of the 3');
  S.now += 5 * 60_000;
  S.move('resume');
  assert.ok(Math.abs(S.rec.rz - 5 * 60_000) < 100); assert.equal(S.rec.pz.n || 0, 0);
  assert.equal(clockOf(S.rec, S.now).left, PAUSES);
});

test('PRISM WRAP — THE ROOM WINS\' CAP: 2 FREE room pauses a run; a 3rd room start spends a player pause (its 20 minutes, its card line); with none left the run keeps its clock (its chunk still counts); the old record shape counts its game starts', () => {
  assert.equal(ROOM_FREE, 2);
  const S = server(); const P = phone(S);
  S.now = S.rec.go; runFor(S, P, 7000);
  const go = k => { const r = S.move('pause', P.body(), k); if (!r.refused && !r.resp.resync) P.sent = P.run.log.length; return r; };
  const back = ms => { S.now += ms; const r = S.move('resume'); P.pm = r.resp.pm; runFor(S, P, 2000); return r; };
  for (let i = 1; i <= 2; i++) { const r = go(`g${i}`); assert.ok(!r.refused); assert.equal(S.rec.pz.kd, 'r', `room start ${i}: free`); assert.equal(S.rec.pz.n || 0, 0); assert.equal(r.resp.rm, undefined); back(60_000); }
  assert.ok(Math.abs(S.rec.rz - 120_000) < 100, 'both on the room\'s own clock'); assert.equal(S.rec.pz.ms || 0, 0);
  const r3 = go('g3');
  assert.ok(!r3.refused); assert.equal(S.rec.pz.kd, 'p', 'the 3rd: a PLAYER pause'); assert.equal(S.rec.pz.n, 1); assert.equal(r3.resp.left, PAUSES - 1); assert.equal(r3.resp.rm, 1, 'the card says why');
  assert.equal(go('g3').refused, undefined, 'asked again while paused: the pause as it is'); assert.equal(S.rec.pz.n, 1);
  const b3 = back(90_000);
  assert.equal(b3.resp.rm, undefined); assert.ok(Math.abs(S.rec.pz.ms - 90_000) < 600, 'on the player\'s own 20 minutes'); assert.ok(Math.abs(S.rec.rz - 120_000) < 100);
  assert.equal(go('g3').refused, 'room_used', 'ONE pause a game start, paid or free');
  for (const g of ['g4', 'g5']) { assert.ok(!go(g).refused); back(5000); }
  assert.equal(S.rec.pz.n, PAUSES);
  runFor(S, P, 1500);
  const k0 = S.rec.k, r6 = go('g6');
  assert.equal(r6.refused, 'pause_limit', 'none left: refused — the clock runs'); assert.ok(S.rec.pz.at == null && !S.rec.e); assert.ok(S.rec.k > k0 || P.run.k === k0, 'its chunk still counted'); assert.equal(S.rec.rg.g6, undefined);
  assert.equal(S.move('pause', {}, 'g7').refused, 'pause_limit');
  // a run in flight over the deploy (no `rn`): its game starts are its free ones
  const O = server(); O.rec = { ...O.rec, rg: { a: 1, b: 1 } }; O.now = O.rec.go + 1000;
  O.move('pause', {}, 'c'); assert.equal(O.rec.pz.kd, 'p'); assert.equal(O.rec.pz.n, 1);
  // a player pause never uses a free one
  const F = server(); F.now = F.rec.go + 1000; F.move('ppause', {}); F.now += 1000; F.move('resume'); F.move('pause', {}, 'a'); assert.equal(F.rec.pz.kd, 'r'); assert.equal(F.rec.rn, 1);
});

test('THE SLOW-MOTION CHECK: a log ahead of the clock is refused; a run played in slow motion (or a finish arriving late) ends at its real-time bound', () => {
  // ahead: a log built faster than real time (a bot's 60 s of play 10 s after the start)
  const S = server(); const P = phone(S);
  S.now = S.rec.go;
  const fake = createDropRun(SEED); let plan = null; const rnd = rngFrom('f');
  for (let k = 0; k < 7200 && !fake.over; k += 6) { stepTo(fake, k); const x = dropKey(fake.eng, plan, { rnd }); plan = x.plan; if (x.code) input(fake, x.code); }
  S.now += 10_000;
  assert.equal(S.move('checkpoint', { at: 0, add: fake.log, k: fake.k }).refused, 'too_early');
  // slow motion: the phone's run at half speed — once it falls SLOW_TOL behind, the run ends at the last checkpoint + MAX_TAIL of play
  const S2 = server(); const P2 = phone(S2, { speed: 0.5 });
  S2.now = S2.rec.go;
  let res = null;
  for (let i = 0; i < 400 && !S2.rec.e; i++) { res = runFor(S2, P2, CK_MS); if (res) break; }
  assert.equal(S2.rec.e, 1); assert.equal(S2.rec.o, 'late');
  assert.ok(S2.rec.t <= SLOW_TOL_MS * 2 + MAX_TAIL_MS + CK_MS, `the slowed run keeps little (${(S2.rec.t / 1000).toFixed(1)} s)`);
  const F = S2.finish();
  assert.ok(F.score != null, `a late run still scores its real-time part (${F.refused || ''})`);
  void P;
});

test('A LOST ANSWER (resync): an upload at the wrong offset is answered with the server\'s length — the phone resends from there', () => {
  const S = server(); const P = phone(S);
  S.now = S.rec.go; runFor(S, P, 35_000);
  assert.ok(S.rec.len > 0, 'a checkpoint landed');
  const r = S.move('checkpoint', { at: 0, add: 'C', k: P.run.k });
  assert.equal(r.resp.resync, true); assert.equal(r.resp.len, S.rec.len);
  assert.equal(r.record, null, 'nothing written');
  const ok = P.send();
  assert.ok(!ok.refused && !ok.resp.resync);
});

test('A TAMPERED LOG: a checkpoint is only bounded (a char no log has → refused at once); a forged lock passes the checkpoint but THE RE-PLAY CHECK at the finish refuses the run', () => {
  const S = server(); const P = phone(S);
  S.now = S.rec.go; runFor(S, P, 35_000);
  for (let i = 0; i < 200; i++) { S.now += 16; P.frame(); }
  const b = P.body();
  const keep = S.rec;
  assert.equal(S.move('checkpoint', { ...b, add: b.add + 'Q' }).refused, 'bad_log', 'a char no log has');
  assert.equal(S.rec, keep, 'the record untouched');
  const forged = { ...b, add: '1K' + b.add };
  const r = S.move('checkpoint', forged);
  assert.ok(!r.refused, 'a checkpoint is NOT replayed: the forged chunk is stored');
  S.rec = abandon(S.rec, S.now);
  const F = S.finish();
  assert.ok(F.refused, `the one replay refuses it (${F.refused})`);
  // the stash can't help a forger: the finish only reads the chunks the CHECKED length covers
  assert.equal(joinChunks({ 0: 'xx' }, 5), null);
});

test('ABANDONED: silent past every budget (or no resume possible) → the close ends it at its last checkpoint; a run with pauses left is not', () => {
  const S = server(); const P = phone(S);
  S.now = S.rec.go; runFor(S, P, 35_000);
  assert.ok(S.rec.k > 0);
  assert.equal(abandoned(S.rec, S.now + 60_000), false, 'pauses left, inside the 20 minutes: it can still come back');
  assert.equal(abandoned(S.rec, S.now + PAUSE_MS + 60_000), true, 'past the 20 minutes');
  const A = abandon(S.rec, S.now + PAUSE_MS + 60_000);
  assert.equal(A.o, 'abandoned'); assert.equal(A.t, S.rec.t);
  const F = judgeFinish(A, joinChunks(S.chunks, A.len), { seed: SEED });
  assert.ok(F.score != null && F.t === S.rec.t, `scored at its last checkpoint by ONE replay (${F.refused || ''})`);
  void COUNT_MS; void upload;
});

test('THE DROP B — AWAY WITH NO PAUSE LEFT (`aw`): checked on the server\'s clock — a short hide goes on; past SLOW_TOL_MS the run ends at the checkpoint + MAX_TAIL_MS and scores', () => {
  const S = server(); const P = phone(S);
  S.now = S.rec.go;
  runFor(S, P, 8000, { ck: false });
  P.send();
  const t0 = S.rec.t, k0 = P.run.k;
  // a claim with no real gap: nothing ends
  S.now += 5000; stepTo(P.run, P.tick());
  let r = S.move('checkpoint', P.body({ aw: 1 }));
  assert.ok(!r.refused && !S.rec.e, 'a short hide with `aw` is just a checkpoint');
  P.sent = S.rec.len;
  const t1 = S.rec.t, k1 = P.run.k;
  // away 30 s: the phone steps 15 s of play (no input) and says aw → ended late at the checkpoint + 15 s
  S.now += 30_000;
  stepTo(P.run, Math.min(P.tick(), k1 + Math.round(MAX_TAIL_MS / TICK)));
  r = S.move('checkpoint', P.body({ aw: 1 }));
  assert.equal(S.rec.e, 1); assert.equal(S.rec.o, 'late');
  assert.ok(P.run.over || Math.abs(S.rec.t - (t1 + MAX_TAIL_MS)) <= TICK, `ended at the checkpoint + 15 s (${S.rec.t} vs ${t1 + MAX_TAIL_MS})`);
  const F = S.finish();
  assert.ok(F.score != null, `scored (${F.refused || F.score})`);
  void t0; void k0;
});

// ---------------------------------------------------------------- PFIX-3 — NO HONEST RUN LOST (FABLE REVIEW 2: M1, M2, M3, S1, S2)
test('PFIX-3 — TWO UPLOADS FROM ONE OFFSET (M2 order A / S2): the checkpoint lands first, the pause\'s LONGER chunk from the same offset is in step — its tail taken, the pause granted at the BOARD\'s tick', () => {
  const S = server(); const P = phone(S);
  S.now = S.rec.go; runFor(S, P, 35_000);
  for (let i = 0; i < 300; i++) { S.now += 16; P.frame(); }
  const ck = P.body();                                              // the checkpoint in flight …
  for (let i = 0; i < 40; i++) { S.now += 16; P.frame(); }
  const pz = P.body();                                              // … and the hide's pause, built later from the SAME offset
  assert.equal(pz.at, ck.at); assert.ok(pz.add.length >= ck.add.length && pz.k > ck.k);
  S.now += 200;
  assert.ok(!S.move('checkpoint', ck).refused);
  const r = S.move('ppause', pz);
  assert.ok(!r.refused && !r.resp.resync, 'in step: one growing log');
  assert.ok(r.resp.pa != null && isPaused(S.rec), 'the pause is granted');
  assert.equal(S.rec.len, pz.at + pz.add.length, 'the tail past the checked length was taken');
  assert.equal(S.rec.k, pz.k);
  assert.equal(S.rec.pz.n, 1);
  assert.ok(Math.abs(dueMs(S.rec, S.now) - pz.k * TICK) < 1, 'the clock stands at the board\'s tick (the pause backdated by the call\'s own time)');
  assert.equal(joinChunks(S.chunks, S.rec.len), P.run.log.slice(0, S.rec.len), 'the stored log has no hole');
  // the same chunk again from the old offset (THE ROOM WINS' pause after the close's checkpoint — S2): nothing new, still in step
  const S2 = server(); const P2 = phone(S2);
  S2.now = S2.rec.go; runFor(S2, P2, 9000, { ck: false });
  const b = P2.body();
  assert.ok(!S2.move('checkpoint', b).refused);
  const r2 = S2.move('pause', b, true);
  assert.ok(!r2.refused && r2.resp.pa != null && S2.rec.pz.kd === 'r', 'the room\'s pause is granted though its chunk had already landed');
  assert.equal(S2.rec.pz.n || 0, 0, 'free');
});

test('PFIX-3 — A PAUSE NEVER WAITS ON ITS CHUNK (M2): an out-of-step ppause / pause STILL pauses — `resync: true` + the pause\'s clock, nothing of the chunk counted', () => {
  const S = server(); const P = phone(S);
  S.now = S.rec.go; runFor(S, P, 35_000);
  const len = S.rec.len, k = S.rec.k;
  // an OLDER body (shorter, behind the record) — it brings nothing in step
  const r = S.move('ppause', { at: 0, add: P.run.log.slice(0, 3), k: 5 });
  assert.ok(!r.refused);
  assert.equal(r.resp.resync, true); assert.equal(r.resp.len, len);
  assert.ok(r.resp.pa != null && isPaused(S.rec), 'paused all the same');
  assert.equal(S.rec.len, len); assert.equal(S.rec.k, k); assert.equal(S.rec.pz.n, 1);
  assert.equal(r.resp.left, PAUSES - 1);
  // a checkpoint out of step is still only a resync (no pause, nothing written)
  const S2 = server(); const P2 = phone(S2);
  S2.now = S2.rec.go; runFor(S2, P2, 35_000);
  const c = S2.move('checkpoint', { at: 0, add: 'C', k: 3 });
  assert.equal(c.resp.resync, true); assert.equal(c.record, null);
  // THE ROOM WINS, out of step: granted, free
  const rr = S2.move('pause', { at: 0, add: 'C', k: 3 }, true);
  assert.equal(rr.resp.resync, true); assert.equal(S2.rec.pz.kd, 'r'); assert.equal(S2.rec.pz.n || 0, 0);
  // `ns` (the api could not store the chunk): never counted — a resync
  const S3 = server(); const P3 = phone(S3);
  S3.now = S3.rec.go; runFor(S3, P3, 9000, { ck: false });
  const u = upload(S3.rec, { ...P3.body(), ns: 1 }, { now: S3.now });
  assert.equal(u.resync, true);
});

test('PFIX-3 — THE LOST HIDE (M3): a ppause that arrives far behind the clock with a pause left = a BACKDATED pause (one of the 3) — the run goes on from the board\'s tick; none left → late, as before', () => {
  const S = server(); const P = phone(S);
  S.now = S.rec.go;
  runFor(S, P, 55_000);
  const k0 = P.run.k, body = P.body();                              // the page hides at 55 s — the hide's call is LOST
  assert.ok(body.add.length > 0 && S.rec.k < k0);
  S.now += 60_000;                                                  // asked again on the return, 60 s later
  const r = S.move('ppause', body);
  assert.ok(!r.refused, r.refused);
  assert.ok(!S.rec.e, 'the run is NOT ended late');
  assert.equal(S.rec.pz.n, 1, 'one of the 3');
  assert.equal(S.rec.k, k0); assert.equal(S.rec.len, body.at + body.add.length, 'the hide\'s chunk is in');
  assert.ok(Math.abs(S.rec.pz.at - (S.now - 60_000)) < 20, `backdated to the hide (${S.now - S.rec.pz.at} ms back)`);
  assert.ok(Math.abs(dueMs(S.rec, S.now) - k0 * TICK) < 1, 'the clock stands at the board');
  P.sent = S.rec.len; P.paused = true;
  S.now += 5000;
  const back = S.move('resume');
  P.pm = back.resp.pm; P.paused = false;
  assert.ok(Math.abs(P.tick() - k0) <= 1, 'RESUME: the board is exactly where it hid — nothing fast-forwards');
  assert.ok(Math.abs(S.rec.pz.ms - 65_000) < 30, 'the whole time away is pause time (inside the 20 minutes)');
  assert.equal(runFor(S, P, 20_000), null, 'the run goes on');
  if (!S.rec.e) P.send();
  if (!S.rec.e) { S.rec = abandon(S.rec, S.now); }
  const F = S.finish();
  assert.ok(F.score != null && F.t >= k0 * TICK, `scored past the hide (${F.refused || F.t})`);
  // no pause left: the same late call ends the run at its real-time bound (the old rule)
  const S2 = server(); const P2 = phone(S2);
  S2.now = S2.rec.go; runFor(S2, P2, 8000, { ck: false });
  for (let i = 1; i <= PAUSES; i++) { P2.send('ppause'); S2.now += 1000; const b = S2.move('resume'); P2.pm = b.resp.pm; runFor(S2, P2, 2000, { ck: false }); }
  P2.send();
  const t2 = S2.rec.t, b2 = (runFor(S2, P2, 3000, { ck: false }), P2.body());
  S2.now += 60_000;
  const r2 = S2.move('ppause', b2);
  assert.equal(S2.rec.e, 1); assert.equal(S2.rec.o, 'late'); assert.equal(r2.resp.e, 1);
  assert.ok(S2.rec.t <= t2 + MAX_TAIL_MS + TICK);
  // over the 20 minutes: not backdated — late
  const S3 = server(); const P3 = phone(S3);
  S3.now = S3.rec.go; runFor(S3, P3, 8000, { ck: false });
  const b3 = P3.body();
  S3.now += PAUSE_MS + 5000;
  S3.move('ppause', b3);
  assert.equal(S3.rec.e, 1); assert.equal(S3.rec.o, 'late');
});

test('PFIX-3 — THE CHUNK STORE (M2 order B, S1): keyed by offset + length — a SHORTER chunk never replaces a longer one; stored only for a run in flight the judge would take; the join reads both key forms', () => {
  // the join: two chunks at ONE offset → the furthest-reaching wins; the old `{offset}` keys still read
  assert.equal(joinChunks({ '0_5': 'LLRRC', '0_3': 'LLR', 5: 'XK' }, 7), 'LLRRCXK');
  assert.equal(joinChunks({ 0: 'LLR', '3_4': 'RCXK' }, 7), 'LLRRCXK');
  assert.equal(joinChunks({ '0_3': 'LLR', '5_2': 'XK' }, 7), null, 'a hole is a hole');
  assert.equal(chunkKey(12, 'LLR'), '12_3');
  // order B: the pause (longer) lands first, then the checkpoint in flight (shorter, the same offset)
  const S = server(); const P = phone(S);
  S.now = S.rec.go; runFor(S, P, 35_000);
  for (let i = 0; i < 300; i++) { S.now += 16; P.frame(); }
  const ck = P.body();
  for (let i = 0; i < 40; i++) { S.now += 16; P.frame(); }
  const pz = P.body();
  assert.ok(pz.add.length > ck.add.length, 'the pause carries more');
  assert.ok(!S.move('ppause', pz).refused);
  const keys = Object.keys(S.chunks).length;
  assert.equal(S.move('checkpoint', ck).refused, 'paused');
  assert.equal(Object.keys(S.chunks).length, keys, 'the late, shorter chunk is NOT stored');
  assert.equal(joinChunks(S.chunks, S.rec.len), P.run.log.slice(0, S.rec.len), 'the log has no hole');
  P.sent = S.rec.len; P.paused = true;
  S.now += 3000; const b = S.move('resume'); P.pm = b.resp.pm; P.paused = false;
  // … and the same without a pause (a checkpoint that timed out on the phone, landing after its longer retry — S1b)
  for (let i = 0; i < 200; i++) { S.now += 16; P.frame(); }
  const short = P.body();
  for (let i = 0; i < 200; i++) { S.now += 16; P.frame(); }
  assert.ok(!P.send().refused);
  const z = S.move('checkpoint', short);
  assert.ok(z.resp.resync || z.record == null, 'the zombie brings nothing');
  runFor(S, P, 10 * 60_000);
  assert.ok(P.run.over);
  P.send();
  const F = S.finish();
  assert.ok(F.score != null, `the finish still scores (${F.refused || ''})`);
  assert.equal(F.score, scoreOf(P.run.k * TICK, P.run.eng.lines));
  // storable: the gate
  const S2 = server(); const P2 = phone(S2);
  S2.now = S2.rec.go; runFor(S2, P2, 9000, { ck: false });
  const body = P2.body();
  assert.equal(storable(null, body, { now: S2.now }), false, 'no run → nothing stored');
  assert.equal(storable(S2.rec, body, { now: S2.now }), true);
  assert.equal(storable(S2.rec, { ...body, at: 5 }, { now: S2.now }), false, 'past the checked length');
  assert.equal(storable(S2.rec, { ...body, add: '' }, { now: S2.now }), false);
  assert.equal(storable(S2.rec, { ...body, k: body.k + 120 * 30 }, { now: S2.now }), false, 'ahead of the clock');
  assert.equal(storable(S2.rec, { ...body, add: body.add + 'Q' }, { now: S2.now }), false, 'not a log');
  assert.equal(storable({ ...S2.rec, e: 1, o: 'fin' }, body, { now: S2.now }), false, 'an ended run');
  assert.equal(storable({ ...S2.rec, pz: { n: 1, ms: 0, at: S2.now, kd: 'p' } }, body, { now: S2.now }), false, 'a paused run');
  S2.move('checkpoint', body);
  assert.equal(storable(S2.rec, body, { now: S2.now }), false, 'nothing new');
});

// ---------------------------------------------------------------- PFIX-3 Group B — THE EDGES (FABLE REVIEW 2: S3, S4)
test('PFIX-3 — A REFUSED FINISH IS NEVER A DEAD END (S3): scored at the LAST POINT the stored log can prove — a forged tail, a hole, a claim the replay does not reach; nothing provable → the floor', () => {
  // an honest run: the rescue is the finish (no reason)
  const S0 = server(); const P0 = phone(S0);
  S0.now = S0.rec.go; runFor(S0, P0, 40_000); S0.rec = abandon(S0.rec, S0.now);
  const ok0 = rescueFinish(S0.rec, S0.chunks, { seed: SEED });
  assert.equal(ok0.why, null); assert.equal(ok0.score, S0.finish().score);
  // a forged lock in the LAST chunk: the finish refuses the run; the rescue keeps everything before the forgery
  const S = server(); const P = phone(S);
  S.now = S.rec.go; runFor(S, P, 35_000);
  const t1 = S.rec.t, k1 = S.rec.k;
  for (let i = 0; i < 200; i++) { S.now += 16; P.frame(); }
  const b = P.body();
  assert.ok(!S.move('checkpoint', { ...b, add: '1K' + b.add }).refused);
  S.rec = abandon(S.rec, S.now);
  assert.ok(S.finish().refused, 'the one replay refuses it');
  const R = rescueFinish(S.rec, S.chunks, { seed: SEED });
  assert.ok(R.why, `the reason (${R.why})`);
  assert.ok(R.k >= k1 - 120 && R.k <= S.rec.k && R.t >= t1 - 1000, `scored where the log still checks out — just before the forged event (tick ${R.k}; the last good checkpoint ${k1})`);
  assert.equal(R.score, scoreOf(R.t, R.lines));
  // a HOLE (a chunk never stored): nothing past the last event the store holds is proven
  const S2 = server(); const P2 = phone(S2);
  S2.now = S2.rec.go;
  runFor(S2, P2, 7000, { ck: false }); P2.send();
  const tA = S2.rec.t;
  for (let i = 0; i < 3; i++) { runFor(S2, P2, 5000, { ck: false }); P2.send(); }
  S2.rec = abandon(S2.rec, S2.now);
  const keys = Object.keys(S2.chunks).sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
  assert.ok(keys.length >= 3, `${keys.length} chunks`);
  const lost = keys[1], firstLen = S2.chunks[keys[0]].length;
  delete S2.chunks[lost];
  assert.equal(joinChunks(S2.chunks, S2.rec.len), null);
  assert.equal(joinPrefix(S2.chunks, S2.rec.len).length, firstLen, 'the join holds together up to the hole');
  assert.equal(judgeFinish(S2.rec, joinChunks(S2.chunks, S2.rec.len), { seed: SEED }).refused, 'log_missing');
  const R2 = rescueFinish(S2.rec, S2.chunks, { seed: SEED });
  assert.equal(R2.why, 'log_missing');
  assert.ok(R2.t > tA - 3000 && R2.t <= tA + TICK && R2.t < S2.rec.t - 5000, `scored at the last event before the hole (${(R2.t / 1000).toFixed(1)} s of a ${(S2.rec.t / 1000).toFixed(1)} s run; the first chunk reached ${(tA / 1000).toFixed(1)} s) — never the unproven rest`);
  // nothing stored at all → the floor
  const R3 = rescueFinish(S2.rec, {}, { seed: SEED });
  assert.equal(R3.score, 0); assert.equal(R3.why, 'log_missing');
  // a `fin` the replay does not reach (the run is NOT over at its tick): scored as the time at that tick
  const S4 = server(); const P4 = phone(S4);
  S4.now = S4.rec.go; runFor(S4, P4, 12_000, { ck: false });
  S4.move('checkpoint', { ...P4.body(), fin: 1 });
  assert.equal(S4.finish().refused, 'not_over');
  const R4 = rescueFinish(S4.rec, S4.chunks, { seed: SEED });
  assert.equal(R4.why, 'not_over'); assert.equal(R4.k, S4.rec.k);
});

test('PFIX-3 — THE PHONE\'s CLOCK (S4): the largest offset estimate wins (a slow answer never moves the run\'s clock back); a far smaller one (the phone\'s clock was moved) is believed', () => {
  assert.equal(clockOffset(1000, 1200), 1200, 'a quicker answer: a better (larger) estimate');
  assert.equal(clockOffset(1200, -1300), 1200, 'an answer that took 2.5 s: NOT believed — the board no longer freezes for it');
  assert.equal(clockOffset(1200, 1200 - OFF_RESET_MS + 1), 1200);
  assert.equal(clockOffset(1200, 1200 - OFF_RESET_MS - 1), 1200 - OFF_RESET_MS - 1, 'the phone\'s own clock jumped forward: re-based');
  assert.equal(clockOffset(NaN, 5), 5); assert.equal(clockOffset(7, NaN), 7);
});

// ---------------------------------------------------------------- THE TWO CHEATS (Dec 23 — the server review's D4 + D6; docs/games/passes/drop-cheats.md)
/** a player who LIVES: one recorded run (over 6 minutes on this seed), its log's length at every tick — what a phone holds at any moment of play */
const LIVE = (() => {
  const seed = '38', run = createDropRun(seed), rnd = rngFrom('p'), len = [0];
  let plan = null, next = 0;
  for (let k = 1; !run.over; k++) {
    stepTo(run, k);
    if (!run.over && k >= next) { next = k + 4; const r = dropKey(run.eng, plan, { rnd }); plan = r.plan; if (r.code) input(run, r.code); }
    len[run.k] = run.log.length;
  }
  assert.ok(run.k * TICK > 6 * 60_000);
  return { seed, log: run.log, len, k: run.k };
})();
const tickAt = ms => Math.floor(ms / TICK);
/** the body a phone sends when its board stands at `ms` of play and the server's length it knows is `at` */
const bodyAt = (ms, at) => ({ at, add: LIVE.log.slice(at, LIVE.len[tickAt(ms)]), k: tickAt(ms) });
/** real-time play from `from` to `to` ms on the run's clock, an upload at each time in `cks` */
function uploads(S, cks) { for (const ms of cks) { S.now = S.rec.go + (S.rec.pz.ms || 0) + ms; const r = S.move('checkpoint', bodyAt(ms, S.rec.len)); assert.ok(!r.refused && !r.resp.resync, `${ms}: ${r.refused}`); } }
const scored = S => { const R = S.rec.e ? S.rec : abandon(S.rec, S.now); return judgeFinish(R, joinChunks(S.chunks, R.len), { seed: LIVE.seed }); };
const stored = c => Object.values(c).reduce((n, v) => n + v.length, 0);

test('D4 — A LATE PAUSE, HONEST: 10 s, 1, 5 and 15 minutes away, the last upload delivered or LOST → the run is back at the very tick it hid, one pause used, and scores past it', () => {
  for (const away of [10_000, 60_000, 5 * 60_000, 15 * 60_000]) for (const lost of [false, true]) {
    const what = `${away / 1000} s away, the last upload ${lost ? 'lost' : 'delivered'}`, HID = 118_000;
    const S = server(); uploads(S, lost ? [30_000, 60_000] : [30_000, 60_000, 90_000]);
    const body = bodyAt(HID, S.rec.len);
    S.now = S.rec.go + HID + away;
    const r = S.move('ppause', body);
    assert.ok(!r.refused && !S.rec.e && !r.resp.resync, `${what}: paused, its play taken`);
    assert.equal(S.rec.k, body.k, what); assert.equal(S.rec.len, LIVE.len[body.k], what); assert.equal(S.rec.pz.n, 1, what);
    assert.ok(Math.abs(dueMs(S.rec, S.now) - HID) < 2 * TICK, `${what}: the clock stands at the board`);
    S.now += 5000; S.move('resume');
    assert.ok(Math.abs(S.rec.pz.ms - away - 5000) < 2 * TICK, `${what}: all of it is pause time`);
    uploads(S, [140_000, 170_000]);
    const F = scored(S);
    assert.ok(F.score != null && Math.abs(F.t - 170_000) < 2 * TICK, `${what}: scored past the hide (${F.refused || F.t})`);
  }
});

test('D4 — THE SLOW LINE: the longest stretch an honest phone can owe (two calls that each take their whole time limit, the second one lost) is still taken; the limit is the phone\'s own', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../js/profile/api.js', import.meta.url), 'utf8');
  const T = Number(/const TIMEOUT = (\d+);/.exec(src)[1]);
  assert.ok(src.includes('(opts.timeout || TIMEOUT) + 1000)'), 'a call is given up at TIMEOUT + 1 s');
  const worst = 2 * (T + 1000 + CK_MS);
  assert.ok(LATE_PLAY_MS >= worst + 500 && LATE_PLAY_MS <= worst + 5000, `${LATE_PLAY_MS} ms for a worst honest stretch of ${worst} ms`);
  const S = server(); uploads(S, [30_000]);
  const body = bodyAt(30_000 + worst, S.rec.len);
  S.now = S.rec.go + 30_000 + worst + 5 * 60_000;
  S.move('ppause', body);
  assert.ok(!S.rec.e && S.rec.k === body.k && isPaused(S.rec));
});

test('D4 — THE CHEAT: more play than that in ONE late pause (minutes in slow motion) is not taken — the run is back at its last checkpoint, the slow stretch gone; nothing of it is stored', () => {
  // the first 5 minutes of the run played over 20 (a clock at a quarter of its speed), nothing sent, then ONE ppause
  const S = server(); S.now = S.rec.go + 19.5 * 60_000;
  const r = S.move('ppause', bodyAt(5 * 60_000, 0));
  assert.ok(S.rec.k === 0 && S.rec.len === 0, `the slow play is NOT on the record (tick ${S.rec.k})`);
  assert.equal(stored(S.chunks), 0, 'nor in the store (it would stand in front of the run played from here)');
  const ahead = x => x.k0 * TICK - (x.pa - x.go - x.pm);              // (how the phone knows: its board against the pause's own clock — view.js)
  assert.ok(r.resp.resync === true && r.resp.k === 0 && ahead({ k0: tickAt(5 * 60_000), ...r.resp }) > 299_000, 'the phone is told: the clock stands at the checkpoint');
  assert.ok(ahead({ k0: tickAt(5 * 60_000), ...S.move('ppause', bodyAt(5 * 60_000, 0)).resp }) > 299_000, '… and told again when it asks again (the first answer lost)');
  assert.equal(S.rec.pz.n, 1, 'one of the 3');
  // … after a checkpoint: exactly there; played on from there in real time, it scores
  const B = server(); uploads(B, [30_000, 60_000]);
  const at = { k: B.rec.k, len: B.rec.len, t: B.rec.t };
  B.now = B.rec.go + 60_000 + 12 * 60_000;
  B.move('ppause', bodyAt(60_000 + 3 * 60_000, B.rec.len));
  assert.deepEqual({ k: B.rec.k, len: B.rec.len, t: B.rec.t }, at, 'back at the checkpoint, its log untouched');
  assert.ok(Math.abs(dueMs(B.rec, B.now) - at.t) < 1, 'the clock too');
  B.move('resume');
  assert.equal(B.move('checkpoint', bodyAt(240_000, B.rec.len)).refused, 'too_early', 'the slow stretch can not be handed in after the RESUME either');
  uploads(B, [90_000, 120_000]);
  const F = scored(B);
  assert.ok(F.score != null && Math.abs(F.t - 120_000) < 2 * TICK, `the run goes on from there and scores (${F.refused || F.t})`);
  // the same upload as a plain checkpoint, or past the 20 minutes: ended late, as before
  const C = server(); C.now = C.rec.go + 12 * 60_000; C.move('checkpoint', bodyAt(3 * 60_000, 0)); assert.equal(C.rec.o, 'late');
  const E = server(); E.now = E.rec.go + PAUSE_MS + 60_000; E.move('ppause', bodyAt(3 * 60_000, 0)); assert.equal(E.rec.o, 'late');
});

test('D4 — A MISTAKE IS NEVER TAKEN BACK: a chunk that starts inside the CHECKED log can not replace it (a late pause or a plain checkpoint) — only what is new is kept; the same chunk sent again by an honest phone is still taken', () => {
  for (const action of ['ppause', 'checkpoint']) {
    const S = server(); uploads(S, [30_000]);
    const checked = joinChunks(S.chunks, S.rec.len), k = tickAt(50_000);
    // the same 50 s, its first piece placed another way, sent whole from offset 0
    const other = 'L'.repeat(3) + LIVE.log.slice(0, LIVE.len[k]);
    S.now = S.rec.go + 50_000 + (action === 'ppause' ? 60_000 : 0);
    S.move(action, { at: 0, add: other, k });
    assert.ok(joinChunks(S.chunks, S.rec.len).startsWith(checked), `${action}: the checked log stands as it was`);
    // honest: the answer to the 30 s checkpoint was lost, so the phone's next chunk starts from the old offset
    const H = server(); uploads(H, [30_000]);
    H.now = H.rec.go + 50_000 + (action === 'ppause' ? 60_000 : 0);
    H.move(action, bodyAt(50_000, 0));
    assert.ok(H.rec.k === k && !H.rec.e && joinChunks(H.chunks, H.rec.len) === LIVE.log.slice(0, LIVE.len[k]), `${action}: an honest overlap is taken`);
  }
});

test('D6 — THE CHUNK STORE IS BOUNDED: overlapping chunks store only what is new; everything stored for a run stays ≤ STORE_MAX, however it is sent', () => {
  const J = n => 'L'.repeat(n);
  // the review's probe: 24,000 chars, each overlapping all but ONE new char
  const S = server(); S.now = S.rec.go + 1500;
  S.move('checkpoint', { at: 0, add: J(24_000), k: 180 });
  for (let i = 0; i < 30; i++) S.move('checkpoint', { at: S.rec.len - 23_999, add: J(24_000), k: 180 });
  assert.equal(S.rec.len, 24_030);
  assert.equal(stored(S.chunks), 24_030, 'stored = the log, once (it was 744,000)');
  // stored, but never counted (400 calls in parallel: each one stores before any of them moves the run): they take room all the same
  let rec = newRecord(1_000_000), sum = 0, n = 0;
  for (let i = 0; i < 400; i++) { const c = keep(rec, { at: 0, add: J(24_000 - i), k: 180 }, { now: rec.go + 1500, action: 'checkpoint' }); if (!c) continue; n++; sum += c.add.length; rec = c.record; }
  assert.ok(sum <= STORE_MAX && n >= 1 && n < 10, `400 parallel chunks: ${n} stored, ${sum} chars (≤ ${STORE_MAX})`);
  // a run under way over the deploy (no counter yet): what its log holds counts as stored, and it goes on
  const old = len => ({ ...newRecord(1e6), len });
  assert.equal(keep(old(STORE_MAX - 10), { at: STORE_MAX - 10, add: J(11), k: 5 }, { now: 1e6 + 5000, action: 'checkpoint' }), null);
  const o = keep(old(5000), { at: 5000, add: J(100), k: 5 }, { now: 1e6 + 5000, action: 'checkpoint' });
  assert.equal(o && o.record.sz, 5100);
});

test('D6 — AN HONEST 8:00 ON A BAD LINE FITS: the busiest hands, an upload every 15 s, every second answer lost + sent again → far inside the bound, the whole log joins', () => {
  // (no hands hold 8 minutes on this seed: the log's own pace, stretched to 8:00)
  const full = Math.ceil(LIVE.log.length * END_TICK / LIVE.k), log = (LIVE.log + LIVE.log).slice(0, full);
  const S = server(); let sent = 0, calls = 0;
  for (let t = 15_000; t <= 480_000; t += 15_000) {
    S.now = S.rec.go + t;
    const r = S.move('checkpoint', { at: sent, add: log.slice(sent, Math.floor(full * t / 480_000)), k: Math.floor(t / TICK) }); calls++;
    assert.ok(!r.refused && !r.resp.resync, `${t}: ${JSON.stringify(r)}`);
    if (calls % 2) sent = S.rec.len;                               // (else: it landed, its answer was lost — the next one starts from the old offset)
  }
  assert.equal(S.rec.len, full); assert.equal(joinChunks(S.chunks, full), log);
  assert.ok(stored(S.chunks) === full && full * 2.5 < STORE_MAX, `8:00 at the busiest = ${full} chars, stored ${stored(S.chunks)} of ${STORE_MAX}`);
});
