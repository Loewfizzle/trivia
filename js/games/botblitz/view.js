// BOT BLITZ — THE VIEW (P1 — docs/botblitz.md "THE PICTURE"): one renderer. The 3D scene is drawn into a target of display colours (≤ 2× the page's pixels,
// 4 samples; a lower tier draws a SMALLER PART of the same target — nothing is made again), then one quad lays it + the night's bloom on the canvas, then
// the count at the phone's own 3×. It is told the run's numbers a frame + its events; it never writes them.
import * as THREE from 'three';
import { LOOKS, CAM, widthFor, rigFor, bendFor, ease, TEAM, GOLD, RED } from './look.js';
import { QUAD_V, createBloom, still } from './glsl.js';
import { createBots, BOT_K } from './botmesh.js';
import { createSwarm, CAP } from './swarm.js';
import { createWorld } from './world.js';
import { createGates, GATE } from './gates.js';
import { createFx } from './fx.js';
import { createHud } from './hudgl.js';
import { loadHero } from './model.js';
import { halfWidth } from './engine.js';
import { FP, MUL, BODIES, isGood } from './tuning.js';

/** the tiers: the 3D scene's pixels a page pixel (never above the screen's own) + the bloom */
export const TIERS = Object.freeze([{ dpr: 1.2, bloom: false }, { dpr: 1.5, bloom: true }, { dpr: 2, bloom: true }]);
const WHITE = [1, 1, 1], SPIN_S = 0.45, OPEN_S = 0.95;

export function createView({ canvas, src, reduced = false, onTick = null, onLost = null }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  renderer.autoClear = false; renderer.info.autoReset = false; renderer.setPixelRatio(1);
  const v3 = () => ({ value: new THREE.Vector3() });
  const S = { uTime: { value: 0 }, uBend: { value: 0.006 }, uCrest: { value: 60 }, uHaze: v3(), uRim: v3(), uRimK: { value: 0.8 }, uGlowC: { value: new THREE.Vector3(0.5, 0.96, 1) }, uKeyV: v3(), uShadow: { value: 0.5 }, uInk: v3(), uNight: { value: 1 }, uPanel: { value: 0.34 } };
  const scene = new THREE.Scene(), glowScene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(CAM.fov, 1, CAM.near, CAM.far);
  const world = createWorld(S), gates = createGates(S), bots = createBots(CAP, S), fx = createFx(S), hud = createHud({ src }), bloom = createBloom(renderer);
  const key = new THREE.DirectionalLight(0xffffff, 2.5), amb = new THREE.AmbientLight(0xffffff, 1.2); key.position.set(-5, 6.2, 0.6);
  scene.add(world.group, bots.shadow, bots.body, gates.group, fx.mesh, key, key.target, amb); glowScene.add(world.glow, bots.glow, gates.glow, fx.glow);
  let hero = null, heroGone = false;
  const heroReady = loadHero(S).then(H => { if (!H) return null; if (heroGone) { H.dispose(); return null; } hero = H; scene.add(H.group); glowScene.add(H.glow); return H; }, () => null);
  const swarm = createSwarm({ P: bots.P, F: bots.F, size: BOT_K, onShot: (x, f, k) => fx.shot(x, f, k), onLost: (x, f) => { if (lostN++ < 14) fx.sparks(2, x, 0.4, f, 2.4, TEAM, { life: 0.45 }); if (onLost) onLost(); } });
  let lostN = 0;

  // ---- the target + the last quad
  const rt = new THREE.WebGLRenderTarget(4, 4, { samples: 4, depthBuffer: true, stencilBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  rt.scissorTest = true;
  const outU = { tA: { value: rt.texture }, tB: { value: null }, uS: { value: new THREE.Vector2(1, 1) }, uB: { value: 0 }, uFade: { value: 1 } };
  const out = still(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: outU, vertexShader: QUAD_V, depthTest: false, depthWrite: false,
    fragmentShader: 'precision highp float; uniform sampler2D tA, tB; uniform vec2 uS; uniform float uB, uFade; varying vec2 vUv; void main() { vec3 c = texture2D(tA, vUv * uS).rgb; if (uB > 0.0) { vec3 b = texture2D(tB, vUv).rgb * uB; c = c + b * (1.0 - c * 0.55); } gl_FragColor = vec4(c * uFade, 1.0); }' })));
  const outScene = new THREE.Scene(), outCam = new THREE.Camera(); outScene.add(out);

  let L = LOOKS.night, lookId = '', vw = 0, vh = 0, dpr = 1, tier = 2, capDpr = 0, aspect = 0.46, sw = 4, sh = 4, bw = 0, bh = 0;
  function sizeScene() {
    const T = TIERS[tier], k = Math.min(T.dpr, dpr, capDpr || 9);
    sw = Math.max(2, Math.round(vw * k)); sh = Math.max(2, Math.round(vh * k));
    rt.viewport.set(0, 0, sw, sh); rt.scissor.set(0, 0, sw, sh); outU.uS.value.set(sw / rt.width, sh / rt.height);
    const w = Math.round(vw * Math.min(T.dpr, 1.5)), h = Math.round(vh * Math.min(T.dpr, 1.5));
    if (T.bloom && L.glow && (w !== bw || h !== bh)) { bw = w; bh = h; bloom.size(w, h); outU.tB.value = bloom.texture(); }
  }
  function resize(w, h, d) {
    vw = Math.max(1, w); vh = Math.max(1, h); dpr = Math.min(d || 1, 3); aspect = vw / vh;
    renderer.setSize(Math.round(vw * dpr), Math.round(vh * dpr), false);
    const k = Math.min(TIERS[2].dpr, dpr, capDpr || 9); rt.setSize(Math.max(2, Math.round(vw * k)), Math.max(2, Math.round(vh * k)));
    cam.aspect = aspect; hud.size(vw, vh); hud.bake(); sizeScene();
  }
  const set = (u, a) => u.value.set(a[0], a[1], a[2]);
  function look(id) {
    if (id === lookId) return Promise.resolve();
    lookId = id; L = LOOKS[id];
    set(S.uHaze, L.haze); set(S.uRim, L.rim); S.uRimK.value = L.rimK; S.uShadow.value = L.shadow; set(S.uInk, L.ink); S.uNight.value = L.glow ? 1 : 0; S.uPanel.value = L.panel;
    key.color.setRGB(...L.key); key.intensity = L.keyI; amb.color.setHex(L.amb); amb.intensity = L.ambI;
    fx.look(L); hud.ink(L.ink); bw = 0; sizeScene();
    return world.look(L);
  }

  // ---- the camera: its width in view, eased + never faster than zoomMax; its place across, a share of the army's
  const Z = new Float64Array([CAM.w10, 0]), X = new Float64Array(2), rig = { h: 8, b: 6 }, tmp = new THREE.Vector3(), lightV = new THREE.Vector3();
  let open = 1, opening = false, shake = 0, punch = 0, time = 0, dist = 0, army = 10, bump = 0, shownN = 10, fromN = 10, toN = 10, spinT = 9, tint = 0, over = 0, lastRoll = 0, lastX = 0;
  const openAt = () => { const t = Math.min(1, Math.max(0, open)); return t * t * (3 - 2 * t); };
  function aim(dt, cx) {
    const to = widthFor(halfWidth(Math.max(1, army)) / FP), o = openAt();
    if (dt > 0) { ease(Z, 0, to, CAM.zoomS, dt, CAM.zoomMax); ease(X, 0, cx * CAM.follow, CAM.followS, dt); } else { Z[0] = to; Z[1] = 0; X[0] = cx * CAM.follow; X[1] = 0; }
    const w = Z[0] * (1 - 0.05 * punch) * (1 - o) + CAM.openW * o, p = CAM.pitch * (1 - o) + CAM.openPitch * o, at = CAM.armyAt * (1 - o) + CAM.openAt * o;
    const r = rigFor(w, aspect, p, at), B = bendFor(r.h, r.b, p), J = reduced ? 0 : shake * 0.12;
    rig.h = r.h; rig.b = r.b; S.uBend.value = B.bend; S.uCrest.value = B.crest;
    cam.position.set(X[0] * (1 - o) + Math.sin(time * 91) * J, r.h + Math.sin(time * 77 + 1) * J, r.b); cam.rotation.set(-p * Math.PI / 180, 0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    // the crest's row on the screen: where the painting's horizon goes
    const f = B.crest; tmp.set(X[0], -f * f * B.bend, -f).project(cam); world.frameSky(Math.min(0.6, Math.max(0.05, (1 - tmp.y) / 2)), vw, vh);
    lightV.copy(key.position).normalize().transformDirection(cam.matrixWorldInverse); S.uKeyV.value.copy(lightV);
    bots.U.uSmall.value = Math.min(1, Math.max(0, (Z[0] - 9.2) / 2.8)) * (1 - o);
  }

  function count(from, to) { fromN = shownN; toN = to; spinT = 0; tint = to > from ? 1 : -1; bump = 1; }
  const api = {
    canvas, renderer, heroReady, resize, look,
    lookId: () => lookId,
    tier(t) { tier = t; sizeScene(); }, dprCap(d) { capDpr = d; if (vw) resize(vw, vh, dpr); },
    ready: () => gates.ready() && world.skyU.uHave.value > 0,
    /** a new run stands at the line: `n` bots at `x` (units); `pose` = the opening (the hero close up, everybody facing you) */
    reset(n, x = 0, pose = true) {
      army = shownN = toN = fromN = n; spinT = 9; tint = bump = shake = punch = 0; dist = 0; over = 0; fx.clear(); gates.clear();
      swarm.stand(n, x); open = pose ? 1 : 0; opening = pose; swarm.face(pose ? 0 : Math.PI, true); bots.U.uRun.value = pose ? 0 : 1; aim(0, x);
    },
    go() { opening = false; swarm.face(Math.PI); },
    /** a pair was passed (engine.js's event): the gate pops, the bots come or go, the count spins */
    gate(ev) {
      const gx = (ev.side ? 1 : -1) * GATE.mid, good = isGood(ev.op), col = good ? GOLD : RED, burst = ev.op === MUL, side = ev.side ? 1 : -1;
      gates.passed(ev.i, ev.side, time); army = ev.to; count(ev.from, ev.to); lostN = 0;
      if (good) {
        // (at the top of the count — 9,999 — a × still bursts: the crowd that joins is only seen)
        const born = Math.min(BODIES, ev.to) - Math.min(BODIES, ev.from), spray = Math.max(0, Math.min(burst ? 130 : 60, ev.to > ev.from ? ev.to - ev.from : 130) - born);
        swarm.grow(ev.to, gx, GATE.half * 0.8, spray);
        fx.sparks(burst ? 26 : 12, gx, 0.8, 0.2, burst ? 6.5 : 4, GOLD, { wide: 3.6, up: burst ? 6 : 4.4, life: burst ? 0.75 : 0.55 });
        // (the shockwave is the ARMY's: from its own middle — the gate only throws the sparks)
        if (burst) { swarm.kick(7.5); fx.ring(lastX, 0, 12, 0.5, GOLD); fx.ring(lastX, 0, 8.5, 0.6, WHITE); fx.flash(gx, 1.3, 0.2, 6, GOLD); shake = 1; punch = 1; } else fx.ring(lastX, 0, 7, 0.4, GOLD);
      } else {
        swarm.shrink(ev.to, side, Math.min(70, Math.max(0, ev.from - ev.to)));
        fx.sparks(26, gx, 0.9, 0.2, 5, col, { wide: 3.4, side, up: 4.4 }); shake = Math.max(shake, 0.7);
      }
    },
    out() { over = 0.0001; },
    /** the rows ahead (course.js#rowAt for this seed) */
    rows(first, rowAt, y) { gates.keep(first, rowAt, Math.max(40, S.uCrest.value * 1.05), y); },
    /** ONE FRAME: `s` = { y, x, ask, dt, run } — the distance + the centre + where the thumb asks it to be (units), the seconds since the last, 1 while it rolls */
    frame(s) {
      const dt = s.dt, roll = Math.max(0, s.y - dist), jump = roll > 3; time += dt; lastRoll = jump ? 0 : roll; dist = s.y; lastX = s.x; S.uTime.value = time;
      if (!opening && open > 0) open = Math.max(0, open - dt / OPEN_S);
      if (over > 0) over += dt;
      const o = openAt(); bots.U.uRun.value = s.run ? 1 - o * 0.7 : over > 0 ? 1 : 0;
      shake = Math.max(0, shake - dt * 3.4); punch = Math.max(0, punch - dt * 2.6);
      const steps = dt > 0.024 ? 2 : 1, h = dt / steps;
      for (let i = 0; i < steps; i++) swarm.step(h, s.x, (s.ask - s.x) / 1.6, lastRoll / steps, time);
      if (s.run && open < 0.35) swarm.fire(dt);
      bots.done(swarm.write(0, !!hero && open > 0.001));
      const R = swarm.reach();
      fx.frame(dt, lastRoll, s.x, Math.min(R[0], 4.4), s.run ? (1 - o) * Math.min(1, army) : 0);
      aim(Math.min(dt, 0.05), s.x);
      world.frame(dist, X[0], time); gates.frame(s.y, time, o > 0.4 ? 30 : 44);
      // THE HERO: in front of the ten, facing you; at the start it turns, runs into the army's middle + becomes the bot of that place
      if (hero) { const on = open > 0.001; hero.show(on); if (on) { const e = o, hop = opening ? Math.abs(Math.sin(time * 2.6)) * 0.03 : Math.abs(Math.sin(time * 12)) * 0.07; hero.place(s.x * (1 - e), hop, -1.55 * e, Math.PI * (1 - e) + (opening ? Math.sin(time * 1.3) * 0.18 : 0), BOT_K + (0.98 - BOT_K) * e, opening ? Math.sin(time * 2.6) * 0.03 : 0); } }

      // the count spins to its new number; its punch + its gold / red fade
      if (spinT < SPIN_S) { spinT += dt; const t = Math.min(1, spinT / SPIN_S), e = 1 - (1 - t) * (1 - t) * (1 - t), was = shownN; shownN = t >= 1 ? toN : Math.round(fromN + (toN - fromN) * e); if (shownN !== was && onTick) onTick(shownN, toN > fromN); }
      bump = Math.max(0, bump - dt * 3.2); if (tint > 0) tint = Math.max(0, tint - dt * 1.7); else tint = Math.min(0, tint + dt * 1.7);
      if (s.skip) return;   // (the lab's jump ahead: everything stepped, nothing drawn)
      // ---- the picture
      const T = TIERS[tier], glowing = T.bloom && L.glow && !api.noBloom;
      renderer.info.reset();
      if (glowing) bloom.prepare(glowScene, cam);
      renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, cam);
      renderer.setRenderTarget(null); outU.uB.value = glowing ? 0.95 : 0; outU.uFade.value = 1; renderer.render(outScene, outCam);
      // ---- the count: over the army's front, inside the screen, never under anything
      const a = Math.max(0, 1 - o * 1.6) * Math.max(0, Math.min(1, 1 - (over - 0.8) * 4));
      if (a > 0.01) {
        const top = Math.max(0.2, R[0]); tmp.set(swarm.mid(), 1.05 - top * top * S.uBend.value, -top).project(cam);
        const px = (tmp.x + 1) / 2 * vw, py = (1 - tmp.y) / 2 * vh, half = hud.half() * (1 + bump * 0.16), x = Math.max(half + 12, Math.min(vw - half - 12, px)), y = Math.max(140, py - hud.tagH / 2 - 14);
        const c = tint > 0 ? GOLD : RED, k = Math.min(1, Math.abs(tint) * 1.6), q = Math.abs(k * 2 - 1), e = k > 0.5 ? c : TEAM;   // (gold / red → white → cyan: never through green — an enemy's colour)
        for (let i = 0; i < 3; i++) E3[i] = 1 + (e[i] - 1) * q;
        T3[0] = 1 + (c[0] - 1) * k * 0.75; T3[1] = 1 + (c[1] - 1) * k * 0.75; T3[2] = 1 + (c[2] - 1) * k * 0.75;
        if (hud.frame(shownN, x, y, Math.max(-half + 30, Math.min(half - 30, px - x)), 1 + bump * bump * 0.2, a, E3, T3)) renderer.render(hud.scene, hud.cam);
      }
    },
    /** px on the page for one unit across at the army */
    pxPerUnit: () => vw / Z[0], opened: () => open, noBloom: false,
    info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, bodies: swarm.count(), pack: swarm.pack(), bolts: fx.bolts(), tier, scene: [sw, sh], canvas: [canvas.width, canvas.height], bot: bots.tris, hero: hero ? hero.tris : 0, shown: shownN, capPt: hud.capPt(), width: Z[0], h: rig.h, b: rig.b, bend: S.uBend.value, crest: S.uCrest.value, states: swarm.states() }),
    /** the numerals' height on the page (pt) for a pair `f` ahead: its panel leans, so both its ends are taken from the panel's own plane */
    numeralPt(f) { const c = GATE.h / 2, k = GATE.cap / 2, p = v => api.at(GATE.mid, 0.14 + (c + v) * Math.cos(GATE.lean), f + (c + v) * Math.sin(GATE.lean)); return p(-k)[1] - p(k)[1]; },
    /** where a point of the world is on the page (the checks): x, y up, f ahead */
    at(x, y, f) { tmp.set(x, y - (f > 0 ? f * f * S.uBend.value : 0), -f).project(cam); return [(tmp.x + 1) / 2 * vw, (1 - tmp.y) / 2 * vh]; },
    /** every program compiled + every picture on the GPU before the first frame counts */
    warm() { renderer.compile(scene, cam); renderer.compile(glowScene, cam); renderer.compile(outScene, outCam); renderer.compile(hud.scene, hud.cam); },
    dispose() { heroGone = true; for (const d of [world, gates, fx, hud, bloom, hero]) if (d) d.dispose(); rt.dispose(); renderer.dispose(); },
  };
  const E3 = [0, 0, 0], T3 = [1, 1, 1];
  return api;
}
