// SIDEWAYS — THE SIM (P1 — docs/sideways.md "THE SIM"): whole runs by the ghost bots, before pixels. Prints how long each skill lasts
// (seconds, corners) over N seeds, and THE NEVER-IMPOSSIBLE check: the ACE at the far end of THE CURVE.
//   node scripts/sideways-sim.mjs [--seeds=200] [--skills=sharp,decent,casual,rookie] [--ace=60] [--from=12000] [--cap=600]
//     [--turn= --grip= --assist= --speed=]   (the lab's switches: a tuning A/B)
// --ace=S: the ace drives S seconds on every seed, from the start AND from --from metres (the hardest road). --cap: a skill's run is stopped at this many seconds.
import { playBot, SKILLS } from '../js/games/sideways/bot.js';
import { tuneOf, replay } from '../js/games/sideways/engine.js';
import { TICK_HZ } from '../js/games/sideways/tuning.js';

const argv = process.argv.slice(2), arg = (k, d) => { const a = argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const N = Number(arg('seeds', '200')), ACE = Number(arg('ace', '60')), FROM = Number(arg('from', '12000')), CAP = Number(arg('cap', '600'));
const skills = arg('skills', 'sharp,decent,casual,rookie').split(',').filter(s => SKILLS[s]);
const over = {};
for (const [k, key] of [['turn', 'turn'], ['grip', 'grip'], ['assist', 'assist'], ['speed', 'speedPct']]) { const v = arg(k, ''); if (v !== '') over[key] = Number(v); }
const T = tuneOf(over);
const pct = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];

console.log(`SIDEWAYS — THE SIM: ${N} seeds${Object.keys(over).length ? ` · ${JSON.stringify(over)}` : ''}`);
if (ACE > 0) {
  for (const [name, from] of [['from the start', 0], [`from ${FROM} m (the hardest road)`, FROM]]) {
    const t0 = performance.now(), TT = tuneOf({ ...over, from });
    let out = 0, corners = 0, worst = null, same = 0;
    for (let s = 1; s <= N; s++) {
      const r = playBot('ace', s, TT, ACE * TICK_HZ);
      if (r.st !== 0) { out++; if (!worst || r.ticks < worst.ticks) worst = { seed: s, ticks: r.ticks, corners: r.corners }; }
      corners += r.corners;
      if (r.st !== 0) { const v = replay(s, r.log, TT); if (v.ok && v.hash === r.hash && v.corners === r.corners) same++; }
    }
    console.log(`  THE ACE, ${ACE} s ${name}: ${N - out} / ${N} never out · ${Math.round(corners / N)} corners a run${out ? ` · OUT ${out} (the first: seed ${worst.seed} at ${(worst.ticks / TICK_HZ).toFixed(1)} s, corner ${worst.corners}; replays agree ${same} / ${out})` : ''} (${Math.round(performance.now() - t0)} ms)`);
  }
}
for (const sk of skills) {
  const t0 = performance.now(), secs = [], cor = [];
  let capped = 0, same = 0;
  for (let s = 1; s <= N; s++) {
    const r = playBot(sk, s, T, CAP * TICK_HZ);
    secs.push(r.ticks / TICK_HZ); cor.push(r.corners);
    if (r.st === 0) capped++; else { const v = replay(s, r.log, T); if (v.ok && v.hash === r.hash && v.outTick === r.outTick) same++; }
  }
  secs.sort((a, b) => a - b); cor.sort((a, b) => a - b);
  console.log(`  ${sk.padEnd(7)} (± ${SKILLS[sk].noise} ticks): lasts p10 ${pct(secs, 0.1).toFixed(0)} · p50 ${pct(secs, 0.5).toFixed(0)} · p90 ${pct(secs, 0.9).toFixed(0)} s — corners p10 ${pct(cor, 0.1)} · p50 ${pct(cor, 0.5)} · p90 ${pct(cor, 0.9)}${capped ? ` · ${capped} still driving at ${CAP} s` : ''} · replay = live ${same} / ${N - capped} (${Math.round(performance.now() - t0)} ms)`);
}
