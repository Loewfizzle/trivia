// BOT BLITZ — THE AUTOPILOT REPORT (docs/botblitz.md "THE AUTOPILOT"): whole runs of the real rules, played by the careful bot at a set share of right picks, on random courses.
// Pure Node, nothing drawn, nothing written: how long they live, how many red gates turn blue in 2 minutes, what happens to the rocks, what the laser gates cost, what ended them.
// The runs are shared out over worker threads (half the machine's); the same seeds give the same report whatever their number.
//   node scripts/botblitz-report.mjs [--runs 200] [--dir <another copy's js/games/botblitz>] [--only "75"] [--threads 8] [--cap 300 (stop a run after so many seconds)] [--spread 60 (HOW EQUAL ARE THE COURSES: so many courses, 24 different 75 % players on each)] [--sum (one line each)]
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { cpus } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const WHO = [['right 95 %', 0.95], ['right 75 %', 0.75], ['right 55 %', 0.55], ['always + / −', 'live'], ['always × / ÷', 'lock']];

/** one whole run → its numbers */
function play(E, K, B, rule, seed, who = '') {
  const run = E.createRun({ seed }), ev = [], seen = new Set(), o = { t: 0, top: 0, flips: 0, f2: 0, by: 0, met: 0, broke: 0, hit: 0, rockCost: [], laser: [], clean: 0, mega: 0, megaFlips: 0 };
  while (!E.isOver(run) && run.t < workerData.cap) {
    E.steer(run, B.autopilot(run, { rule, who })); ev.length = 0; E.step(run, ev);
    for (const e of ev) {
      if (e.k === 'flip' && e.n > 0) { o.flips++; if (run.t <= 7200) o.f2++; if (run.sp === 4) o.megaFlips++; }
      else if (e.k === 'down' && e.kind === K.ROCK && !e.gold) o.broke++;
      else if (e.k === 'crash') { o.hit++; o.rockCost.push(100 * e.n / Math.max(1, e.from)); }
      else if (e.k === 'slice' || e.k === 'clean') { if (e.k === 'clean') o.clean++; o.laser.push([run.t, 100 * (e.n || 0) / Math.max(1, e.from)]); }
      else if (e.k === 'special' && e.s === 4) o.mega++;
      else if (e.k === 'out') o.by = e.by;
    }
    for (const q of run.things) if (q.k === K.ROCK && !q.v && !seen.has(q.id)) { seen.add(q.id); o.met++; }
  }
  o.t = run.t; o.score = E.scoreOf ? E.scoreOf(run) : 0; o.stops = run.stops || 0; o.top = run.peak >= K.COUNT_MAX ? 1 : 0; return o;
}

if (!isMainThread) {
  const { dir, jobs } = workerData, [E, K, B] = await Promise.all(['engine', 'tuning', 'bot'].map(f => import(pathToFileURL(`${dir}/${f}.js`).href)));
  parentPort.postMessage(jobs.map(([w, r]) => [w, r, workerData.spread ? play(E, K, B, 0.75, `spread-${w}`, `${r}:`) : play(E, K, B, WHO[w][1], `report-${r}`)]));
} else {
  const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; };
  const SPREAD = Number(opt('spread', 0)), RUNS = SPREAD ? 24 : Number(opt('runs', 200)), short = A.includes('--sum'), dir = resolve(opt('dir', 'js/games/botblitz')), only = opt('only', null), N = Number(opt('threads', Math.max(1, cpus().length >> 1)));
  const jobs = Array.from({ length: N }, () => []); let k = 0;
  if (SPREAD) for (let w = 0; w < SPREAD; w++) for (let r = 0; r < RUNS; r++) jobs[k++ % N].push([w, r]);
  else WHO.forEach(([name], w) => { if (!only || name.includes(only)) for (let r = 0; r < RUNS; r++) jobs[k++ % N].push([w, r]); });
  const got = Array.from({ length: SPREAD || WHO.length }, () => []);
  await Promise.all(jobs.filter(j => j.length).map(j => new Promise((ok, no) => { const W = new Worker(fileURLToPath(import.meta.url), { workerData: { dir, jobs: j, spread: SPREAD, cap: Number(opt('cap', 1e6)) * 60 } }); W.on('message', L => { for (const [w, r, o] of L) got[w][r] = o; ok(); }); W.on('error', no); })));
  const q = (L, p) => (L.length ? [...L].sort((a, b) => a - b)[Math.min(L.length - 1, Math.floor(L.length * p))] : 0), sum = L => L.reduce((a, b) => a + b, 0), per = (a, b) => (100 * a / Math.max(1, b)).toFixed(0);
  const clock = t => `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`, by = { 2: '−', 4: '÷', 11: 'green', 12: 'saucer', 13: 'walker', 14: 'magenta', 15: 'rock', 18: 'laser' };
  if (SPREAD) {
    // (a course's own difficulty = how long 24 players of the same skill live on it at the middle; what luck alone would give: the same 24 × SPREAD lives dealt out again at random)
    const med = got.map(L => q(L.map(o => o.t), 0.5)), all = got.flat().map(o => o.t); let s = 7; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, luck = got.map(() => q(Array.from({ length: RUNS }, () => all[Math.floor(rnd() * all.length)]), 0.5));
    const say = (n, L) => console.log(`${n}: the middle half ${clock(q(L, 0.25))} – ${clock(q(L, 0.75))} · nine in ten ${clock(q(L, 0.05))} – ${clock(q(L, 0.95))} · all ${clock(q(L, 0))} – ${clock(q(L, 1))}`);
    console.log(`${SPREAD} courses, ${RUNS} players of 75 % on each; a course's median life`); say('the courses', med); say('luck alone ', luck); process.exit(0);
  }
  WHO.forEach(([name], w) => {
    const L = got[w]; if (!L.length) return; const T = L.map(o => o.t), S = f => sum(L.map(f)), two = S(o => Math.min(o.t, 7200)) / 7200, end = {}; for (const o of L) end[o.by] = (end[o.by] || 0) + 1;
    if (short) { console.log(`${name.padEnd(13)} median ${clock(q(T, 0.5))} · middle half ${clock(q(T, 0.25))} – ${clock(q(T, 0.75))} · top 5 % ${clock(q(T, 0.95))} · past 7:00 ${(100 * S(o => (o.t > 25200 ? 1 : 0)) / L.length).toFixed(1)} % · 9,999 ${(100 * S(o => o.top) / L.length).toFixed(1)} % · flips / 2 min ${(7200 * S(o => o.flips) / sum(T)).toFixed(2)} · score ${q(L.map(o => o.score), 0.5)} (top 5 % ${q(L.map(o => o.score), 0.95)}) · by ${Object.entries(end).sort((a, b) => b[1] - a[1]).map(([i, v]) => `${by[i] || i} ${v}`).join(' ')}`); return; }
    const las = L.flatMap(o => o.laser), early = las.filter(l => l[0] < 5400).map(l => l[1]), late = las.filter(l => l[0] >= 9000).map(l => l[1]);
    console.log(`${name.padEnd(13)} median ${clock(q(T, 0.5))} · top 5 % ${clock(q(T, 0.95))} · 9,999 ${(100 * S(o => o.top) / L.length).toFixed(1)} % · red → blue in 2 min ${(7200 * S(o => o.flips) / sum(T)).toFixed(2)} (${(7200 * S(o => o.flips - o.megaFlips) / sum(T)).toFixed(2)} of them by the army's own guns; in the first two ${(S(o => o.f2) / two).toFixed(2)}, most in one ${Math.max(...L.map(o => o.f2))})`);
    console.log(`${''.padEnd(13)} rocks ${S(o => o.met)}: shot ${per(S(o => o.broke), S(o => o.met))} %, ran into ${per(S(o => o.hit), S(o => o.met))} % (median cost ${q(L.flatMap(o => o.rockCost), 0.5).toFixed(1)} % of the army)${las.length ? ` · laser gates ${las.length}: ${per(S(o => o.clean), las.length)} % clean, median cost ${q(early, 0.5).toFixed(1)} % before 1:30, ${q(late, 0.5).toFixed(1)} % after 2:30, worst ${Math.max(...las.map(l => l[1])).toFixed(0)} %` : ''}${S(o => o.mega) ? ` · MEGA BOT ${(S(o => o.mega) / L.length).toFixed(2)} a run, ${S(o => o.megaFlips)} reds turned in him` : ''}`);
    console.log(`${''.padEnd(13)} ended by ${Object.entries(end).sort((a, b) => b[1] - a[1]).map(([i, v]) => `${by[i] || i} ${v}`).join(' · ')}`);
  });
}
