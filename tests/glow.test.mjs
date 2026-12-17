// GLOW WORDS DAILY A — the pure halves: THE WORD LIST, THE GRID + THE RE-ROLL, THE RULES (paths, Qu, the score table), THE JUDGE, THE HOLD, THE
// POINTS CURVE, THE PAIR's WEEKLY RULE + THE PAIR SCHEDULE (docs/glow.md). The server's database half: tests/integration/daily-glow.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { GLOW_COUNT } from '../api/_lib/glow-words.js';
import { blocked, rude, mild, BLOCK_TRACE } from '../api/_lib/glow-block.js';
import { wordList, isWord, solve, rudeOn, rollGrid, buildDay, gridProblem, gridStats, MIN_WORDS, LONG_LEN, MAX_ROLLS, SAFE_GRID, DICE } from '../api/_lib/glow.js';
import { openTry, closeTry, scoreRun, judgeWords, holdOf, shareOf, runFlags, dayScore, heldDay, liveTry, verdictsOf, HOLD, LEAD_MS, GRACE_MS } from '../api/_lib/glow-run.js';
import { touches, pathOk, spell, ptsFor, fingerprint, packWord, unpackChunk, CHUNK_RE, glowScore, glowParts, capOf, RUN_MS, NEIGHBORS } from '../js/games/glow/rules.js';
import { dailyPoints as dailyPointsOn, POINTS } from '../js/core/daily-points.js';
import { avgOf, avgRows, weekRule, pairFrom, PAIR_FROM, PAIR_DAYS, BEST_DAYS, RANK_DAYS, MEASURE } from '../js/core/weekly.js';
import { weekdayOf, onItsDay, rowOpenOn } from '../js/core/daily.js';
import { DAILIES } from '../js/config.js';
import { BEST_RULES, isBetter } from '../js/core/daily-best.js';
import { scoreLine } from '../js/games/glow/meta.js';
import { ofDays, youLine, avgValue } from '../js/daily/week-text.js';
// (THE RESCORE, Dec 17: these checks pin the OLD curve — still every day's before daily-points.js#RESCORE_DAY; the new one: daily-rescore.test.mjs)
const dailyPoints = (g, s) => dailyPointsOn(g, s, 'd20261215');

const seedOf = day => parseInt(createHash('sha256').update(`glow-test:${day}`).digest('hex').slice(0, 8), 16);
const dayKey = n => { const d = new Date(Date.UTC(2026, 11, 10) + n * 864e5); return `d${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`; };

test('THE WORD LIST: SCOWL, A–Z, 3–16 letters, sorted, no blocked word — and the blocklist is generous without eating ordinary words', () => {
  const W = wordList();
  assert.equal(W.length, GLOW_COUNT);
  assert.ok(W.length > 55000, `${W.length} words`);
  for (let i = 0; i < W.length; i++) { assert.match(W[i], /^[A-Z]{3,16}$/); if (i) assert.ok(W[i - 1] < W[i], `sorted at ${W[i]}`); }
  assert.equal(W.filter(blocked).length, 0, 'no blocked word in the list');
  for (const w of ['QUEEN', 'GLOW', 'NEON', 'COLOR', 'CLASS', 'TITLE', 'ANALOG', 'SHELL', 'HELLO', 'PRICKLY', 'FARTHER', 'SEXTANT', 'SALTWATER', 'SQUAWK', 'SPADE']) assert.ok(isWord(w), `${w} plays`);
  for (const w of ['ASS', 'SEX', 'TITS', 'BITCHES', 'BULLSHIT', 'NIPPLES', 'HOMOSEXUAL']) assert.ok(blocked(w) && !isWord(w), `${w} never plays`);
  assert.ok(BLOCK_TRACE.every(w => /^[A-Z]{3,}$/.test(w)));
});

test('THE TWO TIERS (DAILY B): a RUDE word is never traceable on a day; a MILD word may show but never scores; the innocent play', () => {
  for (const w of ['ASS', 'SEX', 'TITS', 'BITCHES', 'BULLSHIT', 'NIPPLES']) assert.ok(rude(w) && !isWord(w), `${w} is RUDE`);
  for (const w of ['HELL', 'BRA', 'BUM', 'BUTT', 'PUKE', 'FART', 'LUST', 'POOP', 'COCAINE', 'BREAST']) {
    assert.ok(mild(w) && !rude(w), `${w} is MILD`);
    assert.ok(!isWord(w), `${w} never scores`);
    assert.ok(!BLOCK_TRACE.includes(w), `${w} is not rolled for`);
  }
  for (const w of ['BREASTSTROKE', 'BREASTPLATE', 'NAKED', 'GROIN']) assert.ok(!blocked(w) && isWord(w), `${w} plays`);
  // a MILD word traceable on a grid: never a re-roll (HELL across the top row) — a RUDE one is (TIT)
  assert.equal(rudeOn('HELLXXXXXXXXXXXX').length, 0);
  assert.notEqual(gridProblem('HELLXXXXXXXXXXXX'), 'rude');
  assert.equal(gridProblem('TITXXXXXXXXXXXXX'), 'rude');
  // over 365 days: no RUDE word is ever traceable (every BLOCK_TRACE entry, listed or not)
  for (let i = 0; i < 365; i++) assert.deepEqual(rudeOn(buildDay(seedOf(dayKey(i))).g), [], dayKey(i));
});

test('THE RE-ROLL\'s attempts over 3,650 seeds (the number for the summary — DAILY A: 48 of 50)', () => {
  let most = 0, sum = 0, fb = 0;
  for (let s = 1; s <= 3650; s++) { const D = buildDay(s); most = Math.max(most, D.k); sum += D.k; if (D.k < 0) fb++; }
  assert.ok(most < MAX_ROLLS);
  console.log(`# 3,650 seeds: the most attempts ${most} · ${(sum / 3650).toFixed(1)} on average · the fallback ${fb}`);
});

test('THE RULES: touching tiles (8 ways), a legal path, Qu = one tile two letters, the score table', () => {
  assert.ok(touches(0, 1) && touches(0, 4) && touches(0, 5) && !touches(0, 2) && !touches(3, 4) && !touches(5, 5));
  assert.deepEqual(NEIGHBORS[0], [1, 4, 5]); assert.equal(NEIGHBORS[5].length, 8);
  assert.ok(pathOk([0, 1, 2]) && !pathOk([0, 2, 3]) && !pathOk([0, 1, 0]) && !pathOk([0]) && !pathOk([0, 1, 16]) && !pathOk('012'));
  const g = 'QEENXXXXXXXXXXXX';   // Qu E E N across the top row
  assert.equal(spell(g, [0, 1, 2, 3]), 'QUEEN');
  assert.ok(solve(g).has('QUEEN'), 'QUEEN found through the Qu tile');
  assert.deepEqual([3, 4, 5, 6, 7, 8, 12].map(ptsFor), [1, 1, 2, 3, 5, 11, 11], 'the owner\'s table: 3–4 → 1 · 5 → 2 · 6 → 3 · 7 → 5 · 8+ → 11');
  assert.equal(ptsFor('QUEEN'.length), 2, 'Qu counts its two letters');
  assert.equal(DICE.length, 16); assert.ok(DICE.every(d => d.length === 6));
});

test('THE GRID: the same seed = the same grid; every found word\'s path is legal and spells it', () => {
  const D1 = buildDay(seedOf('d20261215')), D2 = buildDay(seedOf('d20261215')), D3 = buildDay(seedOf('d20261216'));
  assert.deepEqual(D1, D2); assert.notEqual(D1.g, D3.g);
  assert.match(D1.g, /^[A-Z]{16}$/);
  for (const [w, p] of solve(D1.g)) { assert.ok(pathOk(p), w); assert.equal(spell(D1.g, p), w); assert.ok(isWord(w)); }
  assert.deepEqual(gridStats(D1.g), { nw: D1.nw, pp: D1.pp, lg: D1.lg });
});

test('THE RE-ROLL: a grid on which a blocklisted word can be traced is rolled again — planted, and found in the wild', () => {
  assert.deepEqual(rudeOn('TITSXXXXXXXXXXXX'), ['TIT', 'TITS'].filter(w => BLOCK_TRACE.includes(w)));
  assert.equal(gridProblem('TITSXXXXXXXXXXXX'), 'rude');
  // a real seed whose FIRST attempt holds a rude word: the day moves on to a later attempt, which holds none
  let seed = null;
  for (let s = 1; s < 5000 && seed == null; s++) if (gridProblem(rollGrid(s, 0)) === 'rude') seed = s;
  assert.ok(seed != null);
  const D = buildDay(seed);
  assert.ok(D.k > 0, `attempt ${D.k}`); assert.deepEqual(rudeOn(D.g), []); assert.equal(D.g, rollGrid(seed, D.k));
  assert.equal(gridProblem(SAFE_GRID), null, 'THE FALLBACK passes the same rules');
});

test('365 FUTURE DAYS: every grid kid-safe, ≥ 60 words, a 6+ word, within MAX_ROLLS (the numbers for the summary)', () => {
  const ks = [], nws = [];
  for (let i = 0; i < 365; i++) {
    const D = buildDay(seedOf(dayKey(i)));
    assert.ok(D.k >= 0 && D.k < MAX_ROLLS, `${dayKey(i)}: attempt ${D.k}`);
    assert.equal(gridProblem(D.g), null);
    assert.ok(D.nw >= MIN_WORDS && D.lg >= LONG_LEN);
    ks.push(D.k); nws.push(D.nw);
  }
  nws.sort((a, b) => a - b);
  console.log(`# 365 days: words min ${nws[0]} · median ${nws[182]} · max ${nws[364]} · the most attempts ${Math.max(...ks)} (re-rolled on ${ks.filter(k => k > 0).length} days)`);
});

test('THE CHUNK + THE FINGERPRINTS: the phone\'s format round-trips; a fingerprint is salted, 24 bits', () => {
  const s = [packWord('glow', [0, 1, 5, 4], 12345), packWord('NEON', [15, 14, 13, 9], 79999)].join(',');
  assert.match(s, CHUNK_RE);
  assert.deepEqual(unpackChunk(s), [{ w: 'GLOW', path: [0, 1, 5, 4], t: 12300 }, { w: 'NEON', path: [15, 14, 13, 9], t: 79900 }]);
  assert.equal(unpackChunk('glow.01.1'), null); assert.equal(unpackChunk('GO.01.1'), null);
  assert.equal(unpackChunk(Array(13).fill('GLOW.0154.1').join(',')), null, '≤ 12 words a chunk');
  assert.match(fingerprint('abc', 'GLOW'), /^[0-9a-f]{6}$/);
  assert.equal(fingerprint('abc', 'glow'), fingerprint('abc', 'GLOW'));
  assert.notEqual(fingerprint('abc', 'GLOW'), fingerprint('abd', 'GLOW'));
});

// ---- a run, built the way a phone logs it
const GO = 1_900_000_000_000;
const D0 = buildDay(seedOf('d20261217')), WORDS = [...solve(D0.g).entries()];
const node = (list, at = x => GO + x.t + 400) => {
  const c = {};
  list.forEach((x, k) => { c[k] = { s: packWord(x.w, x.path, x.t), at: at(x) }; });
  return { go: GO, z: GO + RUN_MS + GRACE_MS, c };
};
const honest = (n, gap = 2500) => WORDS.slice(0, n).map(([w, path], i) => ({ w, path, t: 1500 + i * gap }));

test('THE JUDGE: a valid word scores; a forged word, an illegal path, a repeat, a late, an early or a non-word never does', () => {
  const [[w1, p1], [w2, p2]] = WORDS;
  const bad = [
    { w: w1, path: p1, t: 2000 },                                      // ok
    { w: w1, path: p1, t: 3000 },                                      // again
    { w: 'XYZZY', path: [0, 1, 2, 3, 7], t: 4000 },                    // spell (or word)
    { w: spell(D0.g, [0, 2, 3]), path: [0, 2, 3], t: 5000 },           // path
    { w: w2, path: p2, t: RUN_MS + 500 },                              // late
  ];
  const r = judgeWords({ grid: D0.g, go: GO, z: GO + RUN_MS + GRACE_MS, node: node(bad) });
  assert.deepEqual(r.verdicts.map(x => x.why), ['ok', 'again', 'spell', 'path', 'late']);
  assert.equal(r.ok.length, 1);
  // EARLY: up before it was found (a clock that lies) — and a word NOT in the list that the path does spell
  const early = judgeWords({ grid: D0.g, go: GO, node: node([{ w: w2, path: p2, t: 30_000 }], () => GO + 10_000) });
  assert.equal(early.verdicts[0].why, 'early');
  const g = 'ASSXXXXXXXXXXXXX';   // a grid that could never be a day's: ASS is traceable — judged anyway, it never scores
  const rude = judgeWords({ grid: g, go: GO, node: node([{ w: 'ASS', path: [0, 1, 2], t: 2000 }]) });
  assert.equal(rude.verdicts[0].why, 'word', 'a blocklisted word never scores');
  // a chunk stamped past z is never read
  const late = node([{ w: w1, path: p1, t: 2000 }], () => GO + RUN_MS + GRACE_MS + 1);
  assert.equal(judgeWords({ grid: D0.g, go: GO, z: late.z, node: late }).verdicts.length, 0);
});

test('THE SCORE: points by length, the words, the day\'s cap — DAILY BEST + the boards sort it; the share never holds a word', () => {
  const run = honest(12), r = scoreRun({ day: D0, go: GO, z: GO + RUN_MS + GRACE_MS, node: node(run) });
  const pts = run.reduce((a, x) => a + ptsFor(x.w.length), 0);
  assert.equal(r.p, pts); assert.equal(r.n, 12); assert.equal(r.hh, undefined);
  assert.deepEqual(glowParts(r.s), { p: pts, n: 12, cap: capOf(D0.pp) });
  assert.equal(r.s, glowScore(pts, 12, capOf(D0.pp)));
  assert.ok(isBetter('glow', glowScore(10, 5, 30), glowScore(9, 9, 30)) && isBetter('glow', glowScore(10, 6, 30), glowScore(10, 5, 30)), 'points, then words');
  assert.equal(BEST_RULES.glow.better, 'high');
  assert.equal(scoreLine(r.s), `${pts} POINTS`); assert.equal(scoreLine(glowScore(1, 1, 9)), '1 POINT');
  const rec = closeTry(openTry(null, { uid: 'u', now: GO - LEAD_MS }).record, 0, r, { now: GO + 90_000 });
  assert.equal(dayScore(rec), r.s); assert.equal(heldDay(rec), false);
  const sh = shareOf(rec, { day: 'd20261217', nb: true });
  assert.deepEqual(Object.keys(sh).sort(), ['day', 'lc', 'lg', 'n', 'nb', 'p']);
  assert.ok(!JSON.stringify(sh).includes(run[0].w) && !JSON.stringify(sh).includes(D0.g), 'never a word or the grid');
  assert.equal([...sh.lc].reduce((a, c) => a + parseInt(c, 36), 0), 12, 'the per-length counts add up');
  assert.equal(verdictsOf(rec.t[0]).filter(x => x.why === 'ok').length, 12, 'the end screen\'s verdicts: the run\'s own words');
});

test('THE CARDS\' FLAGS: THE LONG WORD (8+ letters) · FORTY (40 words) — from the judged run only', () => {
  const long = WORDS.find(([w]) => w.length >= 8);
  const any = (list, n) => { const r = scoreRun({ day: D0, go: GO, z: GO + RUN_MS + GRACE_MS, node: node(list) }); return runFlags({ ...r, e: n }); };
  if (long) assert.deepEqual(any([{ w: long[0], path: long[1], t: 3000 }], 1), { long: 1 });
  assert.equal(any(honest(5), 1), null);
  const big = buildDay(seedOf(dayKey(Array.from({ length: 400 }, (_, i) => i).find(i => buildDay(seedOf(dayKey(i))).nw >= 45))));
  const forty = [...solve(big.g).entries()].slice(0, 40).map(([w, path], i) => ({ w, path, t: 1000 + i * 1900 }));
  const r = scoreRun({ day: big, go: GO, z: GO + RUN_MS + GRACE_MS, node: node(forty) });
  assert.equal(r.n, 40); assert.ok(String(r.f).includes('forty')); assert.ok(!r.hh, 'forty in 80 s at a human pace is never held');
});

test('THE HOLD: too many words · too many in 15 s · swipes no thumb draws — held; an honest pace never', () => {
  const at = (n, gap) => WORDS.slice(0, n).map(([w, path], i) => ({ w, path, t: 500 + i * gap }));
  assert.deepEqual(holdOf(judgeWords({ grid: D0.g, go: GO, node: node(at(30, 2500)) }).ok), {});
  const tooMany = buildDay(seedOf(dayKey(Array.from({ length: 400 }, (_, i) => i).find(i => buildDay(seedOf(dayKey(i))).nw > HOLD.TOTAL_N + 2))));
  const all = [...solve(tooMany.g).entries()].slice(0, HOLD.TOTAL_N + 1).map(([w, path], i) => ({ w, path, t: 500 + i * 1000 }));
  const N = node(all), held = scoreRun({ day: tooMany, go: GO, z: N.z, node: N });
  assert.equal(held.hy, 'total'); assert.equal(held.hh, 1);
  const burst = holdOf(at(HOLD.RATE_N + 1, 600).map(x => ({ ...x, p: 1 })));
  assert.equal(burst.hy, 'rate');
  const swipe = holdOf([{ w: 'A', path: [0, 1, 2, 3, 7], t: 1000 }, ...[1, 2, 3, 4].map(i => ({ w: 'B', path: [0, 1, 2, 3, 7], t: 1000 + i * 200 }))]);
  assert.equal(swipe.hy, 'swipe', '200 ms for a 5-tile swipe, four times');
  assert.ok(HOLD.RATE_N >= 15 && HOLD.TOTAL_N >= 60, 'the bars sit well above the honest bots (scripts/sim-glow.mjs: the ace 10 in 15 s · 43 words)');
  const rec = closeTry(openTry(null, { uid: 'u', now: GO - LEAD_MS }).record, 0, held, { now: GO + 90_000 });
  assert.equal(heldDay(rec), true);
});

test('THE RUN: one a day; START opens it 3 s ahead with an 80 s + grace window; live until z or its `e`', () => {
  const o = openTry(null, { uid: 'u1', now: 1000, startedAt: 1000 });
  assert.equal(o.go, 1000 + LEAD_MS); assert.equal(o.z, o.go + RUN_MS + GRACE_MS);
  assert.equal(openTry(o.record, { uid: 'u1', now: 2000 }).refused, 'open');
  const closed = closeTry(o.record, 0, { s: 1, p: 0, n: 0 }, { now: 5000 });
  assert.equal(openTry(closed, { uid: 'u1', now: 6000 }).refused, 'no_tries');
  const t = { go: o.go, z: o.z };
  assert.ok(liveTry(t, null, o.go + 10_000)); assert.ok(!liveTry(t, null, o.z)); assert.ok(!liveTry(t, { e: 1 }, o.go + 10));
});

test('THE POINTS CURVE: relative to the day\'s grid — 50 % of its possible points = 100 (DAILY B), nothing = the floor, never down as the points rise', () => {
  const cap = 32;
  assert.equal(dailyPoints('glow', glowScore(0, 0, cap)), 10);
  assert.equal(dailyPoints('glow', glowScore(cap, 20, cap)), 100);
  assert.equal(dailyPoints('glow', glowScore(cap * 3, 50, cap)), 100);
  assert.equal(dailyPoints('glow', glowScore(16, 12, cap)), Math.floor(10 + 90 * Math.pow(0.5, 0.6)));
  let last = 0;
  for (let p = 0; p <= 40; p++) { const v = dailyPoints('glow', glowScore(p, p, cap)); assert.ok(v >= last); last = v; }
  assert.equal(capOf(106), 53, 'the median grid (106 possible points): 53 points = 100 (DAILY B: 50 %)');
  assert.ok(POINTS.glow);
});

test('THE PAIR\'s WEEKLY RULE: GLOW WORDS + COAST CLEAR average their best 3 days, ranked from 2 — COAST CLEAR from the go-live\'s OWN week (DAILY B: live Thu Dec 10)', () => {
  assert.deepEqual(PAIR_DAYS, { best: 3, rank: 2 }); assert.equal(BEST_DAYS, 5); assert.equal(RANK_DAYS, 3);
  assert.equal(PAIR_FROM, 'w20261207', 'DAILY B (the owner: "best 3 from this week"): GLOW WORDS live Thu Dec 10 → COAST CLEAR\'s 3 / 2 from that week (Mon Dec 7)');
  assert.deepEqual(weekRule('coastclear', 'w20261207'), PAIR_DAYS); assert.deepEqual(weekRule('coastclear', 'w20261214'), PAIR_DAYS);
  assert.deepEqual(weekRule('coastclear', 'w20261130'), { best: 5, rank: 3 }, 'the week before the go-live: unchanged');
  assert.equal(pairFrom({ liveFrom: 'd20261215' }), 'w20261214', 'a Tuesday go-live → its own week'); assert.equal(pairFrom({ liveFrom: 'd20261221' }), 'w20261221'); assert.equal(pairFrom({}), null);
  assert.deepEqual(weekRule('coastclear', 'w20261214', 'w20261221'), { best: 5, rank: 3 }, 'an old week: unchanged');
  assert.deepEqual(weekRule('coastclear', 'w20261221', 'w20261221'), PAIR_DAYS);
  assert.deepEqual(weekRule('glow', 'w20261207'), PAIR_DAYS); assert.deepEqual(weekRule('jaywalk', 'w20261221', 'w20261221'), { best: 5, rank: 3 });
  const d = (n, s) => ({ [`d2026121${n}`]: { s: glowScore(s, s, 30), at: n } });
  const four = { ...d(4, 10), ...d(5, 20), ...d(6, 30), ...d(7, 40) };
  assert.equal(avgOf('glow', four, 3).v, 30, 'best 3 of 4: (40 + 30 + 20) / 3');
  assert.equal(avgOf('glow', four).v, 25, 'the old best-5 rule would average all four');
  assert.equal(MEASURE.glow(glowScore(17, 9, 30)), 17);
  const node = { a: { d: four }, b: { d: { ...d(4, 50), ...d(5, 4) } }, c: { d: d(6, 99) } };
  const rows = avgRows('glow', node, { wk: 'w20261214' });
  assert.deepEqual(rows.map(r => [r.k, r.rank, r.n]), [['a', 1, 4], ['b', 2, 2], ['c', null, 1]], '3 · 2 days ranked, 1 day listed below');
  assert.equal(rows[2].of, 2);
  assert.equal(ofDays(1, rows[2].of), '1 OF 2 DAYS'); assert.equal(ofDays(2), '2 OF 3 DAYS', 'every other daily: unchanged');
  assert.equal(youLine({ dn: 1, of: 2 }), 'YOU 1 OF 2 DAYS'); assert.equal(avgValue('glow', 21.5), '21.5 POINTS');
  // COAST CLEAR's old week: best 5 / ranked from 3, exactly as before
  const cc = n => Object.fromEntries(Array.from({ length: n }, (_, i) => [`d2026120${i + 1}`, { s: 60 + i * 10, at: i }]));
  const old = avgRows('coastclear', { p: { d: cc(2) }, q: { d: cc(4) } }, { wk: 'w20261130' });
  assert.deepEqual(old.map(r => [r.k, r.rank, r.of]), [['q', 1, undefined], ['p', null, undefined]]);
  assert.equal(old[0].v, (60 + 70 + 80 + 90) / 4);
});

test('THE PAIR SCHEDULE: COAST CLEAR Sun · Mon · Wed · Fri, GLOW WORDS Tue · Thu · Sat — honoured only while the pair is live', () => {
  const cc = DAILIES.find(d => d.id === 'coastclear'), gl = DAILIES.find(d => d.id === 'glow');
  assert.deepEqual(cc.days, [0, 1, 3, 5]); assert.deepEqual(gl.days, [2, 4, 6]);
  // (DAILY B — the live truth: GLOW WORDS goes live by its go-live IN CODE, Thu Dec 10 — the day's line, so a deploy after 4 am is live at once)
  assert.equal(gl.liveFrom, 'd20261210'); assert.ok(!rowOpenOn(gl, null, 'd20261209') && rowOpenOn(gl, null, 'd20261210') && rowOpenOn(gl, null, 'd20261211'));
  assert.equal(weekdayOf('d20261210'), 4, 'Thu Dec 10 = a Thursday');
  assert.ok(onItsDay(gl, 'd20261210', true) && !onItsDay(cc, 'd20261210', true), 'Thu Dec 10 = GLOW WORDS');
  assert.ok(onItsDay(cc, 'd20261211', true) && !onItsDay(gl, 'd20261211', true), 'Fri Dec 11 = COAST CLEAR');
  assert.equal(weekdayOf('d20261215'), 2, 'Dec 15 2026 = a Tuesday (the streak day\'s own date)');
  for (let i = 0; i < 14; i++) {
    const day = dayKey(i);
    assert.ok(onItsDay(cc, day, false) && onItsDay(gl, day, false), 'the pair off: `days` changes nothing');
    assert.equal(onItsDay(cc, day, true) + onItsDay(gl, day, true), 1, `${day}: exactly one of the pair — the day's count never changes`);
  }
  assert.ok(onItsDay(DAILIES.find(d => d.id === 'jaywalk'), 'd20261215', true), 'a row with no `days`: every day');
  for (const [d, wk] of [['d20261213', 0], ['d20261214', 1], ['d20261215', 2], ['d20261216', 3], ['d20261217', 4], ['d20261218', 5], ['d20261219', 6]]) assert.equal(weekdayOf(d), wk);
});
