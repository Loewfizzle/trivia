// THE PASSWORD — THE FLIGHTS (THE JAPANESE MORNING, run B — the owner, Dec 27; docs/password.md "THE FLIGHTS"): BY DAY a solved word is a flight through a gate.
//   'one'  word one: the garden glides toward its own gate (1 → 2 in 1.5 s); light comes out of the gate; THE CUT to THE SHRINE inside it
//   'two'  word two: through the big gate and down the row of gates (the path 1 → 3 in 2.2 s, the gate in front = path ^ 1.8); the end screen inside the light
// Transform + opacity only: plain picture layers, no mask, no filter, no blend. PURE first: every beat is a function of the time (posesOf), baked into keyframes the
// compositor plays by itself; view.js#fly owns the run's side (THE CUT, the keys, the end). The scale grows by a constant RATIO (an even glide to the eye), eased in
// over the first quarter, and never stops before the light has it.
// THE LIGHT = one soft round picture, made ONCE before play (a canvas: a smooth fall with a fine grain, so no circle edge and no steps show), grown from the aim point,
// + the flat cream wash (#fff3d6, never pure white) that closes the corners.
import { reducedMotion } from '../../ui/dom.js';
import { PX_PT } from './art.js';

export const FLIGHT = Object.freeze({
  // aim = the picture px flown at · to = the picture's scale at the end · ms = the flight · light = from / full · cut = THE CUT inside it · open = the light starts to go
  one: Object.freeze({ aim: Object.freeze([630, 1100]), to: 2, ms: 1500, light: Object.freeze([525, 1350]), cut: 1400, open: 1470 }),
  two: Object.freeze({ aim: Object.freeze([657, 1410]), to: 3, ms: 2200, light: Object.freeze([1098, 2070]), cut: 2130, open: 2200, gate: 1.8, gone: 1.8 }),
  ui: 350, out: 600, in: 180, hurry: 110, hurryOut: 340, most: 6000,   // the pieces away · the light out · the pieces in (while the light is still thick: the scene never shows through a half-there board) · a tap: the light over at once, then out · the longest a flight may ever take
});
const STEPS = 48, EASE = 0.25, KNEE = EASE / 2 / (1 - EASE / 2);
/** PURE: how far along the glide (0..1) at the share u of its time: eased in over the first quarter, then an even speed */
export const glide = u => { const v = Math.max(0, Math.min(1, u)), x = v / EASE; return v < EASE ? KNEE * (2 * x ** 3 - x ** 4) : KNEE + (1 - KNEE) * (v - EASE) / (1 - EASE); };
/** PURE: the picture's scale at t ms */
export const scaleAt = (kind, t) => FLIGHT[kind].to ** glide(t / FLIGHT[kind].ms);
const smooth = x => { const v = Math.max(0, Math.min(1, x)); return v * v * (3 - 2 * v); };
/** PURE: everything at t ms → { pic, gate, gateOn, light, lightOn, wash } */
export function poseAt(kind, t) {
  const F = FLIGHT[kind], pic = scaleAt(kind, t), p = (t - F.light[0]) / (F.light[1] - F.light[0]);
  return {
    pic, gate: F.gate ? pic ** F.gate : 1, gateOn: F.gate ? 1 - smooth((pic - F.gone * 0.9) / (F.gone * 0.1)) : 1,
    light: 0.3 * 16 ** Math.max(0, Math.min(1, p)), lightOn: smooth(p / 0.45), wash: smooth((p - 0.3) / 0.7),
  };
}
/** PURE: the poses → the keyframes of each layer */
export function framesOf(kind) {
  const F = FLIGHT[kind], at = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS), P = at.map(o => poseAt(kind, o * F.open)), n = v => v.toFixed(5);
  const f = (fn, keep = () => true) => at.map((offset, i) => ({ offset, ...fn(P[i]) })).filter(keep);
  return {
    pic: f(p => ({ transform: `scale(${n(p.pic)})` })), gate: F.gate ? f(p => ({ transform: `scale(${n(p.gate)})`, opacity: n(p.gateOn) })) : null,
    light: f(p => ({ transform: `translate(-50%, -50%) scale(${n(p.light)})`, opacity: n(p.lightOn) })), wash: f(p => ({ opacity: n(p.wash) })),
  };
}
/** where a picture's scale stands still: the aim point, on a scene c css px a pt */
export const originOf = (kind, c) => FLIGHT[kind].aim.map(v => v / PX_PT * c);

export const LIGHT_PX = 480;   // (css px across at scale 1; the canvas below is drawn 512 px across)
/** THE LIGHT's picture, drawn once: cream, full in the middle, falling away without an edge; a grain of about a level keeps the slope from showing steps */
export function paintLight(cv, N = 512) {
  cv.width = cv.height = N;
  const g = cv.getContext('2d'); if (!g) return cv;   // (no canvas to be had: the flat wash alone is the light)
  const im = g.createImageData(N, N), d = im.data;
  let r = 20261228;
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) {
    r = (Math.imul(r, 1664525) + 1013904223) | 0;
    const q = Math.min(1, Math.hypot(x + 0.5 - N / 2, y + 0.5 - N / 2) / (N / 2)), a = (1 - smooth(q)) ** 1.6;
    d[i] = 255; d[i + 1] = 243; d[i + 2] = 214;
    d[i + 3] = a <= 0 ? 0 : Math.max(0, Math.min(255, a * 255 + ((r >>> 24) / 255 - 0.5) * 5 * Math.min(1, a * 6, (1 - a) * 8)));
  }
  g.putImageData(im, 0, 0);
  return cv;
}

/** a layer drawn afresh at its size at rest: after a flight the browser may keep it as it drew it for a bigger scale, a hair softer (scene.js: once as it is first shown too, so
 *  a flown picture and a new one are the same pixels) */
export function fresh(els) {
  for (const el of els) el.style.willChange = 'auto';
  let t = 0; const go = () => { clearTimeout(t); for (const el of els) el.style.willChange = ''; };
  t = setTimeout(go, 120); requestAnimationFrame(() => requestAnimationFrame(go));
}

/**
 * THE PLAYER: play(kind, { pic, gate, light, wash, away }) → { anims, cut(), open(out), hurry(), stop() }
 *   at = the light's way to the aim point (day.js#aim) · away = the pieces that go while it flies (the board, the tray, the tag, the keys) — kept away until open()
 *   cut() = the pictures back at rest under the light · open(out) = the light goes, the pieces come in → a Promise (over) · stop() = nothing of it left, at once
 */
export function playFlight(kind, { pic, gate, light, at = '', wash, away = [] }) {
  const F = FLIGHT[kind], K = framesOf(kind), run = (el, frames, o) => el.animate(frames, { fill: 'both', easing: 'linear', ...o });
  const scene = [run(pic, K.pic, { duration: F.open }), gate && K.gate ? run(gate, K.gate, { duration: F.open }) : null].filter(Boolean);
  let lit = [run(light, K.light.map(f => ({ ...f, transform: `${at} ${f.transform}` })), { duration: F.open }), run(wash, K.wash, { duration: F.open })];
  let ui = away.map(el => run(el, [{ opacity: 1 }, { opacity: 0 }], { duration: FLIGHT.ui, easing: 'ease-out' })), over = false;
  const drop = list => { for (const a of list) { try { a.cancel(); } catch { /* gone */ } } };
  const rest = () => { if (!scene.length) return; drop(scene); scene.length = 0; fresh([pic, gate].filter(Boolean)); };
  const alpha = el => { try { return Number(getComputedStyle(el).opacity) || 0; } catch { return 1; } };
  return {
    get anims() { return [...scene, ...lit, ...ui]; },
    cut: rest,
    /** a tap: the light over everything in a moment (never a jump) */
    hurry() { const from = alpha(wash); lit.push(run(wash, [{ opacity: from }, { opacity: 1 }], { duration: FLIGHT.hurry, easing: 'ease-out' })); return FLIGHT.hurry; },
    open(out = FLIGHT.out) {
      if (over) return Promise.resolve();
      const was = lit, wasUi = ui, soft = 'cubic-bezier(0.4, 0, 0.5, 1)';
      lit = [run(wash, [{ opacity: 1 }, { opacity: 0 }], { duration: out, easing: soft })];
      ui = kind === 'one' ? away.map(el => run(el, [{ opacity: 0 }, { opacity: 1 }], { duration: Math.min(FLIGHT.in, out), easing: 'ease-out' })) : [];   // (word two: the end screen stands whole inside the light)
      drop(was); drop(wasUi);
      return Promise.all(lit.map(a => a.finished.catch(() => {}))).then(() => { if (!over) this.stop(); });
    },
    stop() { over = true; rest(); drop(lit); drop(ui); lit = []; ui = []; },
  };
}
/** may this phone fly? (Reduce Motion, or no Web Animations: the plain wash) */
export const canFly = () => !reducedMotion() && typeof Element !== 'undefined' && !!Element.prototype.animate;
