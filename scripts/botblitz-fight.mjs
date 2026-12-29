// BOT BLITZ — HOW MUCH THERE IS TO FIGHT (P4I — docs/botblitz.md "THE STREAM"): whole runs of both test players; between 0:30 and THE BOSS, with the ships, the avalanches and THE UFO's hunt left out: how much of the time
// something to shoot stands within reach besides the gates, the longest stretch without, and what a RAMPAGE finds (at least 3 of its 5 seconds with something in reach). Pure Node, shared out over worker threads.
//   node scripts/botblitz-fight.mjs [--runs 100] [--dir <another copy's js/games/botblitz>] [--threads 8] [--way crowd]
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { cpus } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const WHO = [['BEN', { noise: 0.5, late: 5, blind: 0, rate: 150 }], ['human', {}]], FROM = 1800;

/** is there an enemy, a numbered rock, the stream, THE FLOOD or the ambush in reach (what a shot can hit; never a gate, a pod, gray steel)? */
export function something(E, K, run) {
  for (const T of run.things) if ((K.isEnemy(T.k) || T.k === K.ROCK) && E.isTarget(T) && T.y - run.y > -300 && T.y - run.y <= K.RANGE) return true;
  if (run.fl && run.fl.ph === 1 && run.fl.y - run.y <= K.RANGE) return true; if (E.streamAim && E.streamAim(run)) return true; return !!(E.wallAt && E.wallAt(run));
}
function play(E, K, B, w, r, way) {
  const run = E.createRun({ seed: `hunt-${r}` }), h = B.createHuman({ who: '', ...WHO[w][1] }), thumb = B.createPress(way), ev = [], o = { on: 0, all: 0, gap: 0, gaps: 0, press: [], pre: 0 }; let gap = 0, p = null;
  while (!E.isOver(run) && run.t < 60 * 900 && !run.boss) {
    E.steer(run, h(run)); ev.length = 0; if (thumb(run) && E.press(run, ev)) { p = { on: 0, n: 0 }; o.press.push(p); } E.step(run, ev);
    const some = something(E, K, run); if (run.rt > 0 && p) { p.n++; if (some) p.on++; } if (run.t < FROM) { if (some) o.pre++; continue; }
    const hunt = run.things.some(T => T.k === K.UFO && T.st > 0 && T.st < 9), av = run.ac && run.y < run.ae; if (run.dk || hunt || av) { gap = 0; continue; }
    o.all++; if (some) { o.on++; gap = 0; } else { if (++gap === 301) o.gaps++; o.gap = Math.max(o.gap, gap); }
  }
  o.t = run.t; return o;
}
if (!isMainThread) {
  const { dir, jobs, way } = workerData, [E, K, B] = await Promise.all(['engine', 'tuning', 'bot'].map(f => import(pathToFileURL(`${dir}/${f}.js`).href)));
  parentPort.postMessage(jobs.map(([w, r]) => [w, play(E, K, B, w, r, way)]));
} else if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; }, RUNS = Number(opt('runs', 100)), N = Number(opt('threads', Math.max(1, cpus().length >> 1))), dir = resolve(opt('dir', 'js/games/botblitz')), way = opt('way', 'crowd'), jobs = Array.from({ length: N }, () => []); let k = 0;
  WHO.forEach((_, w) => { for (let r = 0; r < RUNS; r++) jobs[k++ % N].push([w, r]); }); const got = WHO.map(() => []);
  await Promise.all(jobs.filter(j => j.length).map(j => new Promise((ok, no) => { const W = new Worker(fileURLToPath(import.meta.url), { workerData: { dir, jobs: j, way } }); W.on('message', L => { for (const [w, o] of L) got[w].push(o); ok(); }); W.on('error', no); })));
  const sum = L => L.reduce((a, b) => a + b, 0), q = (L, p) => [...L].sort((a, b) => a - b)[Math.min(L.length - 1, Math.floor(L.length * p))] || 0;
  WHO.forEach(([n], w) => { const L = got[w], P = L.flatMap(o => o.press).filter(p => p.n >= 60); console.log(`${n.padEnd(6)} something to shoot besides the gates ${(100 * sum(L.map(o => o.on)) / Math.max(1, sum(L.map(o => o.all)))).toFixed(0)} % of the time · longest stretch without: median ${(q(L.map(o => o.gap), 0.5) / 60).toFixed(1)} s, nineteen in twenty ${(q(L.map(o => o.gap), 0.95) / 60).toFixed(1)}, the worst ${(q(L.map(o => o.gap), 1) / 60).toFixed(1)}; over 5 s: ${sum(L.map(o => o.gaps))} times in ${L.length} runs · RAMPAGE (${way}): ${P.length} pressed, ${(100 * P.filter(p => p.on >= 180).length / Math.max(1, P.length)).toFixed(0)} % with something in reach for 3 of its 5 s`); });
}
