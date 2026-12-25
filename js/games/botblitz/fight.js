// BOT BLITZ — THE BOSS's OWN CLOCK (P3F; docs/botblitz.md "THE BOSS"): when he can be hit, when a pair comes, when a laser is called, which way is safe. PURE + integers, part of the rules: engine.js runs it once a tick, does the shooting
// and takes the bots; bot.js + the picture only read it. `run.boss` = null until he comes, then { i: his sector's first beat · t: ticks since he arrived · ph + pt: the phase + the ticks in it · rd: the round · L, R, C: what is left of the claws + the core ·
// lz: the laser (0 none · 1 the warning · 2 it burns), lt its ticks, lw how long it warns, lk 1 a claw's · 2 the MEGA LASER, lx the lane's middle or THE GAP's, ls the side it is fired from, ln how many there were, pd how much of the army (‰) it has taken its toll of, c1 the count as the beam first touched the army, c2 what it took since (P4B) ·
// np the next pair, nx when it is passed · jump: the road a win skips · forced: the core opened with a claw left }
import { BS, AHEAD } from './tuning.js';
import { speedAt } from './army.js';
import { hashString } from '../../core/rng.js';

export const ENTER = 0, CLAWS = 1, CORE = 2, DYING = 3, LEAVING = 4, GONE = 5;
/** what can be hit: his left claw, his right one, the core */
export const LEFT = 1, RIGHT = 2, HEART = 3;
const say = (ev, e) => { if (ev) ev.push(e); };
/** THE MEGA LASER's warning in the core's round `rd` (0, 1, 2 …): 2 s, then BS.cless ticks less each time, from the 3rd on the same · how long that round lasts: shorter by as much — the beam, the open core + the way to the pair stay as they are (P4B) */
export const cwarnOf = rd => BS.cwarn - BS.cless * Math.min(2, rd), croundOf = rd => BS.cround - BS.cwarn + cwarnOf(rd);
export const newBoss = i => ({ i, t: 0, ph: ENTER, pt: 0, rd: 0, L: BS.claw, R: BS.claw, C: BS.core, lz: 0, lt: 0, lw: 0, lk: 0, lx: 0, ls: 0, ln: 0, pd: 0, c1: 0, c2: 0, np: 0, nx: BS.enter + BS.pair, jump: 0, forced: 0 });
/** is he here + fighting (his claws or his core) · nothing shoots, nothing runs out: he arrives, or he dies */
export const fighting = run => !!run.boss && (run.boss.ph === CLAWS || run.boss.ph === CORE);
export const still = run => !!run.boss && (run.boss.ph === ENTER || run.boss.ph === DYING);
/** the core's shutters are up */
export const isOpen = B => { const t = cwarnOf(B.rd) + BS.cbeam; return B.ph === CORE && B.pt > t && B.pt <= t + BS.open; };
/** (asked as the core opens) is this the LAST time? — the next one would start less than a second before he goes, or after it (HE'S GETTING AWAY!, P4C + P4D: a word, no rule) */
export const lastOpening = B => BS.away - (B.t + croundOf(B.rd) + cwarnOf(B.rd + 1) - cwarnOf(B.rd)) < 60;
/** WHAT IS HIT NOW: only the leader's place decides. Right of the middle = the claw on the right; is it gone, the other one · the core while it is open · 0 = nothing */
export function targetOf(run) {
  const B = run.boss; if (!B) return 0;
  if (B.ph === CLAWS) { const right = run.cx > 0; return right ? (B.R > 0 ? RIGHT : B.L > 0 ? LEFT : 0) : B.L > 0 ? LEFT : B.R > 0 ? RIGHT : 0; }
  return isOpen(B) && B.C > 0 ? HEART : 0;
}
/** what one hit counts */
export const hitWorth = n => Math.min(BS.most, 1 + Math.floor(n / BS.per));
/** the fight's pairs that nobody has passed yet are taken off the road (their numbers come again) */
export function clearPairs(run) { const B = run.boss, L = run.rows.filter(r => r.bs); if (L.length) B.np = L[0].bs - 1; run.rows = run.rows.filter(r => !r.bs); B.nx = 0; }
/** the next pairs are put on the road as they come into sight */
function pairs(run) {
  const B = run.boss, P = run.bd.pairs, v = speedAt(run.y);
  while (B.nx && (B.nx - B.t) * v <= AHEAD) {
    if (B.ph === CORE ? B.nx >= BS.away : B.nx >= BS.enter + BS.rounds * BS.round) return;
    const j = B.np++, [l, r] = P[j % P.length], R = { i: B.i + 1 + j, y: run.y + (B.nx - B.t) * v, l: { op: l[0], n: l[1], gun: null }, r: { op: r[0], n: r[1], gun: null }, stop: 0, zone: 0, bs: j + 1 };
    let q = run.rows.length; while (q > 0 && run.rows[q - 1].y > R.y) q--; run.rows.splice(q, 0, R);
    B.nx += B.ph === CORE ? croundOf(B.rd + 1) : BS.round;   // (from this round's pair to the next one's: a pair always stands as far behind its round's own beam)
  }
}
function call(run, ev, kind) {
  const B = run.boss; B.lz = 1; B.lt = 0; B.pd = 0; B.c1 = B.c2 = 0; B.lk = kind; const right = run.cx > 0 ? 1 : -1;
  if (kind === 1) { B.lx = right * BS.mid; B.ls = (right > 0 ? B.R : B.L) > 0 ? right : -right; B.lw = BS.warn[Math.min(B.ln, BS.warn.length - 1)]; }
  // (THE GAP: never where he already stands — one of the others, told by the seed)
  else { const G = BS.gaps.filter(g => (g > run.cx ? g - run.cx : run.cx - g) > BS.off); B.lx = G[hashString(`${run.seed}:gap ${B.rd}`) % G.length]; B.ls = 0; B.lw = cwarnOf(B.rd); }
  B.ln++; say(ev, { k: 'warn', mega: kind - 1, x: B.lx, s: B.ls, n: B.lw });
}
function laser(run, ev) {
  const B = run.boss; if (!B.lz) return; B.lt++;
  if (B.lz === 1 && B.lt >= B.lw) { B.lz = 2; B.lt = 0; say(ev, { k: 'beam', mega: B.lk - 1, x: B.lx, s: B.ls }); } else if (B.lz === 2 && B.lt > (B.lk === 1 ? BS.beam : BS.cbeam)) { B.lz = 0; B.lt = 0; }
}
/** both claws are gone, or the fifth round is over: the core */
export function toCore(run, ev) {
  const B = run.boss; clearPairs(run); B.ph = CORE; B.pt = 0; B.rd = 0; B.lz = 0; B.lt = 0; B.nx = B.t + BS.cpair; B.forced = B.L > 0 || B.R > 0 ? 1 : 0; say(ev, { k: 'core', forced: B.forced });
}
/** ONE tick of his clock → 'ride' as his end is over */
export function fightTick(run, ev) {
  const B = run.boss; if (!B || B.ph === GONE) return ''; B.t++; B.pt++;
  if (B.ph === ENTER) { pairs(run); if (B.pt >= BS.enter) { B.ph = CLAWS; B.pt = 0; say(ev, { k: 'fight' }); } return ''; }
  if (B.ph === DYING) return B.pt >= BS.die ? 'ride' : '';
  if (B.ph === LEAVING) { if (B.pt >= 150) B.ph = GONE; return ''; }
  if (B.t >= BS.away) { clearPairs(run); B.ph = LEAVING; B.pt = 0; B.lz = 0; say(ev, { k: 'away' }); return ''; }
  laser(run, ev);
  if (B.ph === CLAWS) {
    if (B.pt === BS.first || B.pt === BS.second) call(run, ev, 1);
    if (B.pt >= BS.round) { B.pt = 0; if (++B.rd >= BS.rounds) toCore(run, ev); }
  } else {
    if (B.pt === 1) call(run, ev, 2);
    const lit = cwarnOf(B.rd) + BS.cbeam; if (B.pt === lit + 1) say(ev, { k: 'open' }); else if (B.pt === lit + BS.open + 1) say(ev, { k: 'shut' });
    if (B.pt >= croundOf(B.rd)) { B.pt = 0; B.rd++; }
  }
  pairs(run); return '';
}
/** his numbers, for the hash */
export const FIELDS = Object.freeze(['i', 't', 'ph', 'pt', 'rd', 'L', 'R', 'C', 'lz', 'lt', 'lw', 'lk', 'lx', 'ls', 'ln', 'pd', 'c1', 'c2', 'np', 'nx', 'jump', 'forced']);
