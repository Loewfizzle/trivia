// LIGHTS OUT — THE BOT BRAIN (docs/lightsout.md "THE LAB" · "THE SIM"). PURE: a state + a seat → one input byte. The lab's `?bots=N`
// workers, the sims and the tests all play through it. Not a rule: a bot only READS the engine's state and answers the byte a thumb would
// send (it still goes through the input log like any player's). Integers only, so a sim's run is the same in every engine.
// P4: a bot plays THE REAL RUN like a player — it picks its starting gun in the opening, a card in every pick, steps out of every
// telegraph it can see (the walker's swipe, the swarmer's lunge line, THE BRUTE'S WARNING, the stomp, the overlord's landing + SLAM, THE
// CRASH's corner), keeps the horde at arm's length and walks to a downed teammate to revive them.
// P5 — HUMAN-LIKE BOTS (docs/lightsout.md "THE SIM"): a bot plays by a PROFILE. SHARP = P4's bot (a quarter-second reaction, sees every
// telegraph, looks every other tick, the fixed card order — the tests' and the sweeps' bot). DECENT = a person who plays well: ~0.5 s to
// react, notices ~75 % of the telegraphs (fewer in a crowd), a thumb that sometimes keeps the old way, reads its cards a few seconds,
// picks sensibly — now and then greedily (the shiniest card). FIRST-TIMER: slower, misses more, lets the horde come closer, worse picks,
// does not always go back for a teammate. Every coin a bot flips is ITS OWN seeded dice (mem.rng): a sim is the same run every time.
import { FP, TICK_HZ, TROOPER, ALIEN, WALKER, SWARMER, BRUTE, OVERLORD, WRECK, PICK, CARDS, CRASH } from './tuning.js';
import { nextRng, seedRng } from './rng.js';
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
/** how long each wind-up lasts ([kind × 8 + state]) */
const WIND_OF = new Int32Array(32);
WIND_OF[K_WALKER * 8 + A_WIND] = WALKER.wind; WIND_OF[K_SWARMER * 8 + A_WIND] = SWARMER.wind; WIND_OF[K_BRUTE * 8 + A_WIND] = BRUTE.track + BRUTE.lock; WIND_OF[K_BRUTE * 8 + A_WIND2] = BRUTE.stompWind;
WIND_OF[K_OVERLORD * 8 + A_WIND] = OVERLORD.slamWind; WIND_OF[K_OVERLORD * 8 + A_WIND2] = OVERLORD.castT; WIND_OF[K_OVERLORD * 8 + A_DROP] = OVERLORD.land;
/** the cards a bot likes, best first (any card not named: after these, in the deck's order) */
const LIKES = Object.freeze(['grenades', 'drones', 'turret', 'heavy', 'rapid', 'boom', 'shock', 'hole', 'tough', 'barrier', 'nano', 'field', 'hands', 'ricochet', 'chain', 'split', 'twin', 'deepcore',
  'plasma', 'vampire', 'patch', 'formation', 'guardian', 'laststand', 'minigun', 'motor', 'sharp', 'hollow', 'boots', 'barrel', 'glass', 'berserk', 'overclock', 'shotgun', 'buck', 'slam']
  .map(id => CARDS.findIndex(c => c.id === id)).filter(c => c >= 0));

/**
 * THE PROFILES. react = ticks before a wind-up is seen (+ up to `reactVar` more, the bot's own) · dodge = % of the telegraphs it notices
 * (− `crowd` a % for each alien within 72 pt past three, never under `floor`) · look = ticks between two looks · sloppy = % of looks it
 * keeps its old way · keep = how far it keeps the horde (pt) · read = ticks it reads its cards (+ up to `readVar`) · greedy / random = % of
 * picks it takes the rarest / any card instead of the sensible one · revive = % it goes back for a downed teammate (decided once a fall) ·
 * locks = it taps a lock-on now and then.
 */
export const PROFILES = Object.freeze({
  sharp: Object.freeze({ id: 'sharp', react: 5, reactVar: 0, dodge: 100, crowd: 0, floor: 100, look: 2, sloppy: 0, keep: 96, read: 8, readVar: 0, greedy: 0, random: 0, revive: 100, locks: 1, likes: 1 }),
  decent: Object.freeze({ id: 'decent', react: 8, reactVar: 4, dodge: 75, crowd: 4, floor: 40, look: 3, sloppy: 12, keep: 96, read: 40, readVar: 50, greedy: 25, random: 0, revive: 100, locks: 0, likes: 0 }),
  first: Object.freeze({ id: 'first', react: 11, reactVar: 3, dodge: 55, crowd: 5, floor: 25, look: 5, sloppy: 25, keep: 64, read: 80, readVar: 80, greedy: 20, random: 40, revive: 60, locks: 0, likes: 0 }),
});
/** a person's sense of a card (higher = better; the bot adds what it needs now): the DECENT + FIRST-TIMER picks */
const SENSE = Object.freeze({ heavy: 60, rapid: 58, boots: 35, tough: 50, barrel: 40, sharp: 42, hollow: 38, nano: 52, patch: 45, vampire: 50, barrier: 62,
  deepcore: 55, twin: 75, split: 70, plasma: 65, motor: 60, buck: 65, slam: 40, ricochet: 60, chain: 55, boom: 70, minigun: 55, shotgun: 45,
  grenades: 80, drones: 75, turret: 70, shock: 65, hole: 85, hands: 45, formation: 50, guardian: 40, field: 55, glass: 50, berserk: 45, laststand: 60, overclock: 55 });
const SENSE_OF = Int32Array.from(CARDS.map(c => SENSE[c.id] || 40)), SUSTAIN = Uint8Array.from(CARDS.map(c => (c.regen || c.heal || c.steal || c.shield || c.tfield || c.hp > 0 || c.last ? 1 : 0)));

/** a bot's own memory (the second half of a lock-on waits a tick · the move it keeps between two looks · how long it has looked at its cards ·
 *  the gun it wants: −1 = even seats the railgun, odd the laser (a first-timer: either) · its PROFILE · its own dice · which telegraphs it
 *  noticed (by the alien's serial)) — one a seat */
export function botMemory(gun = -1, profile = PROFILES.sharp, seed = 1) {
  const P = typeof profile === 'string' ? PROFILES[profile] || PROFILES.sharp : profile, rng = seedRng((seed >>> 0) * 7919 + 13);
  return { half: 0, move: STOP, wait: 0, gun, P, rng, react: P.react + (P.reactVar ? rng % (P.reactVar + 1) : 0), read: -1, helps: -1,
    seenKey: new Int32Array(ALIEN.max), seenOk: new Uint8Array(ALIEN.max) };
}
const roll = (mem, n) => (mem.rng = nextRng(mem.rng)) % n;
/** the card a bot takes from its three: SHARP = the fixed order · a person: the most sensible (what it needs now counts), sometimes the rarest, sometimes any */
function pickOf(S, seat, mem) {
  const P = mem.P, o = seat * PICK.n;
  if (P.likes) {
    for (let q = 0; q < LIKES.length; q++) for (let j = 0; j < PICK.n; j++) if (S.tdl[o + j] === LIKES[q]) return j;
    return 0;
  }
  const r = roll(mem, 100);
  if (r < P.random) return roll(mem, PICK.n);
  let k = 0, top = -1;
  const greedy = r < P.random + P.greedy, low = S.thp[seat] * 2 < S.tmhp[seat];
  for (let j = 0; j < PICK.n; j++) {
    const c = S.tdl[o + j];
    if (c < 0) continue;
    const v = greedy ? CARDS[c].rare * 1000 + SENSE_OF[c] : SENSE_OF[c] + (low && SUSTAIN[c] ? 25 : 0);
    if (v > top) { top = v; k = j; }
  }
  return k;
}

/** a spot a telegraphed attack is about to land on (the same shapes the engine hits with, a little wider) → 0 = safe, else HOW DEEP in it (the way out scores best) */
function inDanger(S, px, py, mem) {
  let deep = 0;
  if (S.crash > 0 && CRASH.warn - S.crash >= mem.react && px > WX0 && py < WY1) deep = FLEE2;
  for (let a = 0; a < ALIEN.max; a++) {
    if (!S.aon[a]) continue;
    const st = S.ast[a], kd = S.akd[a];
    if (st !== A_WIND && st !== A_WIND2 && st !== A_DASH && !(st === A_DROP && kd === K_OVERLORD)) continue;
    // (not a perfect player: a wind-up is only seen once it has shown for its reaction time — and only if it NOTICED it at all)
    if (st !== A_DASH && WIND_OF[kd * 8 + st] - S.atm[a] < mem.react) continue;
    if (!mem.seenOk[a] || mem.seenKey[a] !== S.asr[a] * 8 + (st === A_DASH ? A_WIND : st)) continue;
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

/** once a look: each telegraph it can see now is NOTICED or not — one coin per wind-up, a crowd makes it likelier to be missed */
function notice(S, seat, mem) {
  const P = mem.P, x = S.tx[seat], y = S.ty[seat], C2 = (72 * FP) * (72 * FP);
  let crowd = -1;
  for (let a = 0; a < ALIEN.max; a++) {
    if (!S.aon[a]) continue;
    const st = S.ast[a], kd = S.akd[a];
    if (st !== A_WIND && st !== A_WIND2 && st !== A_DASH && !(st === A_DROP && kd === K_OVERLORD)) continue;
    const key = S.asr[a] * 8 + (st === A_DASH ? A_WIND : st);
    if (mem.seenKey[a] === key) continue;
    if (st !== A_DASH && WIND_OF[kd * 8 + st] - S.atm[a] < mem.react) continue;
    mem.seenKey[a] = key;
    if (P.dodge >= 100) { mem.seenOk[a] = 1; continue; }
    if (crowd < 0) { crowd = 0; for (let b = 0; b < ALIEN.max; b++) { if (!S.aon[b]) continue; const dx = S.ax[b] - x, dy = S.ay[b] - y; if (dx * dx + dy * dy < C2) crowd++; } }
    let chance = P.dodge - P.crowd * (crowd > 3 ? crowd - 3 : 0);
    if (chance < P.floor) chance = P.floor;
    mem.seenOk[a] = roll(mem, 100) < chance ? 1 : 0;
  }
}

/**
 * botInput(S, seat, mem, skill) → the byte. skill −1 = gives up (walks into the aliens) · 0 = stands still (auto-fire only) · 1 = wanders on
 * a fixed pattern · 2 = PLAYS: keeps the nearest alien at arm's length, steps out of every telegraph, drifts back to the middle, walks to a
 * downed teammate to revive them; now and then it locks the nearest alien / lets go again (so the lock-on bytes are in every log).
 * EVERY skill picks a gun in the opening (even seats the railgun, odd the laser) and a card in a pick.
 */
export function botInput(S, seat, mem, skill = 2) {
  if (seat >= S.n || S.tst[seat] === OUT) { mem.half = 0; return STOP_BYTE; }
  if (S.ph === PH_OPEN) { if (mem.gun < 0 && mem.P.random) mem.gun = roll(mem, 2); return packInput(STOP, gunHalf(mem.gun >= 0 ? mem.gun : seat & 1)); }
  const x = S.tx[seat], y = S.ty[seat];
  if (S.ph === PH_PICK) {
    // (a look at the cards, then the one it likes best; the wait is by the seat so the picks don't all land on one tick)
    mem.half = 0;
    if (S.tpk[seat] >= 0) { mem.wait = 0; mem.read = -1; return STOP_BYTE; }
    if (mem.read < 0) mem.read = mem.P.read + seat * 5 + (mem.P.readVar ? roll(mem, mem.P.readVar + 1) : 0);
    if (++mem.wait < mem.read) return STOP_BYTE;
    return packInput(STOP, pickHalf(pickOf(S, seat, mem)));
  }
  mem.wait = 0; mem.read = -1;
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
  if (!half && skill > 0 && S.ph === PH_WAVE && mem.P.locks) {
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
  // (a bot LOOKS every few ticks and keeps its move between two looks — a thumb does not turn 20 times a second either; a sloppy look keeps it too)
  const P = mem.P;
  if ((S.tick + seat) % P.look !== 0) return packInput(mem.move, half);
  if (P.sloppy && roll(mem, 100) < P.sloppy) return packInput(mem.move, half);
  notice(S, seat, mem);
  let goX = HX, goY = HY, pull = 6;
  // a downed teammate, and nothing right on top of this bot → go and stand beside them (a first-timer does not always think of it)
  let helping = false, anyDown = false;
  if (near < 0 || nd > FLEE2 / 2) {
    for (let j = 0; j < S.n; j++) {
      if (j === seat || S.tst[j] !== DOWNED) continue;
      anyDown = true;
      if (mem.helps < 0) mem.helps = roll(mem, 100) < P.revive ? 1 : 0;
      if (!mem.helps) break;
      goX = S.tx[j]; goY = S.ty[j]; pull = 1; helping = true;
      break;
    }
  }
  if (!anyDown && (near < 0 || nd > FLEE2 / 2)) mem.helps = -1;
  // (P5 — nothing in its sights and the nearest alien past its gun's reach: it walks in — a short gun (the SHOTGUN) never stands off a brute
  //  that shoots from further away; P4's version of this line could never run)
  const reach = S.trng[seat] * FP;
  if (!helping && near >= 0 && S.tat[seat] < 0 && nd > reach * reach) { goX = S.ax[near]; goY = S.ay[near]; pull = 1; }
  const KEEP = (P.keep * 2 * FP) * (P.keep * 2 * FP);
  // of the 16 steps (and standing): never into a telegraph; the one farthest from its nearest alien — a pull to where it wants to be
  let best = -1, top = -Infinity;
  for (let k = 0; k <= DIRS; k++) {
    const px = k < DIRS ? x + Math.trunc(STEP * DX[k] / 1024) : x, py = k < DIRS ? y + Math.trunc(STEP * DY[k] / 1024) : y;
    if (k < DIRS && solidAt(S, px, py, TR)) continue;
    let m = KEEP;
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
    const deep = inDanger(S, px, py, mem);
    if (deep > 0) score -= FLEE2 * 64 + deep * 8;
    if (score > top) { top = score; best = k; }
  }
  mem.move = best < 0 || best === DIRS ? STOP : best;
  return packInput(mem.move, half);
}
