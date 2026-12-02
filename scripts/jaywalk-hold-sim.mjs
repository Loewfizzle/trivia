// JAYWALK — THE HOLD + THE COPYCAT's CALIBRATION (the anti-cheat pass, Nov 28 — docs/jaywalk.md "THE HOLD"): human-like sim players
// (scripts/jaywalk-humans.mjs — five skills) and course-reading scripts, through the REAL engine, on v2 + v1 courses, solo · match · daily.
//   node scripts/jaywalk-hold-sim.mjs [seeds=40] [--copy]   → every bot's waits + its commonest delay's share, held or not; the margins
//   … --endless   (JAYWALK ENDLESS, Dec 2) → COURSE RULES v3: match + daily runs to their OWN out (no cap — THE CEILING the last resort), the
//   five skills + ACE (the sharpest, most cautious human-like player — the longest runs) · the run lengths (lanes · minutes) · `--planner` adds the
//   course-reading planner (bot.js#steadyBot — a SCRIPT that outruns the blackout; slow: ~13 s a run)
import { createCourse } from '../js/games/jaywalk/course.js';
import { createRun, step } from '../js/games/jaywalk/engine.js';
import { MODES, CEILING, shipTick } from '../js/games/jaywalk/tuning.js';
import { steadyBot } from '../js/games/jaywalk/bot.js';
import { holdStats, tooPerfect, HOLD } from '../js/games/jaywalk/hold.js';
import { hopsOf, copyScore, isCopy, COPY } from '../js/games/jaywalk/copycat.js';
import { humanBot, scriptBot, playLog, SKILLS } from './jaywalk-humans.mjs';

const N = Number(process.argv[2]) || 40, COPYRUN = process.argv.includes('--copy'), ENDLESS = process.argv.includes('--endless'), PLANNER = process.argv.includes('--planner');
const TICKS = ENDLESS ? { solo: 60 * 60 * 6, match: CEILING + 1, daily: CEILING + 1 } : { solo: 60 * 60 * 6, match: MODES.match.cap, daily: MODES.daily.cap };
/** ACE (JAYWALK ENDLESS): the sharpest human-like player — elite timing, no hesitation, a long look before every hop (the longest runs) */
const ACE = Object.freeze({ rx: [9, 2.5], an: [0.5, 4, 1.5], tap: [3, 1.5], hes: 0, look: 40, buf: 0.3 });
const SK = ENDLESS ? { ...SKILLS, ace: ACE } : SKILLS;
const CVS = ENDLESS ? [3] : [2, 1], MODES_RUN = ENDLESS ? ['match', 'daily'] : ['solo', 'match', 'daily'];
const LANES = { solo: 450, match: Infinity, daily: Infinity };
const out = { humans: [], scripts: [] };
function one(mode, cv, seed, bot) {
  const run = createRun({ seed, mode, cv }), course = createCourse(seed, { cv });
  const log = playLog(run, course, bot, TICKS[mode], LANES[mode]);
  const s = holdStats({ seed, mode, log, cv });
  return { lanes: run.best, end: run.end, cause: run.cause, ship: !!run.ms, log, s, held: tooPerfect(s) };
}
const t0 = Date.now();
const SCRIPTS = { 'first-safe look 22': { look: 22 }, 'first-safe look 10': { look: 10 }, 'first-safe look 40': { look: 40 }, '+3 ticks': { look: 22, offset: 3 }, '+6 ticks': { look: 22, offset: 6 } };
for (const mode of MODES_RUN) for (const cv of CVS) {
  const seeds = cv >= 2 ? N : Math.ceil(N / 4);
  for (let k = 0; k < seeds; k++) {
    const seed = `${mode === 'daily' ? 'd' : 'g'}hold${cv}x${k}`;
    for (const sk of Object.keys(SK)) { const r = one(mode, cv, seed, humanBot(SK[sk], { seed: `${seed}:${sk}` })); out.humans.push({ mode, cv, sk, ...r, log: undefined }); }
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
if (ENDLESS) {
  // THE RUN LENGTHS on v3 (to the player's own out): lanes + minutes, p50 · p90 · p99 · max, a skill a mode — + who was still in at THE MOTHERSHIP
  const pc = (a, q) => a[Math.min(a.length - 1, Math.floor(q * a.length))], mm = t => `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`;
  console.log('THE RUN LENGTHS (v3, to the out) — lanes p50 · p90 · p99 · max | minutes p50 · p90 · p99 · max | still in at THE MOTHERSHIP | the causes');
  for (const mode of MODES_RUN) for (const sk of Object.keys(SK)) {
    const rs = out.humans.filter(r => r.mode === mode && r.sk === sk), L = rs.map(r => r.lanes).sort((a, b) => a - b), E = rs.map(r => r.end).sort((a, b) => a - b);
    const cz = {}; for (const r of rs) cz[r.cause] = (cz[r.cause] || 0) + 1;
    console.log(`  ${mode.padEnd(5)} ${sk.padEnd(8)} ${[0.5, 0.9, 0.99].map(q => pc(L, q)).join(' · ')} · ${L[L.length - 1]} | ${[0.5, 0.9, 0.99].map(q => mm(pc(E, q))).join(' · ')} · ${mm(E[E.length - 1])} | ${rs.filter(r => r.ship).length} / ${rs.length} (ship ${mm(shipTick(mode, 3))}) | ${JSON.stringify(cz)}`);
  }
  const all = out.humans, best = all.reduce((x, y) => (y.end > x.end ? y : x));
  console.log(`  the LONGEST human-like run: ${best.sk} ${best.mode} — ${best.lanes} lanes, ${mm(best.end)} (${best.cause}) · any at THE CEILING: ${all.filter(r => r.cause === 'cap').length}`);
}
if (PLANNER) {
  // THE PLANNER (bot.js#steadyBot): a course-reading SCRIPT with a long horizon — the one bot that outruns the blackout at its full pace
  const P = [];
  for (let k = 0; k < Math.min(N, 6); k++) for (const mode of MODES_RUN) { const seed = `${mode === 'daily' ? 'd' : 'g'}plan${k}`; const r = one(mode, ENDLESS ? 3 : 2, seed, steadyBot({ seed })); P.push({ mode, ...r }); }
  for (const r of P) console.log(`  PLANNER ${r.mode} — ${r.lanes} lanes · ${(r.end / 3600).toFixed(2)} min · ${r.cause} · waits ${r.s.w} · share ${r.s.w ? (r.s.m / r.s.w * 100).toFixed(1) : '—'} % · held ${r.held}`);
}
const hq = out.humans.filter(r => r.s.w >= HOLD.from), sq = out.scripts.filter(r => r.s.w >= HOLD.from);
console.log(`humans: ${out.humans.length} runs, ${out.humans.filter(r => r.held).length} held — the highest share ${(Math.max(...hq.map(share)) * 100).toFixed(1)} % (${hq.length} long enough to judge)`);
console.log(`scripts: ${out.scripts.filter(r => r.held).length} / ${out.scripts.length} held (${sq.length} long enough) — the lowest share ${(Math.min(...sq.map(share)) * 100).toFixed(1)} %; short of ${HOLD.from} waits: ${out.scripts.filter(r => r.s.w < HOLD.from).map(r => `${r.name} ${r.mode} ${r.lanes}L/${r.s.w}w`).join(', ') || 'none'}`);

if (COPYRUN) {
  // THE COPYCAT: on ONE course, every pair of human-like players (the same skill — near-twins — and across skills) vs a copy of one of them
  const pairs = [], copies = [], CV = ENDLESS ? 3 : 2;
  for (let k = 0; k < N; k++) {
    const seed = `gcopy${k}`, logs = [];
    for (const sk of Object.keys(SK)) for (let rep = 0; rep < 2; rep++) {
      const run = createRun({ seed, mode: 'match', cv: CV }), course = createCourse(seed, { cv: CV });
      const log = playLog(run, course, humanBot(SK[sk], { seed: `${seed}:${sk}:${rep}` }), TICKS.match);
      logs.push({ sk, log, hops: hopsOf({ seed, mode: 'match', log, cv: CV }) });
    }
    for (let i = 0; i < logs.length; i++) for (let j = i + 1; j < logs.length; j++) pairs.push(copyScore(logs[i].hops, logs[j].hops));
    // the copies: THE LEADER's log (the room's longest run) with each hop moved by up to ±off ticks — a move kept only where the copy's own
    // replay still lives through it (a copier's client checks: a copy that dies is no threat) — then two hops of its own at the end
    const src = logs.reduce((x, y) => (y.hops.length > x.hops.length ? y : x));
    for (const off of [0, 1, 2]) {
      const run = createRun({ seed, mode: 'match', cv: CV }), course = createCourse(seed, { cv: CV }), cl = [];
      let i = 0, last = -9;
      for (let t = 0; t < TICKS.match && run.st !== 'out' && run.st !== 'taken'; t++) {
        let d = '';
        if (i < src.log.length && src.log[i].t + (off ? ((i * 7919) % (2 * off + 1)) - off : 0) <= t && t - last >= 2) {
          d = src.log[i].d; i++;
          const c = { ...run, near: { ...run.near }, took: { ...run.took }, sp: [] }; step(c, course, d); for (let k = 0; k < 14 && c.st !== 'out'; k++) step(c, course, '');
          if (c.st === 'out' && off) { d = ''; i--; if (src.log[i].t < t) { d = src.log[i].d; i++; } }
        }
        if (d) { cl.push({ t, d }); last = t; }
        step(run, course, d);
      }
      const ch = hopsOf({ seed, mode: 'match', log: cl, cv: CV }), sc = copyScore(src.hops, ch);
      copies.push({ off, n: src.hops.length, s: sc });
      if (!isCopy(sc) && src.hops.length >= COPY.run) (globalThis.__miss ||= []).push([off, src.hops.length, ch.length, sc.row, +sc.shared.toFixed(2)]);
    }
  }
  const mx = k => Math.max(...pairs.map(p => p[k]));
  console.log(`THE COPYCAT — the line: ${COPY.run} in a row alike, or ${COPY.share * 100} % of ${COPY.min}+`);
  console.log(`honest pairs: ${pairs.length} — the longest alike ${mx('row')}, the most shared ${(mx('shared') * 100).toFixed(1)} % (of ${pairs.filter(p => p.m >= COPY.min).length} with ${COPY.min}+ hops) · flagged ${pairs.filter(isCopy).length}`);
  // (JAYWALK ENDLESS: the share line only judges a pair of COPY.min+ hops — the most shared among THOSE is the margin that matters)
  { const big = pairs.filter(p => p.m >= COPY.min).map(p => p.shared).sort((a, b) => b - a); console.log(`  the share line's margin — among the ${big.length} pairs of ${COPY.min}+ hops: the most shared ${((big[0] || 0) * 100).toFixed(1)} % · the 2nd ${((big[1] || 0) * 100).toFixed(1)} % · p99 ${((big[Math.floor(big.length / 100)] || 0) * 100).toFixed(1)} % (the line ${COPY.share * 100} %)`); }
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
