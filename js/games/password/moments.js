// THE PASSWORD — THE MOMENTS (LOOK PASS 2 — the owner, Dec 19: docs/password.md "THE MOMENTS + THE SOUNDS"). THE ONE RULE: NO new art —
// every moving piece is CUT FROM Grok's own paintings (scripts/password-pack/moments.py → art.js#MOMENTS), the rest is LIGHT + SOUND.
//   THE PEEPHOLE (THE FRONT DOOR): the slot's cover (cut from the plate's own brass) slides open as the door starts — `peepOpen()`; LOCKED
//     OUT = it slams shut, the deadbolt — `peepSlam()`. It slides BEHIND the painted frame (shown only through the slot's opening); the slot
//     behind it = the painting's own. Open at rest = the painting itself.
//   THE DOOR'S EDGE (THE FRONT DOOR solved): warm light opens down the seam between the leaf + the jamb — `edgeLight()` — then the reveal.
//     BIGGER TILES (Dec 20): the redo2 panel is wider — the seam runs BEHIND its frame, so the light is masked off over the frame's rows (it
//     shows above the panel + below it, never across the tiles).
//   THE VAULT WHEEL (THE BACK ROOM): a guess = the wheel is tried: a few clicks round on the ratchet's sound, then it settles back (still
//     locked) — `wheelTry()`; SOLVED = it spins round once, the light glows out round the panel — `wheelSpin()` + `panelLight()`. The turn
//     shows the wheel's SPRITE over the PLATE built from the painting (+ by day the handles' own shadows on their own layer, turning about a
//     point offset the way the light falls); at rest those layers are OFF — the screen is the painting itself. BIGGER TILES (Dec 20): the
//     panel's frame stands IN FRONT of the wheel (its top rail over the lower bracket) — the turning layers are clipped at its top (`clip`).
// 60 fps: everything placed once (a resize / a picture change — never in play), every motion a transform or an opacity (the Web Animations
// API — the compositor's), the pictures decoded before they can show (NEVER REVEAL UNBAKED: a moment whose pieces aren't decoded plays its
// sound + its light only). Reduced motion = fades only (no slide, no turn). Input is the view's: it locks the keys while a moment plays.
//   createMoments() → { el, edge, layout(fit, look), show(pic), peep(state), peepOpen(), peepSlam(), edgeLight(), edgeOff(), wheelTry(),
//                       wheelSpin(), panelLight(), panelOff(), ready(pic), stop(), destroy() }   (each moment → a Promise, resolved at its end)
import { h, reducedMotion } from '../../ui/dom.js';
import { MOMENTS, PICS, PIC_W, PX_PT } from './art.js';
import { PLATE_TOP } from './fit.js';

// THE TIMINGS (ms — on the takes' own clicks: sfx-set.js; each moment under ~1.5 s)
export const MO = Object.freeze({
  peep: { at: 110, slide: 260, done: 520 },           // the take's slide is at 0.145 s: the cover moves with it
  slam: { slide: 90, sound: 60, done: 420 },          // the cover reaches the stop as the take's slam lands (0.03 s into it)
  edge: { at: 220, open: 430, glow: 560, done: 950 }, // the latch (0.27 s) → the light opens down the edge → the reveal's flood
  wheel: { clicks: [130, 210, 290, 370], step: 6, hold: 600, back: 440 },   // the ratchet (0.13–0.45 s): 4 clicks of 6°, then it settles back
  spin: { turn: 520, light: 400, lightUp: 380, sting: 1060 },               // a whole turn (brisk: THE REVIEW — the painted light turns with it, seen only mid-spin); the clunk at 0.43 s → the light round the panel
});

const later = (ms, fn) => new Promise(res => setTimeout(() => { fn && fn(); res(); }, ms));
const img = (cls, src) => { const i = h(`img.${cls}`, { alt: '', draggable: 'false', decoding: 'async' }); i.src = src; return i; };
const decoded = i => (i.decode ? i.decode() : new Promise((res, rej) => { if (i.complete) res(); else { i.onload = res; i.onerror = rej; } })).then(() => true, () => false);
const px = v => `${v.toFixed(2)}px`;

export function createMoments() {
  const grp = h('div.pw-grp.pw-grp-top.pw-mo', { 'aria-hidden': 'true' });   // (the top group: view.js#layout places every .pw-grp-top)
  const edge = h('div.pw-mo-edge', { 'aria-hidden': 'true' }, h('i.pw-mo-edge-glow'), h('i.pw-mo-edge-core'));
  const pieces = new Map();   // pic → { el, ready: Promise<bool>, kind, ... }
  let fit = null, cur = '', anims = [], gone = false, stops = 0;
  const k = () => (fit ? fit.s / PX_PT : 1);

  function build(pic) {
    if (pieces.has(pic)) return pieces.get(pic);
    const M = MOMENTS[pic];
    if (!M) return null;
    let rec;
    if (M.peep) {
      // (THE REVIEW: by night the knob stands in the slot's middle — the cover is TWO LEAVES parting from behind it; by day one leaf, toward the knob)
      const P = M.peep, two = !!P.knob, covs = (two ? [-1, 1] : [-1]).map(() => img('pw-mo-cov', P.cover));
      const mvs = covs.map((c, i) => h('div.pw-mo-mv', { dataset: { dir: String(two && i ? 1 : -1) } }, c));
      const clip = h(`div.pw-mo-peep${two ? '.is-two' : ''}`, ...mvs, h('i.pw-mo-kshade'));
      const knob = P.knob ? img('pw-mo-knob', P.knob.src) : null;
      const el = h('div.pw-mo-pic', { dataset: { pic, peep: 'open' } }, clip, knob);
      rec = { el, kind: 'peep', P, clip, mvs, knob, ready: Promise.all([...covs.map(decoded), knob ? decoded(knob) : true]).then(v => v.every(Boolean)) };
    } else {
      const W = M.wheel, plate = img('pw-mo-wplate', W.plate), spr = img('pw-mo-wspr', W.src), shd = W.shadow ? img('pw-mo-wshd', W.shadow.src) : null, even = W.even ? img('pw-mo-wspr.pw-mo-weven', W.even) : null;
      const wheel = h('div.pw-mo-wheel', plate, shd, spr, even);
      const clip = h('div.pw-mo-wclip', wheel);   // (the panel's frame in front: nothing that turns shows below its top rail)
      // (BIGGER TILES — THE REVIEW: by day the lowest peg's painted shadow lies on the rail — the clean rail crossfades in while the wheel moves)
      const rail = W.rail ? img('pw-mo-rail', W.rail.src) : null;
      const panel = h('div.pw-mo-panel', h('i.pw-mo-panel-glow'));
      const el = h('div.pw-mo-pic', { dataset: { pic } }, clip, rail, panel);
      rec = { el, kind: 'wheel', W, M, wheel, clip, rail, plate, spr, shd, even, panel, ready: Promise.all([decoded(plate), decoded(spr), shd ? decoded(shd) : true, even ? decoded(even) : true, rail ? decoded(rail) : true]).then(v => v.every(Boolean)) };
    }
    rec.ok = false; rec.ready.then(v => { rec.ok = v; });
    grp.append(rec.el);
    pieces.set(pic, rec);
    if (fit) place(rec);
    return rec;
  }
  /** a picture's pieces at the fit (static styles — a resize / a picture change, never in play) */
  function place(rec) {
    const K = k(), box = (el, x, y, w, hh) => Object.assign(el.style, { left: px(x * K), top: px(y * K), width: px(w * K), height: px(hh * K) });
    if (rec.kind === 'peep') {
      const [x, y, w, hh] = rec.P.box;
      box(rec.clip, x, y, w, hh); rec.clip.style.borderRadius = px(rec.P.r * K);
      if (rec.knob) {
        const { c: [cx, cy], r } = rec.P.knob; box(rec.knob, cx - r, cy - r, 2 * r, 2 * r);
        // (the knob's own shadow on the cover — light only: under the knob, inside the slot)
        Object.assign(rec.clip.lastChild.style, { left: px((cx - x - r * 1.3) * K), top: px((cy - y - r * 0.4) * K), width: px(r * 2.6 * K), height: px(r * 1.9 * K) });
      } else rec.clip.lastChild.style.display = 'none';
    } else {
      const W = rec.W, [x0, y0, S] = W.box, [cx, cy] = W.c, [px0, py0, pw, ph] = W.plateBox;
      box(rec.clip, 0, 0, PIC_W, W.clip || 1e4);
      if (rec.rail) box(rec.rail, ...W.rail.box);
      box(rec.plate, px0, py0, pw, ph);
      box(rec.spr, x0, y0, S, S); rec.spr.style.transformOrigin = `${px((cx - x0) * K)} ${px((cy - y0) * K)}`;
      if (rec.even) { box(rec.even, x0, y0, S, S); rec.even.style.transformOrigin = rec.spr.style.transformOrigin; }
      if (rec.shd) { const [dx, dy] = W.shadow.off; box(rec.shd, x0, y0, S, S); rec.shd.style.transformOrigin = `${px((cx - x0 + dx) * K)} ${px((cy - y0 + dy) * K)}`; }
      const [a, b, c, d] = rec.M.panel, E = 150; box(rec.panel, a - E, b - E, c - a + 2 * E, d - b + 2 * E);   // (the glow's room round the frame: 50 pt — its inset; it fades to nothing inside it)
    }
  }
  function placeEdge() {
    const M = MOMENTS[cur];
    if (!fit || !M || M.edge == null) return;
    const K = k(), G = 120 * K, top = Math.max(0, fit.topOff), bot = fit.botOff + PLATE_TOP * fit.s;
    Object.assign(edge.style, { left: px(fit.ox + M.edge * K - G / 2), top: px(top), width: px(G), height: px(Math.max(0, bot - top)) });
    // (BIGGER TILES: the seam runs behind the panel's frame — the light off over the frame's rows, a 4-px feather either side)
    // (THE REVIEW: the feather across the frame's own edge — the light meets the rail, never a dark gap under it)
    const F = PICS[cur] && PICS[cur].frame, m = F ? `linear-gradient(180deg, #000 ${px(fit.topOff + F[1] * K - top - 2)}, transparent ${px(fit.topOff + F[1] * K - top + 1)}, transparent ${px(fit.topOff + F[3] * K - top - 1)}, #000 ${px(fit.topOff + F[3] * K - top + 2)})` : '';
    Object.assign(edge.style, { webkitMaskImage: m, maskImage: m });
  }
  const play = (el, frames, opts) => { const a = el.animate(frames, { fill: 'forwards', ...opts }); anims.push(a); return a.finished.catch(() => {}).then(() => { anims = anims.filter(x => x !== a); }); };
  const recOf = kind => { const r = pieces.get(cur); return r && r.kind === kind ? r : null; };

  return {
    el: grp, edge,
    /** the fit (view.js's ResizeObserver) + the look → every piece placed; the pictures of both doors in this look built + decoding */
    layout(f, look) {
      fit = f;
      for (const st of ['front', 'back']) build(`${st}-${look}`);
      for (const rec of pieces.values()) place(rec);
      placeEdge();
    },
    /** the picture on screen (scene.js's) — only its pieces show */
    show(pic) {
      cur = pic; build(pic);
      if (globalThis.__pwFirstPeep === undefined && pieces.get(pic) && pieces.get(pic).kind === 'peep') globalThis.__pwFirstPeep = pieces.get(pic).el.dataset.peep;   // (the test hook: the slot's state on the painting's first frame)
      for (const [n, rec] of pieces) rec.el.classList.toggle('is-cur', n === pic);
      edge.dataset.pic = pic;
      placeEdge();
    },
    /** whether a picture's pieces have decoded (a moment never shows an undecoded piece) */
    ready: pic => { const r = pieces.get(pic || cur); return !!(r && r.ok); },
    /** THE PEEPHOLE's state with no motion (a mount, a re-render): open (the painting) | shut (the cover across the slot) */
    peep(state) { for (const rec of pieces.values()) if (rec.kind === 'peep') { rec.el.dataset.peep = state; rec.el.classList.remove('is-moving'); } },
    /** THE FRONT DOOR starts: the cover slides open (sideways, behind the frame) */
    async peepOpen() {
      const r = recOf('peep');
      if (!r || !r.ok) { this.peep('open'); return later(MO.peep.done); }
      r.el.dataset.peep = 'shut'; r.el.classList.add('is-moving');
      await later(MO.peep.at);
      if (gone) return;
      const out = m => `translate3d(${102 * m.dataset.dir}%,0,0)`;
      if (reducedMotion()) await Promise.all(r.mvs.map(m => play(m, [{ opacity: 1, transform: 'translate3d(0,0,0)' }, { opacity: 0, transform: 'translate3d(0,0,0)' }], { duration: MO.peep.slide, easing: 'ease-out' })));
      else await Promise.all(r.mvs.map(m => play(m, [{ transform: 'translate3d(0,0,0)' }, { transform: out(m) }], { duration: MO.peep.slide, easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)' })));
      if (gone) return;
      r.el.dataset.peep = 'open'; r.el.classList.remove('is-moving'); r.mvs.forEach(m => m.getAnimations().forEach(a => a.cancel()));
      return later(Math.max(0, MO.peep.done - MO.peep.at - MO.peep.slide));
    },
    /** LOCKED OUT at THE FRONT DOOR: the cover slams shut (the deadbolt is the take) */
    async peepSlam() {
      const r = recOf('peep');
      if (!r || !r.ok) return later(MO.slam.done);
      r.el.classList.add('is-moving');
      const out = m => `translate3d(${102 * m.dataset.dir}%,0,0)`;
      if (reducedMotion()) await Promise.all(r.mvs.map(m => play(m, [{ opacity: 0, transform: 'translate3d(0,0,0)' }, { opacity: 1, transform: 'translate3d(0,0,0)' }], { duration: 160 })));
      else await Promise.all(r.mvs.map(m => play(m, [{ transform: out(m) }, { transform: 'translate3d(0,0,0)' }], { duration: MO.slam.slide, easing: 'cubic-bezier(0.55, 0, 1, 0.45)' })));
      if (gone) return;
      r.el.dataset.peep = 'shut'; r.el.classList.remove('is-moving'); r.mvs.forEach(m => m.getAnimations().forEach(a => a.cancel()));
      return later(MO.slam.done - MO.slam.slide);
    },
    /** THE FRONT DOOR solved: warm light opens DOWN the door's edge (the seam), then glows — the reveal's flood follows */
    async edgeLight() {
      const [glow, core] = edge.children, n = stops;
      await later(MO.edge.at);
      if (gone || n !== stops) return;   // (THE BUG HUNT, Dec 21: a tap skipped the reveal meanwhile — the light came on after it and stayed on)
      const rm = reducedMotion();
      play(glow, [{ opacity: 0 }, { opacity: 1 }], { duration: MO.edge.glow, easing: 'ease-out' });
      play(core, rm ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0.9, transform: 'scale3d(1, 0, 1)' }, { opacity: 1, transform: 'scale3d(1, 1, 1)', offset: 0.7 }, { opacity: 1, transform: 'scale3d(2.2, 1, 1)' }], { duration: MO.edge.open + 220, easing: 'cubic-bezier(0.25, 0.6, 0.3, 1)' });
      return later(MO.edge.done - MO.edge.at);
    },
    /** the edge's light goes (with the reveal's flood) */
    edgeOff(ms = 450) { for (const el of edge.children) play(el, [{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'ease-in' }); },
    /** a guess in THE BACK ROOM: the wheel is tried — a few clicks round (the ratchet's), then it settles back (still locked) */
    async wheelTry() {
      const r = recOf('wheel'), W = MO.wheel;
      if (!r || !r.ok || reducedMotion()) return later(W.hold + W.back);
      // (each click: a quick snap of W.step° on the ratchet's tick, a hold; then the settle back — clockwise, as a vault wheel opens)
      const end = W.hold + W.back, f = [{ transform: 'rotate(0deg)', offset: 0, easing: 'linear' }];
      W.clicks.forEach((t, i) => { f.push({ transform: `rotate(${i * W.step}deg)`, offset: t / end, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' }); f.push({ transform: `rotate(${(i + 1) * W.step}deg)`, offset: (t + 55) / end, easing: 'linear' }); });
      f.push({ transform: `rotate(${W.clicks.length * W.step}deg)`, offset: W.hold / end, easing: 'cubic-bezier(0.45, 0, 0.3, 1)' }, { transform: 'rotate(0deg)', offset: 1 });
      r.wheel.classList.add('is-on');
      // (the clean rail in as the lowest peg leaves it — over the first two clicks — out as the wheel settles back)
      const rail = r.rail ? play(r.rail, [{ opacity: 0.004, offset: 0 }, { opacity: 0.004, offset: W.clicks[0] / end }, { opacity: 1, offset: (W.clicks[1] + 55) / end }, { opacity: 1, offset: W.hold / end }, { opacity: 0.004, offset: 1 }], { duration: end }) : null;
      await Promise.all([play(r.spr, f, { duration: end }), r.shd ? play(r.shd, f, { duration: end }) : null, rail]);
      if (gone) return;
      r.wheel.classList.remove('is-on'); r.spr.getAnimations().forEach(a => a.cancel()); if (r.shd) r.shd.getAnimations().forEach(a => a.cancel());
    },
    /** THE BACK ROOM solved: the wheel spins round once (and stops where it began — the painting) */
    async wheelSpin() {
      const r = recOf('wheel'), S = MO.spin;
      if (!r || !r.ok || reducedMotion()) return later(S.turn);
      const f = [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], o = { duration: S.turn, easing: 'cubic-bezier(0.6, 0, 0.2, 1)' };
      for (const el of [r.spr, r.shd, r.even]) if (el) el.getAnimations().forEach(a => a.cancel());   // (a guess's try still settling: the spin takes over)
      r.wheel.classList.add('is-on');
      // (by day the EVEN-LIT copy takes over mid-spin — the window's light is painted into the wheel; turned, it would be lit from the wrong side)
      // (THE REVIEW, round 3: LOCKED to the painted copy's angle — the same timing + easing, each keyframe's angle 360° × its offset — only the light changes)
      const ev = r.even ? play(r.even, [{ transform: 'rotate(0deg)', opacity: 0.004 }, { transform: 'rotate(108deg)', opacity: 1, offset: 0.3 }, { transform: 'rotate(252deg)', opacity: 1, offset: 0.7 }, { transform: 'rotate(360deg)', opacity: 0.004 }], o) : null;
      const rail = r.rail ? play(r.rail, [{ opacity: 0.004 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.88 }, { opacity: 0.004 }], o) : null;
      await Promise.all([play(r.spr, f, o), r.shd ? play(r.shd, f, o) : null, ev, rail]);
      if (gone) return;
      r.wheel.classList.remove('is-on'); for (const el of [r.spr, r.shd, r.even]) if (el) el.getAnimations().forEach(a => a.cancel());
    },
    /** the warm light glowing out round the panel (it holds until panelOff — the end screen) */
    panelLight() { const r = recOf('wheel'); if (r) r.lit = true; return r ? play(r.panel.firstChild, [{ opacity: 0 }, { opacity: 1 }], { duration: MO.spin.lightUp, easing: 'ease-out' }) : Promise.resolve(); },
    panelOff(ms = 500) { const r = recOf('wheel'); if (r && r.lit) { r.lit = false; play(r.panel.firstChild, [{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'ease-in' }); } },   // (only a light that is on goes out — LOCKED OUT flashed the win's)
    /** every moment stopped where it stands → the rest state (a skip, a re-render) */
    stop() {
      stops++;
      for (const a of anims.slice()) a.cancel(); anims = [];
      for (const el of edge.children) el.getAnimations().forEach(a => a.cancel());   // (a light already up is a FINISHED animation held by its fill — not in `anims`)
      for (const rec of pieces.values()) { rec.el.classList.remove('is-moving'); if (rec.wheel) { rec.wheel.classList.remove('is-on'); if (rec.lit) { rec.lit = false; rec.panel.firstChild.getAnimations().forEach(a => a.cancel()); } } }
    },
    destroy() { gone = true; this.stop(); grp.remove(); edge.remove(); pieces.clear(); },
  };
}
