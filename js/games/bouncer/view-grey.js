// THE BOUNCER — THE GREY-BOX VIEW (B1 — docs/bouncer.md "THE LAB"): Canvas 2D, NIGHT ONLY. Block figures with BIG prop shapes at the REAL
// layout of an upright phone — the question is the game, not the art. Since B2a the lab's own view is THE SPRITE VIEW (view.js — the
// rendered guests); this one stays as it was: `/bouncer-lab?grey`, the fallback when the guests do not load, and the DRAWN pieces the
// sprite view still borrows (the sign's icons + HOW TO PLAY's pictures: drawFigure · the street + the rope until THE FRONT is in the pack).
//   THREE canvases: the STREET (painted once a night / a resize) · the LINE (the guests, the rope, the rain — every frame) · the SIGN's
//   icons (painted once a rule). Nothing in a frame builds an array, an object or a string: numbers + the colour tables below.
//   THE FIGURE is drawn in its own units — 100 = head to feet, x = 0 the middle, its props on its +x side — and MIRRORED for a guest who
//   stands on the left: every guest carries their props on the OUTER side of the queue, so the NEXT guest reads behind the one at the rope.
//   THE LAYOUT comes from the stage's size + where the sign ends: the rope guest fills what is left (≈ 60 % of the height, cut at the
//   knees), 17 units of head-room over them for a hat, an umbrella, a balloon — nothing a guest wears ever reaches the sign.
import { P_CAP, P_COWBOY, P_PHONES, P_SHADES, P_LEATHER, P_HOODIE, P_HAWAII, P_TRACK, P_UMBRELLA, P_BOARD, P_BALLOON, P_BOOMBOX, P_GLOW, P_PHONE,
  P_TICKET, P_PARROT, P_GREEN, P_PINK, P_BLUE, P_ORANGE, P_VIP, IN_AWAY, IN_LET, TA_HAIR, TA_FACE, TA_NECK } from './tuning.js';
import { LM, F_PAIR, ruleA, ruleAW, ruleB, ruleBW, ruleSame, traitOf } from './night.js';
import { PH_INTRO, PH_WALK } from './engine.js';

const TAU = Math.PI * 2;
// ---- the colour tables (strings made once)
const SKIN = ['#f3cba8', '#dca676', '#ad744c', '#74492f'];
const HAIR = ['#2a1d16', '#5a3a1e', '#111118', '#8a5a2a', '#3a2a3a'];
const TEE = ['#6f7391', '#7d6c93', '#5f7e8b', '#8b7462', '#6f8a69', '#8e6d7f', '#5b6795', '#84845e'];
const TROUSER = '#25253e', SHOE = '#15151f', INK = '#0b0a16', RIM = '#aab4d8';
const PROP_COL = [];
PROP_COL[P_CAP] = '#ff3d3d'; PROP_COL[P_COWBOY] = '#e2a455'; PROP_COL[P_PHONES] = '#27e0ff'; PROP_COL[P_SHADES] = '#ff2fd0';
PROP_COL[P_LEATHER] = '#2a2a36'; PROP_COL[P_HOODIE] = '#18c9a2'; PROP_COL[P_HAWAII] = '#ff8a1f'; PROP_COL[P_TRACK] = '#2f6bff';
PROP_COL[P_UMBRELLA] = '#ffd21f'; PROP_COL[P_BOARD] = '#b47bff'; PROP_COL[P_BALLOON] = '#ff4f7b'; PROP_COL[P_BOOMBOX] = '#b9c0d4';
PROP_COL[P_GLOW] = '#b6ff3d'; PROP_COL[P_PHONE] = '#dff4ff'; PROP_COL[P_TICKET] = '#fff1c9'; PROP_COL[P_PARROT] = '#2fe06a';
PROP_COL[P_GREEN] = '#2fe06a'; PROP_COL[P_PINK] = '#ff5fc4'; PROP_COL[P_BLUE] = '#3f8cff'; PROP_COL[P_ORANGE] = '#ff9a2f'; PROP_COL[P_VIP] = '#ffd23d';
const GREY = '#3b3552', GREY2 = '#2c2740';   // the sign's icon: the body in grey, its ONE prop in colour

/** where each prop sits on the figure: the sign's icon is this window of it (centre x, centre y, size — figure units) */
const ICON = [];
ICON[P_CAP] = ICON[P_COWBOY] = ICON[P_PHONES] = ICON[P_SHADES] = [1, 6, 27];
ICON[P_LEATHER] = ICON[P_HOODIE] = ICON[P_HAWAII] = ICON[P_TRACK] = [0, 30, 40];
ICON[P_UMBRELLA] = [0, 3, 44]; ICON[P_BALLOON] = [10, -1, 36]; ICON[P_BOARD] = [15, 34, 40]; ICON[P_BOOMBOX] = [12, 45, 28];
ICON[P_GLOW] = ICON[P_PHONE] = ICON[P_TICKET] = [9, 19, 24];
ICON[P_PARROT] = [10, 10, 24];
ICON[P_GREEN] = ICON[P_PINK] = ICON[P_BLUE] = ICON[P_ORANGE] = [10, 26, 20]; ICON[P_VIP] = [10, 26, 24];

/** the queue's standing spots: how far to their own side (× the queue's width — the screen's on a phone) · how big (× the rope guest) — 0 = at the rope. The NEXT guest
 * (1) and the one after (2) stand wide, each on their own side: clear of the rope guest. From 3 on they close in behind the rope guest's
 * head. ONLY the rope guest and the NEXT guest are in colour: everyone further back is a grey silhouette (the fresh-eyes review: a far
 * guest's bright headphones over the rope guest's hat read as the rope guest's) — a guest takes their colours as they step into "next". */
const SLOT_X = [0, 0.28, 0.32, 0.11, 0.1, 0.05, 0.03, 0.01], SLOT_S = [1, 0.47, 0.36, 0.25, 0.18, 0.13, 0.1, 0.07], SLOTS = 6;
/** a PAIR: each of the two this far to a side (× the queue's width × their size) · this big (× a single) */
const PAIR_GAP = 0.215, PAIR_S = 0.7;
/** a FAR guest (everyone past the NEXT one) is a grey silhouette: `only` = a prop nobody wears */
const FAR = 31;
const LEAVE_MS = 360;

// (NO NUMBER IS MADE ON THE WAY TO THE CANVAS: Chromium boxes every COMPUTED fraction it hands to a canvas call — 12 bytes of garbage each,
//  ≈ 130 KB a second when a rounded box added its own corners. So a rounded box is the browser's own roundRect with the figure's numbers
//  passed straight through, the star is ONE path made once, the arcs' angles are made once. Safari boxes nothing either way.)
const rr = typeof CanvasRenderingContext2D !== 'undefined' && CanvasRenderingContext2D.prototype.roundRect
  ? function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  : function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
function disc(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); }
/** the VIP's star, radius 1 at the origin (drawn through a scale) */
const STAR = typeof Path2D !== 'undefined' ? new Path2D() : null;
if (STAR) { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k & 1 ? 0.44 : 1; if (k) STAR.lineTo(Math.cos(a) * q, Math.sin(a) * q); else STAR.moveTo(Math.cos(a) * q, Math.sin(a) * q); } STAR.closePath(); }
const A_HAIR0 = Math.PI * 1.05, A_HAIR1 = Math.PI * 1.95, A_BAND0 = Math.PI * 1.04, A_BAND1 = Math.PI * 1.96, A_PI = Math.PI;

/**
 * ONE FIGURE, in its own units at the origin (the caller set the transform). `only` ≥ 0 = THE SIGN's icon: the body grey, that ONE
 * prop in colour. `far` = a small figure down the street: the big shapes only.
 */
let fP = 0, fOnly = -1;   // the figure being drawn (module scratch: a figure makes no closure, no object)
const has = k => (fP >> k) & 1;
const col = k => (fOnly >= 0 && fOnly !== k ? GREY2 : PROP_COL[k]);
function drawFigure(c, p, t, look, only, far) {
  fP = p; fOnly = only;
  const icon = only >= 0, body = look & 7, skin = icon ? GREY : SKIN[body & 3], hue = (look >> 3) & 7;
  const jacket = has(P_LEATHER) ? P_LEATHER : has(P_HOODIE) ? P_HOODIE : has(P_HAWAII) ? P_HAWAII : has(P_TRACK) ? P_TRACK : -1;
  const top = jacket >= 0 ? col(jacket) : icon ? GREY2 : TEE[hue], sleeve = jacket >= 0 && jacket !== P_HAWAII ? top : skin;
  const hairT = icon ? 0 : traitOf(t, TA_HAIR), faceT = icon ? 0 : traitOf(t, TA_FACE), neckT = icon ? 0 : traitOf(t, TA_NECK);
  // ---- behind the body: the afro, the hood, the umbrella's canopy
  if (hairT === 2) { c.fillStyle = '#4a2c18'; disc(c, 0, 5.4, 9.6); c.fill(); c.strokeStyle = '#a06a3c'; c.lineWidth = 0.9; c.stroke(); }
  if (has(P_UMBRELLA)) {
    c.fillStyle = col(P_UMBRELLA); c.beginPath(); c.moveTo(-19, -5); c.quadraticCurveTo(-18, -17, 0, -17); c.quadraticCurveTo(18, -17, 19, -5);
    c.quadraticCurveTo(14.2, -7.4, 9.5, -5); c.quadraticCurveTo(4.7, -7.4, 0, -5); c.quadraticCurveTo(-4.7, -7.4, -9.5, -5); c.quadraticCurveTo(-14.2, -7.4, -19, -5); c.closePath(); c.fill();
    c.strokeStyle = icon && only !== P_UMBRELLA ? GREY : '#fff6c4'; c.lineWidth = 0.7; c.stroke();
    c.strokeStyle = icon && only !== P_UMBRELLA ? GREY : '#d9dcec'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -17); c.lineTo(0, 1.5); c.stroke();
  }
  // ---- the legs (to the feet; the rope guest's are cut at the knees by the screen)
  c.fillStyle = icon ? GREY2 : TROUSER; rr(c, -9.6, 46, 8.6, 50, 2); c.fill(); rr(c, 1, 46, 8.6, 50, 2); c.fill();
  if (!icon) { c.fillStyle = SHOE; rr(c, -10.6, 95, 10.4, 5, 2); c.fill(); rr(c, 0.2, 95, 10.4, 5, 2); c.fill(); }
  // ---- the far arm (hanging) + the near upper arm
  c.fillStyle = sleeve; rr(c, -17.4, 17.5, 5.6, 30, 2.6); c.fill();
  c.fillStyle = skin; disc(c, -14.6, 48.6, 2.9); c.fill();
  if (jacket < 0 || jacket === P_HAWAII) { c.fillStyle = top; rr(c, -17.4, 17.5, 5.6, 11, 2.6); c.fill(); }
  // ---- the torso
  if (has(P_HOODIE)) { c.fillStyle = icon && only !== P_HOODIE ? GREY2 : '#11a383'; c.beginPath(); c.ellipse(0, 16.2, 10.5, 4.6, 0, 0, TAU); c.fill(); }
  c.fillStyle = top; c.beginPath(); c.moveTo(-13, 19.5); c.quadraticCurveTo(-13, 16.6, -9.5, 16.6); c.lineTo(9.5, 16.6); c.quadraticCurveTo(13, 16.6, 13, 19.5); c.lineTo(10.6, 49); c.lineTo(-10.6, 49); c.closePath(); c.fill();
  if (jacket === P_LEATHER) {
    c.strokeStyle = icon && only !== P_LEATHER ? GREY : RIM; c.lineWidth = 0.7; c.stroke();
    c.fillStyle = icon && only !== P_LEATHER ? GREY : '#c9cfe2';
    c.beginPath(); c.moveTo(-1, 16.8); c.lineTo(-7.5, 17); c.lineTo(-2.2, 27); c.closePath(); c.fill(); c.beginPath(); c.moveTo(1, 16.8); c.lineTo(7.5, 17); c.lineTo(2.2, 27); c.closePath(); c.fill();
    c.strokeStyle = icon && only !== P_LEATHER ? GREY : '#e9ecf7'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(0, 26); c.lineTo(0, 48.6); c.stroke();
  } else if (jacket === P_HOODIE) {
    c.fillStyle = icon && only !== P_HOODIE ? GREY : '#0e8f73'; rr(c, -7, 35.5, 14, 8.5, 2.5); c.fill();
    c.strokeStyle = icon && only !== P_HOODIE ? GREY : '#eafff8'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-2.2, 18); c.lineTo(-2.6, 27); c.moveTo(2.2, 18); c.lineTo(2.6, 27); c.stroke();
  } else if (jacket === P_HAWAII) {
    c.fillStyle = skin; c.beginPath(); c.moveTo(-3.4, 16.6); c.lineTo(3.4, 16.6); c.lineTo(0, 24); c.closePath(); c.fill();
    c.fillStyle = icon && only !== P_HAWAII ? GREY : '#fff7e6';
    disc(c, -7, 24, 2); c.fill(); disc(c, 6.6, 29, 2.1); c.fill(); disc(c, -4.4, 34.5, 2.1); c.fill(); disc(c, 5.4, 41, 2); c.fill(); disc(c, -7.2, 44, 1.8); c.fill();
    c.fillStyle = icon && only !== P_HAWAII ? GREY : '#ff3f8f'; disc(c, -7, 24, 0.8); c.fill(); disc(c, 6.6, 29, 0.8); c.fill(); disc(c, -4.4, 34.5, 0.8); c.fill(); disc(c, 5.4, 41, 0.8); c.fill();
  } else if (jacket === P_TRACK) {
    c.strokeStyle = icon && only !== P_TRACK ? GREY : '#ffffff'; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(-15.6, 19); c.lineTo(-15.6, 46); c.moveTo(-13.6, 19); c.lineTo(-13.6, 46); c.moveTo(0, 17); c.lineTo(0, 48.6); c.stroke();
    c.fillStyle = icon && only !== P_TRACK ? GREY : '#ffffff'; rr(c, -10.6, 46.4, 21.2, 2.6, 1); c.fill();
  }
  // ---- the neck + the head
  c.fillStyle = skin; rr(c, -2.7, 12.5, 5.4, 5.6, 1.4); c.fill();
  disc(c, 0, 7.4, 6.6); c.fill();
  if (!icon && !has(P_CAP) && !has(P_COWBOY) && hairT !== 1 && hairT !== 2) { c.fillStyle = HAIR[body % 5]; c.beginPath(); c.arc(0, 6.6, 6.7, A_HAIR0, A_HAIR1); c.quadraticCurveTo(0, 2.6, -6.4, 4.4); c.closePath(); c.fill(); }
  if (!far && !icon && !has(P_SHADES)) { c.fillStyle = INK; disc(c, -2.6, 7.6, 0.85); c.fill(); disc(c, 2.6, 7.6, 0.85); c.fill(); }
  // ---- the troublemaker's traits (and any guest's own): hair · face · neck — bright, never hidden
  if (hairT === 1) { c.fillStyle = '#ff2fa0'; c.beginPath(); c.moveTo(-5, 2.6); c.lineTo(-3.6, -5.5); c.lineTo(-2, 1.2); c.lineTo(-0.2, -7.2); c.lineTo(1.6, 1.2); c.lineTo(3.4, -5.5); c.lineTo(5, 2.6); c.closePath(); c.fill(); }
  if (hairT === 3) { c.fillStyle = '#e0202c'; rr(c, -6.9, 2.6, 13.8, 2.9, 0.8); c.fill(); c.beginPath(); c.moveTo(6.6, 3.4); c.lineTo(11.4, 5.2); c.lineTo(9.2, 8.6); c.closePath(); c.fill(); c.fillStyle = '#ffffff'; disc(c, -3.4, 4.05, 0.7); c.fill(); disc(c, 0, 4.05, 0.7); c.fill(); disc(c, 3.4, 4.05, 0.7); c.fill(); }   // the BANDANA
  if (faceT === 3) { c.fillStyle = '#5a2c12'; c.beginPath(); c.moveTo(-6.2, 8.6); c.quadraticCurveTo(-5.6, 13, -3.4, 12.2); c.lineTo(3.4, 12.2); c.quadraticCurveTo(5.6, 13, 6.2, 8.6); c.quadraticCurveTo(6.4, 19, 0, 22.5); c.quadraticCurveTo(-6.4, 19, -6.2, 8.6); c.closePath(); c.fill(); }   // the BIG BEARD
  if (faceT === 1) { c.strokeStyle = '#ffffff'; c.lineWidth = 1; disc(c, -3.1, 7.5, 2.7); c.stroke(); disc(c, 3.1, 7.5, 2.7); c.stroke(); c.beginPath(); c.moveTo(-0.4, 7.5); c.lineTo(0.4, 7.5); c.stroke(); }
  if (faceT === 2) {   // (black with a pale edge: it reads on every skin)
    c.lineCap = 'round';
    c.strokeStyle = '#f4e9d4'; c.lineWidth = 3.3; c.beginPath(); c.moveTo(-5.4, 9.6); c.quadraticCurveTo(-3, 12.6, 0, 10.9); c.quadraticCurveTo(3, 12.6, 5.4, 9.6); c.stroke();
    c.strokeStyle = '#141018'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-5.4, 9.6); c.quadraticCurveTo(-3, 12.6, 0, 10.9); c.quadraticCurveTo(3, 12.6, 5.4, 9.6); c.stroke();
    c.lineCap = 'butt';
  }
  if (neckT === 1) { c.fillStyle = '#ff3d3d'; rr(c, -6.4, 13.2, 12.8, 4.8, 2); c.fill(); rr(c, -5.6, 16.4, 4.4, 13.5, 1.4); c.fill(); c.fillStyle = '#ffffff'; rr(c, -5.6, 21, 4.4, 1.3, 0.3); c.fill(); rr(c, -5.6, 25, 4.4, 1.3, 0.3); c.fill(); }
  if (neckT === 2) { c.fillStyle = '#ffe14f'; c.beginPath(); c.moveTo(0, 18); c.lineTo(-3.6, 16.1); c.lineTo(-3.6, 19.9); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, 18); c.lineTo(3.6, 16.1); c.lineTo(3.6, 19.9); c.closePath(); c.fill(); c.fillStyle = '#b8860b'; disc(c, 0, 18, 0.9); c.fill(); }   // (a bow tie is 12 cm across)
  // ---- HEAD + FACE props
  if (has(P_CAP)) { c.fillStyle = col(P_CAP); c.beginPath(); c.arc(0, 6.4, 7.1, A_PI, 0); c.closePath(); c.fill(); rr(c, 1.5, 4.6, 11, 2.3, 1.1); c.fill(); if (!icon || only === P_CAP) { c.fillStyle = '#ffffff'; disc(c, 0, -0.2, 0.9); c.fill(); } }
  if (has(P_COWBOY)) {
    c.fillStyle = col(P_COWBOY); c.beginPath(); c.ellipse(0, 4, 13, 2.6, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-6.8, 4); c.quadraticCurveTo(-6.6, -4.4, -3, -4.4); c.quadraticCurveTo(0, -2.6, 3, -4.4); c.quadraticCurveTo(6.6, -4.4, 6.8, 4); c.closePath(); c.fill();
    c.fillStyle = icon && only !== P_COWBOY ? GREY : '#6b3d16'; rr(c, -6.8, 1.6, 13.6, 1.8, 0.5); c.fill();
  }
  if (has(P_PHONES)) { c.strokeStyle = col(P_PHONES); c.lineWidth = 1.8; c.beginPath(); c.arc(0, 7.4, 7.9, A_BAND0, A_BAND1); c.stroke(); c.fillStyle = col(P_PHONES); rr(c, -10.2, 4.2, 3.9, 7.6, 1.6); c.fill(); rr(c, 6.3, 4.2, 3.9, 7.6, 1.6); c.fill(); }
  if (has(P_SHADES)) {
    c.fillStyle = col(P_SHADES); rr(c, -7, 5.4, 14, 4, 1); c.fill();
    c.strokeStyle = icon && only !== P_SHADES ? GREY : INK; c.lineWidth = 0.55; c.beginPath(); c.moveTo(-6.4, 6.5); c.lineTo(6.4, 6.5); c.moveTo(-6.4, 7.5); c.lineTo(6.4, 7.5); c.moveTo(-6.4, 8.5); c.lineTo(6.4, 8.5); c.stroke();
  }
  // ---- the near side (+x): the shoulder's parrot · the BIG thing · the raised hand with its cuff + the SMALL thing
  if (has(P_BALLOON)) {
    c.strokeStyle = icon && only !== P_BALLOON ? GREY : '#e8e8f4'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(16, -0.6); c.quadraticCurveTo(13.5, 12, 9.4, 23); c.stroke();
    c.fillStyle = col(P_BALLOON); c.beginPath(); c.ellipse(16, -8.4, 7.2, 7.9, 0, 0, TAU); c.fill();
    if (!icon || only === P_BALLOON) { c.fillStyle = '#ffd0dc'; c.beginPath(); c.ellipse(13.4, -11.4, 1.5, 2.4, -0.5, 0, TAU); c.fill(); }
  }
  c.fillStyle = sleeve; rr(c, 11.8, 17.5, 5.6, 19.5, 2.6); c.fill();
  if (jacket < 0 || jacket === P_HAWAII) { c.fillStyle = top; rr(c, 11.8, 17.5, 5.6, 11, 2.6); c.fill(); }
  if (has(P_BOARD)) {   // a wide deck, FOUR wheels (never a thin stick: glow sticks are thin)
    c.fillStyle = icon && only !== P_BOARD ? GREY : '#ffe14f'; disc(c, 13.4, 24, 2); c.fill(); disc(c, 22.4, 24, 2); c.fill(); disc(c, 13.4, 46, 2); c.fill(); disc(c, 22.4, 46, 2); c.fill();
    c.fillStyle = col(P_BOARD); rr(c, 14, 17.5, 7.8, 35, 3.9); c.fill();
    c.fillStyle = icon && only !== P_BOARD ? GREY : '#ffffff'; rr(c, 14, 30, 7.8, 2.2, 0.4); c.fill(); rr(c, 14, 37, 7.8, 2.2, 0.4); c.fill();
  }
  if (has(P_BOOMBOX)) {
    c.strokeStyle = icon && only !== P_BOOMBOX ? GREY : '#e8ecf8'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(9, 42.5); c.quadraticCurveTo(14.5, 36.6, 20, 42.5); c.stroke();
    c.fillStyle = col(P_BOOMBOX); rr(c, 6.2, 42, 16.6, 11.6, 1.6); c.fill();
    c.fillStyle = icon && only !== P_BOOMBOX ? GREY : '#1a1a26'; disc(c, 10.4, 48.4, 3.2); c.fill(); disc(c, 18.6, 48.4, 3.2); c.fill();
    c.fillStyle = icon && only !== P_BOOMBOX ? GREY2 : '#27e0ff'; disc(c, 10.4, 48.4, 1.5); c.fill(); disc(c, 18.6, 48.4, 1.5); c.fill();
  }
  // the raised forearm: elbow (14.6, 35) → hand (9, 24)
  c.strokeStyle = sleeve; c.lineWidth = 5.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(14.6, 35); c.lineTo(9.6, 25.2); c.stroke(); c.lineCap = 'butt';
  c.fillStyle = skin; disc(c, 9, 23.4, 3); c.fill();
  const cuff = has(P_GREEN) ? P_GREEN : has(P_PINK) ? P_PINK : has(P_BLUE) ? P_BLUE : has(P_ORANGE) ? P_ORANGE : has(P_VIP) ? P_VIP : -1;
  if (cuff >= 0) {
    // THE CUFF: a wide band on the raised wrist — its colour AND its own shape: studded · striped · ridged · plain; the VIP's is gold with a big star
    c.save(); c.translate(11.2, 28.4); c.rotate(-0.47);
    c.fillStyle = col(cuff); rr(c, -4.4, -3.6, 8.8, 7.2, 1.3); c.fill();
    if (!icon || only === cuff) {
      c.strokeStyle = '#ffffff'; c.lineWidth = 0.5; c.stroke();
      if (cuff === P_GREEN) { c.fillStyle = '#f2fff5'; disc(c, -2.4, -1.4, 0.95); c.fill(); disc(c, 0, -1.4, 0.95); c.fill(); disc(c, 2.4, -1.4, 0.95); c.fill(); disc(c, -2.4, 1.4, 0.95); c.fill(); disc(c, 0, 1.4, 0.95); c.fill(); disc(c, 2.4, 1.4, 0.95); c.fill(); }
      else if (cuff === P_PINK) { c.fillStyle = '#7a0f52'; rr(c, -3, -3.6, 1.5, 7.2, 0.2); c.fill(); rr(c, -0.75, -3.6, 1.5, 7.2, 0.2); c.fill(); rr(c, 1.5, -3.6, 1.5, 7.2, 0.2); c.fill(); }
      else if (cuff === P_BLUE) {   // RIDGED: a toothed edge, both sides (bars are the striped one's)
        c.fillStyle = '#d6e6ff'; c.beginPath();
        c.moveTo(-4.2, -3.6); c.lineTo(-2.8, -6); c.lineTo(-1.4, -3.6); c.lineTo(0, -6); c.lineTo(1.4, -3.6); c.lineTo(2.8, -6); c.lineTo(4.2, -3.6); c.closePath();
        c.moveTo(-4.2, 3.6); c.lineTo(-2.8, 6); c.lineTo(-1.4, 3.6); c.lineTo(0, 6); c.lineTo(1.4, 3.6); c.lineTo(2.8, 6); c.lineTo(4.2, 3.6); c.closePath(); c.fill();
      }
    }
    c.restore();
    if (cuff === P_VIP && STAR) {
      c.save(); c.translate(11.2, 28.2); c.scale(7, 7); c.fillStyle = col(P_VIP); c.fill(STAR);
      if (!icon || only === P_VIP) { c.strokeStyle = '#ffffff'; c.lineWidth = 0.115; c.lineJoin = 'round'; c.stroke(STAR); c.lineJoin = 'miter'; c.scale(0.43, 0.43); c.fillStyle = '#fff3b0'; c.fill(STAR); }
      c.restore();
    }
  }
  if (has(P_GLOW)) {
    c.lineCap = 'round'; c.lineWidth = 1.9;
    c.strokeStyle = col(P_GLOW); c.beginPath(); c.moveTo(8.6, 23); c.lineTo(2.6, 10.5); c.stroke();
    c.strokeStyle = icon && only !== P_GLOW ? GREY2 : '#ff5fc4'; c.beginPath(); c.moveTo(9.6, 23); c.lineTo(14.6, 10); c.stroke();
    if (!icon || only === P_GLOW) { c.strokeStyle = '#ffffff'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(8.6, 23); c.lineTo(2.6, 10.5); c.moveTo(9.6, 23); c.lineTo(14.6, 10); c.stroke(); }
    c.lineCap = 'butt';
  }
  if (has(P_PHONE)) { c.fillStyle = icon && only !== P_PHONE ? GREY2 : '#1c1c28'; rr(c, 5.6, 12.4, 7, 11.6, 1.3); c.fill(); c.fillStyle = col(P_PHONE); rr(c, 6.4, 13.4, 5.4, 9.2, 0.7); c.fill(); }
  if (has(P_TICKET)) {
    c.save(); c.translate(9.2, 18.4); c.rotate(-0.3);
    c.fillStyle = col(P_TICKET); rr(c, -6.4, -3.6, 12.8, 7.2, 0.9); c.fill();
    if (!icon || only === P_TICKET) { c.strokeStyle = '#c0392b'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(2.6, -3.6); c.lineTo(2.6, 3.6); c.stroke(); c.fillStyle = '#c0392b'; rr(c, -4.8, -1.6, 5.6, 1.1, 0.2); c.fill(); rr(c, -4.8, 0.6, 4, 1.1, 0.2); c.fill(); }
    c.restore();
  }
  if (has(P_PARROT)) {
    c.fillStyle = icon && only !== P_PARROT ? GREY2 : '#2a7bff'; rr(c, 11.6, 13.5, 2.2, 6.4, 0.9); c.fill();
    c.fillStyle = col(P_PARROT); c.beginPath(); c.ellipse(12.6, 11.6, 3.4, 5, 0.1, 0, TAU); c.fill(); disc(c, 12.2, 5.6, 2.9); c.fill();
    c.fillStyle = icon && only !== P_PARROT ? GREY : '#ff3d3d'; c.beginPath(); c.ellipse(14.2, 12.4, 1.6, 3.4, 0.2, 0, TAU); c.fill();
    c.fillStyle = icon && only !== P_PARROT ? GREY : '#ffd21f'; c.beginPath(); c.moveTo(9.8, 5.2); c.lineTo(7.2, 6.6); c.lineTo(10, 7.4); c.closePath(); c.fill();
    if (!icon || only === P_PARROT) { c.fillStyle = INK; disc(c, 11.6, 5, 0.6); c.fill(); }
  }
}

/** a bare bust is framed like tonight's first main prop (SAME AS LAST after a guest who wore none) */
const MAIN_OF = [P_CAP, P_UMBRELLA, P_LEATHER, P_GREEN];

// ---- THE STREET (once a night): the sky, two rows of dark blocks stepping down to the far end, ONE neon bar a block with its light
// in the wet road, the far glow, the door's warm spill at our feet. Big calm shapes: the guests are what the eye is for.
function paintStreet(B, G, seed, weather) {
  const { W, H, dpr, hor } = G, vx = W / 2;
  B.setTransform(dpr, 0, 0, dpr, 0, 0);
  let x = (seed ^ 0x5bd1e995) >>> 0;
  const rnd = n => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x % n; };
  const sky = B.createLinearGradient(0, 0, 0, hor);
  sky.addColorStop(0, '#05040f'); sky.addColorStop(0.6, weather === 1 ? '#0d0920' : '#150a30'); sky.addColorStop(1, weather === 3 ? '#4a1a5c' : '#2a1146');
  B.fillStyle = sky; B.fillRect(0, 0, W, hor + 1);
  const road = B.createLinearGradient(0, hor, 0, H);
  road.addColorStop(0, '#1a0d33'); road.addColorStop(0.35, '#0e0a20'); road.addColorStop(1, '#07060f');
  B.fillStyle = road; B.fillRect(0, hor, W, H - hor);
  // the far glow (behind the blocks)
  let g = B.createRadialGradient(vx, hor, 2, vx, hor, W * 0.55);
  g.addColorStop(0, 'rgba(255,47,160,0.5)'); g.addColorStop(1, 'rgba(255,47,160,0)');
  B.fillStyle = g; B.fillRect(0, hor - W * 0.55, W, W * 0.55);
  // the blocks: 5 a side; EDGE[k] = how far from the middle a block starts (× W), TALL[k] its height over the horizon (× the horizon's height)
  const EDGE = [0.62, 0.36, 0.24, 0.16, 0.105, 0.07], TALL = [1.02, 0.74, 0.52, 0.36, 0.25], NEON = ['#ff2fa0', '#27e0ff', '#ffd21f', '#9dff2f', '#ff8a1f'];
  for (let k = 0; k < 5; k++) {
    for (let side = -1; side <= 1; side += 2) {
      const xa = vx + side * EDGE[k] * W, xb = vx + side * EDGE[k + 1] * W, left = Math.min(xa, xb), wide = Math.abs(xa - xb);
      const top = hor - hor * TALL[k] * (0.9 + rnd(20) / 100), base = hor + (H - hor) * [0.1, 0.055, 0.03, 0.016, 0.008][k];
      B.fillStyle = k & 1 ? '#0c0920' : '#100b27'; B.fillRect(left, top, wide + 0.5, base - top);
      B.fillStyle = '#2d1f58'; B.fillRect(left, top, wide + 0.5, 1.5);
      // a few lit windows, on a grid
      const cols = Math.max(2, Math.floor(wide / 16)), rows = Math.max(2, Math.floor((hor - top) / 26));
      for (let r = 1; r < rows; r++) for (let cc = 0; cc < cols; cc++) {
        if (rnd(100) >= 16) continue;
        B.fillStyle = rnd(4) ? '#ffcf7a' : '#8fd8ff'; B.globalAlpha = 0.22 + rnd(22) / 100;
        B.fillRect(left + (cc + 0.3) * wide / cols, top + r * (hor - top) / rows, Math.max(2, wide / cols * 0.4), Math.max(3, (hor - top) / rows * 0.34));
      }
      B.globalAlpha = 1;
      // its neon bar — under the sign's band, over the guests' heads — and that light in the wet road
      const col = NEON[rnd(NEON.length)], sw = wide * 0.62, sx = left + wide * 0.19, sy = hor - (hor - G.signB) * (0.2 + 0.14 * (k % 3)), sh = Math.max(3, 7 - k);
      if (k > 0 && sy > top + 6) {
        B.shadowColor = col; B.shadowBlur = 10; B.fillStyle = col; B.fillRect(sx, sy, sw, sh); B.shadowBlur = 0;
        g = B.createLinearGradient(0, base, 0, base + (H - hor) * 0.36);
        g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
        B.fillStyle = g; B.globalAlpha = weather === 3 ? 0.2 : 0.11; B.fillRect(sx, base, sw, (H - hor) * 0.36); B.globalAlpha = 1;
      }
    }
  }
  // the kerbs run to the far end
  B.strokeStyle = '#3a2a66'; B.lineWidth = 1.5;
  B.beginPath(); B.moveTo(vx - W * 0.07, hor + 2); B.lineTo(-W * 0.25, H); B.moveTo(vx + W * 0.07, hor + 2); B.lineTo(W * 1.25, H); B.stroke();
  // the door's warm spill at our feet
  g = B.createRadialGradient(vx, H * 1.04, 10, vx, H * 1.04, H * 0.42);
  g.addColorStop(0, 'rgba(255,170,70,0.34)'); g.addColorStop(1, 'rgba(255,170,70,0)');
  B.fillStyle = g; B.fillRect(0, H * 0.55, W, H * 0.45);
  if (weather === 2) {   // FOG: the far end of the street goes pale
    g = B.createLinearGradient(0, hor - H * 0.2, 0, hor + H * 0.3);
    g.addColorStop(0, 'rgba(190,190,230,0)'); g.addColorStop(0.4, 'rgba(190,190,230,0.3)'); g.addColorStop(1, 'rgba(190,190,230,0)');
    B.fillStyle = g; B.fillRect(0, hor - H * 0.2, W, H * 0.5);
  }
  if (weather === 3) { B.fillStyle = '#8fd8ff'; B.globalAlpha = 0.1; for (let k = 0; k < 4; k++) { B.beginPath(); B.ellipse(W * (0.12 + rnd(76) / 100), hor + (H - hor) * (0.45 + rnd(50) / 100), 34 + rnd(40), 4 + rnd(4), 0, 0, TAU); B.fill(); } B.globalAlpha = 1; }
}

/** THE ROPE across the door, drawn (B1's): `open` 0–1 = unclipped at the right post. Whole numbers on the way in. */
function drawRope(C, G, open) {
  const { W, H, dpr, u } = G;
  C.setTransform(dpr, 0, 0, dpr, 0, 0);
  const ry = G.ry, xl = G.xl, xr = G.xr;
  C.fillStyle = '#c9a24a'; rr(C, xl - 5, ry - 16, 10, G.postH, 3); C.fill(); rr(C, xr - 5, ry - 16, 10, G.postH, 3); C.fill();
  C.fillStyle = '#ffe08a'; disc(C, xl, ry - 18, 7); C.fill(); disc(C, xr, ry - 18, 7); C.fill();
  const ex = (xr - open * W * 0.5) | 0, ey = (ry - 8 + open * (H - ry) * 0.9) | 0, mx = (xl + ex) >> 1, my = (ry + G.sag + open * u * 6) | 0;
  C.strokeStyle = '#7a0f2c'; C.lineWidth = G.ropeW; C.lineCap = 'round';
  C.beginPath(); C.moveTo(xl, ry - 8); C.quadraticCurveTo(mx, my, ex, ey); C.stroke();
  C.strokeStyle = '#ff3d6e'; C.lineWidth = G.ropeW2;
  C.beginPath(); C.moveTo(xl, ry - 8); C.quadraticCurveTo(mx, my, ex, ey); C.stroke();
  C.lineCap = 'butt';
}

// ---- THE SIGN's icons: each prop of the rule on a grey bust (not wanted = struck out) · a "+" between two · the check that says GET IN.
// SAME AS LAST: the sign SHOWS the last guest's main prop (`last`; −1 = they wore none: a bare bust — nobody matches), "=", the check —
// it is painted again as every guest steps up (the first guest under the sign matches a guest judged by ANOTHER rule: the sign helps).
function paintSign(signCanvas, S, d, rule, last, family, cellFn = null) {
  const w = signCanvas.clientWidth || 300, hgt = signCanvas.clientHeight || 78;
  if (signCanvas.width !== Math.round(w * d)) { signCanvas.width = Math.round(w * d); signCanvas.height = Math.round(hgt * d); }
  S.setTransform(d, 0, 0, d, 0, 0); S.clearRect(0, 0, w, hgt);
  const cell = hgt, same = ruleSame(rule), a = ruleA(rule), b = same ? -1 : ruleB(rule), aw = ruleAW(rule), bw = ruleBW(rule);
  const allIn = same || (aw && (b < 0 || bw));
  const parts = same ? 2 : b >= 0 ? 3 : 1, total = parts * cell + (parts - 1) * 6 + (allIn ? cell * 0.62 + 6 : 0);
  let x = (w - total) / 2;
  const bust = (prop, wanted, mirror, bare) => {
    const v = ICON[prop], k = cell / v[2];
    S.save(); S.beginPath(); S.rect(x, 0, cell, cell); S.clip();
    // (B2a-FIX 1: the sprite view paints the cell from the prop's OWN sprite — `cellFn`; false = not in the pack: the drawn bust)
    if (!cellFn || !cellFn(S, d, prop, bare, x, cell)) {
      S.setTransform(d, 0, 0, d, 0, 0); S.fillStyle = '#150f2b'; S.fillRect(x, 0, cell, cell);
      S.setTransform((mirror ? -1 : 1) * k * d, 0, 0, k * d, (x + cell / 2 - (mirror ? -1 : 1) * v[0] * k) * d, (cell / 2 - v[1] * k) * d);
      drawFigure(S, bare ? 0 : 1 << prop, 0, 0, prop, false);
    }
    S.restore(); S.setTransform(d, 0, 0, d, 0, 0);
    S.strokeStyle = wanted ? '#27e0ff' : '#ff5468'; S.lineWidth = 2; S.strokeRect(x + 1, 1, cell - 2, cell - 2);
    if (!wanted) { S.strokeStyle = '#ff5468'; S.lineWidth = 6; S.lineCap = 'round'; S.beginPath(); S.moveTo(x + 9, 9); S.lineTo(x + cell - 9, cell - 9); S.moveTo(x + cell - 9, 9); S.lineTo(x + 9, cell - 9); S.stroke(); S.lineCap = 'butt'; }
    x += cell + 6;
  };
  const glyph = g => {   // "+" · "="
    S.strokeStyle = '#ffffff'; S.lineWidth = 5; S.lineCap = 'round'; S.beginPath();
    const cx = x + cell / 2, cy = cell / 2, r = cell * 0.2;
    if (g === '+') { S.moveTo(cx - r, cy); S.lineTo(cx + r, cy); S.moveTo(cx, cy - r); S.lineTo(cx, cy + r); } else { S.moveTo(cx - r, cy - 7); S.lineTo(cx + r, cy - 7); S.moveTo(cx - r, cy + 7); S.lineTo(cx + r, cy + 7); }
    S.stroke(); S.lineCap = 'butt'; x += cell + 6;
  };
  if (same) { bust(last >= 0 ? last : MAIN_OF[family], true, false, last < 0); glyph('='); }
  else { bust(a, !!aw, false); if (b >= 0) { glyph('+'); bust(b, !!bw, false); } }
  if (allIn) { S.strokeStyle = '#3dff8b'; S.lineWidth = 7; S.lineCap = 'round'; S.lineJoin = 'round'; S.beginPath(); const cx = x + cell * 0.31, cy = cell / 2; S.moveTo(cx - cell * 0.2, cy + 1); S.lineTo(cx - cell * 0.05, cy + cell * 0.17); S.lineTo(cx + cell * 0.22, cy - cell * 0.18); S.stroke(); S.lineCap = 'butt'; S.lineJoin = 'miter'; }
}

/**
 * THE VIEW. `stage` = the element the canvases live in; `signCanvas` = the sign's icon canvas (the lab lays the sign out).
 *   layout(signBottom) · night(N) · frame(R, part, now) · call(R, side, ok, now) · sign(rule) · banned(N) · info()
 */
export function createGreyView(stage, signCanvas, opts = {}) {
  const bg = document.createElement('canvas'), line = document.createElement('canvas');
  bg.className = 'bn-bg'; line.className = 'bn-line';
  stage.prepend(bg, line);
  const B = bg.getContext('2d', { alpha: false }), C = line.getContext('2d'), S = signCanvas.getContext('2d');
  // the geometry (CSS px) — set by layout(), read by every frame
  const G = { W: 0, H: 0, Q: 0, dpr: 1, u: 1, head: 0, hor: 0, rope: 0, signB: 0, xl: 0, xr: 0, ry: 0, postH: 0, ropeW: 7, ropeW2: 4, sag: 0 };
  let N = null, frameNo = 0, weather = 0, reduced = false;
  // the leaving guests (a pool of three: a quick thumb can have two on their way out)
  const L = [0, 1, 2].map(() => ({ on: 0, i: 0, side: 0, t0: 0, x: 0, s: 1 }));
  let ropeAt = -1e9;
  try { reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { /* a browser without it */ }

  function layout(signBottom) {
    const r = stage.getBoundingClientRect();
    G.W = Math.max(200, Math.round(r.width)); G.H = Math.max(300, Math.round(r.height));
    G.dpr = Math.min(opts.dpr || 2, Math.max(1, window.devicePixelRatio || 1));
    G.signB = signBottom;
    // the rope guest fills what is left under the sign: 17 units of head-room + 72 to the knees (the bottom edge); a pair must fit the width
    G.u = Math.min((G.H - signBottom) / 89, G.W / 54);
    G.head = G.H - 72 * G.u; G.hor = G.head - 6 * G.u; G.rope = G.head + 57 * G.u;
    G.Q = Math.min(G.W, 56 * G.u);
    // the rope's own numbers, WHOLE (a whole number handed to the canvas is never boxed)
    G.xl = 12; G.xr = G.W - 12; G.ry = Math.round(G.rope); G.postH = G.H - G.ry + 20; G.ropeW = Math.max(7, Math.round(G.u * 1.5)); G.ropeW2 = Math.max(4, Math.round(G.u * 0.9)); G.sag = Math.round(G.u * 5.5);   // the queue's own width: the whole screen on a phone; on a wide window it stays a queue (DESKTOP COMES FREE)
    for (const cv of [bg, line]) { cv.width = Math.round(G.W * G.dpr); cv.height = Math.round(G.H * G.dpr); cv.style.width = `${G.W}px`; cv.style.height = `${G.H}px`; }
    if (N) paintStreet(B, G, N.seed, weather);
  }

  function night(n) { N = n; weather = n.weather; for (const l of L) l.on = 0; ropeAt = -1e9; paintStreet(B, G, N.seed, weather); }

  // ---- ONE PARTY at a spot of the queue: xi = its middle (device px, WHOLE) · s1024 = its size × 1024 · a256 = its alpha × 256 (whole
  // numbers: nothing boxed on the way in) · far = a grey silhouette. A guest, or two side by side.
  function party(i, xi, s1024, a256, far) {
    const m = i & LM, f = N.gF[m], s = s1024 / 1024, k = G.u * s * G.dpr, only = far ? FAR : -1;
    if (a256 < 256 || (weather === 2 && s < 0.45)) C.globalAlpha = (weather === 2 && s < 0.45 ? 0.45 + s : 1) * a256 / 256;
    if (f & F_PAIR) {
      const gap = (PAIR_GAP * G.Q * s * G.dpr) | 0, kk = k * PAIR_S, yy = ((G.hor + s * PAIR_S * 6 * G.u + s * 1.6 * G.u) * G.dpr) | 0;
      C.setTransform(-kk, 0, 0, kk, xi - gap, yy); drawFigure(C, N.gP0[m], N.gT0[m], N.gL0[m], only, far);
      C.setTransform(kk, 0, 0, kk, xi + gap, yy); drawFigure(C, N.gP1[m], N.gT1[m], N.gL1[m], only, far);
    } else { C.setTransform(i & 1 ? k : -k, 0, 0, k, xi, ((G.hor + s * 6 * G.u) * G.dpr) | 0); drawFigure(C, N.gP0[m], N.gT0[m], N.gL0[m], only, far); }
    C.globalAlpha = 1;
  }
  const ease = p => p * p * (3 - 2 * p);
  const spotX = (i, k) => G.W / 2 + (i & 1 ? 1 : -1) * SLOT_X[k] * G.Q;

  /** a call was made on party i: they leave (TURN AWAY: off to the left · LET IN: the rope unclips, they walk past inside) */
  function call(i, side, ok, now) {
    if (!ok) return;   // (a wrong call: the buzzer holds them at the rope; they go when the next steps up)
    let l = L[0]; for (const q of L) if (!q.on) { l = q; break; }
    l.on = 1; l.i = i; l.side = side; l.t0 = now; l.x = G.W / 2; l.s = 1;
    if (side === IN_LET) ropeAt = now;
  }
  /** the party the buzzer held goes too (as the next steps up) */
  function gone(i, now) { let l = L[0]; for (const q of L) if (!q.on) { l = q; break; } l.on = 1; l.i = i; l.side = IN_AWAY; l.t0 = now; l.x = G.W / 2; l.s = 1; }

  /** ONE FRAME: `part` = how much of the next tick has passed (0–1); `live` = a run is on (the troublemaker shows ONLY in its 2 s) */
  function frame(R, part, now, live) {
    const { W, H, dpr, u } = G;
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
    const p = R.ph === PH_WALK ? ease(Math.min(1, (R.walk - R.wk + part) / R.walk)) : R.ph > PH_WALK ? 1 : 0;
    const p256 = (p * 256) | 0;
    for (let k = SLOTS - 1; k >= 0; k--) {
      const i = R.i + k, x0 = spotX(i, k + 1), xi = ((x0 + (spotX(i, k) - x0) * p) * dpr) | 0, si = ((SLOT_S[k + 1] + (SLOT_S[k] - SLOT_S[k + 1]) * p) * 1024) | 0;
      if (k >= 2) party(i, xi, si, k === SLOTS - 1 ? p256 : 256, true);
      else if (k === 1) { if (p256 < 256) party(i, xi, si, 256, true); if (p256 > 0) party(i, xi, si, p256, false); }   // (stepping into "next": the colours come up)
      else party(i, xi, si, 256, false);
    }
    // ---- the guests on their way out (in front of the queue)
    for (let j = 0; j < L.length; j++) {
      const l = L[j]; if (!l.on) continue;
      const q = (now - l.t0) / LEAVE_MS;
      if (q >= 1 || q < 0) { l.on = 0; continue; }
      const e = ease(q);
      if (l.side === IN_AWAY) party(l.i, ((l.x - e * W * 0.78) * dpr) | 0, ((1 - e * 0.12) * 1024) | 0, ((1 - e) * 256) | 0, false);
      else party(l.i, ((l.x + (l.i & 1 ? 1 : -1) * e * W * 0.12) * dpr) | 0, ((1 + e * 0.5) * 1024) | 0, ((1 - e * e) * 256) | 0, false);
    }
    // ---- THE ROPE across the door (in front of everyone): it unclips at the right post for a LET IN, then clips back
    const rq = Math.min(1, (now - ropeAt) / (LEAVE_MS * 1.25)), open = rq < 1 ? Math.sin(rq * Math.PI) : 0;
    drawRope(C, G, open);
  }

  /** BANNED TONIGHT: the troublemaker(s), BIG, for the first two seconds of every try */
  function bannedBig(R) {
    const { W, dpr, u } = G, n = N.nban, s = n === 2 ? 0.72 : 1, k = u * s * dpr;
    for (let j = 0; j < n; j++) {
      const x = n === 2 ? W / 2 + (j ? 0.23 : -0.23) * G.Q : W / 2;
      C.setTransform(j ? k : -k, 0, 0, k, x * dpr, (G.head + (1 - s) * 20 * u) * dpr);
      drawFigure(C, 0, N.banT[j], N.banL[j], -1, false);
    }
  }

  function sign(rule, last = -1) { paintSign(signCanvas, S, G.dpr, rule, last, N ? N.family : 0); }
  /** (the lab swaps views when the guests fail to load: this one's canvases go) */
  function destroy() { bg.remove(); line.remove(); }
  return { kind: 'grey', layout, night, frame, call, gone, sign, destroy, info: () => ({ kind: 'grey', w: line.width, h: line.height, dpr: G.dpr, u: G.u, head: G.head, hor: G.hor, rope: G.rope, signB: G.signB, W: G.W, H: G.H }), G };
}
export { drawFigure, paintStreet, drawRope, paintSign, PROP_COL, ICON, SLOT_X, SLOT_S, SLOTS, PAIR_GAP, PAIR_S, LEAVE_MS };
