// LIGHTS OUT P8 — THE CUES: WHICH SOUND, WHEN (docs/lightsout.md "THE SOUND"). PURE (no Web Audio, no DOM): it reads THE PICTURE's world (the
// lockstep's predicted one — what view3d.js draws) once a drawn frame against its own memory and tells the player (sfx.js — the `sink`):
//   sink.play(id, k, pan, at, offset) · sink.loop(id, slot, on, k, pan) · sink.stop(id) · sink.quiet()
// The mix (gains, caps, gaps, ducks) is sounds.js's; here = the moment, how near, whose.
//
// NEVER TWICE, NEVER EATEN — the picture is a GUESS: a rollback takes a moment back and brings it again a few ticks earlier or later. Three rules:
//   1 · A MOMENT WITH A TICK (a shot, a hit on a trooper, a blast, a slam, a cast, going down, a revive) = (kind, who, tick), who = the seat or the
//       alien's SERIAL. A moment of the same kind + who CLOSER than the shortest time two REAL ones can lie apart (`APART`: a railgun's reload, a
//       brute's whole blast-to-blast …) IS THE SAME ONE, moved: silent — and the memory moves with it, so the real next one is measured from where
//       it stands now and is never eaten. Further apart = a new one. (So the one double left: a guess that was wrong by MORE than a whole reload.)
//   2 · A MOMENT THAT CAN HAPPEN ONCE needs no window: an alien's drop = its serial past the highest heard · its death = its serial, remembered ·
//       a hit = its health under the LOWEST this phone ever heard it at · a wave's start / its end / your pick / the blackout = the wave's number.
//   3 · A SOUND THAT LASTS (the laser, the minigun, a brute's charge) follows the state: on while it is so, off the frame it is not, a charge always at
//       the place in its file that ends WITH the blast.
// A JUMP (the first frame, a refresh's catch-up, a tab that comes back: the tick moves > JUMP) = the state is LEARNED in silence; only what is ON now sounds.
// ZERO GARBAGE: typed arrays made once; a frame makes nothing.
import { FP, TICK_MS, ARENA, ALIEN, GUNS, CAPS, FX, BRUTE, OVERLORD, WRECK, TROOPER } from './tuning.js';
import { UP, DOWNED, OUT, PH_OPEN, PH_WAVE, PH_PICK, PH_REST, K_BRUTE, K_OVERLORD, A_DROP, A_WIND, A_WIND2, A_REC, CAUSE_CALL, bossWave } from './engine.js';

const F = Object.freeze;
/** HOW NEAR, WHOSE (× the sound's own gain — sounds.js) */
export const HEAR = F({
  far: 520, least: 0.45,        // full beside you → `least` of it `far` pt away (gentle: nothing on the roof is silent)
  panAt: 260, pan: 0.45,        // a sound `panAt` pt to your side sits this far over (a phone is nearly mono: a hint, never a hard side)
  mateGun: 0.42, mateHurt: 0.32, mateDown: 0.6, mateRevive: 0.6,   // a teammate's: under yours
  stomp: 0.6,                   // THE BRUTE's stomp: its blast, softer
  land: 1.25,                   // THE OVERLORD's own drop: the beam, bigger
  chargeMate: 0.9, chargeFar: 0.85,   // a brute's charge aimed at somebody else (at you = 1) · … and never softer than this for the distance: A WARNING
});
/** the picture jumped this many ticks: learn, don't play · a moment first seen this many ticks late (a slow line's correction) is never played */
export const JUMP = 12, LATE = 6;
/** a beam counts as ON this many ticks after its last shot (the laser fires every 2nd tick, the minigun every 3rd as it spins up) */
export const HOLD = F({ laser: 4, minigun: 5, still: 400 });   // (`still` ms: the world has not moved — a wait for a line: the beams rest)
/** ms a beam's end is said for, once a frame (longer than the player's `hang` — sounds.js) */
const LET_GO = 400;
/** the shortest time two REAL moments of a kind (of one seat / one alien) lie apart, in ticks — rule 1's window (a gun's = its reload: apartShot) */
export const APART = F({
  hurt: 5,                                                    // (a trooper can be hit every tick: closer than ¼ s = one sound)
  down: TROOPER.inv + Math.floor(TROOPER.revive / (1 + CAPS.team)),   // (up again takes a revive, and then 2 s nothing hurts)
  blast: BRUTE.rec + BRUTE.stompWind - 2, big: OVERLORD.rec + 24,
});
/** the first shot after a shot: never sooner than this many ticks at the gun's rate now (BERSERK at its fullest) */
export function apartShot(S, i) {
  const g = GUNS[S.tgun[i] >= 0 ? S.tgun[i] : 0];
  let r = S.trat[i];
  if (S.d.tber[i]) { const f = S.d.tfp[i] + FX.berserkFire; r = g.rate * (f > CAPS.fire ? CAPS.fire : f) / 100; }
  return r > 0 ? Math.max(1, Math.floor(1000 / r)) : 1;
}
export const CHARGE_TICKS = BRUTE.track + BRUTE.lock, CHARGE_S = CHARGE_TICKS * TICK_MS / 1000;
/** the kinds of moments counted in `n` (every one the picture showed — what the player's caps let through is its own count) */
export const KINDS = F(['shot', 'hurt', 'downed', 'revive', 'hit', 'death', 'bruteDeath', 'drop', 'charge', 'blast', 'slam', 'cast', 'waveStart', 'waveClear', 'pick', 'crash', 'blackout', 'over', 'beaten', 'resync']);
const N = Object.fromEntries(KINDS.map((k, i) => [k, i]));

/**
 * createCues({ play, loop, stop, quiet }, { impact }) → { frame(S, me, now, big?, sure?), rest(), reset(), n, count() }
 *   frame   once a drawn frame, right after view.draw, with the same world + clock · `big` = "this is a jump" (left out: it sees for itself) · `sure` =
 *           the CONFIRMED world says the run is over (left out: the picture's own word) — the end is played on that alone: a guess never ends a run
 *   rest    the frames stop (the run is over, the page is put away): the beams + the charges are let go
 *   impact  where the crash's hit sits in its file (s — sounds.js)
 */
export function createCues(sink, { impact = 0.6 } = {}) {
  const NA = ALIEN.max, NT = 4;
  // rule 1's memory: RING moments a kind (who + when)
  const RING = 24, MK = 7, M_SHOT = 0, M_HURT = 1, M_DOWN = 2, M_REV = 3, M_BLAST = 4, M_SLAM = 5, M_CAST = 6;
  const mw = new Int32Array(RING * MK), mt = new Int32Array(RING * MK), mc = new Int32Array(MK);
  // the aliens as last seen, by slot: the serial, the kind, the state, the LOWEST health heard, where · DEAD: the serials whose death was heard
  const DEAD = 1024, dead = new Int32Array(DEAD), sr = new Int32Array(NA), kd = new Int8Array(NA), st = new Int8Array(NA), low = new Int32Array(NA), px = new Int32Array(NA), py = new Int32Array(NA);
  const tst = new Int8Array(NT), tft = new Int32Array(NT), tht = new Int32Array(NT), tsw = new Int8Array(NT), tlst = new Int8Array(NT), beam = new Int8Array(NT), gone = new Int8Array(NT), goneAt = new Float64Array(NT);
  // the charges heard now (two at most): whose · the tick it ends on · how loud · how far over · is it aimed at YOU
  const NCH = 2, cs = new Int32Array(NCH), ce = new Int32Array(NCH), ck = new Float32Array(NCH), cp = new Float32Array(NCH), cy = new Uint8Array(NCH), cseen = new Uint8Array(NCH);
  const n = new Int32Array(KINDS.length);
  let tick = -1, top = 0, wStart = 0, wClear = 0, wPick = 0, wDark = 0, crashAt = 0, ended = false, beatenAt = -1000;
  // near()'s answer (k, pan) · the ear (x, y) · when the tick last moved (ms): numbers with a fraction live in an array — a changing `let` is a new object each time
  const V = new Float64Array(5), K_ = 0, P_ = 1, X_ = 2, Y_ = 3, AT = 4;

  function reset() {
    mw.fill(0); mt.fill(-100000); mc.fill(0); dead.fill(0); sr.fill(0); st.fill(-1); low.fill(0); tft.fill(-1000); tht.fill(-1000); tst.fill(0); tsw.fill(0); tlst.fill(0); beam.fill(0); gone.fill(0);
    cs.fill(0); n.fill(0); tick = -1; V.fill(0); top = 0; wStart = wClear = wPick = wDark = 0; crashAt = 0; ended = false; beatenAt = -1000;
  }
  /** rule 1: is (kind, who, t) a moment not heard yet? (the same one, moved = no — and it is remembered where it stands now) */
  function once(kind, who, t, apart) {
    const o = kind * RING;
    let near = -1, nd = apart;
    for (let i = o; i < o + RING; i++) if (mw[i] === who + 1) { const d = t > mt[i] ? t - mt[i] : mt[i] - t; if (d < nd) { nd = d; near = i; } }
    if (near >= 0) { mt[near] = t; return false; }
    const c = o + mc[kind];
    mc[kind] = (mc[kind] + 1) % RING;
    mw[c] = who + 1; mt[c] = t;
    return true;
  }
  /** how near (x, y) is to the ear → K (× gain), P (pan) */
  function near(x, y) {
    const dx = (x - V[X_]) / FP, dy = (y - V[Y_]) / FP, d = Math.sqrt(dx * dx + dy * dy) / HEAR.far, p = dx / HEAR.panAt;
    V[K_] = d >= 1 ? HEAR.least : 1 - (1 - HEAR.least) * d;
    V[P_] = (p < -1 ? -1 : p > 1 ? 1 : p) * HEAR.pan;
  }
  const isDead = s => dead[s % DEAD] === s;
  /** is the alien of serial s still there (in another slot: a re-run can seat it elsewhere)? */
  function alive(S, s) { for (let a = 0; a < NA; a++) if (S.aon[a] && S.asr[a] === s) return true; return false; }

  // ---- THE CHARGES (rule 3)
  /** charge j sounds from the place that ends with its blast */
  function sing(j, now) {
    const left = (ce[j] - tick) * TICK_MS - (now - V[AT]), off = CHARGE_S - left / 1000;
    if (left > 120) sink.play('brute-charge', ck[j], cp[j], 0, off > 0 ? off : 0);
  }
  /** one charge is over before its time / must move: the player stops the sound whole — the other one goes on where it was */
  function resing(now) {
    sink.stop('brute-charge');
    for (let j = 0; j < NCH; j++) if (cs[j]) sing(j, now);
  }
  function charge(S, a, now) {
    const s = S.asr[a], end = S.tick + S.atm[a];
    let free = -1, weak = 0;
    for (let j = 0; j < NCH; j++) {
      if (cs[j] === s) { cseen[j] = 1; const d = end - ce[j]; if (d > 1 || d < -1) { ce[j] = end; n[N.resync]++; resing(now); } return; }
      if (!cs[j]) free = j; else if (cy[j] < cy[weak] || (cy[j] === cy[weak] && ck[j] < ck[weak])) weak = j;
    }
    near(S.ax[a], S.ay[a]);
    if (V[K_] < HEAR.chargeFar) V[K_] = HEAR.chargeFar;
    const you = S.atg[a] === me0 ? 1 : 0;
    if (!you) V[K_] *= HEAR.chargeMate;
    const fresh = S.atm[a] > CHARGE_TICKS - LATE;
    if (free < 0) { if (!fresh || you <= cy[weak]) return; cs[weak] = 0; resing(now); free = weak; }   // (a third brute: only one that means YOU, in the place of one that does not)
    if (fresh) n[N.charge]++; else n[N.resync]++;
    cs[free] = s; ce[free] = end; ck[free] = V[K_]; cp[free] = V[P_]; cy[free] = you; cseen[free] = 1;
    sing(free, now);
  }
  let me0 = -1;

  function frame(S, me, now, big = tick < 0 || S.tick - tick > JUMP || tick - S.tick > JUMP, sure = S.over > 0) {
    if (S.tick !== tick) { tick = S.tick; V[AT] = now; }
    const since = now - V[AT], T = S.tick - 1;   // (what the last tick did carries T: it ran as tick T)
    me0 = me;
    // THE EAR: your own trooper — once you are out (or only watch): whoever stands, else the middle of the roof
    let ear = me >= 0 && S.tst[me] !== OUT ? me : -1;
    for (let i = 0; i < S.n && ear < 0; i++) if (S.tst[i] !== OUT) ear = i;
    if (ear >= 0) { V[X_] = S.tx[ear]; V[Y_] = S.ty[ear]; } else { V[X_] = ARENA.w * FP / 2; V[Y_] = ARENA.h * FP / 2; }

    // ---- THE TROOPERS: the guns · a hit · down · up again
    for (let i = 0; i < S.n; i++) {
      const own = i === me, s = S.tst[i], f = S.tft[i], g = S.tgun[i], h = S.tht[i];
      if (own) { V[K_] = 1; V[P_] = 0; } else near(S.tx[i], S.ty[i]);
      const k = V[K_], p = V[P_];
      if (big) { tft[i] = f; tht[i] = h; tst[i] = s; tsw[i] = S.tsw[i]; tlst[i] = S.d.tlst[i]; if (f > -1000) once(M_SHOT, i, f, 1); if (h > -1000) once(M_HURT, i, h, 1); }
      // (the beams + the spray: on while they fire — the minigun also while its barrels still turn fast, so a hop from one alien to the next is one burst)
      const ago = S.tick - f, on = S.over || s !== UP || f < 0 || since > HOLD.still ? 0 : g === 1 ? (ago <= HOLD.laser ? 1 : 0) : g === 2 ? (ago <= HOLD.minigun || (ago <= 12 && S.d.tspn[i] > 400) ? 2 : 0) : 0;
      if (beam[i] && !on) { gone[i] = beam[i]; goneAt[i] = now; }
      if (gone[i]) { if (on || now - goneAt[i] > LET_GO) gone[i] = 0; else sink.loop(gone[i] === 1 ? 'laser' : 'minigun', i, false, 0, 0); }   // (said until the player has let it go: its `hang`)
      if (on) sink.loop(on === 1 ? 'laser' : 'minigun', i, true, own ? 1 : k * HEAR.mateGun, p);
      beam[i] = on;
      if (big) continue;
      if (f !== tft[i]) {
        tft[i] = f;
        if (f >= 0 && (g === 0 || g === 3 || g < 0) && once(M_SHOT, i, f, apartShot(S, i)) && T - f <= LATE) { n[N.shot]++; sink.play(g === 3 ? 'shotgun' : 'railgun', own ? 1 : k * HEAR.mateGun, p, 0, 0); }
      }
      if (h !== tht[i]) {
        tht[i] = h;
        if (h >= 0 && once(M_HURT, i, h, APART.hurt) && T - h <= LATE) { n[N.hurt]++; sink.play('player-hurt', own ? 1 : k * HEAR.mateHurt, p, 0, 0); }
      }
      if (s !== tst[i]) {
        const was = tst[i];
        tst[i] = s;
        if (s === DOWNED || (s === OUT && was === UP)) { if (once(M_DOWN, i, T, APART.down)) { n[N.downed]++; sink.play('downed', own ? 1 : k * HEAR.mateDown, p, 0, 0); } }
        // (UP again: a revive gives 2 s nothing hurts — a "down" that was only a wrong guess does not)
        else if (s === UP && was === DOWNED && S.tin[i] > 0) { if (once(M_REV, i, T, APART.down)) { n[N.revive]++; sink.play('revive', own ? 1 : k * HEAR.mateRevive, p, 0, 0); } }
      } else if (s === UP && S.tin[i] > 0 && (S.tsw[i] < tsw[i] || S.d.tlst[i] < tlst[i])) {
        // (THE SECOND WIND · LAST STAND: you should be down and you stand — heard as a revive)
        if (once(M_REV, i, T, APART.down)) { n[N.revive]++; sink.play('revive', own ? 1 : k * HEAR.mateRevive, p, 0, 0); }
      }
      tsw[i] = S.tsw[i]; tlst[i] = S.d.tlst[i];
    }

    // ---- THE ALIENS: the nearest hit + the nearest death of the frame are asked for (the player's gaps thin them further) — every one is counted
    let hk = 0, hp = 0, dk = 0, dp = 0, drop = 0, wp = 0;
    for (let j = 0; j < NCH; j++) cseen[j] = 0;
    for (let a = 0; a < NA; a++) {
      const s = S.aon[a] ? S.asr[a] : 0;
      if (sr[a] !== s) {
        const old = sr[a];
        // (gone from its slot: killed — unless its arrival itself was taken back, or it sits in another slot now)
        if (old && !big && S.serial >= old && !isDead(old) && !alive(S, old)) {
          dead[old % DEAD] = old;
          near(px[a], py[a]);
          if (kd[a] === K_OVERLORD) { n[N.beaten]++; beatenAt = S.tick; sink.play('overlord-beaten', 1, 0, 0, 0); }
          else if (kd[a] === K_BRUTE) { n[N.bruteDeath]++; sink.play('brute-death', V[K_], V[P_], 0, 0); }
          else { n[N.death]++; if (V[K_] > dk) { dk = V[K_]; dp = V[P_]; } }
        }
        sr[a] = s; st[a] = -1;
        if (s) {
          kd[a] = S.akd[a]; low[a] = isDead(s) ? 0 : S.ahp[a];
          if (s > top) {
            top = s;
            if (!big && S.ast[a] === A_DROP) { n[N.drop]++; near(S.ax[a], S.ay[a]); if (kd[a] === K_OVERLORD) V[K_] = HEAR.land; if (V[K_] > drop) { drop = V[K_]; wp = V[P_]; } }
          }
        }
      }
      if (!s) continue;
      const q = S.ast[a], k = kd[a];
      px[a] = S.ax[a]; py[a] = S.ay[a];
      if (S.ahp[a] < low[a]) { low[a] = S.ahp[a]; if (!big) { n[N.hit]++; near(px[a], py[a]); if (V[K_] > hk) { hk = V[K_]; hp = V[P_]; } } }
      if (k === K_BRUTE) {
        if (q === A_WIND) charge(S, a, now);
        // (the blast: the frame its recoil begins — `acd` is set by a blast, never by a stomp)
        else if (q === A_REC && st[a] !== A_REC) {
          const t = T - (BRUTE.rec - S.atm[a]);
          if (once(M_BLAST, s, t, APART.blast) && !big && T - t <= LATE) { n[N.blast]++; if (S.acd[a] === BRUTE.walk) near(S.apx[a], S.apy[a]); else { near(px[a], py[a]); V[K_] *= HEAR.stomp; } sink.play('brute-blast', V[K_], V[P_], 0, 0); }
        }
      } else if (k === K_OVERLORD && q !== st[a]) {
        near(px[a], py[a]);
        // (the slam: the file IS the impact — it starts as the ring fires · the cast: 1.2 s, its swirl ends as the pack comes)
        if (q === A_REC && st[a] === A_WIND) { if (once(M_SLAM, s, T, APART.big) && !big) { n[N.slam]++; sink.play('overlord-slam', 1, V[P_], 0, 0); } }
        else if (q === A_WIND2) { const t = T - (OVERLORD.castT - S.atm[a]); if (once(M_CAST, s, t, APART.big) && !big) { n[N.cast]++; sink.play('overlord-cast', 1, V[P_], 0, (T - t) * TICK_MS / 1000); } }
      }
      st[a] = q;
    }
    if (hk > 0) sink.play('alien-hit', hk, hp, 0, 0);
    if (dk > 0) sink.play('alien-death', dk, dp, 0, 0);
    if (drop > 0) sink.play('beam-drop', drop, wp, 0, 0);
    // (a charge nobody winds up any more: its blast has gone off = the file has ended with it — the brute died / the guess was wrong = cut it)
    for (let j = 0, cut = 0; j < NCH; j++) {
      if (cs[j] && !cseen[j]) { if (ce[j] - S.tick > 1) cut = 1; cs[j] = 0; }
      if (j === NCH - 1 && cut) resing(now);
    }

    // ---- THE RUN: a wave begins / is cleared · your card · the crash · the blackout · the end
    const w = S.wave;
    if (big) { if (S.ph !== PH_OPEN) { wStart = w; if (S.dark) wDark = w; } if (S.ph === PH_PICK || S.ph === PH_REST) wClear = w; if (me >= 0 && S.tpk[me] >= 0) wPick = w; if (S.wreck) crashAt = 1; }
    if (S.ph === PH_WAVE && w > wStart) {
      wStart = w; n[N.waveStart]++;
      const dark = S.dark && w > wDark;
      if (dark) { wDark = w; n[N.blackout]++; sink.play('blackout', 1, 0, 0, 0); }
      sink.play('wave-start', 1, 0, dark ? 0.7 : 0, 0);   // (a dark wave: the breaker falls first, the siren after it)
    }
    if (S.ph === PH_PICK && w > wClear) { wClear = w; n[N.waveClear]++; if (!(bossWave(w) && S.tick - beatenAt < 60)) sink.play('wave-clear', 1, 0, 0, 0); }
    if (me >= 0 && (S.ph === PH_PICK || S.ph === PH_REST) && S.tpk[me] >= 0 && w > wPick) { wPick = w; n[N.pick]++; sink.play('card-pick', 1, 0, 0, 0); }
    // (THE CRASH: the file starts so that its hit lands on the tick the wreck does — a refresh inside the warning joins it at its place)
    if (S.crash > 0 && !crashAt) {
      const left = (S.crash * TICK_MS - since) / 1000;
      if (left <= impact + 0.08) { crashAt = 1; n[N.crash]++; near((WRECK[0] + WRECK[2] / 2) * FP, (WRECK[1] + WRECK[3] / 2) * FP); sink.play('crash', 1, V[P_], left > impact ? left - impact : 0, left < impact ? impact - left : 0); }
    }
    if (S.over && sure && !ended) {
      ended = true;
      if (!big) { n[N.over]++; sink.play(S.cause === CAUSE_CALL ? 'overlord-beaten' : 'run-over', 1, 0, S.cause === CAUSE_CALL ? 0 : 0.7, 0); }   // (the fall first, then the sting · CALLED IT A NIGHT = a win's sound)
    }
  }
  /** the frames stop here (the run's end, a page put away): what lasts is let go — the next frame starts it again if it is still so */
  function rest() {
    for (let i = 0; i < NT; i++) beam[i] = gone[i] = 0;
    sink.stop('laser'); sink.stop('minigun');
    if (cs[0] || cs[1]) { cs[0] = cs[1] = 0; sink.stop('brute-charge'); }
  }
  reset();
  return { frame, reset, rest, n, /** the counts by name (it allocates: tests + the measure) */ count: () => Object.fromEntries(KINDS.map((k, i) => [k, n[i]])) };
}
