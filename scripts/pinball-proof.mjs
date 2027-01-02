// PINBALL — THE PROOF (docs/pinball.md "THE PROOF"): node scripts/pinball-proof.mjs [--games 500] [--jobs 12] [--only map,still,games,hash] [--bounce calm,calmest] [--who masher,aimer] [--golden]
//   map    every step a ball rolling off a cradle can be hit: which shot it makes, each window in ms, per flipper
//   still  a ball laid down every 10 mm over the whole open floor: it drains or reaches a flipper by itself
//   games  the masher + the aimer: no ball through a wall, off the table or stuck for good; every game ends; how balls are lost; how long games last
//   hash   10 logs → one hash each (tests/fixtures/pinball-golden.json; --golden writes it again, on purpose)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { readFileSync, writeFileSync } from 'node:fs';
import { createGame, step, replay, stateHash, EV, PLAY, READY, BEAM, LIMITS, highOf } from '../js/games/pinball/engine.js';
import { FINE, root } from '../js/games/pinball/num.js';
import { HZ, FLIP } from '../js/games/pinball/tuning.js';
import { X, Y, MM, FLOOR, LANE, PIVOT, WALLS, BOW, RAILS, HELD, POCKET, CREST } from '../js/games/pinball/table.js';
import { createMasher, createAimer, playOut, shotMap, lay } from '../js/games/pinball/bot.js';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; }, has = k => process.argv.includes(`--${k}`);
/** how deep a ball is in any wall of its layer (µm): checked with its own, slow sums, not the engine's */
const ROOM = WALLS.map(w => { const m = LIMITS.BALL + (w.r || 0) + 1000; return w.t === BOW ? [w.cx - w.R - m, w.cy - w.R - m, w.cx + w.R + m, w.cy + w.R + m] : [Math.min(w.ax, w.ax + w.dx) - m, Math.min(w.ay, w.ay + w.dy) - m, Math.max(w.ax, w.ax + w.dx) + m, Math.max(w.ay, w.ay + w.dy) + m]; });   // (the box a ball must be in to touch wall i at all)
export function deepest(b, g = null) {
  const x = b.x / FINE, y = b.y / FINE, R = LIMITS.BALL; let d = 0;
  for (let i = 0; i < WALLS.length; i++) { const w = WALLS[i], q = ROOM[i]; if (x < q[0] || y < q[1] || x > q[2] || y > q[3] || w.layer !== b.lay || w.gate || (g && (w.target >= 0 ? (g.down >> w.target) & 1 : w.lid && g.pocket))) continue; let e; if (w.t === BOW) { const px = x - w.cx, py = y - w.cy; if (w.d0[0] * py - w.d0[1] * px > 0 || px * w.d1[1] - py * w.d1[0] > 0) continue; e = R - Math.abs(Math.sqrt(px * px + py * py) - w.R); } else { const k = w.l2 ? Math.max(0, Math.min(1, ((x - w.ax) * w.dx + (y - w.ay) * w.dy) / w.l2)) : 0; e = R + w.r - Math.sqrt((x - w.ax - w.dx * k) ** 2 + (y - w.ay - w.dy * k) ** 2); } if (e > d) d = e; }
  return d;
}
/** a place inside the table's open floor: nothing solid there (a walk over the ring of walls: how often a line to the left crosses a closed block) */
function watcher() {
  const W = { deep: 0, off: 0, back: 0, nudge: 0, jump: 0, kicks: 0, kick: null, straight: 0, stay: 0, long: 0, inside: 0, clacks: 0, two: [], at: [0, 0, 0], jat: [], play: 0, side: [0, 0], kicked: 0, sp: [] }, was = {}, high = {}, out = {}, off = {}; let two0 = 0;
  W.see = g => {
    let moved = false; for (const e of g.ev) { const w = e[0]; if (w === EV.BACK && e[1] === 1) W.back++; if (w === EV.NUDGE) { W.nudge++; W.pushed = `${g.seed}@${g.t} ${g.balls.map(o => `${(o.x / FINE / 4570).toFixed(1)}/${(o.y / FINE / 11200).toFixed(1)}/${o.lay}`).join(' ')}`; } if (w === EV.CLACK) W.clacks++; if (w === EV.BUMPER || w === EV.SLING) { W.kicks++; W.kick = { t: g.t, w: w === EV.BUMPER ? 'bumper' : 'sling' }; }
      if (w === EV.DRAIN && g.balls.length < 2 && W.kick && W.met < W.kick.t && e[1] === 0) { W.straight++; W[W.kick.w] = (W[W.kick.w] || 0) + 1; } if (w === EV.DRAIN || w === EV.SAVED) W.kick = null; if (w === EV.BACK || w === EV.DRAIN || w === EV.BALL || w === EV.SAVED || w === EV.GIVE || w === EV.KICK || w === EV.CAUGHT) moved = true; }
    for (const id of [1, 2]) {
      const b = g.balls.find(o => o.id === id); if (!b || b.ph !== PLAY || b.lay === HELD) { was[id] = null; high[id] = 0; continue; } const x = b.x / FINE, y = b.y / FINE; W.met = b.metT;
      if (y < Y(45) && !b.lane) { const n = high[id] = (high[id] || 0) + 1; if (n > W.stay) W.stay = n; if (n === 12 * HZ + 1) W.long++; } else high[id] = 0;
      if (b.lay !== RAILS) { const d = deepest(b, g); if (d > W.deep) { W.deep = d; W.at = [x / 4570, y / 11200, b.lay]; } } if (x < X(2) || x > X(99.5) || y < MM(10) || y > Y(101)) W.off++;
      const l = was[id]; if (l && !moved) { const j = Math.sqrt((x - l[0]) ** 2 + (y - l[1]) ** 2); if (j > W.jump) { W.jump = j; W.jat = [x / 4570, y / 11200, b.lay, g.seed, g.t]; } } was[id] = [x, y];
    }
    // (THE SIDES: every ball that goes down into a side lane, BEFORE any kickback or ball saver · THE SPEED a ball leaves a turning flipper with)
    for (const e of g.ev) if (e[0] === EV.KICKBACK) W.kicked++;
    for (const b of g.balls) { if (b.ph !== PLAY) { out[b.id] = 0; off[b.id] = null; continue; } W.play++; if (b.out && !out[b.id]) W.side[b.out - 1]++; out[b.id] = b.out; const met = b.metT >= g.t - 1; if (met && !off[b.id]) off[b.id] = { t: g.t, v: 0 }; const o = off[b.id]; if (o) { if (met && b.vy < 0) o.v = Math.max(o.v, Math.sqrt(b.vx * b.vx + b.vy * b.vy) / 1e6); if (g.t - o.t > 30 && !met) { if (o.v > 1) W.sp.push(+o.v.toFixed(3)); off[b.id] = null; } } }
    const [a, b] = g.balls; if (b && a.ph === PLAY && b.ph === PLAY && a.lay !== HELD && b.lay !== HELD) { const d = Math.sqrt(((a.x - b.x) / FINE) ** 2 + ((a.y - b.y) / FINE) ** 2 + (highOf(a) - highOf(b)) ** 2), e = 2 * LIMITS.BALL - d; if (e > W.inside) { W.inside = e; W.iat = [a.x / FINE / 4570, a.y / FINE / 11200, a.lay, b.lay, g.seed, g.t]; } }
    if (g.twoT !== two0) { if (g.balls.length > 1) W.run = (W.run || 0) + 1; two0 = g.twoT; } if (W.run && g.balls.length < 2) { W.two.push(W.run / HZ); W.run = 0; }
  }; return W;
}
function playSome({ who, from, to, bounce, want = 0 }) {
  const out = []; let kept = 0; for (let i = from; i < to; i++) { const seed = `${who}-${i}`, W = watcher(), g = playOut(seed, who === 'masher' ? createMasher(seed) : createAimer(seed), { watch: W.see, bounce, most: 3600 * HZ }); out.push({ over: g.over, t: g.t / HZ, score: g.score, lost: g.lost, made: g.made, cuts: g.cuts, beams: g.beams, multis: g.multis, jackpots: g.jackpots, freed: g.freed, holes: g.holes, spins: g.spins, tried: g.tried, lit: g.litMade, hits: g.hits, skills: g.skills, saves: g.saves, W: { ...W, see: 0 }, log: want && g.twoT && kept++ < want ? g.log : null, seed, bounce }); } return out;
}
/** a ball laid down everywhere: [x, y] of those that neither drain nor reach a flipper by themselves */
function layDown({ from, to, bounce, beam }) {
  const bad = []; let n = 0, slow = 0; for (let iy = from; iy < to; iy++) for (let ix = 1; ix < 46; ix++) {
    const g = createGame('still', { practice: true, bounce }), b = lay(g, 50, 50); g.kickback = 0; if (beam) { g.mode = BEAM; g.clamp = [0, 0, 0]; g.pocket = 1; } b.lane = ix * 10000 > LANE.x0 ? 1 : 0; b.x = ix * 10000 * FINE; b.y = iy * 10000 * FINE; b.saveTo = 0; if (deepest(b, g) > 1 || !open(ix * 10000, iy * 10000) || (!beam && b.y / FINE < POCKET.lid && b.y / FINE > CREST && b.x / FINE > POCKET.x0 && b.x / FINE < POCKET.x1)) continue; n++; let t = 0, ok = false;
    for (; t < 120 * HZ && !ok; t++) { step(g); for (const e of g.ev) { if (e[0] === EV.NUDGE) { bad.push([ix, iy, 'nudge', (b.x / FINE / 4570).toFixed(1), (b.y / FINE / 11200).toFixed(1)]); ok = true; } } if (g.lost.length || g.phase === READY || b.touch) ok = true; } if (!ok) bad.push([ix, iy, 'never']); slow = Math.max(slow, t / HZ);
  } return { bad, n, slow };
}
/** is (x, y) on the open floor? a line straight up + down from it meets only what a ball could stand beside: asked of the closed blocks, by counting crossings */
const BLOCKS = ['left block', 'right block', 'divider', 'left sling', 'right sling'];
export function open(x, y) {
  if (x < X(2) || x > X(99.5)) return false; for (const id of BLOCKS) { let c = 0; for (const w of WALLS) if (w.shape === id) { const P = w.t === BOW ? arc(w) : [[w.ax, w.ay], [w.bx, w.by]]; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]]; if ((a[1] > y) !== (b[1] > y) && x < a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])) c++; } } if (c % 2) return false; }
  const out = WALLS.filter(w => w.shape === 'outside' && w.t === BOW); for (const w of out) if (x > Math.min(w.ax, w.bx) && x < Math.max(w.ax, w.bx) && y < w.cy && root((x - w.cx) ** 2 + (y - w.cy) ** 2) > w.R) return false; return true;
}
function arc(w) { const a = Math.atan2(w.cy - w.ay, w.ax - w.cx), b = Math.atan2(w.cy - w.by, w.bx - w.cx); return Array.from({ length: 41 }, (_, i) => [w.cx + w.R * Math.cos(a + (b - a) * i / 40), w.cy - w.R * Math.sin(a + (b - a) * i / 40)]).map((p, i) => (i === 0 ? [w.ax, w.ay] : i === 40 ? [w.bx, w.by] : p)); }

if (!isMainThread) { const d = workerData; parentPort.postMessage(d.job === 'games' ? playSome(d) : d.job === 'still' ? layDown(d) : shotMap(d.k, d.bounce, d.beam)); }
else if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('pinball-proof.mjs')) {
  const jobs = Number(arg('jobs', 12)), games = Number(arg('games', 500)), only = arg('only', 'map,still,games,hash').split(','), T0 = Date.now(); let red = 0;
  const ok = (v, t) => { console.log(`${v ? 'ok  ' : 'RED '} ${t}`); if (!v) red++; };
  const run = list => new Promise((yes, no) => { const out = new Array(list.length); let i = 0, left = list.length; const next = () => { if (i >= list.length) return; const k = i++, w = new Worker(new URL(import.meta.url), { workerData: list[k] }); w.on('message', m => { out[k] = m; if (!--left) yes(out); next(); }); w.on('error', no); }; for (let j = 0; j < jobs; j++) next(); });
  const q = (a, p) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))], mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  for (const bounce of arg('bounce', 'calm,calmest').split(',')) { console.log(`\n======== ${bounce.toUpperCase()}`);
  if (only.includes('map')) {
    const maps = await run([0, 1].map(k => ({ job: 'map', k, bounce }))); const AIM = { lr: 20, rr: 20, ll: 20, rl: 20 }, NAME = { lr: 'left ramp', rr: 'right ramp', ll: 'left loop', rl: 'right loop', t0: 'target 1', t1: 'target 2', t2: 'target 3', bumpers: 'bumpers', beam: 'THE BEAM', hole: 'the bunker' };
    maps.forEach((m, k) => {
      const far = k ? ['lr', 'll'] : ['rr', 'rl']; console.log(`\nTHE SHOT MAP, the ${k ? 'RIGHT' : 'LEFT'} flipper (a ball rolling off a cradle; ms after it is let go)`);
      for (const r of m.runs) if (r.shot && r.n > 1) { const A = m.raw.filter(x => x.w >= r.from && x.w <= r.to), t = A.filter(x => x.touched).length; console.log(`  ${NAME[r.shot].padEnd(11)} ${String(Math.round(r.from * 1000 / HZ)).padStart(4)} … ${String(Math.round(r.to * 1000 / HZ)).padStart(4)}  ${r.ms.toFixed(0).padStart(3)} ms  ${Math.min(...A.map(x => x.v)).toFixed(1)} to ${Math.max(...A.map(x => x.v)).toFixed(1)} m/s, ${A[0].turn.toFixed(0)} to ${A[A.length - 1].turn.toFixed(0)} degrees, ${A[0].at.toFixed(0)} to ${A[A.length - 1].at.toFixed(0)} mm along it`); }
      for (const s of far) { const w = Math.max(0, ...m.runs.filter(r => r.shot === s).map(r => r.ms)); ok(w >= AIM[s], `the ${NAME[s]} from the ${k ? 'right' : 'left'} flipper: ${w.toFixed(0)} ms in one window (at least ${AIM[s]})`); }
      let big = 0; m.raw.forEach((r, i) => { const p = m.raw[i - 1]; if (p && r.v > 1.3 && p.v > 1.3) big = Math.max(big, Math.abs(r.turn - p.turn)); }); ok(big < 3, `one step later turns a shot by ${big.toFixed(1)} degrees at most (< 3)`);
    });
    const open = await run([0, 1].map(k => ({ job: 'map', k, bounce, beam: true }))); open.forEach((m, k) => { const R = m.runs.filter(r => r.shot === 'beam'), w = Math.max(0, ...R.map(r => r.ms)), H = m.runs.filter(r => r.shot === 'hole').map(r => r.ms); if (!k) ok(w >= 20, `THE BEAM from the left flipper: ${w.toFixed(0)} ms in one window (at least 20)`); else console.log(`     (from the right flipper ${w.toFixed(0)} ms)`); ok(Math.max(0, ...H) >= 20, `the bunker from the ${k ? 'right' : 'left'} flipper: ${H.map(v => v.toFixed(0)).join(' + ') || 0} ms (at least 20 in one window)`); });
  }
  if (only.includes('still')) {
    for (const beam of [false, true]) { const r = await run(Array.from({ length: 12 }, (_, i) => ({ job: 'still', bounce, beam, from: Math.round(2 + i * 108 / 12), to: Math.round(2 + (i + 1) * 108 / 12) }))); const bad = r.flatMap(x => x.bad), n = r.reduce((a, x) => a + x.n, 0);
    ok(!bad.length, `NOTHING STUCK${beam ? ', the beam open' : ''}: a still ball laid down at ${n} places drains or reaches a flipper by itself (the slowest ${Math.max(...r.map(x => x.slow)).toFixed(1)} s)${bad.length ? ` NOT: ${bad.length} ${JSON.stringify(bad.slice(0, 12))}` : ''}`); }
  }
  if (only.includes('games')) for (const who of arg('who', 'masher,aimer').split(',')) {
    const size = Math.max(1, Math.ceil(games / (jobs * 3))), L = []; for (let i = 0; i < games; i += size) L.push({ job: 'games', who, bounce, from: i, to: Math.min(games, i + size) }); const R = (await run(L)).flat(), lost = R.flatMap(r => r.lost), T = R.map(r => r.t), S = R.map(r => r.score), sum = f => R.reduce((a, r) => a + f(r), 0), how = k => `${Math.round(100 * lost.filter(l => l[0] === k).length / lost.length)} % ${k}`;
    console.log(`\n${who.toUpperCase()}, ${R.length} games`); ok(R.every(r => r.over), 'every game ends'); const deep = Math.max(...R.map(r => r.W.deep)); ok(deep < 3000, `never deeper than ${(deep / 1000).toFixed(2)} mm in a wall at a step's end ${JSON.stringify(R.find(r => r.W.deep === deep).W.at.map(v => +v.toFixed(1)))}`); ok(!sum(r => r.W.off), 'never off the table');
    const jump = Math.max(...R.map(r => r.W.jump)); ok(jump < 15000, `never a jump: ${(jump / 1000).toFixed(1)} mm in one step at most ${JSON.stringify(R.find(r => r.W.jump === jump).W.jat)}`);
    ok(sum(r => r.W.back) === 0, `stuck for good: ${sum(r => r.W.back)} times (the push after 3 s: ${sum(r => r.W.nudge)})${R.filter(r => r.W.nudge).map(r => ` ${r.W.pushed}`).join('')}`);
    const long = R.filter(r => r.W.long).length, stay = Math.max(...R.map(r => r.W.stay)) / HZ; const every = T.reduce((a, b) => a + b, 0) / 60 / Math.max(1, sum(r => r.W.long)); ok(every >= 12 && stay < 25, `up there over 12 s (above y45): ${sum(r => r.W.long)} times, in ${long} of ${R.length} games, once in ${every.toFixed(0)} min of play (12 at least: one in ten of the masher's games), the longest ${stay.toFixed(1)} s (under 25)`);
    const inside = Math.max(...R.map(r => r.W.inside)), two = R.flatMap(r => r.W.two), per = f => (sum(f) / R.length).toFixed(2); ok(inside < 500, `two balls never inside each other: ${(inside / 1000).toFixed(2)} mm at most at a step's end, ${sum(r => r.W.clacks)} meetings${inside ? ` ${JSON.stringify(R.find(r => r.W.inside === inside).W.iat)}` : ''}`);
    console.log(`     A GAME: clamps hit ${per(r => r.cuts)}, beams opened ${per(r => r.beams)}, two-ball starts ${per(r => r.multis)}, jackpots ${per(r => r.jackpots)}, SHIPS FREED ${per(r => r.freed)} (${R.filter(r => r.freed).length} games with one or more), bunker ${per(r => r.holes)}, spinner turns ${per(r => r.spins)}${two.length ? ` · two balls last ${q(two, 0.5).toFixed(1)} s in the middle, a tenth under ${q(two, 0.1).toFixed(1)}, a tenth over ${q(two, 0.9).toFixed(1)}` : ''}`);
    console.log(`     how long: the middle ${mmss(q(T, 0.5))}, a tenth under ${mmss(q(T, 0.1))}, a tenth over ${mmss(q(T, 0.9))} · a ball ${(T.reduce((a, b) => a + b, 0) / lost.length).toFixed(0)} s · score, the middle ${q(S, 0.5)}, best ${Math.max(...S)}`);
    console.log(`     lost: ${['left', 'right', 'middle'].map(how).join(', ')} · without a flipper ever touching them: ${lost.filter(l => !l[2]).length} of ${lost.length} (${(100 * lost.filter(l => !l[2]).length / lost.length).toFixed(1)} %) · saved ${sum(r => r.saves)}`);
    const play = sum(r => r.W.play) / HZ, L2 = sum(r => r.W.side[0]), R2 = sum(r => r.W.side[1]), mid = lost.filter(l => l[0] === 'middle').length, sp = R.flatMap(r => r.W.sp), want = who === 'masher' ? 60 : 75;
    ok(play / (L2 + R2) >= want, `THE SIDES: a ball goes into a side lane every ${(play / (L2 + R2)).toFixed(0)} s of play (at least ${want}), before any kickback: ${L2} left, ${R2} right, ${sum(r => r.W.kicked)} kicked back · lost in the middle every ${mid ? (play / mid).toFixed(0) : '-'} s (${mid})`);
    const top = sp.reduce((a, b) => Math.max(a, b), 0); ok(top < 3, `OFF THE FLIPPERS: in the middle ${q(sp, 0.5).toFixed(2)} m/s, a tenth over ${q(sp, 0.9).toFixed(2)}, the hardest ${top.toFixed(2)} (under 3)`);
    console.log(`     lost in the middle after a bumper's or a slingshot's kick, no flipper met in between: ${sum(r => r.W.straight)} of ${sum(r => r.W.kicks)} kicks (bumper ${sum(r => r.W.bumper || 0)}, slingshot ${sum(r => r.W.sling || 0)})`);
    console.log(`     a game: lit shots ${(sum(r => r.lit) / R.length).toFixed(1)} made of ${(sum(r => r.tried) / R.length).toFixed(1)} tried · made LR RL LL RR ${[0, 1, 2, 3].map(k => (sum(r => r.made[k]) / R.length).toFixed(1)).join(' ')} · bumpers ${(sum(r => r.hits.bumper) / R.length).toFixed(0)}, slingshots ${(sum(r => r.hits.sling) / R.length).toFixed(0)}, targets ${(sum(r => r.hits.target) / R.length).toFixed(1)}, top lanes ${(sum(r => r.hits.lane) / R.length).toFixed(1)}, skill shots ${(sum(r => r.skills) / R.length).toFixed(2)}`);
  }
  }
  const GOLD = new URL('../tests/fixtures/pinball-golden.json', import.meta.url);
  if (has('golden')) { const R = (await run([['masher', 0, 60, 'calm', 3], ['masher', 60, 120, 'calmest', 2], ['aimer', 0, 3, 'calm', 3], ['aimer', 3, 5, 'calmest', 2]].map(([who, from, to, bounce, want]) => ({ job: 'games', who, from, to, bounce, want })))).flat().filter(r => r.log);   /* (ten games, each with two balls in it) */ writeFileSync(GOLD, `{\n"what": "PINBALL: 10 games (seed, presses by step) and the state each must end in, the same in Node, Chromium and WebKit: node scripts/pinball-proof.mjs --golden",\n"runs": [\n${R.map(r => { const g = replay({ seed: r.seed, log: r.log, bounce: r.bounce }); return JSON.stringify({ seed: r.seed, bounce: r.bounce, two: g.twoT, t: g.t, score: g.score, hash: stateHash(g), log: r.log.map(([t, c]) => `${t}${c}`).join(' ') }); }).join(',\n')}\n]\n}\n`); console.log('the golden runs are written'); }
  if (only.includes('hash')) try { const G = JSON.parse(readFileSync(GOLD, 'utf8')).runs; ok(G.length === 10 && G.every(r => stateHash(replay({ seed: r.seed, bounce: r.bounce, log: r.log.split(' ').map(s => [parseInt(s, 10), s.slice(-1)]) })) === r.hash), 'ONE RESULT: the 10 golden runs end in their state'); } catch (e) { ok(false, `the golden runs: ${e.message}`); }
  console.log(`\n${red ? `${red} RED` : 'all green'} in ${((Date.now() - T0) / 1000).toFixed(0)} s`); process.exitCode = red ? 1 : 0;
}
void PIVOT; void FLIP; void FLOOR;
