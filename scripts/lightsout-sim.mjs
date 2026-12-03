// LIGHTS OUT — THE SIM (docs/lightsout.md "THE SIM"): seeded BOT RUNS of the real engine → how far a team gets + how long it takes.
//   node scripts/lightsout-sim.mjs [--runs=500] [--players=1,2,3,4] [--skill=2] [--gun=0|1] [--from=1] [--threads=N] [--json]   (--gun: every bot takes that gun; default = by seat)
// 500 seeds a player count by default (2,000 runs). Every run is the pure engine fed by the bot brain (js/games/lightsout/bot.js) — the
// same code the lab's bots and the tests play; a run goes on until nobody stands (or THE CEILING). Not a test: a tuning tool (P5's too).
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { cpus } from 'node:os';
import { createState, resetState, stepInto, CAUSE_CAP, PH_WAVE } from '../js/games/lightsout/engine.js';
import { botInput, botMemory } from '../js/games/lightsout/bot.js';
import { TICK_HZ, EVENTS } from '../js/games/lightsout/tuning.js';

const TOP = 40;   // (waves kept apart in the tables)
/** one run → { wave, tick, won (the tick the overlord fell, 0 = never), cap, at[w] = the tick wave w began, down[] = troopers lost a wave } */
export function simRun(seed, n, skill = 2, S = createState(), gun = -1) {
  const mem = [0, 1, 2, 3].map(() => botMemory(gun)), inp = new Uint8Array(4), at = new Int32Array(TOP + 2), hurt = new Int32Array(TOP + 2);
  resetState(S, seed, n);
  let w = 0, dt = 0;
  while (!S.over) {
    for (let i = 0; i < n; i++) inp[i] = botInput(S, i, mem[i], skill);
    stepInto(S, inp);
    if (S.wave !== w && S.ph === PH_WAVE) { w = S.wave; if (w <= TOP) at[w] = S.tick; }
    let d = 0; for (let i = 0; i < n; i++) d += S.tdt[i];
    if (d !== dt) { if (S.wave <= TOP) hurt[S.wave] += d - dt; dt = d; }
  }
  return { wave: S.wave, tick: S.tick, won: S.won, cap: S.cause === CAUSE_CAP, at, hurt, kills: S.kills };
}

if (!isMainThread) {
  const { from, to, n, skill, gun } = workerData, S = createState(), out = [];
  for (let s = from; s < to; s++) { const r = simRun(s, n, skill, S, gun); out.push({ wave: r.wave, tick: r.tick, won: r.won, cap: r.cap, at: Array.from(r.at), hurt: Array.from(r.hurt) }); }
  parentPort.postMessage(out);
} else if (process.argv[1] && process.argv[1].endsWith('lightsout-sim.mjs')) {
  const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
  const runs = Number(arg('runs', 500)), players = String(arg('players', '1,2,3,4')).split(',').map(Number), skill = Number(arg('skill', 2)), from = Number(arg('from', 1)), gun = Number(arg('gun', -1));
  const threads = Math.max(1, Number(arg('threads', Math.max(1, cpus().length - 2)))), json = process.argv.includes('--json');
  const mmss = t => { const s = Math.round(t / TICK_HZ); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const pct = (a, p) => (a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : 0);
  const table = [];
  for (const n of players) {
    const per = Math.ceil(runs / threads), jobs = [];
    for (let t = 0; t < threads; t++) { const a = from + t * per, b = Math.min(from + runs, a + per); if (a < b) jobs.push(new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { from: a, to: b, n, skill, gun } }); w.once('message', ok); w.once('error', no); })); }
    const t0 = Date.now(), all = (await Promise.all(jobs)).flat();
    const waves = all.map(r => r.wave).sort((a, b) => a - b), won = all.filter(r => r.won > 0), wonAt = won.map(r => r.won).sort((a, b) => a - b), len = all.map(r => r.tick).sort((a, b) => a - b);
    const ends = new Array(TOP + 2).fill(0); for (const r of all) ends[Math.min(TOP + 1, r.wave)]++;
    const start = [], hurt = [];
    for (let w = 1; w <= 12; w++) { const xs = all.filter(r => r.at[w] > 0).map(r => r.at[w]).sort((a, b) => a - b); start.push(xs.length ? pct(xs, 0.5) : 0); hurt.push(Math.round(all.reduce((a, r) => a + r.hurt[w], 0) / Math.max(1, all.filter(r => r.at[w] > 0).length) / n)); }
    const row = { players: n, runs: all.length, beat: +(100 * won.length / all.length).toFixed(1), beatAt: { p10: mmss(pct(wonAt, 0.1)), p50: mmss(pct(wonAt, 0.5)), p90: mmss(pct(wonAt, 0.9)) },
      wave: { p10: pct(waves, 0.1), p50: pct(waves, 0.5), p90: pct(waves, 0.9), top: waves[waves.length - 1] }, length: { p50: mmss(pct(len, 0.5)), p90: mmss(pct(len, 0.9)) }, capped: all.filter(r => r.cap).length,
      endedInWave: ends.slice(1, 13), waveStarts: start.map(mmss), hurtPerTrooper: hurt, secs: +((Date.now() - t0) / 1000).toFixed(1) };
    table.push(row);
    if (!json) {
      console.log(`\n${n} PLAYER${n > 1 ? 'S' : ''} — ${row.runs} runs (${row.secs} s)`);
      console.log(`  beat THE OVERLORD: ${row.beat} %  ·  at ${row.beatAt.p50} (p10 ${row.beatAt.p10} – p90 ${row.beatAt.p90})`);
      console.log(`  wave reached: p10 ${row.wave.p10} · p50 ${row.wave.p50} · p90 ${row.wave.p90} · top ${row.wave.top}  ·  run length p50 ${row.length.p50} · p90 ${row.length.p90}  ·  at THE CEILING: ${row.capped}`);
      console.log(`  runs that ENDED in wave 1 … 12: ${row.endedInWave.join(' ')}   (wave ${EVENTS.boss} = THE OVERLORD)`);
      console.log(`  wave 1 … 12 begins at (p50): ${row.waveStarts.join(' ')}`);
      console.log(`  health lost a trooper in wave 1 … 12 (avg): ${row.hurtPerTrooper.join(' ')}`);
    }
  }
  if (json) console.log(JSON.stringify(table));
}
