// BORDERLINE — STUDY, THE RUN (docs/borderline.md "STUDY"; the fifty states: "STUDY FOR THE 50"): every country of a continent, or every state, until its name and its capital are both right; nothing is lost, nothing comes twice in a row but the last one; it is kept after every answer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { newStudy, readStudy, tell, orderFor, coming, begun, doneWith, sizeOf, nextKey, placeFor, grow, longFor, wayOf, partly, studyBook, WAY, TURN, TOLD, BACK, EVERY } from '../js/games/borderline/study.js';
import { createHash } from 'node:crypto';
import { LIST, landOf, STATE_TIMES } from '../js/games/borderline/choices.js';
import { TOUCH } from '../js/games/borderline/touch.js';
import { BESIDE } from '../js/games/borderline/state-names.js';
import { rng } from '../js/games/borderline/questions.js';
import { createRun, start, step, answer, skip, leftOf, askOf, LONG, createRun as plainRun, longOf } from '../js/games/borderline/stop.js';

const WORLD = LIST.filter(c => c.kind === 'land').map(c => c.id), LANDS = [...WORLD, 'states'], RUNS = 200, touch = (a, b) => (BESIDE[a] || TOUCH[a].split(' ')).includes(b), timesOf = id => (id === 'states' ? STATE_TIMES : null);
/** one player: knows a share of the names + capitals from the start (the same ones all along), guesses one of four at the rest, and remembers nothing he was told */
function play(id, seed, knows, { store = false, most = 60000 } = {}) {
  const r = rng(seed), known = new Set(); for (const s of landOf(id).all) for (const q of [0, 1]) if (r() < knows) known.add(`${s.key} ${q}`);
  let S = newStudy(id, r), before = null; const asked = [], missed = new Map(), n = sizeOf(S);
  for (let i = 0; S.at; i++) {
    assert.ok(i < most, `${id} ${seed} never ends`); const { key, q } = S.at, ok = known.has(`${key} ${q}`) || r() < 0.25, left = S.left.length;
    if (q === 0 || !before || before.key !== key || before.q === 1) asked.push({ key, q, left });
    if (store) S = readStudy(id, JSON.parse(JSON.stringify(S))); assert.ok(S, 'what was kept is read back');
    before = { key, q }; const T = tell(S, ok); assert.notEqual(T, S); if (q === 1) { if (ok && S.at.name) assert.ok(T.won.includes(key)); else { missed.set(key, (missed.get(key) || 0) + 1); assert.equal(T.owed[key], S.at.name ? 'c' : 'n'); if (left) assert.ok(T.left.includes(key) || T.at.key === key, 'a missed one is still to come'); } } S = T;
    assert.equal(S.won.length + S.left.length + (S.at ? 1 : 0), n, 'nobody is lost'); assert.equal(new Set([...S.won, ...S.left, ...(S.at ? [S.at.key] : [])]).size, n);
  }
  return { S, asked, missed, n };
}

test('two hundred runs of every continent and of the fifty states, by players who know nothing, 45 %, 80 % and all of it: every country is asked, every miss comes back, none twice in a row but the last, it always ends', () => {
  for (const id of LANDS) for (let i = 0; i < RUNS; i++) {
    const knows = [0, 0.45, 0.8, 1][i % 4], P = play(id, `${id} ${i}`, knows), { S, asked, missed, n } = P; assert.ok(doneWith(S)); assert.equal(S.won.length, n); assert.equal(Object.keys(S.owed).length, 0);
    assert.equal(new Set(asked.map(a => a.key)).size, n, 'every country'); for (const [k, m] of missed) assert.equal(asked.filter(a => a.key === k).length, m + 1, `${k}: once more for every miss`);
    asked.forEach((a, j) => { if (j && asked[j - 1].key === a.key) assert.equal(asked[j - 1].left, 0, `${a.key} twice in a row, and it was not the last one`); });
    assert.equal(S.first.length, n - missed.size, 'right first time = never missed'); if (knows === 1) assert.equal(asked.length, n);
  }
});

test('the order: easy to hard by the continent\'s own five levels; two neighbours one after the other only where a level has nobody else', () => {
  let all = 0, bad = 0; const firsts = {}; for (const id of LANDS) for (let i = 0; i < 100; i++) {
    const o = orderFor(id, rng(`o ${id} ${i}`)), L = landOf(id).levels; assert.equal(new Set(o).size, landOf(id).all.length); let at = 0; for (const l of L) { assert.deepEqual(new Set(o.slice(at, at + l.length)), new Set(l.map(s => s.key)), id); at += l.length; }
    all++; if (o.some((k, j) => j && touch(o[j - 1], k))) { bad++; assert.notEqual(id, 'states', `the fifty states: never two that touch (${o})`); } (firsts[id] ||= {})[o[0]] = (firsts[id][o[0]] || 0) + 1;
  }
  assert.ok(bad <= all * 0.02, `${bad} of ${all} orders have two neighbours in a row`); for (const id of LANDS) { const f = Object.values(firsts[id]); assert.ok(f.length >= 5 && Math.max(...f) <= 50, `${id}: everybody of the first level opens it now and then (${JSON.stringify(firsts[id])})`); }
});

test('a miss: five others first, or a place or two later where it would stand beside a neighbour; fewer left: after all of them; the last one at once', () => {
  for (const id of LANDS) for (let i = 0; i < 40; i++) {
    const S = newStudy(id, rng(`m ${id} ${i}`)), k = S.at.key, T = tell(tell(S, i % 2 === 0), false), at = T.left.indexOf(k) + 1; assert.ok(at >= BACK && at <= BACK + 2, `${k} after ${at}`); assert.equal(T.owed[k], i % 2 ? 'n' : 'c'); assert.equal(T.at.key, S.left[0]);
  }
  const few = { ...newStudy('africa', rng('x')) }; few.won = few.left.splice(3); let T = tell(tell(few, false), true); assert.equal(T.left.at(-1), few.at.key); assert.equal(T.left.length, 3);
  const one = { ...few, won: [...few.won, ...few.left], left: [] }; T = tell(tell(one, true), false); assert.deepEqual(T.at, { key: one.at.key, q: 1, name: true }, 'its capital alone, straight again'); assert.equal(placeFor(T, rng('p'), one.at.key).again, true);
});

test('the name right, the capital missed: only the capital comes back; both come back after a missed name; won = both right', () => {
  let S = newStudy('europe', rng('c')); const k = S.at.key; S = tell(tell(S, true), false); while (S.at.key !== k) S = tell(S, true); assert.equal(S.at.q, 1); assert.ok(placeFor(S).only); S = tell(S, true); assert.ok(S.won.includes(k)); assert.ok(!S.first.includes(k));
  let N = newStudy('europe', rng('n')); const m = N.at.key; N = tell(tell(N, false), true); assert.ok(!N.won.includes(m)); while (N.at.key !== m) N = tell(N, true); assert.equal(N.at.q, 0); assert.ok(!placeFor(N).only); N = tell(N, true); N = tell(N, true); assert.ok(N.won.includes(m));
});

test('it is kept at every step and taken up there; what does not hold together starts over', () => {
  for (const id of LANDS) for (const k of [0, 0.45, 1]) assert.ok(doneWith(play(id, `kept ${id} ${k}`, k, { store: true }).S));
  const S = tell(tell(tell(newStudy('asia', rng('b')), true), false), true), ok = x => readStudy('asia', x); assert.deepEqual(ok(JSON.parse(JSON.stringify(S))), S); assert.equal(readStudy('africa', S), null, 'another continent\'s');
  for (const bad of [null, 7, 'x', [], {}, { ...S, v: 0 }, { ...S, won: ['atlantis'] }, { ...S, left: S.left.slice(1) }, { ...S, left: [...S.left, S.left[0]] }, { ...S, at: null }, { ...S, at: { key: S.at.key, q: 0, name: true } }, { ...S, owed: { [S.at.key]: 'z' } }, { ...S, first: [S.at.key] }, { ...S, won: undefined }]) assert.equal(ok(bad), null, JSON.stringify(bad));
});

test('the book: one record a continent, nothing of one touches another; a store that refuses, or holds rubbish, is this visit only', () => {
  let kept = null; const store = { get: () => kept, set: v => { kept = v; } }, B = studyBook(store, rng('book')); assert.equal(begun(B.of('africa')), false); assert.equal(kept, null, 'nothing is written before an answer');
  B.tell('africa', true); assert.equal(begun(B.of('africa')), true); B.tell('europe', false); const C = studyBook(store, rng('again')); assert.deepEqual(C.of('africa'), B.of('africa')); assert.deepEqual(C.of('europe'), B.of('europe')); C.over('africa'); assert.equal(begun(C.of('africa')), false); assert.deepEqual(studyBook(store).of('europe'), B.of('europe'));
  for (const rubbish of ['{', '[]', 'null', '7', '{"africa":{"v":1}}']) { const D = studyBook({ get: () => rubbish, set() {} }, rng('r')); assert.equal(D.of('africa').won.length, 0); assert.ok(D.of('africa').at); }
  const P = studyBook({ get() { throw new Error('private'); }, set() { throw new Error('private'); } }, rng('p')); const a = P.of('asia').at.key; P.tell('asia', true); assert.deepEqual(P.of('asia').at, { key: a, q: 1, name: true });
  for (const id of LANDS) for (const share of [0.1, 0.4, 0.97]) { const S = partly(id, share, rng(`l ${id} ${share}`)), n = sizeOf(S); assert.ok(Math.abs(S.won.length - n * share) <= 1.5, `${id} ${share}: ${S.won.length} of ${n}`); assert.ok(S.at && readStudy(id, S)); assert.ok(share > 0.2 && share < 0.9 ? Object.keys(S.owed).length >= 2 : true); }
});

/** the run as the stage plays it: every answer goes into the record, the place after it into the run, before the reveal is over */
function run(id, seed, knows) {
  const r = rng(seed); let S = newStudy(id, r), t = 1000; const R = createRun({ stops: [placeFor(S, r)], free: longFor, times: timesOf(id) }, t), seen = [], ways = []; start(R, t); ways.push(wayOf(R)); seen.push(['spin', 0, 0]);
  for (let i = 0; R.phase !== 'end' && i < 400000; i++) {
    t += 50; for (const p of step(R, t)) { seen.push([p, R.i, R.q]); if (p === 'spin') ways.push(wayOf(R)); }
    if (R.phase === 'q') {
      assert.equal(leftOf(R, t), Infinity); if (i % 7 === 0) t += 3600e3; assert.equal(R.stops[R.i].key, S.at.key); assert.equal(R.q, S.at.q); const a = askOf(R), ok = r() < knows; assert.ok(answer(R, ok ? a.right : (a.right + 1) % 4, t), 'an answer counts after an hour too'); assert.equal(R.ok, ok); assert.equal(R.late, false);
      const q = S.at.q, key = S.at.key; S = tell(S, ok); if (q && S.at) grow(R, placeFor(S, r, key)); seen.push(['held', R.i, R.q]); assert.equal(R.marks.length, R.stops.length); assert.equal(R.picks.length, R.stops.length); assert.equal(R.used.length, R.stops.length); }
    else if (R.phase === 'tell' && !R.ok) { t += 5000; for (const p of step(R, t)) assert.fail(`a miss went on by itself: ${p}`); assert.ok(skip(R, t)); seen.push([R.phase, R.i, R.q]); if (R.phase === 'spin') ways.push(wayOf(R)); }
  }
  return { R, S, seen, ways };
}
test('as a run: no clock, a miss waits for a tap, a capital alone goes from the drop straight to its question, and it ends when all are won', () => {
  for (const id of LANDS) for (const knows of [1, 0.6]) {
    const { R, S, seen, ways } = run(id, `run ${id} ${knows}`, knows); assert.equal(R.phase, 'end'); assert.ok(doneWith(S)); assert.ok(knows === 1 || R.stops.length > sizeOf(S)); assert.equal(ways[0], 'first');
    R.stops.forEach((s, i) => { const mine = seen.filter(x => x[1] === i && x[0] !== 'spin').map(x => x[0]); assert.equal(mine.includes('turn'), !s.only, `${s.key}: ${mine}`); assert.equal(seen.some(x => x[0] === 'ask' && x[1] === i && x[2] === 0), !s.only); assert.equal(ways[i], i === 0 ? 'first' : i % EVERY === 0 || s.again ? 'whole' : 'near'); });
  }
});

test('its own times: the choices stand 2 s after a near one, 3.8 s after the whole continent; stop.js\'s own numbers are what they were, for everybody else', () => {
  const sum = w => w.spin + w.look + w.drop + LONG.ask; assert.equal(sum(WAY.near), 2000); assert.equal(sum(WAY.whole), 3800); assert.equal(sum(WAY.first), 3500 + 900 + 1900 + 380); assert.equal(TURN, 1200); assert.deepEqual([...TOLD], [900, 1200]);
  const p = plainRun({ stops: [placeFor(newStudy('africa', rng('z')))] }, 0); assert.equal(p.free, null); const at = (phase, x = {}) => longOf({ ...p, phase, ...x }); assert.equal(at('q'), 10000); assert.equal(at('q', { q: 1 }), 8000); assert.equal(at('turn'), 2100); assert.equal(at('tell', { ok: true, q: 1 }), 1500); assert.equal(at('tell', { ok: true }), 2500); assert.equal(at('tell'), 4000); assert.equal(at('home'), 1900);
});
test('the next five are never told: the map holds their names back', () => { const S = partly('africa', 0.5, rng('f')); assert.deepEqual(coming(S), S.left.slice(0, 5)); assert.equal(nextKey(S), S.left[0]); });
test('THE 50 STATES: the first one takes the round\'s own flight and light, all the others the ways of a continent; the turn too', () => {
  const S = newStudy('states', rng('t')), R = createRun({ stops: [placeFor(S)], free: longFor, times: STATE_TIMES }, 0), at = (i, phase, x = {}) => longFor({ ...R, i, phase, stops: Array(8).fill(R.stops[0]), ...x }); assert.deepEqual(['spin', 'look', 'drop'].map(p => at(0, p)), [3700, 1000, 1020]); assert.deepEqual(['spin', 'look', 'drop'].map(p => at(1, p)), [600, 0, 1020]); assert.deepEqual(['spin', 'look', 'drop'].map(p => at(5, p)), [700, 1500, 1220]); assert.equal(at(1, 'turn'), 1200); assert.equal(at(0, 'q'), Infinity); assert.equal(at(0, 'tell', { ok: false }), Infinity);
  for (const s of landOf('states').all) { const p = placeFor({ ...S, at: { key: s.key, q: 1, name: true } }); assert.ok(p.only && p.name === s.name && p.capital === s.capital); assert.equal(new Set(p.asks[0].choices).size, 4); assert.equal(p.asks[1].choices[p.asks[1].right], s.capital); }
});
test('stopped after every single answer and taken up from the phone\'s own text: two hundred studies of the fifty states end like one played through', () => {
  for (let i = 0; i < RUNS; i++) { const knows = [0, 0.45, 0.8, 1][i % 4], a = play('states', `s ${i}`, knows), b = play('states', `s ${i}`, knows, { store: true }); assert.deepEqual(a.S, b.S); assert.deepEqual(a.asked, b.asked); }
});
test('THE CONTINENTS\' STUDIES ARE WHAT THEY WERE before the fifty states came: the same dice, the same records, the same buttons, to the letter', () => {
  const WAS = { africa: '44cd95736dc55ecb', asia: 'ee8e3d280ecdf405', europe: '1386454e5536dab6', americas: '7e179b3489c1f82b' };      // (written by the code of aa938810)
  for (const id of WORLD) { const h = createHash('sha256'); for (let i = 0; i < 40; i++) { const r = rng(`same ${id} ${i}`); let s = newStudy(id, r), n = 0; h.update(JSON.stringify(s)); while (s.at && n++ < 900) { const p = placeFor(s, r); h.update(JSON.stringify(p)); s = tell(s, r() < 0.7); h.update(JSON.stringify(s)); } h.update(JSON.stringify(partly(id, 0.4, r))); } assert.equal(h.digest('hex').slice(0, 16), WAS[id], id); }
});
