// THE ALIEN RUNNER — THE FULL PROOF (docs/alienrun.md "THE PROOF"): node scripts/alienrun-proof.mjs [--seeds 200] [--jobs 6] [--golden = write the golden run again]
//   the perfect bot: every seed × 3 trips without a hit · the late one (every move 0.25 s later; R1 to R5: 0.3): trip 1 with a shield left on 95 % ·
//   the cow bot: every bounce lands on a clear road · SAFE against BOLD · the gaps, the holes, the cells, the pace of the forced moves · how many pieces a trip shows
// The seeds are shared out to `--jobs` workers; each one's numbers are added up, so the result is the same with any number of them.
import { writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { createRun, step, stateHash, scoreOf } from '../js/games/alienrun/engine.js';
import { createBot } from '../js/games/alienrun/bot.js';
import { buildTrip, speedAt, inSight, SEG, TRIP_LEN, PIECES } from '../js/games/alienrun/course.js';
import { KINDS, STAGES } from '../js/games/alienrun/tuning.js';

const names = STAGES.map(s => s.id), stageOf = d => SEG.findIndex(s => d % TRIP_LEN < s.to);
const secs = (a, b) => { let k = 0; for (let x = a; x < b; x += speedAt(x)) k++; return k / 60; };
const add = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
const BOTS = { perfect: [{}, 3], late: [{ late: 15 }, 1], cow: [{ cow: true }, 3], safe: [{ safe: true }, 1], bold: [{ bold: true }, 1] };

/** everything about the seeds first, first + of, … below n */
function part({ first, of, n }) {
  const out = { bots: {}, pace: {}, track: {}, big: {}, build: {}, show: {}, blind: 0 };
  for (const [id, [opts, trips]] of Object.entries(BOTS)) {
    const o = out.bots[id] = { clean: 0, alive: 0, bounces: 0, score: 0, big: 0, missed: 0, cells: 0, why: {} };
    for (let i = first; i < n; i += of) {
      const run = createRun(`s${i}`), bot = createBot({ seed: i, ...opts }); let s = 0, big = 0, missed = 0, cells = 0;
      while (!run.over && run.trip < trips) { s = scoreOf(run); big = run.big; missed = run.missed; cells = run.got; bot.act(run); step(run); }
      if (!run.hits.length) o.clean++; if (!run.over) o.alive++; o.bounces += run.bounces; o.score += s; o.big += big; o.missed += missed; o.cells += cells;
      for (const h of run.hits) add(o.why, `${KINDS[h[0]].id} (${names[h[2]]})`);
    }
  }
  // the pace: seconds between two moves a player has to make (a bot that takes the open lane when there is one; Times Square = its 20 dense seconds)
  const S5 = SEG[5], dense = d => d % TRIP_LEN - S5.from < S5.len * 0.64;
  for (const trip of [0, 1, 2, 3, 4, 5]) { const p = out.pace[trip] = { mv: {}, tm: {} }; for (let i = first; i < n; i += of) { const run = createRun(`s${i}`, { trip }), bot = createBot({ seed: i, lazy: true }); let k = 0; while (!run.over && run.trip === trip) { bot.act(run); const s = run.stage; if (s !== 5 || dense(run.d)) { add(p.tm, s); add(p.mv, s, bot.moves.length - k); } k = bot.moves.length; step(run); } } }
  // the track itself
  for (const trip of [0, 1, 2, 5]) {
    const t = out.track[trip] = { n: 0, cells: 0, big: 0, blind: 0, holes: 0, unseen: 0, sum: {}, cnt: {}, least: {} };
    for (let i = first; i < Math.min(n, 60); i += of) {
      const c = buildTrip(`s${i}`, trip, { first: trip ? -1 : 0, opening: !trip }); t.n++; t.cells += c.cells.filter(q => !q.big).length; t.big += c.cells.filter(q => q.big).length; t.blind += c.blind;
      c.rows.forEach((r, j) => { const p = c.rows[j - 1]; if (p && p.s === r.s) { const g = secs(p.d, r.d); add(t.sum, r.s, g); add(t.cnt, r.s); t.least[r.s] = Math.min(t.least[r.s] ?? 99, g); } });
      const all = [...c.rows.map(r => [r.d, r.end]), ...c.cells.map(q => [q.d, q.d])].sort((a, b) => a[0] - b[0]); let end = all[0][1];
      for (const [d, e] of all) { if (stageOf(d) === stageOf(end) && d > end && secs(end, d) > 2) t.holes++; end = Math.max(end, e); }
      const bigs = c.cells.filter(q => q.big), near = d => bigs.filter(q => q.d < d).slice(-3);
      c.obs.forEach((o, j) => { if (!inSight(o, [...c.obs.slice(Math.max(0, j - 14), j), ...near(o.d)], stageOf(o.d))) t.unseen++; });
      for (const q of bigs) if (!inSight(q, [...c.obs.filter(o => o.d <= q.d).slice(-14), ...near(q.d)], stageOf(q.d))) t.unseen++;
    }
  }
  // the big cells of a first trip, stage by stage + which pieces each seed shows
  for (let i = first; i < n; i += of) { const c = buildTrip(`s${i}`, 0, { first: 0, opening: true }); for (const q of c.cells) if (q.big) add(out.big, stageOf(q.d)); c.rows.forEach((r, j) => { const p = c.rows[j - 1]; if (!p || p.s !== r.s) return; const q = Math.min(3, Math.floor((r.d - SEG[r.s].from) / SEG[r.s].len / (r.s === 5 ? 0.645 : 1) * 4)); add(out.build, `${r.s}/${q}`, secs(p.d, r.d)); add(out.build, `${r.s}/${q}/n`); }); out.blind += c.blind; out.show[i] = [...new Set(c.rows.map(r => r.piece).filter(p => /^\d+$/.test(p)))]; }
  return out;
}
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
function merge(a, b, key = '') { for (const k of Object.keys(b)) a[k] = isObj(b[k]) ? merge(a[k] || {}, b[k], k) : a[k] === undefined || Array.isArray(b[k]) ? b[k] : key === 'least' ? Math.min(a[k], b[k]) : a[k] + b[k]; return a; }

if (!isMainThread) parentPort.postMessage(part(workerData));
else if (process.argv.includes('--golden')) {
  const run = createRun('golden'), bot = createBot({ seed: 'golden', cow: true, bold: true }), hashes = [];
  while (!run.over && run.trip < 2) { bot.act(run); step(run); if (run.t % 1800 === 0) hashes.push(stateHash(run)); }
  writeFileSync(new URL('../tests/fixtures/alienrun-golden.json', import.meta.url), `${JSON.stringify({ seed: run.seed, ticks: run.t, hashes, end: stateHash(run), log: run.log })}\n`);
  console.log('the golden run:', run.t, 'ticks,', run.log.length, 'swipes,', run.hits.length, 'hits,', run.bounces, 'bounces,', run.big, 'big cells');
} else {
  const A = process.argv.slice(2), num = (k, d) => { const i = A.indexOf(k); return (i >= 0 && Number(A[i + 1])) || d; }, N = num('--seeds', 200), jobs = Math.min(N, num('--jobs', 6)), R = {};
  for (const r of await Promise.all(Array.from({ length: jobs }, (_, first) => new Promise((res, rej) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { first, of: jobs, n: N } }); w.once('message', res); w.once('error', rej); })))) merge(R, r);
  let bad = 0; const say = (ok, s) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', s); }, B = R.bots, why = o => (Object.keys(o.why).length ? ` ${JSON.stringify(o.why)}` : ''), per = (o, f) => Object.keys(o).map(s => `${names[s]} ${f(s)}`).join(' · ');
  say(B.perfect.clean === N, `the perfect bot: ${B.perfect.clean} of ${N} seeds × 3 trips without a hit${why(B.perfect)}`);
  say(B.late.alive >= N * 0.95, `the bot that is 0.25 s late: ${B.late.alive} of ${N} finish trip 1, ${B.late.clean} without a hit${why(B.late)}`);
  say(B.cow.clean === N && B.cow.bounces > N, `the cows: ${B.cow.bounces} bounces, ${B.cow.clean} of ${N} seeds without a hit${why(B.cow)}`);
  const less = 100 * (1 - B.safe.score / B.bold.score);
  say(B.safe.clean === N && B.bold.clean === N, `SAFE + BOLD, one full trip: ${B.safe.clean} + ${B.bold.clean} of ${N} without a hit${why(B.safe)}${why(B.bold)}`);
  say(less >= 20 && less <= 25, `SAFE scores ${Math.round(B.safe.score / N)}, BOLD ${Math.round(B.bold.score / N)}: ${less.toFixed(1)} % less (cells ${Math.round(B.safe.cells / N)} against ${Math.round(B.bold.cells / N)})`);
  say(B.bold.missed === 0, `BOLD took ${(B.bold.big / N).toFixed(1)} big cells a trip and left ${(B.bold.missed / N).toFixed(1)}; SAFE took ${(B.safe.big / N).toFixed(1)}`);
  console.log(`     big cells on trip 1: ${(Object.values(R.big).reduce((a, b) => a + b, 0) / N).toFixed(1)} (${per(R.big, s => (R.big[s] / N).toFixed(1))}); left out, not in sight: ${(R.blind / N).toFixed(2)}`);
  const P = R.pace, sec1 = (t, s) => P[t].tm[s] / 60 / P[t].mv[s]; for (const trip of [0, 1, 2, 3, 4, 5]) console.log(`     the pace, trip ${trip + 1}: ${per(Object.fromEntries(Object.keys(P[trip].mv).filter(s => P[trip].mv[s]).map(s => [s, 1])), s => `${sec1(trip, s).toFixed(2)} s`)}`);
  const quarters = s => [0, 1, 2, 3].map(q => R.build[`${s}/${q}`] / R.build[`${s}/${q}/n`]); for (const s of [3, 4, 5]) { const q = quarters(s); say(q.every((x, i) => !i || x < q[i - 1]) && q[0] - q[3] > 0.07, `${names[s]} builds on trip 1, seconds between rows by quarter: ${q.map(x => x.toFixed(2)).join(', ')}`); }
  { const loose = []; for (const s of [0, 1, 3, 4, 5]) for (let t = 1; t < 6; t++) if (sec1(t, s) > sec1(t - 1, s) + 0.02) loose.push(`${names[s]} trip ${t + 1}: ${sec1(t, s).toFixed(3)} after ${sec1(t - 1, s).toFixed(3)}`); say(!loose.length, `no stage of a later trip is looser than one trip before (0.02 s is the noise of ${N} seeds)${loose.length ? `: ${loose.join(' · ')}` : ''}`); }
  for (const [trip, t] of Object.entries(R.track)) say(!t.holes && !t.unseen, `trip ${Number(trip) + 1}: ${Math.round(t.cells / t.n)} cells + ${(t.big / t.n).toFixed(1)} big, ${t.holes} empty stretches, ${t.unseen} things not in sight 1.2 s before; seconds between rows (average / least): ${per(t.sum, s => `${(t.sum[s] / t.cnt[s]).toFixed(2)} / ${t.least[s].toFixed(2)}`)}`);
  // one first trip, then another run (the next seed): how much of it he has not seen
  const all = Object.values(PIECES).reduce((a, p) => a + p.length, 0), sets = Array.from({ length: N }, (_, i) => R.show[i]); let fresh = 0; const seen = new Set(sets.flat()); for (let i = 1; i < N; i++) fresh += sets[i].filter(p => !sets[i - 1].includes(p)).length / sets[i].length;
  console.log(`     the pieces: ${all} in all, one first trip shows ${(sets.reduce((a, s) => a + s.length, 0) / N).toFixed(1)} different ones; ${(100 * fresh / (N - 1)).toFixed(0)} % of the next run's are new; never seen over ${N} seeds: ${Object.entries(PIECES).flatMap(([s, l]) => l.map((p, i) => `${s}${p.part}${i}`)).filter(p => !seen.has(p)).join(' ') || 'none'}`);
  process.exitCode = bad ? 1 : 0;
}
