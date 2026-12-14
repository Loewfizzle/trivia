// THE BOUNCER — THE GUESTS' PACK (B2a — docs/bouncer.md "THE SPRITES"): the loader. The seven guests are RENDERED (Blender, offline —
// scripts/bouncer-render/) and packed into WebP atlases + ONE manifest: /assets/bouncer/guests.json (pack.py's header is the format).
// This file fetches the manifest, decodes every atlas a night needs AHEAD (createImageBitmap) and turns the manifest into FLAT TABLES,
// so the view's frame loop looks a sprite up by whole numbers and allocates nothing: no object, no string, no key lookup in a frame.
//   A SPRITE in the manifest = [atlas, x, y, w, h, ox, oy, res1000]: its box in the atlas · where its top-left corner sits from THE
//   GROUND POINT (the spot under the guest), in MASTER pixels (`pxm` a metre at the rope) · the scale it is stored at.
//   In the tables it is nine WHOLE numbers: image slot · x · y · w · h · dx · dy · dw · dh (the last four in master px: the view sets
//   ONE transform a guest — master px → device px about the ground point — and hands these straight to drawImage).
//   A PROP is ONE sprite, rendered on its `ref` frame; on any other frame it RIDES ITS BONE: the map from the bone's anchor on the ref
//   frame to its anchor on that frame (a turn + a scale about the anchor) is worked out HERE, once, per guest × prop × frame.
//   THE TINT LAYER (a guest with `tint: { key, colours }` — Phil's plain tee): the garment alone, near-white, a sprite a body frame
//   ('<frame>+<key>', atlas 't'). One TINTED COPY of that atlas a colour is made HERE (multiply, then the atlas's own alpha back) —
//   at most TINT_MAX of them a guest; the game picks colours[hue % n]. Drawn right over the body.
//   THE OUTFITS (JACKET NIGHT's four: leather · hoodie · hawaiian · tracksuit): OVERLAYS keyed '<frame>+<outfit>' (atlas 'o'), for the
//   frames 'n-idle' + 'r-idle' (and their '@r') only — drawn over the body + its tint, under everything else a guest wears.
// WHAT A NIGHT NEEDS: a guest's body ('a') + props ('p') (+ tint 't') atlases always; the both-arms-up frames ('rl') + the hand things
// ('ph') on HANDS NIGHT only; the outfits ('o') on JACKET NIGHT only — nobody wears them on another night (tuning.js TEXTURE), so
// nobody downloads them.
// The only network this page does: GET the files under /assets/bouncer/ (static, cached like every other asset; no server call).
import { BODIES, BAN, BAN_T } from './tuning.js';

export const PACK_URL = '/assets/bouncer/';
export const NB = BODIES.length;

// ---- THE BODY FRAMES (a guest's sprite keys), as numbers. ARM STATES: n = arms down · r = the RIGHT arm raised · rl = both.
//   0–2 the idle of an arm state · 3–5 the same at THE ROPE's size ('@r': full size, cut 0.15 m over the ground — drawn from 0.7 × up)
//   6–11 the walk up (arms down) · 12–18 TURNED AWAY (gesture ×2, turn, walk off to the screen's LEFT ×4) · 19–25 LET IN (to the RIGHT)
export const F_IDLE = 0, F_ROPE = 3, F_WALK = 6, N_WALK = 6, F_AWAY = 12, F_IN = 19, N_EXIT = 7, NF = 26;
export const FRAME_KEYS = Object.freeze(['n-idle', 'r-idle', 'rl-idle', 'n-idle@r', 'r-idle@r', 'rl-idle@r',
  'n-walk0', 'n-walk1', 'n-walk2', 'n-walk3', 'n-walk4', 'n-walk5',
  'away0', 'away1', 'away2', 'away3', 'away4', 'away5', 'away6', 'in0', 'in1', 'in2', 'in3', 'in4', 'in5', 'in6']);
// ---- THE PROP SPRITES, as numbers: 0–20 = the engine's prop (tuning.js PROPS, the same index; '' = not a prop sprite: THE OUTFITS are
// overlays, below) · 21–22 the small thing in the LEFT hand (a guest who also carries a big one) · 23–31 the troublemaker's traits
// (23 + area × 3 + trait − 1).
export const K_GLOW_L = 21, K_PHONE_L = 22, K_TRAIT = 23, NK = 32;
export const PROP_KEYS = Object.freeze(['cap', 'cowboy', 'headphones', 'sunglasses', '', '', '', '', 'umbrella', 'skateboard', 'balloon', 'boombox',
  'glow', 'phone', 'ticket', 'parrot', 'green', 'pink', 'blue', 'orange', 'vip', 'glow-l', 'phone-l',
  'mohawk', 'afro', 'bandana', 'roundglasses', 'moustache', 'beard', 'scarf', 'bowtie', '']);   // (the traits: tuning.js TRAIT_KEYS, the same order)
/** THE OUTFITS, in the engine's order (P_LEATHER … P_TRACK = 4 … 7 → 0 … 3), and the frames they are rendered for */
export const OUTFIT_KEYS = Object.freeze(['leather', 'hoodie', 'hawaiian', 'tracksuit']), NO = 4;
export const OUTFIT_FRAMES = Object.freeze(['n-idle', 'r-idle', 'n-idle@r', 'r-idle@r']);
/** a guest's atlases: the body · both arms up · the props · the hand things · the outfits · the tint layer */
export const ATLAS_KEYS = Object.freeze(['a', 'rl', 'p', 'ph', 'o', 't']), NA = 6;
/** what a night must ask for beyond the always-loaded atlases (a mask): HANDS NIGHT · JACKET NIGHT — and which atlas waits for which */
export const NEED_HANDS = 1, NEED_JACKET = 2, NEED_ALL = 3;
const NEED_OF = [0, NEED_HANDS, 0, NEED_HANDS, NEED_JACKET, 0];
/** a table row: image slot (−1 = not there / not loaded) · x · y · w · h · dx · dy · dw · dh (+ a prop's ref frame) */
export const SPN = 9, PRN = 10;
/** THE PARTS (B2a-FIX 1 — the manifest's `parts`: where a body's own parts land on its three standing frames, measured WITHOUT hair;
 * master px from the ground point): a row a body × an arm state — the face's box · the eyes' box · the skull's top · the right
 * hand's box · the right wrist (x · y · its radius · the band's width) · the two shoulders · the neck · the chin */
export const PTN = 28, PT_FACE = 0, PT_EYES = 4, PT_TOP = 8, PT_HAND_R = 10, PT_WRIST_R = 14, PT_SH_R = 18, PT_SH_L = 20, PT_NECK = 22, PT_CHIN = 24, PT_BROW = 26;
/** how a prop is drawn on a frame (RK): not at all · as it was rendered · through its ride matrix (RM: cos · sin · tx · ty) */
export const RIDE_NO = 0, RIDE_SAME = 1, RIDE_MOVE = 2;
// a thing on the head / the neck / the chest sits (nearly) where it was rendered when its frame has no anchor; a thing on an arm does not
const CORE = { Head: 1, Neck: 1, Spine2: 1 };
// a BALLOON floats: it follows the hand, it never turns with it (an arm let down would hang it upside down)
const UPRIGHT = { balloon: 1 };
/** a far guest is a grey silhouette: ONE small bitmap a guest, made at load (this colour, this fraction of the master's size) */
const SIL_COL = '#3b3552', SIL_K = 0.5;
/** the tinted copies of a guest's tint atlas: at most this many colours (each copy is a whole decoded atlas) */
export const TINT_MAX = 2;   // (Phil's tee layer is ~20 MB decoded a copy: two colours a session — B2b's decoding-by-need can lift it)

export function createPack() {
  return {
    state: 'idle', error: '', need: 0, files: 0, done: 0, bytes: 0, decoded: 0, ms: 0, firstMs: 0, firstBytes: 0, firstFiles: 0,
    man: null, pxm: 904, eye: 1.25, names: [], missing: [], got: new Map(), tints: new Map(), busy: null, onprogress: null,
    img: new Array(NB * NA).fill(null), sil: new Array(NB).fill(null), tint: new Array(NB * TINT_MAX).fill(null),
    // (−1 in a row's first place = nothing is in yet: the view draws nobody)
    SP: new Int32Array(NB * NF * SPN).fill(-1), PR: new Int32Array(NB * NK * PRN).fill(-1), RK: new Int8Array(NB * NK * NF), RM: new Float32Array(NB * NK * NF * 4),
    TN: new Int32Array(NB * NF * SPN).fill(-1), NT: new Int8Array(NB), OV: new Int32Array(NB * NO * NF * SPN).fill(-1),
    SL: new Int32Array(NB * 4), TOP: new Int32Array(NB), TALL: new Int32Array(NB),
    // (THE PARTS · a prop's SOLID box (x0 · y0 · x1 · y1, master px; 0 0 0 0 = none) · has this body its parts · the rope's line: three points of it)
    PT: new Float32Array(NB * 3 * PTN), PB: new Float32Array(NB * NK * 4), parts: new Int8Array(NB), RL: new Int32Array(6),
    street: null, streetW: 0, streetH: 0, streetHor: 0, door: null, rope: null, ropeN: 0, RP: new Int32Array(0),
  };
}
/** is the pack ready for a night (`need`: NEED_HANDS / NEED_JACKET ask for that night's own atlases) */
export const packReady = (P, need = 0) => P.state === 'ready' && (P.need & need) === need;

async function decode(blob) {
  if (typeof createImageBitmap === 'function') { try { return await createImageBitmap(blob); } catch { /* an old Safari refuses a WebP blob: the element below */ } }
  const url = URL.createObjectURL(blob), im = new Image();
  im.src = url;
  try { await im.decode(); } finally { URL.revokeObjectURL(url); }
  return im;
}
const wOf = im => im.width || im.naturalWidth || 0, hOf = im => im.height || im.naturalHeight || 0;
async function get(P, name, kind) {
  if (P.got.has(name)) return P.got.get(name);
  const res = await fetch(PACK_URL + name);
  if (!res.ok) throw new Error(`${name}: ${res.status}`);
  let out;
  if (kind === 'json') { const text = await res.text(); P.bytes += text.length; out = JSON.parse(text); }
  else {
    // (a server that does not know .webp sends "octet-stream": the blob is named by its file, so every decoder takes it)
    let blob = await res.blob();
    const ext = name.slice(name.lastIndexOf('.') + 1);
    if (!blob.type.startsWith('image/')) blob = blob.slice(0, blob.size, `image/${ext === 'jpg' ? 'jpeg' : ext}`);
    P.bytes += blob.size; out = await decode(blob); P.decoded += wOf(out) * hOf(out) * 4;
  }
  P.got.set(name, out); P.done++;
  if (P.onprogress) P.onprogress(P);
  return out;
}

/**
 * THE LOAD: the manifest, then every atlas this night needs — all decoded before it resolves. `need` = NEED_HANDS (+ 'rl' + 'ph') /
 * NEED_JACKET (+ 'o') / both. Asked again with more later, it fetches only what is missing. Resolves the pack (state 'ready') or
 * rejects (state 'failed').
 */
export function loadPack(P, need = 0) {
  need &= NEED_ALL;
  if (P.busy) return P.busy.then(() => (packReady(P, need) ? P : loadPack(P, need)));
  if (packReady(P, need)) return Promise.resolve(P);
  const t0 = performance.now(), first = P.man === null;
  P.state = 'loading'; P.error = '';
  P.busy = (async () => {
    if (first) { P.files = 1; P.man = await get(P, 'guests.json', 'json'); readManifest(P); }
    const man = P.man, want = [];
    for (const name of P.names) {
      const at = man.guests[name].atlas || {};
      for (let a = 0; a < NA; a++) if (at[ATLAS_KEYS[a]] && (need & NEED_OF[a]) === NEED_OF[a]) want.push(at[ATLAS_KEYS[a]]);
    }
    const front = man.front || {};
    for (const part of ['street', 'door', 'rope']) if (front[part] && front[part].file) want.push(front[part].file);
    const more = want.filter(f => !P.got.has(f));
    P.files = P.done + more.length;
    if (P.onprogress) P.onprogress(P);
    await Promise.all(more.map(f => get(P, f, 'image')));
    P.need |= need;
    build(P);
    P.ms = performance.now() - t0;
    if (first) { P.firstMs = P.ms; P.firstBytes = P.bytes; P.firstFiles = P.done; }
    P.state = 'ready';
    return P;
  })();
  const done = P.busy;
  done.then(() => { P.busy = null; }, e => { P.busy = null; P.state = 'failed'; P.error = String((e && e.message) || e); });
  return done;
}

function readManifest(P) {
  const man = P.man;
  if (!man || typeof man !== 'object' || !man.guests || !(man.pxm > 0)) throw new Error('guests.json: not a pack');
  P.pxm = man.pxm; P.eye = man.eye > 0 ? man.eye : 1.25;
  P.names = BODIES.filter(n => man.guests[n] && man.guests[n].sprites && man.guests[n].sprites['n-idle']);
  P.missing = BODIES.filter(n => !P.names.includes(n));
  if (!P.names.length) throw new Error('guests.json: no guest');
}
/** a guest who is not in the pack (a draft pack) is played by the next one who is — first by one who may wear ANYTHING (THE BAN TABLE:
 * the line chose its props for the missing body, never for the stand-in's): the line never has a hole */
function standIn(P, b) {
  if (P.names.includes(BODIES[b])) return BODIES[b];
  for (let k = 1; k < NB; k++) { const o = (b + k) % NB; if (P.names.includes(BODIES[o]) && !BAN[o] && !BAN_T[o]) return BODIES[o]; }
  for (let k = 1; k < NB; k++) { const n = BODIES[(b + k) % NB]; if (P.names.includes(n)) return n; }
  return P.names[0];
}
/** a layer's sprite key over a body frame: 'n-idle' + 'tee' → 'n-idle+tee' · 'n-idle@r' + 'tee' → 'n-idle+tee@r' */
export const layerKey = (frame, layer) => (frame.endsWith('@r') ? `${frame.slice(0, -2)}+${layer}@r` : `${frame}+${layer}`);

/** the tinted copies of a guest's tint atlas (made once a guest: multiply by the colour, then the atlas's own alpha back) */
function tintsOf(P, name, atlas, colours, own) {
  if (P.tints.has(name)) return P.tints.get(name);
  const out = [], w = wOf(atlas), h = hOf(atlas);
  for (const col of colours) {
    if (out.length >= TINT_MAX || typeof col !== 'string' || !/^#[0-9a-f]{3,8}$/i.test(col)) continue;
    const cv = document.createElement('canvas'), c = cv.getContext('2d');
    cv.width = w; cv.height = h;
    c.drawImage(atlas, 0, 0);
    c.globalCompositeOperation = 'multiply'; c.fillStyle = col; c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'destination-in'; c.drawImage(atlas, 0, 0);
    out.push(cv); P.decoded += w * h * 4;
  }
  // (the near-white source is only ever drawn through its tinted copies: its own bitmap is given back)
  if (own && out.length && atlas && typeof atlas.close === 'function') { atlas.close(); P.decoded -= w * h * 4; }
  P.tints.set(name, out);
  return out;
}

/** THE TABLES, from the manifest + the images that are in (built again when a night's own atlases arrive) */
function build(P) {
  const man = P.man, D = Math.PI / 180;
  P.SP.fill(0); P.PR.fill(0); P.RK.fill(0); P.RM.fill(0); P.TN.fill(-1); P.OV.fill(-1); P.NT.fill(0); P.tint.fill(null); P.PT.fill(0); P.PB.fill(0); P.parts.fill(0); P.RL.fill(0);
  for (let b = 0; b < NB; b++) {
    const name = standIn(P, b), g = man.guests[name], at = g.atlas || {}, anchors = g.anchors || {}, props = g.props || {};
    for (let a = 0; a < NA; a++) P.img[b * NA + a] = (at[ATLAS_KEYS[a]] && P.got.get(at[ATLAS_KEYS[a]])) || null;
    /** v = [atlas, x, y, w, h, ox, oy, res1000] → a row; `slot` = what its first place holds (−1 / an image not in: no row) */
    const row = (T, o, v, slot) => {
      if (!v || slot < 0 || !(v[7] > 0)) { T[o] = -1; return false; }
      T[o] = slot; T[o + 1] = v[1]; T[o + 2] = v[2]; T[o + 3] = v[3]; T[o + 4] = v[4];
      T[o + 5] = Math.round(v[5]); T[o + 6] = Math.round(v[6]); T[o + 7] = Math.round(v[3] * 1000 / v[7]); T[o + 8] = Math.round(v[4] * 1000 / v[7]);
      return true;
    };
    const slotOf = v => { const a = v ? ATLAS_KEYS.indexOf(v[0]) : -1; return a >= 0 && P.img[b * NA + a] ? b * NA + a : -1; };
    let top = 0;
    for (let f = 0; f < NF; f++) {
      const v = g.sprites[FRAME_KEYS[f]], o = (b * NF + f) * SPN;
      // (the guest's TOP = where they STAND — the idle + the walk; an exit's fist pump is a jump, on its way out of the picture)
      if (row(P.SP, o, v, slotOf(v)) && f < F_AWAY && P.SP[o + 6] < top) top = P.SP[o + 6];
    }
    P.TALL[b] = Math.round((g.tall || 1.7) * P.pxm);
    // ---- THE PARTS of this body on its three standing frames (a pack without them: the view fits by the sprites alone)
    if (g.parts && g.parts['n-idle']) {
      P.parts[b] = 1;
      for (let a = 0; a < 3; a++) {
        const q = g.parts[FRAME_KEYS[a]] || g.parts['n-idle'], o = (b * 3 + a) * PTN;
        P.PT.set(q.face, o + PT_FACE); P.PT.set(q.eyes, o + PT_EYES); P.PT.set(q.top, o + PT_TOP); P.PT.set(q.handR, o + PT_HAND_R); P.PT.set(q.wristR, o + PT_WRIST_R);
        P.PT.set(q.shR, o + PT_SH_R); P.PT.set(q.shL, o + PT_SH_L); P.PT.set(q.neck, o + PT_NECK); P.PT.set(q.chin, o + PT_CHIN); P.PT.set(q.brow, o + PT_BROW);
      }
    }
    // ---- THE TINT LAYER: a row a body frame (its first place = the body: the image is the copy of the guest's colour)
    const tint = g.tint && typeof g.tint.key === 'string' && Array.isArray(g.tint.colours) && P.img[b * NA + 5] ? tintsOf(P, name, P.img[b * NA + 5], g.tint.colours, Object.values(at).filter(f => f === at.t).length === 1) : null;
    if (tint && tint.length) {
      P.NT[b] = tint.length;
      for (let c = 0; c < tint.length; c++) P.tint[b * TINT_MAX + c] = tint[c];
      for (let f = 0; f < NF; f++) { const v = g.sprites[layerKey(FRAME_KEYS[f], g.tint.key)]; row(P.TN, (b * NF + f) * SPN, v, v && v[0] === 't' ? b : -1); }
    }
    // ---- THE OUTFITS: an overlay an outfit × a frame it was rendered for (JACKET NIGHT's atlas)
    for (let k = 0; k < NO; k++) for (let f = 0; f < NF; f++) {
      const v = OUTFIT_FRAMES.includes(FRAME_KEYS[f]) ? g.sprites[layerKey(FRAME_KEYS[f], OUTFIT_KEYS[k])] : null;
      row(P.OV, ((b * NO + k) * NF + f) * SPN, v, slotOf(v));
    }
    for (let k = 0; k < NK; k++) {
      const key = PROP_KEYS[k], pr = key && props[key], o = (b * NK + k) * PRN;
      if (!pr || !pr.s || !row(P.PR, o, pr.s, slotOf(pr.s))) { P.PR[o] = -1; continue; }
      if (Array.isArray(pr.b)) P.PB.set(pr.b, (b * NK + k) * 4);
      if (P.PR[o + 6] < top) top = P.PR[o + 6];
      const ref = Math.max(0, FRAME_KEYS.indexOf(pr.ref)), A = anchors[pr.ref] && anchors[pr.ref][pr.bone];
      P.PR[o + 9] = ref;
      for (let f = 0; f < NF; f++) {
        const base = FRAME_KEYS[f].replace('@r', ''), B = anchors[base] && anchors[base][pr.bone], at4 = ((b * NK + k) * NF + f) * 4;
        let kind = RIDE_SAME;
        if (base !== pr.ref) {
          if (!A || !B) kind = CORE[pr.bone] ? RIDE_SAME : RIDE_NO;
          else {
            // the bone moved from A to B: turn by (B.deg − A.deg) and scale by B.k / A.k ABOUT the anchor — as one matrix in master px
            const r = A[3] > 0 ? B[3] / A[3] : 1, th = UPRIGHT[key] ? 0 : (B[2] - A[2]) * D, c = r * Math.cos(th), s = r * Math.sin(th);
            const tx = B[0] - (c * A[0] - s * A[1]), ty = B[1] - (s * A[0] + c * A[1]);
            if (Math.abs(c - 1) > 0.0005 || Math.abs(s) > 0.0005 || Math.abs(tx) > 0.25 || Math.abs(ty) > 0.25) { kind = RIDE_MOVE; P.RM[at4] = c; P.RM[at4 + 1] = s; P.RM[at4 + 2] = tx; P.RM[at4 + 3] = ty; }
          }
        }
        P.RK[(b * NK + k) * NF + f] = kind;
      }
    }
    P.TOP[b] = top;
  }
  silhouettes(P);
  // ---- THE FRONT (optional): the street's still · the doorway's overlay · the brass posts + the velvet rope (rope0 = clipped shut)
  const front = man.front || {};
  P.street = null; P.door = null; P.rope = null; P.ropeN = 0;
  if (front.street && P.got.get(front.street.file)) { P.street = P.got.get(front.street.file); P.streetW = front.street.w || wOf(P.street); P.streetH = front.street.h || hOf(P.street); P.streetHor = front.street.horizon || 0; }
  if (front.door && P.got.get(front.door.file)) P.door = P.got.get(front.door.file);
  if (front.rope && Array.isArray(front.rope.line)) P.RL.set(front.rope.line.map(Math.round));   // (THE TIMER's: left post · the middle's control point · right post)
  if (front.rope && front.rope.sprites && P.got.get(front.rope.file)) {
    let n = 0; while (front.rope.sprites[`rope${n}`]) n++;
    if (n) {
      P.rope = P.got.get(front.rope.file); P.ropeN = n; P.RP = new Int32Array(n * 8);
      for (let j = 0; j < n; j++) {
        const v = front.rope.sprites[`rope${j}`], res = v[6] > 0 ? v[6] : 1000;   // (a rope sprite has no atlas key: [x, y, w, h, ox, oy, res1000])
        P.RP.set([v[0], v[1], v[2], v[3], Math.round(v[4]), Math.round(v[5]), Math.round(v[2] * 1000 / res), Math.round(v[3] * 1000 / res)], j * 8);
      }
    }
  }
}
/** ONE grey silhouette a guest (from 'n-idle': an offscreen canvas + a 'source-in' fill) — made here, never in a frame */
function silhouettes(P) {
  const made = new Map();
  for (let b = 0; b < NB; b++) {
    const o = (b * NF + F_IDLE) * SPN, slot = P.SP[o];
    if (slot < 0) { P.sil[b] = null; continue; }
    const src = P.img[slot];
    P.SL[b * 4] = P.SP[o + 5]; P.SL[b * 4 + 1] = P.SP[o + 6]; P.SL[b * 4 + 2] = P.SP[o + 7]; P.SL[b * 4 + 3] = P.SP[o + 8];
    if (P.sil[b] && P.sil[b].bnSrc === src) { made.set(src, P.sil[b]); continue; }
    if (made.has(src)) { P.sil[b] = made.get(src); continue; }
    const cv = document.createElement('canvas'), c = cv.getContext('2d');
    cv.width = Math.max(1, Math.ceil(P.SP[o + 7] * SIL_K)); cv.height = Math.max(1, Math.ceil(P.SP[o + 8] * SIL_K));
    c.drawImage(src, P.SP[o + 1], P.SP[o + 2], P.SP[o + 3], P.SP[o + 4], 0, 0, cv.width, cv.height);
    c.globalCompositeOperation = 'source-in'; c.fillStyle = SIL_COL; c.fillRect(0, 0, cv.width, cv.height);
    cv.bnSrc = src;
    P.sil[b] = cv; made.set(src, cv);
  }
}

/** the tests' + the panel's reading of the pack (plain numbers; nothing here is read in a frame) */
export function packInfo(P) {
  return { state: P.state, error: P.error, hands: (P.need & NEED_HANDS) !== 0, jacket: (P.need & NEED_JACKET) !== 0, files: P.done, bytes: P.bytes, decodedMB: Math.round(P.decoded / 104857.6) / 10, ms: Math.round(P.ms),
    firstMs: Math.round(P.firstMs), firstBytes: P.firstBytes, firstFiles: P.firstFiles, guests: P.names.slice(), missing: P.missing.slice(),
    tints: [...P.tints].map(([n, t]) => `${n} × ${t.length}`), outfits: P.names.filter(n => (P.man.guests[n].atlas || {}).o),
    front: { street: !!P.street, door: !!P.door, rope: P.ropeN }, loaded: [...P.got.keys()] };
}
/** the highest thing body `b` can show at the rope, in master px over the ground (the body + every prop and trait as rendered) */
export const topOf = (P, b) => -P.TOP[b];
