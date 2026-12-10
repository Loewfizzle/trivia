// THE LEGENDS PASS (Dec 10 — docs/harbor/passes/legends.md; docs/progression.md "THE LEGENDS PASS"): NO QUARTER + THE REAPER + THE SMOKE TUBE.
// The cards' wiring (the lab, the lab text, the CSS crop = the effect's, the art on disk — each FX plate = half its box), the eyes' PURE timing,
// THE UNLOCKS (NO QUARTER's room wins, THE REAPER's run, counted from the deploy — never solo, a lone room, a draw, past THE DAILY CEILING) and THE TRUE
// RUN (a freeze / an outage / WIN IT BACK breaks it; the grandfather SEED only as far as the records prove).
import '../api/_lib/catalog.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ACH } from '../js/core/achievements.js';
import { ITEM } from '../js/core/items.js';
import { LAB, verOf } from '../js/vault/catalog.js';
import { LAB_TEXT, LAB_CHANGES } from '../api/_lib/lab-text.js';
import { ML_SPECS, PLATES, mlMap, nqEyesAt, rpEyesAt, NQ_FLARE_EVERY, RP_LOOP } from '../js/fx/ml-specs.js';
import { HERO } from '../js/vault/hero.js';
import { CREDITS } from '../js/ui/credits.js';
import { STILLS } from '../js/vault/stills.js';
import { streakPlay, trueSeed, trueSeedNeeds, matchDays, dayOf, dayNum, dayStartAt, TRUE_RUN, TRUE_PROOF } from '../js/core/streak.js';
import { matchStep, seedStep, DAILY_CEILING } from '../js/core/progress.js';
import { itemSource } from '../api/_lib/item-source.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url));
function webpSize(buf) {
  const kind = buf.toString('ascii', 12, 16);
  if (kind === 'VP8X') return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
  if (kind === 'VP8L') { const b = buf.readUInt32LE(21); return [1 + (b & 0x3fff), 1 + ((b >> 14) & 0x3fff)]; }
  return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
}
const CARDS = { 'card-noquarter': 'noquarter', 'card-reaper': 'reaper' };

test('the lab: two strips, two full cards + THE SMOKE TUBE — legendary / epic, NEW (v1, no change line), each with its words', () => {
  for (const id of [...Object.keys(CARDS), 'full-card-noquarter', 'full-card-reaper', 'tube-smoke']) {
    const x = LAB.find(r => r.id === id);
    assert.ok(x, `${id}: in the lab`);
    assert.equal(x.tier, id === 'tube-smoke' ? 'epic' : 'legendary', `${id}: its tier`);
    assert.equal(verOf(id), 1, `${id}: NEW`); assert.ok(!LAB_CHANGES[id], `${id}: no change line`);
    assert.ok(LAB_TEXT[id] && LAB_TEXT[id].name && LAB_TEXT[id].motion, `${id}: its words`);
  }
  assert.equal(ITEM['card-noquarter'].tier, 'legendary'); assert.equal(ITEM['card-reaper'].tier, 'legendary'); assert.equal(ITEM['tube-smoke'].kind, 'tube');
  assert.ok(CREDITS.some(c => /NO QUARTER \+ THE REAPER/.test(c.title) && /Grok/.test(c.by)), 'the Grok credit');
  for (const id of Object.keys(CARDS)) assert.equal(STILLS[id], 'wf', `${id}: its stills (NO BLACK TILES)`);
});

test('the art on disk: the masters 1280 × 720, each FX plate = half its box; the CSS crop = the effect\'s', () => {
  const css = read('css/vault.css').toString();
  for (const [id, art] of Object.entries(CARDS)) {
    assert.deepEqual(webpSize(read(`assets/vault/ml/${art}.webp`)), [1280, 720]);
    const S = ML_SPECS[id];
    assert.ok(css.includes(`.vl-s-ml-${art} .vl-mat { background: #000000 url('../assets/vault/ml/${art}.webp') ${S.strip[0]}% ${S.strip[1]}% / ${Math.round(S.strip[2] * 100)}% auto no-repeat; }`), `${id}: the strip's crop`);
    assert.ok(css.includes(`url('../assets/vault/ml/${art}.webp') ${S.full[0]}% ${S.full[1]}% / ${Math.round(S.full[2] * 100)}% auto no-repeat; }`), `${id}: the full card's crop`);
    // THE SLIM-CARD LONG-NAME STANDARD: the hero's centre 0.75 – 0.85 across
    const [[x, , w]] = HERO[id]; assert.ok(x + w / 2 > 0.72 && x + w / 2 < 0.86, `${id}: the hero at ${(x + w / 2).toFixed(2)}`);
    // the eyes inside the strip (their band) — clear of the top + the foot
    const M = mlMap(358, 64, S.strip);
    for (const [, ey] of S.eyes) { const y = (M.oy + ey * M.k) / 64; assert.ok(y > 0.25 && y < 0.6, `${id}: the eyes at ${y.toFixed(2)} down`); }
  }
  for (const [n, [, , bw, bh]] of Object.entries(PLATES)) {
    const [w, h] = webpSize(read(`assets/vault/ml/ml-${n}.webp`));
    assert.ok(Math.abs(w - bw / 2) <= 1 && Math.abs(h - bh / 2) <= 1, `${n}: ${w} × ${h} = half ${bw} × ${bh}`);
  }
});

test('THE EYES: NO QUARTER a slow pulse + a quick flare every ~5.6 s; THE REAPER two thumps, then a bigger flare at the loop\'s end', () => {
  const at = (f, a, b, dt = 0.02) => { let m = 0, mt = a; for (let t = a; t < b; t += dt) { const v = f(t).i; if (v > m) { m = v; mt = t; } } return { m, mt }; };
  const nq = at(t => nqEyesAt(t), 0, NQ_FLARE_EVERY);
  assert.ok(nq.m > 0.9 && nq.mt > 3.5 && nq.mt < 4, `NO QUARTER's flare peaks at ${nq.mt.toFixed(2)} s (${nq.m.toFixed(2)})`);
  assert.ok(at(t => nqEyesAt(t), 0, 3).m < 0.7, 'between flares only the pulse');
  const beat1 = at(t => rpEyesAt(t), 0, 0.3), beat2 = at(t => rpEyesAt(t), 0.3, 0.8), flare = at(t => rpEyesAt(t), 2, RP_LOOP);
  assert.ok(beat1.m > 0.6 && beat2.m > 0.55 && beat2.m < beat1.m, 'the heartbeat: two thumps, the second softer');
  assert.ok(rpEyesAt(1.6).i < 0.4, 'quiet between the beat and the flare');
  assert.ok(flare.m > beat1.m && flare.mt > 2.9, 'the bigger flare at the loop\'s end');
  assert.deepEqual(nqEyesAt(9, true), nqEyesAt(1, true), 'reduced motion: one still frame');
});

// ---- THE UNLOCKS
const NOW = Date.UTC(2026, 11, 10, 20);   // (a fixed test clock — TESTS ARE NEVER DATE-BOUND)
const room = (s, { win, n = 3, rank = win ? 1 : 2, i, step = 60_000 } = {}) => matchStep(s, { key: `k${i}`, gid: 'overclock', row: { rank, win, c: { p: 1, ...(win ? { w: 1 } : {}) }, rec: {} }, n, now: NOW + i * step, gap: 0 });
function play(seq, step) { let s = null; seq.forEach((m, i) => { const r = room(s, { ...m, i, step }); if (r.next) s = r.next; }); return s; }

test('NO QUARTER: 50 ROOM-match wins (2+ real players) — never a solo run, a lone room, a draw; the 50th grants the card', () => {
  let s = play(Array.from({ length: 49 }, () => ({ win: true, n: 2 })), 3 * 3600e3);   // (8 a day — under THE DAILY CEILING)
  assert.equal(s.pa.qw, 49); assert.ok(!(s.it && s.it['card-noquarter']));
  // a solo run (n 1), a draw (everyone rank 1, no win), a loss: none counts
  const T = NOW + 49 * 3 * 3600e3;
  s = matchStep(s, { key: 'solo', gid: 'jaywalk', row: { rank: 1, win: false, c: { p: 1 }, rec: {}, sv: 1 }, n: 1, now: T, gap: 0 }).next;
  s = matchStep(s, { key: 'draw', gid: 'overclock', row: { rank: 1, win: false, c: { p: 1 }, rec: {} }, n: 4, now: T + 6e4, gap: 0 }).next;
  assert.equal(s.pa.qw, 49);
  const r = matchStep(s, { key: 'fifty', gid: 'overclock', row: { rank: 1, win: true, c: { p: 1, w: 1 }, rec: {} }, n: 2, now: T + 12e4, gap: 0 });
  assert.equal(r.next.pa.qw, 50); assert.ok(r.items.includes('card-noquarter') && r.ach.includes('no-quarter'));
});

test('NO QUARTER: THE DAILY CEILING applies — a win past the 20 counted room matches of a streak day never counts', () => {
  let s = play(Array.from({ length: DAILY_CEILING }, () => ({ win: true })));
  assert.equal(s.pa.qw, DAILY_CEILING);
  const r = room(s, { win: true, i: DAILY_CEILING + 1 });
  assert.ok(r.capped); assert.equal(r.next.pa.qw, DAILY_CEILING);
});

test('THE REAPER: 5 room wins IN A ROW, each against 2+ OTHER real players; a loss or a draw resets it, a 2-player win leaves it', () => {
  let s = play([{ win: true }, { win: true }, { win: true }, { win: true, n: 2 }, { win: true, n: 8 }]);
  assert.equal(s.pa.rr, 4, 'a 2-player win neither counts nor breaks'); assert.ok(!(s.it && s.it['card-reaper']));
  s = play([{ win: true }, { win: true }, { win: true }, { win: true }, { win: false }, { win: true }]);
  assert.equal(s.pa.rr, 1, 'a loss resets'); assert.equal(s.pa.rb, 4);
  s = play([{ win: true }, { win: true }, { win: true }, { win: true }, { win: false, rank: 1, n: 3 }]);
  assert.equal(s.pa.rr, 0, 'a draw (everyone tied) resets');
  s = play([{ win: true }, { win: true }, { win: true }, { win: true }, { win: true, n: 4 }]);
  assert.equal(s.pa.rr, 5); assert.ok(s.it['card-reaper'] && s.ac['the-reaper'], 'the fifth in a row grants THE REAPER');
  assert.equal(itemSource('card-reaper').kind, 'achievement'); assert.equal(itemSource('tube-smoke').kind, 'achievement');
});

test('FROM THE DEPLOY: a profile full of old wins holds nothing — the counters start at 0 (no back-credit for the cards)', () => {
  const old = { g: { overclock: { p: 400, w: 300 } }, pa: { nt: 90 }, it: {}, xp: 50_000 };
  const r = matchStep(old, { key: 'k', gid: 'overclock', row: { rank: 1, win: true, c: { p: 1, w: 1 }, rec: {} }, n: 4, now: NOW, gap: 0 });
  assert.equal(r.next.pa.qw, 1); assert.ok(!r.items.includes('card-noquarter') && !r.items.includes('card-reaper'));
});

// ---- THE TRUE RUN
const D0 = dayNum('d20261201');
const days = (from, n, v = 1) => Object.fromEntries(Array.from({ length: n }, (_, i) => [dayOf(from + i), v]));
function run(n, { skip = [] } = {}) {   // n days played from D0 (+ the days in `skip` missed) → st
  let st = null;
  for (let i = 0; i < n; i++) { if (skip.includes(i)) continue; st = streakPlay(st, dayOf(D0 + i)).st; }
  return st;
}

test('THE TRUE RUN: one more each day in a row; a FROZEN day breaks it (the streak lives on), so does WIN IT BACK — an OUTAGE day neither counts nor breaks it (THE SMOKE FIX)', () => {
  let st = run(12);
  assert.equal(st.n, 12); assert.equal(st.t, 12); assert.equal(st.tb, 12); assert.equal(st.tg, TRUE_PROOF, 'a first run has nothing before it to prove (THE SMOKE FIX)');
  st = run(12, { skip: [8] });   // (a freeze covers day 8 — the streak counts 11 days played, the true run starts over on day 9)
  assert.equal(st.n, 11); assert.equal(st.h[dayOf(D0 + 8)], 2); assert.equal(st.t, 3); assert.equal(st.tb, 8);
  // an outage day: the streak doesn't break — THE SMOKE FIX (Dec 10, the owner, overruling THE LEGENDS PASS's call): nor does the true run; the
  // outage day itself is not counted (5 days played → 5)
  let o = null; for (let i = 0; i < 6; i++) if (i !== 3) o = streakPlay(o, dayOf(D0 + i), { [dayOf(D0 + 3)]: 1 }).st;
  assert.equal(o.n, 5); assert.equal(o.t, 5);
  // WIN IT BACK restores the streak — never the true run
  let w = run(9); w = { ...w, f: 0 };
  for (const i of [10, 11, 12]) w = streakPlay(w, dayOf(D0 + i)).st;   // (day 9 missed with no freeze: back the next day, 3 plays)
  assert.ok(w.n >= 12, 'won back'); assert.equal(w.t, 3);
});

test('THE SEED (grandfathered): only as far as the records PROVE — the streak\'s own record, the looked-up days; capped by the run + the best', () => {
  // a 40-night run, its record (15 days) all played: alone it proves 15 — with the daily finishes the server found for the 25 before, 40
  const D = D0 + 39, st = { n: 40, d: dayOf(D), b: 40, f: 2, fn: 45, h: days(D - 14, 15) };
  assert.deepEqual(trueSeed(st), { t: 15, tb: 15 });
  const proven = Array.from({ length: 25 }, (_, i) => dayOf(D0 + i));
  assert.deepEqual(trueSeed(st, proven), { t: 40, tb: 40 });
  // one day the records can't prove → the true run stops there
  assert.equal(trueSeed(st, proven.filter(d => d !== dayOf(D0 + 20))).t, 19);
  // the record shows a FROZEN day inside its window → a proven break: nothing to look up past it
  const fz = { ...st, h: { ...st.h, [dayOf(D - 6)]: 2 } };
  assert.equal(trueSeed(fz, proven).t, 6);
  assert.ok(trueSeedNeeds(fz, 'd20261102').every(d => dayNum(d) < D - 14), 'only the days before the window, for the best (b ≥ 30)');
  // a past run of 30+ proven anywhere counts toward the best — never more than the best itself
  const past = { n: 3, d: dayOf(D), b: 33, h: days(D - 2, 3) }, pp = Array.from({ length: 33 }, (_, i) => dayOf(D0 - 40 + i));
  assert.deepEqual(trueSeed(past, pp), { t: 3, tb: 33 });
  assert.equal(trueSeed({ ...past, b: 31 }, pp).tb, 31);
  // a short streak (b < 30), fully inside its record: nothing to look up
  assert.deepEqual(trueSeedNeeds({ n: 9, d: dayOf(D), b: 9, h: days(D - 8, 9) }, 'd20261102'), []);
  // the current run longer than the record's window → the days before it, back to the run's start
  assert.equal(trueSeedNeeds({ n: 20, d: dayOf(D), b: 20, h: days(D - 14, 15) }, 'd20261102').length, 5);
  assert.deepEqual(trueSeedNeeds({ ...st, tg: TRUE_PROOF }, 'd20261102'), [], 'a PROVEN streak never looks again');
  assert.deepEqual(trueSeedNeeds({ ...st, tg: 1 }, 'd20261102'), trueSeedNeeds(st, 'd20261102'), 'THE SMOKE FIX: one seeded from its own record (a play came first) still looks');
});

test('matchDays: a counted match key proves its streak day only when reported 6 h or more into it (a report is at most 6 h late)', () => {
  const d = 'd20261205', s0 = dayStartAt(d);
  assert.deepEqual(matchDays({ a: s0 + 7 * 3600e3 }), [d]);
  assert.deepEqual(matchDays({ a: s0 + 2 * 3600e3 }), [], 'early in a day: it could be the night before\'s match');
});

test('seedStep: the first read seeds once + a proven 30 grants UNBROKEN + THE SMOKE TUBE; the true run then carries on day by day', () => {
  const D = D0 + 34, st = { n: 35, d: dayOf(D), b: 35, f: 2, fn: 38, h: days(D - 14, 15) };
  const proven = Array.from({ length: 20 }, (_, i) => dayOf(D0 + i));
  const r = seedStep({ st, it: {} }, proven, NOW);
  assert.equal(r.seed.t, 35); assert.ok(r.items.includes('tube-smoke') && r.ach.includes('unbroken'));
  assert.equal(seedStep(r.next, proven, NOW), null, 'seeded once');
  const short = seedStep({ st, it: {} }, [], NOW);
  assert.equal(short.seed.t, 15); assert.ok(!short.items.includes('tube-smoke'), 'unproven days never count');
  // day by day from the seed: 15 days more in a row = 30 → the tube
  let s = short.next;
  for (let i = 1; i <= 15; i++) { const m = matchStep(s, { key: `d${i}`, gid: 'overclock', row: { rank: 1, win: true, c: { p: 1, w: 1 }, rec: {} }, n: 2, now: dayStartAt(dayOf(D + i)) + 5 * 3600e3, gap: 0 }); s = m.next; if (i === 15) assert.ok(m.items.includes('tube-smoke'), 'the 30th true night'); }
  assert.equal(s.st.t, TRUE_RUN);
});
