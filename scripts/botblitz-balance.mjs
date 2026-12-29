// BOT BLITZ — THE TARGETS IN ONE TABLE (P4I-2; docs/botblitz.md "THE AUTOPILOT"): whole runs of the real rules by the BEN bot + the human-like one, in each way of pressing: how long they live, THE BOSS, the ambush, and WHAT ENDS THEM: a pink squad's size against the army it met.
// "Unfair" = a pink squad ended the run before THE BOSS although he could not have beaten it: as it came into reach it was more than everything his guns could shoot (faced from there on) + every bot he had. Pure Node, nothing written.
//   node scripts/botblitz-balance.mjs [--runs 500] [--dir <another copy's js/games/botblitz>] [--threads 12] [--only "BEN once"] [--sums 0 (400 = the sums against always × and ÷, too)]
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { cpus } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const WAYS = ['never', 'once', 'crowd', 'flood', 'boss'], WHO = ['BEN', 'human'].flatMap(n => WAYS.map(w => [n, w]));
function play(E, K, B, n, way, r) {
  const run = E.createRun({ seed: `hunt-${r}` }), h = B.createHuman({ who: '', ...(n === 'BEN' ? B.BEN : {}) }), thumb = B.createPress(way), ev = [], M = new Map(), o = { am: 0, full: 0, hand: null, boss: 0, win: 0, prB: 0, sq: [], end: null, blue: null, picks: 0, right: 0 };
  while (!E.isOver(run) && run.t < 54000) {
    E.steer(run, h(run)); ev.length = 0; if (thumb(run) && E.press(run, ev) && run.boss) o.prB = 1; const full = E.isFull(run); E.step(run, ev); if (!o.full && (E.isFull(run) || run.rg >= K.RG.need)) o.full = run.t;
    for (const T of run.things) if (T.k === K.ROGUES && !M.has(T.id) && T.hp > 0 && T.y - run.y <= K.RANGE && T.y > run.y) { const v = E.speedAt(run.y) + K.RO.v, can = E.rateNow(run) * Math.max(0, (T.y - run.y - E.halfLength(run.count)) / v) / 3600 * E.hitOn(run, T); M.set(T.id, { n: run.count, hp: T.hp, t: run.t, bad: T.hp - can >= run.count, ms: run.ms === 2 }); }
    for (const e of ev) if (e.k === 'ambush') { o.am = run.t; o.sh = run.sh; } else if (e.k === 'boss') { o.boss = run.t; o.army = run.count; o.hand = full; } else if (e.k === 'bossdown') o.win = 1; else if (e.k === 'gate' && e.i >= 4) { o.picks++; if (!e.miss) o.right++; } else if (e.k === 'out') { const q = M.get(e.id); o.end = { by: e.by, bad: q ? q.bad : false, x: q ? q.hp / q.n : 0 }; }
  }
  for (const q of M.values()) if (!q.ms) o.sq.push([q.t, q.hp / Math.max(1, q.n), q.bad ? 1 : 0]);
  o.t = run.t; o.score = E.scoreOf(run); return o;
}
if (!isMainThread) {
  const { dir, jobs } = workerData, [E, K, B] = await Promise.all(['engine', 'tuning', 'bot'].map(f => import(pathToFileURL(`${dir}/${f}.js`).href)));
  parentPort.postMessage(jobs.map(([w, r]) => { if (w < 100) return [w, play(E, K, B, ...WHO[w], r)]; const run = E.createRun({ seed: `report-${r}` }); while (!E.isOver(run) && run.t < 54000) { E.steer(run, B.autopilot(run, { rule: w === 100 ? 0.95 : 'lock' })); E.step(run); } return [w, run.t]; }));
} else {
  const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; }, RUNS = Number(opt('runs', 500)), N = Number(opt('threads', Math.max(1, cpus().length - 4))), dir = resolve(opt('dir', 'js/games/botblitz')), only = opt('only', ''), SUMS = Number(opt('sums', 0)), jobs = Array.from({ length: N }, () => []), got = {}; let k = 0;
  WHO.forEach((w, i) => { if (w.join(' ').startsWith(only)) for (let r = 0; r < RUNS; r++) jobs[k++ % N].push([i, r]); }); for (let r = 0; r < SUMS; r++) for (const w of [100, 101]) jobs[k++ % N].push([w, r]);
  await Promise.all(jobs.filter(j => j.length).map(j => new Promise((ok, no) => { const W = new Worker(fileURLToPath(import.meta.url), { workerData: { dir, jobs: j } }); W.on('message', L => { for (const [w, o] of L) (got[w] || (got[w] = [])).push(o); ok(); }); W.on('error', no); })));
  const q = (L, p) => (L.length ? [...L].sort((a, b) => a - b)[Math.min(L.length - 1, Math.floor(L.length * p))] : 0), sum = L => L.reduce((a, b) => a + b, 0), pc = (a, b) => `${(100 * a / Math.max(1, b)).toFixed(0)} %`, clock = t => `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`, by = { 2: '−', 4: '÷', 11: 'green', 12: 'UFO', 13: 'brute', 14: 'pink', 15: 'rock', 18: 'laser', 19: 'steel', 20: 'BOSS' };
  WHO.forEach((w, i) => { const L = got[i]; if (!L) return; const T = L.map(o => o.t), B = L.filter(o => o.boss), end = {}; for (const o of L) if (o.end) end[o.end.by] = (end[o.end.by] || 0) + 1;
    const two = L.filter(o => o.t >= 7200), M = L.filter(o => o.am), bad = L.filter(o => !o.boss && o.end && o.end.by === 14 && o.end.bad), S = L.flatMap(o => o.sq), x = (a, b) => S.filter(s => s[0] >= a && s[0] < b);
    console.log(`${w.join(' ').padEnd(12)} average ${clock(sum(T) / L.length)} · median ${clock(q(T, 0.5))} · past 6:30 ${pc(T.filter(t => t >= 23400).length, L.length)} · THE BOSS reached ${pc(B.length, L.length)}, beaten ${pc(B.filter(o => o.win).length, B.length)}, in hand ${pc(B.filter(o => o.hand).length, B.length)} · unfair ends ${pc(bad.length, L.length)} · score ${q(L.map(o => o.score), 0.5)}, best ${Math.max(...L.map(o => o.score))}`);
    console.log(`${''.padEnd(12)} the wall at ${clock(q(M.map(o => o.am), 0.5))} (${clock(q(M.map(o => o.am), 0.1))} – ${clock(q(M.map(o => o.am), 0.9))}), full at ${clock(q(L.filter(o => o.full).map(o => o.full), 0.5))}, met by 2:00+ ${pc(two.filter(o => o.am).length, two.length)}, by 2:00 ${pc(two.filter(o => o.am && o.am <= 7200).length, two.length)} · ships ${[2, 3, 4, 5, 6, 7].map(s => M.filter(o => o.sh === s).length).join('/')} · right ${pc(sum(L.map(o => o.right)), sum(L.map(o => o.picks)))} · ended by ${Object.entries(end).sort((a, b) => b[1] - a[1]).map(([i, v]) => `${by[i] || i} ${pc(v, L.length)}`).join(' ')} · squad / army ${[[0, 5400], [5400, 9000], [9000, 12600], [12600, 16200], [16200, 1e9]].map(([a, b]) => { const Z = x(a, b); return `${clock(a)} ${q(Z.map(s => s[1]), 0.5).toFixed(1)} (nine in ten ${q(Z.map(s => s[1]), 0.9).toFixed(1)}, unbeatable ${pc(sum(Z.map(s => s[2])), Z.length)})`; }).join(' · ')}`);
  });
  if (SUMS) { const [a, b] = [100, 101].map(w => sum(got[w]) / SUMS / 60); console.log(`the sums (${SUMS} courses): 95 % right ${a.toFixed(0)} s, always × and ÷ ${b.toFixed(0)} s = ${(a / b).toFixed(3)} ×`); }
}
