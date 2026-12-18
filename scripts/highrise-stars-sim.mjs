// HIGH RISE — FUN PASS B: THE STARS' SIMS (docs/highrise.md "THREE STARS"; the owner: docs/games/plan.md "HIGH RISE — FUN PASS B"). THE SIMS SET THE
// TIERS: the daily's players play every star row (each twist's) through the REAL engine, and every goal's hit rate is measured — EASY ≈ 80 %,
// MEDIUM ≈ 40 %, HARD ≈ 10 %, per goal, per twist (a goal out of its band on a twist is `skip`ped there: stars.js#GOALS).
// THE DAILY'S PLAYERS (fitted to the REAL counted endless runs — the nightly backup of Dec 17, 85 runs: floors p10 · p25 · p50 · p75 · p90 = 33 · 78 ·
// 115 · 138 · 161, perfects 17 · 62 · 86 · 105 · 125, the longest streak 5 · 9 · 12 · 17 · 20): a run is a GOOD DAY 85 % of the time (a gaussian
// tapper σ = 26 ms × e^(0.12 z)) or a BAD ONE 15 % (σ 50 ms — the real p10 of 33 floors) — the model's own endless runs: 42 · 81 · 110 · 135 · 159
// floors, perfects 24 · 58 · 83 · 105 · 126, the streak 5 · 9 · 13 · 19 · 26.
//   node scripts/highrise-stars-sim.mjs [runs a row = 3000]             every goal × every star row (+ each bot alone: sloppy · casual · good · near)
//   node scripts/highrise-stars-sim.mjs --real <dly.json.gz>           the twist-free goals on the REAL runs whose legs the backup still has (replayed)
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createRun, stepTo, tap, isOver, resultOf } from '../js/games/highrise/engine.js';
import { gaussBot, BOTS } from '../js/games/highrise/bot.js';
import { GOALS, TIERS, goalMet, statsOf } from '../js/games/highrise/stars.js';
import { TWISTS } from '../js/games/highrise/rules.js';
import { rngFrom, hashString } from '../js/core/rng.js';

/** THE BANDS a goal's rate must sit in on every twist it can be drawn on (`tests/highrise-stars.test.mjs` holds them at fewer runs) */
export const BANDS = Object.freeze([[0.70, 0.92], [0.30, 0.55], [0.05, 0.18]]);
export const STAR_ROWS = Object.freeze(Object.entries(TWISTS).map(([tw, rs]) => ({ tw, rs })));

/** one bot run on row `rs` (mode daily — no hold) → its star numbers */
export function botStats(rs, sigma, seed) {
  const run = createRun({ seed, mode: 'daily', rules: rs }), bot = gaussBot({ sigmaMs: sigma, seed }), ev = [];
  while (!isOver(run)) { stepTo(run, run.s0, ev); if (run.st !== 'slide') break; if (!tap(run, bot(run), ev)) break; }
  return statsOf(ev, run.R, resultOf(run));
}
/** THE DAILY'S PLAYERS: `n` runs on row `rs` → their star numbers */
export function population(rs, n, tag = 'p') {
  const r = rngFrom(hashString(`hrstars:mix:${rs}:${tag}`));
  const gauss = () => { let u = r(); if (u < 1e-12) u = 1e-12; return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
  const out = [];
  for (let i = 0; i < n; i++) { const z = gauss(), bad = r() < 0.15; out.push(botStats(rs, bad ? 50 : 26 * Math.exp(0.12 * z), `${tag}${rs}${i}`)); }
  return out;
}
/** the goals a twist's day can draw (its own + every plain one not skipped there) */
export const goalsFor = tw => GOALS.filter(g => (g.tw ? g.tw === tw : g.skip !== tw));
export const rateOf = (g, S) => S.filter(s => goalMet(g, s)).length / S.length;

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].split(/[\\/]/).pop());
const pc = v => `${Math.round(v * 100)} %`;
if (isMain && process.argv.includes('--real')) {
  // THE REAL RUNS: every COUNTED HIGH RISE daily run in a nightly backup (no `x` mark, not refused) — the judge's own numbers on its record (the
  // floors, the perfects, the longest streak); the day's seed is THE DAILY SECRET's (never in a backup), so the checks a replay needs stay the sims'
  const file = process.argv[process.argv.indexOf('--real') + 1], D = JSON.parse(gunzipSync(readFileSync(file)).toString()), H = (D.dly || D).highrise || {};
  const S = [];
  for (const [day, d] of Object.entries(H)) {
    if (!d || !d.p || day < 'd20261203') continue;   // (ENDLESS — the days before it ended on floor 200)
    for (const [pid, rec] of Object.entries(d.p)) if (rec && rec.f != null && !rec.bad && !(d.x && d.x[pid])) S.push({ floor: rec.f, perfects: rec.p, maxStreak: rec.ms });
  }
  console.log(`THE REAL RUNS (${S.length} counted endless runs) — the goals a record can answer (floor · perfects · the longest streak; endless rows — no comeback, no twist):`);
  for (const g of GOALS.filter(x => /floor|streak|perf/.test(x.k))) console.log(`| ${TIERS[g.tier]} | ${g.w} | ${pc(rateOf(g, S))} |`);
} else if (isMain) {
  const n = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 3000;
  console.log(`HIGH RISE THREE STARS — THE DAILY'S PLAYERS · ${n} runs a twist (mode daily, endless, no hold) — each goal's hit rate (✓ = in its tier's band ${BANDS.map(b => `${pc(b[0])}–${pc(b[1])}`).join(' / ')})`);
  const P = Object.fromEntries(STAR_ROWS.map(({ tw, rs }) => [tw, population(rs, n)]));
  console.log(`| tier | goal | ${STAR_ROWS.map(r => r.tw).join(' | ')} |`);
  console.log(`| --- | --- | ${STAR_ROWS.map(() => '---').join(' | ')} |`);
  for (const g of GOALS) {
    const cells = STAR_ROWS.map(({ tw }) => { if (g.tw ? g.tw !== tw : g.skip === tw) return '—'; const v = rateOf(g, P[tw]), [lo, hi] = BANDS[g.tier]; return `${pc(v)} ${v >= lo && v <= hi ? '✓' : '✗'}`; });
    console.log(`| ${TIERS[g.tier]} | ${g.w}${g.tw ? ` (${g.tw})` : ''} | ${cells.join(' | ')} |`);
  }
  console.log(`\nEACH BOT ALONE (${Math.min(n, 1000)} runs a twist) — the share of its runs that earn each tier's star on an average day (the tier's goals averaged):`);
  console.log(`| bot | ${STAR_ROWS.map(r => `${r.tw} E · M · H`).join(' | ')} |`);
  console.log(`| --- | ${STAR_ROWS.map(() => '---').join(' | ')} |`);
  for (const [name, sigma] of [...Object.entries(BOTS), ['THE DAILY\'S PLAYERS', 0]]) {
    const cells = STAR_ROWS.map(({ tw, rs }) => {
      const S = sigma ? Array.from({ length: Math.min(n, 1000) }, (_, i) => botStats(rs, sigma, `b${name}${rs}${i}`)) : P[tw];
      return [0, 1, 2].map(t => { const gs = goalsFor(tw).filter(g => g.tier === t); return pc(gs.reduce((a, g) => a + rateOf(g, S), 0) / gs.length); }).join(' · ');
    });
    console.log(`| ${name}${sigma ? ` σ ${sigma}` : ''} | ${cells.join(' | ')} |`);
  }
}
