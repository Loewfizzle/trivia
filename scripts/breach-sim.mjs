// BREACH — THE BOT SIM (P2 PLAYABLE — docs/breach.md "THE ENGINE"): bots play whole runs through the PURE engine, every run is then
// REPLAYED from its seed + its event list and must give the very same end (P4's server judges runs that way).
//   node scripts/breach-sim.mjs [runs=2000] [--seed=1] [--quiet]
// A bot = a memory SPAN (how long a code it holds; drawn near the Human Benchmark sequence test's spread: mean ~10, 30 % reach 12,
// 12 % 15, 5 % 18 — docs: the design document's "THE NUMBERS") + a tap rhythm; 1 bot in 8 leaves once mid-run (a call), 1 in 40 twice,
// 1 in 50 stalls past the tap clock. It prints the layers reached, the taps, the points, how long a run takes — and every check.
import { CONFIG, newRun, start, tap, leave, back, advance, replay, scoreOf, pointsOf, playMs, lengthOf, roundsOf, totalTaps, codeOf } from '../js/games/breach/engine.js';

const argv = process.argv.slice(2);
const RUNS = Number(argv.find(a => /^\d+$/.test(a)) || 2000);
const SEED = Number((argv.find(a => a.startsWith('--seed=')) || '--seed=1').slice(7));
const QUIET = argv.includes('--quiet');

function dice(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const normal = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

/** one bot plays one run; returns its state + its event list */
export function playBot(seed, botSeed, cfg = CONFIG, kind = {}) {
  const r = dice(botSeed), span = kind.span ?? Math.max(3, Math.round(10 * Math.exp(0.36 * normal(r))));
  const leaves = kind.leaves ?? (r() < 1 / 40 ? 2 : r() < 1 / 8 ? 1 : 0), stall = kind.stall ?? r() < 1 / 50;
  const gapMs = () => 260 + Math.floor(r() * 420);                // a human rhythm: 0.26 – 0.68 s a tap
  const ev = [], push = e => { ev.push(e); return e; };
  let s = newRun(seed, cfg), now = 1000 + Math.floor(r() * 5000);
  s = start(s, push({ t: 'start', at: now }).at);
  let left = leaves, leaveRound = leaves ? 1 + Math.floor(r() * 6) : -1;
  while (s.phase !== 'locked' && s.phase !== 'granted') {
    const n = lengthOf(s.round, cfg);
    now = s.phase === 'line' ? s.at + cfg.lineMs : s.phase === 'play' ? s.at + playMs(n, cfg) : s.phase === 'clear' ? s.at + cfg.clearMs : now;
    s = advance(s, now);
    if (s.phase !== 'input') continue;
    if (left > 0 && s.round >= leaveRound) {                          // a call mid-round: away for a while, then back
      const at = now + 200 + Math.floor(r() * 800); s = leave(s, push({ t: 'leave', at }).at); left--; leaveRound = s.round + 2;
      if (s.phase === 'away') { now = at + 4000 + Math.floor(r() * 20000); s = back(s, push({ t: 'back', at: now }).at); }
      continue;
    }
    const failAt = n > span ? Math.max(0, Math.floor(span * 0.6) + Math.floor(r() * (n - Math.floor(span * 0.6)))) : -1;
    for (let i = 0; i < n && s.phase === 'input'; i++) {
      now += stall && s.round >= 2 && i === 1 ? cfg.tapMs + 1 + Math.floor(r() * 3000) : gapMs();
      const k = i === failAt ? (s.code[i] + 1 + Math.floor(r() * (cfg.keys - 1))) % cfg.keys : s.code[i];
      s = tap(s, push({ t: 'tap', k, at: now }).k, now);
    }
  }
  return { s, ev, span };
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/').replace(/^([A-Za-z]):/, '/$1:')}` || process.argv[1].endsWith('breach-sim.mjs')) {
  const fails = []; const check = (c, m) => { if (!c) fails.push(m); };
  const ends = {}, layers = new Array(roundsOf() + 1).fill(0); let taps = 0, pts = 0, longest = 0, wins = 0;
  for (let i = 0; i < RUNS; i++) {
    const seed = (SEED * 7919 + i * 104729) >>> 0, { s, ev } = playBot(seed, seed ^ 0x5bd1e995);
    const again = replay(seed, ev);
    check(JSON.stringify(again) === JSON.stringify(s), `run ${i}: the replay differs`);
    check(scoreOf(s) <= totalTaps(), `run ${i}: a score past the whole code`);
    ends[s.end] = (ends[s.end] || 0) + 1; layers[s.round + 1]++; taps += scoreOf(s); pts += pointsOf(scoreOf(s));
    if (s.end === 'granted') { wins++; check(scoreOf(s) === totalTaps() && pointsOf(scoreOf(s)) === 100, `run ${i}: a win is ${scoreOf(s)} taps`); }
    else check(pointsOf(scoreOf(s)) < 100, `run ${i}: 100 points without the whole code`);
    longest = Math.max(longest, s.endAt - ev[0].at);
  }
  // the 3-in-a-row rule over many seeds
  for (let i = 0; i < 20000; i++) { const c = codeOf(i * 2654435761); for (let j = 2; j < c.length; j++) check(!(c[j] === c[j - 1] && c[j] === c[j - 2]), `seed ${i}: three in a row`); }
  // a perfect bot: the whole code, how long it takes
  const perfect = playBot(424242, 1, CONFIG, { span: 99, leaves: 0, stall: false }); check(perfect.s.end === 'granted', 'a perfect bot wins');
  const fullMs = perfect.s.endAt - perfect.ev[0].at;
  if (!QUIET) {
    console.log(`BREACH sim — ${RUNS} runs (seed ${SEED})`);
    console.log('ends    ', JSON.stringify(ends));
    console.log('layer   ', layers.map((n, l) => (l ? `${String(l).padStart(2, '0')}:${n}` : '')).filter(Boolean).join(' '));
    console.log(`taps    mean ${(taps / RUNS).toFixed(1)} · points mean ${(pts / RUNS).toFixed(1)} · wins ${wins} (${(wins / RUNS * 100).toFixed(1)} %)`);
    console.log(`a perfect run (taps 0.26–0.68 s apart) takes ${(fullMs / 60000).toFixed(2)} min · the longest bot run ${(longest / 60000).toFixed(2)} min`);
    console.log('points at the end of each layer:', Array.from({ length: roundsOf() }, (_, r) => { let t = 0; for (let q = 0; q <= r; q++) t += lengthOf(q); return `${r + 1}:${pointsOf(t)}`; }).join(' '));
  }
  console.log(fails.length ? `FAIL ${fails.length}\n  ${fails.slice(0, 10).join('\n  ')}` : `ok — every run replays to the same end; no three in a row; a win = ${totalTaps()} taps = 100`);
  process.exit(fails.length ? 1 : 0);
}
