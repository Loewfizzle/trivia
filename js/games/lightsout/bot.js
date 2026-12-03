// LIGHTS OUT — THE BOT BRAIN (docs/lightsout.md "THE LAB" · "THE SIM"). PURE: a state + a seat → one input byte. The lab's `?bots=N`
// workers, the sims and the tests all play through it. Not a rule: a bot only READS the engine's state and answers the byte a thumb would
// send (it still goes through the input log like any player's). Integers only, so a sim's run is the same in every engine.
// P4: a bot plays THE REAL RUN like a player — it picks its starting gun in the opening, a card in every pick, steps out of every
// telegraph it can see (the walker's swipe, the swarmer's lunge line, THE BRUTE'S WARNING, the stomp, the overlord's landing + SLAM, THE
// CRASH's corner), keeps the horde at arm's length and walks to a downed teammate to revive them.
import { FP, TICK_HZ, TROOPER, ALIEN, WALKER, SWARMER, BRUTE, OVERLORD, WRECK, PICK, CARDS, CRASH } from './tuning.js';
import { DX, DY, DIRS, STOP, UP, DOWNED, OUT, STOP_BYTE, packInput, LOCK_BASE, LOCK_RELEASE, PH_OPEN, PH_WAVE, PH_PICK, K_WALKER, K_SWARMER, K_BRUTE, K_OVERLORD,
  A_DROP, A_WIND, A_DASH, A_WIND2, gunHalf, pickHalf, solidAt } from './engine.js';

const TR = TROOPER.r * FP, STEP = 24 * FP;
const FLEE = 96 * FP, FLEE2 = FLEE * FLEE, HX = 180 * FP, HY = 255 * FP;   // (home: the middle of the central roof)
const ROUND = Object.freeze([0, 2, -2, 4, -4]);
const toward = (dx, dy) => { let d = 0, top = dx * DX[0] + dy * DY[0]; for (let k = 1; k < DIRS; k++) { const v = dx * DX[k] + dy * DY[k]; if (v > top) { top = v; d = k; } } return d; };
const PAD = 16 * FP, sq = v => v * v;
const SPREAD2 = (44 * FP) * (44 * FP);
const HIT_WALK = sq(WALKER.hit * FP + PAD), HIT_BLAST = sq(BRUTE.blastR * FP + PAD), HIT_STOMP = sq(BRUTE.stompHit * FP + PAD), HIT_SLAM = sq(OVERLORD.slamR * FP + PAD), HIT_LAND = sq(OVERLORD.landR * FP + PAD);
const LUNGE_W = (SWARMER.touch + 12) * FP * Math.floor(SWARMER.dashSpeed * FP / TICK_HZ), WX0 = WRECK[0] * FP - TR - PAD, WY1 = (WRECK[1] + WRECK[3]) * FP + TR + PAD;
/** a bot's reaction time (ticks: a quarter of a second) + how long each wind-up lasts ([kind × 8 + state]) */
const REACT = 5, WIND_OF = new Int32Array(32);
WIND_OF[K_WALKER * 8 + A_WIND] = WALKER.wind; WIND_OF[K_SWARMER * 8 + A_WIND] = SWARMER.wind; WIND_OF[K_BRUTE * 8 + A_WIND] = BRUTE.track + BRUTE.lock; WIND_OF[K_BRUTE * 8 + A_WIND2] = BRUTE.stompWind;
WIND_OF[K_OVERLORD * 8 + A_WIND] = OVERLORD.slamWind; WIND_OF[K_OVERLORD * 8 + A_WIND2] = OVERLORD.castT; WIND_OF[K_OVERLORD * 8 + A_DROP] = OVERLORD.land;
/** the cards a bot likes, best first (any card not named: after these, in the deck's order) */
const LIKES = Object.freeze(['grenades', 'drones', 'turret', 'heavy', 'rapid', 'boom', 'shock', 'hole', 'tough', 'barrier', 'nano', 'field', 'hands', 'ricochet', 'chain', 'split', 'twin', 'deepcore',
  'plasma', 'vampire', 'patch', 'formation', 'guardian', 'laststand', 'minigun', 'motor', 'sharp', 'hollow', 'boots', 'barrel', 'glass', 'berserk', 'overclock', 'shotgun', 'buck', 'slam']
  .map(id => CARDS.findIndex(c => c.id === id)).filter(c => c >= 0));

/** a bot's own memory (the second half of a lock-on waits a tick · the move it keeps between two looks · how long it has looked at its cards ·
 *  the gun it wants: −1 = even seats the railgun, odd the laser) — one a seat */
export const botMemory = (gun = -1) => ({ half: 0, move: STOP, wait: 0, gun });

/** a spot a telegraphed attack is about to land on (the same shapes the engine hits with, a little wider) → 0 = safe, else HOW DEEP in it (the way out scores best) */
function inDanger(S, px, py) {
  let deep = 0;
  if (S.crash > 0 && CRASH.warn - S.crash >= REACT && px > WX0 && py < WY1) deep = FLEE2;
  for (let a = 0; a < ALIEN.max; a++) {
    if (!S.aon[a]) continue;
    const st = S.ast[a], kd = S.akd[a];
    if (st !== A_WIND && st !== A_WIND2 && st !== A_DASH && !(st === A_DROP && kd === K_OVERLORD)) continue;
    // (A DECENT PLAYER, not a perfect one: a wind-up is only seen once it has shown for a quarter of a second)
    if (st !== A_DASH && WIND_OF[kd * 8 + st] - S.atm[a] < REACT) continue;
    const dx = px - S.ax[a], dy = py - S.ay[a], d2 = dx * dx + dy * dy;
    let in2 = 0;
    if (kd === K_WALKER) in2 = HIT_WALK - d2;
    else if (kd === K_SWARMER) {
      // (the lunge's line: ahead of it, inside its width)
      const vx = S.apx[a], vy = S.apy[a], len = SWARMER.dash + 2, p = dx * vx + dy * vy, vv = vx * vx + vy * vy;
      if (p < 0 || vv === 0 || p > vv * len) continue;
      let c = dx * vy - dy * vx;
      if (c < 0) c = -c;
      if (c <= LUNGE_W) in2 = FLEE2 >> 2;   // (|v| = the dash's speed: the cross product ÷ it = how far off the line)
    } else if (kd === K_BRUTE) {
      if (st === A_WIND2) in2 = HIT_STOMP - d2;
      else { const ex = px - S.apx[a], ey = py - S.apy[a]; in2 = HIT_BLAST - (ex * ex + ey * ey); }
    } else if (kd === K_OVERLORD) in2 = (st === A_DROP ? HIT_LAND : st === A_WIND ? HIT_SLAM : 0) - d2;
    if (in2 > deep) deep = in2;
  }
  return deep;
}

/**
 * botInput(S, seat, mem, skill) → the byte. skill −1 = gives up (walks into the aliens) · 0 = stands still (auto-fire only) · 1 = wanders on
 * a fixed pattern · 2 = PLAYS: keeps the nearest alien at arm's length, steps out of every telegraph, drifts back to the middle, walks to a
 * downed teammate to revive them; now and then it locks the nearest alien / lets go again (so the lock-on bytes are in every log).
 * EVERY skill picks a gun in the opening (even seats the railgun, odd the laser) and a card in a pick.
 */
export function botInput(S, seat, mem, skill = 2) {
  if (seat >= S.n || S.tst[seat] === OUT) { mem.half = 0; return STOP_BYTE; }
  if (S.ph === PH_OPEN) return packInput(STOP, gunHalf(mem.gun >= 0 ? mem.gun : seat & 1));
  const x = S.tx[seat], y = S.ty[seat];
  if (S.ph === PH_PICK) {
    // (a look at the cards, then the one it likes best; the wait is by the seat so the picks don't all land on one tick)
    mem.half = 0;
    if (S.tpk[seat] >= 0) { mem.wait = 0; return STOP_BYTE; }
    if (++mem.wait < 8 + seat * 5) return STOP_BYTE;
    let k = 0;
    for (let q = 0; q < LIKES.length; q++) { let hit = -1; for (let j = 0; j < PICK.n; j++) if (S.tdl[seat * PICK.n + j] === LIKES[q]) hit = j; if (hit >= 0) { k = hit; break; } }
    return packInput(STOP, pickHalf(k));
  }
  mem.wait = 0;
  if (S.tst[seat] !== UP) {
    // DOWNED: crawl at the nearest standing teammate
    let t = -1, td = 0;
    for (let j = 0; j < S.n; j++) { if (j === seat || S.tst[j] !== UP) continue; const dx = S.tx[j] - x, dy = S.ty[j] - y, d2 = dx * dx + dy * dy; if (t < 0 || d2 < td) { td = d2; t = j; } }
    return t < 0 || skill < 1 ? STOP_BYTE : packInput(toward(S.tx[t] - x, S.ty[t] - y), 0);
  }
  let half = 0;
  if (mem.half) { half = mem.half; mem.half = 0; }
  let near = -1, nd = 0;
  for (let a = 0; a < ALIEN.max; a++) {
    if (!S.aon[a]) continue;
    const dx = S.ax[a] - x, dy = S.ay[a] - y, d2 = dx * dx + dy * dy;
    if (near < 0 || d2 < nd) { nd = d2; near = a; }
  }
  // (a lock-on now and then: the nearest alien at one beat, back to auto at another)
  if (!half && skill > 0 && S.ph === PH_WAVE) {
    const beat = (S.tick + seat * 37) % 160;
    if (beat === 0 && near >= 0) { half = 1 + Math.floor(near / LOCK_BASE); mem.half = 1 + (near % LOCK_BASE); }
    else if (beat === 90) { half = 1 + Math.floor(LOCK_RELEASE / LOCK_BASE); mem.half = 1 + (LOCK_RELEASE % LOCK_BASE); }
  }
  // skill −1 = GIVES UP (a measured session's time is up): walks at the nearest alien — the run ends soon. Dead against a box it takes
  // the first of that direction, 45° and 90° either side whose next step is free — always the same side first, so it walks round the corner.
  if (skill < 0) {
    if (near < 0) { const dx = HX - x, dy = HY - y; return packInput(dx * dx + dy * dy < (30 * FP) * (30 * FP) ? STOP : toward(dx, dy), 0); }
    const d = toward(S.ax[near] - x, S.ay[near] - y);
    for (let k = 0; k < 5; k++) { const c = (d + ROUND[k] + DIRS) % DIRS; if (!solidAt(S, x + Math.trunc(STEP * DX[c] / 1024), y + Math.trunc(STEP * DY[c] / 1024), TR)) return packInput(c, 0); }
    return packInput(d, 0);
  }
  if (skill === 0) return packInput(STOP, half);
  if (skill === 1) return packInput((Math.floor(S.tick / 12) * 5 + seat * 3) % 20, half);   // (16 … 19 = a pause)
  // (a bot LOOKS every other tick and keeps its move between two looks — a thumb does not turn 20 times a second either)
  if ((S.tick + seat) & 1) return packInput(mem.move, half);
  let goX = HX, goY = HY, pull = 6;
  // a downed teammate, and nothing right on top of this bot → go and stand beside them
  let helping = false;
  if (near < 0 || nd > FLEE2 / 2) {
    for (let j = 0; j < S.n; j++) {
      if (j === seat || S.tst[j] !== DOWNED) continue;
      goX = S.tx[j]; goY = S.ty[j]; pull = 1; helping = true;
      break;
    }
  }
  // aliens are about and none is in its sights (behind cover, on the other roof): it goes and finds the nearest
  else if (S.tat[seat] < 0 && nd > FLEE2) { goX = S.ax[near]; goY = S.ay[near]; pull = 1; }
  // of the 16 steps (and standing): never into a telegraph; the one farthest from its nearest alien — a pull to where it wants to be
  let best = -1, top = -Infinity;
  for (let k = 0; k <= DIRS; k++) {
    const px = k < DIRS ? x + Math.trunc(STEP * DX[k] / 1024) : x, py = k < DIRS ? y + Math.trunc(STEP * DY[k] / 1024) : y;
    if (k < DIRS && solidAt(S, px, py, TR)) continue;
    let m = FLEE2 * 4;
    for (let a = 0; a < ALIEN.max; a++) {
      if (!S.aon[a]) continue;
      const dx = S.ax[a] - px, dy = S.ay[a] - py;
      let d2 = dx * dx + dy * dy;
      if (S.akd[a] === K_OVERLORD) d2 = Math.floor(d2 / 6);   // (the overlord's ring is wide: it counts as much nearer than it stands)
      else if (S.akd[a] === K_BRUTE) d2 = Math.floor(d2 / 2);
      if (d2 < m) m = d2;
    }
    const cx = goX - px, cy = goY - py;
    let score = m - Math.floor((cx * cx + cy * cy) / pull);
    // (not on top of a teammate: one blast should never catch two — unless it is there to revive)
    if (!helping) for (let j = 0; j < S.n; j++) { if (j === seat || S.tst[j] !== UP) continue; const ex = S.tx[j] - px, ey = S.ty[j] - py, e2 = ex * ex + ey * ey; if (e2 < SPREAD2) score -= (SPREAD2 - e2) * 4; }
    const deep = inDanger(S, px, py);
    if (deep > 0) score -= FLEE2 * 64 + deep * 8;
    if (score > top) { top = score; best = k; }
  }
  mem.move = best < 0 || best === DIRS ? STOP : best;
  return packInput(mem.move, half);
}
