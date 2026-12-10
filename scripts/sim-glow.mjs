// GLOW WORDS — THE HONEST BOTS (DAILY A — docs/glow.md "THE HOLD's BARS" + "THE POINTS CURVE"): human-paced players on N daily grids → their
// words, points, DAILY POINTS and THE HOLD's measures; + two cheats (a pasted solver, a paced solver) that THE HOLD must catch.
//   node scripts/sim-glow.mjs [days=365]
// A bot: for each word it knows (a share by length — a long word is rarer to see), in a seeded random order, a THINK (a seeded draw around its
// mean) + the SWIPE (SWIPE_MS a tile + a lift) — until the 80 s run out. Nothing here is the server's: it only feeds THE HOLD's bars + the docs.
import { buildDay, solve, rngOf } from '../api/_lib/glow.js';
import { scoreRun, judgeWords, HOLD } from '../api/_lib/glow-run.js';
import { packWord, RUN_MS, glowParts, capOf } from '../js/games/glow/rules.js';
import { dailyPoints } from '../js/core/daily-points.js';

const DAYS = Number(process.argv[2]) || 365;
const BOTS = {
  casual: { think: 5200, know: [0.4, 0.3, 0.15, 0.06, 0.02] },
  good: { think: 3000, know: [0.6, 0.5, 0.3, 0.15, 0.06] },
  great: { think: 1900, know: [0.8, 0.7, 0.5, 0.3, 0.15] },
  ace: { think: 1250, know: [0.95, 0.9, 0.75, 0.5, 0.3] },
};
const SWIPE_MS = 150, LIFT_MS = 180;
const knowOf = (b, len) => b.know[Math.min(4, Math.max(0, len - 3 - (len > 4 ? 1 : 0)))];
/** a run as the phone would log it → a proof node (one word a chunk, `at` = found + 400 ms) */
function play(D, words, bot, rnd, go) {
  const list = [...words.entries()].filter(([w]) => rnd() < knowOf(bot, w.length));
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  const c = {};
  let t = 0, k = 0;
  for (const [w, path] of list) {
    t += Math.round(bot.think * (0.35 + 1.3 * rnd())) + path.length * SWIPE_MS + LIFT_MS;
    if (t > RUN_MS) break;
    c[k++] = { s: packWord(w, path, t), at: go + t + 400 };
  }
  return { go, z: go + RUN_MS + 30_000, c };
}
function cheat(words, gap, go) {
  const c = {};
  let t = 300, k = 0;
  for (const [w, path] of words) { if (t > RUN_MS) break; c[k++] = { s: packWord(w, path, t), at: go + t + 300 }; t += gap; }
  return { go, z: go + RUN_MS + 30_000, c };
}
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const out = {};
const caps = [], pps = [], nws = [];
const go = 1_800_000_000_000;
for (let d = 0; d < DAYS; d++) {
  const seed = (d * 2654435761 + 12345) >>> 0, D = buildDay(seed), words = solve(D.g);
  caps.push(capOf(D.pp)); pps.push(D.pp); nws.push(D.nw);
  for (const [name, bot] of Object.entries(BOTS)) {
    const rnd = rngOf(`bot:${name}:${d}`), node = play(D, words, bot, rnd, go), r = scoreRun({ day: D, go, z: node.z, node });
    const o = out[name] || (out[name] = { n: [], p: [], pts: [], held: 0, why: {}, win: [], fast: [] });
    o.n.push(r.n); o.p.push(r.p); o.pts.push(dailyPoints('glow', r.s));
    if (r.hh) { o.held++; o.why[r.hy] = (o.why[r.hy] || 0) + 1; }
    const { ok } = judgeWords({ grid: D.g, go, z: node.z, node }), ts = ok.map(x => x.t).sort((a, b) => a - b);
    let w = 0; for (let i = 0, j = 0; i < ts.length; i++) { while (ts[i] - ts[j] > HOLD.RATE_MS) j++; w = Math.max(w, i - j + 1); }
    const by = ok.slice().sort((a, b) => a.t - b.t); let f = 0; for (let i = 1; i < by.length; i++) if (by[i].t - by[i - 1].t < by[i].path.length * HOLD.SWIPE_TILE_MS + HOLD.LIFT_MS) f++;
    o.win.push(w); o.fast.push(f);
    void glowParts;
  }
  for (const [name, gap] of [['solver (150 ms)', 150], ['solver (700 ms)', 700], ['solver (1.1 s)', 1100], ['solver (1.6 s)', 1600]]) {
    const node = cheat([...words.entries()], gap, go), r = scoreRun({ day: D, go, z: node.z, node });
    const o = out[name] || (out[name] = { n: [], p: [], pts: [], held: 0, why: {}, win: [], fast: [] });
    o.n.push(r.n); o.p.push(r.p); o.pts.push(dailyPoints('glow', r.s));
    if (r.hh) { o.held++; o.why[r.hy] = (o.why[r.hy] || 0) + 1; }
  }
}
console.log(`${DAYS} grids · words p10 ${q(nws, 0.1)} median ${q(nws, 0.5)} p90 ${q(nws, 0.9)} · possible points p10 ${q(pps, 0.1)} median ${q(pps, 0.5)} p90 ${q(pps, 0.9)} · THE CAP (CAP_SHARE) p10 ${q(caps, 0.1)} median ${q(caps, 0.5)} p90 ${q(caps, 0.9)} points`);
console.log(`THE HOLD: ${JSON.stringify(HOLD)}`);
for (const [name, o] of Object.entries(out)) {
  console.log(`${name.padEnd(16)} words p10 ${q(o.n, 0.1)} · median ${q(o.n, 0.5)} · p90 ${q(o.n, 0.9)} · max ${Math.max(...o.n)} | points median ${q(o.p, 0.5)} | DAILY POINTS p10 ${q(o.pts, 0.1)} median ${q(o.pts, 0.5)} p90 ${q(o.pts, 0.9)} | HELD ${o.held} / ${DAYS} ${JSON.stringify(o.why)}${o.win.length && !name.startsWith('solver') ? ` | in ${HOLD.RATE_MS / 1000} s: max ${Math.max(...o.win)} words · too-fast swipes max ${Math.max(...o.fast)}` : ''}`);
}
