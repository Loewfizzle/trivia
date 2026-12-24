// BORDERLINE — THE STAGE (docs/borderline.md "ONE STOP"): the loop between the steps (stop.js: pure, on the clock) and the picture (globe.js). Every number of the show is a CHANNEL:
// it goes from where it is to where it should be in its own time — so a skipped reveal, a phone that comes back or a lost picture always lands in the right place.
import { h, reducedMotion } from '../../ui/dom.js';
import { createTiers, quantile } from '../kit/tiers.js';
import { createGlobe } from './globe.js';
import { createHud } from './hud.js';
import { loadWorld, loadStop } from './maps.js';
import { deal } from './questions.js';
import { createRun, step, start, answer, skip, partOf, askOf, longOf, kindOf, leftOf, LONG } from './stop.js';
import { spacePose, stopPose, trip, mix, dirOf, eyeOf, lonLat, clamp, smooth, between } from './camera.js';
import { HOLOGRAM } from './look.js';

const D2R = Math.PI / 180, WHITE = [1, 1, 1], ICE = [0.93, 1, 0.8];
/** createStage(app, { country, stops, wave ('big' | 'small'), slow, autoplay ('right' | 'wrong' | 'mix'), fps, tier, seed, onHome }) */
export function createStage(app, o = {}) {
  let fixed = null, mute = false;   // (the checks' own clock: `play`)
  const calm = reducedMotion(), nStops = o.stops || 5, t0 = Date.now(), now = () => (fixed != null ? fixed : o.slow ? t0 + (Date.now() - t0) * 0.35 : Date.now());
  const canvas = h('canvas.bl-canvas', { 'aria-label': 'The globe' });
  let run = null, G = null, world = null, dead = false, raf = 0, hold = false, last = 0, frames = 0, work = 0, seed = o.seed || String(Date.now()), pose = null, space = null, view = { w: 1, h: 1, top: 80, bottom: 500 }, way = 1;
  let T = null, dest = null, near = 0, autoAt = 0, cut = 0, lastLit = 0, bornAt = 0;
  const maps = new Map(), GL = new Map(), glowOf = new Float32Array(256);
  const hud = createHud({ stops: nStops, onAnswer: i => { if (answer(run, i, now())) began('held'); }, onBack: home, onStart: () => go(1), onAgain: () => { deck(); go(1); } });
  const el = h('div.bl-stage', canvas, hud.el); app.append(el);
  const warm = hud.warm(); el.append(warm); setTimeout(() => warm.remove(), 1500);      // (while the maps are on their way)

  // ---- the channels: value, from, to, when, how long
  const ch = {}, chan = (k, v) => { ch[k] = { v, a: v, b: v, at: 0, ms: 0, e: smooth }; };
  for (const [k, v] of Object.entries({ lift: 0, fill: 1, burst: 0, race: 0, wave: 0, crest: 0, mood: 0, lime: 0, limeK: 0, kick: 0 })) chan(k, v);
  /** a channel goes to `b` in `ms` (after `wait`); `from`: it starts over from there */
  const to = (k, b, ms = 0, { wait = 0, from = null, ease = smooth } = {}) => { const c = ch[k]; if (from != null) c.v = from; c.a = c.v; c.b = b; c.at = now() + wait; c.ms = calm ? Math.min(ms, 260) : ms; c.e = ease; if (!ms && !wait) c.v = b; };
  const settle = t => { for (const k in ch) { const c = ch[k]; if (c.v === c.b) continue; const u = c.ms ? (t - c.at) / c.ms : t >= c.at ? 1 : 0; c.v = u >= 1 ? c.b : u <= 0 ? c.a : c.a + (c.b - c.a) * c.e(u); } };
  const grow = (a, b) => u => (a * (b / a) ** clamp(u) - a) / (b - a);   // (a wave rolls by RATIO: it crosses the country, then the continent, then the planet)
  /** the far edge as this camera sees it (radians from the stop's middle): a wave that has passed it has crossed all there is to see */
  const farEdge = () => { const C = eyeOf(pose).C, r = Math.hypot(...C), m = M().head; return Math.acos(1 / r) + between(C.map(v => v / r), m.c) + 0.12; };

  const ready = i => { const s = run.stops[i]; return !!(s && GL.has(s.key)); };
  async function fetchStop(key) { if (maps.has(key)) return maps.get(key); const p = loadStop(key).then(m => { if (dead) return null; GL.set(key, G.build(m)); return m; }); maps.set(key, p); p.catch(() => maps.delete(key)); return p; }
  /** asked for until it is here (a dead spot on the line never ends a run) */
  const sure = async (get, on = () => true) => { for (;;) { try { return await get(); } catch (e) { if (dead || !on()) return null; await new Promise(r => setTimeout(r, 1500)); } } };
  /** the stops of this run, the next ones asked for ahead (one after another: the first is what the player waits for) */
  function deck() {
    seed = o.seed || `${Date.now()}`; run = createRun(deal(seed, nStops, o.country), now()); hud.marks(run); hud.quiet(); hud.coming(null); hud.mode('open'); ['name', 'pick', 'city', 'wrong'].forEach(k => hud.tag(k, null));
    (async () => { const mine = run; for (const s of mine.stops) { await sure(() => fetchStop(s.key), () => run === mine); if (dead || run !== mine) return; } })();
    const keep = new Set(run.stops.map(s => s.key)); for (const [k, g] of GL) if (!keep.has(k) && G.stop() !== g) { G.free(g); GL.delete(k); maps.delete(k); }
  }
  /** a stop's own pose at this size: worked out once, ahead of its spin (during the question before it) */
  const poses = new Map(), poseFor = m => { let p = poses.get(m.key); if (!p) poses.set(m.key, p = stopPose(m.head, view)); return p; };
  let want = 0;
  function go(dir) { way = dir; want = 1; if (start(run, now(), ready)) { want = 0; began('spin'); } }
  function home() {
    want = 0; if (run.phase === 'open') { if (o.onHome) o.onHome(); return; }
    to('lift', 0, 300); to('mood', 0, 500); to('limeK', 0, 300); to('crest', 0, 200); deck(); T = { spin: mover(pose, space, 1100), t: now(), ms: 1100 };
  }
  const mover = (a, b) => { const A = { ...a }, B = { ...b, lon: a.lon, lat: a.lat * 0.4 }, q = {}; return t => { const e = smooth(t); mix(A, B, e, q); q.lon = A.lon; q.lat = A.lat + (B.lat - A.lat) * e; return q; }; };
  const S = () => run.stops[run.i], M = () => GL.get(S().key), placeOf = name => { const c = world.city(name); return dirOf(c.lon * D2R, c.lat * D2R); };

  // ---- WHAT BEGINS WITH EACH STEP
  function began(p) {
    const s = run.phase === 'open' || run.phase === 'end' ? null : S();
    if (p === 'spin') {
      hud.mode('run'); hud.quiet(); hud.marks(run); hud.coming(run); ['name', 'pick', 'city', 'wrong'].forEach(k => hud.tag(k, null)); const kind = kindOf(run.i, run.stops.length), m = M(), was = G.stop();
      to('lift', 0, 260); to('mood', 0, 620); to('crest', 0, 200); to('limeK', 0, 420); to('kick', 0, 100); clearPick();
      dest = poseFor(m); const high = Math.max(dest.dist, was ? poseFor(was).dist : 0) * 4.2; T = trip({ ...pose }, dest, { kind: kind === 'last' && run.stops.length === 1 ? 'first' : kind, space, way, high });
      if (calm) fade(() => { swap(m); pose = { ...dest }; });
    } else if (p === 'drop') {
      swap(M()); for (let i = 0; i < 256; i++) glowOf[i] = Math.min(glowOf[i], 0.6); glowOf[M().head.id] = 1; const ms = longOf(run);
      to('fill', 1); to('burst', 0); to('race', 0); to('wave', 0); waveOn = 0; to('lift', 1, calm ? 200 : ms * 0.62, { wait: calm ? 0 : ms * 0.42, from: 0, ease: u => { u = clamp(u); return 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; } }); to('kick', 0, 420, { wait: ms * 0.93, from: 0 });
      ch.kick.a = 1; const c = ch.kick; c.v = 0; c.late = true;
    } else if (p === 'ask') { if (run.q) hud.tag('name', null); hud.coming(null); hud.ask(run); hud.marks(run); }
    else if (p === 'q') { autoAt = now() + 900 + (run.i * 131 + run.q * 277) % 500; const n = run.stops[run.i + 1]; if (n && GL.has(n.key)) poseFor(GL.get(n.key)); }
    else if (p === 'held') { hud.locked(run); hud.clock(run, now()); }
    else if (p === 'tell') {
      hud.told(run); hud.marks(run); const right = run.ok;
      if (!run.q) {
        hud.tag('name', s.name); if (right) { to('kick', 0, 700, { from: 1 }); } else { to('fill', 0, 700, { wait: 120 }); wrongCountry(); }
      } else {
        G.capital(placeOf(s.capital)); to('race', 1, 640, { from: 0, ease: u => clamp(u) }); hud.tag('city', s.capital, 'capital'); hud.tags.city.el.style.setProperty('--wait', calm ? '0ms' : '520ms');
        if (right) { to('burst', 1, 480, { wait: 560, from: 0 }); const r = M().head.r, e = farEdge(); to('limeK', 1, 0); to('lime', e, 1250, { wait: 760, from: r * 0.5, ease: grow(r * 0.5, e) }); limeOn = now() + 760; to('kick', 0, 600, { wait: 940, from: 0 }); } else { to('lift', 0.3, 520, { wait: 120 }); if (!run.late) hud.tag('wrong', askOf(run).choices[run.pick], 'your pick'); }      // (missed: the shell sinks to the ground, the city stays lit)
      }
    } else if (p === 'turn') {
      clearPick(); hud.tag('pick', null); hud.tag('name', null); hud.quiet(); const r = M().head.r, e = farEdge(); waveOn = now() + 460; to('fill', 0, 820, { ease: u => clamp(u) });
      small(); to('mood', 1, 0); to('crest', 1, 300, { wait: 460, from: 0 }); to('wave', e, LONG.turn - 500, { wait: 460, from: r * 0.45, ease: grow(r * 0.45, e) });
    } else if (p === 'home') { hud.quiet(); ['name', 'pick', 'city', 'wrong'].forEach(k => hud.tag(k, null)); to('lift', 0, 420); to('mood', 0, 900); to('limeK', 0, 700); to('crest', 0, 200); T = { spin: mover(pose, space) }; if (calm) fade(() => { pose = { ...space, lon: pose.lon, lat: pose.lat * 0.4 }; }); hud.marks(run); }
    else if (p === 'end') { G.use(null); T = null; hud.mode('end'); bornAt = now(); }
    if (p === 'ask' && run.q) { to('fill', 0); ch.mood.v = ch.mood.b = 1; waveOn = 0; if (ch.wave.v !== ch.wave.b) to('wave', farEdge(), 300); to('crest', 0, 260); }   // (a skipped change: it is simply done)
    if (p === 'turn' || p === 'spin') ch.kick.late = false;
  }
  let waveOn = 0, limeOn = 0;
  const swap = m => { if (G.stop() === m) return; G.use(m); for (let i = 0; i < 256; i++) G.palette[i * 4 + 1] = 0; };
  /** the small wave: only the block's own neighbours change colour with it */
  function small() { const m = M().head; for (const i of [m.id, ...m.near]) G.palette[i * 4 + 1] = 255; G.paint(); }
  function clearPick() { let any = false; for (let i = 0; i < 256; i++) { if (G.palette[i * 4 + 2]) { G.palette[i * 4 + 2] = 0; any = true; } } if (any) G.paint(); }
  function wrongCountry() {
    if (run.late) return; const name = askOf(run).choices[run.pick], c = world.country(name); if (!c) return; G.palette[c.id * 4 + 2] = 255; G.paint();
    pickAt = dirOf(c.lon * D2R, c.lat * D2R); hud.tag('pick', name, 'your pick');
  }
  let pickAt = null;
  /** reduced motion: a short fade, the camera cut behind it */
  function fade(then) { canvas.style.transition = 'opacity 150ms linear'; canvas.style.opacity = '0'; cut = now() + 170; cutDo = then; }
  let cutDo = null;

  // ---- the finger: on the opener it turns the globe; a flick starts the run · a tap on the picture skips a reveal
  const F = { on: false, id: 0, x: 0, y: 0, t: 0, vx: 0, vy: 0, far: 0, lon: 0, lat: 0 };
  const down = e => { if (e.target.closest('button, a, .bl-lab')) return; F.on = true; F.id = e.pointerId; F.x = F.x0 = e.clientX; F.y = F.y0 = e.clientY; F.t = e.timeStamp; F.vx = F.vy = F.far = 0; };
  const move = e => {
    if (!F.on || e.pointerId !== F.id) return; const dx = e.clientX - F.x, dy = e.clientY - F.y, dt = Math.max(1, e.timeStamp - F.t); F.x = e.clientX; F.y = e.clientY; F.t = e.timeStamp; F.far = Math.max(F.far, Math.hypot(e.clientX - F.x0, e.clientY - F.y0)); F.vx += (dx / dt - F.vx) * 0.5; F.vy += (dy / dt - F.vy) * 0.5;
    if (run.phase === 'open' || run.phase === 'end') { const k = 1 / (Math.min(view.w * 0.44, view.h * 0.245)); pose.lon -= dx * k; pose.lat = clamp(pose.lat + dy * k, -1.1, 1.1); }
  };
  const up = e => {
    if (!F.on || e.pointerId !== F.id) return; F.on = false; const quick = e.timeStamp - F.t < 90;
    if (run.phase === 'open' && quick && F.far > 24 && Math.abs(F.vx) > 0.55 && Math.abs(F.vx) > Math.abs(F.vy) * 0.8) { go(F.vx > 0 ? -1 : 1); return; }
    if (F.far < 12 && e.type === 'pointerup' && skip(run, now(), ready)) began(run.phase);
  };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  const key = e => { if (e.target.closest && e.target.closest('button, a, input')) { if (!/^[1-4]$/.test(e.key)) return; } if (/^[1-4]$/.test(e.key)) { if (answer(run, Number(e.key) - 1, now())) began('held'); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (run.phase === 'open') go(1); else if (skip(run, now(), ready)) began(run.phase); } };
  addEventListener('keydown', key);

  // ---- the size: read once, by the observer (never in a frame)
  function fit() {
    const w = el.clientWidth, H = el.clientHeight; if (!w || !H) return; poses.clear(); view = { w, h: H, top: hud.head.offsetTop + hud.head.offsetHeight, bottom: hud.panel.offsetTop }; G.resize(w, H, devicePixelRatio || 1);
    space = spacePose(w, H, pose ? pose.lon : 0.35, pose ? pose.lat : 0.24); if (!pose) pose = { ...space };
    if (run && (run.phase === 'open' || run.phase === 'end')) pose = { ...space }; else if (run && G.stop() && run.phase !== 'spin' && run.phase !== 'home') { dest = poseFor(G.stop()); if (run.phase === 'drop') T = trip({ ...pose }, dest, { kind: 'hop', space, high: 0 }); else pose = { ...dest }; }
  }

  // ---- ONE FRAME
  const show = { time: 0, wave: 0, waveW: 0.1, crest: 0, mood: 0, lime: 0, limeK: 0, small: 0, near: 0, spin: 0, spinSign: 1, axis: [0, 1, 0], lift: 0, fill: 1, burst: 0, race: 0, kick: 0, glowing: 1, rim: WHITE, slide: 0 };
  function turnLights(t, dt) {
    let any = false; const spinning = run.phase === 'spin' && !calm;
    if (spinning) { const id = world.who(pose.lon, pose.lat), slow = show.spin < 0.0062, m = M().head; const near_ = between(dirOf(pose.lon, pose.lat), m.c) < Math.min(m.r * 0.55, 0.06) || partOf(run, t) > 0.985; const who = near_ ? m.id : id; if (who && slow) { glowOf[who] = 1; lastLit = who; } }
    const keep = spinning ? lastLit : run.phase === 'drop' ? M().head.id : 0, u = run.phase === 'drop' ? partOf(run, t) : 0;
    for (let i = 1; i < 256; i++) {
      const v = glowOf[i]; let g = v; if (i !== keep) g = v < 0.012 ? 0 : v * Math.exp(-dt / (spinning ? 0.42 : 0.16)); else if (u > 0) g = 1 - smooth((u - 0.4) / 0.3) * 0.999; if (g !== v || G.palette[i * 4] !== Math.round(g * 255)) { glowOf[i] = g < 0.003 ? 0 : g; const b = Math.round(glowOf[i] * 255); if (b !== G.palette[i * 4]) { G.palette[i * 4] = b; any = true; } }
    }
    if (any) G.paint();
  }
  const was = { lon: 0, lat: 0 };
  function frame(t, dt) {
    if (want && start(run, t, ready)) { want = 0; began('spin'); }
    if (cutDo && t >= cut) { const f = cutDo; cutDo = null; f(); requestAnimationFrame(() => { canvas.style.opacity = '1'; }); }
    if (o.autoplay && run.phase === 'q' && t >= autoAt && t - run.at < 7000) { const a = askOf(run), right = o.autoplay === 'right' || (o.autoplay === 'mix' && (run.i + run.q) % 2 === 0); if (answer(run, right ? a.right : (a.right + 1 + run.i % 3) % 4, t)) began('held'); }
    for (const p of step(run, t, ready)) began(p);
    const P = run.phase, u = partOf(run, t); was.lon = pose.lon; was.lat = pose.lat;
    if (P === 'open' || P === 'end') { if (T) { const q = clamp((t - T.t) / T.ms); pose = { ...T.spin(q) }; if (q >= 1) { T = null; G.use(null); } } else { if (!F.on && !hold) pose.lon += (calm ? 0.03 : 0.11) * dt; if (!F.on) pose.lat += (0.24 - pose.lat) * Math.min(1, dt * 0.5); } }
    else if (!calm && T && P === 'spin') { pose = { ...T.spin(u) }; if (G.stop() && G.stop() !== M() && near < 0.01 && ch.lift.v < 0.01) swap(M()); } else if (!calm && T && P === 'drop') pose = { ...T.drop(u) }; else if (!calm && T && P === 'home') pose = { ...T.spin(u) };
    settle(t); if (ch.kick.late && t < ch.kick.at) ch.kick.v = 0;
    const dlon = Math.abs(Math.atan2(Math.sin(pose.lon - was.lon), Math.cos(pose.lon - was.lon))), moving = P === 'spin' && T && !calm;
    show.spin = moving ? Math.max(dlon * Math.cos(pose.lat), Math.abs(pose.lat - was.lat)) / 6.2832 * Math.min(2, 0.0167 / Math.max(dt, 0.004)) : 0; show.spinSign = way > 0 || kindOf(run.i, nStops) === 'hop' ? 1 : -1; if (T && T.axis) show.axis = T.axis;
    turnLights(t, dt);
    const s = G.stop(), r = s ? s.head.r : 0.1; if (s) { const fd = poseFor(s).dist; near = clamp(1 - (Math.log(pose.dist) - Math.log(fd)) / Math.log(Math.max(1.6, Math.min(4, space.dist * 0.8 / fd)))); near = smooth(near * 1.5); } else near = 0;
    show.time = (t - t0) / 1000; show.near = near; show.small = o.wave === 'small' ? 1 : 0;
    for (const k of ['wave', 'crest', 'mood', 'lime', 'lift', 'fill', 'burst', 'race', 'kick']) show[k] = ch[k].v; show.waveW = 0.004 + r * 0.05 + show.wave * 0.13; show.limeK = t < limeOn ? 0 : ch.limeK.v; if (t < waveOn && P === 'turn') show.wave = -1;
    show.glowing = Math.max(ch.fill.v, ch.burst.v) * clamp(ch.lift.v); show.rim = ch.fill.v > 0.02 || ch.burst.v > 0 ? WHITE : ICE; show.slide = P === 'open' ? 0 : 0.1 * smooth(near);
    if (mute) return; G.frame(pose, show); if (P === 'q' || P === 'ask') hud.clock(run, t);
    labels();
  }
  function labels() {
    const tg = hud.tags, s = G.stop(); if (!s) return; const inView = p => p && p[0] > 6 && p[0] < view.w - 6 && p[1] > view.top + 24 && p[1] < view.bottom - 8 ? p : null;
    const nm = tg.name.on ? G.at(s.head.label, 1) : null; if (nm) hud.place('name', nm, view.w);
    if (tg.pick.on) { const p = inView(G.at(pickAt)); if (p && nm) { const dx = Math.abs(p[0] - nm[0]), dy = p[1] - nm[1], gap = (tg.pick.hh + tg.name.hh) / 2 + 2; if (dx < (tg.pick.w + tg.name.w) / 2 + 4 && Math.abs(dy) < gap) p[1] = nm[1] + (dy < 0 ? -gap : gap); } hud.place('pick', p, view.w); }      // (next door to a small country: the two names step apart)
    if (tg.city.on) { const a = G.at(placeOf(S().capital), 1), w = tg.wrong.on ? inView(G.at(placeOf(askOf(run).choices[run.pick]), world.city(askOf(run).choices[run.pick]).code === world.city(S().capital).code ? 1 : 0)) : null, up = !w || a[1] <= w[1]; hud.place('city', a, view.w, !up); if (tg.wrong.on) hud.place('wrong', w, view.w, up); }
  }

  // ---- the loop
  const tiers = createTiers({ apply: t => { if (G) G.tier(t); }, stutter: true, quiet: () => run && run.phase !== 'spin' && run.phase !== 'drop' }), M_ = { on: false, a: new Float32Array(20000), n: 0 };
  let meter = null, prev = 0;
  function loop(ts) {
    raf = requestAnimationFrame(loop); if (hold) { last = 0; return; } const real = last ? ts - last : 16.7; last = ts; if (M_.on && M_.n < M_.a.length) M_.a[M_.n++] = real; if (meter) meter(real);
    const c0 = performance.now(), t = now(), dt = Math.min(0.1, prev ? (t - prev) / 1000 : 0.0167); prev = t; frame(t, dt);
    if (o.tier == null && real < 1000) { tiers.sample(ts, work); if (++frames % 10 === 0) tiers.tick(ts); } work = performance.now() - c0;
  }
  function fpsBox() {
    const box = h('div.bl-fps', { role: 'status' }, '… FPS'), R = new Float32Array(600); let n = 0, i = 0, at = 0; el.append(box);
    return ms => { R[i] = ms; i = (i + 1) % 600; if (n < 600) n++; const p = performance.now(); if (p - at < 500 || n < 30) return; at = p; const a = [...R.subarray(0, n)], sum = a.reduce((x, y) => x + y, 0), I = G.info(); box.textContent = `${Math.round(1000 * n / sum)} FPS\np95 ${quantile(a, 0.95).toFixed(1)} ms\n>20 ms ${(100 * a.filter(x => x > 20).length / n).toFixed(1)} %\ntier ${I.tier}  ${I.dpr}x`; };
  }
  const ro = new ResizeObserver(() => { if (G) fit(); });
  const lostGl = e => { e.preventDefault(); el.classList.add('is-lost'); }, backGl = () => { el.classList.remove('is-lost'); };
  canvas.addEventListener('webglcontextlost', lostGl); canvas.addEventListener('webglcontextrestored', backGl);

  const readyP = (async () => {
    for (const w of [700, 800]) document.fonts.load(`${w} 25px 'Saira Condensed'`).catch(() => {});      // (the question's own letters: here long before the first question)
    world = await sure(loadWorld); if (dead) return; try { G = createGlobe(canvas, world, HOLOGRAM); } catch (e) { el.append(h('p.bl-wait', 'This phone can’t draw the globe (no WebGL).')); throw e; }
    if (o.tier != null) G.tier(o.tier); run = createRun(deal(seed, nStops, o.country), now()); fit(); ro.observe(el); hud.mode('open'); hud.marks(run);
    frame(now(), 0.016); el.classList.add('is-ready'); performance.mark('bl-globe'); if (o.fps) meter = fpsBox(); raf = requestAnimationFrame(loop);
    // (the first stop: here before anybody can ask; its picture drawn once, unseen, so the first spin is no hitch)
    const first = run.stops[0].key; await sure(() => fetchStop(first)); if (dead) return; G.use(GL.get(first)); G.warm(poseFor(GL.get(first)), show); G.use(null); G.frame(pose, show); deck(); if (o.autoplay) go(1);
  })();
  return {
    el, ready: readyP, run: () => run, globe: () => G, pose: () => pose, show, channels: ch, go, state: () => ({ phase: run && run.phase, i: run && run.i, q: run && run.q, ok: run && run.ok, marks: run && run.marks, left: run && leftOf(run, now()), ...(G ? G.info() : {}) }),
    /** the checks': the clock stops here and goes on by hand, `ms` at a time (every step taken, only the last one drawn) */
    play(ms) { if (fixed == null) { fixed = now(); hold = true; } const n = Math.max(1, Math.round(ms / 16.667)); for (let i = 0; i < n; i++) { fixed += ms / n; mute = i < n - 1; frame(fixed, ms / n / 1000); } return run.phase; }, draw() { G.frame(pose, show); }, live() { fixed = null; hold = false; last = 0; },
    loaded: () => run.stops.every(s => GL.has(s.key)), hold(v = true) { hold = v; if (!v) last = 0; }, answer: i => { if (answer(run, i, now())) { began('held'); return true; } return false; }, skip: () => { if (skip(run, now(), ready)) { began(run.phase); return true; } return false; }, space: () => space, lonLat,
    meter: { start() { M_.n = 0; M_.on = true; }, stop() { M_.on = false; const a = [...M_.a.subarray(0, M_.n)], s = a.reduce((x, y) => x + y, 0); return { frames: M_.n, fps: 1000 * M_.n / s, p50: quantile(a, 0.5), p95: quantile(a, 0.95), over20: 100 * a.filter(x => x > 20).length / Math.max(1, a.length), max: Math.max(0, ...a), tier: G.info().tier }; } },
    dispose() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('keydown', key); if (G) G.dispose(); el.remove(); },
  };
}
