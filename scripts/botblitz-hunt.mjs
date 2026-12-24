// BOT BLITZ — THE HUNT REPORT (P3B; docs/botblitz.md "THE AUTOPILOT"): what the game is TUNED with. Whole runs of the real rules, on random courses, by the human-like player (bot.js#createHuman), one that dodges
// everything and one that never dodges: how long they live, what ends them, how often something dangerous is near, how many pairs are obvious. Pure Node, nothing drawn; shared out over worker threads.
//   node scripts/botblitz-hunt.mjs [--runs 500] [--dir <another copy's js/games/botblitz>] [--only human] [--threads 8]
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { cpus } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const WHO = [['human', {}], ['dodges all', { blind: 0, late: 0 }], ['never dodges', { blind: 10 }]];
export const MIN = [0, 3600, 5400, 7200, 10800, 14400], CLOCK = ['0:00', '1:00', '1:30', '2:00', '3:00', '4:00'];
const slot = t => { let j = 0; while (j < 5 && t >= MIN[j + 1]) j++; return j; };

function play(E, K, B, C, w, r) {
  const run = E.createRun({ seed: `hunt-${r}` }), h = B.createHuman({ who: '', ...WHO[w][1] }), o = { t: 0, by: 0, tail: 0, near: 0, live: 0, gap: 0, pairs: MIN.map(() => [0, 0, 0, 0, 0]), rel: MIN.map(() => []), loss: {}, mega: 0, pods: 0, rain: [], first: 0, score: 0, top: 0, peak: 0, cracks: 0, mends: 0, crackBy: {}, late: 0 };
  const back = new Int32Array(180), ev = []; let calm = 0, seen = -1, rained = 0, from = 0;
  while (!E.isOver(run) && run.t < 60 * 900) {
    back[run.t % 180] = run.count; E.steer(run, h(run)); ev.length = 0; E.step(run, ev);
    const s = E.speedAt(run.y), R = E.nextRow(run), lit = R && E.isLit(run, R); let danger = false, pull = !!run.dk || lit;
    for (const T of run.things) {
      const f = T.y - run.y; if (T.st >= 9 || f < -1500) continue;
      if (T.k === K.POD || T.k === K.STRAY) { if (f < 14400) pull = true; continue; }
      const v = T.k === K.ROCK || T.k === K.STEEL ? K.ROCK_V : T.k === K.ROGUES ? K.RO.v : 0;
      if (T.k === K.SNATCHER || T.k === K.TRIPOD ? T.st > 0 : f < (s + v) * 120) danger = true;
    }
    if (!run.dk) { o.live++; if (danger) o.near++; } if (danger || pull) calm = 0; else o.gap = Math.max(o.gap, ++calm);
    if (lit && R.i !== seen) {
      seen = R.i; const P = C.planAt(run.seed, R.i); o.rel[slot(run.t)].push(run.count / P.e);
      if (R.l.op !== K.GUN && R.r.op !== K.GUN) { const a = B.worth(run, R, R.l), b = B.worth(run, R, R.r), q = o.pairs[slot(run.t)], ops = [R.l.op, R.r.op].sort(); q[0]++; if (Math.min(a, b) < 1 || Math.max(a, b) > 2 * Math.min(a, b)) q[1]++; if (Math.min(a, b) < 1) q[2]++; if (ops[0] === K.SUB && ops[1] === K.DIV) { q[3]++; if ((R.l.op === K.SUB ? a : b) > (R.l.op === K.SUB ? b : a)) q[4]++; } }
    }
    for (const e of ev) {
      if (e.k === 'special' && e.s === K.MEGA) { o.mega++; if (!o.first) o.first = run.t; rained = 0; from = C.planAt(run.seed, E.nextRow(run) ? E.nextRow(run).i : run.next - 1).e; }
      else if ((e.k === 'crush' || e.k === 'down') && e.rain) rained += e.rain; else if (e.k === 'unmega') o.rain.push(100 * rained / Math.max(1, from));
      else if (e.k === 'crack') o.crackBy[e.by] = (o.crackBy[e.by] || 0) + 1; else if (e.k === 'out') o.by = e.by; else if (['trade', 'crash', 'lift', 'stomp', 'slice'].includes(e.k)) o.loss[e.kind] = (o.loss[e.kind] || 0) + (e.from - e.to) / Math.max(1, e.from);
    }
    if (run.t % 60 === 0) for (const T of run.things) if (T.k === K.POD && T.v === K.MEGA && !T.met) { T.met = 1; o.pods++; }
  }
  o.t = run.t; o.tail = run.t > 180 ? back[run.t % 180] : 0; o.score = E.scoreOf(run); o.top = run.peak >= K.COUNT_MAX ? 1 : 0; o.peak = run.peak; o.cracks = run.cracks; o.mends = run.mends; return o;
}

if (!isMainThread) {
  const { dir, jobs } = workerData, [E, K, B, C] = await Promise.all(['engine', 'tuning', 'bot', 'course'].map(f => import(pathToFileURL(`${dir}/${f}.js`).href)));
  parentPort.postMessage(jobs.map(([w, r]) => [w, play(E, K, B, C, w, r)]));
} else {
  const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; };
  const RUNS = Number(opt('runs', 500)), N = Number(opt('threads', Math.max(1, cpus().length >> 1))), only = opt('only', null), dir = resolve(opt('dir', 'js/games/botblitz')), jobs = Array.from({ length: N }, () => []); let k = 0;
  WHO.forEach(([n], w) => { if (!only || n === only) for (let r = 0; r < RUNS; r++) jobs[k++ % N].push([w, r]); });
  const got = WHO.map(() => []); await Promise.all(jobs.filter(j => j.length).map(j => new Promise((ok, no) => { const W = new Worker(fileURLToPath(import.meta.url), { workerData: { dir, jobs: j } }); W.on('message', L => { for (const [w, o] of L) got[w].push(o); ok(); }); W.on('error', no); })));
  const q = (L, p) => (L.length ? [...L].sort((a, b) => a - b)[Math.min(L.length - 1, Math.floor(L.length * p))] : 0), sum = L => L.reduce((a, b) => a + b, 0), pc = (a, b) => `${(100 * a / Math.max(1, b)).toFixed(0)} %`;
  const clock = t => `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`, by = { 0: 'alive', 2: '−', 4: '÷', 11: 'jelly', 12: 'saucer', 13: 'walker', 14: 'magenta', 15: 'rock', 18: 'laser', 19: 'steel' }, kind = i => by[Number(i) + 10] || i;
  WHO.forEach(([name], w) => {
    const L = got[w]; if (!L.length) return; const T = L.map(o => o.t), end = {}, loss = {}; for (const o of L) { end[o.by] = (end[o.by] || 0) + 1; for (const i of Object.keys(o.loss)) loss[i] = (loss[i] || 0) + o.loss[i]; } const all = sum(Object.values(loss));
    console.log(`${name.padEnd(13)} median ${clock(q(T, 0.5))} · middle half ${clock(q(T, 0.25))} – ${clock(q(T, 0.75))} · top 5 % ${clock(q(T, 0.95))} · dead before 1:00 ${pc(T.filter(t => t < 3600).length, L.length)} · wiped out (60 + bots 3 s before) ${pc(L.filter(o => o.tail >= 60).length, L.length)} · 9,999 ${(100 * sum(L.map(o => o.top)) / L.length).toFixed(1)} % · score ${q(L.map(o => o.score), 0.5)}`);
    console.log(`${''.padEnd(13)} ended by ${Object.entries(end).sort((a, b) => b[1] - a[1]).map(([i, v]) => `${by[i] || i} ${pc(v, L.length)}`).join(' · ')}`);
    const cb = {}; for (const o of L) for (const i of Object.keys(o.crackBy)) cb[i] = (cb[i] || 0) + o.crackBy[i]; const cracks = sum(L.map(o => o.cracks)), mends = sum(L.map(o => o.mends));
    console.log(`${''.padEnd(13)} cracked ${(cracks / L.length).toFixed(1)} times a run (never: ${pc(L.filter(o => !o.cracks).length, L.length)}) · repaired in time ${pc(mends, cracks)} · by ${Object.entries(cb).sort((a, b) => b[1] - a[1]).map(([i, v]) => `${by[i] || i} ${pc(v, cracks)}`).join(' · ')}`);
    console.log(`${''.padEnd(13)} danger near ${pc(sum(L.map(o => o.near)), sum(L.map(o => o.live)))} of the time · longest calm ${(q(L.map(o => o.gap), 0.95) / 60).toFixed(1)} s (nineteen in twenty; worst ${(Math.max(...L.map(o => o.gap)) / 60).toFixed(1)}) · army lost to: ${Object.entries(loss).sort((a, b) => b[1] - a[1]).map(([i, v]) => `${kind(i)} ${pc(v, all)}`).join(' ')}`);
    console.log(`${''.padEnd(13)} MEGA BOT ${pc(sum(L.map(o => o.mega)), sum(L.map(o => o.pods)))} of ${sum(L.map(o => o.pods))} pods · first at ${clock(q(L.filter(o => o.first).map(o => o.first), 0.5))} · rained ${q(L.flatMap(o => o.rain), 0.5).toFixed(0)} % (top ${q(L.flatMap(o => o.rain), 0.95).toFixed(0)}) of the expected army`);
    const row = (t, f) => console.log(`${''.padEnd(13)} ${t.padEnd(38)}${MIN.map((m, j) => `${CLOCK[j]} ${f(j)}`.padEnd(13)).join('')}`), P = (j, i) => sum(L.map(o => o.pairs[j][i]));
    row('obvious pairs', j => pc(P(j, 1), P(j, 0))); row('… because one side kills', j => pc(P(j, 2), P(j, 0))); row('÷ against −: the − is right', j => pc(P(j, 4), P(j, 3))); row('his army / the expected one (median)', j => q(L.flatMap(o => o.rel[j]), 0.5).toFixed(2)); row('still alive then', j => pc(T.filter(t => t >= MIN[j]).length, L.length));
    const late = [1, 2, 3, 4].map(i => sum([2, 3, 4, 5].map(j => P(j, i)))), n = sum([2, 3, 4, 5].map(j => P(j, 0))); console.log(`${''.padEnd(13)} after 1:30: ${pc(late[0], n)} obvious · ÷ against − : the − is right ${pc(late[3], late[2])}`);
  });
}
