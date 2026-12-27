// BORDERLINE — WHAT YOU PLAY (js/games/borderline/choices.js; docs/borderline.md "WHAT YOU PLAY"): PURE. The list, the continents, the deal and its memory, a round of ten in a match and on one phone; and that the full game,
// which is the daily's own shape, stands as it was.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LIST, FULL, EMPTY, LAND_TIMES, STATE_TIMES, turnMs, choiceOf, sizeLine, landOf, shortOf, landAdd, dealLand, dealChoice, roomKey, roomMemory, timesOf, wayMs } from '../js/games/borderline/choices.js';
import { COUNTRIES } from '../js/games/borderline/countries.js';
import { GROUPS, clash, byKey, dealWorld, deal } from '../js/games/borderline/questions.js';
import { LONG, STEPS, FIND_AT, createRun, start, step, answer, scoreOf, longOf, kindOf, limitOf } from '../js/games/borderline/stop.js';
import { createRoom, botAnswer } from '../js/games/borderline/match/room.js';
import { nextStep } from '../js/games/borderline/match/director.js';
import { deckOf, askAt, scores, ranking, finalRanks, arriveMs, tellMs, lastStep, questionsOf, packPut, nightOf } from '../js/games/borderline/match/logic.js';
import { createMatchSource, placeOf, verdictOf } from '../js/games/borderline/match/source.js';
import { rowsOf } from '../js/games/borderline/match/podium.js';
import { stepOf } from '../js/games/borderline/steps.js';

const T0 = 1_800_000_000_000, LANDS = LIST.filter(c => c.kind === 'land'), TEN = LIST.filter(c => !c.states), people = n => ['MIA', 'MIKE', 'BEN', 'ZOE', 'ANA', 'LEO', 'KIM', 'TOM'].slice(0, n).map((name, i) => ({ uid: `u${i}`, name }));
const right = (g, k) => (k === FIND_AT ? packPut(deckOf(g).states.map(s => s.key)) : askAt(deckOf(g), k).right), wrong = (g, k) => (k === FIND_AT ? ',,,,' : (askAt(deckOf(g), k).right + 1) % 4);
/** a match played to its end: say(uid number, k, game) → { ms, a } or null */
function play(n, what, say, { seed = 's1', used = {}, matchId = 'm1', each = null, dt = 50 } = {}) {
  const R = createRoom({ people: people(n), seed, used, now: T0, matchId, settings: { what } }); let t = T0; for (const p of R.people) R.ready[p.uid] = true;
  for (let i = 0; i < 40000 && R.game.phase !== 'final'; i++) { t += dt; const g = R.game; if (g.phase === 'play' && t >= g.at) R.people.forEach((p, j) => { if (!R.online[p.uid] || (R.done[g.k] && R.done[g.k][p.uid])) return; const s = say(j, g.k, g); if (s && t >= g.at + s.ms) R.lock(p.uid, g.k, s.a, g.at + s.ms); }); R.tick(t); if (each) each(R, t); }
  assert.equal(R.game.phase, 'final', `${what}: the match ends`); R.t = t; return R;
}

test('THE LIST: seven rows, the full game first; every country stands in exactly one continent, 44 / 42 / 37 / 24', () => {
  assert.deepEqual(LIST.map(c => c.id), ['full', 'world', 'africa', 'asia', 'europe', 'americas', 'states']); assert.deepEqual(LANDS.map(c => c.count), [44, 42, 37, 24]); assert.equal(FULL, choiceOf('nonsense')); assert.equal(choiceOf(undefined), FULL);
  const all = LANDS.flatMap(c => landOf(c.id).all.map(s => s.key)); assert.equal(all.length, COUNTRIES.length); assert.equal(new Set(all).size, COUNTRIES.length); assert.ok(COUNTRIES.every(s => all.includes(s.key))); assert.equal(LIST[1].count, COUNTRIES.length);
  // … and in the one its own line in countries.js stands under
  let sec = ''; const under = {}; for (const l of readFileSync(new URL('../js/games/borderline/countries.js', import.meta.url), 'utf8').split('\n')) { const s = /^\s*\/\/ -+ (.+)$/.exec(l), k = /^\s*\["([a-z]+)"/.exec(l); if (s) sec = s[1]; else if (k) under[k[1]] = sec; }
  const says = { africa: /^Africa/, asia: /^(Asia|Oceania)/, europe: /^Europe/, americas: /^the Americas/ }; for (const c of LANDS) for (const s of landOf(c.id).all) assert.match(under[s.key], says[c.id], s.key);
  assert.deepEqual(LIST.map(sizeLine), ['20 questions', '147 countries', '44 countries', '42 countries', '37 countries', '24 countries', '50 states']); assert.ok(LIST.every(c => !/daily/i.test(c.name)));
  for (const c of LANDS) { const L = landOf(c.id); assert.equal(L.by.size, c.count, 'no two short codes alike'); assert.ok([...L.by.keys()].every(k => /^[a-z]{3}$/.test(k))); assert.deepEqual(L.levels.flat(), L.all); assert.ok(L.levels.every(l => l.length >= 4)); }
});

test('200 LAPS OF EVERY CONTINENT: always five, never two that clash, easy to hard, never one of the round before; all of it within 10 rounds (the Americas 7); a new lap keeps away from the last two rounds', () => {
  for (const c of LANDS) {
    const L = landOf(c.id), most = c.id === 'americas' ? 7 : 10, times = new Map(); let laps = 0, longest = 0, kept = 0, firsts = 0;
    for (let s = 0; laps < 200; s++) {
      let mem = EMPTY, past = [], seen = new Set(), len = 0;
      for (let k = 0; k < 80 && laps < 200; k++) {
        const D = dealLand(`${s} ${k}`, c.id, mem), five = D.keys.map(byKey); assert.equal(D.n, k + 1); assert.equal(new Set(D.keys).size, 5); assert.ok(five.every(x => L.all.includes(x)));
        five.forEach((a, i) => five.forEach((b, j) => { if (j > i) assert.ok(!clash(a, b), `${a.name} + ${b.name}`); })); for (let i = 1; i < 5; i++) assert.ok(five[i - 1].find + five[i - 1].cap <= five[i].find + five[i].cap, 'easy to hard');
        assert.ok(!D.keys.some(x => (past.at(-1) || []).includes(x)), 'not twice running'); if (!len && k) { firsts++; if (!D.keys.some(x => past.at(-2).includes(x))) kept++; }
        for (const x of D.keys) { mem = landAdd(mem, c.id, D.n, x); seen.add(x); times.set(x, (times.get(x) || 0) + 1); } past.push(D.keys); len++; assert.ok(len <= most, `${c.id}: ${len} rounds, ${seen.size} of ${c.count}`);
        if (seen.size === c.count) { laps++; longest = Math.max(longest, len); seen = new Set(); len = 0; }
      }
    }
    assert.equal(kept, firsts, `${c.id}: a new lap opens with none of the last two rounds`); const n = [...times.values()]; console.log(`     ${c.id}: 200 laps, the longest ${longest} rounds; a country ${Math.min(...n)} to ${Math.max(...n)} times`);
  }
});

test('ONE OF EACH OF ITS OWN FIVE LEVELS as long as it can be: Africa\'s easiest is not Egypt every time', () => {
  for (const c of LANDS) { const L = landOf(c.id), first = new Set(), fives = new Set(); for (let i = 0; i < 60; i++) { const D = dealLand(`f${i}`, c.id); D.keys.forEach((k, l) => assert.ok(L.levels[l].some(s => s.key === k), `${c.id}: ${k} is of level ${l}`)); first.add(D.keys[0]); fives.add(D.keys.join()); } assert.ok(first.size >= 4, `${c.id}: ${[...first]}`); assert.ok(fives.size >= 30, `${c.id}: only ${fives.size} first rounds of 60 differ`); }
});

test('THE SAME SEED AND MEMORY = the same five, on every phone; a memory that is no memory is an empty one', () => {
  for (const c of LANDS) { const mem = landAdd(landAdd(EMPTY, c.id, 1, landOf(c.id).all[0].key), c.id, 1, landOf(c.id).all[9].key); assert.deepEqual(dealLand('x', c.id, mem), dealLand('x', c.id, JSON.parse(JSON.stringify(mem)))); assert.equal(landAdd(mem, c.id, 2, 'nowhere'), mem); }
  assert.deepEqual(dealLand('x', 'africa', undefined), dealLand('x', 'africa', EMPTY)); assert.deepEqual(roomMemory({ 'c-chad': true, 'x-af-0-tcd': true, 'x-af-2-zzz': true, 'x-eu-1-fra': true, 'x-af-1-tcd': false, 'l-ice': true }, 'africa'), EMPTY);
  assert.equal(roomKey('africa', 3, 'chad'), 'x-af-3-tcd'); assert.deepEqual(roomMemory({ 'x-af-3-tcd': true }, 'africa'), { n: 3, from: 1, at: { tcd: 3 } });
});

test('A ROOM\'S MEMORY says what a phone\'s own does, round by round, over three laps; what a round never got to does not count as had', () => {
  for (const c of LANDS) {
    let mem = EMPTY; const used = {}; for (let k = 0; k < 26; k++) { const a = dealLand(`r${k}`, c.id, mem), b = dealLand(`r${k}`, c.id, roomMemory(used, c.id)); assert.deepEqual(a, b, `${c.id} round ${k + 1}`); for (const x of k % 7 === 3 ? a.keys.slice(0, 2) : a.keys) { mem = landAdd(mem, c.id, a.n, x); used[roomKey(c.id, a.n, x)] = true; } }
    assert.ok(Object.keys(used).every(k => k.length <= 64 && /^x-[a-z]{2}-\d+-[a-z]{3}$/.test(k)));
  }
});

test('WHOLE MATCHES of every choice, 2 and 8 players: the steps there are, everybody graded at each, the score out of ten (twenty), the places in order', () => {
  for (const c of LIST) for (const n of [2, 8]) {
    const R = play(n, c.id, (i, k, g) => (n === 2 ? { ms: 1000 + i * 500, a: i && k === 9 ? wrong(g, k) : right(g, k) } : botAnswer(g, `u${i}`, i, k)), { seed: `${c.id}${n}` }), g = R.game, l = ranking(g); assert.equal(Object.keys(g.res).length, c.last + 1, c.id); assert.equal(questionsOf(g), c.of); assert.equal(lastStep(g), c.states ? STEPS - 1 : FIND_AT - 1);
    for (let k = 0; k <= c.last; k++) assert.equal(Object.keys(g.res[k]).length, n); assert.equal(g.keys.c.split(' ').length, 5); assert.equal(g.keys.s.split(' ').filter(Boolean).length, c.states ? 5 : 0); assert.ok(l.every(p => p.right <= c.of)); for (let i = 1; i < n; i++) assert.ok(l[i - 1].right > l[i].right || (l[i - 1].right === l[i].right && l[i - 1].ms <= l[i].ms));
    if (n === 2) { assert.deepEqual([scores(g).u0.right, scores(g).u1.right], [c.of, c.of - 1]); assert.deepEqual(finalRanks(g), [{ uid: 'u0', rank: 1 }, { uid: 'u1', rank: 2 }]); assert.deepEqual(rowsOf(g).map(r => r.right), [c.of, c.of - 1]); }
    if (c.kind === 'land') assert.ok(g.keys.c.split(' ').every(k => landOf(c.id).all.some(s => s.key === k)));
    let last = null; for (const { p } of R.steps) { if (p.at == null) continue; if (last != null) { assert.equal(p.at, p.ta + p.tl + arriveMs(p.k, c)); assert.ok(p.tl <= tellMs(p.k - 1)); assert.equal(p.ends, p.at + limitOf(p.k)); } last = p.at; }
  }
});

test('TEN QUESTIONS: a tie, a shared place, one who is away (his whole clock), one who leaves, nobody who answers', () => {
  const tie = play(3, 'africa', (i, k, g) => ({ ms: i === 2 ? 2000 : 1000, a: right(g, k) })).game; assert.deepEqual(finalRanks(tie).map(p => p.rank), [1, 1, 3]); assert.equal(scores(tie).u0.ms, 10_000);
  const away = play(3, 'europe', (i, k, g) => (i === 1 ? null : { ms: 800, a: right(g, k) }), { each: r => { delete r.online.u1; if (r.game.k >= 6) delete r.online.u2; } }), s = scores(away.game); assert.equal(s.u0.right, 10); assert.equal(s.u1.right, 0); assert.equal(s.u1.ms, 5 * limitOf(0) + 5 * limitOf(1)); assert.equal(s.u2.right, 6); assert.ok(away.t - T0 < 110_000, `nobody waited for them: ${away.t - T0}`);
  const none = play(2, 'world', () => null).game; assert.deepEqual(Object.values(scores(none)).map(x => [x.right, x.ms]), [[0, 90_000], [0, 90_000]]); assert.deepEqual(finalRanks(none).map(p => p.rank), [1, 1]);
});

test('A CHANGE OF HOST at every step of every choice: another phone goes on from the shared state alone', () => {
  for (const c of TEN) {
    const R = createRoom({ people: people(3), seed: 'h', now: T0, settings: { what: c.id } }); let t = T0, hosts = 0; for (const p of R.people) R.ready[p.uid] = true;
    for (let i = 0; i < 9000 && R.game.phase !== 'final'; i++) { t += 250; const g = R.game; if (g.phase === 'play' && t >= g.at + 800) for (const p of R.people) R.lock(p.uid, g.k, right(g, g.k), g.at + 800); const x = R.ctx(t), a = nextStep(JSON.parse(JSON.stringify(g)), structuredClone(x)); assert.deepEqual(a, nextStep(g, x)); if (a) { hosts++; t += 10_500; } R.tick(t); }
    assert.equal(R.game.phase, 'final'); assert.ok(hosts > 20); assert.deepEqual(Object.values(scores(R.game)).map(s => s.right), [10, 10, 10]);
  }
});

test('MATCH AFTER MATCH IN ONE ROOM, the choice changed in between: each has its own memory, nobody\'s is lost, the look goes on in its circle', () => {
  const used = {}, got = {}, looks = []; ['africa', 'full', 'africa', 'europe', 'world', 'africa', 'full', 'asia', 'africa'].forEach((what, m) => { const R = play(2, what, (i, k, g) => ({ ms: 500, a: right(g, k) }), { used, matchId: `m${m}`, seed: `n${m}`, dt: 250 }); (got[what] ||= []).push(R.game.keys.c.split(' ')); looks.push(R.game.look); });
  assert.equal(new Set(got.africa.flat()).size, 20, 'four rounds of Africa, twenty countries'); assert.equal(new Set([...got.full, ...got.world].flat()).size, 15, 'the whole world\'s own memory goes on under both'); assert.equal(new Set(looks.slice(0, 6)).size, 6);
  const N = nightOf(used); assert.equal(N.n, 9); assert.equal(N.c.size, 15); assert.equal(N.s.size, 10); assert.equal(roomMemory(used, 'africa').n, 4); assert.equal(roomMemory(used, 'europe').n, 1); assert.deepEqual(roomMemory(used, 'americas'), EMPTY); assert.ok(Object.values(used).every(v => v === true)); assert.ok(Object.keys(used).every(k => /^[clmsx]-/.test(k)));
});

test('ON EVERY PHONE: a round of ten beside the room, its clock seconds wrong: the same question at the same moment, the end stands on the globe (never America), a refresh lands where everybody is', () => {
  for (const c of TEN) {
    const R = createRoom({ people: people(2), seed: 'phones', now: T0, settings: { what: c.id } }); for (const p of R.people) R.ready[p.uid] = true;
    const phones = R.people.map(({ uid }, i) => { const off = i ? 5200 : 0, P = { r: null, src: null, seen: [], phases: new Set(), lands: 0 }, env = { me: uid, game: () => R.game, skew: () => off, mine: k => (R.seal[k] && R.seal[k][uid] ? { a: R.seal[k][uid].a } : null), draft: () => [], lock: (k, a) => R.lock(uid, k, a, P.now) };
      P.frame = now => { P.now = now; const t = now - off; if (!P.src) { P.src = createMatchSource(env); P.r = P.src.deal(t); } if (P.src.follow(P.r, t) === 'land') { const n = P.src.deal(t), L = P.src.land(n, t); if (L) { P.r = n; P.lands++; if (L.held) { P.src.hold(n, L.pick, t); P.src.lock(n); } P.src.follow(n, t); } }
        const go = p => { P.phases.add(p); if (p === 'q') P.seen.push([stepOf(P.r), now]); if (p === 'held') P.src.lock(P.r); }; for (const p of step(P.r, t, () => true)) go(p); if (P.r.phase === 'q' && t - P.r.pace.open >= 900 && answer(P.r, right(R.game, stepOf(P.r)), t)) go('held'); }; return P; });
    let t = T0, i = 0, cut = false; while (i++ < 60000 && !(R.game.phase === 'final' && phones.every(p => p.r.phase === 'end'))) { t += 16; if (i % 15 === 0) R.tick(t); if (!cut && R.game.k === 6) { cut = true; phones[1].src = null; } for (const p of phones) p.frame(t); }
    const open = [R.steps[0].p.at, ...R.steps.filter(s => s.p.k).map(s => s.p.at)]; assert.equal(open.length, 10);
    phones.forEach((p, j) => { assert.equal(p.r.phase, 'end', c.id); assert.equal(p.r.leg, 0); assert.ok(!['fly', 'find', 'hop', 'gold'].some(x => p.phases.has(x))); const S = scoreOf(p.r); assert.deepEqual([S.right, S.of], [10, 10]); for (const [k, at] of p.seen) assert.ok(at >= open[k] && at - open[k] < 40, `${c.id} step ${k}: ${at - open[k]} ms`); assert.equal(p.lands, 1 + j); }); assert.equal(phones[0].seen.length, 10);
    const late = createMatchSource({ me: 'u0', game: () => ({ ...R.game, phase: 'last', fa: Infinity }), skew: () => 0, mine: () => null, draft: () => [], lock() {} }), n = late.deal(t); assert.deepEqual(late.land(n, t), { phase: 'home', held: false }); assert.deepEqual([n.leg, n.i, scoreOf(n).right], [0, 4, 10]); assert.equal(verdictOf(R.game, 9, 'u0').ok, true); assert.equal(placeOf(R.game, t).phase, 'home');
  }
});

test('THE TIMES: a continent\'s first country as today, the next four open 4.1 s after the reveal; a state 6.1 s, then 3.6 s, its capital 1.88 s; THE WHOLE WORLD and THE FULL GAME read stop.js\'s own; a run without `times` never sees any of it', () => {
  for (const c of LIST) for (let i = 0; i < 5; i++) { const today = LONG.spin[kindOf(i, 5)] + LONG.look + LONG.drop + LONG.ask; assert.equal(wayMs(c, i), c.kind === 'states' ? (i ? 3600 : 6100) : c.kind === 'land' && i ? 4100 : today, `${c.id} ${i}`); assert.equal(arriveMs(i * 2, c), wayMs(c, i)); assert.equal(arriveMs(i * 2 + 1, c), c.kind === 'states' ? 1880 : LONG.turn + LONG.ask); assert.equal(turnMs(c), arriveMs(i * 2 + 1, c)); }
  assert.equal(timesOf(FULL), null); assert.equal(timesOf(LIST[1]), null); assert.deepEqual([LAND_TIMES.spin.hop, LAND_TIMES.spin.hop + LAND_TIMES.look.hop, LAND_TIMES.spin.hop + LAND_TIMES.look.hop + LAND_TIMES.drop.hop], [1700, 2200, 3720]);
  const D = deal('t', { part: 'world' }), a = createRun(D), b = createRun({ ...D, times: LAND_TIMES }); assert.equal(a.times, null); for (const [i, k] of [[0, 'first'], [2, 'hop'], [4, 'last']]) for (const phase of ['spin', 'look', 'drop']) { for (const r of [a, b]) { r.i = i; r.phase = phase; } assert.equal(longOf(a), phase === 'spin' ? LONG.spin[k] : LONG[phase]); assert.equal(longOf(b), LAND_TIMES[phase][k]); }
  assert.equal(longOf(Object.assign(b, { phase: 'ask' })), LONG.ask); const s = createRun({ ...D, times: STATE_TIMES }); for (const i of [0, 1, 4]) for (const [phase, ms] of [['spin', i ? 1200 : 3700], ['look', 1000], ['drop', 1020], ['turn', 1500], ['ask', LONG.ask], ['home', LONG.home]]) assert.equal(longOf(Object.assign(s, { i, phase })), ms, `${phase} ${i}`);
});

test('ONE PHONE, no match: a round of ten runs to its end on its own; the full game and the whole world are dealt as they always were', () => {
  for (const c of LIST) { const D = dealChoice('solo', c), run = createRun({ ...D, times: timesOf(c) }, 0); assert.equal(D.stops.length, 5); assert.equal(D.states.length, c.states ? 5 : 0); assert.ok(start(run, 0)); if (c.states) continue; let t = 0; for (let i = 0; i < 20000 && run.phase !== 'end'; i++) { t += 16; step(run, t); if (run.phase === 'q') answer(run, run.stops[run.i].asks[run.q].right, t); } assert.equal(run.phase, 'end'); assert.deepEqual([scoreOf(run).right, scoreOf(run).of], [10, 10]); }
  const had = { c: new Set([GROUPS[0][0].key]), s: new Set() }; assert.deepEqual(dealChoice('q', FULL, had), { ...deal('q', { had }), n: 0 }); assert.deepEqual(dealChoice('q', LIST[1], had).stops, dealWorld('q', 5, null, had.c));
});

// ---- GROUP 3: the list on the screen
test('THE LIST: the room\'s own sheet (metas.js, at boot) says the same as choices.js; only known choices come through; solo gets no second list', async () => {
  const { META } = await import('../js/games/metas.js'), M = META.borderline, O = M.OPTIONS.find(o => o.key === 'what');
  assert.deepEqual(O.choices.map(c => [c.value, c.label, c.sub]), LIST.map(c => [c.id, c.name, sizeLine(c)]));
  assert.equal(O.when(1), false); assert.equal(O.when(2), true); assert.ok(O.tell); assert.equal(M.DEFAULT_SETTINGS.what, 'full');
  for (const c of LIST) assert.deepEqual(M.cleanSettings({ what: c.id, x: 1 }), { what: c.id });
  for (const v of [undefined, null, {}, { what: 'mars' }, { what: 'constructor' }, { what: 7 }]) assert.deepEqual(M.cleanSettings(v), { what: 'full' });
  assert.ok(M.estimateMinutes({ what: 'africa' }) < M.estimateMinutes({ what: 'full' }));
});
test('THE LIST never calls the full game "daily", and says that some are left out', async () => {
  const src = f => readFileSync(new URL(`../js/games/borderline/${f}`, import.meta.url), 'utf8'), shown = src('start.js').split('\n').filter(l => !l.startsWith('//')).join('\n');
  assert.doesNotMatch(shown, /daily/i); for (const c of LIST) assert.doesNotMatch(c.name, /daily/i); assert.match(shown, /left out, like South Africa/); assert.match(src('../../ui/help.js'), /left out, like South Africa/);
});
test('THE DAILY is given everything it asks for: every option daily-run.js hands to the stage is read there (a run taken up after a refresh hangs on `goesOn` alone)', () => {
  const src = f => readFileSync(new URL(`../js/games/borderline/${f}`, import.meta.url), 'utf8'), run = src('daily-run.js'), names = [];
  for (let at = run.indexOf('createStage(host, {'); at >= 0; at = run.indexOf('createStage(host, {', at + 1)) { const i = run.indexOf('{', at); let deep = 0, end = i; for (; end < run.length; end++) { if ('{(['.includes(run[end])) deep++; if ('})]'.includes(run[end]) && !--deep) break; }
  let d = 0, word = ''; for (const c of run.slice(i + 1, end)) { if ('{(['.includes(c)) d++; if ('})]'.includes(c)) d--; if (!d && c === ',') { names.push(word); word = ''; } else word += c; } names.push(word); }
  const keys = names.map(x => /^\s*(\w+)/.exec(x)?.[1]).filter(Boolean), stage = src('stage.js'); assert.ok(keys.length > 6 && keys.includes('goesOn') && keys.includes('source'), `${keys}`); for (const k of keys) assert.match(stage, new RegExp(`\\bo\\.${k}\\b`), `stage.js never reads ${k}`);
});

test('THE SIGN AND THE CHOICE: the logo may come after the word (a slow line), and never lands on it', () => {
  const src = readFileSync(new URL('../js/screens/room-city.js', import.meta.url), 'utf8'), fx = src.slice(src.indexOf('function startFx()'), src.indexOf('const diedSaid'));
  assert.match(fx, /const box = goFx\.tonight\.querySelector\('\.rc-tonight-logo'\)/, 'the logo is put into its own box'); assert.doesNotMatch(fx, /tonight\.lastChild/, 'by name, not by place');
});
