// THE PODIUM FROM A PART OF THE MATCH (ROOMS & MATCHES — BUG HUNT, Dec 22 — docs/games/passes/rooms-bug-hunt.md): a phone that re-scores its own podium (it waited
// on a live run / its own end came late) from a copy of the match that is empty, or still the one from before its signal dropped, keeps the HOST's podium. FREEFALL's
// guard only asked for ANY node; HIGH RISE's let half a log and a missing THE FIRST GO (its player scored 0) through. JAYWALK's: tests/jaywalk-leftovers.test.mjs;
// SIDEWAYS's: tests/sideways-wake.test.mjs. + CALL THE WINNER: a refused run is never "still in" (HIGH RISE lacked its two sisters' rule). A fixed clock.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as FD from '../js/games/freefall/director.js';
import * as FM from '../js/games/freefall/match.js';
import { TICK_HZ as F_HZ, RULES_DEFAULT as F_RULES } from '../js/games/freefall/tuning.js';
import { createSim } from '../js/games/freefall/matchsim.js';
import * as HD from '../js/games/highrise/director.js';
import * as HM from '../js/games/highrise/match.js';
import { matchStart as hrStart } from '../js/games/highrise/logic.js';
import { TICK_HZ as H_HZ } from '../js/games/highrise/tuning.js';
import { RULES_DEFAULT as H_RULES } from '../js/games/highrise/rules.js';
import { packFrom } from '../js/games/highrise/proof.js';
import { judgeRun } from '../js/games/highrise/replay.js';
import { gaussBot, playBot } from '../js/games/highrise/bot.js';
import { createRun } from '../js/games/highrise/engine.js';

const GO = Date.UTC(2026, 11, 2, 9, 0, 0), CODE = 'WALK', MID = 'm1part', US = ['bot0', 'bot1', 'bot2'];
const parts = Object.fromEntries(US.map(u => [u, true]));
const floors = g => Object.fromEntries(Object.entries(g.results).map(([u, r]) => [u, r.f]));

const GAMES = {
  freefall() {
    const S = FM.matchStart(CODE, MID, { a: { go: GO, rs: F_RULES } }), sim = createSim(S.seed, 3, { maxFloor: 60 }), runs = { t0: GO - 5 };
    sim.runs.forEach((B, k) => { const c = {}; B.chunks.forEach((x, i) => { c[i] = { s: x.s, at: Math.round(S.playAt + x.at * 1000 / F_HZ) }; }); runs[US[k]] = { go: GO + k * 40, rs: F_RULES, c, e: B.end.e }; });
    return { D: FD, S, runs, none: { f: 0, t: 0, w: 'out' } };
  },
  highrise() {
    const S = hrStart(CODE, MID, { a: { go: GO, rs: H_RULES } }), runs = { t0: GO - 5 };
    US.forEach((u, k) => {
      const taps = playBot(createRun({ seed: S.seed, mode: 'match', rules: H_RULES }), gaussBot({ sigmaMs: 30 + 15 * k, seed: `p${k}` }), { maxFloor: 60 }), j = judgeRun({ seed: S.seed, mode: 'match', taps, rules: H_RULES });
      runs[u] = { go: GO + k * 40, rs: H_RULES, c: Object.fromEntries(taps.map((t, i) => [i, { s: packFrom(taps, i, i + 1), at: Math.round(S.playAt + t * 1000 / H_HZ) + 150 }])), e: { f: j.floor, t: j.tick, w: j.cause } };
    });
    return { D: HD, S, runs, none: { f: 0, t: 0, w: 'slow' } };
  },
};
const endAt = S => S.playAt + 200_000;
const host = (D, S, runs) => { const g = { ...D.createGame({ matchId: MID, settings: {}, participants: parts, now: GO - 1000, seed: '' }), phase: 'play', playAt: S.playAt, seed: S.seed, g0: S.g0, ...(S.rs ? { rs: S.rs } : {}) }; return { ...g, ...D.finalPatch(g, runs, endAt(S), CODE) }; };

for (const id of Object.keys(GAMES)) {
  test(`${id}: an empty copy, a missing node, half a log, THE FIRST GO's node of a player who scored 0 → the HOST's podium`, () => {
    const { D, S, runs, none } = GAMES[id](), fin = host(D, S, runs), again = (g, copy) => D.rescoredNow(g, copy, endAt(S) + 5000, CODE);
    assert.ok(Object.values(floors(fin)).every(f => f > 0), `real runs (${JSON.stringify(floors(fin))})`);
    for (const copy of [null, undefined, {}, { t0: GO }, { bot0: {} }, { ghost: { go: GO } }]) assert.equal(again(fin, copy), fin, `empty: ${JSON.stringify(copy)}`);
    for (const u of US) {
      const part = { ...runs }; delete part[u]; assert.equal(again(fin, part), fin, `${u}'s node missing`);
      const half = structuredClone(runs), n = Object.keys(half[u].c).length; for (const k of Object.keys(half[u].c)) if (Number(k) >= n / 3) delete half[u].c[k]; delete half[u].e;
      assert.equal(again(fin, half), fin, `the first third of ${u}'s log (the copy from before the signal dropped)`);
    }
    const zero = structuredClone(runs); delete zero.bot0.c; zero.bot0.e = none; const f0 = host(D, S, zero), noFirst = structuredClone(zero); delete noFirst.bot0;
    assert.equal(f0.results.bot0.f, 0); assert.ok(f0.results.bot1.f > 0);
    assert.equal(again(f0, noFirst), f0, 'THE FIRST GO\'s node missing: another seed — everyone nothing');
  });
  test(`${id}: a whole copy still re-scores — the late finisher's run lands, the podium's moment stays the host's`, () => {
    const { D, S, runs } = GAMES[id](), early = structuredClone(runs), ks = Object.keys(early.bot2.c);
    for (const k of ks) if (Number(k) >= ks.length / 3) delete early.bot2.c[k]; delete early.bot2.e;
    const was = host(D, S, early), now = D.rescoredNow(was, runs, endAt(S) + 5000, CODE);
    assert.ok(was.results.bot2.f < runs.bot2.e.f); assert.equal(now.results.bot2.f, runs.bot2.e.f);
    assert.equal(now.endAt, was.endAt); assert.equal(now.phaseStartAt, was.phaseStartAt);
  });
}

test('CALL THE WINNER: a refused run (`bad`) is out before anyone — HIGH RISE as FREEFALL', () => {
  const runs = Object.fromEntries(US.map((u, k) => [u, { go: GO + k }])), results = { bot0: { f: 9, e: 100, w: 'out' }, bot1: { f: 0, e: -1, bad: 'refused' }, bot2: { f: 5, e: -1 } };
  for (const M of [FM, HM]) { const end = M.callEnds(runs, results); assert.equal(end('bot1'), -1); assert.equal(end('bot2'), Infinity); assert.equal(end('bot0'), 100); }
});
