// BOT BLITZ — THE EARS (docs/botblitz.md "THE SOUND HOOKS"): one tick of the run → the hooks of cues.js. It only READS the run (and the tick's events): nothing here is
// ever written back, the rules never know. The stage calls it after every step; the mix proof + the tests call this very same file.
import { FP, MUL, SUB, UFO, BRUTE, ROGUES, ROCK, STEEL, LASER, ROCK_V, AIM_HELP, ROCK_AT, UF, RO, LIT, MG, MINIGUN } from './tuning.js';
import { gunOf, isLive, isMega, raging, leftOf, rightOf, colAt, rateNow, resultOf, ST_RUN, atShutters, untold } from './engine.js';
import { still } from './fight.js';
import { floodOn } from './flood.js';
import { CUES, GATE_CUE, EVENT_CUE } from './cues.js';
import { createDanger } from './danger.js';

/** the brute's step as it is drawn (hunters.js): HOP ticks of the run each, a foot lands on the LANDth; the sound's own body comes ~3 ticks in · in his charge one every RUSH ticks */
export const HOP = 26, LAND = 13, RUSH = 8;
/** a laser gate is heard from here on (3 s), louder and louder */
export const HUM_AT = 21600;
/** his shut core: one clang every so many ticks while your bolts bounce off it (P4C) */
export const KNOCK_EVERY = 16;
/** the side a shot on a LOCKED gate — or on GRAY STEEL (P3B) — hit in this tick (0 left, 1 right; −1 = none): the columns' own round (engine.js#fire), read back. `before` = the count + the shots
 *  as they stood before the step (it fired with those, from where its centre is now) */
export function metalOf(run, before) {
  if (run.shots === before.shots) return -1; const near = run.rows.find(r => r.l), row = near && near.y - run.y <= LIT && near.y > run.y ? near : null, steel = run.things.some(T => T.k === STEEL && T.st < 9 && T.y - run.y < LIT); if (!row && !steel) return -1;
  if (isMega(run) || raging(run)) return -1;                                                            // (his cannon has its own sound)
  const m = run.m, x = run.cx, l = leftOf(before.count, x), r = rightOf(before.count, x);
  for (let s = before.shots + 1; s <= run.shots; s++) {
    const c = Math.floor(s * 618034 % 1000000 * m / 1000000);
    // (GRAY STEEL in that column's way: it has rolled ROCK_V nearer since)
    if (steel) { const q = colAt(x, l, r, c, m), T = run.things.find(o => o.k === STEEL && o.st < 9 && (o.y - run.y === run.hit[c] || o.y - run.y + (o.v || ROCK_V) === run.hit[c]) && Math.abs(q - o.x) <= o.w + AIM_HELP); if (T) return T.x > 0 ? 1 : 0; }
    if (!row || run.hit[c] !== row.y - run.y) continue;                                        // (that column's shot ended at something nearer)
    const side = colAt(x, l, r, c, m) > 0 ? 1 : 0; if (!isLive((side ? row.r : row.l).op)) return side;
  }
  return -1;
}

/** createEars(cue) → { hear(run, ev, before), reset, danger: THE WARNING (danger.js), stepped here once a tick } · `before` = { count, shots } as they stood before the step */
export function createEars(cue) {
  let hp = new Map(), said = new Map(), charged = new Set(), sweptT = -99, clashed = -99, meltT = -99;
  const fire = { gun: 0, hits: 0, mega: false }, roll = { near: 0 }, hum = { near: 0 }, beam = { on: 0 }, heart = { on: 0 }, rumble = { on: 0 }, danger = createDanger();
  function reset() { danger.reset(); hp = new Map(); said = new Map(); charged = new Set(); sweptT = clashed = meltT = -99; }
  function hear(run, ev, before) {
    const face = run.cx > 0 ? 1 : 0, safe = danger.tick(run, ev); let flip = -1;
    for (const e of ev) {
      if (e.k === 'out') { cue(CUES.OUT, resultOf(run)); continue; }
      if (e.k === 'gate') { cue(GATE_CUE[e.op], e); if (e.op === MUL) cue(CUES.BURST, e); if (e.miss) cue(CUES.MISS, { n: e.miss }); if (e.full && run.am !== 1) cue(CUES.READY, e); else if (e.rg > e.was) cue(CUES.PICK, { k: e.rg }); continue; }
      if (e.k === 'flip') { flip = e.i * 2 + e.side; cue(CUES.FLIP, { ...e, face: e.side === face }); } else if (EVENT_CUE[e.k]) cue(EVENT_CUE[e.k], e);
      // (P4I: THE STREAM + THE AMBUSH in the sounds that are there: the clash as they meet, the charge as the wall stands there, the gun's own as the ship brings it)
      // (NO WAY BACK, P4J: steel as the army slams into its half, the pink ones start to run · the rows burst on it; a hard one is the clash)
      if (e.k === 'fixed') cue(CUES.CLANG, { x: e.side ? 1 : -1, n: 1 }); else if (e.k === 'inside') cue(CUES.CHARGE, { x: e.side ? 1 : -1 }); else if (e.k === 'clash') { if (e.n * 25 > e.from && run.t - clashed > 14) { clashed = run.t; cue(CUES.ROW, { n: e.n, free: 0, met: 1 }); } else cue(CUES.HIT, { kind: ROGUES, n: e.n }); } else if (e.k === 'broke') cue(CUES.DOWN, { kind: ROGUES, n: 0 });
      if (e.k === 'bump' || (e.k === 'swept' && run.t - sweptT >= 9)) { if (e.k === 'swept') sweptT = run.t; cue(CUES.HIT, { kind: ROGUES, n: e.n }); } else if (e.k === 'freed') { if (e.n) cue(CUES.DOWN, { kind: ROGUES, n: e.n }); else if (run.t % 3 === 0) cue(CUES.HIT, { kind: ROGUES, n: 0 }); } else if (e.k === 'ambush') cue(CUES.CHARGE, { x: 0 }); else if (e.k === 'smite') cue(CUES.ROW, { n: e.n, free: 0, met: 1 }); else if (e.k === 'melted') cue(CUES.ROW, { n: 0, free: e.n, met: 1 }); else if (e.k === 'undock' && run.am === 2) cue(CUES.READY, e);
    }
    if (run.st !== ST_RUN) return;
    // the lit pair counts: one hook a side a tick at most
    for (const r of run.rows) if (r.l) {
      for (const [side, g] of [[0, r.l], [1, r.r]]) if (isLive(g.op) && !untold(run, r, g)) {   // (P4J: a number that is set is no shot)
        const n = g.op === SUB ? -g.n : g.n, id = r.i * 2 + side, was = said.get(id);
        if (was != null && was !== n && !(id === flip && n > 0)) cue(CUES.COUNT, { i: r.i, side, n, face: side === face });
        said.set(id, n);
      }
      break;
    }
    // the army's fire + what it hits
    fire.gun = raging(run) ? MINIGUN : gunOf(run); fire.hits = run.dk || still(run) ? 0 : rateNow(run) / 60; fire.mega = isMega(run); fire.wp = run.wp; if (fire.mega && run.wp !== 1 && run.spT > 1 && run.spT % MG.step === 0) cue(CUES.TREAD); cue(CUES.FIRE, fire);
    const side = metalOf(run, before); if (side >= 0) cue(CUES.METAL, { side }); else if (run.shots !== before.shots && run.t % KNOCK_EVERY === 0 && atShutters(run)) cue(CUES.KNOCK);
    // what stands on the causeway
    roll.near = 0; beam.on = 0; hum.near = 0;
    for (const T of run.things) {
      const f = T.y - run.y;
      if (T.k === STEEL && T.st < 9 && f < ROCK_AT && f > -1500) roll.near = Math.max(roll.near, 0.25 + 0.75 * Math.max(0, 1 - Math.max(0, f) / ROCK_AT));
      else if (T.k === ROCK && T.st < 9 && T.hp > 0) {
        const was = hp.get(T.id); if (was != null && T.hp < was) cue(CUES.CHIP, { id: T.id, left: T.hp, half: was * 2 > T.n0 && T.hp * 2 <= T.n0 });
        hp.set(T.id, T.hp);
        if (f < ROCK_AT && f > -1500) roll.near = Math.max(roll.near, 0.25 + 0.75 * Math.max(0, 1 - Math.max(0, f) / ROCK_AT));
      } else if (T.k === BRUTE) { if (T.st < 2 && f < 30000 ? run.t % HOP === LAND - 3 : T.st === 3 && T.tm % RUSH === 1) cue(CUES.STEP, { x: T.x, k: T.st === 3 ? 1.25 : f > 16000 ? 0.6 : 1 }); }
      else if (T.k === UFO) beam.on = Math.max(beam.on, T.st === 3 ? 1 : T.st === 2 ? 0.35 + 0.5 * T.tm / UF.down : 0);
      else if (T.k === LASER) { if (T.st < 2 && f < HUM_AT) hum.near = Math.max(hum.near, 0.12 + 0.88 * (1 - Math.max(0, f) / HUM_AT) ** 2); }
      else if (T.k === ROGUES && T.st < 9 && f < RO.at && !charged.has(T.id)) { charged.add(T.id); cue(CUES.CHARGE, { x: T.x / FP }); }
    }
    // (AVALANCHE, P3E: one roar from the shout to the last row — the single rocks' own roll is in it)
    rumble.on = run.ac && run.ae > run.y ? Math.min(1, (run.ae - run.y) / 5000) * (0.5 + 0.5 * Math.min(1, Math.max(0, run.y - run.av) / Math.max(1, (run.ae - run.av) * 0.6))) : 0; if (rumble.on) roll.near = 0; else if (floodOn(run)) { rumble.on = 0.45; if (run.t - meltT >= 15 && ev.some(e => e.k === 'mow')) { meltT = run.t; cue(CUES.MELT); } }   // (THE FLOOD, P4K: the same roar, quiet, as long as it comes; it melts)
    cue(CUES.RUMBLE, rumble);
    cue(CUES.ROLL, roll); cue(CUES.BEAM, beam); cue(CUES.HUM, hum); heart.on = danger.heart(); cue(CUES.HEART, heart); if (safe) cue(CUES.SAFE);
    if (said.size > 200) { const keep = run.rows.length ? run.rows[0].i * 2 : 0; for (const k of said.keys()) if (k < keep) said.delete(k); }
  }
  return { hear, reset, danger };
}

