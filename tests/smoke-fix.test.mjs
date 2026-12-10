// THE SMOKE FIX (Dec 10 2026 — docs/harbor/passes/smoke-fix.md; docs/progression.md "THE SMOKE FIX"): why the owner's 37 nights did not earn THE
// SMOKE TUBE, and the rule's two changes — (1) the SEED's marker: TRUE_PROOF (2) only once the server LOOKED THE RECORDS UP (the `me` read); a play
// before that read seeds from the streak's own record (tg 1) and the read still proves it; THE RE-RUN = every tg-1 streak proven again once;
// (2) the owner: an OUTAGE day neither counts nor breaks THE TRUE RUN; a freeze / a WIN IT BACK still break it. PURE — the /api half:
// tests/integration/server.test.mjs "THE SMOKE FIX".
import '../api/_lib/catalog.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { streakPlay, trueSeed, trueSeedNeeds, matchDays, dayOf, dayNum, TRUE_PROOF, TRUE_RUN } from '../js/core/streak.js';
import { seedStep } from '../js/core/progress.js';
import { DAILIES } from '../js/config.js';

const NOW = Date.UTC(2026, 11, 10, 14, 40);   // (a fixed test clock — Dec 10 9:40 am Eastern, ten minutes after THE LEGENDS PASS deployed)
const OWNER = JSON.parse(readFileSync(new URL('./fixtures/smoke-fix-owner.json', import.meta.url), 'utf8'));
/** api/_lib/true-streak.js#provenDays on a fixture (the same rule: the match keys' days ∪ the looked-up days with a counted daily finish) */
function proven(fx, st, outage = null) {
  const out = new Set(matchDays(fx.m));
  for (const day of trueSeedNeeds(st, 'd20261102', 60, outage).filter(d => !out.has(d)))
    for (const g of DAILIES.map(d => d.id)) { const D = fx.dly[g] && fx.dly[g][day]; if (D && D.r != null && D.x == null) { out.add(day); break; } }
  return [...out];
}
const stats = st => ({ st, m: OWNER.m, it: {}, ac: {}, xp: 0 });
const D0 = dayNum('d20261201');
const days = (from, n, v = 1) => Object.fromEntries(Array.from({ length: n }, (_, i) => [dayOf(from + i), v]));

test('THE OWNER\'s 37 NIGHTS (his record, anonymised): the records PROVE 32 in a row (Nov 8 → Dec 9) — Nov 4 – 7 have no daily finish + are older than every match key', () => {
  const st = OWNER.st;
  assert.equal(st.n, 36); assert.equal(st.d, 'd20261209');
  const P = proven(OWNER, st);
  assert.deepEqual(trueSeed(st, P), { t: 32, tb: 32 });
  assert.ok(32 >= TRUE_RUN);
  for (const d of ['d20261104', 'd20261105', 'd20261106', 'd20261107']) assert.ok(!P.includes(d) && !st.h[d], `${d} unproven`);
});

test('THE CAUSE: a play BEFORE the first profile read sealed the seed short (THE LEGENDS PASS: tg 1 + never looked again) — now the read proves it anyway', () => {
  // the morning of Dec 10: a daily finished after the deploy, before the app's first `me` read
  const B = streakPlay(OWNER.st, 'd20261210').st;
  assert.equal(B.t, 16, 'its own record only: the 15 days of h + today'); assert.equal(B.tg, 1, 'marked 1 — not TRUE_PROOF');
  assert.ok(trueSeedNeeds(B, 'd20261102').length > 0, 'the read still looks the records up');
  const r = seedStep(stats(B), proven(OWNER, B), NOW + 60_000);
  assert.deepEqual([r.next.st.t, r.next.st.tb, r.next.st.tg], [33, 33, TRUE_PROOF]);
  assert.ok(r.items.includes('tube-smoke') && r.ach.includes('unbroken'), 'UNBROKEN + THE SMOKE TUBE through the normal unlock path');
  assert.equal(seedStep(r.next, proven(OWNER, r.next.st), NOW + 120_000), null, 'proven once');
  // the other order (the read first) → the same tube, the same run
  const A = seedStep(stats(OWNER.st), proven(OWNER, OWNER.st), NOW);
  assert.deepEqual([A.next.st.t, A.next.st.tg], [32, TRUE_PROOF]); assert.ok(A.items.includes('tube-smoke'));
  assert.equal(streakPlay(A.next.st, 'd20261210').st.t, 33);
});

test('THE RE-RUN: a tg-1 streak from THE LEGENDS PASS\'s deploy is proven again once; what it carried since is a floor; a holder of the tube keeps it', () => {
  // seeded short by the old code (t 16, tb 16, tg 1) — the re-run gives the proven 33
  const short = { ...streakPlay(OWNER.st, 'd20261210').st };
  assert.equal(seedStep(stats(short), proven(OWNER, short), NOW).next.st.t, 33);
  // a tg-1 run longer than the records can prove (carried day by day since) is never cut back
  const carried = { n: 20, d: dayOf(D0 + 19), b: 20, h: days(D0 + 5, 15), t: 20, tb: 20, tg: 1 };
  const c = seedStep({ st: carried, it: {} }, [], NOW);
  assert.deepEqual([c.next.st.t, c.next.st.tb, c.next.st.tg], [20, 20, TRUE_PROOF]);
  // already holding the tube (tb 30 from the deploy's proof) — the records now prove less: nothing taken, the best never drops
  const held = { st: { n: 31, d: dayOf(D0 + 30), b: 31, h: days(D0 + 16, 15), t: 31, tb: 31, tg: 1 }, it: { 'tube-smoke': NOW - 3600e3 }, ac: { unbroken: NOW - 3600e3 } };
  const h = seedStep(held, [], NOW);
  assert.deepEqual([h.next.st.tb, h.next.st.tg], [31, TRUE_PROOF]); assert.equal(h.next.it['tube-smoke'], NOW - 3600e3); assert.ok(!h.items.includes('tube-smoke'), 'never granted twice');
  // a PROVEN streak (TRUE_PROOF) is never read again; a first run is proven from its first day
  assert.equal(seedStep(h.next, [], NOW), null); assert.equal(streakPlay(null, 'd20261210').st.tg, TRUE_PROOF);
});

test('THE OUTAGE (the owner): an outage day NEITHER counts NOR breaks the true run — day by day, in the seed, in the look-ups; a freeze still breaks it', () => {
  // day by day: an outage gap → one more (the outage day not counted); an outage + a FROZEN day in one gap → over
  const O = { [dayOf(D0 + 3)]: 1 };
  let o = null; for (let i = 0; i < 7; i++) if (i !== 3) o = streakPlay(o, dayOf(D0 + i), O).st;
  assert.deepEqual([o.n, o.t, o.h[dayOf(D0 + 3)]], [6, 6, 3]);
  let f = null; for (let i = 0; i < 8; i++) if (i !== 3 && i !== 4) f = streakPlay(f, dayOf(D0 + i), O).st;   // (day 4: a freeze)
  assert.equal(f.h[dayOf(D0 + 4)], 2); assert.equal(f.t, 3, 'the freeze still breaks it');
  // the seed: a 40-night run whose day 20 was an outage (older than the record — the owner's list) — the records prove the rest
  const D = D0 + 39, st = { n: 39, d: dayOf(D), b: 39, f: 2, fn: 45, h: days(D - 14, 15) }, out = { [dayOf(D0 + 20)]: 1 };
  const P = Array.from({ length: 25 }, (_, i) => dayOf(D0 + i)).filter(d => d !== dayOf(D0 + 20));
  assert.equal(trueSeed(st, P).t, 19, 'without the list: the gap breaks it');
  assert.deepEqual(trueSeed(st, P, out), { t: 39, tb: 39 }, 'with it: stepped over, not counted');
  assert.ok(!trueSeedNeeds(st, 'd20261102', 60, out).includes(dayOf(D0 + 20)), 'an outage day is never looked up');
  assert.ok(trueSeedNeeds(st, 'd20261102', 60, out).includes(dayOf(D0)), '… the look-ups carry on past it');
  // an outage inside the record's window (h 3) → stepped over too; a FROZEN one (h 2) → a proven break
  const inW = { ...st, h: { ...st.h, [dayOf(D - 6)]: 3 } };
  assert.equal(trueSeed(inW, P, out).t, 38);
  const fz = { ...st, h: { ...st.h, [dayOf(D - 6)]: 2 } };
  assert.equal(trueSeed(fz, P, out).t, 6);
  // the longest run anywhere steps over an outage too
  const past = { n: 2, d: dayOf(D), b: 31, h: days(D - 1, 2) }, pp = Array.from({ length: 32 }, (_, i) => dayOf(D0 - 40 + i)).filter(d => d !== dayOf(D0 - 30));
  assert.equal(trueSeed(past, pp).tb, 21); assert.equal(trueSeed(past, pp, { [dayOf(D0 - 30)]: 1 }).tb, 31);
  // WIN IT BACK still breaks it
  let w = null; for (let i = 0; i < 9; i++) w = streakPlay(w, dayOf(D0 + i)).st; w = { ...w, f: 0 };
  for (const i of [10, 11, 12]) w = streakPlay(w, dayOf(D0 + i), O).st;
  assert.equal(w.t, 3);
});
