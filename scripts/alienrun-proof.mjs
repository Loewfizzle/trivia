// THE ALIEN RUNNER — THE FULL PROOF (docs/alienrun.md "THE PROOF"): node scripts/alienrun-proof.mjs [--seeds 200] [--golden = write the golden run again]
//   the perfect bot: every seed × 3 trips without a hit · the late one (every move 0.3 s later): trip 1 with a shield left on 95 % · the mugger caught every time ·
//   the cow bot: every bounce lands on a clear road · the gaps, the holes, the cells, the pace of the forced moves
import { writeFileSync } from 'node:fs';
import { createRun, step, stateHash } from '../js/games/alienrun/engine.js';
import { createBot } from '../js/games/alienrun/bot.js';
import { buildTrip, speedAt, inSight, SEG, TRIP_LEN } from '../js/games/alienrun/course.js';
import { KINDS, STAGES } from '../js/games/alienrun/tuning.js';

const A = process.argv.slice(2), N = Number(A[A.indexOf('--seeds') + 1]) || 200, names = STAGES.map(s => s.id);
if (A.includes('--golden')) {
  const run = createRun('golden'), bot = createBot({ seed: 'golden', mug: true, cow: true }), hashes = [];
  while (!run.over && run.trip < 2) { bot.act(run); step(run); if (run.t % 1800 === 0) hashes.push(stateHash(run)); }
  writeFileSync(new URL('../tests/fixtures/alienrun-golden.json', import.meta.url), `${JSON.stringify({ seed: run.seed, ticks: run.t, hashes, end: stateHash(run), log: run.log })}\n`);
  console.log('the golden run:', run.t, 'ticks,', run.log.length, 'swipes,', run.hits.length, 'hits,', run.bounces, 'bounces,', run.caught, 'caught'); process.exit(0);
}
let bad = 0; const say = (ok, s) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', s); };
function play(opts, trips) {
  const o = { clean: 0, alive: 0, mugs: 0, caught: 0, bounces: 0, cells: 0, why: {} };
  for (let i = 0; i < N; i++) {
    const run = createRun(`s${i}`), bot = createBot({ seed: i, ...opts }); while (!run.over && run.trip < trips) { bot.act(run); step(run); }
    if (!run.hits.length) o.clean++; if (!run.over) o.alive++; o.mugs += run.mugs; o.caught += run.caught; o.bounces += run.bounces; o.cells += run.got;
    for (const h of run.hits) { const k = `${KINDS[h[0]].id} (${names[h[2]]})`; o.why[k] = (o.why[k] || 0) + 1; }
  }
  return o;
}
const why = o => (Object.keys(o.why).length ? ` ${JSON.stringify(o.why)}` : '');
{ const o = play({}, 3); say(o.clean === N, `the perfect bot: ${o.clean} of ${N} seeds × 3 trips without a hit${why(o)}`); }
{ const o = play({ late: 18 }, 1); say(o.alive >= N * 0.95, `the bot that is 0.3 s late: ${o.alive} of ${N} finish trip 1, ${o.clean} without a hit${why(o)}`); }
{ const o = play({ mug: true }, 3); say(o.mugs === N * 3 && o.caught === o.mugs && o.clean === N, `the mugger: touched ${o.mugs} times, caught ${o.caught}, hits on ${N - o.clean} seeds${why(o)}`); }
{ const o = play({ cow: true }, 3); say(o.clean === N && o.bounces > N, `the cows: ${o.bounces} bounces, ${o.clean} of ${N} seeds without a hit${why(o)}`); }
// the pace: seconds between two moves a player has to make (a bot that takes the open lane when there is one; Times Square = its 20 dense seconds)
for (const trip of [0, 1, 2]) {
  const mv = {}, tm = {}, S = SEG[5], dense = d => d % TRIP_LEN - S.from < S.len * 0.64;
  for (let i = 0; i < Math.min(N, 100); i++) { const run = createRun(`s${i}`, { trip }), bot = createBot({ seed: i, lazy: true }); let n = 0; while (!run.over && run.trip === trip) { bot.act(run); const s = run.stage; if (s !== 5 || dense(run.d)) { tm[s] = (tm[s] || 0) + 1; mv[s] = (mv[s] || 0) + bot.moves.length - n; } n = bot.moves.length; step(run); } }
  console.log(`     the pace, trip ${trip + 1}: ${Object.keys(mv).filter(s => mv[s]).map(s => `${names[s]} ${(tm[s] / 60 / mv[s]).toFixed(2)} s`).join(' · ')}`);
}
// the track itself
const secs = (a, b) => { let k = 0; for (let x = a; x < b; x += speedAt(x)) k++; return k / 60; };
for (const trip of [0, 1, 2, 5]) {
  const gap = {}; let cells = 0, holes = 0, unseen = 0; const n = Math.min(N, 60);
  for (let i = 0; i < n; i++) {
    const c = buildTrip(`s${i}`, trip, { first: trip ? -1 : 0, opening: !trip }); cells += c.cells.length;
    c.rows.forEach((r, j) => { const p = c.rows[j - 1]; if (p && p.s === r.s) (gap[r.s] ||= []).push(secs(p.d, r.d)); });
    const all = [...c.rows.map(r => [r.d, r.end]), ...c.cells.map(q => [q.d, q.d])].sort((a, b) => a[0] - b[0]); let end = all[0][1];
    for (const [d, e] of all) { const same = SEG.findIndex(s => d % TRIP_LEN < s.to) === SEG.findIndex(s => end % TRIP_LEN < s.to); if (same && d > end && secs(end, d) > 2) holes++; end = Math.max(end, e); }
    c.obs.forEach((o, j) => { if (!inSight(o, c.obs.slice(Math.max(0, j - 14), j), SEG.findIndex(s => o.d % TRIP_LEN < s.to))) unseen++; });
  }
  say(!holes && !unseen, `trip ${trip + 1}: ${Math.round(cells / n)} cells, ${holes} empty stretches, ${unseen} things not in sight 1.2 s before; seconds between rows (average / least): ${Object.entries(gap).map(([s, g]) => `${names[s]} ${(g.reduce((a, b) => a + b, 0) / g.length).toFixed(2)} / ${Math.min(...g).toFixed(2)}`).join(' · ')}`);
}
process.exitCode = bad ? 1 : 0;
