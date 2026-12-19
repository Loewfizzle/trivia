// BREACH — THE ROOM WAKES UP (P3b — docs/breach.md "THE ROOM WAKES UP"; the owner's stages on 15 layers, docs/games/plan.md "BREACH — P3b"):
//   LAYER  1–2   quiet
//          3–6   THE ETCHED SIGNS LIGHT (the top pair at 3, the middle pair at 4, the bottom pair at 5, the band under the monitor at 6 —
//                all lit well before the end: they never hint at the code's length) + THE CABLES PULSE
//          7–9   SPARKS off the cable plugs + DRIFTING DUST
//         10–12  THE LIGHTS FAIL (a brown-out that stays, a hard flicker between rounds) + the screen GLITCHES
//         13–15  THE CARVED EYE above the terminal OPENS (once, with eye-opens) and looks down at the player
// Each stage keeps the earlier ones. FAIR: the BIG changes happen only BETWEEN rounds (`enter`: the LINE phase — a sign coming on, the
// cables' surge, a burst of sparks, the flicker, the glitch, the eye opening); while the code plays and while you tap (`settle`) only the
// gentle loops run — the cables' slow pulse, the dust, a steady shade — and NOTHING here ever covers or dims a key's glass or the tube's
// text (the shade has holes over them; the dust and the sparks stay off them), nothing flashes.
// The pictures are RENDERED (frames.js `room` — the same scene, camera + seed: the signs lit, the cables' glow, the eye's five frames, the
// shade); sparks, dust, the flicker + the glitch are made here. Every motion is OPACITY + TRANSFORM (css/breach-lab.css `br-rm-`): the
// compositor's — no frame loop, no layout, no image decoded in play (the page fetches, decodes + warms every picture before it answers).
// Reduced motion: no flicker, shake or particle — each stage comes as a calm fade. A weak phone: `quality('low')` drops the particles.
// P3c: THE ENGRAVINGS RUN ON PLASMA (plasma.js — the lit signs' brightness as the mask of a flowing colour field; the room tells it each
// look, and the SURGE when the eye opens) · THE RED LAMP BREATHES (top right of the terminal: a slow eased fade dark <-> full glow, ~2.5 s,
// its red on the metal round it swelling with it — over the shade, so the lights failing never make it blink; reduced motion: a steady
// soft glow). Both in code: the rendered lamp is covered by a dark glass dome (LAMP), the glow laid over it.

/** THE STAGES (the owner's, by LAYER — 1-based) */
export const STAGES = Object.freeze([
  Object.freeze({ id: 'quiet', from: 1 }), Object.freeze({ id: 'signs', from: 3 }), Object.freeze({ id: 'sparks', from: 7 }),
  Object.freeze({ id: 'fail', from: 10 }), Object.freeze({ id: 'eye', from: 13 }),
]);
export const stageOf = layer => { let s = 0; for (let i = 0; i < STAGES.length; i++) if (layer >= STAGES[i].from) s = i; return s; };
/** the signs' four groups, in the order they light (frames.js room.signs ids) */
export const SIGN_GROUPS = Object.freeze([Object.freeze(['triangle', 'ring']), Object.freeze(['sun', 'hourglass']), Object.freeze(['chevrons', 'eye']), Object.freeze(['band'])]);
/** how many of the groups are lit at a layer: one more a layer from LAYER 3, all four from LAYER 6 */
export const signsAt = layer => Math.max(0, Math.min(SIGN_GROUPS.length, layer - STAGES[1].from + 1));
/** the room at a layer — PURE (the page turns it into classes) */
export function lookAt(layer) {
  const stage = stageOf(layer);
  return { stage, signs: signsAt(layer), cables: stage >= 1, dust: stage >= 2, sparks: stage >= 2, dim: stage >= 3, glitch: stage >= 3, eye: stage >= 4 };
}
/** THE EYE's opening: its five frames come on in turn, `EYE_STEP` ms apart (each fades in over the next's start) */
export const EYE_STEP = 270;
/** the eye's sound is turned down over the 300 ms BEFORE the code plays (sfx.js#moment's duckAt): quiet by the first key */
const DUCK_LEAD = 300;
/** the dust: [x %, y % of the master, size % of its width, drift a | b | c, seconds, delay] — the wall over the machine, the band under the
 *  monitor, the floor under the keys: never over a key's glass or the tube */
const MOTES = Object.freeze([
  [27, 2.5, 2.6, 'a', 9.5, 0], [37, 6.2, 2.2, 'b', 11, -3.2], [45, 1.2, 2.9, 'a', 12.5, -7.1], [58, 4.6, 2.4, 'b', 10, -5.0], [68, 2.0, 2.7, 'a', 13, -1.4],
  [31, 45.4, 2.2, 'c', 8.5, -2.0], [62, 45.2, 2.3, 'c', 9, -4.4],
  [50, 94.4, 2.2, 'c', 9.5, -1.0],
]);
/** the dust shaken loose between rounds: [x % of the master] — beside the tube, never over it */
const FALLS = Object.freeze([24.5, 50, 75.5]);
const SPARKS = 5;
/** THE RED LAMP (master px — measured on the master: its dome's centre + radius) and its breath (css/breach-lab.css br-rm-lamp) */
export const LAMP = Object.freeze({ x: 1457, y: 422, r: 23, breathS: 2.5 });      // (a burst = a flash + five sparks; the PERF check: every animated piece costs the frame between rounds on a slow phone — eight motes + five sparks hold it, thirteen + seven did not)

export function createRoom(pic, F, { tube = null, sound = () => 0, plasma = null } = {}) {
  const R = F.room, el = (tag, cls) => { const e = document.createElement(tag); e.className = cls; return e; };
  const pct = (v, of) => `${(v / of * 100).toFixed(4)}%`;
  const place = (n, b) => { n.style.left = pct(b.x, F.w); n.style.top = pct(b.y, F.h); n.style.width = pct(b.w, F.w); n.style.height = pct(b.h, F.h); return n; };
  const picture = (cls, src) => { const i = el('img', cls); i.alt = ''; i.draggable = false; i.decoding = 'sync'; i.src = `${src}?v=${F.v}`; return i; };
  const root = el('div', 'br-rm'); root.setAttribute('aria-hidden', 'true');
  const dim = picture('br-rm-dim', R.dim);
  const signs = R.signs.map(s => { const i = place(picture('br-rm-sign', s.src), s); i.dataset.id = s.id; return i; });
  const cables = R.cables.map(c => place(picture('br-rm-cable', c.src), c));
  const eye = R.eye.map(e => place(picture('br-rm-eye', e.src), e));
  const glow = place(picture('br-rm-eye br-rm-glow', R.eyeGlow.src), R.eyeGlow);      // what the open eye ADDS (its iris, its amber on the stone): over the shade — the lights failing never dim the eye's own light
  // THE RED LAMP: a dark dome over the rendered lit one (its own glass, unlit) + the breathing glow (the dome lit + its red on the metal)
  const lampOff = place(el('i', 'br-rm-lamp-off'), { x: LAMP.x - LAMP.r * 1.22, y: LAMP.y - LAMP.r * 1.22, w: LAMP.r * 2.44, h: LAMP.r * 2.44 });
  const lamp = place(el('i', 'br-rm-lamp'), { x: LAMP.x - LAMP.r * 3.7, y: LAMP.y - LAMP.r * 3.7, w: LAMP.r * 7.4, h: LAMP.r * 7.4 });
  const flow = plasma ? [plasma.el] : [];
  const motes = MOTES.map(([x, y, w, kind, secs, delay]) => {
    const m = el('i', `br-rm-mote is-${kind}`);
    Object.assign(m.style, { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${(w * F.w / F.h).toFixed(3)}%`, animationDuration: `${secs}s`, animationDelay: `${delay}s` });
    return m;
  });
  const falls = FALLS.map((x, i) => { const f = el('i', 'br-rm-fall'); f.style.left = `${x}%`; f.style.animationDelay = `${(i * 0.17).toFixed(2)}s`; return f; });
  const spk = R.sparks.map(p => {
    const s = el('div', 'br-rm-spk'); s.style.left = pct(p.x, F.w); s.style.top = pct(p.y, F.h);
    s.append(el('i', 'br-rm-flash')); for (let i = 1; i <= SPARKS; i++) s.append(el('i', `br-rm-sp is-p${i}`));
    return s;
  });
  // (the order is the paint's: the eye's five frames are whole pictures of their box — they lie UNDER the shade and under the cables' glow
  // that crosses that box; the signs, the cables and the eye's own light are LIGHT layers over the shade)
  root.append(...eye, dim, ...signs, ...flow, ...cables, lampOff, lamp, glow, ...motes, ...falls, ...spk);
  pic.append(root);
  const tear = el('i', 'br-rm-tear'); if (tube) tube.append(tear);

  let layer = 0, eyeOpen = false, between = false;
  const tog = (c, on) => root.classList.toggle(c, !!on);
  /** the stage's standing look (no burst): which signs are lit, the cables, the dust, the shade, the eye */
  function apply(n, look = lookAt(n)) {
    layer = n;
    const lit = new Set(SIGN_GROUPS.slice(0, look.signs).flat());
    for (const s of signs) s.classList.toggle('is-on', lit.has(s.dataset.id));
    tog('is-cables', look.cables); tog('is-dust', look.dust); tog('is-dim', look.dim);
    root.dataset.stage = String(look.stage);
    if (plasma) plasma.look({ on: look.signs, stage: look.stage, full: !!look.full });
  }
  function open(now = true, msToPlay = Infinity) {
    if (eyeOpen) return false;
    eyeOpen = true;
    eye.forEach((e, i) => { e.style.transitionDelay = now ? '0s' : `${(i * EYE_STEP / 1000).toFixed(2)}s`; });
    glow.style.transitionDelay = now ? '0s' : `${((eye.length - 1) * EYE_STEP / 1000).toFixed(2)}s`;      // (with the last frame)
    tog('is-eye', true);
    if (!now && plasma) plasma.surge(msToPlay);         // (THE SURGE: the eye OPENING — between rounds, over before the code plays; a reload's open eye never surges)
    return true;
  }
  function shut() { eyeOpen = false; for (const e of [...eye, glow]) e.style.transitionDelay = '0s'; tog('is-eye', false); }
  function still() { between = false; tog('is-between', false); for (const s of spk) s.classList.remove('is-go', 'is-late'); if (tube) tube.classList.remove('is-glitch'); }
  /** BETWEEN ROUNDS — LAYER n's line begins: the stage's look + its one burst (ends inside the line: ~1.4 s). `msToPlay` = how long until the
   *  code plays (the eye's sound is turned down there). Returns what it began (the checks read it) */
  function enter(n, msToPlay = 1800) {
    const look = lookAt(n), did = { stage: look.stage, sparks: -1, eye: false };
    still(); apply(n, look);
    between = true; tog('is-between', true);
    if (look.sparks) {                                   // one burst a round (two from LAYER 10), off a different plug each time
      const a = n % spk.length; spk[a].classList.add('is-go'); did.sparks = a; sound('sparks', 120);
      if (look.dim) { const b2 = (n + 1) % spk.length; spk[b2].classList.add('is-go', 'is-late'); }
    }
    if (look.glitch && tube) tube.classList.add('is-glitch');
    if (look.eye && open(false, msToPlay)) { did.eye = true; sound('eye-opens', 0, 1, msToPlay - DUCK_LEAD); }
    return did;
  }
  /** the round BEFORE LAYER 13 is cleared: the eye starts to open in the breath (its sound is 3.4 s long — it gets the whole pause) */
  function clear(next, msToPlay = 2500) { if (lookAt(next).eye && open(false, msToPlay)) { sound('eye-opens', 0, 1, msToPlay - DUCK_LEAD); return true; } return false; }
  /** the code plays / it is your turn: only the gentle loops run */
  function settle() { still(); }
  /** a stage as it stands, nothing announced (a reload mid-run) */
  function set(n) { still(); tog('is-full', false); apply(n); if (lookAt(n).eye) open(true); else shut(); if (plasma) plasma.settleNow(); }
  /** quiet: a new code, a loss (the power goes down), THE LOCKED SCREEN */
  function rest() { still(); apply(0, { stage: 0, signs: 0, cables: false, dust: false, dim: false, eye: false }); shut(); tog('is-full', false); }
  /** ACCESS GRANTED: every sign + every cable at full, the lights back, the eye stays as it is (open, on the owner's 15 layers) */
  function full() { still(); apply(layer, { stage: STAGES.length - 1, signs: SIGN_GROUPS.length, cables: true, dust: true, dim: false, eye: eyeOpen, full: true }); tog('is-full', true); }
  return { el: root, images: [dim, ...signs, ...cables, ...eye, glow], signImages: signs, lamp, enter, clear, settle, set, rest, full,
    state: () => ({ layer, stage: Number(root.dataset.stage || 0), signs: signs.filter(s => s.classList.contains('is-on')).map(s => s.dataset.id), cables: root.classList.contains('is-cables'),
      dust: root.classList.contains('is-dust'), dim: root.classList.contains('is-dim'), eye: eyeOpen, between, full: root.classList.contains('is-full') }) };
}
