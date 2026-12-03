// LIGHTS OUT — THE SIM (docs/lightsout.md "THE SIM"): seeded BOT RUNS of the real engine → how far a team gets + how long it takes.
//   node scripts/lightsout-sim.mjs [--runs=500] [--players=1,2,3,4] [--profile=decent|first|sharp] [--pick=random] [--skill=2] [--gun=0|1] [--from=1] [--threads=N] [--cards] [--json]
// 500 seeds a player count by default (2,000 runs). Every run is the pure engine fed by the bot brain (js/games/lightsout/bot.js) — the
// same code the lab's bots and the tests play; a run goes on until nobody stands (or THE CEILING). Not a test: a tuning tool.
// P5: the bots play by a PROFILE (bot.js#PROFILES — SHARP = P4's bot · DECENT · FIRST-TIMER, human-like: reaction, missed telegraphs, a
// sloppy thumb, their picks); `--cards` adds THE DECK's table: how often each card is picked, and how a run that holds it ends against
// one that does not — judged FAIRLY: only among the runs that reached wave 7, by the build each held when wave 7 began (a long run holds more
// cards: comparing whole runs would only say "it lived long"). `--pick=random` = the bots take ANY card (every card gets its fair share of
// the deal — the honest test of what a card is worth; with the profile's own taste a card it never takes would look useless).
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { cpus } from 'node:os';
import { createState, resetState, stepInto, CAUSE_CAP, PH_WAVE } from '../js/games/lightsout/engine.js';
import { botInput, botMemory, PROFILES } from '../js/games/lightsout/bot.js';
import { TICK_HZ, EVENTS, CARDS } from '../js/games/lightsout/tuning.js';

const TOP = 40;   // (waves kept apart in the tables)
const NC = CARDS.length;
/** one run → { wave, tick, won (the tick the overlord fell, 0 = never), cap, at[w] = the tick wave w began, hurt[w] = health lost a wave, held[] = the cards each trooper ended with } */
export function simRun(seed, n, skill = 2, S = createState(), gun = -1, profile = 'sharp', pick = '') {
  const P = PROFILES[profile] || PROFILES.sharp, prof = pick === 'random' ? Object.freeze({ ...P, likes: 0, random: 100, greedy: 0 }) : P;
  const mem = [0, 1, 2, 3].map(i => botMemory(gun, prof, seed * 4 + i)), inp = new Uint8Array(4), at = new Int32Array(TOP + 2), hurt = new Int32Array(TOP + 2);
  resetState(S, seed, n);
  let w = 0, dt = 0, held7 = null;
  while (!S.over) {
    for (let i = 0; i < n; i++) inp[i] = botInput(S, i, mem[i], skill);
    stepInto(S, inp);
    if (S.wave !== w && S.ph === PH_WAVE) { w = S.wave; if (w <= TOP) at[w] = S.tick; if (w === 7) held7 = Array.from(S.tcn.subarray(0, n * NC)); }
    let d = 0; for (let i = 0; i < n; i++) d += S.tdt[i];
    if (d !== dt) { if (S.wave <= TOP) hurt[S.wave] += d - dt; dt = d; }
  }
  return { wave: S.wave, tick: S.tick, won: S.won, cap: S.cause === CAUSE_CAP, at, hurt, kills: S.kills, held: Array.from(S.tcn.subarray(0, n * NC)), held7, guns: Array.from(S.tgun.subarray(0, n)) };
}

if (!isMainThread) {
  const { from, to, n, skill, gun, profile, pick } = workerData, S = createState(), out = [];
  for (let s = from; s < to; s++) { const r = simRun(s, n, skill, S, gun, profile, pick); out.push({ wave: r.wave, tick: r.tick, won: r.won, cap: r.cap, at: Array.from(r.at), hurt: Array.from(r.hurt), held: r.held, held7: r.held7, guns: r.guns }); }
  parentPort.postMessage(out);
} else if (process.argv[1] && process.argv[1].endsWith('lightsout-sim.mjs')) {
  const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
  const runs = Number(arg('runs', 500)), players = String(arg('players', '1,2,3,4')).split(',').map(Number), skill = Number(arg('skill', 2)), from = Number(arg('from', 1)), gun = Number(arg('gun', -1));
  const profile = String(arg('profile', 'decent')), pick = String(arg('pick', '')), cardsTable = process.argv.includes('--cards');
  const threads = Math.max(1, Number(arg('threads', Math.max(1, cpus().length - 2)))), json = process.argv.includes('--json');
  const mmss = t => { const s = Math.round(t / TICK_HZ); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const pct = (a, p) => (a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : 0);
  const table = [], deck = CARDS.map(c => ({ id: c.id, picks: 0, runs: 0, beat: 0, waves: 0 }));
  let allRuns = 0, allBeat = 0, allWaves = 0;   // (runs that reached wave 7 — the fair pool)
  for (const n of players) {
    const per = Math.ceil(runs / threads), jobs = [];
    for (let t = 0; t < threads; t++) { const a = from + t * per, b = Math.min(from + runs, a + per); if (a < b) jobs.push(new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { from: a, to: b, n, skill, gun, profile, pick } }); w.once('message', ok); w.once('error', no); })); }
    const t0 = Date.now(), all = (await Promise.all(jobs)).flat();
    const waves = all.map(r => r.wave).sort((a, b) => a - b), won = all.filter(r => r.won > 0), wonAt = won.map(r => r.won).sort((a, b) => a - b), len = all.map(r => r.tick).sort((a, b) => a - b);
    const wonLen = won.map(r => r.won).sort((a, b) => a - b);
    const ends = new Array(TOP + 2).fill(0); for (const r of all) ends[Math.min(TOP + 1, r.wave)]++;
    const start = [], hurt = [];
    for (let w = 1; w <= 12; w++) { const xs = all.filter(r => r.at[w] > 0).map(r => r.at[w]).sort((a, b) => a - b); start.push(xs.length ? pct(xs, 0.5) : 0); hurt.push(Math.round(all.reduce((a, r) => a + r.hurt[w], 0) / Math.max(1, all.filter(r => r.at[w] > 0).length) / n)); }
    // (THE DECK: a card counts for a run when any trooper holds it at the end; its picks = every copy taken)
    for (const r of all) {
      if (!r.held7) continue;   // (judged only among the runs that reached wave 7, by the build they held then)
      allRuns++; allBeat += r.won > 0 ? 1 : 0; allWaves += r.wave;
      for (let c = 0; c < NC; c++) {
        let copies = 0; for (let i = 0; i < n; i++) copies += r.held7[i * NC + c];
        if (!copies) continue;
        const d = deck[c]; d.picks += copies; d.runs++; d.beat += r.won > 0 ? 1 : 0; d.waves += r.wave;
      }
    }
    const row = { players: n, profile, runs: all.length, beat: +(100 * won.length / all.length).toFixed(1), beatAt: { p10: mmss(pct(wonAt, 0.1)), p50: mmss(pct(wonAt, 0.5)), p90: mmss(pct(wonAt, 0.9)) },
      wave: { p10: pct(waves, 0.1), p50: pct(waves, 0.5), p90: pct(waves, 0.9), top: waves[waves.length - 1] }, length: { p50: mmss(pct(len, 0.5)), p90: mmss(pct(len, 0.9)) }, capped: all.filter(r => r.cap).length,
      endedInWave: ends.slice(1, 13), waveStarts: start.map(mmss), hurtPerTrooper: hurt, winLength: wonLen.length ? mmss(pct(wonLen, 0.5)) : '—', secs: +((Date.now() - t0) / 1000).toFixed(1) };
    table.push(row);
    if (!json) {
      console.log(`\n${n} PLAYER${n > 1 ? 'S' : ''} (${profile}) — ${row.runs} runs (${row.secs} s)`);
      console.log(`  beat THE OVERLORD: ${row.beat} %  ·  at ${row.beatAt.p50} (p10 ${row.beatAt.p10} – p90 ${row.beatAt.p90})`);
      console.log(`  wave reached: p10 ${row.wave.p10} · p50 ${row.wave.p50} · p90 ${row.wave.p90} · top ${row.wave.top}  ·  run length p50 ${row.length.p50} · p90 ${row.length.p90}  ·  at THE CEILING: ${row.capped}`);
      console.log(`  runs that ENDED in wave 1 … 12: ${row.endedInWave.join(' ')}   (wave ${EVENTS.boss} = THE OVERLORD)`);
      console.log(`  wave 1 … 12 begins at (p50): ${row.waveStarts.join(' ')}`);
      console.log(`  health lost a trooper in wave 1 … 12 (avg): ${row.hurtPerTrooper.join(' ')}`);
    }
  }
  const cards = deck.map(d => {
    const without = { runs: allRuns - d.runs, beat: allBeat - d.beat, waves: allWaves - d.waves };
    return { id: d.id, picks: d.picks, runs: d.runs, withBeat: d.runs ? +(100 * d.beat / d.runs).toFixed(1) : 0, withoutBeat: without.runs ? +(100 * without.beat / without.runs).toFixed(1) : 0,
      withWave: d.runs ? +(d.waves / d.runs).toFixed(2) : 0, withoutWave: without.runs ? +(without.waves / without.runs).toFixed(2) : 0 };
  });
  if (cardsTable && !json) {
    console.log(`\nTHE DECK (${allRuns} runs that reached wave 7, ${profile}${pick ? `, picks ${pick}` : ''}) — copies held at wave 7 · runs holding it · beat THE OVERLORD with / without · the wave reached with / without`);
    for (const c of [...cards].sort((a, b) => b.picks - a.picks)) console.log(`  ${c.id.padEnd(10)} ${String(c.picks).padStart(6)} ${String(c.runs).padStart(6)}   ${String(c.withBeat).padStart(5)} % / ${String(c.withoutBeat).padStart(5)} %   ${String(c.withWave).padStart(6)} / ${String(c.withoutWave).padStart(6)}`);
  }
  if (json) console.log(JSON.stringify(cardsTable ? { table, cards } : table));
}
