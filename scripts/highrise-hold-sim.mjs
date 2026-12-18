// HIGH RISE — THE HOLD's + THE COPYCAT's SIM SWEEP (THE ANTI-CHEAT PASS, Nov 29 — docs/highrise.md "THE HOLD" · "THE COPYCAT"): the lines in
// js/games/highrise/hold.js + copycat.js come from here. Every HONEST bot (bot.js#BOTS · matchsim.js#SIM's timing errors) and every SCRIPT, N seeds
// each, solo + match + daily (the daily ones HELD + resumed now and then) → the most / the least of each signal, and who is held.
//   node scripts/highrise-hold-sim.mjs [runs = 500] [--copy [rooms = 60]] [--endless]   (ENDLESS, Dec 1: --endless = every run on the endless row —
//   a match + a daily climb past 200 to the player's own out; no stop floor, THE CEILING ends what nothing else does)
import { pathToFileURL } from 'node:url';
import { rngFrom, hashString } from '../js/core/rng.js';
import { createRun, stepTo, tap, hold, isOver, resultOf, slideOff } from '../js/games/highrise/engine.js';
import { BOTS, gaussBot } from '../js/games/highrise/bot.js';
import { dropsOf, holdStats, tooPerfect } from '../js/games/highrise/hold.js';
import { copyScore, isCopy } from '../js/games/highrise/copycat.js';

/** matchsim.js#SIM's timing errors (ms) — pinned equal by tests/highrise-anticheat.test.mjs (that file pulls the rivals' view modules) */
export const SIM_SIGMAS = Object.freeze([9, 22, 28, 40, 34, 60, 48]);
export const HONEST = Object.freeze(Object.fromEntries([...Object.entries(BOTS), ...SIM_SIGMAS.map(s => [`sim${s}`, s])]));
export const honestBot = (id, seed) => gaussBot({ sigmaMs: HONEST[id], seed });
const rnd = seed => rngFrom(hashString(`hrscript:${seed}`));
const mid = r => Math.round(r.s0 + r.S / 2);
/** every tick of the slab's first sweep that is a PERFECT */
const inWindow = r => { const out = []; for (let t = r.s0 + 1; t < r.s0 + r.S; t++) { const o = slideOff(r.S, r.e, t - r.s0, r.R.travel); if (o <= r.R.perfect && -o <= r.R.perfect) out.push(t); } return out; };
/** THE SCRIPTS (seed → a bot): perfect = the dead-on tick · late = a fixed tick after it · coin = an odd sweep's two dead-on ticks at random · slip = one
 *  drop in 20 a tick off · window = ANY tick inside the perfect window · jit1 = ± 1 tick at random round dead-on */
export const SCRIPTS = Object.freeze({
  perfect: () => mid,
  late: () => r => mid(r) + 1,
  coin: s => { const q = rnd(s); return r => (r.S % 2 ? r.s0 + (r.S - 1) / 2 + (q() < 0.5 ? 0 : 1) : mid(r)); },
  slip: s => { const q = rnd(s); return r => mid(r) + (q() < 0.05 ? (q() < 0.5 ? 1 : -1) : 0); },
  window: s => { const q = rnd(s); return r => { const w = inWindow(r); return w.length ? w[Math.floor(q() * w.length)] : mid(r); }; },
  jit1: s => { const q = rnd(s); return r => mid(r) + Math.floor(q() * 3) - 1; },
});
/** play a run to its end (or `maxFloor`) → { taps (the log: + a hold in a daily every `holdAt` floors, the rules' 3), floor, maxStreak, run } */
export function playLog(seed, mode, bot, { maxFloor = 1200, holdAt = 0, rules } = {}) {
  const run = createRun({ seed, mode, rules }), taps = [];
  if (rules) maxFloor = Infinity;   // (ENDLESS: no stop floor — the run's own out, or THE CEILING)
  let held = 0;
  while (!isOver(run) && run.floor < maxFloor) {
    if (holdAt && run.st === 'beat' && held < 3 && run.floor >= holdAt * (held + 1)) { const T = run.s0 + 0; if (hold(run, T)) { taps.push({ k: 'hold', t: T }); held++; } }
    stepTo(run, run.s0);
    if (run.st !== 'slide') break;
    const lo = run.s0, hi = run.s0 + 2 * run.S - 1, t = Math.max(lo, Math.min(hi, bot(run)));
    if (!tap(run, t)) break;
    taps.push(t);
  }
  return { taps, floor: run.floor, maxStreak: run.maxStreak, over: isOver(run), run, result: resultOf(run) };
}
export function judged(seed, mode, P, rules) { const drops = dropsOf({ seed, mode, taps: P.taps, rules }), s = holdStats(drops, P.maxStreak); return { drops, s, h: tooPerfect(s) }; }

/** one player, one mode, `n` seeds → the signals' extremes + how many were held, by line */
export function sweep(mk, mode, n, tag, rules) {
  const o = { n, floor: [], held: 0, by: {}, all: [1, 0], even: [1, 0], streak: 0, streakMin: 1e9, loose: [1, 0], zero: [1, 0], j40: 0, e40: 0, w190: 0, s80: 0 };
  for (let i = 0; i < n; i++) {
    const seed = `${tag}${mode[0]}${i}`, P = playLog(seed, mode, mk(`${tag}:${mode}:${i}`), { holdAt: mode === 'daily' && i % 2 ? 17 : 0, rules }), { s, h } = judged(seed, mode, P, rules);
    o.floor.push(P.floor); if (s.streak > o.streak) o.streak = s.streak; if (s.streak < o.streakMin) o.streakMin = s.streak;
    const span = (k, v) => { if (v < o[k][0]) o[k][0] = v; if (v > o[k][1]) o[k][1] = v; };
    if (s.n >= 40) { o.j40++; span('all', s.all / s.n); }
    if (s.ne >= 40) { o.e40++; span('even', s.even / s.ne); }
    if (s.streak >= 190) { o.w190++; span('loose', s.loose / s.n); }
    if (s.ne >= 80 && !s.far) { o.s80++; span('zero', s.zero / s.ne); }
    if (h) { o.held++; o.by[h.hy] = (o.by[h.hy] || 0) + 1; }
  }
  o.floor.sort((a, b) => a - b);
  return o;
}
const p2 = v => `${Math.round(v * 1000) / 10}`, rng = (x, c) => (c ? `${p2(x[0])}–${p2(x[1])} %` : '—');
export function copySweep(rooms, sigmas = [9, 22, 28, 40, 34, 60, 48, 10], tag = 'room', rules) {
  const o = { pairs: 0, flagged: 0, row: 0, near: 0, shared: 0 };
  for (let r = 0; r < rooms; r++) {
    const L = sigmas.map((s, i) => { const P = playLog(`${tag}${r}`, 'match', gaussBot({ sigmaMs: s, seed: `${tag}${r}:${i}` }), { rules }); return dropsOf({ seed: `${tag}${r}`, mode: 'match', taps: P.taps, rules }); });
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const s = copyScore(L[i], L[j]); o.pairs++; if (isCopy(s)) o.flagged++; o.row = Math.max(o.row, s.row); o.near = Math.max(o.near, s.near); if (s.m >= 60) o.shared = Math.max(o.shared, s.shared); }
  }
  return o;
}
/** a copier of a σ-ms leader: every tap the leader's own tick ± j (and the leader's own floors only) → the copy's drops + the score */
export function copyOf(seed, sigma, j, tag, rules) {
  const A = dropsOf({ seed, mode: 'match', taps: playLog(seed, 'match', gaussBot({ sigmaMs: sigma, seed: tag }), { rules }).taps, rules }), q = rnd(`copy${tag}${j}`), by = new Map(A.map(d => [d.floor, d]));
  const P = playLog(seed, 'match', r => { const a = by.get(r.floor + 1); return a ? a.t + (j ? Math.floor(q() * (2 * j + 1)) - j : 0) : mid(r); }, { rules });
  const C = dropsOf({ seed, mode: 'match', taps: P.taps, rules });
  return { A, C, s: copyScore(A, C), floor: P.floor };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), num = args.filter(a => /^\d+$/.test(a)).map(Number), n = num[0] || 500, rsArg = args.find(a => a.startsWith('--rules=')), RS = rsArg ? rsArg.slice(8) : args.includes('--endless') ? 'endless' : undefined;   // (FUN PASS A: --rules=<row> — comeback · tw-gold · tw-wide · tw-night)
  if (args.includes('--copy')) {
    for (const [name, sg] of [['every skill', undefined], ['near-perfect clones', [9, 9, 10, 10, 9, 10, 9, 10]], ['good clones', [25, 25, 22, 22, 25, 22, 28, 25]], ['a σ 12 room', [12, 12, 12, 12, 12, 12, 12, 12]]]) { const o = copySweep(num[0] || 60, sg, `r${name[0]}`, RS); console.log(`HONEST ${name}: ${o.pairs} pairs · flagged ${o.flagged} · same cut in a row ≤ ${o.row} · within a tick in a row ≤ ${o.near} · shared ≤ ${p2(o.shared)} % (60+)`); }
    for (const j of [0, 1, 2]) for (const sg of [10, 15, 25]) { let long = 0, f = 0, fl = []; for (let i = 0; i < (num[0] || 60); i++) { const c = copyOf(`cp${i}`, sg, j, `L${i}`, RS); fl.push(c.C.length); if (c.C.length >= 60) { long++; if (isCopy(c.s)) f++; } } fl.sort((a, b) => a - b); console.log(`A COPY ± ${j} of a σ ${sg} leader: ${fl[fl.length >> 1]} floors (median) · 60+ floors: ${f} / ${long} flagged`); }
  } else {
    console.log(`HIGH RISE — THE HOLD's sweep · ${n} seeds a player a mode · the ${RS || 'classic'} row`);
    console.log('| player | mode | floors med (max) | 40+ drops: on the commonest tick | 40+ even: on one tick | best streak | 190+ streak: 1.5+ off | 80+ even, no tail: dead-on | HELD |');
    console.log('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const [kind, list] of [['honest', Object.keys(HONEST).map(k => [k, s => honestBot(k, s)])], ['SCRIPT', Object.entries(SCRIPTS)]]) for (const [k, mk] of list) for (const mode of ['solo', 'match', 'daily']) {
      const o = sweep(mk, mode, n, 'hs', RS);
      console.log(`| ${kind} ${k}${HONEST[k] ? ` (σ ${HONEST[k]})` : ''} | ${mode} | ${o.floor[n >> 1]} (${o.floor[n - 1]}) | ${rng(o.all, o.j40)} | ${rng(o.even, o.e40)} | ${o.streakMin}–${o.streak} | ${rng(o.loose, o.w190)} | ${rng(o.zero, o.s80)} | ${o.held} / ${n} ${o.held ? JSON.stringify(o.by) : ''} |`);
    }
  }
}
