// THE BOUNCER — THE SPRITE VIEW (B2a — docs/bouncer.md "THE LAB" · "THE SPRITES"): Canvas 2D, NIGHT ONLY. The guests are RENDERED
// sprites (sprites.js: the pack + its flat tables); B1's block people live on in view-grey.js (`/bouncer-lab?grey`, the fallback, and
// the DRAWN pieces this view still borrows: the sign's icons, and the street + the rope until THE FRONT is in the pack).
//   THE CAMERA is the render rig's: 1.25 m up, level. k = CSS px a metre AT THE ROPE = min((H − the sign's bottom) / 1.51, W / 0.92) —
//   the rope guest shows from the knees (0.48 m over the ground = the bottom edge) to 0.29 m of head-room over a 1.70 m head. THE
//   HORIZON: yh = H − (1.25 − 0.48) × k. A party at queue scale s (1 at the rope) is drawn at S = k × s × dpr / pxm device px a master
//   px with its GROUND POINT at y = yh + 1.25 × k × s: whatever their distance, everyone's 1.25 m sits ON the horizon.
//   THE CANVASES: the STREET (once a night / a resize) · the LINE (every frame: clear, the rain, the queue far to near, the leavers,
//   the rope) · the DOORWAY's overlay (THE FRONT's, once a resize; over the line, takes no touch) · the SIGN's icons (once a rule).
//   A GUEST = ONE transform (master px → device px about the ground point; × −1 across for a MIRRORED guest: a party's side = its
//   index's parity, so the raised arm — the cuff, the ticket, the umbrella — is always on the OUTER side of the queue) + one drawImage
//   for the body + one a thing they wear, every number of it a whole one read from the pack's tables. A prop on a frame it was not
//   rendered on RIDES ITS BONE (the pack's ride matrix). Far guests (everyone past the NEXT one) are the pack's grey silhouettes.
//   Over the body, under what they wear: THE TINT LAYER (a plain garment in the guest's colour: the pack's tinted copies) and, on
//   JACKET NIGHT, THE OUTFIT's overlay — rendered for the idle frames only, so a guest in an outfit walks up and leaves on their idle.
//   Nothing in a frame builds an array, an object, a closure or a string.
import { P_CAP, P_COWBOY, P_PHONES, P_SHADES, P_LEATHER, P_HOODIE, P_HAWAII, P_TRACK, P_UMBRELLA, P_BOARD, P_BALLOON, P_BOOMBOX, P_GLOW, P_PHONE, P_TICKET, P_PARROT,
  P_GREEN, P_PINK, P_BLUE, P_ORANGE, P_VIP, IN_AWAY, IN_LET, TA_HAIR, TA_FACE, TA_NECK } from './tuning.js';
import { LM, F_PAIR } from './night.js';
import { PH_INTRO, PH_WALK } from './engine.js';
import { paintStreet, drawRope, paintSign, SLOT_S, SLOTS, PAIR_S, LEAVE_MS } from './view-grey.js';
/** THE QUEUE's SPOTS of the rendered guests (the grey view keeps B1's): the doorway's jambs take 8 % of the screen on each side and a
 * rendered guest carries their thing on their OUTER arm — the NEXT guest + the one after stand further IN than B1's block people
 * (THE READABILITY SHEET: at 0.28 an umbrella, a balloon, a phone on the next guest were behind the jamb), and a pair stands closer. */
const SLOT_X = [0, 0.24, 0.29, 0.11, 0.1, 0.05, 0.03, 0.01], PAIR_GAP = 0.14;
import { NF, NK, NO, TINT_MAX, SPN, PRN, F_ROPE, F_WALK, N_WALK, F_AWAY, F_IN, N_EXIT, K_GLOW_L, K_PHONE_L, K_TRAIT, RIDE_NO, RIDE_MOVE } from './sprites.js';

const TAU = Math.PI * 2;
/** the camera (metres): the knees at the bottom edge of the rope plane · what the screen shows of it under the sign · its width */
const KNEE = 0.48, SHOWN = 1.51, WIDE = 0.92;
/** the '@r' sprites (full size, cut 0.15 m over the ground) are drawn from this size up — below it the cut would show */
const ROPE_FROM = 0.699;
/** what raises an arm: a BIG thing (the right hand) · a SMALL thing with its own left-hand sprite · anything in the hand / on the wrist */
const BIG = (1 << P_UMBRELLA) | (1 << P_BOARD) | (1 << P_BALLOON) | (1 << P_BOOMBOX), SMALL_L = (1 << P_GLOW) | (1 << P_PHONE);
const OUTFITS = (1 << P_LEATHER) | (1 << P_HOODIE) | (1 << P_HAWAII) | (1 << P_TRACK);
const RAISED = BIG | SMALL_L | (1 << P_TICKET) | (1 << P_GREEN) | (1 << P_PINK) | (1 << P_BLUE) | (1 << P_ORANGE) | (1 << P_VIP);
/** how a party is drawn: standing · walking up (q = how far) · leaving, TURNED AWAY (off to the LEFT) · leaving, LET IN (to the RIGHT) */
const M_IDLE = 0, M_WALK = 1, M_AWAY = 2, M_IN = 3;
/** a raised-arm guest has no walk frames: they bob this much (metres) twice a walk */
const BOB = 0.012;
/** a MIRRORED guest's exit frames walk the other way, so they play the OTHER set (the pack's 'in' flipped walks LEFT). true = keep
 * their OWN set's two gesture frames (a turned-away guest never does the fist pump) and swap only the turn + the walk. */
const GESTURE_OWN = true, N_GESTURE = 2;

/** the arm state of an outfit: 0 = arms down · 1 = the right arm raised · 2 = both (a big thing AND a small one) */
export const armOf = p => ((p & BIG) && (p & SMALL_L) ? 2 : p & RAISED ? 1 : 0);

/**
 * THE VIEW. `stage` = the element the canvases live in; `signCanvas` = the sign's icon canvas; `pack` = the loaded pack (sprites.js).
 *   layout(signBottom) · night(N) · frame(R, part, now, live) · call(i, side, ok, now) · gone(i, now) · sign(rule, last) · info() ·
 *   pose(N, i0, n) (a still: THE READABILITY TEST's) · destroy()
 */
export function createView(stage, signCanvas, pack, opts = {}) {
  const bg = document.createElement('canvas'), line = document.createElement('canvas'), door = document.createElement('canvas');
  bg.className = 'bn-bg'; line.className = 'bn-line'; door.className = 'bn-door';
  stage.prepend(bg, line, door);
  const B = bg.getContext('2d', { alpha: false }), C = line.getContext('2d'), D = door.getContext('2d'), S = signCanvas.getContext('2d');
  const P = pack, IMG = P.img, SIL = P.sil, TINT = P.tint, SP = P.SP, PR = P.PR, RK = P.RK, RM = P.RM, SL = P.SL, TN = P.TN, NT = P.NT, OV = P.OV;
  // the geometry (CSS px) — set by layout(), read by every frame (hor … sag: the DRAWN street + rope's numbers, B1's)
  const G = { W: 0, H: 0, Q: 0, dpr: 1, k: 1, yh: 0, kd: 1, signB: 0, u: 1, head: 0, hor: 0, rope: 0, xl: 0, xr: 0, ry: 0, postH: 0, ropeW: 7, ropeW2: 4, sag: 0 };
  let N = null, frameNo = 0, weather = 0, reduced = false;
  // the leaving guests (a pool of three: a quick thumb can have two on their way out)
  const L = [0, 1, 2].map(() => ({ on: 0, i: 0, side: 0, t0: 0, x: 0 }));
  let ropeAt = -1e9;
  try { reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { /* a browser without it */ }

  function layout(signBottom) {
    const r = stage.getBoundingClientRect();
    G.W = Math.max(200, Math.round(r.width)); G.H = Math.max(300, Math.round(r.height));
    G.dpr = Math.min(opts.dpr || 2, Math.max(1, window.devicePixelRatio || 1));
    G.signB = signBottom;
    G.k = Math.min((G.H - signBottom) / SHOWN, G.W / WIDE);
    G.yh = G.H - (P.eye - KNEE) * G.k; G.kd = G.k * G.dpr / P.pxm;
    G.Q = Math.min(G.W, 0.95 * G.k);   // the queue's own width: the whole screen on a phone; on a wide window it stays a queue (DESKTOP COMES FREE)
    // the DRAWN street + rope (until THE FRONT is in the pack) keep B1's numbers: a figure unit = 1.7 cm, the rope 0.73 m up
    G.hor = G.yh; G.u = G.k * 0.017; G.head = G.H + (KNEE - 1.7) * G.k; G.rope = G.H + (KNEE - 0.73) * G.k;
    G.xl = 12; G.xr = G.W - 12; G.ry = Math.round(G.rope); G.postH = G.H - G.ry + 20; G.ropeW = Math.max(7, Math.round(G.u * 1.5)); G.ropeW2 = Math.max(4, Math.round(G.u * 0.9)); G.sag = Math.round(G.u * 5.5);
    for (const cv of [bg, line, door]) { cv.width = Math.round(G.W * G.dpr); cv.height = Math.round(G.H * G.dpr); cv.style.width = `${G.W}px`; cv.style.height = `${G.H}px`; }
    // THE DOORWAY (THE FRONT's overlay — the brick jambs at both screen edges): stretched to the whole stage, painted HERE, never in a frame
    door.hidden = !P.door;
    if (P.door) { D.setTransform(1, 0, 0, 1, 0, 0); D.clearRect(0, 0, door.width, door.height); D.drawImage(P.door, 0, 0, door.width, door.height); }
    if (N) paintBg();
  }

  // ---- THE STREET (once a night / a resize): THE FRONT's still scaled to COVER the stage with its horizon row ON the horizon — or,
  // while the pack has none, B1's drawn street
  function paintBg() {
    if (!P.street) { paintStreet(B, G, N.seed, weather); return; }
    const { W, H, dpr, yh } = G, hz = P.streetHor > 0 ? P.streetHor : P.streetH / 2;
    const sc = Math.max(W / P.streetW, yh / hz, (H - yh) / (P.streetH - hz));
    B.setTransform(dpr, 0, 0, dpr, 0, 0);
    B.fillStyle = '#05040f'; B.fillRect(0, 0, W, H);
    B.drawImage(P.street, (W - P.streetW * sc) / 2, yh - hz * sc, P.streetW * sc, P.streetH * sc);
  }
  function night(n) { N = n; weather = n.weather; for (const l of L) l.on = 0; ropeAt = -1e9; paintBg(); }

  // ---- ONE GUEST. The scratch of the guest being drawn lives here (a guest makes no closure, no object): their body, the frame,
  // the ground point (device px, WHOLE), the scale down (S) and across (sx = −S for a mirrored guest), "the transform was moved".
  // (MEASURED: S travels as an ARGUMENT on purpose — Chromium boxes a fraction once where it is made and every canvas call after
  // reuses that box; made inside guest() from whole numbers it was boxed again at each call: 20 → 28 KB a second.)
  let cB = 0, cF = 0, cX = 0, cY = 0, cS = 1, cSX = 1, cMoved = 0;
  /** one thing they wear (a prop sprite `k`), on the frame being drawn: as rendered, or riding its bone */
  function worn(k) {
    const at = cB * NK + k, o = at * PRN, slot = PR[o];
    if (slot < 0) return;
    const ride = RK[at * NF + cF];
    if (ride === RIDE_NO) return;
    if (ride === RIDE_MOVE) { const m = (at * NF + cF) * 4; C.setTransform(cSX * RM[m], cS * RM[m + 1], -cSX * RM[m + 1], cS * RM[m], cX + cSX * RM[m + 2], cY + cS * RM[m + 3]); cMoved = 1; }
    else if (cMoved) { C.setTransform(cSX, 0, 0, cS, cX, cY); cMoved = 0; }
    C.drawImage(IMG[slot], PR[o + 1], PR[o + 2], PR[o + 3], PR[o + 4], PR[o + 5], PR[o + 6], PR[o + 7], PR[o + 8]);
  }
  /**
   * a guest: p = their props · t = their traits · look = body | hue << 3 | variant << 6 · (gx, gy) = the ground point (device px, WHOLE) ·
   * S = device px a master px · big = at the rope's size ('@r') · mir = mirrored · far = a grey silhouette · mode + q1024 = what they do
   */
  function guest(p, t, look, gx, gy, S, big, mir, far, mode, q1024) {
    const b = look & 7, sx = mir ? -S : S;
    if (far) {
      if (SIL[b] === null) return;
      C.setTransform(sx, 0, 0, S, gx, gy);
      C.drawImage(SIL[b], SL[b * 4], SL[b * 4 + 1], SL[b * 4 + 2], SL[b * 4 + 3]);
      return;
    }
    // ---- which frame: leaving → the exit's (arms down) · walking up with the arms down → the walk · else the arm state's idle.
    // A guest in an OUTFIT (its overlay is in: JACKET NIGHT) has the idle frames only: they walk up on the idle + the bob, and leave on it.
    let arm = armOf(p), f = -1;
    const fit = p & OUTFITS ? (p & (1 << P_LEATHER) ? 0 : p & (1 << P_HOODIE) ? 1 : p & (1 << P_HAWAII) ? 2 : 3) : -1;
    const dressed = fit >= 0 && arm < 2 && OV[((b * NO + fit) * NF + arm) * SPN] >= 0;
    if (dressed) f = -1;
    else if (mode >= M_AWAY) {
      const j = (q1024 * N_EXIT) >> 10;
      let away = mode === M_AWAY;
      if (mir && (j >= N_GESTURE || !GESTURE_OWN)) away = !away;   // (a mirrored guest: the set whose flipped walk goes the real way)
      f = (away ? F_AWAY : F_IN) + j;
    } else if (mode === M_WALK && arm === 0) f = F_WALK + ((q1024 * N_WALK) >> 10) % N_WALK;
    if (f < 0 || SP[(b * NF + f) * SPN] < 0) {
      // (no such frame in the pack — or not their mode: the idle; an arm state whose atlas is not in steps down to one that is)
      while (arm > 0 && SP[(b * NF + arm) * SPN] < 0) arm--;
      f = big && SP[(b * NF + F_ROPE + arm) * SPN] >= 0 ? F_ROPE + arm : arm;
      if (mode === M_WALK && (arm > 0 || dressed) && !reduced) gy -= (Math.abs(Math.sin(q1024 * TAU / 1024)) * BOB * P.pxm * S) | 0;
    }
    const o = (b * NF + f) * SPN;
    if (SP[o] < 0) return;
    cB = b; cF = f; cX = gx; cY = gy; cS = S; cSX = sx; cMoved = 0;
    C.setTransform(sx, 0, 0, S, gx, gy);
    C.drawImage(IMG[SP[o]], SP[o + 1], SP[o + 2], SP[o + 3], SP[o + 4], SP[o + 5], SP[o + 6], SP[o + 7], SP[o + 8]);
    // THE TINT LAYER (a plain garment the GAME colours — the pack's copy of colours[hue % n]): this frame's, right over the body
    if (NT[b] > 0) { const tn = (b * NF + f) * SPN; if (TN[tn] >= 0) C.drawImage(TINT[b * TINT_MAX + ((look >> 3) & 7) % NT[b]], TN[tn + 1], TN[tn + 2], TN[tn + 3], TN[tn + 4], TN[tn + 5], TN[tn + 6], TN[tn + 7], TN[tn + 8]); }
    // THE OUTFIT (leather · hoodie · hawaiian · tracksuit — JACKET NIGHT): its overlay of this frame ('<frame>+<outfit>'), over the
    // body + its tint, under everything else a guest wears. No overlay in the pack (not packed yet / another frame): nothing.
    if (fit >= 0) { const ov = ((b * NO + fit) * NF + f) * SPN; if (OV[ov] >= 0) C.drawImage(IMG[OV[ov]], OV[ov + 1], OV[ov + 2], OV[ov + 3], OV[ov + 4], OV[ov + 5], OV[ov + 6], OV[ov + 7], OV[ov + 8]); }
    if ((p & ~OUTFITS) === 0 && t === 0) return;
    // ---- over the body, in this order: the neck's trait · the parrot · the face (paint, moustache, round glasses, sunglasses) · the
    // hair's trait · the head (headphones, cap, cowboy hat) · the wrist (a cuff / the VIP band) · the BIG thing · the SMALL one
    const hairT = (t >> (TA_HAIR * 2)) & 3, faceT = (t >> (TA_FACE * 2)) & 3, neckT = (t >> (TA_NECK * 2)) & 3;
    if (neckT) worn(K_TRAIT + TA_NECK * 3 + neckT - 1);
    if (p & (1 << P_PARROT)) worn(P_PARROT);
    if (faceT === 3) worn(K_TRAIT + TA_FACE * 3 + 2);
    if (faceT === 2) worn(K_TRAIT + TA_FACE * 3 + 1);
    if (faceT === 1) worn(K_TRAIT + TA_FACE * 3);
    if (p & (1 << P_SHADES)) worn(P_SHADES);
    if (hairT) worn(K_TRAIT + TA_HAIR * 3 + hairT - 1);
    if (p & (1 << P_PHONES)) worn(P_PHONES);
    if (p & (1 << P_CAP)) worn(P_CAP);
    if (p & (1 << P_COWBOY)) worn(P_COWBOY);
    if (p & RAISED) {
      if (p & (1 << P_GREEN)) worn(P_GREEN); else if (p & (1 << P_PINK)) worn(P_PINK); else if (p & (1 << P_BLUE)) worn(P_BLUE); else if (p & (1 << P_ORANGE)) worn(P_ORANGE); else if (p & (1 << P_VIP)) worn(P_VIP);
      if (p & (1 << P_UMBRELLA)) worn(P_UMBRELLA); else if (p & (1 << P_BOARD)) worn(P_BOARD); else if (p & (1 << P_BALLOON)) worn(P_BALLOON); else if (p & (1 << P_BOOMBOX)) worn(P_BOOMBOX);
      // (a small thing beside a big one is in the LEFT hand — its own sprite)
      if (p & (1 << P_GLOW)) worn(arm === 2 ? K_GLOW_L : P_GLOW); else if (p & (1 << P_PHONE)) worn(arm === 2 ? K_PHONE_L : P_PHONE); else if (p & (1 << P_TICKET)) worn(P_TICKET);
    }
  }

  // ---- ONE PARTY at a spot of the queue: xi = its middle (device px, WHOLE) · s1024 = its size × 1024 · a256 = its alpha × 256 (whole
  // numbers: nothing boxed on the way in) · far = grey silhouettes. A guest, or two side by side (each with their arm on the outside).
  function party(i, xi, s1024, a256, far, mode, q1024) {
    const m = i & LM, f = N.gF[m], s = s1024 / 1024;
    if (a256 < 256 || (weather === 2 && s < 0.45)) C.globalAlpha = (weather === 2 && s < 0.45 ? 0.45 + s : 1) * a256 / 256;
    if (f & F_PAIR) {
      const ss = s * PAIR_S, gap = (PAIR_GAP * G.Q * s * G.dpr) | 0, gy = ((G.yh + P.eye * G.k * ss) * G.dpr) | 0;
      guest(N.gP0[m], N.gT0[m], N.gL0[m], xi - gap, gy, G.kd * ss, ss >= ROPE_FROM, false, far, mode, q1024);
      guest(N.gP1[m], N.gT1[m], N.gL1[m], xi + gap, gy, G.kd * ss, ss >= ROPE_FROM, true, far, mode, q1024);
    } else guest(N.gP0[m], N.gT0[m], N.gL0[m], xi, ((G.yh + P.eye * G.k * s) * G.dpr) | 0, G.kd * s, s >= ROPE_FROM, (i & 1) === 1, far, mode, q1024);
    C.globalAlpha = 1;
  }
  const ease = p => p * p * (3 - 2 * p);
  const spotX = (i, k) => G.W / 2 + (i & 1 ? 1 : -1) * SLOT_X[k] * G.Q;

  /** a call was made on party i: they leave (TURN AWAY: off to the left · LET IN: the rope unclips, they walk in past the right post) */
  function call(i, side, ok, now) {
    if (!ok) return;   // (a wrong call: the buzzer holds them at the rope; they go when the next steps up)
    let l = L[0]; for (const q of L) if (!q.on) { l = q; break; }
    l.on = 1; l.i = i; l.side = side; l.t0 = now; l.x = G.W / 2;
    if (side === IN_LET) ropeAt = now;
  }
  /** the party the buzzer held goes too (as the next steps up) */
  function gone(i, now) { let l = L[0]; for (const q of L) if (!q.on) { l = q; break; } l.on = 1; l.i = i; l.side = IN_AWAY; l.t0 = now; l.x = G.W / 2; }

  /** THE ROPE across the door (in front of everyone): THE FRONT's sprites (rope0 = clipped shut … the last = unclipped) or B1's drawn one */
  function ropeAcross(open) {
    if (P.ropeN === 0) { drawRope(C, G, open); return; }
    const o = ((open * (P.ropeN - 1) + 0.5) | 0) * 8, RP = P.RP;
    C.setTransform(G.kd, 0, 0, G.kd, (G.W * G.dpr) >> 1, ((G.yh + P.eye * G.k) * G.dpr) | 0);
    C.drawImage(P.rope, RP[o], RP[o + 1], RP[o + 2], RP[o + 3], RP[o + 4], RP[o + 5], RP[o + 6], RP[o + 7]);
  }

  /** ONE FRAME: `part` = how much of the next tick has passed (0–1); `live` = a run is on (the troublemaker shows ONLY in its 2 s) */
  function frame(R, part, now, live) {
    const { W, H, dpr } = G;
    frameNo++;
    C.setTransform(1, 0, 0, 1, 0, 0); C.clearRect(0, 0, line.width, line.height);
    // ---- the rain (DRIZZLE · DOWNPOUR): one path of short strokes, their places from the frame count
    if (weather < 2 && !reduced) {
      const n = weather === 1 ? 70 : 26;
      C.setTransform(dpr, 0, 0, dpr, 0, 0); C.strokeStyle = '#9fb6ff'; C.globalAlpha = weather === 1 ? 0.34 : 0.22; C.lineWidth = 1; C.beginPath();
      for (let j = 0; j < n; j++) { const x = (j * 97 + frameNo * (2 + (j % 3))) % (W + 40) - 20, y = (j * 53 + frameNo * (17 + (j % 7))) % H; C.moveTo(x, y); C.lineTo(x - 3, y + 15); }
      C.stroke(); C.globalAlpha = 1;
    }
    if (R.ph === PH_INTRO && live) { bannedBig(R); return; }
    // ---- the queue: how far the front party has stepped up (0 = still "the next guest" · 1 = at the rope)
    const lin = R.ph === PH_WALK ? Math.min(1, (R.walk - R.wk + part) / R.walk) : R.ph > PH_WALK ? 1 : 0, p = ease(lin);
    const p256 = (p * 256) | 0, q1024 = (lin * 1023) | 0, mode = lin > 0 && lin < 1 ? M_WALK : M_IDLE;
    for (let k = SLOTS - 1; k >= 0; k--) {
      const i = R.i + k, x0 = spotX(i, k + 1), xi = ((x0 + (spotX(i, k) - x0) * p) * dpr) | 0, si = ((SLOT_S[k + 1] + (SLOT_S[k] - SLOT_S[k + 1]) * p) * 1024) | 0;
      if (k >= 2) party(i, xi, si, k === SLOTS - 1 ? p256 : 256, true, M_IDLE, 0);
      else if (k === 1) { if (p256 < 256) party(i, xi, si, 256, true, M_IDLE, 0); if (p256 > 0) party(i, xi, si, p256, false, mode, q1024); }   // (stepping into "next": the colours come up)
      else party(i, xi, si, 256, false, mode, q1024);
    }
    // ---- the guests on their way out (in front of the queue): the gesture where they stand, then the turn + the walk off, fading
    for (let j = 0; j < L.length; j++) {
      const l = L[j]; if (!l.on) continue;
      const q = (now - l.t0) / LEAVE_MS;
      if (q >= 1 || q < 0) { l.on = 0; continue; }
      const e = q * N_EXIT > N_GESTURE ? ease((q * N_EXIT - N_GESTURE) / (N_EXIT - N_GESTURE)) : 0;
      if (l.side === IN_AWAY) party(l.i, ((l.x - e * W * 0.78) * dpr) | 0, ((1 - e * 0.12) * 1024) | 0, ((1 - e) * 256) | 0, false, M_AWAY, (q * 1024) | 0);
      else party(l.i, ((l.x + e * W * 0.78) * dpr) | 0, ((1 + e * 0.12) * 1024) | 0, ((1 - e * e) * 256) | 0, false, M_IN, (q * 1024) | 0);
    }
    // ---- THE ROPE: it unclips at the right post for a LET IN, then clips back
    const rq = Math.min(1, (now - ropeAt) / (LEAVE_MS * 1.25));
    ropeAcross(rq < 1 ? Math.sin(rq * Math.PI) : 0);
  }

  /** BANNED TONIGHT: the troublemaker(s), BIG, front on, for the first two seconds of every try — their body + their two traits */
  function bannedBig(R) {
    const n = N.nban, s = n === 2 ? 0.72 : 1, gy = ((G.yh + P.eye * G.k * s) * G.dpr) | 0;
    for (let j = 0; j < n; j++) {
      const x = n === 2 ? G.W / 2 + (j ? 0.23 : -0.23) * G.Q : G.W / 2;
      guest(0, N.banT[j], N.banL[j], (x * G.dpr) | 0, gy, G.kd * s, true, j === 1, false, M_IDLE, 0);
    }
  }

  /** A STILL (THE READABILITY TEST's): the parties i0 … i0 + n − 1 of line `n2` at the rope, "next", … — no run, no motion; n = 0: nobody */
  function pose(n2, i0, n) {
    const keep = N;
    N = n2;
    C.setTransform(1, 0, 0, 1, 0, 0); C.clearRect(0, 0, line.width, line.height);
    for (let k = n - 1; k >= 0; k--) party(i0 + k, (spotX(i0 + k, k) * G.dpr) | 0, (SLOT_S[k] * 1024) | 0, 256, false, M_IDLE, 0);
    ropeAcross(0);
    N = keep;
  }

  // ---- THE SIGN's icons stay B1's DRAWN ones (the rule sign's neon art is the next pass's — B2b)
  function sign(rule, last = -1) { paintSign(signCanvas, S, G.dpr, rule, last, N ? N.family : 0); }
  /** (the lab swaps views when a later load fails: this one's canvases go) */
  function destroy() { bg.remove(); line.remove(); door.remove(); }

  return { kind: 'sprite', layout, night, frame, call, gone, sign, pose, destroy, pack: P,
    info: () => ({ kind: 'sprite', w: line.width, h: line.height, dpr: G.dpr, k: G.k, yh: G.yh, kd: G.kd, Q: G.Q, u: G.u, head: G.head, hor: G.hor, rope: G.rope, signB: G.signB, W: G.W, H: G.H }), G };
}
export { SLOT_X, SLOT_S, PAIR_GAP, PAIR_S, KNEE, SHOWN, WIDE };
