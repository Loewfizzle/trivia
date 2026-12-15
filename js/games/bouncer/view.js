// THE BOUNCER — THE SPRITE VIEW (B2a — docs/bouncer.md "THE LAB" · "THE SPRITES"; B2a-FIX 1: NOTHING COVERS WHAT YOU JUDGE): Canvas 2D,
// NIGHT ONLY. The guests are RENDERED sprites (sprites.js: the pack + its flat tables); B1's block people live on in view-grey.js
// (`/bouncer-lab?grey`, the fallback, and the DRAWN pieces this view still borrows: the street + the rope until THE FRONT is in the pack).
//   THE CAMERA is the render rig's: 1.25 m up, level. k = CSS px a metre AT THE ROPE = min((H − the sign's bottom) / 1.51, W / 0.92) —
//   the rope guest shows from the knees (0.48 m over the ground = the bottom edge) to 0.29 m of head-room over a 1.70 m head. THE
//   HORIZON: yh = H − (1.25 − 0.48) × k. A party at queue scale s (1 at the rope) is drawn at S = k × s × dpr / pxm device px a master
//   px with its GROUND POINT at y = yh + 1.25 × k × s: whatever their distance, everyone's 1.25 m sits ON the horizon.
//   THE FIT (B2a-FIX 1): the party at the rope is ALL INSIDE THE DOORWAY (0.78 m of the rope plane) — its bodies AND everything they
//   wear, measured from the pack's own sprite boxes: a wide guest (or one with an open umbrella) stands a step back (a smaller
//   scale, never under 0.5) and is shifted so both edges are in; A PAIR STANDS SIDE BY SIDE WITH A CLEAR GAP (5 cm at the rope), as
//   big as the two of them fit — never over 0.7 ×. Walking up, a party comes up the MIDDLE (it is in the doorway all the way).
//   THE QUEUE: far to near; everyone past the NEXT party is a grey silhouette. THE NEXT GUEST IS IN COLOUR ONLY WHEN WHAT THEY CARRY
//   IS CLEAR OF THE ROPE GUEST (their head + every prop: beside the rope party, inside the doorway) — else they are a grey silhouette
//   too, WITHOUT their props: a back guest's prop never sits on or beside the guest you judge. THE LEAVERS walk off BEHIND the party
//   at the front (B2a drew them in front: a let-in guest's boombox crossed the next guest's hip).
//   THE CANVASES: the STREET (once a night / a resize) · the LINE (every frame: clear, the rain, the queue far to near, the leavers,
//   the front party, the rope, THE TIMER, THE RING) · the DOORWAY's overlay (THE FRONT's, once a resize; over the line, takes no
//   touch) · the SIGN's icons (once a rule: the props' OWN sprites on a grey bust).
//   A GUEST = ONE transform (master px → device px about the ground point; × −1 across for a MIRRORED guest: a party's side = its
//   index's parity, so the raised arm — the wristband, the ticket, the umbrella — is always on the OUTER side of the queue) + one
//   drawImage for the body + one a thing they wear, every number of it a whole one read from the pack's tables. A prop on a frame it
//   was not rendered on RIDES ITS BONE (the pack's ride matrix).
//   THE ROPE'S GLOW (B2a-FIX 2): decoration only — THE SHIFT CLOCK is the HUD's number (the per-guest drain is gone with the window).
//   THE RING: at a miss the deciding prop is ringed on the guest (a dashed ring where a missing prop would be) — the lab sets it
//   (ring()), it is held while THE MISS CARD is up (the whole 1.5 s pause: nothing moves behind it — not even the rain).
//   THE LINE MOVES CLEAN (B2a-FIX 2): a guest who leaves is gone in 0.25 s (a short slide + a fade, drawn BEHIND everyone still in the
//   line); the next party waits at its spot until then (the engine's `clear`), then walks up the middle as a grey silhouette and takes
//   its colours — props and all — only once it is inside the doorway. A RULE'S BEAT: nobody at the rope, the line waits.
//   THE WRIST IS PRESENTED (B2a-FIX 2): on WRISTBAND NIGHT every guest lifts the wrist (the raised-arm frame) — the band, the ticket or
//   the bare wrist where the eye already is.
//   THE PACKAGE, PART 1 — THE STREAK YOU FEEL: the rope's glow is the streak's — a level a multiplier (×1 a thin cyan line · ×2 yellow,
//   wider · ×3 hot pink · ×4 white-hot, pulsing), a FLARE as a level is reached, and it DIES DOWN on a strike. SWIPE: the party at the
//   front follows the finger a little and TILTS about its own feet (drag()); short of a call it springs back (release()); a guest who
//   is called mid-swipe leaves from where the finger had them. THE TROUBLEMAKER's picture (banPic()) for the miss card.
//   Nothing in a frame builds an array, an object, a closure or a string.
import { P_CAP, P_COWBOY, P_PHONES, P_SHADES, P_LEATHER, P_HOODIE, P_HAWAII, P_TRACK, P_UMBRELLA, P_BOARD, P_BALLOON, P_BOOMBOX, P_GLOW, P_PHONE, P_TICKET, P_PARROT,
  P_RED, P_YELLOW, P_GREEN, P_BLUE, P_VIP, IN_AWAY, IN_LET, TA_HAIR, TA_FACE, TA_NECK, PROPS, BAN, FAMILIES, SL_HEAD, SL_FACE, SL_TORSO, SL_BIG, SL_SMALL, SL_SHOULDER, SL_WRIST } from './tuning.js';
import { LM, F_PAIR } from './night.js';
import { PH_INTRO, PH_WALK, PH_WAIT, PH_BUZZ, clearOf, multOf } from './engine.js';
import { paintStreet, drawRope, paintSign, SLOTS, PAIR_S } from './view-grey.js';
import { NF, NK, NO, TINT_MAX, SPN, PRN, PTN, F_ROPE, F_WALK, N_WALK, F_AWAY, F_IN, N_EXIT, K_GLOW_L, K_PHONE_L, K_TRAIT, RIDE_NO, RIDE_MOVE,
  PT_FACE, PT_EYES, PT_TOP, PT_HAND_R, PT_WRIST_R, PT_SH_R, PT_SH_L, PT_NECK, PT_CHIN } from './sprites.js';

/** THE QUEUE's SPOTS of the rendered guests: how far to their own side (× the queue's width) · how big (× the rope guest). The NEXT
 * party (1) stands OUT by the doorway's jamb and SMALLER than B2a's (0.47): behind, never beside. */
const SLOT_X = [0, 0.30, 0.33, 0.12, 0.1, 0.05, 0.03, 0.01], SLOT_S = [1, 0.42, 0.33, 0.24, 0.18, 0.13, 0.1, 0.07], PAIR_GAP = 0.14;
/** THE FIT: what a party at the rope must be inside (metres of the rope plane — the doorway shows 0.80) · the clear gap of a pair ·
 * a pair's largest scale · nobody at the rope smaller than this · the margin a NEXT guest's things keep from the rope party (× W) */
const OPEN_M = 0.78, PAIR_GAP_M = 0.04, PAIR_MAX = 0.7, FIT_MIN = 0.5, CLEAR_W = 0.02;

const TAU = Math.PI * 2;
/** the camera (metres): the knees at the bottom edge of the rope plane · what the screen shows of it under the sign · its width */
const KNEE = 0.48, SHOWN = 1.51, WIDE = 0.92;
/** the '@r' sprites (full size, cut 0.15 m over the ground) are drawn from this size up — below it the cut would show */
const ROPE_FROM = 0.699;
/** what raises an arm: a BIG thing (the right hand) · a SMALL thing with its own left-hand sprite · anything in the hand / on the wrist */
const BIG = (1 << P_UMBRELLA) | (1 << P_BOARD) | (1 << P_BALLOON) | (1 << P_BOOMBOX), SMALL_L = (1 << P_GLOW) | (1 << P_PHONE);
const OUTFITS = (1 << P_LEATHER) | (1 << P_HOODIE) | (1 << P_HAWAII) | (1 << P_TRACK);
const CUFFS = (1 << P_RED) | (1 << P_YELLOW) | (1 << P_GREEN) | (1 << P_BLUE);
const RAISED = BIG | SMALL_L | (1 << P_TICKET) | CUFFS | (1 << P_VIP);
/** how a party is drawn: standing · walking up (q = how far) · leaving, TURNED AWAY (off to the LEFT) · leaving, LET IN (to the RIGHT) */
const M_IDLE = 0, M_WALK = 1, M_AWAY = 2, M_IN = 3;
/** a raised-arm guest has no walk frames: they bob this much (metres) twice a walk */
const BOB = 0.012;
/** a MIRRORED guest's exit frames walk the other way, so they play the OTHER set (the pack's 'in' flipped walks LEFT). true = keep
 * their OWN set's two gesture frames (a turned-away guest never does the fist pump) and swap only the turn + the walk. */
const GESTURE_OWN = true, N_GESTURE = 2;
/** THE SIGN's icon: the body a prop is shown on (the first of these that is in the pack and may wear it) · the bust's grey */
const ICON_BODIES = [0, 1, 4, 5, 6, 2, 3], ICON_GREY = '#3b3552';
/** THE RING's dashes (made once: a frame builds no array) */
const DASH = [7, 6], NODASH = [];
/** THE LINE MOVES CLEAN (B2a-FIX 2): a leaver is gone in this long (ms) · the rope's unclip + clip back · how far a leaver slides (× W)
 * · where on the walk up (0–1) the party is inside the doorway and its colours come up, and over how much of it */
const LEAVE_MS = 250, ROPE_MS = 420, LEAVE_DX = 0.22, IN_AT = 0.5, IN_SPAN = 0.08;
/** the sign's DARK icons (B2a-FIX 2): a black leather jacket / black sunglasses on the dark sign — a rim of light round them + a lift */
const DARK_ICON = (1 << P_LEATHER) | (1 << P_SHADES);

/** THE ROPE'S GLOW = THE STREAK YOU FEEL (THE PACKAGE, PART 1): a level a streak multiplier (×1 … ×4) — the core's colour + width, the
 * halo's colour + width (master px: the rope is ~30 px thick there). A clear step at phone size: each level wider AND another colour.
 * (The steady levels' alphas are LITERALS in glow(): a computed fraction handed to the canvas is boxed by Chromium, every frame.) */
// (the fresh-eyes review, round 1: ×2 was a violet — "it sinks into the purple street and the red rope; the crisp cyan ×1 pops more":
//  a level must read HOTTER, so the scale is a flame's — cold cyan · YELLOW · hot pink · white-hot)
const GLOW_CORE = ['#27e0ff', '#ffe94d', '#ffc2ee', '#ffffff'], GLOW_HALO = ['#27e0ff', '#ffd23a', '#ff2fb4', '#ff7ad6'];
// (round 2: "×2 is the quietest step — the same thin line in another colour"; round 3: "×3 is another colour than ×2 but not HOTTER —
//  the same stripe, and magenta looks dimmer than yellow": the SIZE carries the order now — every level's line is half again to twice
//  the last one's and its halo a band wider, and ×3's core is a light hot pink, brighter than ×2's yellow reads on the red rope)
// (round 6: "×2 is only a recolour of the same thin stripe — no halo, the same footprint as ×1": an orange halo sank into the red
//  rope. ×1 is a hairline now, ×2 a band in a bright YELLOW halo that spills past the rope onto the dark street)
// (round 7: "×3 is the same thickness as ×2 with only the colour swapped — yellow even reads hotter than pink": a level is TWICE
//  the last one now, line + halo, and ×3's core is a pale pink — lighter than ×2's yellow — in its hot-pink halo)
const GLOW_W = [3, 8, 17, 30], GLOW_HW = [10, 30, 64, 112];
/** a level reached: the flare (ms) · a strike: the hot glow dies down (ms) */
const FLARE_MS = 520, DIE_MS = 380;
/** SWIPE: how much of the finger's travel the guest follows · the lean at a whole screen-width of travel (radians — about their own feet,
 * so the head moves most) · the most they lean · the spring back (ms) */
const DRAG_FOLLOW = 0.4, DRAG_TILT = 0.28, TILT_MAX = 0.16, SPRING_MS = 170;

/** the arm state of an outfit: 0 = arms down · 1 = the right arm raised · 2 = both (a big thing AND a small one) */
export const armOf = p => ((p & BIG) && (p & SMALL_L) ? 2 : p & RAISED ? 1 : 0);
/** does a guest (props p, traits t, arm state) wear prop sprite k (sprites.js PROP_KEYS: 0–20 the engine's props · 21–22 the small
 * thing in the LEFT hand · 23–31 the traits) */
function wears(p, t, k, arm) {
  if (k < K_GLOW_L) return (p >> k) & 1 ? !((k === P_GLOW || k === P_PHONE) && arm === 2) && !(k >= P_LEATHER && k <= P_TRACK) : false;
  if (k === K_GLOW_L) return arm === 2 && (p & (1 << P_GLOW)) !== 0;
  if (k === K_PHONE_L) return arm === 2 && (p & (1 << P_PHONE)) !== 0 && !(p & (1 << P_GLOW));
  const a = ((k - K_TRAIT) / 3) | 0;
  return ((t >> (a * 2)) & 3) === (k - K_TRAIT) % 3 + 1;
}

/**
 * THE VIEW. `stage` = the element the canvases live in; `signCanvas` = the sign's icon canvas; `pack` = the loaded pack (sprites.js).
 *   layout(signBottom) · night(N) · frame(R, part, now, live) · call(i, side, ok, now) · gone(i, now) · sign(rule, last) · info() ·
 *   where(i, g, prop, has, slot) + ring(n) (THE MISS CARD's ring) · probe(R) (the tests': what is drawn where) ·
 *   pose(N, i0, n) (a still: THE READABILITY TEST's) · destroy()
 */
export function createView(stage, signCanvas, pack, opts = {}) {
  const bg = document.createElement('canvas'), line = document.createElement('canvas'), door = document.createElement('canvas');
  bg.className = 'bn-bg'; line.className = 'bn-line'; door.className = 'bn-door';
  stage.prepend(bg, line, door);
  const B = bg.getContext('2d', { alpha: false }), CL = line.getContext('2d'), D = door.getContext('2d'), S = signCanvas.getContext('2d');
  let C = CL;   // (the context a guest is drawn on: the line's — or, for a moment, a card's picture: banPic)
  const P = pack, IMG = P.img, SIL = P.sil, TINT = P.tint, SP = P.SP, PR = P.PR, RK = P.RK, RM = P.RM, SL = P.SL, TN = P.TN, NT = P.NT, OV = P.OV, PT = P.PT, PB = P.PB;
  // the geometry (CSS px) — set by layout(), read by every frame (hor … sag: the DRAWN street + rope's numbers, B1's)
  const G = { W: 0, H: 0, Q: 0, dpr: 1, k: 1, yh: 0, kd: 1, signB: 0, u: 1, head: 0, hor: 0, rope: 0, xl: 0, xr: 0, ry: 0, postH: 0, ropeW: 7, ropeW2: 4, sag: 0, tf: 1, lv: 0 };
  let N = null, frameNo = 0, weather = 0, reduced = false;
  const OLD = opts.old === true, NEXT_ALL = opts.old === true || opts.next === true;
  // (`?line=old`: B2a-FIX 1's line — the walk up starts as the leaver goes, in colour from its first step, a 0.36 s leave — the cover
  //  test's RED side for the walk)
  const OLD_LINE = opts.line === 'old';
  let present = 0;   // WRISTBAND NIGHT: every guest lifts the wrist (armIn)
  let READ = 0;      // the props tonight's rules can read + the VIP's band (the probe's judge boxes)
  const readMask = f => { let m = 1 << P_VIP; for (const x of FAMILIES[f].main) m |= 1 << x; for (const x of FAMILIES[f].side) m |= 1 << x; return m; };
  let rainNo = 0;    // the rain's own clock: it stands still while a miss holds the line   // (`?next=colour`: the NEXT guest always in colour, props and all — B2a's, for the owner's A / B)
  // the leaving guests (a pool of three: a quick thumb can have two on their way out): where they stood (x0 · x1 = a pair's second) + how big
  const L = [0, 1, 2].map(() => ({ on: 0, i: 0, side: 0, t0: 0, x0: 0, x1: 0, s: 1, a: 0 }));
  let ropeAt = -1e9;
  // THE RING(s) of a miss (CSS px: x · y · w · h · dashed), at most two (a pair that both pass)
  const RB = new Float64Array(10); let ringN = 0;
  /** where()'s answer: a box on the screen (CSS px: x · y · w · h) */
  const BX = new Float64Array(4);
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
    fitFor = -1; clearFor = -1;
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
  function night(n) { N = n; weather = n.weather; present = FAMILIES[n.family].slot === SL_WRIST && !OLD ? 1 : 0; READ = readMask(n.family); for (const l of L) l.on = 0; ropeAt = -1e9; ringN = 0; fitFor = -1; clearFor = -1; wasClear = 0; gLv = 0; gUpAt = -1e9; gDieAt = -1e9; DR.i = -1; DR.x = 0; DR.a = 0; DR.relAt = 0; paintBg(); }

  // ---- THE FIT of the party at the front (its FINAL place at the rope): from the pack's own boxes — a guest's body + everything they wear
  let eL = 0, eR = 0;   // a guest's reach left / right of their ground point ON SCREEN (master px) — ext()'s answer
  /** the frame a standing guest is drawn on (their arm state's idle; one whose atlas is not in steps down) */
  /** the arm state a guest is DRAWN in: their props' — and on WRISTBAND NIGHT the wrist lifted, band or not (THE WRIST IS PRESENTED);
   * on any other night a colour band is TEXTURE: it stays down with the arm (the reviewer: guests "waving bands at the bouncer for no
   * reason" — the brightest thing on the screen, deciding nothing; a raised wrist crossed a face). The VIP's band is always shown. */
  const armIn = p => (present ? (p & RAISED ? armOf(p) : 1) : armOf(p & ~CUFFS));
  function idleOf(b, p) { let arm = armIn(p); while (arm > 0 && SP[(b * NF + arm) * SPN] < 0) arm--; return arm; }
  function ext(p, t, look, mir) {
    const b = look & 7, arm = idleOf(b, p), o = (b * NF + arm) * SPN;
    let x0 = SP[o + 5], x1 = SP[o + 5] + SP[o + 7];
    for (let k = 0; k < NK; k++) {
      if (!wears(p, t, k, arm)) continue;
      const q = (b * NK + k) * PRN;
      if (PR[q] < 0) continue;
      if (PR[q + 5] < x0) x0 = PR[q + 5];
      if (PR[q + 5] + PR[q + 7] > x1) x1 = PR[q + 5] + PR[q + 7];
    }
    if (mir) { eL = x1; eR = -x0; } else { eL = -x0; eR = x1; }
  }
  // fit()'s answer: the party's scale · its guests' middles (CSS px) · its outer edges (CSS px) — kept for the party it was made for
  let fitFor = -1, fS = 1, fX0 = 0, fX1 = 0, fL = 0, fR = 0;
  // the front party as the LAST FRAME drew it (the walk too): its middles, its scale, its colours' alpha (0 = a grey silhouette), its index
  let dX0 = 0, dX1 = 0, dS = 1, dA = 256, dI = -1;
  function fit(i) {
    if (fitFor === i) return;
    fitFor = i;
    const m = i & LM, f = N.gF[m], A = OPEN_M * P.pxm, mid = G.W / 2;
    if (OLD) {
      // (`?layout=old` — B2a's places, kept for the A / B and for the tests' RED: everyone at the middle at full size, a pair 0.14 of
      //  the width to each side at 0.7 ×, whatever they are and whatever they carry)
      const pr = (f & F_PAIR) !== 0, g0 = pr ? PAIR_GAP * G.Q : 0;
      fS = pr ? PAIR_S : 1; fX0 = mid - g0; fX1 = mid + g0;
      const ks = G.k * fS / P.pxm;
      ext(N.gP0[m], N.gT0[m], N.gL0[m], pr ? false : (i & 1) === 1); fL = fX0 - eL * ks; fR = fX0 + eR * ks;
      if (pr) { ext(N.gP1[m], N.gT1[m], N.gL1[m], true); fR = fX1 + eR * ks; }
      return;
    }
    if (f & F_PAIR) {
      ext(N.gP0[m], N.gT0[m], N.gL0[m], false); const l0 = eL, r0 = eR;
      ext(N.gP1[m], N.gT1[m], N.gL1[m], true);
      // (the gap is the SCREEN's: 4 cm of the rope plane between the two, however small they stand)
      const gap = PAIR_GAP_M * P.pxm, tot = l0 + r0 + eL + eR;
      let s = (A - gap) / tot; if (s > PAIR_MAX) s = PAIR_MAX; if (s < FIT_MIN) s = FIT_MIN;
      const ks = G.k * s / P.pxm, gs = gap * G.k / P.pxm, wide = tot * ks + gs;
      fS = s; fL = mid - wide / 2; fR = mid + wide / 2; fX0 = fL + l0 * ks; fX1 = fX0 + (r0 + eL) * ks + gs;
      return;
    }
    ext(N.gP0[m], N.gT0[m], N.gL0[m], (i & 1) === 1);
    let s = A / (eL + eR); if (s > 1) s = 1; if (s < FIT_MIN) s = FIT_MIN;
    const ks = G.k * s / P.pxm, half = A * G.k / P.pxm / 2;
    let x = mid;
    if (eL * ks > half) x = mid - half + eL * ks; else if (eR * ks > half) x = mid + half - eR * ks;
    fS = s; fX0 = x; fX1 = x; fL = x - eL * ks; fR = x + eR * ks;
  }
  // ---- IS THE NEXT GUEST CLEAR of the party at the rope: their head + everything they wear beside it (by CLEAR_W × W) and inside the
  // doorway. A pair at the rope fills the doorway; a pair as the next party is two half-hidden guests: never.
  let clearFor = -1, clearV = 0, wasClear = 0;
  function nextClear(i0) {
    const i1 = i0 + 1, m1 = i1 & LM;
    if ((N.gF[i0 & LM] | N.gF[m1]) & F_PAIR) return 0;
    fit(i0);
    const p = N.gP0[m1], t = N.gT0[m1], b = N.gL0[m1] & 7, arm = idleOf(b, p), mir = (i1 & 1) === 1, pt = (b * 3 + arm) * PTN;
    if (!P.parts[b]) return 0;
    // (their head = the face's box, a quarter wider: the ears, the hair)
    const fw = PT[pt + PT_FACE + 2] - PT[pt + PT_FACE];
    let x0 = PT[pt + PT_FACE] - fw / 4, x1 = PT[pt + PT_FACE + 2] + fw / 4;
    for (let k = 0; k < NK; k++) {
      if (!wears(p, t, k, arm)) continue;
      const q = (b * NK + k) * PRN;
      if (PR[q] < 0) continue;
      if (PR[q + 5] < x0) x0 = PR[q + 5];
      if (PR[q + 5] + PR[q + 7] > x1) x1 = PR[q + 5] + PR[q + 7];
    }
    const ks = G.k * SLOT_S[1] / P.pxm, x = spotX(i1, 1), a = mir ? x - x1 * ks : x + x0 * ks, z = mir ? x - x0 * ks : x + x1 * ks;
    const pad = CLEAR_W * G.W, half = OPEN_M * G.k / 2 + 0.01 * G.k;
    return (z < fL - pad || a > fR + pad) && a >= G.W / 2 - half && z <= G.W / 2 + half ? 1 : 0;
  }

  // ---- ONE GUEST. The scratch of the guest being drawn lives here (a guest makes no closure, no object): their body, the frame,
  // the ground point (device px, WHOLE), the scale down (S) and across (sx = −S for a mirrored guest), "the transform was moved".
  // (MEASURED: S travels as an ARGUMENT on purpose — Chromium boxes a fraction once where it is made and every canvas call after
  // reuses that box; made inside guest() from whole numbers it was boxed again at each call: 20 → 28 KB a second.)
  let cB = 0, cF = 0, cX = 0, cY = 0, cS = 1, cSX = 1, cMoved = 0;
  // THE LEAN (SWIPE): the guest being drawn is turned about their own ground point — tC / tS = its cosine / sine (1 · 0 = upright: the
  // plain transforms, nothing computed). Set by the front party's / a leaver's draw, cleared right after.
  let tC = 1, tS = 0;
  let offRef = 0;    // how many times a thing shown RAISED (a held thing, a band) was drawn on a frame it was not rendered for
  // THE DRAG: the party the finger holds (its index; −1 = none) · where the finger has it (CSS px, already × DRAG_FOLLOW) · its lean ·
  // the spring back (its start time; 0 = held) from (x, lean)
  const DR = { i: -1, x: 0, a: 0, relAt: 0, x0: 0, a0: 0 };
  /** one thing they wear (a prop sprite `k`), on the frame being drawn: as rendered, or riding its bone */
  function worn(k) {
    const at = cB * NK + k, o = at * PRN, slot = PR[o];
    if (slot < 0) return;
    const ride = RK[at * NF + cF];
    if (ride === RIDE_NO) return;
    if (ride === RIDE_MOVE) {
      if (k >= P_UMBRELLA && k !== P_PARROT && k < K_TRAIT) offRef++;   // (a held thing / a band riding a bone: never — the tests read it)
      const m = (at * NF + cF) * 4;
      if (tS !== 0) {   // (leaning: the ride's matrix turned about the guest's ground point)
        const a = cSX * RM[m], b = cS * RM[m + 1], c = -cSX * RM[m + 1], d = cS * RM[m], e = cSX * RM[m + 2], f = cS * RM[m + 3];
        C.setTransform(tC * a - tS * b, tS * a + tC * b, tC * c - tS * d, tS * c + tC * d, cX + tC * e - tS * f, cY + tS * e + tC * f);
      } else C.setTransform(cSX * RM[m], cS * RM[m + 1], -cSX * RM[m + 1], cS * RM[m], cX + cSX * RM[m + 2], cY + cS * RM[m + 3]);
      cMoved = 1;
    } else if (cMoved) { if (tS !== 0) C.setTransform(tC * cSX, tS * cSX, -tS * cS, tC * cS, cX, cY); else C.setTransform(cSX, 0, 0, cS, cX, cY); cMoved = 0; }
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
      if (tS !== 0) C.setTransform(tC * sx, tS * sx, -tS * S, tC * S, gx, gy); else C.setTransform(sx, 0, 0, S, gx, gy);
      C.drawImage(SIL[b], SL[b * 4], SL[b * 4 + 1], SL[b * 4 + 2], SL[b * 4 + 3]);
      return;
    }
    // ---- which frame: leaving → the exit's (arms down) · walking up with the arms down → the walk · else the arm state's idle.
    // A guest in an OUTFIT (its overlay is in: JACKET NIGHT) has the idle frames only: they walk up on the idle + the bob, and leave on it.
    let arm = armIn(p), f = -1;
    const fit = p & OUTFITS ? (p & (1 << P_LEATHER) ? 0 : p & (1 << P_HOODIE) ? 1 : p & (1 << P_HAWAII) ? 2 : 3) : -1;
    const dressed = fit >= 0 && arm < 2 && OV[((b * NO + fit) * NF + arm) * SPN] >= 0;
    // (THE PACKAGE, PART 1 — THE FLOATING WRISTBAND, the owner at 402 pt: "a band floating beside the guest while they walk": the exit
    //  frames turn the body and drop the arms, and a band / a held thing — rendered ONCE, for the RAISED wrist seen from the front —
    //  rode its bone onto them, off the wrist, beside the hip. A guest who shows a raised arm LEAVES ON THEIR STANDING FRAME (the
    //  slide + the fade): a thing shown raised is only ever drawn on the frame it was rendered for.)
    if (dressed) f = -1;
    else if (mode >= M_AWAY && arm === 0) {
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
    if (tS !== 0) C.setTransform(tC * sx, tS * sx, -tS * S, tC * S, gx, gy); else C.setTransform(sx, 0, 0, S, gx, gy);
    C.drawImage(IMG[SP[o]], SP[o + 1], SP[o + 2], SP[o + 3], SP[o + 4], SP[o + 5], SP[o + 6], SP[o + 7], SP[o + 8]);
    // THE TINT LAYER (a plain garment the GAME colours — the pack's copy of colours[hue % n]): this frame's, right over the body
    if (NT[b] > 0) { const tn = (b * NF + f) * SPN; if (TN[tn] >= 0) C.drawImage(TINT[b * TINT_MAX + ((look >> 3) & 7) % NT[b]], TN[tn + 1], TN[tn + 2], TN[tn + 3], TN[tn + 4], TN[tn + 5], TN[tn + 6], TN[tn + 7], TN[tn + 8]); }
    // THE OUTFIT (leather · hoodie · hawaiian · tracksuit — JACKET NIGHT): its overlay of this frame ('<frame>+<outfit>'), over the
    // body + its tint, under everything else a guest wears. No overlay in the pack (not packed yet / another frame): nothing.
    if (fit >= 0) { const ov = ((b * NO + fit) * NF + f) * SPN; if (OV[ov] >= 0) C.drawImage(IMG[OV[ov]], OV[ov + 1], OV[ov + 2], OV[ov + 3], OV[ov + 4], OV[ov + 5], OV[ov + 6], OV[ov + 7], OV[ov + 8]); }
    if ((p & ~OUTFITS) === 0 && t === 0) return;
    // ---- over the body, in this order: the neck's trait · the parrot · the face (the moustache, round glasses,
    // sunglasses) · the hair's trait · the head (headphones, cap, cowboy hat) · the wrist (a band / the VIP's) · the BIG thing · the SMALL one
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
      if (p & (1 << P_RED)) worn(P_RED); else if (p & (1 << P_YELLOW)) worn(P_YELLOW); else if (p & (1 << P_GREEN)) worn(P_GREEN); else if (p & (1 << P_BLUE)) worn(P_BLUE); else if (p & (1 << P_VIP)) worn(P_VIP);
      if (p & (1 << P_UMBRELLA)) worn(P_UMBRELLA); else if (p & (1 << P_BOARD)) worn(P_BOARD); else if (p & (1 << P_BALLOON)) worn(P_BALLOON); else if (p & (1 << P_BOOMBOX)) worn(P_BOOMBOX);
      // (a small thing beside a big one is in the LEFT hand — its own sprite)
      if (p & (1 << P_GLOW)) worn(arm === 2 ? K_GLOW_L : P_GLOW); else if (p & (1 << P_PHONE)) worn(arm === 2 ? K_PHONE_L : P_PHONE); else if (p & (1 << P_TICKET)) worn(P_TICKET);
    }
  }

  // ---- ONE PARTY at a spot of the queue BEHIND the front: xi = its middle (device px, WHOLE) · s1024 = its size × 1024 · a256 = its
  // alpha × 256 (whole numbers: nothing boxed on the way in) · far = grey silhouettes. A guest, or two side by side.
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
  /** THE PARTY AT THE FRONT (or on its way out): each guest at their own middle (x0 · x1, CSS px) at scale s — THE FIT's places */
  function placed(i, x0, x1, s, a256, far, mode, q1024) {
    const m = i & LM, f = N.gF[m], gy = ((G.yh + P.eye * G.k * s) * G.dpr) | 0;
    if (a256 < 256) C.globalAlpha = a256 / 256;
    guest(N.gP0[m], N.gT0[m], N.gL0[m], (x0 * G.dpr) | 0, gy, G.kd * s, s >= ROPE_FROM, f & F_PAIR ? false : (i & 1) === 1, far, mode, q1024);
    if (f & F_PAIR) guest(N.gP1[m], N.gT1[m], N.gL1[m], (x1 * G.dpr) | 0, gy, G.kd * s, s >= ROPE_FROM, true, far, mode, q1024);
    C.globalAlpha = 1;
  }
  const ease = p => p * p * (3 - 2 * p);
  const spotX = (i, k) => G.W / 2 + (i & 1 ? 1 : -1) * SLOT_X[k] * G.Q;

  /** a call was made on party i: they leave (TURN AWAY: off to the left · LET IN: the rope unclips, they walk in past the right post) */
  function call(i, side, ok, now) {
    if (!ok) return;   // (a wrong call: the buzzer holds them at the rope; they go when the next steps up)
    leave(i, side, now);
    if (side === IN_LET) ropeAt = now;
  }
  /** the party the buzzer held goes too (as the next steps up) */
  function gone(i, now) { leave(i, IN_AWAY, now); ringN = 0; }
  function leave(i, side, now) {
    let l = L[0]; for (const q of L) if (!q.on) { l = q; break; }
    fit(i);
    l.on = 1; l.i = i; l.side = side; l.t0 = now; l.x0 = fX0; l.x1 = fX1; l.s = fS; l.a = 0;
    // (called mid-swipe: they leave from where the finger had them, leaning its way — then the finger holds nobody)
    if (DR.i === i) { const x = dragX(now); l.x0 += x; l.x1 += x; l.a = dragA(now); DR.i = -1; DR.x = 0; DR.a = 0; DR.relAt = 0; }
  }
  // ---- SWIPE (THE PACKAGE, PART 1): the lab's finger → the party at the front
  /** the finger has party i `dx` CSS px off its place (the raw travel): it follows a little and leans that way */
  function drag(i, dx) {
    DR.i = i; DR.relAt = 0; DR.x = dx * DRAG_FOLLOW;
    const a = dx / G.W * DRAG_TILT; DR.a = a > TILT_MAX ? TILT_MAX : a < -TILT_MAX ? -TILT_MAX : a;
  }
  /** the finger let go short of a call (or the call was wrong / dropped): the guest springs back */
  function release(now) {
    if (DR.i < 0 || DR.relAt > 0) return;
    if (reduced || (DR.x === 0 && DR.a === 0)) { DR.i = -1; DR.x = 0; DR.a = 0; return; }
    DR.relAt = now; DR.x0 = DR.x; DR.a0 = DR.a;
  }
  /** where the dragged party is now: held = as the finger has it · let go = on its way back (an ease out, done in SPRING_MS) */
  function spring(now) { const q = (now - DR.relAt) / SPRING_MS; if (q >= 1 || q < 0) { DR.i = -1; DR.x = 0; DR.a = 0; DR.relAt = 0; return 0; } const k = 1 - q; return k * k * k; }
  const dragX = now => (DR.i < 0 ? 0 : DR.relAt > 0 ? DR.x0 * spring(now) : DR.x);
  const dragA = now => (DR.i < 0 ? 0 : DR.relAt > 0 ? DR.a0 * spring(now) : DR.a);
  /** the lean a guest is drawn with from here on (0 = upright) */
  function lean(a) { if (a === 0) { tC = 1; tS = 0; } else { tC = Math.cos(a); tS = Math.sin(a); } }

  /** THE ROPE across the door (in front of everyone): THE FRONT's sprites (rope0 = clipped shut … the last = unclipped) or B1's drawn one */
  function ropeAcross(open) {
    if (P.ropeN === 0) { drawRope(C, G, open); return; }
    const o = ((open * (P.ropeN - 1) + 0.5) | 0) * 8, RP = P.RP;
    C.setTransform(G.kd, 0, 0, G.kd, (G.W * G.dpr) >> 1, ((G.yh + P.eye * G.k) * G.dpr) | 0);
    C.drawImage(P.rope, RP[o], RP[o + 1], RP[o + 2], RP[o + 3], RP[o + 4], RP[o + 5], RP[o + 6], RP[o + 7]);
  }
  /**
   * THE ROPE'S GLOW (THE STREAK YOU FEEL): level lv (0 … 3 = ×1 … ×4) along the rope's own line (the pack's: three points of it, master
   * px → a curve through them, short strokes, whole numbers) — a halo under a bright core. a256 = how much of it shows (× 256: the rope
   * swinging open, a glow dying down) · f256 = the flare of a level just reached (× 256: wider + brighter, gone in FLARE_MS).
   */
  function glow(lv, a256, f256, now) {
    const RL = P.RL, n = 24;
    C.setTransform(G.kd, 0, 0, G.kd, (G.W * G.dpr) >> 1, ((G.yh + P.eye * G.k) * G.dpr) | 0);
    C.lineCap = 'round';
    // (×4 breathes: the halo a little wider and back, ~1.3 times a second — a whole number of px)
    const pulse = lv === 3 && !reduced ? ((Math.sin(now / 120) * 7) | 0) : 0;
    for (let pass = 0; pass < 2; pass++) {
      C.strokeStyle = pass ? GLOW_CORE[lv] : GLOW_HALO[lv];
      C.lineWidth = pass ? GLOW_W[lv] + ((f256 * 6) >> 8) : GLOW_HW[lv] + pulse + ((f256 * GLOW_HW[lv]) >> 9);
      // (a steady glow: its alpha is one of these LITERALS — nothing computed; only a flare / a glow fading in or out computes one)
      if (a256 >= 256 && f256 === 0) C.globalAlpha = pass ? 1 : lv === 0 ? 0.3 : lv === 1 ? 0.55 : lv === 2 ? 0.6 : 0.68;
      else C.globalAlpha = (pass ? 256 : lv === 0 ? 77 : lv === 1 ? 141 : lv === 2 ? 154 : 174) * a256 / 65536 * (pass ? 1 : 1 + f256 / 512);
      C.beginPath();
      for (let j = 0; j <= n; j++) {
        const t = ((256 * j / n) | 0), u = 256 - t;
        const x = (u * u * RL[0] + 2 * u * t * RL[2] + t * t * RL[4]) >> 16, y = (u * u * RL[1] + 2 * u * t * RL[3] + t * t * RL[5]) >> 16;
        if (j) C.lineTo(x, y); else C.moveTo(x, y);
      }
      C.stroke();
    }
    C.globalAlpha = 1; C.lineCap = 'butt';
  }
  // the streak's level as the last frame saw it · when it last rose (the flare) · when it last fell (the glow dies down) from which level
  let gLv = 0, gUpAt = -1e9, gDieAt = -1e9, gDieLv = 0;

  /** ONE FRAME: `part` = how much of the next tick has passed (0–1); `live` = a run is on; `ban` = THE TROUBLEMAKER'S CARD is up (the
   * page's, before the run: BANNED TONIGHT stands big until GOT HIM) */
  function frame(R, part, now, live, ban) {
    const { W, H, dpr } = G;
    frameNo++;
    C.setTransform(1, 0, 0, 1, 0, 0); C.clearRect(0, 0, line.width, line.height);
    // ---- the rain (DRIZZLE · DOWNPOUR): one path of short strokes, their places from the frame count
    if (!(live && R.ph === PH_BUZZ)) rainNo++;   // (A MISS: nothing moves behind the card — the rain neither)
    if (weather < 2 && !reduced) {
      const n = weather === 1 ? 70 : 26;
      C.setTransform(dpr, 0, 0, dpr, 0, 0); C.strokeStyle = '#9fb6ff'; C.globalAlpha = weather === 1 ? 0.34 : 0.22; C.lineWidth = 1; C.beginPath();
      // (under the sign only: rain over the HUD hatched the strike boxes — the reviewer read one as half used)
      const top = G.signB | 0, span = H - top;
      for (let j = 0; j < n; j++) { const x = (j * 97 + rainNo * (2 + (j % 3))) % (W + 40) - 20, y = top + (j * 53 + rainNo * (17 + (j % 7))) % span; C.moveTo(x, y); C.lineTo(x - 3, y + 15); }
      C.stroke(); C.globalAlpha = 1;
    }
    if (ban || (R.ph === PH_INTRO && live)) { bannedBig(R); return; }
    // ---- the queue: how far the front party has stepped up (0 = still "the next guest" · 1 = at the rope). THE LINE MOVES CLEAN: the
    // first `clear` ticks of the walk it waits (the leaver goes first); in a rule's beat nobody is at the rope (0)
    const cl = OLD_LINE ? 0 : clearOf(R.T);
    const lin = R.ph === PH_WALK ? Math.max(0, Math.min(1, (R.walk - R.wk + part - cl) / (R.walk - cl))) : R.ph === PH_WAIT || R.ph === PH_BUZZ ? 1 : 0, p = ease(lin);
    const p256 = (p * 256) | 0, q1024 = (lin * 1023) | 0, mode = lin > 0 && lin < 1 ? M_WALK : M_IDLE;
    // (is the NEXT party clear of the one at the front — asked once a front party; the party now at the front remembers what it was)
    if (clearFor !== R.i) { wasClear = clearFor === R.i - 1 ? clearV : 0; clearFor = R.i; clearV = NEXT_ALL ? 1 : nextClear(R.i); }
    for (let k = SLOTS - 1; k >= 1; k--) {
      const i = R.i + k, x0 = spotX(i, k + 1), xi = ((x0 + (spotX(i, k) - x0) * p) * dpr) | 0, si = ((SLOT_S[k + 1] + (SLOT_S[k] - SLOT_S[k + 1]) * p) * 1024) | 0;
      if (k >= 2) party(i, xi, si, k === SLOTS - 1 ? p256 : 256, true, M_IDLE, 0);
      else if (clearV && p256 > 0) { if (p256 < 256) party(i, xi, si, 256, true, M_IDLE, 0); party(i, xi, si, p256, false, M_IDLE, 0); }   // (stepping into "next", clear of the rope party: the colours come up)
      else party(i, xi, si, 256, true, M_IDLE, 0);
    }
    // ---- the guests on their way out — BEHIND the party at the front (and the NEXT party waits for them): B2a-FIX 2, gone in 0.25 s —
    // the turn + the walk off, a short slide to their side, fading fast (B2a-FIX 1's gesture where they stood held the line up)
    for (let j = 0; j < L.length; j++) {
      const l = L[j]; if (!l.on) continue;
      const q = (now - l.t0) / (OLD_LINE ? 360 : LEAVE_MS);
      if (q >= 1 || q < 0) { l.on = 0; continue; }
      if (OLD_LINE) {
        const e = q * N_EXIT > N_GESTURE ? ease((q * N_EXIT - N_GESTURE) / (N_EXIT - N_GESTURE)) : 0, dx = (l.side === IN_AWAY ? -e : e) * W * 0.78;
        placed(l.i, l.x0 + dx, l.x1 + dx, l.s * (l.side === IN_AWAY ? 1 - e * 0.12 : 1 + e * 0.12), ((l.side === IN_AWAY ? 1 - e : 1 - e * e) * 256) | 0, false, l.side === IN_AWAY ? M_AWAY : M_IN, (q * 1024) | 0);
        continue;
      }
      const e = ease(q), dx = (l.side === IN_AWAY ? -e : e) * W * LEAVE_DX;
      if (l.a !== 0) lean(l.a * (1 + e));   // (swiped away: they go as the finger sent them, leaning on)
      placed(l.i, l.x0 + dx, l.x1 + dx, l.s * (1 - e * 0.06), ((1 - q) * (1 - q) * 256) | 0, false, l.side === IN_AWAY ? M_AWAY : M_IN, ((N_GESTURE + q * (N_EXIT - N_GESTURE)) * 1024 / N_EXIT) | 0);
      if (l.a !== 0) lean(0);
    }
    // ---- THE PARTY AT THE FRONT: up the MIDDLE to THE FIT's place (its x closes in faster than it grows: inside the doorway all the way)
    fit(R.i);
    {
      const i = R.i, pair = (N.gF[i & LM] & F_PAIR) !== 0, s0 = SLOT_S[1] * (pair ? PAIR_S : 1), s = s0 + (fS - s0) * p;
      const xq = OLD_LINE ? 1 - (1 - lin) * (1 - lin) : lin >= IN_AT ? 1 : ease(lin / IN_AT);
      const sx = spotX(i, 1), g0 = pair ? PAIR_GAP * G.Q * SLOT_S[1] : 0;
      let x0 = sx - g0 + (fX0 - sx + g0) * xq, x1 = sx + g0 + (fX1 - sx - g0) * xq;
      // SWIPE: the finger has this party — it follows a little and leans (a finger on a guest who has gone holds nobody)
      if (DR.i >= 0) { if (DR.i !== i) { DR.i = -1; DR.x = 0; DR.a = 0; DR.relAt = 0; } else { const dx = dragX(now); x0 += dx; x1 += dx; lean(dragA(now)); } }
      let a = 256;
      if (OLD_LINE) { if (!wasClear && lin < 0.25) a = (lin * 1024) | 0; }
      // (B2a-FIX 2: a grey silhouette until it stands INSIDE THE DOORWAY — at IN_AT of the way up it is at its own place, smaller — then
      //  its colours + its props come up: nothing of what you judge ever shows by the jamb or behind another guest)
      else if (!NEXT_ALL && lin < IN_AT + IN_SPAN) a = lin <= IN_AT ? 0 : ((lin - IN_AT) * 256 / IN_SPAN) | 0;
      // (the grey silhouette fades OUT as the colours come IN, over a short span: a long cross-fade showed two of everything — "a
      //  ghost crown floating over the hat", the reviewer)
      if (a < 256) placed(i, x0, x1, s, 256 - a, true, M_IDLE, 0);
      if (a > 0) placed(i, x0, x1, s, a, false, mode, q1024);
      lean(0);
      dX0 = x0; dX1 = x1; dS = s; dA = a; dI = i;
    }
    // ---- THE ROPE: it unclips at the right post for a LET IN, then clips back
    const rq = Math.min(1, (now - ropeAt) / ROPE_MS);
    ropeAcross(rq < 1 ? Math.sin(rq * Math.PI) : 0);
    // ---- THE ROPE'S GLOW = THE STREAK YOU FEEL (THE PACKAGE, PART 1): lit while the line moves (a party walking up / at the rope), its
    // level the streak's multiplier — a FLARE as a level is reached; on a STRIKE the hot glow DIES DOWN (and the miss's pause has none)
    G.tf = R.ph === PH_WAIT ? 1 : 0;
    const lv = live ? multOf(R.T, R.streak) - 1 : 0;
    // (a level reached by a LET IN: its flare waits for the rope to swing shut — the glow is the CLOSED rope's)
    if (lv > gLv) gUpAt = rq < 1 ? ropeAt + ROPE_MS : now; else if (lv < gLv) { gDieAt = now; gDieLv = gLv; }
    gLv = lv; G.lv = lv;
    // (never while the rope swings open: the glow runs along the CLOSED rope's line — the review's round 1 saw "a thin cyan arc left
    //  hanging in mid-air where the rope was")
    if (live && P.RL[4] !== P.RL[0] && rq >= 1) {
      const die = !reduced && now - gDieAt < DIE_MS ? 256 - (((now - gDieAt) * 256 / DIE_MS) | 0) : 0;
      if (die > 0) glow(gDieLv, die, 0, now);
      if (R.ph === PH_WAIT || R.ph === PH_WALK) glow(lv, 256 - die, !reduced && now >= gUpAt && now - gUpAt < FLARE_MS ? 256 - (((now - gUpAt) * 256 / FLARE_MS) | 0) : 0, now);
    }
    // ---- THE RING(s) of a miss: round the deciding prop (dashed: where the missing one would be) — a pulse while the card is up
    if (ringN) {
      const beat = reduced ? 1 : 0.78 + 0.22 * Math.sin(now / 90);
      C.setTransform(dpr, 0, 0, dpr, 0, 0); C.lineWidth = 4; C.strokeStyle = '#ffffff';
      for (let j = 0; j < ringN; j++) {
        const o = j * 5, rx = RB[o + 2] / 2 * (1.12 + 0.06 * beat), ry = RB[o + 3] / 2 * (1.12 + 0.06 * beat);
        C.setLineDash(RB[o + 4] ? DASH : NODASH);
        C.globalAlpha = 0.5; C.lineWidth = 9; C.strokeStyle = '#ff5468'; C.beginPath(); C.ellipse(RB[o] + RB[o + 2] / 2, RB[o + 1] + RB[o + 3] / 2, rx, ry, 0, 0, TAU); C.stroke();
        C.globalAlpha = 1; C.lineWidth = 3.5; C.strokeStyle = '#ffffff'; C.beginPath(); C.ellipse(RB[o] + RB[o + 2] / 2, RB[o + 1] + RB[o + 3] / 2, rx, ry, 0, 0, TAU); C.stroke();
      }
      C.setLineDash(NODASH); C.globalAlpha = 1;
    }
  }

  /** BANNED TONIGHT: the troublemaker(s), BIG, front on, for the first two seconds of every try — their body + their two traits */
  function bannedBig(R) {
    const n = N.nban, s = n === 2 ? 0.62 : 0.92, gy = ((G.yh + P.eye * G.k * s) * G.dpr) | 0, keep = present;
    present = 0;   // (the troublemaker stands with the arms down: their two traits are what to remember)
    for (let j = 0; j < n; j++) {
      const x = n === 2 ? G.W / 2 + (j ? 0.21 : -0.21) * G.Q : G.W / 2;
      guest(0, N.banT[j], N.banL[j], (x * G.dpr) | 0, gy, G.kd * s, true, j === 1, false, M_IDLE, 0);
    }
    present = keep;
  }

  /** THE FIT of party i, for the tests: its scale · its guests' middles · its outer edges (CSS px) */
  function fitOf(i) { fit(i); return { s: fS, x0: fX0, x1: fX1, left: fL, right: fR }; }
  function pose(n2, i0, n) {
    const keep = N;
    N = n2; fitFor = -1; clearFor = -1;
    C.setTransform(1, 0, 0, 1, 0, 0); C.clearRect(0, 0, line.width, line.height);
    for (let k = n - 1; k >= 1; k--) party(i0 + k, (spotX(i0 + k, k) * G.dpr) | 0, (SLOT_S[k] * 1024) | 0, 256, false, M_IDLE, 0);
    let s = 1;
    if (n > 0) { fit(i0); s = fS; placed(i0, fX0, fX1, fS, 256, false, M_IDLE, 0); }
    ropeAcross(0);
    N = keep; fitFor = -1; clearFor = -1;
    return s;   // (THE FIT's scale of the party at the rope: the tests read it)
  }

  /**
   * THE TROUBLEMAKER's PICTURE (THE PACKAGE, PART 1 — the miss card of a troublemaker let in shows them AS THE START DID): troublemaker k,
   * their head + shoulders with the two traits, on `canvas` (its own pixels; never in a frame).
   */
  function banPic(canvas, k) {
    const c2 = canvas.getContext('2d'), b = N.banL[k] & 7, box = partBox(b, 0, 7, PBOX);
    const cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2, size = Math.max(box[2] - box[0], box[3] - box[1]) * 1.12, S2 = canvas.width / size, keep = present;
    c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, canvas.width, canvas.height);
    C = c2; present = 0;
    try { guest(0, N.banT[k], N.banL[k], Math.round(canvas.width / 2 - cx * S2), Math.round(canvas.height / 2 - cy * S2), S2, true, false, false, M_IDLE, 0); } finally { C = CL; present = keep; C.setTransform(1, 0, 0, 1, 0, 0); }
    return b;
  }
  /** the drag as it stands (the tests') */
  const dragInfo = () => ({ i: DR.i, x: DR.x, a: DR.a, back: DR.relAt > 0 });

  // ---- WHERE a thing is on the party at the front (THE MISS CARD's ring · the tests' boxes). Everything below this line runs at a
  // miss / in a test, never in a frame.
  /** a box of master px (x0, y0, x1, y1 from a guest's ground point) on guest g of the front party → BX (CSS px) */
  function toScreen(i, g, x0, y0, x1, y1) {
    fit(i);
    const pair = (N.gF[i & LM] & F_PAIR) !== 0, mir = pair ? g === 1 : (i & 1) === 1, ks = G.k * fS / P.pxm, gx = g ? fX1 : fX0, gy = G.yh + P.eye * G.k * fS;
    BX[0] = mir ? gx - x1 * ks : gx + x0 * ks; BX[1] = gy + y0 * ks; BX[2] = (x1 - x0) * ks; BX[3] = (y1 - y0) * ks;
    return BX;
  }
  /** the part of a body a prop of `slot` is worn on, on their standing frame (master px) → [x0, y0, x1, y1] in `out` */
  function partBox(b, arm, slot, out) {
    const pt = (b * 3 + arm) * PTN, m = P.pxm, fx0 = PT[pt + PT_FACE], fy0 = PT[pt + PT_FACE + 1], fx1 = PT[pt + PT_FACE + 2], fy1 = PT[pt + PT_FACE + 3], fw = fx1 - fx0;
    if (slot === SL_HEAD) { out[0] = fx0 - fw * 0.2; out[1] = PT[pt + PT_TOP + 1] - 0.06 * m; out[2] = fx1 + fw * 0.2; out[3] = fy0 + (fy1 - fy0) * 0.12; }
    else if (slot === SL_FACE) { const e = pt + PT_EYES, h = PT[e + 3] - PT[e + 1]; out[0] = fx0 - fw * 0.06; out[1] = PT[e + 1] - h * 0.5; out[2] = fx1 + fw * 0.06; out[3] = PT[e + 3] + h * 0.5; }
    else if (slot === SL_TORSO) { out[0] = Math.min(PT[pt + PT_SH_R], PT[pt + PT_SH_L]) - 0.03 * m; out[1] = PT[pt + PT_NECK + 1] - 0.02 * m; out[2] = Math.max(PT[pt + PT_SH_R], PT[pt + PT_SH_L]) + 0.03 * m; out[3] = PT[pt + PT_NECK + 1] + 0.34 * m; }
    else if (slot === SL_BIG || slot === SL_SMALL) { const h = pt + PT_HAND_R; out[0] = PT[h] - 0.03 * m; out[1] = PT[h + 1] - 0.03 * m; out[2] = PT[h + 2] + 0.03 * m; out[3] = PT[h + 3] + 0.03 * m; }
    else if (slot === SL_SHOULDER) { out[0] = PT[pt + PT_SH_R] - 0.13 * m; out[1] = PT[pt + PT_SH_R + 1] - 0.30 * m; out[2] = PT[pt + PT_SH_R] + 0.11 * m; out[3] = PT[pt + PT_SH_R + 1] + 0.03 * m; }
    else if (slot === 7) { out[0] = fx0 - fw * 0.25; out[1] = PT[pt + PT_TOP + 1] - 0.05 * m; out[2] = fx1 + fw * 0.25; out[3] = PT[pt + PT_NECK + 1] + 0.14 * m; }   // (the whole head + the neck: the troublemaker's traits)
    else { const w = pt + PT_WRIST_R, r = Math.max(PT[w + 2], PT[w + 3] / 2) + 0.025 * m; out[0] = PT[w] - r; out[1] = PT[w + 1] - r; out[2] = PT[w] + r; out[3] = PT[w + 1] + r; }
    return out;
  }
  const PBOX = new Float64Array(4);
  /**
   * WHERE is prop `prop` on guest g (0 · 1) of the front party i → BX (CSS px). has = they wear it: its own SOLID box (an outfit: the
   * chest) · else: the part of their body it would be on. prop < 0: slot 7 = the head + the neck (BANNED TONIGHT's two traits).
   */
  function where(i, g, prop, has) {
    const m = i & LM, p = g ? N.gP1[m] : N.gP0[m], b = (g ? N.gL1[m] : N.gL0[m]) & 7, arm = idleOf(b, p), slot = prop < 0 ? 7 : PROPS[prop].slot;
    if (has && prop >= 0 && slot !== SL_TORSO) {
      const q = (b * NK + prop) * 4;
      if (PB[q + 2] > PB[q]) return toScreen(i, g, PB[q], PB[q + 1], PB[q + 2], PB[q + 3]);
    }
    partBox(b, arm, slot, PBOX);
    return toScreen(i, g, PBOX[0], PBOX[1], PBOX[2], PBOX[3]);
  }
  /** the highest thing of the front party i on the screen (CSS px from the top): their bodies + everything they wear */
  function top(i) {
    fit(i);
    const m = i & LM, n = N.gF[m] & F_PAIR ? 2 : 1;
    let y = 0;
    for (let g = 0; g < n; g++) {
      const p = g ? N.gP1[m] : N.gP0[m], t = g ? N.gT1[m] : N.gT0[m], b = (g ? N.gL1[m] : N.gL0[m]) & 7, arm = idleOf(b, p);
      if (SP[(b * NF + arm) * SPN + 6] < y) y = SP[(b * NF + arm) * SPN + 6];
      for (let k = 0; k < NK; k++) { const q = (b * NK + k) * PRN; if (wears(p, t, k, arm) && PR[q] >= 0 && PR[q + 6] < y) y = PR[q + 6]; }
    }
    return G.yh + P.eye * G.k * fS + y * G.k * fS / P.pxm;
  }
  /** THE RING: add one round BX (dashed = where a missing prop would be); ring(0) = none */
  function ring(n, dashed) {
    if (!n) { ringN = 0; return; }
    if (ringN >= 2) return;
    const o = ringN * 5, pad = 6;
    RB[o] = BX[0] - pad; RB[o + 1] = BX[1] - pad; RB[o + 2] = Math.max(34, BX[2] + 2 * pad); RB[o + 3] = Math.max(34, BX[3] + 2 * pad); RB[o + 4] = dashed ? 1 : 0;
    if (RB[o + 2] === 34) RB[o] = BX[0] + BX[2] / 2 - 17;
    if (RB[o + 3] === 34) RB[o + 1] = BX[1] + BX[3] / 2 - 17;
    ringN++;
  }

  /**
   * THE PROBE (the tests' — NOTHING COVERS WHAT YOU JUDGE): the party at the rope as it stands NOW (the run at PH_WAIT / the buzzer):
   * each guest's JUDGE BOXES (the face + every rule prop they wear: CSS px) and every sprite drawn OVER that guest afterwards (a
   * pair's second guest over the first; the rope over both) as { img slot | 'rope', the source rect, the matrix (CSS px) } — the test
   * reads those pixels. + the next party (colour? where its things are) + the doorway.
   */
  function probe(R, live = false) {
    const i = R.i, m = i & LM, pair = (N.gF[m] & F_PAIR) !== 0, out = { W: G.W, H: G.H, signB: G.signB, k: G.k, s: 0, pair, guests: [], rope: null, next: null, open: [G.W / 2 - OPEN_M * G.k / 2, G.W / 2 + OPEN_M * G.k / 2], timer: G.tf, rings: ringN, alpha: 256 };
    fit(i);
    // (live: the front party where the last frame DREW it — on its walk up, smaller, maybe still a grey silhouette: `alpha` 0)
    const keep = [fS, fX0, fX1, fL, fR];
    if (live && dI === i) { const c = (dX0 + dX1) / 2, k = dS / fS; fL = c + (fL - (fX0 + fX1) / 2) * k; fR = c + (fR - (fX0 + fX1) / 2) * k; fS = dS; fX0 = dX0; fX1 = dX1; out.alpha = dA; }
    try {
    out.s = fS; out.edges = [fL, fR];
    const gy = G.yh + P.eye * G.k * fS, ks = G.k * fS / P.pxm;
    const sprites = (p, t, look, gx, mir) => {
      const b = look & 7, arm = idleOf(b, p), list = [], sx = mir ? -ks : ks;
      const push = (slot, o, T, mtx) => list.push({ img: slot, src: [T[o + 1], T[o + 2], T[o + 3], T[o + 4]], dst: [T[o + 5], T[o + 6], T[o + 7], T[o + 8]], m: mtx });
      const o = (b * NF + arm) * SPN, base = [sx, 0, 0, ks, gx, gy];
      if (SP[o] >= 0) push(SP[o], o, SP, base);
      const fitO = p & OUTFITS ? (p & (1 << P_LEATHER) ? 0 : p & (1 << P_HOODIE) ? 1 : p & (1 << P_HAWAII) ? 2 : 3) : -1;
      if (fitO >= 0) { const ov = ((b * NO + fitO) * NF + arm) * SPN; if (OV[ov] >= 0) push(OV[ov], ov, OV, base); }
      for (let k = 0; k < NK; k++) {
        if (!wears(p, t, k, arm)) continue;
        const at = b * NK + k, q = at * PRN;
        if (PR[q] < 0 || RK[at * NF + arm] === RIDE_NO) continue;
        let mtx = base;
        if (RK[at * NF + arm] === RIDE_MOVE) { const r = (at * NF + arm) * 4; mtx = [sx * RM[r], ks * RM[r + 1], -sx * RM[r + 1], ks * RM[r], gx + sx * RM[r + 2], gy + ks * RM[r + 3]]; }
        push(PR[q], q, PR, mtx);
      }
      return list;
    };
    const judge = g => {
      const p = g ? N.gP1[m] : N.gP0[m], b = (g ? N.gL1[m] : N.gL0[m]) & 7, arm = idleOf(b, p), pt = (b * 3 + arm) * PTN, boxes = [];
      toScreen(i, g, PT[pt + PT_FACE], PT[pt + PT_FACE + 1], PT[pt + PT_FACE + 2], PT[pt + PT_FACE + 3]); boxes.push({ what: 'face', box: [...BX] });
      // (the props the rules READ tonight + the VIP's band: a texture band hangs down with the arm — not a thing to judge)
      for (let k = 0; k <= P_VIP; k++) if ((p >> k) & 1 && ((READ >> k) & 1)) { where(i, g, k, 1); boxes.push({ what: PROPS[k].id, box: [...BX] }); }
      // (THE PACKAGE, PART 1: a band is ON THE WRIST on every frame — the wrist's own box, for the walk test)
      if (p & (CUFFS | (1 << P_VIP))) { partBox(b, arm, SL_WRIST, PBOX); toScreen(i, g, PBOX[0], PBOX[1], PBOX[2], PBOX[3]); boxes.push({ what: 'wrist', box: [...BX] }); }
      return boxes;
    };
    const mir0 = pair ? false : (i & 1) === 1;
    const s0 = sprites(N.gP0[m], N.gT0[m], N.gL0[m], fX0, mir0), s1 = pair ? sprites(N.gP1[m], N.gT1[m], N.gL1[m], fX1, true) : [];
    const rope = P.ropeN ? { img: 'rope', src: [P.RP[0], P.RP[1], P.RP[2], P.RP[3]], dst: [P.RP[4], P.RP[5], P.RP[6], P.RP[7]], m: [G.k / P.pxm, 0, 0, G.k / P.pxm, G.W / 2, G.yh + P.eye * G.k] } : null;
    out.guests.push({ body: N.gL0[m] & 7, x: fX0, judge: judge(0), own: s0, over: [...s1, ...(rope ? [rope] : [])] });
    if (pair) out.guests.push({ body: N.gL1[m] & 7, x: fX1, judge: judge(1), own: s1, over: rope ? [rope] : [] });
    out.rope = rope;
    // the NEXT party: in colour? — and where its head + props are
    const i1 = i + 1, m1 = i1 & LM, np = (N.gF[m1] & F_PAIR) !== 0;
    out.next = { colour: nextClear(i) === 1, pair: np, x: spotX(i1, 1), s: SLOT_S[1] };
    return out;
    } finally { [fS, fX0, fX1, fL, fR] = keep; }
  }

  /** A STILL (THE READABILITY TEST's): the parties i0 … i0 + n − 1 of line `n2` at the rope, "next", … — no run, no motion; n = 0: nobody */
  // ---- THE SIGN's icons (B2a-FIX 1): each prop's OWN rendered sprite on a grey bust of a guest who wears it — the window is the part of
  // the body it is worn on. (B1's drawn busts stay for the grey view, and for a prop whose sprite is not in: view-grey.js.)
  const WBOX = new Float64Array(4);
  let RIM = null, RIMC = null;   // (the dark icons' rim: one scratch canvas, made at the first sign that needs it — never in a frame)
  function signCell(S2, d, prop, bare, x, cell) {
    let b = -1;
    for (let j = 0; j < ICON_BODIES.length; j++) { const c = ICON_BODIES[j]; if (SP[(c * NF) * SPN] >= 0 && P.parts[c] && !(BAN[c] & (1 << prop))) { b = c; break; } }
    if (b < 0) return false;
    const slot = PROPS[prop].slot, outfit = slot === SL_TORSO, q = (b * NK + prop) * PRN, ov = outfit ? ((b * NO + prop - P_LEATHER) * NF) * SPN : -1;
    if (!bare && (outfit ? OV[ov] < 0 : PR[q] < 0)) return false;
    const fr = outfit || bare ? 0 : PR[q + 9], o = (b * NF + fr) * SPN;
    if (SP[o] < 0) return false;
    // the window (master px): the body part + the prop's own box, a little air, made square
    partBox(b, fr, slot, WBOX);
    let x0 = WBOX[0], y0 = WBOX[1], x1 = WBOX[2], y1 = WBOX[3];
    if (slot === SL_HEAD || slot === SL_FACE) { partBox(b, fr, 7, WBOX); x0 = WBOX[0]; y0 = WBOX[1]; x1 = WBOX[2]; y1 = WBOX[3] - 0.10 * P.pxm; }
    if (!bare && !outfit) { const pb = (b * NK + prop) * 4; if (PB[pb + 2] > PB[pb]) { x0 = Math.min(x0, PB[pb]); y0 = Math.min(y0, PB[pb + 1]); x1 = Math.max(x1, PB[pb + 2]); y1 = Math.max(y1, PB[pb + 3]); } }
    const size = Math.max(x1 - x0, y1 - y0) * 1.14, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, k = cell * d / size;
    S2.setTransform(k, 0, 0, k, (x + cell / 2) * d - cx * k, (cell / 2) * d - cy * k);
    S2.drawImage(IMG[SP[o]], SP[o + 1], SP[o + 2], SP[o + 3], SP[o + 4], SP[o + 5], SP[o + 6], SP[o + 7], SP[o + 8]);
    S2.globalCompositeOperation = 'source-atop'; S2.fillStyle = ICON_GREY; S2.fillRect(cx - size, cy - size, size * 2, size * 2); S2.globalCompositeOperation = 'source-over';
    if (!bare) {
      const im = outfit ? IMG[OV[ov]] : IMG[PR[q]], T9 = outfit ? OV : PR, o9 = outfit ? ov : q;
      if ((DARK_ICON >> prop) & 1) {
        // (B2a-FIX 2: a DARK prop — the black leather, the black shades — on the dark sign at its real size was a hole: a rim of light
        //  round it (its own shape, grown, in pale lilac) + the prop drawn twice, the second time 'lighter' (a lift, not a new colour))
        const r = size * 0.012;
        if (!RIM) { RIM = document.createElement('canvas'); RIMC = RIM.getContext('2d'); }
        RIM.width = S2.canvas.width; RIM.height = S2.canvas.height;
        RIMC.setTransform(S2.getTransform());
        for (let a = 0; a < 8; a++) RIMC.drawImage(im, T9[o9 + 1], T9[o9 + 2], T9[o9 + 3], T9[o9 + 4], T9[o9 + 5] + r * Math.cos(a * TAU / 8), T9[o9 + 6] + r * Math.sin(a * TAU / 8), T9[o9 + 7], T9[o9 + 8]);
        RIMC.setTransform(1, 0, 0, 1, 0, 0); RIMC.globalCompositeOperation = 'source-in'; RIMC.fillStyle = '#d9c8ff'; RIMC.fillRect(0, 0, RIM.width, RIM.height); RIMC.globalCompositeOperation = 'source-over';
        const tf = S2.getTransform(); S2.setTransform(1, 0, 0, 1, 0, 0); S2.drawImage(RIM, 0, 0); S2.setTransform(tf);
        S2.drawImage(im, T9[o9 + 1], T9[o9 + 2], T9[o9 + 3], T9[o9 + 4], T9[o9 + 5], T9[o9 + 6], T9[o9 + 7], T9[o9 + 8]);
        S2.globalCompositeOperation = 'lighter'; S2.globalAlpha = 0.45;
      }
      S2.drawImage(im, T9[o9 + 1], T9[o9 + 2], T9[o9 + 3], T9[o9 + 4], T9[o9 + 5], T9[o9 + 6], T9[o9 + 7], T9[o9 + 8]);
      S2.globalCompositeOperation = 'source-over'; S2.globalAlpha = 1;
    }
    S2.globalCompositeOperation = 'destination-over'; S2.setTransform(d, 0, 0, d, 0, 0); S2.fillStyle = '#150f2b'; S2.fillRect(x, 0, cell, cell); S2.globalCompositeOperation = 'source-over';
    return true;
  }
  function sign(rule, last = -1) { paintSign(signCanvas, S, G.dpr, rule, last, N ? N.family : 0, signCell); }
  /** A RULE'S BEAT (B2a-FIX 2): the same icons, BIG, on another canvas (the lab's middle-of-the-screen card) — once a beat */
  function signTo(canvas, rule, last = -1) { paintSign(canvas, canvas.getContext('2d'), G.dpr, rule, last, N ? N.family : 0, signCell); }
  /** (the lab swaps views when a later load fails: this one's canvases go) */
  function destroy() { bg.remove(); line.remove(); door.remove(); }

  return { kind: 'sprite', layout, night, frame, call, gone, sign, signTo, pose, destroy, where, ring, top, probe, fitOf, BX, pack: P, drag, release, dragInfo, banPic,
    info: () => ({ kind: 'sprite', w: line.width, h: line.height, dpr: G.dpr, k: G.k, yh: G.yh, kd: G.kd, Q: G.Q, u: G.u, head: G.head, hor: G.hor, rope: G.rope, signB: G.signB, W: G.W, H: G.H, tf: G.tf, offRef, lv: G.lv, glow: { core: GLOW_CORE[G.lv], halo: GLOW_HALO[G.lv], w: GLOW_W[G.lv], hw: GLOW_HW[G.lv] }, rings: ringN, leaving: L[0].on + L[1].on + L[2].on }), G };
}
export { SLOT_X, SLOT_S, PAIR_GAP, PAIR_S, KNEE, SHOWN, WIDE, OPEN_M, PAIR_GAP_M, PAIR_MAX, FIT_MIN, LEAVE_MS, IN_AT, IN_SPAN, GLOW_CORE, GLOW_HALO, GLOW_W, GLOW_HW, FLARE_MS, DIE_MS, DRAG_FOLLOW, DRAG_TILT, TILT_MAX, SPRING_MS };
