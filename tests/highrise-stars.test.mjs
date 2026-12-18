// HIGH RISE — FUN PASS B: THREE STARS (docs/highrise.md "THREE STARS"; the owner: docs/games/plan.md "HIGH RISE — FUN PASS B"). The pure half: the pool,
// THE DAY's three (one a tier, the twist's own, never the same three two days running), the star numbers off a run's log (REPLAY = LIVE, holds and
// all), the judge's `st` (held.js#judgeHeld — the day's goals off the SAME log it replays; a refused log earns none; a day before STARS_DAY none),
// THE SIMS' bands (scripts/highrise-stars-sim.mjs — fewer runs here), the scores' marks + the share's lines. The /api half:
// tests/integration/daily-highrise.test.mjs "THREE STARS".
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, stepTo, tap, isOver, endBy, resultOf } from '../js/games/highrise/engine.js';
import { gaussBot } from '../js/games/highrise/bot.js';
import { packFrom } from '../js/games/highrise/proof.js';
import { rngFrom, hashString } from '../js/core/rng.js';
import { TICK_HZ } from '../js/games/highrise/tuning.js';
import { TWISTS, TWIST_IDS } from '../js/games/highrise/rules.js';
import { dayTwist, TWIST_DAY } from '../js/games/highrise/logic.js';
import { judgeHeld, markToken, legEnd, nextHoldTick, standAfter, dayRules } from '../js/games/highrise/held.js';
import { GOALS, STARS_DAY, TIERS, goalOf, goalWords, dayGoals, runStats, statsOf, goalMet, starBits, starCount, starLine, judgeStars } from '../js/games/highrise/stars.js';
import { BANDS, STAR_ROWS, population, goalsFor, rateOf } from '../scripts/highrise-stars-sim.mjs';
import { META } from '../js/games/metas.js';
import { hrInputs, statOf, statText, fiveLine, shareLine, starsText } from '../js/games/highrise/daily-share.js';

const dayAt = (d0, i) => { const d = new Date(Date.UTC(Number(d0.slice(1, 5)), Number(d0.slice(5, 7)) - 1, Number(d0.slice(7, 9)) + i)); return `d${d.toISOString().slice(0, 10).replace(/-/g, '')}`; };

test('THE POOL: unique ids, one tier each, short plain words (≤ 36 characters — one line on a 375 ticket), every tier drawable on every twist, each twist has its own', () => {
  assert.equal(new Set(GOALS.map(g => g.id)).size, GOALS.length);
  for (const g of GOALS) {
    assert.ok([0, 1, 2].includes(g.tier), g.id);
    assert.ok(goalWords(g.id).length > 0 && goalWords(g.id).length <= 36, `${g.id}: "${goalWords(g.id)}"`);
    assert.ok(g.n >= 1 && Number.isSafeInteger(g.n), g.id);
    assert.ok(goalMet(g, { floor: 1e4, perfects: 1e4, maxStreak: 1e4, grows: 99, cbs: 99, gold: 99, clean: 1e4, half: 1e4 }), `${g.id}: reachable`);
    assert.ok(!goalMet(g, { floor: 0, perfects: 0, maxStreak: 0, grows: 0, cbs: 0, gold: 0, clean: 0, half: 0 }), `${g.id}: not free`);
  }
  for (const tw of TWIST_IDS) {
    assert.ok(GOALS.some(g => g.tw === tw), `${tw} has its own goal`);
    for (let t = 0; t < 3; t++) assert.ok(new Set(goalsFor(tw).filter(g => g.tier === t && !g.tw).map(g => g.k)).size >= 3, `${tw}: tier ${TIERS[t]} has three different checks to draw from`);
  }
  assert.equal(goalOf('nope'), null); assert.equal(goalOf('constructor'), null); assert.equal(goalWords('__proto__'), '');
  assert.equal(STARS_DAY, TWIST_DAY, 'the stars start WITH the twists (every star day is a twist day)');
});

test('THE DAY\'s THREE: none before STARS_DAY · one a tier · three different checks · the twist\'s own goal always one of them · a skipped goal never drawn on its twist · NEVER THE SAME THREE TWO DAYS RUNNING (three years walked)', () => {
  assert.equal(dayGoals(dayAt(STARS_DAY, -1)), null);
  assert.equal(dayGoals('d2026122'), null); assert.equal(dayGoals(null), null); assert.equal(dayGoals('x20261221'), null);
  let prev = '';
  const seen = new Map();
  for (let i = 0; i < 3 * 365; i++) {
    const day = dayAt(STARS_DAY, i), G = dayGoals(day), tw = dayTwist(day);
    assert.equal(G.length, 3, day);
    G.forEach((id, t) => { const g = goalOf(id); assert.ok(g, id); assert.equal(g.tier, t, `${day}: ${id} in its tier`); assert.notEqual(g.skip, tw, `${day}: ${id} skipped on ${tw}`); if (g.tw) assert.equal(g.tw, tw, `${day}: a twist's own goal only on its day`); seen.set(id, (seen.get(id) || 0) + 1); });
    assert.equal(new Set(G.map(id => goalOf(id).k)).size, 3, `${day}: three different checks`);
    assert.ok(G.some(id => goalOf(id).tw === tw), `${day}: ${tw}'s own goal is one of the three`);
    assert.notEqual(G.join(), prev, `${day}: not yesterday's three`);
    assert.deepEqual(dayGoals(day), G, 'the same day, the same three (pure)');
    prev = G.join();
  }
  for (const g of GOALS) assert.ok(seen.get(g.id) > 20, `${g.id} comes up (${seen.get(g.id) || 0} days in three years)`);
  // (the emulators' HR_TWIST forces a twist: its own goal follows it)
  for (const tw of TWIST_IDS) assert.ok(dayGoals(STARS_DAY, tw).some(id => goalOf(id).tw === tw), `forced ${tw}`);
  assert.equal(dayRules(STARS_DAY), TWISTS[dayTwist(STARS_DAY)], 'a star day plays its twist\'s row');
});

/** a bot's daily run with holds (the phone's way — THE HELD RUN): → { events (taps + holds), live (the run as the phone played it), ev (its engine events) } */
function playDay(seed, rs, sigmaMs, holdsAt = []) {
  const rand = rngFrom(hashString(`stars:${seed}`)), bot = gaussBot({ sigmaMs, seed }), at = new Set(holdsAt), events = [], ev = [];
  let run = createRun({ seed, mode: 'daily', rules: rs });
  while (!isOver(run)) {
    stepTo(run, run.s0, ev);
    if (run.st !== 'slide') break;
    const t = bot(run);
    for (let f = run.t; f < t; f += 1 + Math.floor(rand() * 3)) stepTo(run, f, ev);
    if (!tap(run, t, ev)) break;
    events.push(t);
    if (at.has(run.floor) && !isOver(run)) {
      at.delete(run.floor);
      const T = nextHoldTick(seed, events, rs);
      if (T == null) break;
      events.push({ k: 'hold', t: T });
      const again = standAfter(seed, events, rs);
      run = again;   // (the phone's rebuild from the server's answer — its events go on into the same list)
    }
  }
  if (!isOver(run)) stepTo(run, endBy(run, run.t), ev);
  return { events, live: run, ev };
}

test('REPLAY = LIVE: a run\'s star numbers off its LOG (taps + holds) = the numbers the phone saw as it played — every twist, holds at random floors', () => {
  for (const { tw, rs } of STAR_ROWS) for (let i = 0; i < 10; i++) {
    const seed = `rl${tw}${i}`, holds = i % 3 ? [5 + i * 3, 30 + i] : [];
    const { events, live, ev } = playDay(seed, rs, [12, 25, 40][i % 3], holds);
    const S = runStats(seed, events, rs), L = statsOf(ev, live.R, resultOf(live));
    assert.deepEqual(S, L, `${seed} (holds at ${holds.join(', ') || 'none'})`);
    assert.equal(S.floor, resultOf(live).floor);
  }
});

test('THE CHECKS read the engine\'s own events: gold perfects (GOLD FLOORS) · comebacks · a perfect start · the half-size climb (WIDE LOAD) · the longest streak', () => {
  const R = { start: 10000 }, res = { floor: 12, perfects: 5, maxStreak: 3 };
  const ev = [
    { e: 'perfect', floor: 1 }, { e: 'land', floor: 1, x0: -5000, x1: 5000, z0: -5000, z1: 5000 },
    { e: 'perfect', floor: 2, gold: 1 }, { e: 'grow', floor: 2, gold: 1 }, { e: 'land', floor: 2, x0: -5000, x1: 5000, z0: -5000, z1: 5000 },
    { e: 'cut', floor: 3 }, { e: 'land', floor: 3, x0: -2400, x1: 2400, z0: -5000, z1: 5000 },
    { e: 'perfect', floor: 4 }, { e: 'grow', floor: 4, cb: 1 }, { e: 'land', floor: 4, x0: -2800, x1: 2800, z0: -5000, z1: 5000 },
  ];
  const S = statsOf(ev, R, res);
  assert.deepEqual(S, { floor: 12, perfects: 5, maxStreak: 3, grows: 2, cbs: 1, gold: 1, clean: 2, half: 2 });
  assert.ok(goalMet(goalOf('cl1'), S) && !goalMet(goalOf('cl4'), S), 'a perfect start of 2 floors');
  assert.ok(goalMet({ k: 'gold', n: 1 }, S) && !goalMet(goalOf('gd5'), S));
  assert.ok(goalMet({ k: 'cb', n: 1 }, S) && !goalMet(goalOf('cb3'), S));
  assert.ok(goalMet({ k: 'half', n: 2 }, S) && !goalMet({ k: 'half', n: 3 }, S), 'the half-size climb stops at the first slab under half');
  assert.equal(starBits(['cl1', 'cl4', 'fl170'], S), 1); assert.equal(starBits(null, S), 0); assert.equal(starBits(['zz', 'cl1', 'zz'], S), 2);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map(starCount), [0, 1, 1, 2, 1, 2, 2, 3]);
  assert.equal(starLine(5), '★★☆'); assert.equal(starLine(0), '☆☆☆'); assert.equal(starLine(7), '★★★');
});

// ---- THE JUDGE's stars: a held run's legs (the phone's chunks, one a tap, stamped as they arrive — THE HOLD MARK on a held leg) → judgeHeld({ day })
const GO0 = 1_800_000_000_000;
function legsFor(events) {
  const rec = { l: {} }, nodes = {};
  let leg = -1, go = 0, t = 0, base = 0, taps = [];
  const close = (T = null) => { if (leg < 0) return; const c = {}; taps.forEach((tk, k) => { c[k] = { s: packFrom(taps.map(x => x - t), k, k + 1), at: go + Math.round((tk - t) * 1000 / TICK_HZ) + 80 }; });
    if (T != null) { const k = taps.length, mt = T - t, last = k ? c[k - 1].at : go - 1; c[k] = { s: markToken(mt), at: Math.max(last, go + Math.round(mt * 1000 / TICK_HZ) + 80) }; }
    nodes[leg] = { go, z: legEnd(go, t), c }; };
  const open = T => { close(T); leg++; t = T; go = GO0 + base; base += 3_060_000; rec.l[leg] = { u: 'u1', go, z: legEnd(go, T), t: T }; taps = []; };
  open(0);
  for (const x of events) { if (typeof x === 'number') taps.push(x); else open(x.t); }
  close();
  return { rec, nodes };
}

test('THE JUDGE\'s STARS (held.js#judgeHeld { day }): `sr` = the day\'s three met on the SAME log it replays (+ `sg` the three) — 0, 1, 2 and 3 stars all happen; no day / a day before STARS_DAY = none; a refused log = none', () => {
  const day = STARS_DAY, rs = dayRules(day), G = dayGoals(day), counts = [0, 0, 0, 0];
  for (let i = 0; i < 60; i++) {
    const seed = `jg${i}`, { events } = playDay(seed, rs, [8, 22, 30, 55][i % 4], i % 2 ? [7, 40] : []), { rec, nodes } = legsFor(events);
    const J = judgeHeld({ seed, record: rec, nodes, rules: rs, day });
    assert.equal(J.bad, undefined, seed);
    const want = starBits(G, runStats(seed, events, rs));
    assert.equal(J.sr, want, `${seed}: the judge's stars = the log's`);
    assert.equal(J.sg, G.join(' '));
    counts[starCount(J.sr)]++;
    assert.equal(judgeHeld({ seed, record: rec, nodes, rules: rs }).sr, undefined, 'no day: no stars');
    assert.equal(judgeHeld({ seed, record: rec, nodes, rules: rs, day: dayAt(STARS_DAY, -1) }).sr, undefined, 'a day before the stars: none');
  }
  assert.ok(counts.every(n => n > 0), `0 · 1 · 2 · 3 stars all earned (${counts.join(' · ')})`);
  // a refused log: no tower, no stars
  const { events } = playDay('jgbad', rs, 25), { rec, nodes } = legsFor(events);
  nodes[0].c[3] = { s: '!!', at: nodes[0].c[3] ? nodes[0].c[3].at : GO0 };
  const B = judgeHeld({ seed: 'jgbad', record: rec, nodes, rules: rs, day });
  assert.ok(B.bad && B.sr === undefined, 'a refused log earns nothing');
  // the phone never says: a forged star field on the record / a node is never read (the judge's answer replaces it)
  const { events: e2 } = playDay('jgforge', rs, 60), L2 = legsFor(e2);
  const J2 = judgeHeld({ seed: 'jgforge', record: { ...L2.rec, sr: 7, st: 7, sg: 'fl60 cb3 fl170' }, nodes: { ...L2.nodes, 0: { ...L2.nodes[0], sr: 7, st: 7 } }, rules: rs, day });
  assert.equal(J2.sr, starBits(G, runStats('jgforge', e2, rs)));
  assert.deepEqual(judgeStars({ seed: 'x', events: [], rules: rs, day: dayAt(STARS_DAY, -3) }), {});
  assert.deepEqual(judgeStars({ seed: 'x', events: [], rules: 'nope', day }), {});
});

test('THE SIMS SET THE TIERS (scripts/highrise-stars-sim.mjs — the daily\'s players fitted to the real runs): every goal\'s hit rate in its tier\'s band on every twist it can be drawn on', () => {
  const n = 700;
  for (const { tw, rs } of STAR_ROWS) {
    const P = population(rs, n, 't');
    for (const g of goalsFor(tw)) {
      const v = rateOf(g, P), [lo, hi] = BANDS[g.tier];
      assert.ok(v >= lo - 0.04 && v <= hi + 0.04, `${tw} · ${TIERS[g.tier]} · ${g.w}: ${Math.round(v * 100)} % (band ${lo * 100}–${hi * 100} %)`);
    }
  }
});

test('WHERE THEY SHOW: the scores\' marks (meta.js#resultMarks — the SERVER\'s `st`, one star each) · the share lines ★★☆ (a held day: none) · THE BIG FIVE draws them', () => {
  const M = META.highrise;
  assert.deepEqual([null, {}, { st: 0 }, { st: 5 }, { st: 7 }, { st: '7' }, { sp: 2 }].map(e => M.resultMarks(1e8, e)), [0, 0, 0, 2, 3, 0, 0]);
  assert.equal(M.RESULT_MARK.label(1), '1 star'); assert.equal(M.RESULT_MARK.label(3), '3 stars');
  assert.match(M.RESULT_MARK.svg, /^<path class="hr-star" d="[^"<>]+"\/>$/);
  const base = { f: 84, p: 32, w: [1], x: [0], pf: [1], day: 'd20261222' };
  assert.equal(hrInputs({ ...base, st: 5 }).st, 5); assert.equal(hrInputs({ ...base, st: 9 }).st, null); assert.equal(hrInputs({ ...base, st: 5, chk: 1 }).st, null, 'a held day shows none');
  assert.equal(hrInputs(base).st, null);
  assert.equal(starsText(3), '★★☆');
  assert.equal(statOf(hrInputs({ ...base, st: 3 })), `${dayTwist('d20261222') ? '' : ''}${statOf(hrInputs(base))}`, 'the stat line itself: unchanged (the stars are drawn before it)');
  assert.ok(statText(hrInputs({ ...base, st: 3 })).startsWith('★★☆ · '));
  const F = fiveLine({ inputs: { ...base, st: 3 } });
  assert.equal(typeof F.paint, 'function'); assert.ok(F.stat.startsWith('★★☆ · '));
  assert.equal(fiveLine({ inputs: base }).paint, undefined, 'a day without stars: THE BIG FIVE as before');
  assert.match(shareLine({ ...base, st: 7 }), /84 FLOORS · ★★★ · neonspeakeasy\.com$/);
  assert.doesNotMatch(shareLine(base), /★|☆/);
});
