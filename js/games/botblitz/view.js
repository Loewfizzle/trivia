// BOT BLITZ — THE VIEW (docs/botblitz.md "THE PICTURE"): one renderer. The 3D scene is drawn into a target of display colours (≤ 2× the page's pixels,
// 4 samples; a lower tier draws a SMALLER PART of the same target — nothing is made again), then one quad lays it + the night's bloom on the canvas, then
// the count at the phone's own 3×. It is told the run's numbers a frame + its events; it never writes them.
import * as THREE from 'three';
import { DIGIT_RED, DIGIT_BLUE, ZONES, CAM, widthFor, rigFor, bendFor, ease, TEAM, BLUE, RED, FOE, PRIZE, STONE, SAVE_C } from './look.js';
import { ADDITIVE, QUAD_V, createBloom, still } from './glsl.js';
import { createBots, BOT_K } from './botmesh.js';
import { createSwarm, CAP, BY_BEAM, BY_POINT, BY_CUT, BY_BURN, BY_FAN, bodiesOf } from './swarm.js';
import { createWorld } from './world.js';
import { createGates, GATE } from './gates.js';
import { createFx } from './fx.js';
import { createHud, SP_W } from './hudgl.js';
import { createLabels } from './labels.js';
import { createFoes } from './foes.js';
import { createTarget } from './target.js';
import { createLeader, LEAD_K, HAND } from './leader.js';
import { createMega, MUZZLE, RACK } from './mega.js';
import { createQuake } from './quake.js';
import { createBeam, HANG } from './beam.js';
import { createLasers } from './lasers.js';
import { createBoss, HIM_R } from './bossview.js';
import { createGiant } from './giantview.js';
import { giantOn, aimed, OFF } from './giant.js';
import { fighting, targetOf, still as still_, DYING, GONE } from './fight.js';
import { createShip } from './ride.js';
import { poseOf, HOVER, LEAP_S, BLOW_S } from './pose.js';
import { NONE, RED as DEADLY, BLUE as SAVED } from './danger.js';
import { halfWidth, halfLength, leftAt, rightAt, edgeL, edgeR, colAt, isLive } from './army.js';
import { gunOf, nextRow, raging, isMega, isLit, scoreOf, aimOf, shut, wallShot, atShutters, HIM, MANY, PINK, SOLID, THRONG, STOMPER, giantNum, floodAt, packAt, untold } from './engine.js';
import { FP, MUL, GUN, isGood, RK, LIT, MINI_TICKS, SPECIALS, SHIELD, ARC, MEGA, MG, UFO, BRUTE, ROGUES, ROCK, STEEL, POD, DOCK, AIM_HELP, BEAM, BLOB, WAVES, RG, MINIGUN, WIDE, FLOOD, FL, LANE_HALF, STREAM, AMBUSH, PACK, BAR, COLOSSUS, GI } from './tuning.js';
import { streamAim } from './stream.js';
import { wallAt, veiled } from './ambush.js';
import { BLOCK, KEEP } from './barrierview.js';
import { laneAt } from './flood.js';

/** the tiers: the 3D scene's pixels a page pixel (never above the screen's own) + the bloom */
export const TIERS = Object.freeze([{ dpr: 1.2, bloom: false }, { dpr: 1.5, bloom: true }, { dpr: 2, bloom: true }]);
const WHITE = [1, 1, 1], RED1 = [1, 0.06, 0.1], EDGE_C = [1, 0.16, 0.66], EDGE_S = 0.6, OFF_C = [0.36, 0.42, 0.54], DUST = [0.86, 0.74, 0.6], INK_RED = [0.34, 0, 0.03], DARK = [0.09, 0.1, 0.13], SMOKE = [0.7, 0.76, 0.87], FIRE_C = [1, 0.6, 0.18], BLAST = [1, 0.42, 0.1], SPARK = [0.45, 0.68, 1], EMBER = [1, 0.74, 0.38], PLATE = [0.8, 0.84, 0.92], GOLD = [1, 0.8, 0.2], INK_GOLD = [0.14, 0.06, 0], SEAM = [1, 0.16, 0.22], FLASH_GAP = 0.36, SPIN_S = 0.45, OPEN_S = 0.95;

export function createView({ canvas, src, reduced = false, strikes = 0, onTick = null, onLost = null, onMended = null }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  renderer.autoClear = false; renderer.info.autoReset = false; renderer.setPixelRatio(1);
  const v3 = () => ({ value: new THREE.Vector3() });
  const S = { uTime: { value: 0 }, uBend: { value: 0.006 }, uCrest: { value: 60 }, uHaze: v3(), uRim: v3(), uRimK: { value: 0.8 }, uGlowC: { value: new THREE.Vector3(0.5, 0.96, 1) }, uKeyV: v3(), uShadow: { value: 0.5 }, uInk: v3(), uNight: { value: 1 }, uPanel: { value: 0.34 } };
  const scene = new THREE.Scene(), glowScene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(CAM.fov, 1, CAM.near, CAM.far);
  const world = createWorld(S, chip, reduced, strikes), ship = createShip(S, reduced), gates = createGates(S), bots = createBots(CAP, S), fx = createFx(S, x => { const r = nextRow(run); if (r && !isLive((x > 0 ? r.r : r.l).op)) gates.dent(r.i, x > 0 ? 1 : 0); }), hud = createHud({ src }), labels = createLabels(hud.uView), target = createTarget(S), foes = createFoes(S, fx, labels, target), lasers = createLasers(S), beam = createBeam(S), quake = createQuake(S), bloom = createBloom(renderer);
  const key = new THREE.DirectionalLight(0xffffff, 2.5), amb = new THREE.AmbientLight(0xffffff, 1.2); key.position.set(-5, 6.2, 0.6);
  hud.scene.add(labels.mesh);
  scene.add(world.group, bots.shadow, bots.body, foes.group, lasers.mesh, beam.mesh, quake.group, gates.group, fx.mesh, target.mesh, ship.group, key, key.target, amb); glowScene.add(world.glow, bots.glow, foes.glow, lasers.glow, beam.glow, quake.glow, gates.glow, fx.glow, ship.glow);
  // (THE WARNING, P4C: a hit would end the run — the outer 40 px of the picture glow deep red with his heart. It lies UNDER the gates, their numbers + everything that is written)
  const edgeU = { uV: { value: new THREE.Vector2(1, 1) }, uK: { value: 0 } }, edge = still(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: edgeU, ...ADDITIVE, depthTest: false, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'precision highp float; uniform vec2 uV; uniform float uK; varying vec2 vUv; void main() { vec2 p = min(vUv, 1.0 - vUv) * uV; float d = 40.0 - length(max(vec2(40.0) - p, 0.0)), a = uK * (1.0 - smoothstep(2.0, 40.0, d)); if (a < 0.004) discard; gl_FragColor = vec4(vec3(0.69, 0.0, 0.094) * a, a); }' }))); edge.renderOrder = 4.9; edge.visible = false; scene.add(edge);
  // THE MODELS (P4E — docs/botblitz.md "THE FIRST START"): all of them stand here from the first moment, without their shapes (model.js — THE STAND-INS); `lead`, `mega` = null until his own is on the chip (land)
  // (THE LEADER: the first bot is you — leader.js; a phone that can't fetch his model draws him as the big first body of the army)
  const hero = createLeader(S), mech = createMega(S), boss = createBoss(S), giant = createGiant(S, fx); let lead = null, mega = null, popT = 9, kickT = 0, gone = false;
  scene.add(hero.group, mech.group, boss.group, boss.trophy, giant.group); glowScene.add(hero.glow, mech.glow, boss.glow, boss.trophyG, giant.glow);
  // ONE THING A FRAME: a picture or a shape goes to the graphics chip inside a frame of its own; before the first frame (nobody sees one): at once
  const jobs = []; let live = false;
  const job = (go, done = null) => new Promise(ok => { if (gone) { ok(false); return; } if (!live) { go(); if (done) done(); ok(true); return; } jobs.push({ go, done, ok }); });
  function chip(tex) { return job(() => renderer.initTexture(tex)); }
  /** a shape: drawn once as one triangle of no size, in the scene its material belongs to (the same lights = the same program) */
  function send(geo, mat) { if (!live) return true; const m = still(new THREE.Mesh(geo, mat)); m.matrix.makeScale(0, 0, 0); m.matrixWorld.copy(m.matrix); m.matrixWorldAutoUpdate = false; return job(() => { geo.setDrawRange(0, 3); scene.add(m); }, () => { scene.remove(m); geo.setDrawRange(0, Infinity); }); }
  const RIGS = { mothership: ship, megabot: mech, ufo: foes.ufo, brute: foes.brute, boss, giant };
  /** is nobody looking? (a model that lands while its enemy is on the road shows from the next one on) */
  const idle = { mothership: () => !run || !run.dk, megabot: () => !run || (run.sp !== MEGA && !(run.mk > 0)), ufo: () => !run || !run.things.some(T => T.k === UFO), brute: () => !run || !run.things.some(T => T.k === BRUTE), boss: () => !run || !run.boss || run.boss.ph === GONE || cardOn, giant: () => !run || !run.gi || run.gi.ph === 0 || run.gi.ph === OFF };
  const waits = [];
  async function put(J, may = null, then = null) {
    if (!J) return false; for (const x of J.tex) if (!(await chip(x))) return false; for (const [g, m] of J.draw) if (!(await send(g, m))) return false; if (gone) return false;
    if (may && live && !may()) await new Promise(ok => waits.push({ may, ok })); if (gone) return false; J.on(); if (then) then(); return true;
  }
  // (THE BOSS, P3F: bossview.js — without his file only his body is missing: his lanes, his beams + the steel over his core are drawn here)
  let skyT = false, skyF = 30, prizeT = 9, sr = 99; const S3 = [0, 0, 0], SKY_F = 30, rand = () => { sr = sr * 16807 % 2147483647; return sr / 2147483647; };
  const swarm = createSwarm({ P: bots.P, F: bots.F, size: BOT_K, onShot: (x, f, k, far, g, s, him) => {
    // (THE BOSS, P3F: every bolt bends up to the claw — or the core — the leader faces)
    if (skyT) { const h = him && lead ? HAND[g] : null; if (h) lead.kick(); const x0 = h ? x + h[0] : x, f0 = h ? f + h[2] : f; fx.shot(x0, f0, h || !lead || Math.abs(x - lastX) > 0.8 ? k : k * 0.5, skyF, g, h ? 1.3 : s, 0, h ? h[1] : 0, S3[0] - x0 + (rand() - 0.5) * 0.9, raging(run) ? 1 : 0, S3[1] + (rand() - 0.5) * 0.5); return; }
    const rage = raging(run) ? 1 : 0, dr = rage ? null : doorAt(x, far);   // (THE DOOR BRUTE, P3F: every bolt that can reach him goes to the half the leader faces)
    // (THE WALL, P3G: every bolt goes to the rock the leader faces; before a crack they go round all four)
    const wl = !dr && !rage && wallOn !== undefined, wx = wl ? (wallOn ? wallOn.x / FP : -3.375 + 2.25 * Math.floor(rand() * 4)) + (rand() - 0.5) * 1.1 : 0;
    const bend = dr || wl || (rage && rageAt), to = wl ? wx : dr ? A3[0] + (run.cx > dr.x ? 0.95 : -0.95) + (rand() - 0.5) * 0.7 : rage && rageAt ? R3[0] : 0, m = rage && rageAt ? 0 : metalAt(x, far);   // (RAMPAGE: every gun on the one target, wherever on the road it is)
    if (!him || !lead) { fx.shot(x, f, lead && f < 2.4 && Math.abs(x - lastX) < 0.8 ? k * 0.5 : k, far, g, s, m, 0, bend ? to - x + (dr || wl ? 0 : 0.35 * Math.sin(f * 9)) : 0, rage); return; } const h = HAND[g]; lead.kick(); fx.shot(x + h[0], f + h[2], k, far, g, 1.3, m, h[1], bend ? to - x - h[0] : 0, rage); }, onLost: (x, f, y = 0.4) => { if (lostN++ < 14) fx.sparks(2, x, y, f, 2.4, TEAM, { life: 0.45 }); if (onLost) onLost(); } });
  let chopT = 0, wallOn, wallB = null, sweepT = 0, mowT = 0, rageAt = null, goldPop = 0, edgeT = 0, avT = 0, avK = 0, avLow = false, stormN = 0, clangT = 0, rackK = 0; const R3 = [0, 0, 0], avC = [0, 0, 0], avD = [0, 0, 0];   // (P3E: RAMPAGE's target · the newest gold piece's flash · the dust over the horizon · the missiles of this wave · the door's sparks · the launchers)
  let lostN = 0, bigAt = -9, fellN = 0, rainN = 0, redT = 0, dimK = 0, tagT = 0, smokeT = 0, endN = 1, cutT = 0, boomF = 0, boomT = 0, tipN = 0, arcT = 0; const arcF = [0, 0, 0], arcS = [1, 1, 1];
  /** at most three big lights a second, whatever breaks (P3B) */
  const big = (x, y, f, size, c) => { if (time - bigAt < FLASH_GAP) return false; bigAt = time; fx.flash(x, y, f, size, c); return true; };

  // ---- the target + the last quad
  const rt = new THREE.WebGLRenderTarget(4, 4, { samples: 4, depthBuffer: true, stencilBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  rt.scissorTest = true;
  const outU = { tA: { value: rt.texture }, tB: { value: null }, uS: { value: new THREE.Vector2(1, 1) }, uB: { value: 0 }, uFade: { value: 1 }, uRed: { value: 0 }, uHit: { value: new THREE.Vector3(1, 0.06, 0.1) }, uDim: { value: 0 }, uIn: { value: 0.42 } };
  const out = still(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: outU, vertexShader: QUAD_V, depthTest: false, depthWrite: false,
    fragmentShader: 'precision highp float; uniform sampler2D tA, tB; uniform vec2 uS; uniform float uB, uFade, uRed, uDim, uIn; uniform vec3 uHit; varying vec2 vUv; void main() { vec3 c = texture2D(tA, vUv * uS).rgb; if (uDim > 0.0) { vec2 q = abs(vUv - vec2(0.5, 0.45)) * 2.0; c *= 1.0 - uDim * smoothstep(0.15, 1.0, max(q.x, q.y * 0.95)); } if (uB > 0.0) { vec3 b = texture2D(tB, vUv).rgb * uB; c = c + b * (1.0 - c * 0.55); } if (uRed > 0.0) { vec2 q = abs(vUv - 0.5) * 2.0; c = mix(c, uHit, uRed * smoothstep(uIn, uIn + 0.63 - 0.7 * max(0.0, uIn - 0.42), max(q.x * q.x, q.y * q.y) + 0.35 * q.x * q.x * q.y * q.y)); } gl_FragColor = vec4(c * uFade, 1.0); }' })));
  const outScene = new THREE.Scene(), outCam = new THREE.Camera(); outScene.add(out);

  let L = ZONES[1], zoneId = 0, vw = 0, vh = 0, dpr = 1, tier = 2, capDpr = 0, aspect = 0.46, sw = 4, sh = 4, bw = 0, bh = 0;
  function sizeScene() {
    const T = TIERS[tier], k = Math.min(T.dpr, dpr, capDpr || 9);
    sw = Math.max(2, Math.round(vw * k)); sh = Math.max(2, Math.round(vh * k));
    rt.viewport.set(0, 0, sw, sh); rt.scissor.set(0, 0, sw, sh); outU.uS.value.set(sw / rt.width, sh / rt.height); target.px(k);
    const w = Math.round(vw * Math.min(T.dpr, 1.5)), h = Math.round(vh * Math.min(T.dpr, 1.5));
    if (T.bloom && (w !== bw || h !== bh)) { bw = w; bh = h; bloom.size(w, h); outU.tB.value = bloom.texture(); }
  }
  function resize(w, h, d) {
    vw = Math.max(1, w); vh = Math.max(1, h); dpr = Math.min(d || 1, 3); aspect = vw / vh;
    renderer.setSize(Math.round(vw * dpr), Math.round(vh * dpr), false);
    const k = Math.min(TIERS[2].dpr, dpr, capDpr || 9); rt.setSize(Math.max(2, Math.round(vw * k)), Math.max(2, Math.round(vh * k)));
    cam.aspect = aspect; boss.size(vw, vh, safeT); giant.size(vw, vh, safeT); hud.size(vw, vh); hud.bake(); renderer.initTexture(hud.digits()); sizeScene();
  }
  const set = (u, a) => u.value.set(a[0], a[1], a[2]);
  function zone(id) {
    if (id === zoneId) return Promise.resolve();
    zoneId = id; L = ZONES[id];
    set(S.uHaze, L.haze); set(S.uRim, L.rim); S.uRimK.value = L.rimK; S.uShadow.value = L.shadow; set(S.uInk, L.ink); S.uNight.value = L.glow ? 1 : 0; S.uPanel.value = L.panel;
    key.color.setRGB(...L.key); key.intensity = L.keyI; amb.color.setHex(L.amb); amb.intensity = L.ambI;
    fx.look(L); hud.ink(L.ink);
    return world.look(L);
  }

  // ---- the camera: its width in view, eased + never faster than zoomMax; its place across, a share of the army's
  const Z = new Float64Array([CAM.w10, 0]), X = new Float64Array(2), rig = { h: 8, b: 6 }, tmp = new THREE.Vector3(), lightV = new THREE.Vector3();
  // THE STOP (ride.js): where the ship is, how far the army is up its light · the banked number on its way to the score
  const pose = {}, UP = [0, 0, 0], B = { n: 0, v: 0, x: 10, at: 9 }, SAY_S = 0.62, FLY_S = 0.4, ROLL_S = 0.4;   // (THE BANK: "465 BOTS × 10" stands SAY_S, "+4,650" flies FLY_S, the score rolls ROLL_S)
  let safeT = 0, up = 0, scoreA = 0;
  let safeB = 0, room = 0, roomR = 0, run = null, domeK = 0, hurtN = 0, hurtT = 0, hurt = null, zapT = 9, zap = [], spBump = 0;
  const LOSS_S = 0.1, ZAP_S = 0.2, strays = [], E2 = [0, 0], A3 = [0, 0, 0], B3 = [0, 0, 0], E3 = [0, 0, 0], T3 = [1, 1, 1], army1 = { x: 0, half: 0, kin: 1, y: 0, stomp: 0 }, zapped = { k: 0, ids: zap }, later = [];
  // THE ARMY SAVES YOU (P4B): how far into it (s, the page's own clock) · the blow has landed · what the rules said · THE WARNING (danger.js): what is shown now · where the count hangs
  const sv = { on: false, t: 9, hit: true, e: null }; let warn = NONE, danger = null, countY = 0, saidT = 0, spray = 0;
  /** … in `t` s of the run (a hunter falls first, then he bursts) */
  const after = (t, fn) => { later.push({ t, fn }); };
  let open = 1, opening = false, shake = 0, punch = 0, time = 0, dist = 0, army = 1, bump = 0, shownN = 1, fromN = 1, toN = 1, spinT = 9, over = 0, lastRoll = 0, lastX = 0;
  const openAt = () => { const t = Math.min(1, Math.max(0, open)); return t * t * (3 - 2 * t); };
  /** THE END CARD's picture (P3F): the camera comes down to him, the sky stands behind the words, whatever else was there is gone */
  let cardOn = false, cardK = 0; const CARD = { w: 5, pitch: 14, at: 0.535 }, WON = { w: 5.9, x: 0.72 }; let won = 0;   // (BOSS DESTROYED, P3G: a step back + aside, so his claw lies beside the wreck)
  function aim(dt, cx) {
    if (cardOn) cardK = dt > 0 ? Math.min(1, cardK + dt / 0.45) : 1; const c = cardK * cardK * (3 - 2 * cardK), lx = cx + won * WON.x, cardW = won ? WON.w : CARD.w;
    // (MEGA BOT: one width of view for him, whatever the army was: he always looks as big, the whole lane in sight)
    const w0 = halfWidth(Math.max(1, army)) / FP, to = fellN ? 11.4 : widthFor(w0 + (MG.half / FP - 0.35 - w0) * (run && run.sp === MEGA ? 1 : 0)), o = openAt(); if (fellN) cx = 0;   // (a run that ended at a pair: both its gates whole on the screen)
    const wide = run && run.boss && fighting(run) ? Math.min(to, 11.6) : to;   // (THE GAP is never under 100 px)
    if (dt > 0) { ease(Z, 0, wide, fellN ? 0.3 : CAM.zoomS, dt, fellN ? 9 : CAM.zoomMax); ease(X, 0, cx * CAM.follow, CAM.followS, dt); } else { Z[0] = wide; Z[1] = 0; X[0] = cx * CAM.follow; X[1] = 0; }
    const near1 = sv.on ? Math.min(1, sv.t / 0.16) * (1 - Math.max(0, Math.min(1, (sv.t - 0.55) / 0.5))) : 0;   // (THE ARMY SAVES YOU: a step nearer)
    const w = (Z[0] * (1 - 0.05 * punch - 0.09 * near1) * (1 - o) + CAM.openW * o) * (1 - c) + cardW * c, p = (CAM.pitch * (1 - o) + CAM.openPitch * o) * (1 - c) + CARD.pitch * c, at = (CAM.armyAt * (1 - o) + CAM.openAt * o) * (1 - c) + CARD.at * c;
    const r = rigFor(w, aspect, p, at), B = bendFor(r.h, r.b, p), J = reduced ? 0 : shake * 0.12;
    rig.h = r.h; rig.b = r.b; S.uBend.value = B.bend; S.uCrest.value = B.crest;
    cam.position.set((X[0] * (1 - o)) * (1 - c) + lx * c + Math.sin(time * 91) * J, r.h + Math.sin(time * 77 + 1) * J, r.b); cam.rotation.set(-p * Math.PI / 180, 0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    // the crest's row on the screen: where the painting's horizon goes
    const f = B.crest; tmp.set(X[0], -f * f * B.bend, -f).project(cam); world.frameSky(Math.min(0.6, Math.max(0.05, (1 - tmp.y) / 2)), vw, vh);
    lightV.copy(key.position).normalize().transformDirection(cam.matrixWorldInverse); S.uKeyV.value.copy(lightV);
    bots.U.uSmall.value = Math.min(1, Math.max(0, (Z[0] - 9.2) / 2.8)) * (1 - o);
  }

  /** THE STREAM or THE AMBUSH as a target (their ids are not things'): where → out, or false */
  function pinkAt(id, out, i = 0) { if (id === STOMPER) { if (!giant.at.on) return false; for (let j = 0; j < 3; j++) out[j] = giant.at.piece[j]; return true; } if (id === THRONG) { const p = packAt(run); if (p == null) return false; out[0] = run.nb.sd * 2.3 + i * 1.3; out[1] = 0.6; out[2] = p / FP; return true; } const q = id === PINK ? streamAim(run) : null, f = id === SOLID ? wallAt(run) : q && q.f; if (f == null) return false; out[0] = q ? q.g.x / FP : i * 2.6; out[1] = 0.6; out[2] = f / FP; return true; }
  /** THE CRUNCH (P4I): the armies meet — `n` small white lights one after the other along the front, a shake by size */
  const crunches = []; let crunchT = -9;
  function crunch(x, f, w, n, k) { if (time - crunchT < 0.3) return; crunchT = time; for (let i = 0; i < n; i++) crunches.push({ x: x + (rand() * 2 - 1) * w, f: f + rand() * 0.5, t: -0.045 * i, s: 1.3 + rand() * 0.9 }); shake = Math.max(shake, k); }
  function crunching(dt) { for (let i = crunches.length - 1; i >= 0; i--) { const c = crunches[i]; c.t += dt; if (c.t > 0.11) { crunches.splice(i, 1); continue; } if (c.t >= 0) fx.light(c.x, 0.6, c.f, c.s * (1 + c.t * 5), i, 1 - c.t / 0.11); } }
  /** bots gone: the one red number adds up, the tag shakes once for each number */
  function lostN1(n) { if (n > 0 && labels.loss(n)) tagT = 1; }
  /** a loss that comes a few a tick (told ten times a second): the number follows, no jump, no new spin */
  function drip(to) { if (spinT < SPIN_S) toN = to; else shownN = fromN = toN = to; army = to; }
  /** (P4C: a gain bumps the count, a loss shakes it — its COLOUR is THE WARNING's alone) */
  function count(from, to) { fromN = shownN; toN = to; spinT = 0; if (to > from) bump = 1; else tagT = Math.max(tagT, 0.8); }
  const api = {
    canvas, renderer, resize, zone,
    /** THE LEADER's file (its bytes) · a model (mesh.js#cook's arrays + its two pictures, decoded) → a promise: true once it is on the chip + in the picture */
    hero: buf => put(hero.fill(buf), null, () => { lead = hero; lead.reset(!!(run && run.cr)); }),
    land: (name, g, pics) => put(RIGS[name].fill(g, pics), idle[name], () => { if (name === 'megabot') mega = mech; }),
    /** from here on frames are seen: what comes to the chip waits for its own */
    live(on = true) { live = on; if (!on) for (const j of jobs.splice(0)) { j.go(); if (j.done) j.done(); j.ok(true); } },
    zoneId: () => zoneId,
    /** the screen's own foot (the home bar): the count stays above it */
    foot(px, top = 0) { safeB = px; safeT = top; },
    /** the zone after this one: its painting is made ready */
    next(id) { return world.ready(ZONES[id]); }, skies: () => world.has(), storm: () => world.storm,
    tier(t) { tier = t; sizeScene(); }, dprCap(d) { capDpr = d; if (vw) resize(vw, vh, dpr); },
    ready: () => gates.ready() && labels.ready() && world.skyU.uHave.value > 0,
    /** a new run stands at the line: `n` bots at `x` (units); `pose` = the opening (the hero close up, everybody facing you) */
    reset(r, x = 0, pose = true) {
      const n = r.count; run = r; domeK = hurtN = hurtT = fellN = rainN = 0; zapT = 9; zap.length = 0; foes.clear(); labels.clear();
      army = shownN = toN = fromN = n; spinT = 9; bump = shake = punch = 0; dist = r.y / FP; over = 0; popT = 9; later.length = crunches.length = 0; B.at = 9; B.n = B.v = up = scoreA = redT = tagT = 0; endN = 1; fx.clear(); if (boss) boss.clear(); giant.clear(); prizeT = 9; if (lead) lead.reset(!!r.cr); bots.U.uOff.value = 0; sv.on = false; sv.t = 9; sv.hit = true; sv.e = null; saidT = 9; warn = NONE; gates.clear(); lasers.clear(); quake.clear(); rageAt = wallB = null; sweepT = mowT = 0; target.clear(); goldPop = edgeT = avT = rackK = 0; stormN = -1;
      swarm.stand(n, x); open = pose ? 1 : 0; opening = pose; swarm.face(pose ? 0 : Math.PI, true); bots.U.uRun.value = pose ? 0 : 1; aim(0, x);
    },
    go() { opening = false; swarm.face(Math.PI); },
    /** (P4A) the server's course is laid under the same army: another run at the very same place, nothing starts again */
    swap(r) { run = r; },
    /** what happened in the rules this tick (engine.js's events), as a picture */
    event(e, r) {
      if (boss) boss.event(e);
      if (e.k === 'gate') this.gate(e);
      else if (e.k === 'bossdown') { prizeT = 0; }
      // (his beam took some: they burn where they stood in it)
      else if (e.k === 'scorch') { count(e.from, e.to); army = e.to; lostN = 0; swarm.shrink(e.to, 0, Math.min(60, e.n), e.mega ? BY_FAN : BY_BURN, e.x / FP, e.w / FP); shake = Math.max(shake, 0.6); fx.sparks(16, lastX + (e.x / FP - lastX) * 0.5, 0.6, 0.2, 6, EMBER, { wide: 2.4, up: 5, life: 0.5 }); lostN1(e.n); }
      else if (e.k === 'bank') { B.n = e.n; B.x = e.x; B.v = e.to - e.from; B.at = 0; bump = 0.7; fx.ring(lastX, 0, 9, 0.5, TEAM); }
      // AVALANCHE! (P3E): dust boils up over the horizon for a breath and a half
      else if (e.k === 'avalanche') { avT = 1.5; avLow = false; for (let i = 0; i < 3; i++) { avC[i] = 0.62 * [0.82, 0.8, 0.8][i] + 0.38 * L.haze[i]; avD[i] = avC[i] * 0.72; } shake = Math.max(shake, 0.5); }   // (steel's own dust, in the zone's light)
      // THE FLOOD (P4K): the horizon turns pink from rail to rail · a hit blew a hole: a burst where it landed · who came through takes some (one red number, it adds up) · the last one fell: one big burst, his bots run in, ONE number under the count
      else if (e.k === 'flood') { avT = 1.1; avLow = true; for (let i = 0; i < 3; i++) { avC[i] = 0.8 * FOE.magenta[i] + 0.2 * L.haze[i]; avD[i] = avC[i] * 0.7; } shake = Math.max(shake, 0.4); }
      else if (e.k === 'mow') { const x = e.x / FP, f = Math.max(0.8, e.f / FP); if (time - mowT > 0.05) { mowT = time; fx.sparks(Math.min(6, 2 + (e.n >> 2)), x, 0.7, f, 5.5, FOE.magenta, { wide: 1.2, up: 5, life: 0.42, chunk: 0.24 }); fx.flash(x, 0.7, f, 1.6 + 0.05 * Math.min(20, e.n), FOE.magenta); } }
      else if (e.k === 'swept') { count(e.from, e.to); army = e.to; lostN = 0; if (labels.loss(e.n)) tagT = 1; swarm.shrink(e.to, 0, Math.min(12, e.n), BY_POINT, lastX, 1.2); if (time - sweepT > 0.12) { sweepT = time; crunch(lastX, 0.9, 1.8, Math.min(6, 2 + e.by), 0.25); } }
      else if (e.k === 'floodover') { for (const p of [-3, 0, 3]) fx.sparks(12, p, 0.8, 3.5, 7, FOE.magenta, { wide: 2, up: 7, life: 0.8, chunk: 0.34 }); big(0, 1.2, 3.5, 8, WHITE); fx.ring(0, 3.5, 11, 0.6, FOE.magenta); fx.ring(0, 3.5, 8, 0.7, WHITE); shake = Math.max(shake, 0.9); punch = 1; count(e.from, e.to); army = e.to; swarm.grow(e.to, 0, 3, 0, 3, 5); netAt(e.n); }
      // THE GIANT (P4L): the road breaks open + the pink before him is gone · a foot lands: dust, a shake, what it took is one red number · ice · a piece bursts · he crashes down · he is dead: the biggest burst there is, his bots run in, ONE number under the count
      else if (e.k === 'giant') { for (const p of [-3, 0, 3]) { fx.sparks(12, p, 0.6, 8, 7, FOE.magenta, { wide: 2, up: 7, life: 0.8, chunk: 0.34 }); fx.puffs(5, p, 0.3, 8, 3, DUST, { wide: 2.4, up: 2.4, life: 1, size: 1.9, cold: true }); } fx.ring(0, 8, 11, 0.6, WHITE); shake = Math.max(shake, 1); punch = Math.max(punch, 0.5); }
      else if (e.k === 'stomp') {
        const x = e.sd * 2.25; shake = Math.max(shake, 0.75); fx.puffs(9, x, 0.3, 4.4, 4, DUST, { wide: 3, up: 1.3, life: 0.6, size: 1.4, cold: true }); fx.sparks(10, x, 0.4, 4.4, 8, WHITE, { wide: 2, up: 5, life: 0.5 }); fx.sparks(8, x, 0.5, 4.4, 7, STONE, { wide: 2.4, up: 6, life: 0.7, chunk: 0.4 });
        if (e.n) { count(e.from, e.to); army = e.to; lostN = 0; swarm.shrink(e.to, 0, Math.min(50, e.n), BY_POINT, e.sd * 2.25, 1.4); lostN1(e.n); crunch(lastX, 0.9, 1.6, 8, 0.9); fx.sparks(12, lastX, 0.7, 0.6, 6, TEAM, { wide: 2, up: 6, life: 0.6 }); punch = 1; } else if (e.on) crunch(lastX, 0.9, 1.6, 4, 0.8);
      }
      else if (e.k === 'freeze') { const x = e.x / FP; fx.ring(x, 0, 10, 0.5, BLUE); fx.ring(x, 0, 6, 0.55, WHITE); fx.sparks(18, x, 0.6, 0.2, 7, [0.6, 0.9, 1], { wide: 1.6, up: 6, life: 0.6 }); big(0, 2, 7, 7, [0.6, 0.9, 1]); fx.sparks(18, 0, 3, 7.4, 5, [0.75, 0.95, 1], { wide: 7, up: 5, life: 0.8, chunk: 0.3 }); punch = 1; shake = Math.max(shake, 0.4); }
      else if (e.k === 'piece') { const [x, y, f] = giant.at.piece; fx.flash(x, y, f, 6, WHITE); bigAt = time; fx.ring(x, f, 7, 0.45, WHITE); fx.sparks(14, x, y + 0.3, f, 8, DARK, { wide: 1.6, up: 8, life: 1, chunk: 0.7 }); fx.sparks(18, x, y + 0.3, f, 8, FIRE_C, { wide: 1.4, up: 6, life: 0.7 }); fx.puffs(6, x, y, f, 3, BLAST, { wide: 1.6, up: 2.2, life: 0.5, size: 1.5 }); shake = Math.max(shake, 0.8); punch = Math.max(punch, 0.7); }
      else if (e.k === 'fallen') after(GI.crash * 0.9 / 60, () => { for (const p of [-2.6, 0, 2.6]) fx.puffs(6, p, 0.3, 6.6, 3.6, DUST, { wide: 2.4, up: 2, life: 0.8, size: 1.8, cold: true }); fx.ring(0, 6.6, 11, 0.5, WHITE); shake = Math.max(shake, 1.3); punch = 1; });
      else if (e.k === 'giantdown') { const y = giant.at.y, f = giant.at.f || 7; for (const p of [-1.6, 0, 1.6]) { fx.sparks(12, p, y, f, 9, DARK, { wide: 2, up: 8, life: 1.1, chunk: 0.8 }); fx.sparks(14, p, y, f, 9, FIRE_C, { wide: 2, up: 7, life: 0.8 }); fx.puffs(5, p, y, f, 3.6, BLAST, { wide: 2, up: 2.6, life: 0.6, size: 2 }); } fx.flash(0, y, f, 12, WHITE); bigAt = time; fx.ring(0, f, 12, 0.6, WHITE); fx.ring(0, f, 9, 0.7, FOE.magenta); shake = Math.max(shake, 1.7); punch = 1; count(e.from, e.to); army = e.to; swarm.grow(e.to, 0, 3, 0, f * 0.6, 5); netAt(e.n); }
      else if (e.k === 'stalk') { if (!e.n) return; count(e.from, e.to); army = e.to; swarm.grow(e.to, 0, 2, 0, 4, 5); netAt(e.n); }
      // THE STREAM (P4I): a row of it bursts on his front · a whole group is down: its bots run in. What it took stands red under the count; what it gave stands where the last of it fell (P4I-2), never at his army
      else if (e.k === 'bump') { foes.stream.bump(e); const x = Math.max(lastX - 2.4, Math.min(lastX + 2.4, e.x / FP)); if (e.ward) { fx.sparks(6, x, 0.7, 0.9, 5, TEAM, { wide: 1.2, up: 4, life: 0.4 }); return; } if (!e.n) return; count(e.from, e.to); army = e.to; if (labels.moment(-e.n)) tagT = 1; lostN = 0; swarm.shrink(e.to, 0, Math.min(20, e.n), BY_POINT, x, 1); crunch(x, 0.9, 0.9, Math.min(6, 2 + e.met), Math.min(0.5, 0.2 + 0.03 * e.n)); }
      else if (e.k === 'freed') { foes.stream.freed(e); if (!e.n) return; const f = Math.max(0.5, e.f / FP); count(e.from, e.to); army = e.to; swarm.grow(e.to, e.x / FP, 0.9, 0, f * 0.6, 4); fx.ring(e.x / FP, f, 4.2, 0.4, BLUE); }
      // THE AMBUSH (P4I): the wall stands on the horizon in its own dust · it goes through him · it melted
      else if (e.k === 'ambush') { edgeT = EDGE_S; avT = 0.9; avLow = true; for (let i = 0; i < 3; i++) { avC[i] = 0.8 * FOE.magenta[i] + 0.2 * L.haze[i]; avD[i] = avC[i] * 0.7; } shake = Math.max(shake, 0.6); punch = Math.max(punch, 0.4); }
      else if (e.k === 'smite') { foes.stream.smite({ half: halfWidth(e.from) / FP }); if (!e.n) return; count(e.from, e.to); army = e.to; lostN = 0; swarm.shrink(e.to, 0, Math.min(70, e.n), BY_POINT, lastX, 1.4); lostN1(e.n); crunch(lastX, 1, Math.min(3.4, halfWidth(e.from) / FP), 14, 1.3); fx.sparks(20, lastX, 0.7, 0.9, 6.5, FOE.magenta, { wide: 3.4, up: 5, life: 0.55 }); punch = 1; }
      else if (e.k === 'melted') { foes.stream.melted(); const f = Math.max(1, e.f / FP); for (const p of [-3, 0, 3]) { fx.sparks(12, p, 0.8, f, 7, FOE.magenta, { wide: 2, up: 7, life: 0.8, chunk: 0.34 }); fx.sparks(8, p, 0.8, f, 7, PRIZE, { wide: 2, up: 6, life: 0.6 }); } big(0, 1.2, f, 9, WHITE); fx.ring(0, f, 11, 0.6, PRIZE); fx.ring(0, f, 8, 0.7, WHITE); shake = Math.max(shake, 1); punch = 1; goldPop = 1; count(e.from, e.to); army = e.to; swarm.grow(e.to, 0, 3, 0, f * 0.6, 5); netAt(e.n); }
      // NO WAY BACK (P4J): his army slams into its half · a row of the squad meets it: a right pick rolls over them, a wrong one is THE CLASH · the squad is gone
      else if (e.k === 'fixed') { const d = e.side ? 1 : -1; swarm.kick(2.4); fx.sparks(16, d * 0.45, 0.5, 1.6, 6, WHITE, { wide: 0.3, side: d * 0.7, up: 4, life: 0.4 }); fx.puffs(4, d * 0.5, 0.2, 1.4, 2, DUST, { wide: 0.5, up: 0.7, life: 0.45, size: 0.8, cold: true }); shake = Math.max(shake, 0.6); punch = Math.max(punch, 0.35); }
      else if (e.k === 'clash') {
        const x = Math.max(-3.6, Math.min(3.6, e.x / FP)), k = e.n / Math.max(1, e.from); if (!e.n) { fx.sparks(10, x, 0.8, 0.9, 5, TEAM, { wide: 2, up: 4, life: 0.4 }); return; } count(e.from, e.to); army = e.to; lostN = 0; if (labels.moment(-e.n)) tagT = 1; swarm.shrink(e.to, 0, Math.min(40, e.n), BY_POINT, x, 1.2);
        crunch(x, 0.9, 1.7, Math.min(12, 4 + e.met), 0.25); fx.sparks(Math.min(16, 5 + e.met), x, 0.7, 0.9, 5.5, FOE.magenta, { wide: 2.8, up: 4.6, life: 0.5 }); shake = Math.max(shake, Math.min(1.3, 0.25 + 9 * k)); if (k > 0.04) punch = Math.max(punch, 0.8);
      }
      else if (e.k === 'broke') { const hard = e.n * 7 > e.c; if (hard) fx.ring(lastX, 1, 6, 0.45, FOE.magenta); else shake = Math.max(shake, 0.35); }
      else if (e.k === 'rampage') { fx.ring(lastX, 0, 11, 0.55, PRIZE); fx.ring(lastX, 0, 8, 0.6, WHITE); fx.sparks(26, lastX, 1, 0.2, 6, PRIZE, { wide: 2.4, up: 6, life: 0.7 }); big(lastX, 1.2, 0.3, 6, PRIZE); punch = 1; bump = 1; goldPop = 1; swarm.kick(5); }
      // A SHOT ON THE DOOR: it rings + sparks off, it never hurts him
      else if (e.k === 'clang') { if (time - clangT > 0.055) { clangT = time; const T = r.things.find(q => q.id === e.id); if (T) { foes.spot(T, dist, A3); fx.sparks(4, A3[0] + T.dr * 0.85, 1.3, A3[2] - 1.5, 7, WHITE, { wide: 0.9, up: 3, life: 0.26 }); } } }
      // THE GROUND SLAM lands (tuning.js#WAVES[1]) · a wave of missiles starts
      else if (e.k === 'wave') { if (e.wp === 1) { quake.hit(lastX, dist); shake = Math.max(shake, 1.75); punch = 1; big(lastX, 0.3, 1.9, 4.4, WHITE); fx.ring(lastX, 1, 10, 0.42, WHITE); fx.ring(lastX, 1, 7, 0.5, TEAM); fx.puffs(16, lastX, 0.3, 0.8, 5.6, DUST, { wide: 2.6, up: 1.6, life: 0.7, size: 1.35, cold: true }); fx.sparks(14, lastX, 0.4, 1.1, 8, PLATE, { wide: 2, up: 7, life: 0.8, chunk: 0.42 }); fx.sparks(16, lastX, 0.4, 1.1, 9, SPARK, { wide: 2, up: 5, life: 0.5 }); } }
      else if (e.k === 'dock') { if (e.ride) ship.warpTo(ZONES[e.zone]); }
      // THE CRACK: one red flash at the screen's edges, his four plates fly off (the world stands still for 0.15 s: stage.js)
      else if (e.k === 'crack') { const s = e.x != null && Math.abs(e.x / FP - lastX) > 0.05 ? Math.sign(lastX - e.x / FP) : 0; shake = Math.max(shake, 1.3); punch = 1; if (lead) lead.crack(s); fx.sparks(16, lastX, 1.1, 0.1, 6, WHITE, { wide: 0.8, up: 5, life: 0.5 }); fx.puffs(5, lastX, 0.8, 0, 1.6, SMOKE, { wide: 0.8, up: 1.6, life: 0.7, size: 0.8, cold: true }); fx.ring(lastX, 0, 5, 0.4, RED); }
      // THE ARMY SAVES YOU (P4B): what came at him still stands there; the bots leap before him (frame → blow) — no red, no plates, no dome
      else if (e.k === 'save') { sv.on = true; sv.t = saidT = 0; sv.hit = false; sv.e = e; hurtN = 0; labels.cost(0); if (e.gone.length) foes.hold(e.kind, e.gone.map(x => x / FP), Math.max(0, e.f / FP), dist, e.kind === ROCK && e.gone.length > 1 ? 1 : 0); swarm.wall(); if (lead) lead.brace(); fx.ring(lastX, 0, -8, 0.2, SAVE_C); }
      // THE REPAIR: the plates snap back one by one, then one white flash (showLeader)
      else if (e.k === 'repair') { if (lead) lead.repair(); fx.ring(lastX, 0, -5, 0.35, WHITE); }
      else if (e.k === 'burst') { const x = e.x / FP, f = Math.max(0.5, e.f / FP); if (e.kind === ROCK) rubble(x, f, 22, 0); else if (e.kind === STEEL) scrap(x, f, 9); else fx.sparks(2, x, 0.6, f, 4, e.kind === ROGUES ? FOE.magenta : FOE.green, { wide: 1.4, up: 4, life: 0.45 }); }
      else if (e.k === 'flip') { const gx = (e.side ? 1 : -1) * GATE.mid, gf = Math.max(0, rowY(e.i) - dist); gates.flip(e.i, e.side, time); fx.ring(gx, gf, 6, 0.45, BLUE); fx.sparks(16, gx, 1.6, gf, 5, WHITE, { wide: 3.4, up: 4, life: 0.4 }); }
      else if (e.k === 'zap') { zap.length = 0; zap.push(...e.ids); zapT = 0; fx.strike(); }
      else if (e.k === 'lock') { fx.ring(e.x / FP, 0, -7, 0.22, WHITE); punch = Math.max(punch, 0.25); }
      else if (e.k === 'roar') { fx.ring(e.x / FP, e.f / FP, 7, 0.4, FOE.orange); shake = Math.max(shake, 0.7); fx.puffs(4, e.x / FP, 0.2, e.f / FP, 2.2, DUST, { wide: 1.8, up: 0.8, life: 0.6, size: 0.9, cold: true }); }
      else if (e.k === 'charge') { fx.puffs(6, e.x / FP, 0.2, e.f / FP, 2.6, DUST, { wide: 2, up: 1, life: 0.6, size: 1, cold: true }); shake = Math.max(shake, 0.4); }
      // HIS CRASH INTO THE RAIL: sparks + splinters of it, dust, the road jumps
      else if (e.k === 'slam') { const d = e.x > 0 ? 1 : -1, f = e.f / FP; fx.sparks(22, d * 4.3, 0.9, f, 7, [1, 0.8, 0.45], { wide: 1.2, side: -d * 0.5, up: 5.5, life: 0.6 }); fx.sparks(9, d * 4.4, 0.8, f, 5, PLATE, { wide: 1.6, up: 6, life: 0.8, chunk: 0.38 }); fx.puffs(7, d * 3.8, 0.4, f, 2.4, DUST, { wide: 1.8, up: 1.4, life: 0.8, size: 1.2, cold: true }); fx.ring(d * 3.6, f, 6.5, 0.4, FOE.orange); big(d * 4.2, 1, f, 4.5, WHITE); if (e.door) fx.sparks(16, d * 3.4, 2, f - 0.6, 7, WHITE, { wide: 1.6, up: 5, life: 0.45 }); shake = Math.max(shake, 1.15); punch = Math.max(punch, 0.5); }
      // THE WALL after a right pick (P4A): what is left of it breaks up beside the army and falls away outward — nobody is taken, nothing is red
      else if (e.k === 'aside') { const x = e.x / FP, f = Math.max(0.6, e.f / FP - 0.4), d = x > lastX ? 1 : -1; rubble(x, f, 14, 0); fx.sparks(9, x, 0.8, f, 7, STONE, { wide: 0.8, side: d * 1.3, up: 4.4, life: 0.8, chunk: 0.5 }); shake = Math.max(shake, 0.4); }
      // his plates fly off · an arm goes
      else if (e.k === 'part') { foes.spot({ id: e.id, k: BRUTE, x: e.x, y: e.f + r.y }, dist, A3); const [x, , f] = A3; fx.sparks(e.n > 1 ? 9 : 14, x, 2.4, f, 6.5, FOE.orange, { wide: 2.8, up: 6.5, life: 0.95, chunk: e.n > 1 ? 0.5 : 0.62 }); fx.sparks(8, x, 2, f, 6, [0.26, 0.28, 0.34], { wide: 2.4, up: 5.5, life: 0.8, chunk: 0.34 }); fx.sparks(14, x, 2.1, f, 7, WHITE, { wide: 2.2, up: 4.5, life: 0.45 }); fx.flash(x, 2, f, 4, FIRE_C); shake = Math.max(shake, 0.4); }
      else if (e.k === 'trade' || e.k === 'lift' || e.k === 'blast' || e.k === 'trample' || e.k === 'crash') {
        // (it hit nobody, P4G: a white burst, dust + the burnt road where he was)
        if (e.k === 'blast') { target.scorch(e.ax / FP, dist); if (e.n < 1) { fx.ring(e.ax / FP, 0, 7.5, 0.5, WHITE); fx.sparks(18, e.ax / FP, 0.4, 0, 8, WHITE, { wide: 0.8, up: 6, life: 0.5 }); fx.puffs(5, e.ax / FP, 0.3, 0, 3, DUST, { wide: 1.8, up: 1.8, life: 0.8, size: 1.3, cold: true }); } }
        if (e.k === 'blast') { const bx = e.ax / FP; big(bx, 0.8, 0.1, 6.5, [0.3, 1, 0.35]); fx.puffs(7, bx, 0.5, 0.1, 3, [0.1, 0.72, 0.16], { wide: 1.6, up: 2.6, life: 0.5, size: 1.5, cold: true }); fx.ring(bx, 0, 6.4, 0.45, FOE.green); fx.ring(bx, 0, 3.6, 0.5, WHITE); fx.sparks(24, bx, 0.5, 0.1, 7, FOE.green, { wide: 1.4, up: 6.5, life: 0.6 }); fx.puffs(5, bx, 0.4, 0.1, 2.4, [0.55, 1, 0.5], { wide: 1.6, up: 2, life: 0.45, size: 1.25 }); fx.puffs(5, bx, 0.6, 0.2, 2, SMOKE, { wide: 1.8, up: 2.2, life: 0.8, size: 1, cold: true }); shake = Math.max(shake, 1); punch = Math.max(punch, 0.5); }
        if (e.k === 'trample') { fx.puffs(6, e.x / FP, 0.3, 1, 2.6, DUST, { wide: 2.4, up: 1.4, life: 0.6, size: 1.1, cold: true }); fx.sparks(12, e.x / FP, 0.6, 0.8, 6, FOE.orange, { wide: 2.4, up: 5, life: 0.5 }); shake = Math.max(shake, 1.1); }
        if (e.k === 'crash') { const cx = e.x / FP, f = Math.max(0.6, e.f / FP - 0.6); shake = Math.max(shake, 0.8);   // (one that rolls on through them only loses chips: it is still coming at HIM)
          if (e.on) fx.sparks(10, cx, 0.4, f, 5, e.kind === STEEL ? PLATE : DUST, { wide: 1.9, up: 4, life: 0.5 }); else if (e.kind === STEEL) scrap(cx, f, 7); else rubble(cx, f, 26, 0); }
        if (e.from <= e.to) return; if (e.k === 'crash' || e.k === 'blast' || e.k === 'trample') lostN1(e.from - e.to);
        if (e.k === 'trade' || e.k === 'lift') { hurtN += e.from - e.to; hurt = e; } else { drip(e.to); lostN = 0; swarm.shrink(e.to, 0, Math.min(50, e.from - e.to), BY_POINT, (e.k === 'blast' ? e.ax : e.x) / FP, e.k === 'blast' ? 0 : 1.2); }
      } else if (e.k === 'down' && (e.kind === UFO || e.kind === BRUTE)) {
        // THE HUNTERS FALL FIRST — the ship spins on to the road, the bruiser drops to his knees — then they burst, and every bot in them rains down (MEGA BOT waits for nobody)
        const ufo = e.kind === UFO, fly = !ufo && e.wave === 1, wait = fly ? 0.55 : isMega(r) ? 0 : ufo ? 0.42 : 0.4, p = foes.fall(e.id, e.kind, fly ? 0.9 : wait || 0.01, dist, fly ? 1 : 0), n = e.n, y0 = dist; if (p) { A3[0] = p[0]; A3[1] = p[1]; A3[2] = p[2]; } else foes.spot({ id: e.id, k: e.kind, x: e.x, y: e.f + r.y }, dist, A3);
        const x0 = A3[0], h0 = A3[1], f0 = A3[2], c = ufo ? FOE.green : FOE.orange; if (isMega(r)) big(x0, ufo ? h0 : 1.6, f0, 4.6, WHITE); else fx.flash(x0, ufo ? h0 : 1.6, f0, 4.6, WHITE); fx.sparks(14, x0, ufo ? h0 : 1.8, f0, 6, c, { wide: 1.6, up: 4, life: 0.5 });
        const burst = () => {
          const x = ufo && wait ? x0 + (x0 > 0 ? -0.8 : 0.8) : fly ? x0 + (x0 > 0 ? 2.4 : -2.4) : x0, f = Math.max(0.6, f0 - (wait ? (dist - y0) * 0.6 : 0)), y = 0.9; big(x, y + 0.3, f, 7.5, WHITE); fx.ring(x, f, 7, 0.5, c); fx.ring(x, f, 4.4, 0.5, WHITE);
          fx.sparks(16, x, y, f, 7, ufo ? [0.1, 0.12, 0.14] : FOE.orange, { wide: 1.8, up: 7, life: 0.95, chunk: 0.55 }); fx.sparks(9, x, y, f, 6, ufo ? FOE.green : [0.26, 0.28, 0.34], { wide: 1.6, up: 6, life: 0.85, chunk: 0.34 }); fx.sparks(26, x, y, f, 7, c, { wide: 1.4, up: 6, life: 0.7 }); fx.puffs(6, x, y, f, 2.6, ufo ? [0.55, 1, 0.5] : BLAST, { wide: 1.6, up: 2, life: 0.5, size: 1.3 }); shake = Math.max(shake, 0.8); punch = Math.max(punch, 0.4);
          if (e.rain) rained(e, x, f); else if (n) { const to = run.count; count(0, to); army = to; bump = 1; swarm.grow(to, x, 1.5, Math.min(60, n) >> 1, f * 0.7, 5); netAt(n); }
        };
        if (wait) after(wait, burst); else burst(); return;
      } else if (e.k === 'down') {
        foes.spot({ id: e.id, k: e.kind, x: e.x, y: e.f + r.y }, dist, A3);
        // (THE SLAM: rocks + jelly are thrown off the road whole)
        if (e.wave === 1 && (e.kind === ROCK || e.kind === BLOB)) { foes.fling(e.kind, A3[0], A3[2], dist, e.kind === ROCK ? 1 : 5, e.gold); fx.puffs(4, A3[0], 0.3, A3[2], 2.4, DUST, { wide: 1.8, up: 1.4, life: 0.5, size: 1.1, cold: true }); fx.sparks(7, A3[0], 0.5, A3[2], 6, e.kind === BLOB ? FOE.green : e.gold ? PRIZE : STONE, { wide: 1.6, up: 6, life: 0.6, chunk: 0.3 }); if (e.rain) rained(e, A3[0], A3[2]); else if (e.n) { count(e.from, e.to); army = e.to; swarm.grow(e.to, A3[0], 1.3, 0, A3[2] * 0.5, 4); rainN += e.n; } return; }
        if (e.kind === ROCK && e.through) { hole(A3[0], A3[2]); if (e.rain) rained(e, A3[0], A3[2]); return; }
        if (e.kind === ROCK) { rubble(A3[0], A3[2], 26, e.gold); if (!isMega(r)) fx.flash(A3[0], 0.9, A3[2], 3.4, WHITE); else big(A3[0], 0.9, A3[2], 4.5, WHITE); fx.ring(A3[0], A3[2], 4.4, 0.4, e.gold ? PRIZE : WHITE); shake = Math.max(shake, 0.35); if (e.rain) rained(e, A3[0], A3[2]); return; }
        const [x, y, f] = A3, k = e.kind, c = k === ROGUES ? FOE.magenta : k === POD ? TEAM : FOE.green;
        fx.sparks(14, x, y, f, 4, c, { wide: 1.2, up: 5, life: 0.7 }); if (isMega(r)) big(x, y, f, 4.5, WHITE); else fx.flash(x, y, f, 4, c); if (k === BLOB && !isMega(r)) { big(x, y, f, 3.4, WHITE); fx.ring(x, f, 5, 0.35, c); fx.sparks(12, x, 0.5, f, 6.5, c, { wide: 2, up: 6, life: 0.6, chunk: 0.3 }); fx.puffs(4, x, 0.5, f, 2.4, [0.3, 0.95, 0.35], { wide: 1.6, up: 1.6, life: 0.4, size: 1.1 }); } if (isMega(r)) { fx.sparks(8, x, y, f, 8, c, { wide: 1.6, up: 5, life: 0.55, chunk: 0.28 }); fx.puffs(4, x, y, f, 2.2, BLAST, { wide: 1.2, up: 1.8, life: 0.5, size: 1.1 }); }
        if (e.n) { count(e.from, e.to); army = e.to; const born = bodiesOf(e.to) - bodiesOf(e.from); swarm.grow(e.to, x, 1.3, Math.max(0, Math.min(50, e.n) - born), f * 0.5, 4); if (isMega(r)) rainN += e.n; else popAt(e.n, x, 1.2, f * 0.6); }
      } else if (e.k === 'stray') { count(e.from, e.to); bump = 0.6; army = e.to; swarm.grow(e.to, e.x / FP, 0.5, 0, e.f / FP); popAt(e.n, e.x / FP * 0.92, 1, e.f / FP); }
      else if (e.k === 'mega') { popT = 0; fx.flash(lastX, 1.6, 0, 9, WHITE); fx.ring(lastX, 0, 9, 0.45, TEAM); shake = Math.max(shake, 1); punch = 1; }
      else if (e.k === 'unmega') { swarm.burst(); fx.flash(lastX, 1.4, 0.3, 9, WHITE); fx.ring(lastX, 0, MG.wave / FP * 2, 0.55, TEAM); fx.ring(lastX, 0, 9, 0.6, WHITE); fx.sparks(30, lastX, 1.2, 0, 7, SPARK, { wide: 1.6, up: 6, life: 0.7 }); shake = 1; punch = 1; }
      else if (e.k === 'crush') {
        // MEGA BOT: whatever he touches goes whole, in pieces — and gray steel, that nothing else can touch, most of all
        const cut = !!e.cut, cx = e.x / FP, f = cut ? Math.max(0.6, e.f / FP) : Math.max(0.4, Math.min(1.6, e.f / FP)), c = e.kind === ROGUES ? FOE.magenta : FOE.green;
        if (e.kind === STEEL && e.cut === 2) { foes.fling(STEEL, cx, f, dist); fx.sparks(9, cx, 0.8, f, 7, SEAM, { wide: 1.4, up: 6, life: 0.5, chunk: 0.28 }); fx.puffs(3, cx, 0.3, f, 2.4, DUST, { wide: 1.6, up: 1.6, life: 0.5, size: 1.1, cold: true }); big(cx, 1.1, f, 5, WHITE); }
        else if (e.kind === STEEL) { scrap(cx, f, 13, 1); fx.puffs(5, cx, 0.8, f, 2.6, BLAST, { wide: 1.4, up: 2, life: 0.55, size: 1.3 }); big(cx, 1.1, f, 6, WHITE); fx.ring(cx, f, 6.5, 0.4, WHITE); if (!cut) fx.ring(lastX, 0, 9, 0.5, TEAM); shake = Math.max(shake, cut ? 0.7 : 1.25); punch = Math.max(punch, cut ? 0.3 : 0.9); }
        else if (e.kind === ROCK) { rubble(cx, f, 24, 0); shake = Math.max(shake, 0.6); }
        else if (e.whole) { fx.sparks(12, cx * 0.7 + lastX * 0.3, 0.7, f, 6.5, c, { wide: 2.4, up: 6, life: 0.55, chunk: 0.3 }); fx.sparks(12, cx * 0.7 + lastX * 0.3, 0.6, f, 7, c, { wide: 2.4, up: 6, life: 0.6 }); if (big(cx * 0.5 + lastX * 0.5, 0.9, f, 6, WHITE)) fx.ring(lastX, f, 6.5, 0.4, c); shake = Math.max(shake, 0.6); punch = Math.max(punch, 0.35); }
        else fx.sparks(3, lastX + (cx - lastX) * 0.3, 0.5, f, 5, c, { wide: 1.6, up: 5, life: 0.5 });
        if (e.rain) rained(e, cx, f);
      }
      else if (e.k === 'slice') {
        const gx = e.x / FP, w = e.w / FP, n = Math.min(60, e.n); count(e.from, e.to); army = e.to; lostN = 0; swarm.shrink(e.to, 0, n, BY_CUT, gx, w);
        for (const p of [-1, 1]) if (p < 0 ? lastX - gx < 0.4 : lastX - gx > -0.4) fx.sparks(e.n > 12 ? 18 : 8, gx + p * (w + 0.7), 0.7, 0.2, 5, RED, { wide: 1.4, side: p, up: 5, life: 0.55 }); shake = Math.max(shake, 0.5);
        lostN1(e.n);
      } else if (e.k === 'clean') { const gx = e.x / FP, w = e.w / FP; for (const p of [-1, 1]) fx.sparks(6, gx + p * w, 1.2, 0.2, 3, SPARK, { up: 4, life: 0.45 }); }
      else if (e.k === 'special') { fx.ring(e.x / FP, e.f / FP, 5, 0.45, TEAM); fx.flash(e.x / FP, 1, e.f / FP, 5, TEAM); punch = Math.max(punch, 0.5); spBump = 1; }
      else if (e.k === 'volley') {
        for (let i = 0; i < 3; i++) {
          const sky = e.ids[i] === HIM && boss, hq = e.ids[i] === MANY ? floodAt(r) : null, T = e.ids.length && !sky && hq === null ? r.things.find(q => q.id === e.ids[i]) : null, x0 = lastX + (i - 1) * Math.min(1.6, halfWidth(r.count) / FP * 0.6);
          if (T) foes.spot(T, dist, A3); else if (pinkAt(e.ids[i], A3, i - 1)) { /* there */ } else if (hq !== null) { A3[0] = lastX + (i - 1) * 1.5; A3[1] = 0.4; A3[2] = hq / FP; } else if (sky) { A3[0] = S3[0]; A3[1] = S3[1]; A3[2] = SKY_F; } else { A3[0] = lastX + (i - 1) * 1.6; A3[1] = 0.3; A3[2] = 14; }
          fx.rocket(x0, 0.6, A3[0] + (i - 1) * 0.5, A3[1], Math.max(1, A3[2] - RK.fly * 0.12), RK.fly / 60, (i - 1) * 0.9);
        }
      } else if (e.k === 'boom' && !e.him) { const f = e.f / FP; fx.flash(e.x / FP, 0.8, f, 5.4, FIRE_C); fx.ring(e.x / FP, f, 5.2, 0.35, FIRE_C); fx.sparks(9, e.x / FP, 0.6, f, 5, FIRE_C, { wide: 1.4, up: 4, life: 0.5 }); shake = Math.max(shake, 0.25); }
    },
    /** a pair was passed: the gate pops, the bots come or go, the count spins */
    gate(ev) {
      if (ev.rg > ev.was) goldPop = 1;
      const gx = (ev.side ? 1 : -1) * GATE.mid, good = isGood(ev.op), col = good ? BLUE : RED, burst = ev.op === MUL, side = ev.side ? 1 : -1;
      if (ev.row && ev.end) fellN = 1; if (fellN) gates.fall(ev.row.l, ev.row.r, ev.row.y, ev.side, time, ev.i, ev.miss > 0); else if (ev.row) gates.passed(ev.row.l, ev.row.r, ev.row.y, ev.side, time, ev.i);
      // ("+15 MORE": small + white, on the side that was missed)
      if (ev.miss > 0 && !ev.end) { spotPx(-gx, 1.7, 3.2, E2); labels.more(ev.miss, Math.max(86, Math.min(vw - 86, E2[0])), E2[1]); }
      if (ev.op === GUN) { fx.flash(gx, 1.4, 0.2, 8, WHITE); fx.ring(lastX, 0, 9, 0.5, PRIZE); fx.ring(lastX, 0, 6, 0.55, WHITE); fx.sparks(26, gx, 0.9, 0.2, 5, PRIZE, { wide: 3.6, up: 5 }); punch = 1; shake = 0.6; swarm.kick(4); return; }
      army = ev.to; count(ev.from, ev.to); lostN = 0;
      if (good) {
        // (at the top of the count — MAX — a × still bursts: the crowd that joins is only seen)
        const born = bodiesOf(ev.to) - bodiesOf(ev.from), spray = Math.max(0, Math.min(burst ? 130 : 60, ev.to > ev.from ? ev.to - ev.from : 130) - born);
        swarm.grow(ev.to, gx, GATE.half * 0.8, spray);
        fx.sparks(burst ? 26 : 12, gx, 0.8, 0.2, burst ? 6.5 : 4, SPARK, { wide: 3.6, up: burst ? 6 : 4.4, life: burst ? 0.75 : 0.55 });
        // (the shockwave is the ARMY's: from its own middle — the gate only throws the sparks)
        if (burst) { swarm.kick(7.5); fx.ring(lastX, 0, 12, 0.5, SPARK); fx.ring(lastX, 0, 8.5, 0.6, WHITE); fx.flash(gx, 1.3, 0.2, 6, SPARK); shake = 1; punch = 1; } else fx.ring(lastX, 0, 7, 0.4, SPARK);
      } else {
        swarm.shrink(ev.to, side, Math.min(70, Math.max(0, ev.from - ev.to))); if (!ev.end) lostN1(ev.from - ev.to);
        // (the better of two reds: some go, and it was right — a blue ring, no jolt)
        if (ev.best) { fx.ring(lastX, 0, 8, 0.45, SPARK); fx.sparks(10, gx, 0.9, 0.2, 4, SPARK, { wide: 3.4, up: 4.4 }); return; }
        fx.sparks(26, gx, 0.9, 0.2, 5, col, { wide: 3.4, side, up: 4.4 }); shake = Math.max(shake, 0.7);
      }
    },
    /** THE END: he breaks apart, away from what hit him; the drones he still had power down where they stand. The count says how many — 0 only when nobody is left */
    out(e) { if (sv.on && !sv.hit) blow(); sv.on = false; over = 0.0001; endN = e.left > 0 ? run.count : 0; if (!e.left) count(1, 0); redT = 1; shake = Math.max(shake, 1.4); punch = 1; if (lead) lead.end(e.x != null && Math.abs(e.x / FP - lastX) > 0.05 ? Math.sign(lastX - e.x / FP) : 0); fx.flash(lastX, 0.9, 0.1, 4.2, WHITE); fx.ring(lastX, 0, 8, 0.5, WHITE); fx.sparks(22, lastX, 0.9, 0, 7, SPARK, { wide: 0.7, up: 6, life: 0.7 }); fx.puffs(8, lastX, 0.7, 0, 2.4, SMOKE, { wide: 0.9, up: 1.8, life: 0.9, size: 1 }); },
    /** ONE FRAME: `s` = { y, x, ask, dt, run, a } — the distance + the centre + where the thumb asks it to be (units), the seconds since the last, 1 while it rolls */
    frame(s) {
      const dt = s.dt, roll = Math.max(0, s.y - dist), jump = roll > 3; time += dt; lastRoll = jump ? 0 : roll; dist = s.y; lastX = s.x; S.uTime.value = time;
      if (!opening && open > 0) open = Math.max(0, open - dt / OPEN_S);
      if (over > 0) over += dt; for (let i = later.length - 1; i >= 0; i--) if ((later[i].t -= s.run ? dt : 0) <= 0) { const q = later[i]; later.splice(i, 1); if (over === 0) q.fn(); }
      const o = openAt(); bots.U.uRun.value = s.run ? 1 - o * 0.7 : 0; bots.U.uOff.value = over > 0 ? Math.min(1, over * 2.6) : 0; redT = Math.max(0, redT - dt * 3.2); tagT = Math.max(0, tagT - dt * 3.4);
      // (he + the drones blink softly while nothing can touch them)
      const blink = run.sf > 0 && over === 0 ? 0.32 * (0.5 - 0.5 * Math.cos(time * 13)) * Math.min(1, run.sf / 20) : 0; bots.U.uWhite.value = blink * 0.45;   // (they less than he: on a bright road a pale crowd is hard to see)
      shake = Math.max(0, shake - dt * 3.4); punch = Math.max(0, punch - dt * 2.6);
      // THE STOP: how far into it this frame is
      const dk = run.dk ? (run.dk - 1 + (s.a || 0)) / 60 : 0, P = run.dk && over === 0 ? poseOf(dk, run.dl === DOCK.ride, pose) : null; up = P ? P.lift : 0; UP[0] = s.x * 0.7; UP[1] = HOVER.y - 0.3; UP[2] = HOVER.f;
      ship.frame(P, s.x, Math.min(4.4, halfWidth(Math.max(1, run.count)) / FP + 0.7), halfLength(Math.max(1, run.count)) / FP + 0.9, time, aspect);
      const him = isMega(run) && run.count > 0, g0 = run.sp === MEGA || run.mk > 0 ? Math.max(0, Math.min(1, run.mk / 1000)) : 0; swarm.gather(g0 * g0 * (3 - 2 * g0), him && !!mega);
      // (P4K: the picture's concrete: from the big block to its end, and it stays an edge for whoever is still beside it when the rules are done with it)
      { const B = run.nb; if (B) wallB = { i: B.i, y: (B.y - BAR.front0) / FP, e: B.e / FP, sd: B.sd }; else if (wallB && (!wallB.sd || wallB.e - s.y < -KEEP)) wallB = null; const w = BAR.half / FP, R = LANE_HALF / FP; if (wallB) swarm.road(edgeL(run) / FP, edgeR(run) / FP, wallB.y - s.y, wallB.e - s.y, wallB.sd, !B || run.y > B.y ? w : 0, BLOCK.half, BLOCK.long); else swarm.road(-R, R); }
      const steps = dt > 0.024 ? 2 : 1, h = dt / steps;
      for (let i = 0; i < steps; i++) swarm.step(h, s.x, (s.ask - s.x) / 1.6, lastRoll / steps, time);
      // (the losses to a crowd or a beam: ten times a second, however many a tick)
      if (sv.on) saving(s.real == null ? dt : s.real); if (sv.on && run.boss && run.boss.lz === 2 && over === 0 && (spray += s.real == null ? dt : s.real) > 0.045) { spray = 0; for (const p of [-1, 1]) fx.sparks(3, lastX + p * 0.9, 1.9, 2.1, 7, SPARK, { wide: 0.9, side: p * 1.6, up: 3.4, life: 0.34 }); fx.sparks(2, lastX, 2.3, 2, 6, WHITE, { wide: 1.8, up: 4.4, life: 0.3 }); } if (danger) { if (s.run) danger.frame(s.real == null ? dt : s.real); warn = over > 0 ? NONE : danger.shown(); bump = Math.max(bump, 0.8 * danger.flash()); }
      hurtT += dt; crunching(dt); if (run.am === 1 && over === 0) goldPop = Math.max(goldPop, 0.5 + 0.4 * Math.sin(time * 5));   // (THE AMBUSH: the frame is full + glows gold until the ship brings the gun)
      if (hurtN && (hurtT >= LOSS_S || !s.run)) { const bm = hurt.k === 'lift'; if (!bm && hurt.kind === ROGUES) crunch(hurt.x / FP, Math.min(hurt.f, 1500) / FP, 1.6, Math.min(9, 3 + hurtN), Math.min(0.7, 0.3 + 0.02 * hurtN)); drip(run.count); lostN = 0; lostN1(hurtN); swarm.shrink(run.count, 0, Math.min(8, hurtN), bm ? BY_BEAM : BY_POINT, hurt.x / FP, bm ? 0.3 : Math.min(hurt.f, halfLength(run.count)) / FP); if (!bm) shake = Math.max(shake, 0.22); hurtN = 0; hurtT = 0; }
      rageAt = raging(run) && over === 0 ? aimOf(run) : null; if (rageAt && rageAt.k === COLOSSUS) { if (!pinkAt(STOMPER, R3)) rageAt = null; } else if (rageAt) { foes.spot(rageAt, dist, R3); if (rageAt.k === FLOOD || rageAt.k === AMBUSH) { R3[0] = 3.7 * Math.sin(time * 4.6); if (rageAt.k === FLOOD) { const c = laneAt(R3[0] * FP), f = floodAt(run, c, c); if (f !== null) R3[2] = f / FP; } } else if (rageAt.k === STREAM || rageAt.k === PACK) R3[0] += rageAt.w / FP * 0.8 * Math.sin(time * 23); }   // (RAMPAGE sweeps THE FLOOD from side to side)
      wallOn = over === 0 && !him ? wallShot(run) : undefined; goldPop = Math.max(0, goldPop - dt * 2.6);
      if (s.run && open < 0.35 && run.m && !him && g0 < 0.6) swarm.fire(dt, raging(run) ? MINIGUN : gunOf(run), run.m, hitAt);
      if (avT > 0 && !s.skip) { avT -= dt; avK += dt; while (avK > 0.035) { avK -= 0.035; if (avLow) { if (rand() < 0.75) fx.puffs(1, 0, 0, 41.5, 0.9, avC, { wide: 7.5, up: 0.45, life: 0.9, size: 2.5, cold: true }); continue; } fx.puffs(2, 0, 0.1, 43, 1.6, avC, { wide: 13, up: 2.6, life: 1.15, size: 4.4, cold: true }); fx.puffs(1, 0, 0, 40, 1.2, avD, { wide: 11, up: 1.5, life: 0.9, size: 3.2, cold: true }); } }
      army1.x = s.x; army1.half = halfWidth(run.count) / FP; army1.kin = swarm.kin();
      lasers.frame(run, s.y, s.a || 0, time, 1);   // (whatever ended him stays in view)
      foes.group.visible = foes.glow.visible = !fellN; labels.begin(); target.begin(); if (!fellN && !cardOn) { zapped.k = zapT < ZAP_S && run.sp === ARC ? 1 - 0.55 * zapT / ZAP_S : 0; foes.frame(run, s.y, dt, time, s.a || 0, spotPx, army1, strays, 1, zapped); if (army1.stomp) { army1.stomp = 0; shake = Math.max(shake, 0.2); } }
      bots.done(swarm.write(0, !!lead, strays, up, UP));
      const R = swarm.reach(); showSpecials(dt, s, R);
      showMega(dt, s, him); showLeader(dt, s, o, him, g0, blink);
      if (run.mini > 0 && !him && over === 0 && o < 0.3 && up === 0) { const n = Math.max(1, run.count), t = run.mini / MINI_TICKS; fx.timer(s.x, 0, Math.min(4.4, halfWidth(n) / FP + 0.55), halfLength(n) / FP + 0.6, t, run.mini < 120 ? 0.6 + 0.4 * Math.sin(time * 14) : 0.95); }
      target.end(dt, s.y); if (fellN || cardOn) target.mesh.visible = false;
      fx.frame(dt, lastRoll, s.x, Math.min(R[0], 4.4), s.run ? (1 - o) * Math.min(1, Math.max(0, (army - 2) / 8)) : 0);
      aim(Math.min(dt, 0.05), s.x);
      fx.him(s.x, inBeam() ? HIM_R / 390 * Math.min(11.6, Z[0]) : 0); if (boss) { boss.shield(sv.e && over === 0 && run.boss && (sv.on || (run.sf > 0 && run.boss.lz === 2)) ? lastX : null); boss.frame(run, s.a || 0, dt, cam, world.skyU.uTop.value, world.skyU, spotPx, labels, s.x, over === 0); shake = Math.max(shake, boss.shake()); const q = boss.aim(), row = nextRow(run), shutT = over === 0 && !!s.run && atShutters(run) && !isMega(run), k = boss.knock(shutT); skyT = shutT || (!!q && over === 0 && fighting(run) && !!targetOf(run) && !(row && isLit(run, row))); skyF = SKY_F; if (skyT) skyAt(shutT ? k[0] : q[0], shutT ? k[1] : q[1]); }
      giant.frame(run, s.y, s.a || 0, dt, time, spotPx, s.x, reduced); giant.group.visible = giant.glow.visible = !cardOn && !fellN; { const G = giant.at, gn = G.on && over === 0 ? giantNum(run) : 0; if (gn) { spotPx(G.piece[0], G.piece[1] + G.above, G.piece[2], E2); labels.num(gn, Math.max(36, Math.min(vw - 36, E2[0])), E2[1], 30, INK_RED); } if (G.on && over === 0 && aimed(run) && !him) { skyT = true; for (let j = 0; j < 3; j++) S3[j] = G.piece[j]; skyF = G.piece[2]; if (s.run && time - chopT > 0.06) { chopT = time; fx.sparks(3, S3[0], S3[1], S3[2] - 0.4, 6, WHITE, { wide: 0.8, up: 4, life: 0.3 }); } } }
      world.frame(dist, X[0], time, over > 0); gates.frame(run.rows, s.y, time, run.boss && run.boss.ph < DYING ? (run.boss.ph ? 23.6 : 23.6 * Math.max(0, (run.boss.t - 128) / 22)) : o > 0.4 ? 30 : 37 + 7 * Math.min(1, run.count / 30), LIT / FP, s.x > 0 ? 1 : -1, veiled(run), tells);

      // the count spins to its new number; its punch + its gold / red fade
      if (spinT < SPIN_S) { spinT += dt; const t = Math.min(1, spinT / SPIN_S), e = 1 - (1 - t) * (1 - t) * (1 - t), was = shownN; shownN = t >= 1 ? toN : Math.round(fromN + (toN - fromN) * e); if (shownN !== was && onTick) onTick(shownN, toN > fromN); }
      bump = Math.max(0, bump - dt * 3.2);
      if (waits.length) for (let i = waits.length - 1; i >= 0; i--) if (waits[i].may()) waits.splice(i, 1)[0].ok();
      if (s.skip) return;   // (the lab's jump ahead: everything stepped, nothing drawn)
      // ---- the picture
      edgeU.uK.value = danger && s.run && over === 0 && !cardOn ? danger.edge(reduced) : 0; edge.visible = edgeU.uK.value > 0.01; edgeU.uV.value.set(vw, vh);
      if (cardOn) { for (const m of [foes.group, foes.glow, gates.group, gates.glow, lasers.mesh, lasers.glow, bots.body, bots.shadow, bots.glow]) m.visible = false; if (boss) boss.group.visible = boss.glow.visible = false; }
      const J = jobs.shift() || null; if (J) J.go();
      const T = TIERS[tier], glowing = T.bloom && L.glow && !api.noBloom;
      renderer.info.reset();
      if (glowing) bloom.prepare(glowScene, cam);
      renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, cam);
      renderer.setRenderTarget(null); outU.uB.value = glowing ? 0.95 : 0; outU.uFade.value = 1; { const b = sv.on ? Math.min(1, sv.t / 0.08) * Math.max(0, 1 - Math.max(0, sv.t - 0.5) / 0.35) : 0, p = over > 0 || b > 0 ? 0 : Math.max(0, edgeT / EDGE_S), c = b > 0 ? SAVE_C : p > 0 ? EDGE_C : RED1; if (edgeT > 0) edgeT -= dt; outU.uHit.value.set(c[0], c[1], c[2]); outU.uRed.value = Math.max(over > 0 ? Math.min(1, redT * 1.3) * 0.8 : 0, b * 0.62, 0.9 * p); outU.uIn.value = b > 0 ? 0.86 : 0.42; } outU.uDim.value = dimK; renderer.render(outScene, outCam);
      // ---- the count HANGS UNDER THE ARMY (the owner: never between it and the next pair), inside the screen; the special's tag beside it
      const a = Math.max(0, 1 - o * 1.6) * (cardOn ? 0 : Math.max(0, Math.min(1, 1 - (over - 1.3) * 4)));
      const flying = B.at < SAY_S + FLY_S + ROLL_S;
      { // THE SCORE: small, at the top, under the notch; the bank: what it is worth is said first ("465 BOTS × 10"), then the sum pops up under the score + rolls in
        scoreA = Math.max(0, Math.min(1, scoreA + (s.run && o < 0.4 ? dt : over > 0.8 ? -dt : 0) * 4)); if (flying) B.at += dt;
        const g = B.at - SAY_S, p = Math.max(0, Math.min(1, (g - FLY_S) / ROLL_S)), land = Math.max(0, 1 - Math.abs(g - FLY_S - 0.08) / 0.16), by = vh * 0.5;
        // (+10,000: gold, under the score as he bursts, then it rolls in)
        const z = prizeT - 1.6, pz = prizeT < 9 ? Math.max(0, Math.min(1, (z - 1.05) / ROLL_S)) : 1; if (prizeT < 9 && s.run) prizeT += dt; if (z > 0 && z < 1.05) { const t = Math.max(0, (z - 0.75) / 0.3), e = t * t * t; labels.num(run.prize, vw / 2, safeT + 38 + (vh * 0.36 - 38) * (1 - e), (56 - 34 * e) * (0.6 + 0.4 * Math.min(1, z / 0.1)), INK_GOLD, 1, 10, GOLD); }
        const sw = labels.num(Math.max(0, scoreOf(run) - Math.round(B.v * (1 - p)) - (prizeT < 9 ? Math.round(run.prize * (1 - pz)) : 0)), vw / 2, safeT + 38, 21 * (1 + 0.28 * land), L.ink, scoreA);
        if (run.x2 && over === 0) labels.num(2, vw / 2 + sw / 2 + 31, safeT + 38, 23 * (1 + 0.28 * goldPop * (run.rg >= RG.need ? 1 : 0) + 0.05 * Math.sin(time * 6)), INK_GOLD, scoreA, 12, GOLD);   // (RAMPAGE: the next ship pays double from the moment it is full, P4F — a gold "×2" beside the score until she has)
        if (g < 0) { const q = Math.min(1, B.at / 0.12), k = 34 * (q < 1 ? 0.5 + 0.7 * q : 1.2 - Math.min(0.2, (B.at - 0.12) * 1.6)), w = labels.wideBots(B.n, 34, B.x) * 1.2; labels.bots(B.n, vw / 2, by, k * Math.min(1, (vw - 24) / Math.max(1, w)), BLUE, 1, -1, WHITE, B.x); }
        else if (g < FLY_S) { const t = g / FLY_S, e = t * t * t; labels.num(B.v, vw / 2, safeT + 38 + 50 * (1 - e), (40 - 18 * e) * (0.7 + 0.3 * Math.min(1, g / 0.08)), BLUE, 1, 10); }   // (P3D: it stands right under the score + rolls in there: over the road's end, never over a gate)
      }
      spotPx(s.x, 0, -1.9, E2); labels.tally(rainN, Math.max(80 + room, Math.min(vw - 80 - roomR, E2[0])), Math.min(vh - Math.max(safeB, 10) - 16, Math.max(E2[1] + 92, countY + 56)), dt); rainN = 0;   // (what he smashed gave: one number that adds up UNDER the count — never over his laser or an enemy's number)
      saidT += dt; labels.line(danger && s.run ? danger.line(dt, labels.busy() || sv.on || !!s.said || saidT < 1.7 || over > 0 || cardOn || up > 0 || o >= 0.3) : -1, sv.on);   // (THE WARNING's one small line under the count: what is being said goes first)
      let any = labels.end(dt); spBump = Math.max(0, spBump - dt * 3);
      { const k = Math.min(1, dt * 14), l = s.side > 0 ? 0 : s.room || 0, r = s.side > 0 ? s.room || 0 : 0; room = Math.abs(l - room) < 0.5 ? l : room + (l - room) * k; roomR = Math.abs(r - roomR) < 0.5 ? r : roomR + (r - roomR) * k; }   // (P4F: while the RAMPAGE button is there the count + its small lines end beside it — P4G: on whichever side it stands)
      if (a > 0.01) {
        const foot = Math.min(-0.86, R[1]) - 0.2 * army1.kin; spotPx(swarm.mid(), 0, foot, E2);
        const sp = run.sp > 0 && over === 0, half = hud.half(shownN) * (1 + bump * 0.12), px = E2[0], w = half * 2 + (sp ? SP_W + 10 : 0);
        const x = Math.max(Math.max(10, room), Math.min(vw - Math.max(10, roomR) - w, px - half)) + half, y = countY = Math.min(vh - Math.max(safeB, 6) - hud.tagH / 2 - 33, 152 + 0.685 * vh, E2[1] + hud.tagH / 2 + 13), sx = x + half + 10 + SP_W / 2;
        const dead = Math.min(1, over * 3), broke = over > 0 || (lead ? lead.cracked() : !!run.cr), lit1 = danger ? danger.flash() : 0, e = warn === SAVED ? SAVE_C : warn === DEADLY || over > 0 ? RED : TEAM, n = warn === SAVED ? DIGIT_BLUE : warn === DEADLY || over > 0 ? DIGIT_RED : WHITE;   // (THE COLOUR BELONGS TO THE WARNING ALONE, P4C: red = a hit ends the run, blue = his army saves him, else white digits in a cyan frame — whatever the number does. BROKEN only ever means his cracked armor)
        for (let i = 0; i < 3; i++) { E3[i] = e[i] + (1 - e[i]) * 0.7 * lit1; T3[i] = n[i] + (1 - n[i]) * 0.8 * lit1; E3[i] += (OFF_C[i] - E3[i]) * dead; T3[i] += (OFF_C[i] - T3[i]) * dead; }   // (he is broken: the count goes dark with the drones that still stand)
        hud.special(sp, sx, y, sp ? run.spT / SPECIALS[run.sp].ticks : 0, 1 + 0.25 * spBump, a);
        if (sp) any = labels.late(run.sp, sx, y - 7, 36 * (1 + 0.25 * spBump), a) || any;
        any = hud.frame(shownN, x + (reduced ? 0 : Math.sin(tagT * 26) * 7 * tagT), y, Math.max(-half + 30, Math.min(half - 30, px - x)), 1 + bump * bump * 0.2, a, E3, T3, broke, over > 0 ? 0 : run.rt > 0 ? 7 * Math.max(0, run.rt - (run.dk || !raging(run) || still_(run) ? 0 : s.a || 0)) / RG.ticks : run.rg, goldPop, run.count > WIDE ? 1 : 0.86) || any;
        labels.home(x, y, half, hud.tagH / 2, vh - Math.max(safeB, 6) + 1, vw - roomR, room);
      } else { hud.special(false); hud.hide(); }
      if (any) renderer.render(hud.scene, hud.cam);
      if (J) { if (J.done) J.done(); J.ok(true); }
    },
    /** a word that hits (BOSS!): the picture jumps with it */
    jolt(k) { shake = Math.max(shake, k); punch = 1; },
    card(on, claw = false) { cardOn = on; cardK = 0; won = on && claw && boss.has() ? 1 : 0; if (boss) boss.claw(!!won, lastX); if (on && lead) lead.wreck(); if (!on) { for (const m of [gates.group, gates.glow, lasers.mesh, lasers.glow, bots.body, bots.shadow, bots.glow]) m.visible = true; if (boss) boss.group.visible = boss.glow.visible = true; } },
    /** px on the page for one unit across at the army */
    pxPerUnit: () => vw / Z[0], opened: () => open, noBloom: false,
    /** THE HINT (P3F) · where his parts are on the page (the checks) */
    /** THE WARNING this view shows (danger.js: the ears step it) */
    watch(d) { danger = d; }, hint() { if (boss) boss.hint(); },
    /** HE'S GETTING AWAY! (P4C): he starts to pull back */
    pull() { if (boss) boss.pull(); }, bossAt: () => ({ tip: boss.tip, mouth: boss.mouth, target: boss.target(), pose: boss.pose, has: boss.has() }), giantAt: () => ({ ...giant.at, has: giant.has() }),
    info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, bodies: swarm.count(), pack: swarm.pack(), bolts: fx.bolts(), tier, scene: [sw, sh], canvas: [canvas.width, canvas.height], bot: bots.tris, hero: lead ? lead.tris : 0, cracked: !!run && run.cr === 1, shown: shownN, capPt: hud.capPt(), width: Z[0], h: rig.h, b: rig.b, bend: S.uBend.value, crest: S.uCrest.value, states: swarm.states() }),
    /** the numerals' height on the page (pt) for a pair `f` ahead: its panel leans, so both its ends are taken from the panel's own plane */
    numeralPt(f) { const c = GATE.h / 2, k = GATE.cap / 2, p = v => api.at(GATE.mid, 0.14 + (c + v) * Math.cos(GATE.lean), f + (c + v) * Math.sin(GATE.lean)); return p(-k)[1] - p(k)[1]; },
    /** where a point of the world is on the page (the checks): x, y up, f ahead */
    at(x, y, f) { tmp.set(x, y - (f > 0 ? f * f * S.uBend.value : 0), -f).project(cam); return [(tmp.x + 1) / 2 * vw, (1 - tmp.y) / 2 * vh]; },
    /** EVERY SHADER before the first frame (P4E): asked for all at once, for the very targets they draw into (a program belongs to its target's colours), then taken one after another as the phone has them ready;
     *  the page breathes in between. `on(0 … 1)` = the loading picture's progress */
    async compile(on = null) {
      const breath = () => new Promise(r => setTimeout(r)); let t0 = performance.now();
      const some = async (S1, c, target) => { for (const o of [...S1.children]) { if (gone) return; renderer.setRenderTarget(target); renderer.compile(o, c, S1); renderer.setRenderTarget(null); if (performance.now() - t0 > 12) { await breath(); t0 = performance.now(); } } };
      await some(scene, cam, rt); await some(glowScene, cam, bloom.target()); await some(bloom.scene, bloom.cam, bloom.target()); await some(outScene, outCam, null); await some(hud.scene, hud.cam, null);
      const L = [...renderer.info.programs]; let i = 0;
      for (const p of L) { while (!gone && !p.isReady()) { await new Promise(r => setTimeout(r, 8)); t0 = performance.now(); } if (gone) return; p.getUniforms(); p.getAttributes(); i++; if (on) on(i / L.length); if (performance.now() - t0 > 12) { await breath(); t0 = performance.now(); } }
    },
    /** … + every picture on the GPU before the first frame counts */
    async warm() {
      const breath = () => new Promise(r => setTimeout(r));
      // (every enemy, rock, pod + effect really DRAWN once, unseen: its picture + its numbers are on the phone's GPU before the run starts — the first of each is no hitch)
      const away = foes.warm(), beams = lasers.warm(), ships = ship.warm(), ray = beam.warm(), shock = quake.warm(), foe = boss.warm(), tall = giant.warm(), aims = target.warm(); world.warm(true); fx.warm(); hero.show(true); hero.frame(0, 0, 0, 0, 0, 0.01, 0, 0, { gun: 0, run: 0, roll: 0 }); mech.show(true); mech.place(0, 6, 0, 0, 0, 0.01, 0, 2, 1);
      if (labels.signs()) renderer.initTexture(labels.signs());   // (P3D: the signs of the numbers over the enemies; the count's own digits go there as they are painted — whichever was seen first cost a frame of 33 ms on a slow phone)
      await breath(); if (gone) return; bloom.prepare(glowScene, cam);   // (always: a run that starts on Mars comes to three zones that glow)
      await breath(); if (gone) return; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.render(outScene, outCam); renderer.render(hud.scene, hud.cam); renderer.clear(); away(); beams(); ships(); ray(); shock(); foe(); tall(); aims(); world.warm(false); mech.show(false); if (!lead) hero.show(false);
    },
    programs: () => renderer.info.programs.length,
    dispose() { gone = true; for (const j of jobs.splice(0)) j.ok(false); for (const w of waits.splice(0)) w.ok(); for (const d of [world, ship, gates, fx, target, foes, lasers, labels, hud, bloom, beam, quake, hero, mech, boss, giant]) if (d) d.dispose(); rt.dispose(); renderer.dispose(); },
  };
  /** a gate whose number is not set yet (P4J) */
  function tells(r, g) { return untold(run, r, g); }
  /** where a point of the world is on the page (css px): x, y up, f ahead */
  function spotPx(x, y, f, out) { tmp.set(x, y - (f > 0 ? f * f * S.uBend.value : 0), -f).project(cam); out[0] = (tmp.x + 1) / 2 * vw; out[1] = (1 - tmp.y) / 2 * vh; return out; }
  /** a point of the page (px, in the sky) → where the guns must aim: S3 = across, how high over the road's own bend, at SKY_F units ahead */
  function skyAt(px, py) { tmp.set(px / vw * 2 - 1, 1 - py / vh * 2, 0.5).unproject(cam).sub(cam.position); const t = (-SKY_F - cam.position.z) / tmp.z; S3[0] = cam.position.x + tmp.x * t; S3[1] = cam.position.y + tmp.y * t + SKY_F * SKY_F * S.uBend.value; }
  /** the door brute this column's shot meets (his place in A3), or null */
  function doorAt(x, far) { for (const T of run.things) if (T.k === BRUTE && T.dr && T.st < 9 && Math.abs(T.y / FP - dist - far) < 0.4) { foes.spot(T, dist, A3); return T; } return null; }
  function rowY(i) { for (const r of run.rows) if (r.i === i) return r.y / FP; return dist; }
  /** how far ahead the rules' shot from this place lands (the nearest firing column's) */
  function hitAt(x) { let b = 0, d = 1e9; const l = leftAt(run, run.cx), h = rightAt(run, run.cx); for (let c = 0; c < run.m; c++) { const q = Math.abs(colAt(run.cx, l, h, c, run.m) - x * FP); if (q < d) { d = q; b = c; } } return run.hit[b] / FP; }
  /** does that shot end on metal: 1 = a × ÷ or gun gate · 2 = gray steel */
  function metalAt(x, far) { for (const T of run.things) if (T.k === BRUTE && T.dr && T.st < 9 && Math.abs(T.y / FP - dist - far) < 0.4 && shut(run, T)) return 2; for (const T of run.things) if (T.k === STEEL && T.st < 9 && Math.abs(T.y / FP - dist - far) < 0.4 && Math.abs(T.x / FP - x) < (T.w + AIM_HELP) / FP + 0.2) return 2; const r = nextRow(run); if (!r || Math.abs(r.y / FP - dist - far) > 0.4) return 0; return isLive((x > 0 ? r.r : r.l).op) ? 0 : 1; }
  /** THE ARMY SAVES YOU, this frame (`d` = the page's own seconds): they leap + pile up, what came at him is pushed back a step, the blow lands on the wall */
  function saving(d) {
    sv.t += d; if (sv.t > 1.2) sv.on = false; if (sv.hit) return; const q = Math.min(1, sv.t / LEAP_S), e = 1 - (1 - q) * (1 - q);
    swarm.pile(q, Math.max(0, (sv.t - LEAP_S) / (BLOW_S - LEAP_S))); foes.push(2.05 * e); if (sv.t >= BLOW_S) blow();
  }
  /** … the wall flies off to both sides, half of the army with it; the rest closes round him, the count whirs down, what it cost stands red under it */
  function blow() {
    const e = sv.e; sv.hit = true; count(1e9, e.to); army = e.to; lostN = 0; swarm.smash(e.to); labels.cost(e.n); tagT = 1;
    for (const g of foes.letGo()) { if (g.k === STEEL) scrap(g.x, g.f, Math.abs(g.x - lastX) < 1.7 ? 9 : 4); else rubble(g.x, g.f, 14, 0); }
    fx.flash(lastX, 1.1, 1.3, 6.2, WHITE); bigAt = time; fx.ring(lastX, 0.6, 10, 0.5, SAVE_C); fx.ring(lastX, 0.6, 6.5, 0.6, WHITE); fx.puffs(6, lastX, 0.4, 1.4, 3.2, DUST, { wide: 2.4, up: 1.2, life: 0.6, size: 1.1, cold: true });
    for (const p of [-1, 1]) fx.sparks(16, lastX + p, 0.9, 1.1, 8, SPARK, { wide: 1.2, side: p * 1.3, up: 5, life: 0.65 }); shake = Math.max(shake, 1.25); punch = Math.max(punch, 0.6);
  }
  /** a rock breaks: chunks of sandstone + dust — of solid gold when it was the prize */
  function rubble(x, f, n, gold) { fx.sparks(n >> 1, x, 0.8, f, 5, gold ? PRIZE : STONE, { wide: 1.6, up: 5.5, life: 0.75, chunk: 0.42 }); fx.sparks(12, x, 0.9, f, 4.4, gold ? PRIZE : WHITE, { wide: 1.2, up: 4.5, life: 0.5 }); if (!gold) fx.puffs(4, x, 0.5, f, 1.8, DUST, { wide: 1.5, up: 0.9, life: 0.6, size: 1.1 }); }
  /** THE WALL BREAKS (P3G): one rock is out of the row — its stones fly to BOTH sides, low + far, and the lane behind it lies open */
  function hole(x, f) {
    rubble(x, f, 18, 0); for (const p of [-1, 1]) { fx.sparks(11, x + p * 0.5, 0.8, f - 0.3, 8.5, STONE, { wide: 0.7, side: p * 1.5, up: 5, life: 0.95, chunk: 0.62 }); fx.sparks(8, x + p * 0.4, 0.9, f - 0.4, 9, WHITE, { wide: 0.6, side: p * 1.4, up: 3.4, life: 0.45 }); fx.puffs(4, x + p * 0.8, 0.35, f - 0.2, 3.4, DUST, { wide: 0.9, up: 0.9, life: 0.7, size: 1.35 }); }
    fx.flash(x, 0.9, f, 5, WHITE); fx.ring(x, f, 5.6, 0.45, WHITE); fx.ring(x, f - 0.4, 4, 0.55, BLUE); shake = Math.max(shake, 0.95); punch = Math.max(punch, 0.55);
  }
  /** a steel block bursts: big plates of it, slabs of its glowing seam, sparks; `k` = 1: he smashed it — more pieces, small + fast (P3C) */
  function scrap(x, f, n, k = 0) { fx.sparks(n, x, 1.1, f, k ? 9 : 5.5, PLATE, { wide: 1.9, up: k ? 6.5 : 7, life: k ? 0.6 : 1, chunk: k ? 0.42 : 0.6 }); fx.sparks(k ? 7 : n >> 1, x, 1, f, k ? 8 : 5, SEAM, { wide: 1.4, up: 6, life: k ? 0.55 : 1, chunk: k ? 0.28 : 0.34 }); fx.sparks(n + 4, x, 0.8, f, 8, WHITE, { wide: 1, up: 5, life: 0.5 }); }
  /** what he smashed rains its bots: the number jumps, blue bots fall in, "+12" */
  function rained(e, x, f) { count(e.from, e.to); army = e.to; const born = bodiesOf(e.to) - bodiesOf(e.from); swarm.grow(e.to, x, 0.9, Math.max(0, Math.min(16, e.rain) - born), f * 0.6, 4); rainN += e.rain; }
  /** "+26 BOTS" over the place they came from, then into the count · (P4I-2) NOTHING STANDS ON THE COUNT: what would lie on it, + all that a big one gives (THE UFO, THE BRUTE, the wall), is one net number under it */
  function popAt(n, x, y, f) { spotPx(x, y, f, E2); if (labels.near(E2[1])) netAt(n); else labels.gain(n, E2[0], Math.max(safeT + 90, E2[1])); }
  function netAt(n) { labels.moment(n); }
  /** MEGA BOT, this frame: he walks (a foot lands every MG.step ticks: a small thump), his cannon burns into the one target ahead, his ring drains, in the last second he glows */
  function showMega(dt, s, him) {
    const works = him && over === 0 && up === 0 && s.run && !run.dk, shoots = works && !run.wp, W = WAVES[run.wp], ph = W ? Math.max(0, run.wt - 1 + (s.a || 0)) % W.every : 0, c = W ? ph - W.land : -1; rackK += ((him && run.wp === 2 && run.spT > MG.warn * 0.5 ? 1 : 0) - rackK) * Math.min(1, dt * 11);
    quake.frame(dt, dist, s.x, works && run.wp === 1 && c >= 0 && c < W.roll + 1.5 ? W.far / FP * Math.min(1, (c + 1) / W.roll) : -1, 1 - 0.55 * Math.max(0, c / 13.5)); if (works && run.wp === 2) storm(ph, W, s.x); else stormN = -1; if (mega) mega.show(him && over === 0 && up < 0.98); beam.frame(s.x + MUZZLE[0], MUZZLE[1], MUZZLE[2], s.x, shoots ? Math.min(1, popT * 6) : 0); dimK += ((shoots ? 0.55 : 0) - dimK) * Math.min(1, dt * 8);   // (everything but his laser goes darker while it burns)
    if (!him || over > 0) return;
    popT += dt; const left = Math.max(0, run.spT - (s.a || 0)), step = left / MG.step, was = Math.floor((left + dt * 60) / MG.step), last = run.spT < MG.warn, q = 0.5 + 0.5 * Math.sin(time * 19), t = Math.min(1, popT / 0.28);
    if (s.run && was > Math.floor(step) && run.wp !== 1) { shake = Math.max(shake, 0.28); fx.ring(s.x + (was & 1 ? 0.5 : -0.5), 0, 2.4, 0.3, WHITE); }
    if (mega) { mega.place(s.x + (UP[0] - s.x) * up * up, 0, step, shoots ? 0.5 + 0.5 * Math.sin(time * 31) : 0, Math.max(-1, Math.min(1, (s.ask - s.x) * 1.4)), (0.7 + 0.3 * t + 0.16 * Math.sin(t * 3.1416)) * (1 - 0.75 * up * up), UP[1] * up * up, works ? run.wp : run.wp === 2 ? 2 : 0, run.wp === 1 ? ph : rackK); mega.white(Math.max(0, 0.7 * (1 - popT / 0.22), last ? 0.12 + 0.34 * q : 0)); }
    if (up > 0) return;
    if (shoots) cutting(dt, s.x);
    fx.timer(s.x, 0, 2.35, 2.05, run.spT / SPECIALS[MEGA].ticks, last ? 0.55 + 0.45 * q : 0.95);
  }
  /** THE MISSILE STORM AT WORK (P3E): twelve places a wave, two missiles for each — one out of either launcher, 20 ticks before the wave's front is there (tuning.js#WAVES[2]) — and a blast as it gets there: a chain that rolls up the whole road */
  function storm(ph, W, x) {
    const N = 12, F = 20, far = W.far / FP, cyc = Math.floor(Math.max(0, run.wt - 1) / W.every), spot3 = (c, i) => { const v = Math.sin((c * N + i) * 12.9898) * 43758.5453, z = v - Math.floor(v); return ((i * 5 % N) / (N - 1) * 2 - 1) * 3.5 + (z - 0.5) * 0.8; };
    const at = i => W.land + W.roll * (i + 0.5) / N, now = cyc * W.every + ph; if (stormN < 0) stormN = now;
    for (let c = cyc - 1; c <= cyc + 1; c++) for (let i = 0; i < N; i++) {
      const b = c * W.every + at(i), f = far * (i + 0.5) / N, gx = spot3(c, i); if (b < W.land) continue;
      if (b - F > stormN && b - F <= now) for (const d of [-1, 1]) fx.rocket(x + d * (RACK[0] + 0.3 * (i % 3 - 1)), -RACK[2], gx + d * 0.75, 0.3, f, F / 60, d * (0.6 + (i % 4) * 0.35), RACK[1]);
      if (b > stormN && b <= now) { fx.puffs(3, gx, 0.4, f, 2, BLAST, { wide: 1.7, up: 2, life: 0.46, size: 1.55 }); fx.puffs(1, gx, 0.8, f, 1.2, SMOKE, { wide: 1.2, up: 2.4, life: 0.7, size: 1.2, cold: true }); fx.sparks(6, gx, 0.5, f, 7, WHITE, { wide: 1.4, up: 6, life: 0.4 }); fx.sparks(3, gx, 0.4, f, 6, PLATE, { wide: 1.2, up: 6, life: 0.55, chunk: 0.32 }); if (i % 4 === 1) { fx.ring(gx, f, 5.5, 0.32, FIRE_C); big(gx, 0.9, f, 4.6, FIRE_C); } shake = Math.max(shake, 0.5 - 0.02 * i); }
    }
    stormN = now;
  }
  /** HIS LASER AT WORK (P3C): sparks wherever it cuts something within its reach, and a chain of small explosions that runs up the road in it, again and again */
  function cutting(dt, x) {
    const w = BEAM.half / FP, far = BEAM.far / FP; fx.light(x + MUZZLE[0], MUZZLE[1], MUZZLE[2], 3.3 + 0.5 * Math.sin(time * 47), time, 1); cutT += dt; const now = cutT > 0.045; if (now) cutT = 0; let n = 0;
    for (const T of run.things) {
      if (T.st > 8 || T.k === POD) continue; const f = T.y / FP - dist, tx = T.x / FP, tw = T.w / FP; if (f < 0.4 || f > far || Math.abs(tx - x) > w + tw || ++n > 5) continue;
      const a = Math.max(x - w, tx - tw), b = Math.min(x + w, tx + tw), m = (a + b) / 2; fx.light(m, 0.9, f - 0.5, 2 + 0.5 * Math.sin(time * 40 + T.id), time + T.id, 0.85);
      if (now) fx.sparks(3, m, 0.9, f - 0.4, 8, T.k === STEEL ? [1, 0.82, 0.5] : WHITE, { wide: b - a, up: 5, life: 0.35 });
    }
    // (ITS TIP BURNS: a hot light that never holds still, sparks thrown out of it, a breath of smoke · THE ARCS leap from the beam in the air past its edges, down to the road)
    const tip = far - 1.1 + 0.5 * Math.sin(time * 37); fx.light(x + 0.25 * Math.sin(time * 29), HANG, tip, 2.5 + 0.6 * Math.sin(time * 53), time * 3, 0.9);
    if (now) { fx.sparks(3, x, HANG, far - 0.8, 7, WHITE, { wide: 1.8, up: 5, life: 0.4 }); if ((tipN = (tipN + 1) % 3) === 0) fx.puffs(1, x, HANG + 0.2, far - 0.6, 1.2, SMOKE, { wide: 1.4, up: 1.6, life: 0.5, size: 0.9, cold: true }); }
    arcT -= dt; if (arcT <= 0) { arcT = 0.075; fx.strike(); for (let i = 0; i < 3; i++) { arcF[i] = 3.2 + i * 4.3 + 3.6 * (0.5 + 0.5 * Math.sin(time * (31 + i * 7) + i * 2)); arcS[i] = Math.sin(time * (17 + i * 5) + i) > 0 ? 1 : -1; } }
    for (let i = 0; i < 3; i++) fx.link(x + arcS[i] * 0.95, HANG + 0.3, arcF[i], x + arcS[i] * (w + 0.55), 0.06, arcF[i] + 1.1, 0.62, Math.min(1, 0.45 + arcT * 11), 0.75);
    boomT += dt; if (boomT < 0.075) return; boomT = 0; boomF = boomF > far - 3 ? 2.5 : boomF + 2.3; const side = Math.floor(boomF) & 1 ? 0.75 : -0.75;
    fx.puffs(2, x + side, 0.4, boomF, 1.4, BLAST, { wide: 0.7, up: 1.6, life: 0.42, size: 1.15 }); fx.sparks(3, x + side, 0.5, boomF, 6, WHITE, { wide: 0.6, up: 5, life: 0.35 });
  }
  /** THE LEADER, this frame: in the opening he faces you, at the start he turns + runs; he is always at the army's true centre. He grows into MEGA BOT + shrinks back out of him; a ride takes him up the light */
  const inBeam = () => !!run && !!run.boss && run.boss.lz === 2;
  function showLeader(dt, s, o, him, g0, blink) {
    if (!lead) return; const big = him && mega, on = !(big && over === 0) && up < 0.98; lead.show(on); if (!on) return;
    const q = up * up, g = g0 * g0 * (3 - 2 * g0), w = time * 11, hop = opening ? Math.abs(Math.sin(time * 2.6)) * 0.03 : s.run ? Math.abs(Math.sin(w)) * 0.09 : 0, f = -0.2 * o, k = LEAD_K * (1 + 1.14 * g) * (1 - 0.6 * q);
    const done = lead.frame(dt, s.x * (1 - o) + (UP[0] - s.x) * q, hop + (UP[1] - hop) * q, f + (UP[2] - f) * q, Math.PI * (1 - o) + up * 5 + (opening ? Math.sin(time * 1.3) * 0.18 : 0), k, opening ? Math.sin(time * 2.6) * 0.03 : s.run ? Math.sin(w) * 0.05 : 0, (1 - o) * -0.12, { aim: run.things.some(T => T.k === UFO && T.st === 1 && T.tm > 0 && Math.abs(T.ax / FP - s.x) < 2.4), gun: gunOf(run), run: s.run ? 1 - o : 0, roll: lastRoll, blink: Math.max(blink, 0.6 * g), ring: (1 - o) * (1 - up) * (1 - g), warn, beat: danger && over === 0 ? danger.ring(reduced) : 0, burn: inBeam() });
    if (done) { if (onMended) onMended(); fx.flash(lastX, 1, 0, 5.5, WHITE); fx.ring(lastX, 0, 6, 0.45, TEAM); bump = Math.max(bump, 0.8); }
    // (cracked: a thin pale thread of smoke rises beside his head, over the drones)
    if ((cardOn || (lead.cracked() && over === 0 && up === 0)) && (smokeT += dt) > 0.05) { smokeT = 0; fx.puffs(1, lastX - 0.5, 1.35, -0.3, 0.3, SMOKE, { wide: 0.08, up: 2.3, life: 0.9, size: 0.42, cold: true }); }
  }
  /** the arc's strike (it lives ZAP_S, the next one comes AR.every ticks later), the shield's dome */
  function showSpecials(dt, s, R) {
    if (zapT < ZAP_S && over === 0) { const al = Math.min(1, 1.5 * (1 - zapT / ZAP_S)); let x0 = s.x, y0 = 0.6, f0 = Math.max(0.3, R[0]), w = 1.05; for (const id of zap) { const T = run.things.find(q => q.id === id); const hq = id === MANY ? floodAt(run) : null; if (T) foes.spot(T, s.y, B3); else if (pinkAt(id, B3)) { /* there */ } else if (hq !== null) { B3[0] = s.x; B3[1] = 0.7; B3[2] = hq / FP; } else if (id === HIM && boss) { B3[0] = S3[0]; B3[1] = S3[1]; B3[2] = SKY_F - 2; } else if (!foes.last(id, s.y, B3)) continue; fx.link(x0, y0, f0, B3[0], B3[1], B3[2], w, al); x0 = B3[0]; y0 = B3[1]; f0 = B3[2]; w *= 0.84; } }
    zapT += dt;
    const want = run.sp === SHIELD && over === 0 ? (run.spT < 90 ? 0.55 + 0.45 * Math.sin(time * 18) : 1) : 0; domeK += (want - domeK) * Math.min(1, dt * 10);
    foes.shield(domeK, (R[2] + R[3]) / 2, (R[0] + R[1]) / 2, (R[3] - R[2]) / 2 + 0.85, (R[0] - R[1]) / 2 + 0.95);
  }
  return api;
}
