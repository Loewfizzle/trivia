// SIDEWAYS — THE SIM (P1 + P2A + P2B + P3A — docs/sideways.md "THE SIM" · "THE RETUNE" · "PERFECT"): whole runs by the ghost bots, before pixels.
// Prints how long each skill lasts (seconds, corners, stages) over N seeds, ITS PERFECTS (the share of its cleared corners the engine
// judged PERFECT), and THE NEVER-IMPOSSIBLE check: the ACE from the start AND on the hardest road. TWO THUMBS — the only steering (P3A).
//   node scripts/sideways-sim.mjs [--seeds=200] [--skills=great,decent,first,novice] [--ace=60] [--from=99] [--cap=600] [--rules=v9|v8|v7|v6|v5]
//     [--turn= --grip= --assist= --speed= --pfOut= --pfWait= --pfHead= --pfSlide= --pfLat= --traffic=0|1]   (the lab's switches: a tuning A/B)
// P4C: every line also says how many runs ended on a TRAFFIC car (HIT A CAR) — the ace's must be 0 (THE GAP RULE's proof).
// 7A (v10): … and how many on a JUMP (MISSED THE JUMP) + the clean jumps — the ace's jump outs must be 0 (a jump is always takeable).
// 7B (v11): … and THE COP CHASE — chases met · ESCAPED · BUSTED (the escape rate of the chases that ended: the brief's fairness) — the ace's
// busts must be 0 (or a named escape).
// v12 (THE LATE GAME): … and THE SHAKE's WRECKS (the chases a near miss ended — `shaker` = a great run's hands threading cars in a chase).
// --ace=S: the ace drives S seconds on every seed, from the start AND from stage --from (past the table's last row = the hardest road).
// --cap: a skill's run is stopped at this many seconds.
import { playBot, SKILLS } from '../js/games/sideways/bot.js';
import { replay } from '../js/games/sideways/engine.js';
import { TICK_HZ, RULE_SETS } from '../js/games/sideways/tuning.js';

const argv = process.argv.slice(2), arg = (k, d) => { const a = argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const N = Number(arg('seeds', '200')), ACE = Number(arg('ace', '60')), FROM = Number(arg('from', '99')), CAP = Number(arg('cap', '600'));
const skills = arg('skills', 'great,decent,first,novice').split(',').filter(s => SKILLS[s]);
const RANK = { great: 'a GREAT run', decent: 'a real DECENT player', first: 'a real FIRST-TIMER', novice: 'never played a phone game', shaker: 'a GREAT run that threads cars in a chase' };
const over = {};
for (const [k, key] of [['turn', 'turn'], ['grip', 'grip'], ['assist', 'assist'], ['speed', 'speedPct'], ['pfOut', 'pfOut'], ['pfWait', 'pfWait'], ['pfHead', 'pfHead'], ['pfSlide', 'pfSlide'], ['pfLat', 'pfLat'], ['traffic', 'traffic']]) { const v = arg(k, ''); if (v !== '') over[key] = Number(v); }
const pct = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];
const share = (pf, cor) => (cor ? `${(pf * 100 / cor).toFixed(0)} %` : '—');

const RS = arg('rules', 'v12'), BASE0 = RULE_SETS[RS] || RULE_SETS.v12;
// (P4C — the traffic's A/B on every row: --tgK= the gaps × percent · --tf= the cars' speed, percent · --tpK= the pairs × percent · --spdK= the speeds × percent)
const TGK = Number(arg('tgK', '100')), TF = Number(arg('tf', '0')), TPK = Number(arg('tpK', '100')), SPDK = Number(arg('spdK', '100'));
const STAGES_AB = BASE0.stages.map(r => (r.length > 12 ? Object.freeze(r.map((v, c) => (c === 12 ? Math.floor(v * TGK / 100) : c === 13 ? Math.floor(v * TPK / 100) : c === 14 && TF > 0 && v > 0 ? TF : c === 1 ? Math.floor(v * SPDK / 100) : v))) : r));
const BASE = Object.freeze({ ...BASE0, stages: Object.freeze(STAGES_AB) }), tuneAt = o => Object.freeze({ ...BASE, ...o });
console.log(`SIDEWAYS — THE SIM: ${N} seeds · TWO THUMBS · rule set ${RS}${Object.keys(over).length ? ` · ${JSON.stringify(over)}` : ''}`);
const T = tuneAt(over);
if (ACE > 0) {
  for (const [name, from] of [['from the start', 0], [`from stage ${FROM} (the hardest road)`, FROM]]) {
    const t0 = performance.now(), TT = tuneAt({ ...over, from });
    let out = 0, corners = 0, pf = 0, worst = null, same = 0, cars = 0, jout = 0, jn = 0, ch = 0, es = 0, bust = 0;
    const busted = [];
    for (let s = 1; s <= N; s++) {
      const r = playBot('ace', s, TT, ACE * TICK_HZ);
      jn += r.jumps | 0; ch += r.chases | 0; es += r.escapes | 0;
      if (r.st !== 0 && r.why === 3) { bust++; busted.push(s); }
      if (r.st !== 0) { out++; if (r.why === 1) cars++; if (r.why === 2) jout++; if (!worst || r.ticks < worst.ticks) worst = { seed: s, ticks: r.ticks, corners: r.corners }; }
      corners += r.corners; pf += r.perfects;
      if (r.st !== 0) { const v = replay(s, r.log, TT); if (v.ok && v.hash === r.hash && v.corners === r.corners && v.perfects === r.perfects) same++; }
    }
    console.log(`  THE ACE, ${ACE} s ${name}: ${N - out} / ${N} never out · ${Math.round(corners / N)} corners a run · PERFECT ${share(pf, corners)} of its corners· JUMPS ${jn} clean, ${jout} missed · CHASES ${ch}: ${es} escaped, ${bust} BUSTED${bust ? ` (seeds ${busted.slice(0, 12).join(' ')})` : ''}${out ? ` · OUT ${out}, ${cars} of them on a car, ${jout} on a jump (the first: seed ${worst.seed} at ${(worst.ticks / TICK_HZ).toFixed(1)} s, corner ${worst.corners}; replays agree ${same} / ${out})` : ''} (${Math.round(performance.now() - t0)} ms)`);
  }
}
for (const sk of skills) {
  const t0 = performance.now(), secs = [], cor = [], stg = [], pfs = [];
  let capped = 0, same = 0, corners = 0, pf = 0, none = 0, cars = 0, jout = 0, jn = 0, ch = 0, es = 0, bust = 0, runsCh = 0, wr = 0;
  for (let s = 1; s <= N; s++) {
    const r = playBot(sk, s, T, CAP * TICK_HZ);
    secs.push(r.ticks / TICK_HZ); cor.push(r.corners); stg.push(r.stage || 0); pfs.push(r.perfects); corners += r.corners; pf += r.perfects; if (!r.perfects) none++;
    if (r.st !== 0 && r.why === 1) cars++;
    if (r.st !== 0 && r.why === 2) jout++;
    if (r.st !== 0 && r.why === 3) bust++;
    jn += r.jumps | 0; ch += r.chases | 0; es += r.escapes | 0; wr += r.wrecks | 0; if (r.chases) runsCh++;
    if (r.st === 0) capped++; else { const v = replay(s, r.log, T); if (v.ok && v.hash === r.hash && v.outTick === r.outTick && v.perfects === r.perfects) same++; }
  }
  secs.sort((a, b) => a - b); cor.sort((a, b) => a - b); stg.sort((a, b) => a - b); pfs.sort((a, b) => a - b);
  console.log(`  ${sk.padEnd(7)} (${RANK[sk] || sk}, ± ${SKILLS[sk].noise} ticks): lasts p10 ${pct(secs, 0.1).toFixed(0)} · p50 ${pct(secs, 0.5).toFixed(0)} · p90 ${pct(secs, 0.9).toFixed(0)} s — corners p10 ${pct(cor, 0.1)} · p50 ${pct(cor, 0.5)} · p90 ${pct(cor, 0.9)} — GEAR UPs p50 ${pct(stg, 0.5)} · p90 ${pct(stg, 0.9)} — PERFECT ${share(pf, corners)} of its corners (a run: p10 ${pct(pfs, 0.1)} · p50 ${pct(pfs, 0.5)} · p90 ${pct(pfs, 0.9)}; ${none} runs with none)· HIT A CAR ${cars} / ${N} · MISSED THE JUMP ${jout} / ${N} (${jn} clean) · CHASES ${ch} in ${runsCh} runs: ESCAPED ${es} (WRECKED ${wr}) · BUSTED ${bust} · ended otherwise ${ch - es - bust} — escapes ${es + bust ? Math.round(es * 100 / (es + bust)) : 0} % of the chases that ended on the cop${capped ? ` · ${capped} still driving at ${CAP} s` : ''} · replay = live ${same} / ${N - capped} (${Math.round(performance.now() - t0)} ms)`);
}
