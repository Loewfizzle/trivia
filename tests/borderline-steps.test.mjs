// BORDERLINE'S DAILY — THE PHONE'S HALF (js/games/borderline/steps.js; docs/borderline.md "THE DAILY"): the one game code played from a judge that hands out one step at a time. PURE: the real
// judge (api/_lib/borderline-run.js), a clock by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dealDay, capitalOrder } from '../api/_lib/borderline-deck.js';
import { act, newRun, tidy, viewOf, sumOf, STEPS, FIND_AT } from '../api/_lib/borderline-run.js';
import { farRun, land, hear, stepOf, clockIs } from '../js/games/borderline/steps.js';
import { step, start, answer, choose, tapState, lockIn, scoreOf, leftOf, LONG } from '../js/games/borderline/stop.js';

const set = dealDay(null, 'd20261228', 'secret'.repeat(8)).set, T0 = 1_800_000_000_000;
const rightOf = k => (k < FIND_AT ? set.w[k >> 1].asks[k & 1] : set.s[capitalOrder(set.s)[k - FIND_AT - 1]].ask).right;
const mv = (rec, action, body, now) => { const r = act(action, body, { record: rec, startedAt: T0, now, set }); return { rec: r.record || rec, resp: r.resp }; };
const OPEN = ['q', 'find'];
/** the phone plays the whole show from the judge's view · answers after `ms` · wrong(k) */
function through({ line = 0, ms = 2000, wrong = () => false } = {}) {
  let rec = newRun(T0), now = T0, r = farRun(0), t = 0, opened = -1; const phases = [], tick = d => { t += d; now += d; };
  land(r, { ...viewOf(rec, set), now }, t); start(r, t);
  for (let n = 0; n < 40000 && r.phase !== 'end'; n++) {
    tick(50); step(r, t, () => true, () => true); if (phases[phases.length - 1] !== r.phase) phases.push(r.phase); const k = stepOf(r);
    if (OPEN.includes(r.phase) && opened !== k) { opened = k; ({ rec } = mv(rec, 'open', { k }, now)); tick(ms); step(r, t, () => true, () => true);
      if (k === FIND_AT) { const keys = set.s.map(s => s.key); keys.forEach((key, i) => { choose(r, i, t); tapState(r, key, t); }); assert.ok(lockIn(r, t)); } else assert.ok(answer(r, (rightOf(k) + (wrong(k) ? 1 : 0)) % 4, t) !== false);
      const body = k === FIND_AT ? { k, put: r.find.put } : { k, i: r.pick }; tick(line); for (let j = 0; j < 20; j++) { tick(50); step(r, t, () => true, () => true); }
      phases.push(r.phase); assert.ok(['held', 'fheld'].includes(r.phase), `step ${k} waits for its verdict (${r.phase})`); assert.equal(k === FIND_AT ? r.smarks[0][0] : k < FIND_AT ? r.marks[k >> 1][k & 1] : r.smarks[r.order[k - 11]][1], null, 'nothing is marked before it is told');
      const a = mv(rec, 'answer', body, now); rec = a.rec; assert.ok(hear(r, k, a.resp.told, a.resp.next)); assert.ok(!hear(r, k, a.resp.told, a.resp.next), 'told once'); }
  }
  return { r, rec, phases };
}

test('a whole run from the judge: every part of the show, the score is the judge\'s', () => {
  const { r, rec, phases } = through({ wrong: k => k === 1 || k === 12 }); assert.equal(r.phase, 'end'); for (const p of ['spin', 'look', 'drop', 'ask', 'q', 'held', 'tell', 'turn', 'fly', 'fask', 'find', 'fheld', 'show', 'gold', 'hop']) assert.ok(phases.includes(p), `${p} was played`);
  assert.equal(sumOf(rec, set).right, 18); assert.equal(scoreOf(r).right, 18);
});
test('a slow line: it waits as long as it takes, and goes on', () => { const { r, rec } = through({ line: 7000 }); assert.equal(r.phase, 'end'); assert.equal(scoreOf(r).right, 20); assert.equal(sumOf(rec, set).right, 20); });

test('COMING BACK at every single step: before it was shown, while its clock runs, after its answer: the right place, every earlier mark, the clock goes on', () => {
  let rec = newRun(T0), now = T0;
  const back = (k, what) => {
    const at = now + 1500; rec = tidy(rec, at); const r = farRun(0), view = { ...viewOf(rec, set), now: at }, ph = land(r, view, 5000), seen = what === 'clock';
    assert.equal(stepOf(r), k, `${what}, step ${k}`); assert.equal([...r.marks.flat(), ...r.smarks.flat()].filter(v => v !== null).length, k <= FIND_AT ? k : k + 4, `every mark at step ${k}`);
    assert.equal(ph, k === FIND_AT ? (seen ? 'fask' : 'fly') : k > FIND_AT ? (seen ? 'ask' : 'hop') : k & 1 || seen ? 'ask' : 'spin');
    if (seen) { step(r, 5000, () => true, () => true); assert.ok(OPEN.includes(r.phase), 'the question is there at once'); const left = leftOf(r, 5000), full = k === FIND_AT ? 45000 : k < FIND_AT && !(k & 1) ? 10000 : 8000; assert.ok(Math.abs(left - (full - 1500)) < 60, `its clock went on (${left})`); }
    if (k < FIND_AT) { const s = r.stops[k >> 1]; assert.equal(s.key, set.w[k >> 1].key); if (k & 1) assert.equal(s.name, set.w[k >> 1].name, 'the capital question names its country'); }
  };
  for (let k = 0; k < STEPS; k++) {
    back(k, 'before'); now += LONG.spin.first + 4000; ({ rec } = mv(rec, 'open', { k }, now)); back(k, 'clock'); now += 2000;
    ({ rec } = mv(rec, 'answer', k === FIND_AT ? { k, put: set.s.map(s => s.key) } : { k, i: rightOf(k) }, now));
  }
  const r = farRun(0); assert.equal(land(r, { ...viewOf(rec, set), now }, 0), 'end'); assert.equal(scoreOf(r).right, 20);
});

test('the judge\'s clock counts when it is the shorter one; a slow reply moves nothing', () => {
  const r = farRun(0); land(r, { ...viewOf(newRun(T0), set), now: T0 }, 0); let t = 0; while (r.phase !== 'q') step(r, t += 50, () => true, () => true); const at = r.at;
  assert.ok(!clockIs(r, 0, 9600, t + 200)); assert.equal(r.at, at, 'the way there and back is not counted'); assert.ok(clockIs(r, 0, 3000, t)); assert.ok(Math.abs(leftOf(r, t) - 3000) < 1); assert.ok(!clockIs(r, 1, 100, t), 'another step\'s word is not heard');
});

test('ONE GAME: the daily keeps no show, no questions and no judge of its own; what the page loads holds no way to the day\'s answers', () => {
  const run = readFileSync(new URL('../js/games/borderline/daily-run.js', import.meta.url), 'utf8'), src = f => readFileSync(new URL(`../js/games/borderline/${f}`, import.meta.url), 'utf8');
  assert.match(run, /from '\.\/stage\.js'/); assert.doesNotMatch(run, /requestAnimationFrame|questions\.js|dealWorld/); for (const f of ['daily-run.js', 'steps.js', 'stage.js', 'stop.js']) assert.doesNotMatch(src(f), /(from|import\() ?'[^']*api\/|dailySecret|keyedRng/, f);
  assert.doesNotMatch(run, /localStorage|sessionStorage/, 'nothing of a run is kept on the phone');
});
