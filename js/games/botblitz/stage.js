// BOT BLITZ — THE STAGE (docs/botblitz.md "THE STAGE"): the loop between the rules (engine.js: whole ticks, integers) and the picture (view.js: this frame,
// this phone). The thumb asks, ~80 ms of damping smooths it, the smoothed + rounded place is what the RULES get and what the run's log keeps — so what you
// see is what decides. Everything the lab page switches comes in as an option; the cartridge will run this same file.
import { h, reducedMotion } from '../../ui/dom.js';
import { createTiers, quantile } from '../kit/tiers.js';
import { TICK_HZ, FP, LANE_HALF, START, GUN, ROCKETS, ARC, COUNT_MAX, MINIGUN } from './tuning.js';
import { TOUR_SEED, STRESS_SEED, COMBAT_SEED } from './course.js';
import { createRun, steer, step, isOver, reachAt, resultOf } from './engine.js';
import { autopilot } from './bot.js';
import { CUES, cue, music, quietly } from './cues.js';
import { createEars } from './ears.js';
import { createView } from './view.js';
import { ease } from './look.js';
import { createDrag } from './controls.js';
import { endCard, header } from './endscreen.js';

const DT = 1 / TICK_HZ, SMOOTH_S = 0.08, PUSH_MAX = 1.6, END_AFTER_S = 1.15;
const BEST_KEY = 'bb:best';

/** createStage(app, { zone, seed, count, gun, special, slow, stress (a number of bots | 'combat'), auto, tier, dpr, fps, bloom, jump, onEnd }) */
export function createStage(app, o = {}) {
  const combat = o.stress === 'combat', stress = combat ? COUNT_MAX : o.stress || 0, seed = o.seed || (combat ? COMBAT_SEED : stress ? STRESS_SEED : TOUR_SEED), start = o.count || stress || START, counts = !o.auto && !stress && !o.count && !o.slow && !o.seed && !o.gun && !o.special;
  // (THE COMBAT PROOF: the widest army, the minigun, rockets AND the arc)
  const born = combat ? { seed, count: start, gun: MINIGUN, special: o.special || ROCKETS, also: ARC } : { seed, count: start, gun: o.gun || 0, special: o.special || 0 };
  const canvas = h('canvas.bb-canvas', { 'aria-label': 'Bot Blitz' }), num = h('div.bb-count', { 'aria-hidden': 'true' }, '0');
  const title = h('div.bb-open', h('div.bb-title', header('')), h('div.bb-hint', h('i.bb-hint-a', { 'aria-hidden': 'true' }), 'DRAG TO ROLL', h('i.bb-hint-b', { 'aria-hidden': 'true' }))), shout = h('div.bb-shout', { 'aria-hidden': 'true' }, 'MEGA BOT!');
  const say = h('p.bb-sr', { role: 'status', 'aria-live': 'polite' }), el = h('div.bb-stage', { dataset: { zone: String(o.zone || 1) } }, canvas, num, title, shout, say);
  app.append(el);
  let view, lost = 0;
  try { view = createView({ canvas, src: num, reduced: reducedMotion(), onTick: (n, up) => cue(CUES.TICK, { shown: n, up }), onLost: () => { lost++; } }); } catch (e) { el.append(h('p.bb-wait', 'This phone can’t draw the game (no WebGL).')); throw e; }
  let run = null, zone = 0, state = 'open', card = null, want = 0, px = 0, py = 0, push = 0, slowdown = 1, extra = 0, endT = 0, acc = 0, last = 0, raf = 0, hold = false, dead = false, shoutAt = 0, prevWork = 0, frames = 0;
  const ears = createEars(cue), was = { count: 0, shots: 0 };
  const X = new Float64Array(2), ev = [], F = { y: 0, x: 0, ask: 0, dt: 0, run: 0, a: 0, skip: false };

  const tiers = createTiers({ apply: t => view.tier(t), stutter: true });
  if (o.dpr) view.dprCap(o.dpr);
  if (o.tier != null) view.tier(o.tier);
  if (o.bloom === false) view.noBloom = true;

  function fit() { const w = el.clientWidth, H = el.clientHeight; if (w && H) { view.foot(parseFloat(getComputedStyle(num).paddingBottom) || 0); view.resize(w, H, window.devicePixelRatio || 1); } }
  const ro = new ResizeObserver(fit); ro.observe(el); fit();
  if (document.fonts && document.fonts.load) document.fonts.load('700 60px "Chakra Petch"', '0123456789,').then(() => { if (!dead) fit(); }, () => {});

  function setZone(z) { if (z === zone) return Promise.resolve(); zone = z; el.dataset.zone = String(z); music(z); return view.zone(z); }
  function reset(pose = true) {
    if (card) { card.dispose(); card = null; }
    run = createRun(born); ears.reset(); X[0] = X[1] = 0; want = push = 0; px = py = 0; acc = 0; slowdown = 1; extra = 0; endT = 0; state = 'open'; shoutAt = 0; shout.classList.remove('is-on');
    view.reset(run, 0, pose); title.classList.toggle('is-off', !pose);
  }
  function begin() { if (state !== 'open' || !run) return; state = 'run'; view.go(); title.classList.add('is-off'); cue(CUES.START); }
  const lane = LANE_HALF * 2 / FP;
  /** the thumb went `d` units: the ask moves with it, inside the rails; what the rails keep back presses the army against them */
  function move(d) {
    if (state !== 'run') return;
    const r = reachAt(run) / FP; let v = want + d;
    if (push && Math.sign(d) !== Math.sign(push)) push = 0;
    if (v > r) { push = Math.min(PUSH_MAX, push + v - r); v = r; } else if (v < -r) { push = Math.max(-PUSH_MAX, push + v + r); v = -r; }
    want = v;
  }
  const drag = createDrag(app, { width: () => el.clientWidth, lane, onDown: begin, onMove: move, onUp() {}, busy: () => !!card || hold });

  // (THE STRESS RUN swings from rail to rail: the army never stands still while it is measured) · (?auto=1: the better gate, as a thumb would)
  function auto() { if (stress) want += ((run.gate & 1 ? 2.2 : -2.2) - want) * 0.06; else if (o.auto === 'still') want = 0; else want = autopilot(run, { worst: o.auto === 'worst', from: want * FP, rate: 90 }) / FP; }
  /** ONE TICK of the rules: the thumb's ask, smoothed → the log → the step → what happened */
  function tick() {
    px = run.cx / FP; py = run.y / FP;
    if (o.auto || stress) auto(); else if (drag.key()) move(drag.key() * 0.16);
    if (!drag.held() && !drag.key()) push *= 0.86;
    ease(X, 0, want, SMOOTH_S, DT); steer(run, X[0] * FP);
    if (combat && run.count < 5000) run.count = COUNT_MAX;   // (the proof never dies out: the widest army is topped up)
    ev.length = 0; const row = run.rows.find(r => r.l) || null; was.count = run.count; was.shots = run.shots; step(run, ev); ears.hear(run, ev, was);
    for (const e of ev) {
      if (e.k === 'out') { state = 'over'; view.out(); continue; }
      if (e.k === 'gate') {
        e.row = row; say.textContent = e.op === GUN ? (e.n === MINIGUN ? 'Minigun' : 'Rifle') : `${run.count}`;
      }
      if (e.k === 'mega') { say.textContent = 'Mega bot'; shoutAt = run.t; shout.classList.add('is-on'); }
      view.event(e, run);
    }
    if (shoutAt && (run.t < shoutAt || run.t - shoutAt > 72)) { shoutAt = 0; shout.classList.remove('is-on'); }
    // (the army's reach moves with its count: the thumb's ask stays inside it)
    if (run.count > 0) { const r = reachAt(run) / FP; if (want > r) want = r; else if (want < -r) want = -r; }
    if (isOver(run) && state === 'run') state = 'over';
  }
  function end() {
    const R = resultOf(run); let was = 0;
    try { was = Number(localStorage.getItem(BEST_KEY)) || 0; } catch { /* private mode */ }
    const isNew = counts && R.peak > was; if (isNew) { try { localStorage.setItem(BEST_KEY, String(R.peak)); } catch { /* fine */ } }
    card = endCard({ peak: R.peak, gates: R.gates, by: R.by, best: Math.max(was, counts ? R.peak : was), isNew, was, counts, onAgain: () => { reset(false); begin(); } });
    el.append(card.el); if (isNew && was > 0) cue(CUES.RECORD, { peak: R.peak, was }); if (o.onEnd) o.onEnd(R, run);
  }
  /** `dt` seconds of the page (already slowed) → whole ticks + the picture between them */
  function advance(dt, skip = false) {
    quietly(skip);
    if (state === 'run') { acc += dt; let n = 0; while (acc >= DT && n < 8 && state === 'run') { acc -= DT; tick(); n++; } if (n === 8) acc = 0; }
    if (state === 'over') { slowdown = Math.max(0, slowdown - dt / 0.8); extra += 7.2 * slowdown * dt; endT += dt; if (endT > END_AFTER_S && !card && !skip) end(); }
    const a = state === 'run' ? acc / DT : 1;
    F.y = state === 'open' ? 0 : py + (run.y / FP - py) * a + extra; F.x = px + (run.cx / FP - px) * a; F.ask = F.x + push; F.dt = dt; F.a = a; F.run = state === 'run' ? 1 : 0; F.skip = skip;
    view.frame(F);
    if (lost) { cue(CUES.LOST, { left: run.count }); lost = 0; }
    quietly(false);
  }

  // ---- the frame: one loop, one meter
  const M = { on: false, a: new Float32Array(20000), n: 0 };
  let meter = null;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (hold) { last = 0; return; }
    const real = last ? now - last : 16.7; last = now;
    if (M.on && M.n < M.a.length) M.a[M.n++] = real;
    if (meter) meter(real);
    const t0 = performance.now();
    advance(Math.min(0.1, real / 1000) * (o.slow ? 0.35 : 1));
    if (o.tier == null && !o.dpr && real < 1000) { tiers.sample(now, prevWork); if (++frames % 10 === 0) tiers.tick(now); }
    prevWork = performance.now() - t0;
  }
  if (o.fps) meter = fpsBox();
  function fpsBox() {
    const box = h('div.bb-fps', { role: 'status' }, '… FPS'), R = new Float32Array(600); let n = 0, i = 0, at = 0; el.append(box);
    return ms => {
      R[i] = ms; i = (i + 1) % 600; if (n < 600) n++;
      const now = performance.now(); if (now - at < 500 || n < 30) return; at = now;
      const a = [...R.subarray(0, n)], sum = a.reduce((x, y) => x + y, 0), over = a.filter(x => x > 20).length, I = view.info();
      box.textContent = `${Math.round(1000 * n / sum)} FPS\np50 ${quantile(a, 0.5).toFixed(1)}  p95 ${quantile(a, 0.95).toFixed(1)}\n>20 ms ${(100 * over / n).toFixed(1)} %\ntier ${I.tier}  bots ${I.bodies}\ndraws ${I.calls}  tris ${Math.round(I.tris / 1000)}k`;
    };
  }
  const onVis = () => { if (!document.hidden) last = 0; };
  document.addEventListener('visibilitychange', onVis);

  // ---- ready: the zone's painting, the signs, the models (or four seconds without them) → the first frame
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const ready = (async () => {
    await setZone(o.zone || 1);
    await Promise.race([Promise.all([view.heroReady, view.foesReady, o.sound]), wait(4000)]);
    for (let i = 0; i < 60 && !view.ready(); i++) await wait(50);
    if (dead) return;
    view.warm(); reset(!stress && !o.jump); el.classList.add('is-ready');
    if (stress || o.auto || o.jump) begin();
    if (combat) for (let i = 0; i < 300; i++) advance(DT + 1e-9, true);   // (full from its first frame)
    raf = requestAnimationFrame(loop);
  })();

  return {
    el, view, ready, setZone, begin, reset, run: () => run, state: () => state, info: () => ({ ...view.info(), state, count: run && run.count, gate: run && run.gate, gun: run && run.gun, special: run && run.sp, t: run && run.t, x: run && run.cx / FP }),
    /** the lab's: stop / go on · `n` ticks at once (nothing drawn but the last) · the thumb asks for `x` units, pressed `p` past the rail */
    hold(v = true) { hold = v; if (v) cue(CUES.STILL); else last = 0; }, ask(x) { want = x; }, press(p) { push = p; },
    skip(n) { for (let i = 0; i < n; i++) advance(DT + 1e-9, i < n - 1); }, draw(ms = 0) { advance(ms / 1000); },
    meter: { start() { M.n = 0; M.on = true; }, stop() { M.on = false; const a = [...M.a.subarray(0, M.n)], s = a.reduce((x, y) => x + y, 0); return { frames: M.n, fps: 1000 * M.n / s, p50: quantile(a, 0.5), p95: quantile(a, 0.95), over20: 100 * a.filter(x => x > 20).length / Math.max(1, a.length), max: Math.max(0, ...a), tier: view.info().tier }; } },
    dispose() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); drag.dispose(); document.removeEventListener('visibilitychange', onVis); music(null); if (card) card.dispose(); view.dispose(); el.remove(); },
  };
}
