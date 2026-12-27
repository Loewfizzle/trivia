// BOT BLITZ — THE HUNT REPORT (P3B; docs/botblitz.md "THE AUTOPILOT"): what the game is TUNED with. Whole runs of the real rules, on random courses, by the human-like player (bot.js#createHuman), one that dodges
// everything and one that never dodges: how long they live, what ends them, how often something dangerous is near, how many pairs are obvious. Pure Node, nothing drawn; shared out over worker threads.
//   node scripts/botblitz-hunt.mjs [--runs 500] [--dir <another copy's js/games/botblitz>] [--only human,BEN] (each of the two in his five ways of pressing RAMPAGE, P4F + P4G: never · at once · at a crowd of 60 · saved from 1:15 on for THE HORDE · saved from 3:00 on for THE BOSS's open core; --only "BEN boss" = one of them) [--threads 8] [--times 3] (his army three times as big at 2:00: how much longer he lives) [--orders 10] (the order of events of so many runs) [--shuffle 2000] (P4C: what opens the shuffle, how often each order comes)
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { cpus } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const BENS = { noise: 0.5, late: 5, blind: 0, rate: 150 };
// (P4F: a fourth entry = how he presses RAMPAGE, bot.js#createPress; the others press like 'crowd')
const WHO = [...[['BEN', BENS], ['human', {}]].flatMap(([n, p]) => ['never', 'once', 'crowd', 'horde', 'boss'].map(way => [`${n} ${way}`, p, null, way])), ['dodges all', { blind: 0, late: 0 }], ['never dodges', { blind: 10 }],
  // (P3F: BEN plays up to THE BOSS, the human-like one fights him)
  ['human vs BOSS', { noise: 0.5, late: 5, blind: 0, rate: 150 }, {}]];
export const MIN = [0, 3600, 5400, 7200, 10800, 14400], CLOCK = ['0:00', '1:00', '1:30', '2:00', '3:00', '4:00'];
const slot = t => { let j = 0; while (j < 5 && t >= MIN[j + 1]) j++; return j; };

/** THE ORDER OF EVENTS of `n` of BEN's runs (P4B: shuffled runs), + how much two runs differ: the steps it takes to turn one order into the other, as a share of the longer one (0 % = the same run). From the shuffled sectors on; every run as far as THE BOSS */
async function orders(n, dir) {
  const [E, K, B, C] = await Promise.all(['engine', 'tuning', 'bot', 'course'].map(f => import(pathToFileURL(`${dir}/${f}.js`).href))), from = C.firstOf(2), to = C.firstOf(C.BOSS_K), clock = t => `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`;
  const what = b => (b.plan === 'T' ? 'ship' : b.danger === 'U' ? 'UFO' : b.plan === 'm' ? 'MINIGUN + brute' : b.plan === 'o' ? 'POD + brute' : b.av ? 'AVALANCHE' : b.plan === 'H' ? 'WALL' : b.plan === 'O' ? 'MEGA BOT' : b.plan === 'W' ? 'rock storm' : b.plan === 'Q' ? 'THE BOSS' : null);
  const course = seed => { const L = []; for (let i = from; i < to; i++) { const w = what(C.planAt(seed, i)); if (w && w !== 'ship') L.push(w); } return L; };
  const far = (a, b) => { let p = b.map((_, j) => j + 1); p.unshift(0); a.forEach((x, i) => { const q = [i + 1]; b.forEach((y, j) => q.push(Math.min(p[j + 1] + 1, q[j] + 1, p[j] + (x === y ? 0 : 1)))); p = q; }); return p[b.length] / Math.max(a.length, b.length); };
  for (let r = 0; r < n; r++) { const run = E.createRun({ seed: `hunt-${r}` }), h = B.createHuman({ who: '', ...WHO[0][1] }), L = []; let seen = 11; while (!E.isOver(run) && run.t < 60 * 900) { E.steer(run, h(run)); E.step(run); while (C.lineOf(seen) - 26000 < run.y) { const w = what(C.planAt(run.seed, seen++)); if (w) L.push(w === 'ship' ? '|' : `${clock(run.t)} ${w}`); } } console.log(`run ${r + 1} (ends at ${clock(run.t)}): ${L.join(' · ').replace(/ · \| · /g, ' | ')}`); }
  const M = Array.from({ length: 60 }, (_, i) => course(`hunt-${i}`)), D = []; for (let i = 0; i < 60; i++) for (let j = 0; j < i; j++) D.push(far(M[i], M[j])); D.sort((a, b) => a - b);
  console.log(`two runs differ from 1:04 to THE BOSS by ${Math.round(100 * D[D.length >> 1])} % (median of ${D.length} pairs of 60 runs; the nearest two ${Math.round(100 * D[0])} %, the furthest ${Math.round(100 * D[D.length - 1])} %) · ${new Set(M.map(String)).size} different orders in 60 runs`);
}

function play(E, K, B, C, w, r, times = 1) {
  const run = E.createRun({ seed: `hunt-${r}` }), h = B.createHuman({ who: '', ...WHO[w][1] }), h2 = WHO[w][2] ? B.createHuman({ who: '', ...WHO[w][2] }) : null, thumb = B.createPress && WHO[w][3] !== 'never' ? B.createPress(WHO[w][3] || 'crowd') : null, o = { grp: { 1: [0, 0, 0, 0, 0, 0, 0], 4: [0, 0, 0, 0, 0, 0, 0] }, np: [0, 0, 0, 0], hd: null, pr: 0, prB: 0, prC: 0, rt: 0, rtOn: 0, sec: [0, 0, 0, 0, 0, 0, 0, 0], t: 0, by: 0, tail: 0, near: 0, live: 0, gap: 0, pairs: MIN.map(() => [0, 0, 0, 0, 0]), rel: MIN.map(() => []), loss: {}, mega: 0, pods: 0, rain: [], ufo: [0, 0, 0, 0, 0, 0], stole: [], br: {}, reach: {}, guns: {}, first: 0, score: 0, top: 0, peak: 0, cracks: 0, mends: 0, crackBy: {}, late: 0, walls: [], wt: 0, at: [], saves: 0, savedBy: {} }; let W = null;
  const back = new Int32Array(180), ev = [], G = new Map(); let calm = 0, seen = -1, rained = 0, from = 0; const met = new Map();
  while (!E.isOver(run) && run.t < 60 * 900) {
    if (run.t && run.t % 3600 === 0) { if (run.t === 7200 && times > 1) run.count = Math.min(K.COUNT_MAX, run.count * times); o.at.push(run.count); }
    back[run.t % 180] = run.count; E.steer(run, (h2 && run.boss ? h2 : h)(run)); ev.length = 0;
    if (thumb && thumb(run) && E.press(run, ev)) { o.pr++; if (run.boss && run.boss.ph < 5) { o.prB++; if (run.boss.ph === 2) o.prC++; } }
    E.step(run, ev); if (run.rt > 0) { o.rt++; if (E.aimOf(run) || (run.boss && run.m && run.boss.ph < 3)) o.rtOn++; }
    // (GREEN + PINK, P4F: every group the army shot at, by how it ended: shot dead before it touched anybody, or not)
    for (const T of run.things) if ((T.k === K.BLOB || T.k === K.ROGUES) && !(run.sp === K.MEGA)) { let g = G.get(T.id); if (!g) G.set(T.id, g = { k: T.k, m: T.m, shot: 0, got: 0, dead: 0, f: 0 }); if (!T.got && T.y > run.y && T.y - run.y <= K.RANGE && Math.abs(T.x - run.cx) <= T.w) g.f++; if (run.rt > 0) g.r = 1; if (T.got) g.got = 1; else if (T.hp < T.m) g.shot = 1; }
    for (const e of ev) if (e.k === 'down' && G.has(e.id) && run.sp !== K.MEGA) { const g = G.get(e.id); g.shot = 1; if (!g.got) g.dead = 1; }
    const s = E.speedAt(run.y), R = E.nextRow(run), lit = R && E.isLit(run, R); let danger = false, pull = !!run.dk || lit;
    for (const T of run.things) {
      const f = T.y - run.y; if (T.st >= 9 || f < -1500) continue;
      if (T.k === K.POD || T.k === K.STRAY) { if (f < 14400) pull = true; continue; }
      const v = T.k === K.ROCK || T.k === K.STEEL ? K.ROCK_V : T.k === K.ROGUES ? K.RO.v : 0;
      if (T.k === K.UFO || T.k === K.BRUTE ? T.st > 0 : f < (s + v) * 120) danger = true;
      // (each brute by what the army had when he came into reach — or got while he was there)
      if (T.k === K.BRUTE && T.st && !T.g) { const w = run.sp === K.ROCKETS ? 'rockets' : run.sp === K.ARC ? 'arc' : run.mini > 0 ? 'minigun' : run.sp === K.MEGA ? 'mega' : 'none', m = met.get(T.id); if (!m) met.set(T.id, { w, t: run.t, end: 0 }); else if (m.w === 'none' && w !== 'none' && run.t - m.t < 40) m.w = w; }
    }
    // THE WALL (P3G): which rock he opened it with, what it took — and whether it was the end (the last thing that hit him before he fell, within 4 s of it)
    if (W && (run.things.every(T => !T.r || T.k !== K.ROCK || T.y - run.y < -1200))) { W.lost = Math.max(0, W.from - run.count) / Math.max(1, W.from); o.walls.push(W); W = null; }
    if (!run.dk) { o.live++; if (danger) o.near++; } if (danger || pull) calm = 0; else o.gap = Math.max(o.gap, ++calm);
    if (lit && R.i !== seen) {
      seen = R.i; const P = C.planAt(run.seed, R.i); o.rel[slot(run.t)].push(run.count / P.e);
      if (R.l.op !== K.GUN && R.r.op !== K.GUN) { const a = B.worth(run, R, R.l), b = B.worth(run, R, R.r), q = o.pairs[slot(run.t)], ops = [R.l.op, R.r.op].sort(); q[0]++; if (Math.min(a, b) < 1 || Math.max(a, b) > 2 * Math.min(a, b)) q[1]++; if (Math.min(a, b) < 1) q[2]++; if (ops[0] === K.SUB && ops[1] === K.DIV) { q[3]++; if ((R.l.op === K.SUB ? a : b) > (R.l.op === K.SUB ? b : a)) q[4]++; } }
    }
    // (while a special runs: is an enemy — not a rock — within its range?)
    if (!run.dk) { const w = run.sp === K.ROCKETS ? 'rockets' : run.sp === K.ARC ? 'arc' : run.mini > 0 && !run.sp ? 'minigun' : ''; if (w) { const q = o.reach[w] || (o.reach[w] = [0, 0]); q[1]++; if (run.things.some(T => K.isEnemy(T.k) && E.isTarget(T) && T.y - run.y > -300 && T.y - run.y < K.RANGE)) q[0]++; } }
    for (const e of ev) {
      if (e.k === 'wall') W = { from: run.count, best: 0, open: 0, cr: 0, end: 0 }; else if (W && e.k === 'down' && e.through) { W.open = 1; W.best = e.through === 2 ? 1 : 0; } else if (W && e.k === 'crack' && e.by === K.BY + K.ROCK) { W.cr = 1; o.wt = run.t; } else if (e.k === 'out' && W && e.by === K.BY + K.ROCK) { W.end = 1; }
      // THE HORDE (P4G): what he had before + after it, which half most of its rows met him on, was it pressed away
      if (e.k === 'told') o.hd = { n: run.count, at: run.t, thick: 0, better: e.s * (Math.abs(e.a - e.b) > e.c ? -1 : 1), on: 0, pr: 0, end: 0 }; else if (e.k === 'row') { o.hd.on += (e.right ? 1 : -1) === o.hd.better ? 1 : 0; o.hd.thick += e.free ? 1 : 0; if (run.rt > 0) o.hd.pr = 1; } else if (e.k === 'hordeover') o.hd.end = run.count;
      // THE BOSS (P3F): how he was met, how it ended
      if (e.k === 'boss') o.boss = { at: run.t, army: run.count, cr: o.fix || run.cr, sh: run.sp === K.SHIELD || !!o.pod, win: 0, away: 0, end: 0, C: 0 }; else if (!run.boss && run.bd && e.k === 'special' && e.s === K.SHIELD) o.pod = 1; else if (!run.boss && run.bd && e.k === 'repair') o.fix = 1;
      if (e.k === 'bossdown') { o.boss.win = run.boss.t; o.boss.end = run.count; } else if (e.k === 'away') { o.boss.away = 1; o.boss.end = run.count; o.boss.C = run.boss.C; }
      if (e.k === 'blast') { o.ufo[0]++; if (e.from > e.to) o.ufo[1]++; if (e.him) o.ufo[2]++; } else if (e.k === 'swoop') o.ufo[3]++;
      if (e.k === 'down' && e.kind === K.UFO) o.ufo[4]++; if (e.k === 'gone' && e.kind === K.UFO) { o.ufo[5]++; o.stole.push(e.n); }
      if (e.k === 'down' && e.kind === K.BRUTE && met.has(e.id)) met.get(e.id).end = run.t; if (e.k === 'trample' && met.has(e.id)) met.get(e.id).hit = 1 + (e.him || 0);
      if (e.k === 'special' && e.s === K.MEGA) { o.mega++; if (!o.first) o.first = run.t; rained = 0; from = C.planAt(run.seed, E.nextRow(run) ? E.nextRow(run).i : run.next - 1).e; }
      else if ((e.k === 'crush' || e.k === 'down') && e.rain) rained += e.rain; else if (e.k === 'unmega') o.rain.push(100 * rained / Math.max(1, from));
      else if (e.k === 'save') o.savedBy[e.by] = (o.savedBy[e.by] || 0) + 1; else if (e.k === 'crack') o.crackBy[e.by] = (o.crackBy[e.by] || 0) + 1; else if (e.k === 'out') o.by = e.by; else if (['trade', 'crash', 'lift', 'blast', 'trample', 'slice'].includes(e.k)) o.loss[e.kind] = (o.loss[e.kind] || 0) + (e.from - e.to) / Math.max(1, e.from);
    }
    if (run.t % 60 === 0) for (const T of run.things) if (T.k === K.POD && T.v === K.MEGA && !T.met) { T.met = 1; o.pods++; }
  }
  for (const g of G.values()) { const q = o.grp[g.k]; if (g.shot && (g.dead || g.got)) { q[0]++; if (g.dead) q[1]++; if (g.m >= 60) { q[2]++; if (g.dead) q[3]++; } } else if (g.got) q[4]++; if (g.f > 0 && (g.dead || g.got)) { q[5]++; if (g.dead) q[6]++; if (!g.r) { const j = g.k === 4 ? 2 : 0; o.np[j]++; if (g.dead) o.np[j + 1]++; } } }
  if (W) { W.lost = Math.max(0, W.from - run.count) / Math.max(1, W.from); o.walls.push(W); }
  for (const m of met.values()) (o.br[m.w] || (o.br[m.w] = [])).push([m.end ? m.end - m.t : 0, m.hit || 0]);
  o.t = run.t; o.tail = run.t > 180 ? back[run.t % 180] : 0; o.score = E.scoreOf(run); o.top = run.peak >= K.COUNT_MAX ? 1 : 0; o.peak = run.peak; o.cracks = run.cracks; o.mends = run.mends; o.saves = run.saves || 0; o.opens = C.handAt(run.seed, 2, 'O')[0][0]; return o;
}

if (!isMainThread) {
  const { dir, jobs, times } = workerData, [E, K, B, C] = await Promise.all(['engine', 'tuning', 'bot', 'course'].map(f => import(pathToFileURL(`${dir}/${f}.js`).href)));
  parentPort.postMessage(jobs.map(([w, r]) => [w, play(E, K, B, C, w, r, times)]));
} else {
  const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; };
  const RUNS = Number(opt('runs', 500)), N = Number(opt('threads', Math.max(1, cpus().length >> 1))), only = opt('only', null), times = Number(opt('times', 1)), dir = resolve(opt('dir', 'js/games/botblitz')), jobs = Array.from({ length: N }, () => []); let k = 0;
  WHO.forEach(([n], w) => { if (!only || only.split(',').some(x => n === x || n.startsWith(`${x} `))) for (let r = 0; r < RUNS; r++) jobs[k++ % N].push([w, r]); });
  if (opt('shuffle', 0)) {
    const { handAt } = await import(pathToFileURL(`${dir}/course.js`).href), n = Number(opt('shuffle', 2000)), one = {}, three = {}; for (let s = 0; s < n; s++) { const L = handAt(`shuffle-${s}`, 2, 'O').flat(); one[L[0]] = (one[L[0]] || 0) + 1; const t = L.slice(0, 3).join(' '); three[t] = (three[t] || 0) + 1; }
    const list = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([i, v]) => `${i} ${(100 * v / n).toFixed(1)} %`).join(' · '); console.log(`${n} seeds. The first big thing (U THE UFO · g a gun + its brute · A THE AVALANCHE · H THE WALL · O MEGA BOT): ${list(one)}\nthe first three, ${Object.keys(three).length} orders: ${list(three)}`); process.exit(0);
  }
  if (opt('orders', 0)) { await orders(Number(opt('orders', 10)), dir); process.exit(0); }
  const got = WHO.map(() => []); await Promise.all(jobs.filter(j => j.length).map(j => new Promise((ok, no) => { const W = new Worker(fileURLToPath(import.meta.url), { workerData: { dir, jobs: j, times } }); W.on('message', L => { for (const [w, o] of L) got[w].push(o); ok(); }); W.on('error', no); })));
  const q = (L, p) => (L.length ? [...L].sort((a, b) => a - b)[Math.min(L.length - 1, Math.floor(L.length * p))] : 0), sum = L => L.reduce((a, b) => a + b, 0), pc = (a, b) => `${(100 * a / Math.max(1, b)).toFixed(0)} %`;
  const clock = t => `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`, by = { 0: 'alive', 2: '−', 4: '÷', 11: 'jelly', 12: 'UFO', 13: 'brute', 14: 'magenta', 15: 'rock', 18: 'laser', 19: 'steel', 20: 'BOSS' }, kind = i => by[Number(i) + 10] || i;
  WHO.forEach(([name], w) => {
    const L = got[w]; if (!L.length) return; const T = L.map(o => o.t), end = {}, loss = {}; for (const o of L) { end[o.by] = (end[o.by] || 0) + 1; for (const i of Object.keys(o.loss)) loss[i] = (loss[i] || 0) + o.loss[i]; } const all = sum(Object.values(loss));
    console.log(`${name.padEnd(13)} median ${clock(q(T, 0.5))} · middle half ${clock(q(T, 0.25))} – ${clock(q(T, 0.75))} · top 5 % ${clock(q(T, 0.95))} · dead before 1:00 ${pc(T.filter(t => t < 3600).length, L.length)} · wiped out (60 + bots 3 s before) ${pc(L.filter(o => o.tail >= 60).length, L.length)} · at the most there is ${(100 * sum(L.map(o => o.top)) / L.length).toFixed(1)} % · score ${q(L.map(o => o.score), 0.5)} (top 5 % ${q(L.map(o => o.score), 0.95)}, the best ${Math.max(...L.map(o => o.score))}) · longest ${clock(Math.max(...T))}`);
    console.log(`${''.padEnd(13)} ended by ${Object.entries(end).sort((a, b) => b[1] - a[1]).map(([i, v]) => `${by[i] || i} ${pc(v, L.length)}`).join(' · ')}`);
    // (P4B: the targets of THE BALANCE)
    const F = o => o.t / 60, tens = {}; for (const o of L) { const j = Math.floor(F(o) / 10); tens[j] = (tens[j] || 0) + 1; } const [tj, tn] = Object.entries(tens).sort((a, b) => b[1] - a[1])[0], peak = L.map(o => o.peak), sb = {}; for (const o of L) for (const i of Object.keys(o.savedBy)) sb[i] = (sb[i] || 0) + o.savedBy[i]; const sv = sum(L.map(o => o.saves));
    console.log(`${''.padEnd(13)} * army at 1:00 / 2:00 / 3:00 / 4:00 ${[0, 1, 2, 3].map(j => q(L.filter(o => o.at.length > j).map(o => o.at[j]), 0.5)).join(' / ')} · the biggest ${q(peak, 0.5)} (a quarter under ${q(peak, 0.25)}, over ${q(peak, 0.75)}; past 1,500: ${pc(peak.filter(p => p > 1500).length, L.length)}) · past 4:00 ${pc(T.filter(t => t >= 14400).length, L.length)} · past 6:30 ${pc(T.filter(t => t >= 23400).length, L.length)} · the fullest ten seconds ${clock(tj * 600)}: ${pc(tn, L.length)}`);
    console.log(`${''.padEnd(13)} * saves ${(sv / L.length).toFixed(2)} a run (none ${pc(L.filter(o => !o.saves).length, L.length)}, two ${pc(L.filter(o => o.saves > 1).length, L.length)}) · from ${Object.entries(sb).sort((a, b) => b[1] - a[1]).map(([i, v]) => `${by[i] || i} ${pc(v, sv)}`).join(' · ')} · lives after 2:00 (of those who saw it): ${(q(L.filter(o => o.t > 7200).map(o => o.t - 7200), 0.5) / 60).toFixed(1)} s, on average ${(sum(L.filter(o => o.t > 7200).map(o => o.t - 7200)) / 60 / Math.max(1, L.filter(o => o.t > 7200).length)).toFixed(1)} s`);
    // (P4F: what the button is worth, who dies before he touches the army)
    const gr = k => { const a = [0, 1, 2, 3, 4, 5, 6].map(i => sum(L.map(o => o.grp[k][i]))); return `${pc(a[6], a[5])} of the ${a[5]} he stood in front of, ${pc(a[1], a[0])} of the ${a[0]} he shot at (60 and more: ${pc(a[3], a[2])} of ${a[2]}; ${a[4]} never shot at)`; }, Bs = L.filter(o => o.boss), No = Bs.filter(o => !o.prB), Co = Bs.filter(o => o.prC), wins = l => `${pc(l.filter(o => o.boss.win).length, l.length)} of ${l.length}`;
    console.log(`${''.padEnd(13)} * P4F: average life ${clock(sum(T) / L.length)} · average score ${Math.round(sum(L.map(o => o.score)) / L.length)} · pressed ${(sum(L.map(o => o.pr)) / L.length).toFixed(1)} times a run, something to shoot for ${pc(sum(L.map(o => o.rtOn)), sum(L.map(o => o.rt)))} of it · shot dead before they touch: green ${gr(1)}, pink ${gr(4)} · THE BOSS: reached ${pc(Bs.length, L.length)}, beaten ${wins(Bs)}, without a press in the fight ${wins(No)}, pressed in his core's rounds ${wins(Co)}`);
    console.log(`${''.padEnd(13)} * P4G: stood in front of + shot dead before they touch, without RAMPAGE: pink ${pc(sum(L.map(o => o.np[3])), sum(L.map(o => o.np[2])))} of ${sum(L.map(o => o.np[2]))}, green ${pc(sum(L.map(o => o.np[1])), sum(L.map(o => o.np[0])))} of ${sum(L.map(o => o.np[0]))}`);
    { const Hs = L.filter(o => o.hd && o.hd.end), g = l => `${l.length}: ${q(l.map(o => o.hd.n), 0.5)} bots before it, ${q(l.map(o => 100 * o.hd.end / o.hd.n), 0.5).toFixed(0)} % after it`; if (Hs.length) console.log(`${''.padEnd(13)} * THE HORDE: met by ${pc(L.filter(o => o.hd).length, L.length)} (at ${clock(q(Hs.map(o => o.hd.at), 0.5))}, the earliest ${clock(q(Hs.map(o => o.hd.at), 0))}, the latest ${clock(q(Hs.map(o => o.hd.at), 1))}) · pressed ${g(Hs.filter(o => o.hd.pr))} · not pressed ${g(Hs.filter(o => !o.hd.pr))}, on the better half ${pc(Hs.filter(o => !o.hd.pr && o.hd.on > 4).length, Hs.filter(o => !o.hd.pr).length)}`); }
    const cb = {}; for (const o of L) for (const i of Object.keys(o.crackBy)) cb[i] = (cb[i] || 0) + o.crackBy[i]; const cracks = sum(L.map(o => o.cracks)), mends = sum(L.map(o => o.mends));
    console.log(`${''.padEnd(13)} cracked ${(cracks / L.length).toFixed(1)} times a run (never: ${pc(L.filter(o => !o.cracks).length, L.length)}) · repaired in time ${pc(mends, cracks)} · by ${Object.entries(cb).sort((a, b) => b[1] - a[1]).map(([i, v]) => `${by[i] || i} ${pc(v, cracks)}`).join(' · ')}`);
    console.log(`${''.padEnd(13)} danger near ${pc(sum(L.map(o => o.near)), sum(L.map(o => o.live)))} of the time · longest calm ${(q(L.map(o => o.gap), 0.95) / 60).toFixed(1)} s (nineteen in twenty; worst ${(Math.max(...L.map(o => o.gap)) / 60).toFixed(1)}) · army lost to: ${Object.entries(loss).sort((a, b) => b[1] - a[1]).map(([i, v]) => `${kind(i)} ${pc(v, all)}`).join(' ')}`);
    console.log(`${''.padEnd(13)} MEGA BOT ${pc(sum(L.map(o => o.mega)), sum(L.map(o => o.pods)))} of ${sum(L.map(o => o.pods))} pods · first at ${clock(q(L.filter(o => o.first).map(o => o.first), 0.5))} · rained ${q(L.flatMap(o => o.rain), 0.5).toFixed(0)} % (top ${q(L.flatMap(o => o.rain), 0.95).toFixed(0)}) of the expected army`);
    const u = i => sum(L.map(o => o.ufo[i])), st = L.flatMap(o => o.stole), R = {}, Q = {}; for (const o of L) { for (const w of Object.keys(o.br)) (R[w] || (R[w] = [])).push(...o.br[w]); for (const w of Object.keys(o.reach)) { const z = Q[w] || (Q[w] = [0, 0]); z[0] += o.reach[w][0]; z[1] += o.reach[w][1]; } }
    console.log(`${''.padEnd(13)} THE UFO: ${u(0)} missiles, ${pc(u(1), u(0))} took drones, ${pc(u(2), u(0))} hit the leader · ${u(3)} swoops, shot down ${pc(u(4), u(3))} · gets away with ${q(st, 0.5)} bots (top ${q(st, 0.95)})`);
    console.log(`${''.padEnd(13)} THE BRUTE brought down: ${Object.entries(R).map(([w, l]) => { const d = l.filter(v => v[0]).map(v => v[0] / 60); return `${w} ${pc(d.length, l.length)} of ${l.length} (${q(d, 0.25).toFixed(1)}–${q(d, 0.75).toFixed(1)} s, hits the leader ${pc(l.filter(v => v[1] > 1).length, l.length)})`; }).join(' · ')}`);
    console.log(`${''.padEnd(13)} an enemy in reach while it runs: ${Object.entries(Q).map(([w, z]) => `${w} ${pc(z[0], z[1])}`).join(' · ')}`);
    const row = (t, f) => console.log(`${''.padEnd(13)} ${t.padEnd(38)}${MIN.map((m, j) => `${CLOCK[j]} ${f(j)}`.padEnd(13)).join('')}`), P = (j, i) => sum(L.map(o => o.pairs[j][i]));
    row('obvious pairs', j => pc(P(j, 1), P(j, 0))); row('… because one side kills', j => pc(P(j, 2), P(j, 0))); row('÷ against −: the − is right', j => pc(P(j, 4), P(j, 3))); row('his army / the expected one (median)', j => q(L.flatMap(o => o.rel[j]), 0.5).toFixed(2)); row('still alive then', j => pc(T.filter(t => t >= MIN[j]).length, L.length));
    const late = [1, 2, 3, 4].map(i => sum([2, 3, 4, 5].map(j => P(j, i)))), n = sum([2, 3, 4, 5].map(j => P(j, 0))); console.log(`${''.padEnd(13)} after 1:30: ${pc(late[0], n)} obvious · ÷ against − : the − is right ${pc(late[3], late[2])}`);
    const M = L.filter(o => o.boss), W = M.filter(o => o.boss.win), Aw = M.filter(o => o.boss.away), five = (l, f = 1) => [0.1, 0.25, 0.5, 0.75, 0.9].map(p => (f === 1 ? q(l, p) : (q(l, p) / f).toFixed(1))).join(' / ');
    if (M.length) { console.log(`${''.padEnd(13)} THE BOSS: ${M.length} of ${L.length} met him (at ${clock(q(M.map(o => o.boss.at), 0.5))}) · won ${pc(W.length, M.length)} · died in the fight ${pc(M.length - W.length - Aw.length, M.length)} · he got away ${pc(Aw.length, M.length)} · a win in his last 5 s: ${pc(W.filter(o => o.boss.win > 3300).length, W.length)}, after ${five(W.map(o => o.boss.win), 60)} s (10 / 25 / 50 / 75 / 90 %) · a winner's run ends at ${[0.25, 0.5, 0.75].map(p => clock(q(W.map(o => o.t), p))).join(' / ')}`);
      console.log(`${''.padEnd(13)} his army at the arrival ${five(M.map(o => o.boss.army))} · at the end of a won fight ${five(W.map(o => o.boss.end))} · of a lost one ${q(Aw.map(o => o.boss.end), 0.5)} (the core had ${q(Aw.map(o => o.boss.C), 0.5)} left) · cracked as his sector began ${pc(M.filter(o => o.boss.cr).length, M.length)} · took the SHIELD ${pc(M.filter(o => o.boss.sh).length, M.length)}`); }
    { const by1 = {}, N1 = { U: 'THE UFO', g: 'a gun + its brute', A: 'THE AVALANCHE', H: 'THE WALL' }; for (const o of L) (by1[o.opens] || (by1[o.opens] = [])).push(o); const all = q(T, 0.5), sc = q(L.map(o => o.score), 0.5), off = (v, a) => `${v >= a ? '+' : ''}${Math.round(100 * (v / a - 1))} %`; console.log(`${''.padEnd(13)} * by what opens the shuffle: ${Object.entries(by1).sort().map(([i, l]) => { const t = q(l.map(o => o.t), 0.5), s = q(l.map(o => o.score), 0.5); return `${N1[i] || i} ${pc(l.length, L.length)}, lives ${clock(t)} (${off(t, all)}), ${s} points (${off(s, sc)})`; }).join(' · ')}`); }
    const Z = L.flatMap(o => o.walls), S = l => l.sort((a, b) => a - b); if (Z.length) { const lost = S(Z.map(z => 100 * z.lost)); console.log(`${''.padEnd(13)} THE WALL: ${(Z.length / L.length).toFixed(1)} a run (${pc(L.filter(o => o.walls.length).length, L.length)} of the runs met one) · opened ${pc(Z.filter(z => z.open).length, Z.length)}, with the weakest rock ${pc(Z.filter(z => z.best).length, Z.length)} · costs ${q(lost, 0.5).toFixed(0)} % of the army (${q(lost, 0.25).toFixed(0)} – ${q(lost, 0.75).toFixed(0)}, top 5 % ${q(lost, 0.95).toFixed(0)}) · cracks him ${pc(Z.filter(z => z.cr).length, Z.length)} · the end of ${pc(L.filter(o => o.walls.some(z => z.end)).length, L.length)} of the runs`); }
  });
}
