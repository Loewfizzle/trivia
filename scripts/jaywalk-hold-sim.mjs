// JAYWALK — THE HOLD + THE COPYCAT's CALIBRATION (the anti-cheat pass, Nov 28 — docs/jaywalk.md "THE HOLD"): human-like sim players
// (scripts/jaywalk-humans.mjs — five skills) and course-reading scripts, through the REAL engine, on v2 + v1 courses, solo · match · daily.
//   node scripts/jaywalk-hold-sim.mjs [seeds=40] [--copy]   → every bot's waits + its commonest delay's share, held or not; the margins
import { createCourse } from '../js/games/jaywalk/course.js';
import { createRun, step } from '../js/games/jaywalk/engine.js';
import { MODES } from '../js/games/jaywalk/tuning.js';
import { holdStats, tooPerfect, HOLD } from '../js/games/jaywalk/hold.js';
import { hopsOf, copyScore, isCopy, COPY } from '../js/games/jaywalk/copycat.js';
import { humanBot, scriptBot, playLog, SKILLS } from './jaywalk-humans.mjs';

const N = Number(process.argv[2]) || 40, COPYRUN = process.argv.includes('--copy');
const TICKS = { solo: 60 * 60 * 6, match: MODES.match.cap, daily: MODES.daily.cap };
const LANES = { solo: 450, match: Infinity, daily: Infinity };
const out = { humans: [], scripts: [] };
function one(mode, cv, seed, bot) {
  const run = createRun({ seed, mode }), course = createCourse(seed, { cv });
  const log = playLog(run, course, bot, TICKS[mode], LANES[mode]);
  const s = holdStats({ seed, mode, log, cv });
  return { lanes: run.best, log, s, held: tooPerfect(s) };
}
const t0 = Date.now();
const SCRIPTS = { 'first-safe look 22': { look: 22 }, 'first-safe look 10': { look: 10 }, 'first-safe look 40': { look: 40 }, '+3 ticks': { look: 22, offset: 3 }, '+6 ticks': { look: 22, offset: 6 } };
for (const mode of ['solo', 'match', 'daily']) for (const cv of [2, 1]) {
  const seeds = cv === 2 ? N : Math.ceil(N / 4);
  for (let k = 0; k < seeds; k++) {
    const seed = `${mode === 'daily' ? 'd' : 'g'}hold${cv}x${k}`;
    for (const sk of Object.keys(SKILLS)) { const r = one(mode, cv, seed, humanBot(sk, { seed: `${seed}:${sk}` })); out.humans.push({ mode, cv, sk, ...r, log: undefined }); }
    if (k % 2 === 0) for (const [name, o] of Object.entries(SCRIPTS)) { const r = one(mode, cv, seed, scriptBot({ ...o, seed })); out.scripts.push({ mode, cv, name, ...r, log: undefined }); }
  }
}
const share = r => (r.s.w ? r.s.m / r.s.w : 0);
const sum = (rows, key) => {
  const g = {};
  for (const r of rows) (g[r[key]] ||= []).push(r);
  return Object.entries(g).map(([k, rs]) => {
    const q = rs.filter(r => r.s.w >= HOLD.from);
    return `${k.padEnd(20)} runs ${String(rs.length).padStart(4)} · lanes ${Math.min(...rs.map(r => r.lanes))}–${Math.max(...rs.map(r => r.lanes))} (avg ${Math.round(rs.reduce((a, r) => a + r.lanes, 0) / rs.length)}) · waits ≥ ${HOLD.from}: ${q.length} · share max ${(Math.max(0, ...q.map(share)) * 100).toFixed(0)} % min ${(Math.min(1, ...q.map(share)) * 100).toFixed(0)} % · held ${rs.filter(r => r.held).length}`;
  });
};
console.log(`THE HOLD — the line: ${HOLD.from}+ waits, ${HOLD.share * 100} % on one delay (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
console.log('HUMAN-LIKE:'); for (const l of sum(out.humans, 'sk')) console.log('  ' + l);
console.log('SCRIPTS:'); for (const l of sum(out.scripts, 'name')) console.log('  ' + l);
const hq = out.humans.filter(r => r.s.w >= HOLD.from), sq = out.scripts.filter(r => r.s.w >= HOLD.from);
console.log(`humans: ${out.humans.length} runs, ${out.humans.filter(r => r.held).length} held — the highest share ${(Math.max(...hq.map(share)) * 100).toFixed(1)} % (${hq.length} long enough to judge)`);
console.log(`scripts: ${out.scripts.filter(r => r.held).length} / ${out.scripts.length} held (${sq.length} long enough) — the lowest share ${(Math.min(...sq.map(share)) * 100).toFixed(1)} %; short of ${HOLD.from} waits: ${out.scripts.filter(r => r.s.w < HOLD.from).map(r => `${r.name} ${r.mode} ${r.lanes}L/${r.s.w}w`).join(', ') || 'none'}`);

if (COPYRUN) {
  // THE COPYCAT: on ONE course, every pair of human-like players (the same skill — near-twins — and across skills) vs a copy of one of them
  const pairs = [], copies = [];
  for (let k = 0; k < N; k++) {
    const seed = `gcopy${k}`, logs = [];
    for (const sk of Object.keys(SKILLS)) for (let rep = 0; rep < 2; rep++) {
      const run = createRun({ seed, mode: 'match' }), course = createCourse(seed, { cv: 2 });
      const log = playLog(run, course, humanBot(sk, { seed: `${seed}:${sk}:${rep}` }), MODES.match.cap);
      logs.push({ sk, log, hops: hopsOf({ seed, mode: 'match', log, cv: 2 }) });
    }
    for (let i = 0; i < logs.length; i++) for (let j = i + 1; j < logs.length; j++) pairs.push(copyScore(logs[i].hops, logs[j].hops));
    // the copies: THE LEADER's log (the room's longest run) with each hop moved by up to ±off ticks — a move kept only where the copy's own
    // replay still lives through it (a copier's client checks: a copy that dies is no threat) — then two hops of its own at the end
    const src = logs.reduce((x, y) => (y.hops.length > x.hops.length ? y : x));
    for (const off of [0, 1, 2]) {
      const run = createRun({ seed, mode: 'match' }), course = createCourse(seed, { cv: 2 }), cl = [];
      let i = 0, last = -9;
      for (let t = 0; t < MODES.match.cap && run.st !== 'out' && run.st !== 'taken'; t++) {
        let d = '';
        if (i < src.log.length && src.log[i].t + (off ? ((i * 7919) % (2 * off + 1)) - off : 0) <= t && t - last >= 2) {
          d = src.log[i].d; i++;
          const c = { ...run, near: { ...run.near }, took: { ...run.took }, sp: [] }; step(c, course, d); for (let k = 0; k < 14 && c.st !== 'out'; k++) step(c, course, '');
          if (c.st === 'out' && off) { d = ''; i--; if (src.log[i].t < t) { d = src.log[i].d; i++; } }
        }
        if (d) { cl.push({ t, d }); last = t; }
        step(run, course, d);
      }
      const ch = hopsOf({ seed, mode: 'match', log: cl, cv: 2 }), sc = copyScore(src.hops, ch);
      copies.push({ off, n: src.hops.length, s: sc });
      if (!isCopy(sc) && src.hops.length >= COPY.run) (globalThis.__miss ||= []).push([off, src.hops.length, ch.length, sc.row, +sc.shared.toFixed(2)]);
    }
  }
  const mx = k => Math.max(...pairs.map(p => p[k]));
  console.log(`THE COPYCAT — the line: ${COPY.run} in a row alike, or ${COPY.share * 100} % of ${COPY.min}+`);
  console.log(`honest pairs: ${pairs.length} — the longest alike ${mx('row')}, the most shared ${(mx('shared') * 100).toFixed(1)} % (of ${pairs.filter(p => p.m >= COPY.min).length} with ${COPY.min}+ hops) · flagged ${pairs.filter(isCopy).length}`);
  for (const off of [0, 1, 2]) { const c = copies.filter(x => x.off === off && x.n >= COPY.run); console.log(`copies ±${off}: ${c.length} — flagged ${c.filter(x => isCopy(x.s)).length} · the shortest alike ${Math.min(...c.map(x => x.s.row))}, the least shared ${(Math.min(...c.map(x => x.s.shared)) * 100).toFixed(1)} %`); }
}
// (the line's floor: how few waits still separate them)
for (const f of [15, 20, 25, 30, 40]) {
  const h = out.humans.filter(r => r.s.w >= f), s = out.scripts.filter(r => r.s.w >= f);
  console.log(`from ${f}: humans judged ${h.length}, max share ${(Math.max(0, ...h.map(share)) * 100).toFixed(1)} % · scripts judged ${s.length} / ${out.scripts.length}, min share ${(Math.min(1, ...s.map(share)) * 100).toFixed(1)} %`);
}
{ const un = out.scripts.filter(r => !r.held); console.log(`scripts NOT held: ${un.length} — the most lanes among them ${Math.max(0, ...un.map(r => r.lanes))} (the waits ${Math.max(0, ...un.map(r => r.s.w))})`);
  const hl = out.humans.filter(r => r.s.w >= HOLD.from); console.log(`humans judged: lanes ${Math.min(...hl.map(r => r.lanes))}–${Math.max(...hl.map(r => r.lanes))}`); }
if (COPYRUN) console.log('copies NOT flagged (the leader\'s hops → the copy\'s hops, alike in a row, shared):', JSON.stringify(globalThis.__miss || []));
