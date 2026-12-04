// SIDEWAYS — THE SIM (P1 + P2A + P2B — docs/sideways.md "THE SIM" · "THE RETUNE"): whole runs by the ghost bots, before pixels. Prints, FOR EACH STEERING MODE,
// how long each skill lasts (seconds, corners, stages) over N seeds, and THE NEVER-IMPOSSIBLE check: the ACE from the start AND on the
// hardest road.
//   node scripts/sideways-sim.mjs [--seeds=200] [--steer=one,two] [--skills=great,decent,first,novice] [--ace=60] [--from=99] [--cap=600]
//     [--turn= --grip= --assist= --speed= --look= --dead=]   (the lab's switches: a tuning A/B)
// --ace=S: the ace drives S seconds on every seed, from the start AND from stage --from (past the table's last row = the hardest road).
// --cap: a skill's run is stopped at this many seconds.
import { playBot, SKILLS } from '../js/games/sideways/bot.js';
import { tuneOf, replay } from '../js/games/sideways/engine.js';
import { TICK_HZ, STEERS } from '../js/games/sideways/tuning.js';

const argv = process.argv.slice(2), arg = (k, d) => { const a = argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const N = Number(arg('seeds', '200')), ACE = Number(arg('ace', '60')), FROM = Number(arg('from', '99')), CAP = Number(arg('cap', '600'));
const skills = arg('skills', 'great,decent,first,novice').split(',').filter(s => SKILLS[s]);
const NAMES = { one: 'ONE THUMB (road-ahead)', two: 'TWO THUMBS (split)' }, RANK = { great: 'a GREAT run', decent: 'a real DECENT player', first: 'a real FIRST-TIMER', novice: 'never played a phone game' };
const modes = arg('steer', STEERS.join(',')).split(',').filter(m => STEERS.includes(m));
const over = {};
for (const [k, key] of [['turn', 'turn'], ['grip', 'grip'], ['assist', 'assist'], ['speed', 'speedPct'], ['look', 'look'], ['dead', 'dead']]) { const v = arg(k, ''); if (v !== '') over[key] = Number(v); }
const pct = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];

console.log(`SIDEWAYS — THE SIM: ${N} seeds${Object.keys(over).length ? ` · ${JSON.stringify(over)}` : ''}`);
for (const mode of modes) {
  const steer = STEERS.indexOf(mode), T = tuneOf({ ...over, steer });
  console.log(`\n  THE STEERING: ${NAMES[mode]}`);
  if (ACE > 0) {
    for (const [name, from] of [['from the start', 0], [`from stage ${FROM} (the hardest road)`, FROM]]) {
      const t0 = performance.now(), TT = tuneOf({ ...over, steer, from });
      let out = 0, corners = 0, worst = null, same = 0;
      for (let s = 1; s <= N; s++) {
        const r = playBot('ace', s, TT, ACE * TICK_HZ);
        if (r.st !== 0) { out++; if (!worst || r.ticks < worst.ticks) worst = { seed: s, ticks: r.ticks, corners: r.corners }; }
        corners += r.corners;
        if (r.st !== 0) { const v = replay(s, r.log, TT); if (v.ok && v.hash === r.hash && v.corners === r.corners) same++; }
      }
      console.log(`    THE ACE, ${ACE} s ${name}: ${N - out} / ${N} never out · ${Math.round(corners / N)} corners a run${out ? ` · OUT ${out} (the first: seed ${worst.seed} at ${(worst.ticks / TICK_HZ).toFixed(1)} s, corner ${worst.corners}; replays agree ${same} / ${out})` : ''} (${Math.round(performance.now() - t0)} ms)`);
    }
  }
  for (const sk of skills) {
    const t0 = performance.now(), secs = [], cor = [], stg = [];
    let capped = 0, same = 0;
    for (let s = 1; s <= N; s++) {
      const r = playBot(sk, s, T, CAP * TICK_HZ);
      secs.push(r.ticks / TICK_HZ); cor.push(r.corners); stg.push(r.stage || 0);
      if (r.st === 0) capped++; else { const v = replay(s, r.log, T); if (v.ok && v.hash === r.hash && v.outTick === r.outTick) same++; }
    }
    secs.sort((a, b) => a - b); cor.sort((a, b) => a - b); stg.sort((a, b) => a - b);
    console.log(`    ${sk.padEnd(7)} (${RANK[sk] || sk}, ± ${SKILLS[sk].noise} ticks): lasts p10 ${pct(secs, 0.1).toFixed(0)} · p50 ${pct(secs, 0.5).toFixed(0)} · p90 ${pct(secs, 0.9).toFixed(0)} s — corners p10 ${pct(cor, 0.1)} · p50 ${pct(cor, 0.5)} · p90 ${pct(cor, 0.9)} — GEAR UPs p50 ${pct(stg, 0.5)} · p90 ${pct(stg, 0.9)}${capped ? ` · ${capped} still driving at ${CAP} s` : ''} · replay = live ${same} / ${N - capped} (${Math.round(performance.now() - t0)} ms)`);
  }
}
