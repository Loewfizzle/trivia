// BORDERLINE'S DAILY — THE JUDGE (api/_lib/borderline-run.js; docs/borderline.md "THE DAILY"): the clock's edges, a double send, a way back at every step, the tie, nothing told early.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dealDay, capitalOrder } from '../api/_lib/borderline-deck.js';
import { act, tidy, viewOf, sumOf, told, showOf, timeOf, limitOf as theirs, sound, tooFast, newRun, STEPS, FIND_AT, AUTO, LATE, NET, BL_HOLD } from '../api/_lib/borderline-run.js';
import { dailyPoints } from '../js/core/daily-points.js';
import { readFileSync } from 'node:fs';
import { limitOf } from '../js/games/borderline/stop.js';
import { limitOf as pages } from '../js/games/borderline/steps.js';

const set = dealDay(null, 'd20261228', 'secret'.repeat(8)).set, T0 = 1_800_000_000_000, store = r => (r == null ? r : JSON.parse(JSON.stringify(r, (k, v) => (Array.isArray(v) && !v.length ? undefined : v))));      // (as the database keeps it)
const rightOf = k => (k < FIND_AT ? set.w[k >> 1].asks[k & 1] : set.s[capitalOrder(set.s)[k - FIND_AT - 1]].ask).right;
const good = k => (k === FIND_AT ? { k, put: set.s.map(s => s.key) } : { k, i: rightOf(k) }), bad = k => (k === FIND_AT ? { k, put: [null, 'TX', null, null, null].map((x, i) => (set.s[i].key === x ? null : x)) } : { k, i: (rightOf(k) + 1) % 4 });
/** a phone + a server: every move on the stored record */
function player({ st = T0 } = {}) {
  const P = { rec: null, now: st, replies: [], do(action, body) { const r = act(action, body, { record: P.rec, startedAt: st, now: P.now, set, room: body && body.room }); if (r.record) P.rec = store(r.record); if (r.resp) P.replies.push(r.resp); return r; }, start() { P.rec = store(P.rec ? tidy(P.rec, P.now) : newRun(st)); const v = viewOf(P.rec, set); P.replies.push(v); return v; },
    /** the show, then the question for `ms`, then the answer */
    play(k, ms, body = good(k), extra = {}) { P.now += showOf(P.rec || newRun(st), set, k) - (k ? 0 : 4000); P.do('open', { k }); P.now += ms; return P.do('answer', { ...body, ...extra }).resp; } };
  P.start(); return P;
}

test('a whole run: sixteen steps, twenty points, the time is the sum; the finish is stamped, a finished run stands', () => {
  const P = player(); let r; for (let k = 0; k < STEPS; k++) { r = P.play(k, k === FIND_AT ? 20000 : 2000); assert.equal(r.k, k); assert.ok(k === FIND_AT ? r.told.ok.every(Boolean) : r.told.ok); assert.equal(r.done, k === STEPS - 1); assert.equal(r.next ? r.next.k : 16, k + 1); }
  assert.equal(r.right, 20); assert.equal(r.ms, 15 * 2000 + 20000); assert.equal(P.rec.e, P.now); assert.ok(sound(P.rec, set)); assert.ok(!P.rec.hh); assert.equal(dailyPoints('borderline', r.right, 'd20261228'), 100);
  const was = JSON.stringify(P.rec); P.now += 5000; assert.equal(P.do('open', { k: 15 }).record, null); assert.equal(P.do('answer', { k: 15, i: 0 }).resp.again, true); assert.equal(P.do('pause', { room: 'ABCD' }).refused, 'done'); assert.equal(JSON.stringify(P.rec), was); assert.equal(tidy(P.rec, P.now + 864e5), P.rec);
  const Q = player(); for (let k = 0; k < STEPS; k++) r = Q.play(k, 3000, bad(k)); assert.equal(r.right, 0); assert.ok(sound(Q.rec, set)); assert.equal(dailyPoints('borderline', 0, 'd20261228'), 10);
});

test('THE CLOCK: 10 s for a country\'s name, 8 s for a capital; a little late still counts (a tap in a tunnel), 11 s late does not; never longer than the clock', () => {
  for (const [ms, ok, t] of [[9900, true, 9900], [10100, true, 10000], [19000, true, 10000], [21000, false, 10000]]) { const r = player().play(0, ms); assert.equal(r.told.ok, ok, `${ms}`); assert.equal(r.told.ms, t); assert.equal(r.told.pick, ok ? rightOf(0) : -1); assert.equal(r.next.k, 1); }
  for (const [ms, ok, t] of [[7900, true, 7900], [8100, true, 8000], [17000, true, 8000], [19000, false, 8000]]) { const P = player(); P.play(0, 1000); const r = P.play(1, ms); assert.equal(r.told.ok, ok, `a capital, ${ms}`); assert.equal(r.told.ms, t); assert.equal(r.next.k, 2); }
  for (const [ms, n] of [[44900, 5], [54000, 5], [56000, 0]]) { const P = player(); for (let k = 0; k < FIND_AT; k++) P.play(k, 2000); const r = P.play(FIND_AT, ms); assert.equal(r.told.ok.filter(Boolean).length, n, `the states after ${ms}`); assert.ok(r.told.ms <= 45000); }
  const P = player(); P.now += 7000; const o = P.do('open', { k: 0 }).resp; assert.equal(o.left, 10000); P.now += 3000; assert.equal(P.do('open', { k: 0 }).resp.left, 7000, 'said twice: the first one stands');
  const r = P.do('answer', { k: 0, i: -1 }).resp; assert.equal(r.told.ok, false); assert.equal(r.told.late, true); assert.equal(r.told.ms, 10000, 'a missed country costs its ten seconds'); P.now += 9000; P.do('open', { k: 1 }); P.now += 1000; assert.equal(P.do('answer', { k: 1, i: -1 }).resp.told.ms, 8000, 'a missed capital its eight');
});

test('a country handed out and never shown starts its own clock after 30 s: nobody studies it with the app closed', () => {
  const P = player(); P.now += AUTO + 5000; assert.equal(P.do('open', { k: 0 }).resp.left, 5000); P.now += 4000; const r = P.do('answer', good(0)).resp; assert.equal(r.told.ok, true); assert.equal(r.told.ms, 10000, 'and its whole clock counts');
  const Q = player(); Q.now += AUTO + 10000 + LATE + 1; const s = Q.do('answer', good(0)).resp; assert.equal(s.told.ok, false); assert.equal(s.told.late, true);
});

test('ONE RULE for every clock: the server and the page ask the same line (stop.js#limitOf), and nobody keeps a copy', () => {
  assert.deepEqual(Array.from({ length: STEPS }, (_, k) => limitOf(k)), [10000, 8000, 10000, 8000, 10000, 8000, 10000, 8000, 10000, 8000, 45000, 8000, 8000, 8000, 8000, 8000]); assert.equal(limitOf, theirs); assert.equal(limitOf, pages);
  for (const f of ['../js/games/borderline/steps.js', '../api/_lib/borderline-run.js', '../js/games/borderline/hud.js', '../js/games/borderline/stage.js', '../js/games/borderline/sound.js', '../js/games/borderline/daily-run.js']) { const s = readFileSync(new URL(f, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\/|^\/\/.*$/gm, ''); assert.ok(!/\bCLOCK\b|limitOf\s*=|\b8000\b/.test(s), f); }
});

test('the same answer sent twice counts once; another one after it changes nothing; a step that is not open is refused', () => {
  const P = player(); P.play(0, 2000, bad(0)); const was = JSON.stringify(P.rec); P.now += 400; const r = P.do('answer', bad(0)); assert.equal(r.record, null); assert.equal(r.resp.again, true); assert.equal(r.resp.told.ok, false); assert.equal(r.resp.next.k, 1);
  assert.equal(P.do('answer', good(0)).resp.told.ok, false, 'a second thought is no answer'); assert.equal(JSON.stringify(P.rec), was); assert.equal(P.do('answer', good(5)).refused, 'out_of_step'); assert.equal(P.do('open', { k: 3 }).refused, 'out_of_step');
  for (const b of [{ k: 1, i: 4 }, { k: 1, i: 1.5 }, { k: 1 }, { k: 1, i: 'x' }]) assert.equal(P.do('answer', b).refused, 'bad_answer'); assert.equal(P.do('answer', { k: 'a', i: 1 }).refused, 'bad_step'); assert.equal(JSON.stringify(P.rec), was);
});

test('the five states: names only once, unknown ones and gaps are misses, more than five are not read', () => {
  const P = player(); for (let k = 0; k < FIND_AT; k++) P.play(k, 2000); const a = set.s[0].key; assert.equal(P.do('answer', { k: FIND_AT, put: 'TX' }).refused, 'bad_answer');
  const r = P.play(FIND_AT, 9000, { k: FIND_AT, put: [a, a, 'XX', { toString: () => 'TX' }, null, a, a] }); assert.deepEqual(r.told.ok, [true, false, false, false, false]); assert.deepEqual(r.told.put, [a, null, null, null, null]); assert.equal(r.right, 11);
});

test('COMING BACK at every single step, during the show, the question and after it: the right place, every earlier mark, one question lost at most', () => {
  for (let k = 0; k < STEPS; k++) {
    const make = () => { const P = player(); for (let j = 0; j < k; j++) P.play(j, 2000, j % 3 ? good(j) : bad(j)); return P; }, marks = P => P.rec.a ? P.rec.a.map((_, j) => told(P.rec, set, j)) : [];
    const A = make(), was = marks(A), v = A.start(); assert.equal(v.next.k, k); assert.deepEqual(v.told, was); assert.equal(v.next.o, undefined, 'not on the screen yet');
    A.now += 6000; A.do('open', { k }); A.now += 3000; const w = A.start(); assert.equal(w.next.k, k); assert.equal(A.now - w.next.o, 3000, 'its clock runs on'); assert.equal(A.do('answer', good(k)).resp.next ? A.rec.k : 16, k + 1);
    const B = make(); B.now += 6000; B.do('open', { k }); B.now += 3600_000; const x = B.start(); assert.equal(x.told.length, k + 1, 'one question lost, not more'); assert.equal(x.told[k].late, true); assert.deepEqual(x.told.slice(0, k), was); assert.equal(x.next ? x.next.k : 16, k + 1); assert.equal(x.done, k === STEPS - 1); if (x.next) assert.equal(x.next.h, B.now, 'the next one is handed out now');
    if (k > FIND_AT) { assert.deepEqual(v.states, set.s.map(s => s.key)); assert.equal(v.order.length, k - FIND_AT); }
  }
});

test('THE TIE: what a phone says about its time is not read; the server measures from "it is on the screen", and a late word gains nothing', () => {
  const run = (over, play) => { const P = player(); for (let k = 0; k < STEPS; k++) play(P, k, over); return sumOf(P.rec, set).ms; }, honest = run({}, (P, k) => P.play(k, k === FIND_AT ? 15000 : 3000));
  assert.equal(honest, 15 * 3000 + 15000); assert.equal(run({ ms: 0, t: 0, used: 0 }, (P, k, o) => P.play(k, k === FIND_AT ? 15000 : 3000, good(k), o)), honest, 'claims 0 s: gains nothing');
  // it looks at the question for 3 s (15 s), and only then says "on the screen" and answers at once
  const sly = run({}, (P, k) => { P.now += showOf(P.rec, set, k) + (k === FIND_AT ? 15000 : 3000); P.do('open', { k }); P.do('answer', good(k)); }); assert.ok(sly >= honest - STEPS * NET && sly < honest, `${sly}: at most the network's ${NET} ms a step`);
  const P = player(); for (let k = 0; k < STEPS; k++) { P.now += showOf(P.rec, set, k); P.do('open', { k }); P.now += 100; P.do('answer', good(k)); } assert.equal(P.rec.hh, 1, 'and a run like that is held');
  assert.equal(timeOf({ ...newRun(T0) }, set, T0 + 100), 0);
});

test('a first call that is refused spoils nothing: the run stands at its start', () => {
  for (const b of [{ k: 99 }, { k: -1 }, {}, { k: 5 }]) { const r = act('open', b, { record: { st: T0 }, startedAt: T0, now: T0 + 900, set }); assert.ok(r.refused); const v = viewOf(tidy({ st: T0 }, T0 + 1000), set); assert.equal(v.next.k, 0); assert.equal(v.next.h, T0); const o = act('open', { k: 0 }, { record: { st: T0 }, startedAt: T0, now: T0 + 9000, set }); assert.equal(o.record.o, T0 + 9000); assert.equal(o.resp.left, 10000); }
});
test('THE HOLD: a machine\'s pace waits for the owner; a very quick person does not', () => {
  const at = (ms, find) => { const P = player(); for (let k = 0; k < STEPS; k++) P.play(k, k === FIND_AT ? find : ms); return !!P.rec.hh; }; assert.equal(at(BL_HOLD.avgMs - 20, 12000), true); assert.equal(at(BL_HOLD.avgMs + 20, 6000), false); assert.equal(at(1500, BL_HOLD.findMs - 100), true); assert.equal(at(1500, BL_HOLD.findMs + 100), false);
  const P = player(); for (let k = 0; k < STEPS; k++) P.play(k, 200, bad(k)); assert.ok(!P.rec.hh, 'tapping through a lost run is no crime'); assert.equal(tooFast({ ...P.rec, e: 0 }, set), false);
});

test('THE ROOM WINS: only with the server\'s word; the clocks stand still; a question that had been seen counts its whole clock', () => {
  const P = player(); P.now += 7000; P.do('open', { k: 0 }); P.now += 2000; assert.equal(P.do('pause', {}).refused, 'pause_limit'); assert.equal(P.do('pause', { room: 'ABCD' }).resp.paused, true); P.now += 1800_000; const v = P.start(); assert.equal(v.next.k, 0); assert.equal(P.now - v.next.o, 2000);
  P.now += 1000; const r = P.do('answer', good(0)).resp; assert.equal(r.told.ok, true); assert.equal(r.told.ms, 10000); assert.equal(P.play(1, 2500).told.ms, 2500, 'the next one as ever');
  P.do('pause', { room: 'ABCD' }); P.now += 600_000; const s = P.play(2, 1000); assert.equal(s.told.ok, true); assert.equal(s.told.ms, 10000, 'handed out before the pause, not shown yet: ten minutes with it are not free'); assert.equal(P.play(3, 1000).told.ms, 1000);
  const Q = player(); Q.do('pause', { room: 'ABCD' }); Q.now += 5 * 3600_000; assert.equal(Q.start().told.length, 1, 'a room can not stop it for ever');
});

test('NOTHING EARLY: every reply of a whole run is searched for what is still to come', () => {
  for (const wrong of [false, true]) {
    const P = player(), seen = []; for (let k = 0; k < STEPS; k++) { P.play(k, 2000, wrong ? bad(k) : good(k)); P.start(); }
    P.replies.forEach(r => { const k = r.next ? r.next.k : STEPS, raw = JSON.stringify(r); seen.push(k);
      set.w.forEach((s, i) => { if (i * 2 > k) { for (const w of [`"${s.key}"`, `"${s.name}"`]) assert.ok(!raw.includes(w) || (set.w[k >> 1] && set.w[k >> 1].asks.some(a => a.choices.includes(s.name))), `${s.name} is told at step ${k}`); } if (i * 2 + 1 > k) assert.ok(!raw.includes(`"${s.capital}"`) || k > 10, `${s.capital} is told at step ${k}`); });
      set.s.forEach(s => { if (k < FIND_AT) assert.ok(!raw.includes(`"${s.key}"`), `${s.name} is told at step ${k}`); }); capitalOrder(set.s).forEach((i, j) => { if (FIND_AT + 1 + j > k) { assert.ok(!raw.includes(`"${set.s[i].capital}"`), `${set.s[i].capital} is told at step ${k}`); if (r.order) assert.ok(!r.order.includes(i)); } });
      if (r.next) { if ('name' in r.next) assert.ok(r.next.k < FIND_AT && r.next.k % 2 === 1, 'a name only once it has been told'); assert.deepEqual(Object.keys(r.next).filter(x => !['k', 'h', 'o', 'key', 'name', 'c', 'find', 'at'].includes(x)), [], 'only what it needs'); assert.ok(!('right' in r.next)); } });
    assert.ok(seen.length > 40);
  }
});
