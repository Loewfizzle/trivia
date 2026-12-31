// BOT BLITZ P4D — THE KEPT RUNS + THE PRIVATE TEST, the pure halves (api/_lib/bbrun-pure.js · gtest-pure.js; docs/botblitz.md "THE KEPT RUNS"): the watcher changes nothing, what it saw is what happened,
// a watcher that fails costs nothing; the row, the pruning, the line of a player; the link's steps.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWatch, whatOf, openRow, closeRow, isClosed, stateOf, toDrop, phoneOf, lineOfPlayer, KEEP_MS, KEEP_N, OPEN_MS, LOSS_TICKS } from '../api/_lib/bbrun-pure.js';
import { newSecret, sameSecret, makeStep, offStep, removeStep, joinStep, opens, LINK_MAX, TEST_GAMES } from '../api/_lib/gtest-pure.js';
import { judge } from '../api/_lib/botblitz.js';
import { createRun, steer, step, isOver, resultOf, hashOf, warnOf } from '../js/games/botblitz/engine.js';
import { createHuman, BEN } from '../js/games/botblitz/bot.js';
import { packLog, sealOf } from '../js/games/botblitz/runlog.js';
import { planAt } from '../js/games/botblitz/course.js';
import { RULES, GUN, BY, STEEL, ROCK, SUB, DIV } from '../js/games/botblitz/tuning.js';

const file = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
/** a whole run of the good test player (or of another one), + everything counted beside it by hand (the slow, plain way) */
function played(seed, who = BEN) {
  const run = createRun({ seed }), h = createHuman({ who: '', ...who }), W = createWatch(seed), ev = [], count = [0], O = { gates: 0, right: 0, red: 0, tail: 0, army: [], out: null, claws: 0, boss: null };
  while (!isOver(run)) {
    steer(run, h(run)); ev.length = 0; const want = hashOf(run); assert.ok(want >= 0); step(run, ev); const after = hashOf(run); W.step(run, ev); assert.equal(hashOf(run), after); count[run.t] = run.count; if (run.t % 3600 === 0) O.army.push(run.count);
    if (warnOf(run) === 1) { O.red++; O.tail++; } else if (!isOver(run)) O.tail = 0;
    for (const e of ev) { if (e.k === 'gate' && e.op !== GUN) { O.gates++; if (!e.miss) O.right++; } if (e.k === 'out') O.out = e; if (e.k === 'claw') O.claws++; if (e.k === 'boss') O.boss = { n: run.count, at: Math.floor(run.t / 60) }; if (e.k === 'bossdown') O.won = Math.floor(run.t / 60); }
  }
  return { run, S: W.done(run), O, count };
}
const RUNS = Array.from({ length: 24 }, (_, i) => played(`kept-${i}`, i < 16 ? BEN : {}));

test('THE WATCHER: what it stores is what happened — the gates, the red seconds, the army at every minute, what ended it, THE BOSS, the biggest loss within 15 seconds', () => {
  let bosses = 0; const ends = new Set();
  for (const { run, S, O, count } of RUNS) {
    assert.deepEqual([S.gates, S.right, S.army, S.saves, S.cracks, S.rams], [O.gates, O.right, O.army, run.saves, run.cracks, run.rams]); assert.ok(Math.abs(S.red[0] - O.red / 60) < 0.06 && Math.abs(S.red[1] - O.tail / 60) < 0.06, `${S.red} · ${O.red / 60} ${O.tail / 60}`);
    assert.equal(S.end.by, run.by); assert.ok(S.end.what && !/kind|undefined/.test(S.end.what), S.end.what); ends.add(S.end.what); if (run.by === BY + STEEL && O.out.id >= 0) { const P = planAt(run.seed, O.out.id >> 4); assert.equal(S.end.what === 'avalanche', P.plan === 'A'); assert.equal(S.end.what === 'rock storm', P.plan === 'W'); }
    let far = 0; for (let b = 1; b <= run.t; b++) for (let a = Math.max(1, b - LOSS_TICKS); a < b; a++) if (count[a] - count[b] > far) far = count[a] - count[b]; assert.equal(S.loss ? S.loss.from - S.loss.to : 0, far, 'the biggest drop, the plain way'); if (S.loss) { assert.ok(S.loss.by.length >= 1 && S.loss.by.length <= 2); assert.ok(S.loss.by.every(([w, k]) => w && k > 0)); }
    assert.equal(!!S.boss, !!O.boss); if (S.boss) { bosses++; assert.deepEqual([S.boss.n, S.boss.at, S.boss.cl], [O.boss.n, O.boss.at, O.claws]); assert.equal(S.boss.st === 'beaten', run.met === 2); if (run.met === 2) assert.equal(S.boss.end, O.won); else assert.ok(S.boss.core > 0); }
    if (run.t > 5400) assert.ok(S.order.length && S.order[0][0], 'the first big thing is named'); for (let i = 1; i < S.order.length; i++) assert.ok(S.order[i][1] >= S.order[i - 1][1]);
  }
  assert.ok(RUNS.some(q => q.S.order.some(o => o[0] === 'barrier')), 'NO WAY BACK is named (P4J)');  assert.ok(RUNS.some(q => q.S.order.some(o => o[0] === 'flood')), 'THE FLOOD too (P4K)'); assert.ok(RUNS.some(q => q.S.order.some(o => o[0] === 'giant')), 'THE GIANT, as he rises (P4L)');
  assert.ok(ends.size >= 3, [...ends].join()); assert.ok(bosses >= 2, `${bosses} of ${RUNS.length} met him`);
});

test('ONE REPLAY for the count + the record: the judge says the same with it, without it + with one that breaks', () => {
  const { run } = RUNS[0], R = resultOf(run), l = packLog(run.log), node = { go: 1e12, sd: run.seed, rs: RULES, l, t: R.ticks, w: sealOf(l, R), at: 1e12 + R.ticks * 1000 / 60 + 900 };
  const plain = judge(node), { seen, ...with1 } = judge(node, createWatch(run.seed)), warn = console.warn; assert.equal(plain.ok, true); assert.deepEqual(with1, plain); assert.deepEqual(seen, RUNS[0].S);
  console.warn = () => {}; try { for (const bad of [{ step() { throw new Error('x'); }, done: () => ({}) }, { step() {}, done() { throw new Error('y'); } }]) assert.deepEqual(judge(node, bad), plain); } finally { console.warn = warn; }
  assert.equal(judge({ ...node, w: '0'.repeat(16) }, createWatch(run.seed)).why, 'changed');
});

test('WHAT IT WAS: gray steel by where it stood, a numbered rock of THE WALL or another, else the enemy', () => {
  const seen = {}; for (let s = 0; s < 12; s++) for (let i = 11; i < 90; i++) { const P = planAt(`what-${s}`, i), w = whatOf(`what-${s}`, BY + STEEL, i * 16, -1); (seen[w] ||= new Set()).add(P.plan === 'A' || P.plan === 'W' ? P.plan : P.danger); if (P.plan === 'H') assert.equal(whatOf(`what-${s}`, BY + ROCK, i * 16), 'the wall'); }
  assert.deepEqual([...seen.avalanche], ['A']); assert.deepEqual([...seen['rock storm']], ['W']); assert.deepEqual([...seen['steel at a pair']], ['y']); assert.deepEqual([...seen['steel, two at once']], ['z']);
  assert.equal(whatOf('what-0', BY + ROCK, 12 * 16), planAt('what-0', 12).plan === 'H' ? 'the wall' : 'rock'); assert.equal(whatOf('x', SUB, -1), 'minus gate'); assert.equal(whatOf('x', DIV, -1), 'divide gate');
  for (let s = 0; s < 6; s++) for (let i = 11; i < 60; i++) if (planAt(`what-${s}`, i).plan === 'O') assert.equal(whatOf(`what-${s}`, BY + STEEL, i * 16 + 30, i), 'steel, MEGA BOT');
});

test('A ROW: open → closed once; left after 30 minutes; 30 days + 200 a player; the phone’s note is only numbers; the line of a player', () => {
  const now = 1.8e12, o = openRow({ num: 3, go: now, sd: 'r1', rs: 13, commit: 'abc' }); assert.equal(stateOf(o, now + OPEN_MS), 'open'); assert.equal(stateOf(o, now + OPEN_MS + 1), 'left'); assert.equal(isClosed(o), false); assert.equal(isClosed({ ...o, st: 'left' }), false);
  const ok = { ok: true, R: { score: 5000, ticks: 7200, peak: 300 }, held: '' }, c = closeRow({ ...o, st: 'left', lt: 9 }, { J: ok, W: RUNS[0].S, l: 'AAAA', now: now + 5 }); assert.equal(c.st, 'judged'); assert.equal(c.lt, undefined); assert.deepEqual([c.n, c.go, c.en, c.lb, c.sc, c.end], [3, now, now + 5, 4, 5000, RUNS[0].S.end]); assert.ok(isClosed(c));
  assert.equal(closeRow(o, { J: { ...ok, held: 'late' }, now }).st, 'held'); assert.equal(closeRow(o, { J: { ok: false, why: 'too fast' }, now }).why, 'too fast'); assert.equal(closeRow(o, { J: ok, off: true, now }).st, 'off'); assert.equal(JSON.parse(JSON.stringify(c)).undefined, undefined);
  const ix = Object.fromEntries(Array.from({ length: KEEP_N + 7 }, (_, i) => [`k${i}`, now - i])); assert.deepEqual(toDrop({ ...ix, old: now - KEEP_MS }, now).length, 8); assert.deepEqual(toDrop({ a: now, old: now - KEEP_MS }, now), ['old']);
  assert.deepEqual(phoneOf({ k: '<b>x</b>', w: 390, h: '844', q: -1, f: NaN, m: 1e9, uid: 'u1' }), { k: '?', w: 390, h: 844, m: 99999 }); assert.equal(phoneOf(null), null);
  assert.equal(phoneOf({ k: 'x', lt: 'megabot <b> boss boss' }).lt, 'megabot boss', 'P4E: the late models, by their own names only'); assert.ok(!('lt' in phoneOf({ k: 'x', lt: 'nothing' })) && !('lt' in phoneOf({ k: 'x', lt: 7 })));
  const L = lineOfPlayer([{ ...c, st: 'counted' }, { ...c, st: 'held', sc: 9e6, t: 3600 }, { ...c, st: 'counted', t: 10800, sc: 700 }, { ...o, go: now - OPEN_MS - 1 }], now); assert.deepEqual([L.runs, L.left, L.typ, L.best, L.top, L.ends], [3, 1, 120, 180, 5000, [c.end.what, 3]]);
});

test('THE LINK: at least 128 random bits; a new one kills the old one, TURN OFF everybody, REMOVE one + the link; eight on one link', () => {
  const a = newSecret(), b = newSecret(); assert.match(a, /^[A-Za-z0-9_-]{32}$/); assert.notEqual(a, b); assert.equal(sameSecret(a, a), true); assert.equal(sameSecret(a, b), false); for (const x of ['', null, undefined, {}, 'x']) assert.equal(sameSecret(x, x), false); assert.deepEqual(TEST_GAMES, ['botblitz']);
  let T = makeStep(null, { secret: a, now: 1 }); for (let i = 0; i < LINK_MAX; i++) { const J = joinStep(T, { s: a, pid: `p${i}`, now: 2 }); assert.equal(J.ok, true); T = J.next; } assert.equal(joinStep(T, { s: a, pid: 'p9', now: 3 }).ok, false); assert.equal(joinStep(T, { s: a, pid: 'p0', now: 3 }).next, undefined);
  const M = makeStep(T, { secret: b, now: 4 }); assert.equal(opens(M, a), false); assert.equal(opens(M, b), true); assert.equal(Object.keys(M.in).length, LINK_MAX); const R = removeStep(M, { pid: 'p3', now: 5 }); assert.equal(opens(R, b), false); assert.equal(R.in.p3, undefined); assert.equal(Object.keys(R.in).length, LINK_MAX - 1); const F = offStep(R, { now: 6 }); assert.equal(F.in, undefined); assert.equal(F.s, undefined); assert.equal(joinStep(F, { s: b, pid: 'p0', now: 7 }).ok, false); assert.equal(joinStep(T, { s: a, pid: 'constructor', now: 8 }).ok, false);
});

test('THE DOOR stands apart from the owner’s: a tester’s yes is never inside owner(), no rule names the new nodes, no restore brings the link back', async () => {
  const r = file('api/report.js'), f = r.slice(r.indexOf('export async function reportableGame'), r.indexOf('export { jaywalkSolo, jaywalkMatch };')), own = f.slice(f.indexOf('const owner ='), f.indexOf('\n', f.indexOf('const owner ='))); assert.ok(own.length > 40 && !/isTester|gtest/.test(own)); assert.match(f, /if \(await isTester\(id, await pidOf\(uid\)\)\) return true;/); assert.equal(f.match(/isTester\(/g).length, 1);
  assert.doesNotMatch(file('database.rules.json'), /gtest|bbrun/); const { SECRET, LIVE, DURABLE } = await import('../api/_lib/backup-pure.js'); assert.ok(SECRET.includes('gtest') && LIVE.includes('bbrun') && !DURABLE.includes('gtest') && !LIVE.includes('gtest')); assert.doesNotMatch(file('api/_lib/radio.js'), /gtest|isTester/);
});
