// PINBALL — THE VIEW (docs/pinball.md "THE VIEW"): three.js, the real look (P3; the gray table: gray.js, ?look=gray). It reads the game, it never changes it. One fixed camera, the whole table on the screen, mm everywhere:
// x = across from the table's middle, y = up, z = toward the player, 0 at the near edge. This file puts the parts together and draws one picture:
// kit.js the light + the output · shapes.js + build.js what stands still · moving.js what moves · lamps.js the floor + its lamps · balls.js · saucer.js + pilot.js + clamps.js · fx.js the show's parts · show.js when which of them.
import * as THREE from 'three';
import { FINE } from './num.js';
import { TABLE, FREED } from './tuning.js';
import { RAILS, HELD, FLOOR, LANE } from './table.js';
import { EV, READY, PULLING, PLAY, WAIT, BEAM, LIFT, SUPER, ESCAPE, IN_BEAM, saveLeft, powerOf } from './engine.js';
import { createTiers } from '../kit/tiers.js';
import { CAMERA, WORDS, wordOf, layout, heldAt, highOf } from './frame.js';
import { U, W, H, hangar, brushed, solid, glass, lineMat, createOutput, still, over } from './kit.js';
import { buildTable, APRON } from './build.js';
import { createLamps, paintMat } from './lamps.js';
import { createBalls } from './balls.js';
import { createMoving } from './moving.js';
import { createClamps } from './clamps.js';
import { createSaucer, loadSaucer, SHIP_AT, RIMS } from './saucer.js';
import { createFx, MOST } from './fx.js';
import { createShow } from './show.js';
import { PX, PZ } from './shapes.js';
import { wide, paintDots } from './dots.js';

const DEG = Math.PI / 180, mm = v => v / 1000, DIR = new URL('../../../assets/pinball/', import.meta.url), BACK = 0x05080c;
const WORD = { y: 59.6, wide: 352, line: 47, long: 0.8 }, WORDPX = 832;
/** THE STEPS a slow phone goes down by itself, one at a time (docs/pinball.md "SPEED"): 0 everything · 1 a smaller glow · 2 fewer sparks · 3 simpler mirrors. Never less sharpness */
export const STEPS = 4;

export function createView(host, { calm = false, step = null } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, stencil: false, depth: false, powerPreference: 'high-performance' }); host.appendChild(renderer.domElement); renderer.domElement.className = 'pn-canvas'; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;   // (every shader here writes the colors as the screen shows them)
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(CAMERA.fov, CAMERA.wide / CAMERA.full, 1200, 5200); cam.position.set(0, CAMERA.up, CAMERA.back); cam.rotation.x = -CAMERA.down * DEG; U.uEye.value.copy(cam.position); scene.matrixWorldAutoUpdate = true;
  const dot = (r, g, b) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.needsUpdate = true; return t; }; U.uEnv.value = hangar(); U.uStreak.value = brushed(); U.uPaint.value = dot(20, 34, 40); U.uLight.value = dot(128, 128, 128); U.uBeamT.value = dot(0, 0, 0);
  const out = createOutput(renderer), B = buildTable(), fx = createFx(scene), add = (geo, mat, order = 0) => { const m = still(new THREE.Mesh(geo, mat)); m.renderOrder = order; scene.add(m); return m; };
  const moving = createMoving(scene, B.lines, B.glass), lamps = createLamps(), ball = createBalls(scene), saucer = createSaucer(scene), clamps = createClamps(scene, fx, RIMS), lines = lineMat(); scene.add(lamps.mesh);
  add(B.solid.geo(), solid()); add(B.paint.geo(), paintMat(), -0.1); const railGeo = B.rails.geo(), rails = add(railGeo, solid(), 0.1); rails.userData.thin = true; add(B.lines.geo(), lines, 3.5); add(B.glass.geo(), glass(), 4);
  // (a wire before a ball is seen, thinly: the ball is drawn over everything, then the wires once more, a third of them)
  const ghost = solid(); over(ghost); ghost.fragmentShader = ghost.fragmentShader.replace('min(1.0, g + dot(uHot, vec3(0.12)))', '0.34'); ghost.depthFunc = THREE.LessEqualDepth; add(railGeo, ghost, 5);
  const show = createShow({ lamps, fx, moving, clamps, saucer, lines, calm }), grp = lines.uniforms.uG.value, glowOf = (i, v) => { grp[i] = v * (0.4 + 0.6 * show.room); };

  // ---- THE WORDS on the floor + the apron's two windows: drawn once, before the start, with the page's own letters; always under the balls
  const words = {}; let word = null, wordT = 0, wordW = 0; const flatMat = () => over(new THREE.ShaderMaterial({ uniforms: { tW: { value: null }, uA: { value: 1 } }, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D tW; uniform float uA; varying vec2 vU; void main() { vec4 c = texture2D(tW, vU); gl_FragColor = vec4(c.rgb, c.a * uA); }' }));
  const wordMesh = add(new THREE.PlaneGeometry(WORD.wide, WORD.line * 2).rotateX(-Math.PI / 2), flatMat(), 1.6); wordMesh.position.set(PX(46.5), 1.2, PZ(WORD.y)); wordMesh.visible = false;
  const label = add(new THREE.PlaneGeometry(W * 0.84, 34).rotateX(-Math.PI / 2), flatMat(), 0.6); label.position.set(PX(46.5), APRON.y + 2.2, PZ(97.6)); label.visible = false;
  function letters() {
    for (const k in WORDS) { const c = document.createElement('canvas'), x = c.getContext('2d'), L = WORDS[k][0].split('|'), n = WORDPX / WORD.wide; c.width = WORDPX; c.height = Math.round(WORD.line * 2 * n);
      L.forEach((t, i) => { const cols = wide(t), step = Math.min(L.length > 1 ? 6.1 : 7.4, (WORDPX - 26) / cols), w = cols * step, y = c.height / 2 + (i - (L.length - 1) / 2) * WORD.line * n - 7.5 * step, u = (WORDPX - w) / 2; x.shadowColor = 'rgba(3, 8, 12, 0.95)'; x.shadowBlur = 9; for (let q = 0; q < 2; q++) paintDots(x, t, u, y, step, { size: 2.2, color: 'rgba(3, 8, 12, 0.9)', big: true }); x.shadowBlur = 0; paintDots(x, t, u, y, step, { size: 0.97, color: '#f4feff', big: true }); });
      const T = new THREE.CanvasTexture(c); T.generateMipmaps = false; T.minFilter = THREE.LinearFilter; words[k]?.dispose(); words[k] = T; renderer.initTexture(T); }
    wordMesh.material.uniforms.tW.value = words.saved; sign();
  }
  /** the apron's writing: what its three lamps mean */
  function sign() { const c = document.createElement('canvas'), x = c.getContext('2d'), n = 1024 / (W * 0.84); c.width = 1024; c.height = Math.round(34 * n); x.textAlign = 'center'; x.textBaseline = 'middle'; const put = (t, u, size) => { x.font = `900 ${size * n}px Orbitron, sans-serif`; x.fillStyle = '#04080b'; x.fillText(t, u * n, c.height / 2); }; const at = (p, t, s) => put(t, p * 4.57 - 46.5 * 4.57 + W * 0.42, s); at(46.5, 'SAVE', 14.5); at(11.5, 'KICK', 14.5); at(81.5, 'KICK', 14.5);
    // (a small steel saucer, engraved between them and on the free side)
    for (const p of [29, 64]) { const u = (p * 4.57 - 46.5 * 4.57 + W * 0.42) * n, v = c.height / 2, k = n; x.strokeStyle = '#9cc0cc'; x.lineWidth = 1.1 * k; x.beginPath(); x.ellipse(u, v + 1.5 * k, 17 * k, 4.6 * k, 0, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.ellipse(u, v - 0.6 * k, 7.6 * k, 8.4 * k, 0, Math.PI, Math.PI * 2); x.stroke(); x.fillStyle = '#9cc0cc'; for (let i = -2; i < 3; i++) { x.beginPath(); x.arc(u + i * 6 * k, v + (2.9 - i * i * 0.3) * k, 1 * k, 0, 7); x.fill(); } } const T = new THREE.CanvasTexture(c); T.generateMipmaps = false; T.minFilter = THREE.LinearFilter; label.material.uniforms.tW.value?.dispose(); label.material.uniforms.tW.value = T; label.renderOrder = 1.5; label.visible = true; renderer.initTexture(T); }
  const speak = k => { const w = WORDS[k][1]; if (wordT > 0 && w < wordW) return; word = k; wordW = w; wordT = WORD.long; wordMesh.material.uniforms.tW.value = words[k]; };

  // ---- the files: the floor's three pictures, the ship, the alien. What fails has a stand-in
  const picture = async (name, mip) => { const im = new Image(); im.src = new URL(`${name}.webp?v=5`, DIR).href; await im.decode(); const t = new THREE.Texture(im); t.generateMipmaps = mip; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = mip ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 1; t.needsUpdate = true; return t; };
  const late = (p, f) => Promise.race([p.then(f), new Promise(r => setTimeout(r, 8000))]).catch(e => console.warn('a stand-in is used:', e && e.message));
  const ready = Promise.all([late(picture('floor', true), t => { U.uPaint.value = t; renderer.initTexture(t); }), late(picture('light', false), t => { U.uLight.value = t; renderer.initTexture(t); }), late(picture('beam', false), t => { U.uBeamT.value = t; renderer.initTexture(t); }), loadSaucer().then(f => saucer.dress(f))]);

  // ---- the screen
  const S = { L: layout(390, 844), w: 390, h: 844, t: 0 }, tiers = createTiers({ initial: STEPS - 1, max: STEPS - 1, stutter: true, apply: t => apply(STEPS - 1 - t) }); let notch = 0, level = 0, forced = step != null, glow = 2;
  function apply(n) { level = n; glow = n > 0 ? 1 : 2; fx.limit(n > 1 ? MOST * 0.4 : MOST); U.uCheap.value = n > 2 ? 1 : 0; } apply(forced ? Math.max(0, Math.min(STEPS - 1, step)) : 0);
  function resize(top = notch) {
    notch = top; const w = host.clientWidth || 390, h = host.clientHeight || 844, dpr = Math.min(3, window.devicePixelRatio || 1), L = layout(w, h, notch); S.w = w; S.h = h; S.L = L; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); const pw = renderer.domElement.width, ph = renderer.domElement.height; out.size(pw, ph); fx.size(pw, ph);
    cam.aspect = CAMERA.wide / CAMERA.full; cam.setViewOffset(CAMERA.wide * L.s, CAMERA.full * L.s, -L.x, -L.y, w, h); cam.updateProjectionMatrix(); return L;
  }
  resize();
  const ease = (v, to, k) => v + (to - v) * Math.min(1, k), A = { lift: 0, lid: 0, bump: 0, beam: 0, near: 0, roll: 0, kick: 0, cheer: 0, slump: 0, duck: 0, spin: 0, chase: 0, hot: 0 };

  /** what just happened (a step's ev) */
  function hear(ev) { show.hear(ev); for (const e of ev) { const [w] = e, t = wordOf(e); if (t) speak(t); if (w === EV.CLAMP) { A.duck = 0.45; A.cheer = e[2] ? 1.5 : 0.5; A.kick = 0.5; } else if (w === EV.LAND || w === EV.LOCK) A.bump = 0.25; else if (w === EV.MULTI || w === EV.SUPER || w === EV.JACKPOT) A.cheer = 1.6; else if (w === EV.DRAIN && !e[2]) A.slump = 1.3; } }

  /** the ship and everything of the story: read from the game, so a game that is laid down anywhere shows it right */
  function story(g, dt) {
    const open = g.mode === BEAM || g.mode === SUPER, esc = g.mode === ESCAPE, et = g.et / 480, on = open || g.mode === LIFT || (esc && et < FREED.door + 0.15), t = S.t, s = saucer.ship, sway = calm ? 0 : 1, T = show.T;
    A.lid = ease(A.lid, g.pocket ? 1 : 0, dt / 0.07); A.beam = ease(A.beam, on ? 1 : esc && g.balls.some(b => b.hk) && et > FREED.fly + 0.3 ? 0.5 : 0, dt / (on ? 0.05 : 0.09)); const flare = esc && et < FREED.door + 0.15 ? 1.5 : g.mode === LIFT ? 1.3 : 1; fx.beam.pad.visible = A.beam > 0.02; fx.beam.m.visible = A.beam > 0.02 && !(esc && et > FREED.fly + 0.3); fx.beam.k.value = A.beam * flare * (calm ? 0.9 : 0.9 + 0.1 * Math.sin(t * 9)); U.uBeam.value = A.beam * flare * 0.9;
    // up a little with every jackpot; away; the next one is lowered in
    A.lift = esc ? 0 : ease(A.lift, 9 * g.jack, dt / (g.jack ? 0.16 : 0.06)); A.bump = Math.max(0, A.bump - dt); A.kick = Math.max(0, A.kick - dt); A.near = ease(A.near, g.mode === BEAM || g.mode === LIFT ? 0.5 : g.mode === SUPER || g.mode === 3 ? 0.8 : esc ? 1 : (3 - (g.clamp[0] ? 1 : 0) - (g.clamp[1] ? 1 : 0) - (g.clamp[2] ? 1 : 0)) * 0.15, dt / 0.3);
    let x = SHIP_AT.x, y = SHIP_AT.y, z = SHIP_AT.z, rz = 0, rx = 0, seen = true; const play = g.balls.some(b => b.ph === PLAY && b.lay !== HELD);
    if (esc && et < FREED.fly) { const u = Math.max(0, (et - FREED.door) / (FREED.fly - FREED.door)), k = u * u; y += 42 * Math.min(1, et / 0.3); if (play) { y += 900 * k; z -= 260 * k; rz = 0.3 * Math.sin(u * 7); } else { x -= 40 * k; y += 2250 * k; z += 1500 * k; rz = 0.24 * Math.sin(u * 5); } seen = u < 0.97; }
    else if (esc) { const u = Math.min(1, (et - FREED.fly) / (FREED.land - 0.05)), k = (1 - u) * (1 - u); y += 900 * k; z -= 260 * k; }
    else { const free = [g.clamp[0] ? 0 : 1, g.clamp[1] ? 0 : 1, g.clamp[2] ? 0 : 1], q = A.kick / 0.5, j = q * Math.sin(q * 15) * show.side[2] * sway; A.roll = ease(A.roll, (free[0] - free[1]) * 0.07, dt / 0.12); rz = A.roll * -1 + 0.016 * Math.sin(t * 1.3) * sway - show.side[0] * j * 0.16; rx = 0.014 * Math.sin(t * 1.7 + 1) * sway - free[2] * 0.05 + show.side[1] * j * 0.12; y += A.lift + 1.6 * Math.sin(t * 2.1) * sway - (calm ? 0 : 7 * Math.sin(A.bump / 0.25 * Math.PI)); x += show.side[0] * j * 9; }
    s.position.set(x, y, z); s.rotation.set(rx, 0, rz); s.visible = seen; const o = esc && et < FREED.fly ? Math.min(1, et / FREED.door) : 0; saucer.open(o * o * (3 - 2 * o));
    const u = saucer.u; A.chase += dt * (2.5 + 20 * A.near); u.uSpinL.value = A.chase % 24; u.uNear.value = A.near > 0.7 ? 1 : 0; u.uLampK.value = (0.55 + 0.45 * show.room) * (T.land < 0.2 ? 1.6 : 1); A.hot = Math.max(0, 1 - T.side / 0.6); saucer.hot.set(0.7, 0.95, 0.72).multiplyScalar(A.hot * A.hot * 0.2);
    // the alien: his eyes on the lowest ball
    let b = null; for (const q of g.balls) if (q.ph === PLAY && (!b || q.y > b.y)) b = q; if (b) saucer.lookAt(mm(b.x / FINE) - W / 2, 20, mm(b.y / FINE) - H); else saucer.lookAt(60 * Math.sin(t * 0.6), 20, -200); A.duck = Math.max(0, A.duck - dt); A.cheer = Math.max(0, A.cheer - dt); A.slump = Math.max(0, A.slump - dt); const P = saucer.S; P.duck = A.duck > 0.12 ? 1 : 0; P.cheer = A.cheer > 0 && P.duck === 0 && !esc ? 1 : 0; P.slump = A.slump > 0 || g.over ? 1 : 0; P.wave = esc && et < FREED.fly ? 1 : 0; P.glass = 1; P.t = t; { const q = Math.max(0, 1 - T.side / 0.36), k = A.beam * 0.5; saucer.light(0.1 * q + 0.03 * k, 1.1 * q + 0.5 * k, 0.25 * q + 0.6 * k); } P.calm = calm; saucer.update(dt);
    clamps.update(dt, k => (esc ? 0 : g.clamp[k]), k => g.ship > 1 && g.clamp[k] === 1 && !(k === 2 && g.one), s.position.y - SHIP_AT.y, t);
    wordT = Math.max(0, wordT - dt); wordMesh.visible = wordT > 0; if (wordT > 0) wordMesh.material.uniforms.uA.value = Math.min(1, wordT / 0.14, (WORD.long - wordT) / 0.05 + 0.3);
  }

  let attract = false;
  /** one picture: everything at its newest place; dt = seconds since the last one */
  function draw(g, dt, now = 0) {
    const t0 = performance.now(); S.t += dt; U.uT.value = S.t % 1000; const over1 = g.phase === READY || g.phase === PULLING, pw = powerOf(g) / 1000; show.update(g, dt, attract, wordT > 0); moving.update(g, dt, glowOf, A.lid, over1 ? pw : 0); story(g, dt);
    const left = over1 || g.balls.some(b => b.lane && !b.saved) ? 9 : saveLeft(g) / 480; lamps.set(lamps.save, !attract && !g.over && (left > 3 || (left > 0 && Math.floor(S.t * 6) % 2 === 0)) ? 0.9 : 0.3, lamps.CYAN); for (const k of [0, 1]) lamps.set(lamps.kick[k], (g.kickback >> k) & 1 && !g.over ? 0.5 : 0.16, lamps.PALE); lamps.update(dt, 1);
    if (show.T.saved < 0.45) { const k = 1 - show.T.saved / 0.45; for (const up of [1, 0.72, 0.46]) fx.ray([X0, 3, Z0], [X0, 130 * up, Z0 - 60 * up], 26 * (0.5 + 0.5 * k) * (1.3 - 0.3 * up), 0.03 * k, 0.24 * k, 0.31 * k, 0.2 * k, true); }
    let turning = false; for (let i = 0; i < 2; i++) {
      const b = g.balls.find(q => q.id === i + 1), o = ball.balls[i], first = !!b && (b.ph !== WAIT || g.balls.find(q => q.ph === WAIT) === b), at = b && b.ph === PLAY && b.lay === HELD ? heldAt(b) : undefined; o.b.visible = o.s.visible = !!b && !g.over && first && at !== null; if (!b || !o.b.visible) { o.k.visible = false; o.was.length = 0; continue; }
      if (b.lay === RAILS || (at && at[2] < 0)) o.s.visible = false; const t = at ? at[2] : highOf(b); o.up = t >= o.up || b.lay !== FLOOR ? t : Math.max(t, o.up - dt * 260); const x = (at ? at[0] : mm(b.x / FINE)) - W / 2, z = (at ? at[1] : mm(b.y / FINE)) - H; o.b.material = z > PZ(93) && x < PX(91) ? ball.under : ball.mat; const r = ball.R * (1.22 + o.up / 90);
      o.b.position.set(x, o.up + ball.R, z + (over1 ? pw * 26 : 0)); o.s.position.set(x + 2.5 + o.up * 0.25, 1.1, z + 3.5 + (over1 ? pw * 26 : 0)); o.s.scale.set(r, 1, r); if (at && b.hk === IN_BEAM) { A.spin = (A.spin + dt * 5) % (Math.PI * 2); turning = true; } if (dt > 0) ball.streak(o, x, o.up + ball.R, z, (b.lay === RAILS ? b.sv : Math.sqrt(b.vx * b.vx + b.vy * b.vy)) / 1e6, b.ph === PLAY && !at);
    }
    if (!turning) A.spin = ease(A.spin, A.spin > Math.PI ? Math.PI * 2 : 0, dt / 0.15); ball.spin.value = A.spin; fx.update(dt, S.t); out.draw(scene, cam, glow, BACK); if (!forced && now) { tiers.sample(now, performance.now() - t0); tiers.tick(now); }
  }
  const X0 = LANE.x / 1000 - W / 2, Z0 = PZ(90);
  /** everything drawn once, unseen, so no program is left for a game */
  function warm(g) { letters(); const hid = []; scene.traverse(o => { if (o.isMesh && !o.visible) { hid.push(o); o.visible = true; } }); fx.warm(true); draw(g, 0); renderer.setRenderTarget(out.main); renderer.render(scene, cam); renderer.setRenderTarget(null); for (const o of hid) o.visible = false; fx.warm(false); draw(g, 0); }
  /** how much room every picture takes on the phone (for the tests): what is loaded, the words, the picture drawn into, its glow */
  function bytes() { let n = 0; const seen = new Set(), of = t => { if (!t || seen.has(t) || !t.image) return; seen.add(t); const w = t.image.width || 1, h = t.image.height || 1, px = t.type === THREE.HalfFloatType ? 8 : 4; n += w * h * px * (t.generateMipmaps || (t.mipmaps && t.mipmaps.length) ? 4 / 3 : 1); }; for (const k in words) of(words[k]); scene.traverse(o => { if (o.material && o.material.uniforms) for (const k in o.material.uniforms) { const v = o.material.uniforms[k].value; if (v && v.isTexture) of(v); } }); return n; }
  /** where the balls are on the glass, in points (for the tests) */
  const balls = () => { const v = new THREE.Vector3(); return ball.balls.filter(o => o.b.visible).map(o => { v.copy(o.b.position).project(cam); return [Math.round((v.x + 1) / 2 * S.w), Math.round((1 - v.y) / 2 * S.h)]; }); };
  return { renderer, balls, resize, draw, hear, warm, letters, speak, S, ready, scene, camera: cam, fx, show, saucer, out, get step() { return level; }, set attract(v) { attract = v; }, bytes, get draws() { return out.calls; }, get tris() { return out.tris; } };
}
void TABLE;
