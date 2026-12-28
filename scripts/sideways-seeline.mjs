// SIDEWAYS P6B — THE SEE LINE's PROOF (docs/sideways.md "THE SEE LINE"; docs/games/passes/sideways-p6b.md): where every traffic car FIRST
// EXISTS for a real-like driver — measured from the DRIVER'S OWN CAR, never the pace clock. Bill's recording (after P6): a car faded in 1 – 2
// car lengths ahead right off a GEAR UP bridge.
//   node scripts/sideways-seeline.mjs [--seeds=500] [--rules=v7,v8] [--drivers=fast,tight,slow,wide] [--bots=great,decent,first] [--botSeeds=60]
//                                     [--secs=240] [--from=0,8]
// THE DRIVERS (tests/fixtures/sideways-drivers.mjs — plain drivers on the road without cars, the cars measured on a copy of the road fed their
// position every tick: they drive on through every car, so every car of every stage they reach is met): fast = THE TIGHT INSIDE LINE (AHEAD
// of the pace — the cause) · tight · slow = a wide weaver (BEHIND it) · wide = the outside line. THE BOTS (bot.js — the engine's own run, the
// cars on): great · decent · first. Per car: its REAR → your NOSE (m) on the first tick it is on the road · its CENTRE ahead of your car (m —
// the view's far fade starts at carsee.js FAR_IN (CAR_FAR): a centre nearer = it comes on INSIDE THE PICTURE).
import { createRun, resetRun, tick, ST_RUN } from '../js/games/sideways/engine.js';
import { carAlong, TRAFFIC_SLOTS, TRAFFIC_MAX } from '../js/games/sideways/traffic.js';
import { createBot } from '../js/games/sideways/bot.js';
import { RULE_SETS, KINDS, CAR_BOX, FP, DS, TICK_HZ, TRAFFIC, CAR_FAR } from '../js/games/sideways/tuning.js';
import { driveRoad, DRIVERS, pacer, stretchMeter } from '../tests/fixtures/sideways-drivers.mjs';

const argv = process.argv.slice(2), arg = (k, d) => { const a = argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const N = Number(arg('seeds', '500')), BN = Number(arg('botSeeds', '60')), SECS = Number(arg('secs', '240'));
const RS = arg('rules', 'v7,v8').split(','), DRV = arg('drivers', Object.keys(DRIVERS).join(',')).split(',').filter(Boolean), BOTS = arg('bots', 'great,decent,first').split(',').filter(Boolean);
const FROM = arg('from', '0,8').split(',').map(Number);
const FAR_IN = CAR_FAR[0], PL = CAR_BOX[0] / 100, KL = KINDS.map(k => k[0] / 100), LINE = TRAFFIC.lineCm / 100;

/** a tally: cars met · the closest rear → nose · how many came on under THE SEE LINE · inside the picture (centre < FAR_IN) · near (< 46 m) */
const tally = () => ({ st: [], cars: 0, min: 1e9, under: 0, inView: 0, near: 0, stages: new Map(), lead: 0, lag: 0, worst: null });
function meet(T0, C, K, seen, seed) {
  for (let s = 0; s < TRAFFIC_SLOTS; s++) {
    if (C.tsK[s] < 0) continue;
    for (let j = 0; j < C.tsN[s]; j++) {
      const key = C.tsK[s] * 64 + j;
      if (seen.has(key)) continue;
      const a = carAlong(C, s, j, K.t);
      if (a < 0) continue;
      seen.add(key);
      const k = C.tck[s * TRAFFIC_MAX + j], ctr = (a - K.al) / FP, rear = ctr - KL[k] - PL;
      T0.cars++;
      if (rear < T0.min) { T0.min = rear; T0.worst = { seed, stage: C.tsK[s] + 1 + C.T.from, t: K.t, kind: k }; }
      if (rear < LINE - 0.01) T0.under++;
      if ((a - K.idx * DS) / FP < FAR_IN) T0.inView++;
      if (ctr < TRAFFIC.seeCm / 100) T0.near++;
      const st = C.tsK[s] + C.T.from, m = T0.stages.get(st) || { n: 0, min: 1e9 };
      m.n++; if (rear < m.min) m.min = rear; T0.stages.set(st, m);
    }
  }
}
/** THE EMPTY ROAD (P6B's add-on): the stages a driver drove whole — the LATE ones (stage 6 +): the longest car-free stretch (between two cars
 *  passed, or the last car → the exit) against the longest gap the stage's own pattern can lay; the cars met a late stage */
function empty(list) {
  const late = list.filter(x => x.stage + 1 >= 6);
  if (!late.length) return '';
  let worst = null, over = 0, cars = 0;
  for (const x of late) { const m = Math.max(x.gap, x.tail); if (!worst || m - x.normal > Math.max(worst.gap, worst.tail) - worst.normal) worst = x; if (m > x.normal + 1) over++; cars += x.cars; }
  const L = Math.max(...late.map(x => Math.max(x.gap, x.tail)));
  const H = late.map(x => x.head).sort((a, b) => a - b), hMax = H[H.length - 1], h50 = H[Math.floor(H.length / 2)];
  return ` · LATE STAGES (${late.length}): cars a stage ${(cars / late.length).toFixed(1)} · the bridge → the first car p50 ${h50.toFixed(1)} · max ${hMax.toFixed(1)} s · the longest car-free stretch after it ${L.toFixed(1)} s (the worst against its pattern: ${Math.max(worst.gap, worst.tail).toFixed(1)} s vs ≤ ${worst.normal.toFixed(1)} s, stage ${worst.stage + 1}) · over the pattern's own gap + 1 s: ${over}`;
}
const line = (name, T0) => `${name.padEnd(8)} ${String(T0.cars).padStart(6)} cars · closest ${T0.min.toFixed(1).padStart(6)} m rear→nose · under THE SEE LINE ${String(T0.under).padStart(4)} · came on INSIDE THE PICTURE ${String(T0.inView).padStart(4)} · within 46 m ${String(T0.near).padStart(4)}${T0.lead || T0.lag ? ` · ahead of the pace ≤ ${T0.lead.toFixed(2)} s · behind ≤ ${T0.lag.toFixed(2)} s` : ''}${T0.worst ? ` · the closest: seed ${T0.worst.seed} stage ${T0.worst.stage} at ${(T0.worst.t / TICK_HZ).toFixed(1)} s` : ''}${empty(T0.st)}`;

for (const rs of RS) {
  for (const from of FROM) {
    const T = Object.freeze({ ...RULE_SETS[rs], from });
    console.log(`\nRULE SET ${rs} · ${from ? `from stage ${from + 1} (the hardest road)` : 'from the start'} · ${N} seeds × ${SECS} s (drivers) · ${BN} seeds (bots)`);
    for (const d of DRV) {
      const T0 = tally(), t0 = performance.now();
      for (let seed = 1; seed <= N; seed++) {
        const seen = new Set(), M = stretchMeter();
        const r = driveRoad(d, seed, T, SECS * TICK_HZ, (C, K) => { meet(T0, C, K, seen, seed); M.see(C, K); });
        T0.st.push(...M.stages());
        if (r.lead > T0.lead) T0.lead = r.lead; if (r.lag > T0.lag) T0.lag = r.lag;
      }
      console.log(`  ${line(d, T0)} (${Math.round(performance.now() - t0)} ms)`);
    }
    for (const b of BOTS) {
      const T0 = tally(), t0 = performance.now();
      for (let seed = 1; seed <= BN; seed++) {
        const R = createRun(); resetRun(R, seed, T);
        const bot = createBot(b, seed), seen = new Set(), P = pacer(), K = R.car, M = stretchMeter();
        while (K.st === ST_RUN && K.t < SECS * TICK_HZ) {
          tick(R, bot.held(R));
          P.feed(R.course);
          const dl = (P.at[K.idx] - K.t) / TICK_HZ;
          if (dl > T0.lead) T0.lead = dl; if (-dl > T0.lag) T0.lag = -dl;
          meet(T0, R.course, K, seen, seed); M.see(R.course, K);
        }
        T0.st.push(...M.stages());
      }
      console.log(`  ${line(b, T0)} (${Math.round(performance.now() - t0)} ms)`);
    }
  }
}
