// BORDERLINE — THE PICTURE (docs/borderline.md "THE PICTURE"): one renderer, straight onto the canvas at the phone's own pixels; the glow = a second, small picture of only what
// gives light, blurred twice and laid over (dropped on the lowest tier). It is told WHAT to show (`show`: plain numbers) and draws it; it decides nothing.
import * as THREE from 'three';
import { GLOBE_V, GLOBE_F, LINE_V, LINE_F, BLOCK_V, BLOCK_F, STAR_V, STAR_F, QUAD_V, BLUR_F, LAY_F } from './glsl.js';
import { HOLOGRAM, WIDTH, TIERS, SURF, SKY, paint, tall } from './look.js';
import { eyeOf, spot, smooth } from './camera.js';
import { createFlat } from './flat.js';
import { sideOf } from './end-view.js';

const v3 = a => new THREE.Vector3(...(a || [0, 0, 0])), U = v => ({ value: v }), still = m => { m.frustumCulled = false; m.matrixAutoUpdate = false; return m; };
const ADD = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor };
const OVER = { ...ADD, blendDst: THREE.OneMinusSrcAlphaFactor };

export function createGlobe(canvas, world, look = HOLOGRAM) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, depth: true, stencil: false, powerPreference: 'high-performance' });
  renderer.autoClear = false; renderer.info.autoReset = false; renderer.setPixelRatio(1); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const tex = (img, o = {}) => { const t = new THREE.Texture(img); t.colorSpace = THREE.NoColorSpace; t.format = o.rgba ? THREE.RGBAFormat : THREE.RedFormat; t.flipY = false; t.wrapS = o.wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.generateMipmaps = !!o.mips; t.minFilter = o.near ? THREE.NearestFilter : o.mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.magFilter = o.near ? THREE.NearestFilter : THREE.LinearFilter; t.unpackAlignment = 1; t.anisotropy = o.mips ? 4 : 1; t.needsUpdate = true; return t; };
  const palette = new Uint8Array(256 * 3 * 4), pal = new THREE.DataTexture(palette, 256, 3, THREE.RGBAFormat); pal.magFilter = pal.minFilter = THREE.NearestFilter; pal.needsUpdate = true;
  const none = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RedFormat); none.needsUpdate = true;
  // ---- what every material reads (ONE object each: set once a frame)
  const G = { uT: U(v3([0, 0, 1])), uEye: U(v3()), uWave: U(new THREE.Vector4(0, 0.1, 0, 0)), uLime: U(new THREE.Vector2()), uHot: U(v3()), uPale: U(v3()), uBlk: U(v3()), uPickC: U(v3()),
    uPal: U(pal), uNear: U(0), uReach: U(1), uRes: U(new THREE.Vector2()), uVP: U(new THREE.Matrix4()), uSdf: U(none), uSdfExt: U(1), uDeep: U(0.01), uE: U(v3([1, 0, 0])), uN: U(v3([0, 1, 0])), uLift: U(0), uRelief: U(tex(world.relief, { wrap: true, mips: true })), uTime: U(0), uCasino: U(0), uLand1: U(0), uStudy: U(0), uWon: U(new THREE.Vector2(0.45, 1)),
    uR: U(v3()), uU: U(v3()), uF: U(v3()), uLens: U(new THREE.Vector4()), uWReach: U(1), uOwn: U(0), uDim: U(0), uTold: U(0), uSky: U(0), uPt: U(1),
    uCrestC: U(v3()), uLitC: U(v3()), uRimC: U(v3()), uBevelC: U(v3()), uFootC: U(v3()), uPaper: U(new THREE.Vector2()), uStarry: U(new THREE.Vector2()), uHow: U(new THREE.Vector4(1, 1, 1, 0)), uTopHow: U(new THREE.Vector4(0, 0, 1, 0)), uSurf: U(0), uSkyIs: U(0), uLow: U(new THREE.Vector2(0, 0)) };
  // THE LOOK's colours: two of each, the country half's (A) and the capital half's (B), mixed at every place by the wave; what a colour MEANS (right, placed, the wrong pick …) is one at a time: MEANT, mixed once a frame
  const TWO = { sea: 'uSea', land: 'uLand', dots: 'uDots', edge: 'uEdge', air: 'uAir', line: 'uLine', lights: 'uLights', hollow: 'uHollow', sky: 'uSky', star1: 'uStar', star2: 'uStar', neb1: 'uNeb', neb2: 'uNeb' }, nameOf = (k, s) => `${TWO[k]}${s}${/[12]$/.test(k) ? k.at(-1) : ''}`, MEANT = { hot: 'uHot', placed: 'uPale', pick: 'uPickC', lit: 'uLitC', rim: 'uRimC', crest: 'uCrestC', bevel: 'uBevelC', foot: 'uFootC' };
  for (const k in TWO) for (const s of 'AB') G[nameOf(k, s)] = U(v3()); G.uShadeA = U(v3()); let PA = null, PB = null;
  function wear(l) {
    look = l; PA = paint(l.a); PB = paint(l.b); for (const k in TWO) { G[nameOf(k, 'A')].value.set(...PA[k]); G[nameOf(k, 'B')].value.set(...PB[k]); }
    G.uShadeA.value.set(...PA.shade); G.uPaper.value.set(l.a.paper, l.b.paper); G.uStarry.value.set(l.a.stars, l.b.stars); G.uHow.value.set(l.relief, l.dotty, l.table, 0); G.uTopHow.value.set(l.even, l.gloss, l.wall, l.a.paper); G.uSurf.value = SURF.indexOf(l.surf); G.uSkyIs.value = SKY.indexOf(l.sky);
  }
  const lean = (k, h, to = G[MEANT[k]].value) => { const a = PA[k], b = PB[k]; return to.set(a[0] + (b[0] - a[0]) * h, a[1] + (b[1] - a[1]) * h, a[2] + (b[2] - a[2]) * h); }; wear(look);
  const mat = (vertexShader, fragmentShader, own, o) => new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...G, ...own }, ...o });
  const quad = new THREE.PlaneGeometry(2, 2);
  const own = { uWorldId: U(tex(world.id, { near: true, wrap: true })), uLights: U(tex(world.lights, { wrap: true, mips: true })), uNearId: U(none), uExt: U(1), uSpin: U(0), uFillAll: U(0), uPx: U(0.001), uWideId: U(none), uWExt: U(1), uBall: U(1) };
  const globeM = mat(GLOBE_V, GLOBE_F, { ...own, uGlow: U(0) }, { depthTest: false, depthWrite: false }), globeG = mat(GLOBE_V, GLOBE_F, { ...own, uGlow: U(1) }, { depthTest: false, depthWrite: false });

  // ---- the ribbons
  const strip = new THREE.BufferGeometry(); strip.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); strip.setIndex([0, 1, 2, 0, 2, 3]);
  function ribbon(seg) {
    const g = new THREE.InstancedBufferGeometry(); g.index = strip.index; g.setAttribute('position', strip.attributes.position);
    const P = new THREE.InstancedInterleavedBuffer(seg.P, 4), I = new THREE.InstancedInterleavedBuffer(seg.I, 4);
    g.setAttribute('aA', new THREE.InterleavedBufferAttribute(P, 4, 0, true)); g.setAttribute('aB', new THREE.InterleavedBufferAttribute(P, 4, 4, true)); g.setAttribute('aIds', new THREE.InterleavedBufferAttribute(I, 4, 0, false));
    g.instanceCount = seg.n; return g;
  }
  const lineU = (kind, smear = 0) => ({ uC: U(v3()), uS: U(1), uLiftBy: U(0), uWide: U(2), uKind: U(new THREE.Vector2(kind, smear)), uAxis: U(v3([0, 1, 0])), uSmear: U(0), uAlpha: U(1), uGlow: U(0), uGlowBy: U(0.5), uTint: U(new THREE.Vector4(0, 0, 0, 0)), uDash: U(0) });
  const lineM = (u, glow, o = {}) => { const m = mat(LINE_V, LINE_F, u, { ...(glow ? ADD : OVER), side: THREE.DoubleSide, ...o }); if (glow) m.uniforms.uGlow = U(1); return m; };
  const farU = lineU(0), farG = ribbon(world.lines), nearU = lineU(1), rimU = lineU(2), footU = lineU(2), smearU = lineU(0, 1), wideU = lineU(3);
  const far = still(new THREE.Mesh(farG, lineM(farU, 0))), farL = still(new THREE.Mesh(farG, lineM(farU, 1))), smear = still(new THREE.Mesh(farG, lineM(smearU, 1)));
  const empty = ribbon({ P: new Int16Array(8), I: new Uint8Array(8), n: 0 });
  const near = still(new THREE.Mesh(empty, lineM(nearU, 0))), nearL = still(new THREE.Mesh(empty, lineM(nearU, 1)));
  const wide_ = still(new THREE.Mesh(empty, lineM(wideU, 0))), wideL = still(new THREE.Mesh(empty, lineM(wideU, 1)));
  const rim = still(new THREE.Mesh(empty, lineM(rimU, 0, { depthTest: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -40 }))), rimL = still(new THREE.Mesh(empty, lineM(rimU, 1))), foot = still(new THREE.Mesh(empty, lineM(footU, 0)));

  // ---- the block
  const blockU = { uC: U(v3()), uS: U(1), uLamp: U(v3()), uCap: U(new THREE.Vector2()), uFill: U(0), uBurst: U(0), uRace: U(0), uGlass: U(1), uKick: U(0), uR0: U(1) };
  const BL = { transparent: true, side: THREE.FrontSide, depthTest: true, depthWrite: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
  const topM = mat(BLOCK_V, BLOCK_F, { ...blockU, uTop: U(1), uGlow: U(0) }, { ...BL, side: THREE.DoubleSide }), sideM = mat(BLOCK_V, BLOCK_F, { ...blockU, uTop: U(0), uGlow: U(0) }, { ...BL, side: THREE.DoubleSide }), topG = mat(BLOCK_V, BLOCK_F, { ...blockU, uTop: U(1), uGlow: U(1) }, { ...ADD, side: THREE.DoubleSide });
  const nil = new THREE.BufferGeometry(); nil.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)); nil.setAttribute('aN', new THREE.BufferAttribute(new Float32Array(3), 3)); nil.setAttribute('aUp', new THREE.BufferAttribute(new Float32Array(1), 1));
  const top = still(new THREE.Mesh(nil, topM)), side = still(new THREE.Mesh(nil, sideM)), topL = still(new THREE.Mesh(nil, topG));

  // ---- the stars: points of the page (they slide a little as the camera falls), behind the ball and its air
  const N = 420, S = new Float32Array(N * 4); let sd = 9; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) { S[i * 4] = rnd() * 2 - 1; S[i * 4 + 1] = rnd() * 2 - 1; S[i * 4 + 2] = rnd(); S[i * 4 + 3] = rnd(); }
  const starG = new THREE.BufferGeometry(); starG.setAttribute('aS', new THREE.BufferAttribute(S, 4)); starG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const starU = { uDpr: U(1), uSlide: U(0) }, stars = still(new THREE.Points(starG, mat(STAR_V, STAR_F, starU, ADD)));

  // ---- the two scenes (drawn in the order given) + the blur
  const scene = new THREE.Scene(), glow = new THREE.Scene(), cam = new THREE.Camera(), ball = still(new THREE.Mesh(quad, globeM)), ballL = still(new THREE.Mesh(quad, globeG));
  [ball, stars, far, wide_, near, foot, side, top, rim].forEach((m, i) => { m.renderOrder = i; scene.add(m); }); [ballL, smear, farL, wideL, nearL, topL, rimL].forEach((m, i) => { m.renderOrder = i; glow.add(m); });
  const opt = { depthBuffer: false, stencilBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType, generateMipmaps: false };
  const rt = [0, 1, 2, 3, 4].map(() => new THREE.WebGLRenderTarget(4, 4, opt)), blur = new THREE.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: BLUR_F, uniforms: { tMap: U(null), uStep: U(new THREE.Vector2()) }, depthTest: false, depthWrite: false });
  const lay = new THREE.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: LAY_F, uniforms: { tMap: U(null), uBy: U(1) }, ...ADD, blendDst: THREE.OneMinusSrcColorFactor });
  const post = new THREE.Scene(), postQ = still(new THREE.Mesh(quad, blur)); post.add(postQ);

  let vw = 1, vh = 1, page = 1, dpr = 1, tier = 2, capDpr = 0, stop = null, eye = null, pose = null, liftNow = 0, flat = null;
  function size() {
    const T = TIERS[tier]; dpr = Math.min(page, T.dpr, capDpr || 9); renderer.setSize(Math.round(vw * dpr), Math.round(vh * dpr), false);
    const k = Math.min(1.5, dpr), w = Math.max(8, Math.round(vw * k)), h = Math.max(8, Math.round(vh * k)); rt[0].setSize(w >> 1, h >> 1); rt[1].setSize(w >> 2, h >> 2); rt[2].setSize(w >> 2, h >> 2); rt[3].setSize(w >> 3, h >> 3); rt[4].setSize(w >> 3, h >> 3);
    G.uRes.value.set(Math.round(vw * dpr), Math.round(vh * dpr)); starU.uDpr.value = G.uPt.value = dpr;
  }
  /** programs compiled beside the show, asked every 10 ms if they are ready. (three.js has compileAsync for it, but that goes on asking after the page was left: its material is gone then, an error in the console) */
  let over = false; const built = (what, to) => { const all = renderer.compile(what, cam, to); return new Promise(done => { const ask = () => { if (!over) for (const m of all) { const p = renderer.properties.get(m).currentProgram; if (!p || p.isReady()) all.delete(m); } if (over || !all.size) done(); else setTimeout(ask, 10); }; setTimeout(ask, 0); }); };
  const sided = new Set(), drop = s => { if (!s) return; for (const x of s.gone) x.dispose(); };
  const api = {
    canvas, renderer, palette,
    resize(w, h, d) { vw = Math.max(1, w); vh = Math.max(1, h); page = Math.min(d || 1, 3); size(); },
    /** another look: numbers only — no program, no picture, no file */
    wear, look: () => look,
    tier(t) { tier = t; size(); }, dprCap(d) { capDpr = d; size(); },
    /** a stop's files → its GPU things (made once, ahead of its spin) */
    build(m) {
      const lines = ribbon(m.lines), wides = ribbon(m.wide), rims = ribbon(m.block.rim), T = new THREE.BufferGeometry(), W = new THREE.BufferGeometry(), n = m.block.top.length / 3, W7 = new THREE.InterleavedBuffer(m.block.walls, 7);
      T.setAttribute('position', new THREE.BufferAttribute(m.block.top, 3, true)); T.setAttribute('aN', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); T.setAttribute('aUp', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1)); T.setIndex(new THREE.BufferAttribute(m.block.faces, 1));
      for (let i = 0; i < m.block.walls.length; i += 7) for (let j = 0; j < 3; j++) m.block.walls[i + j] /= 32767;
      W.setAttribute('position', new THREE.InterleavedBufferAttribute(W7, 3, 0)); W.setAttribute('aN', new THREE.InterleavedBufferAttribute(W7, 3, 3)); W.setAttribute('aUp', new THREE.InterleavedBufferAttribute(W7, 1, 6)); W.setIndex(new THREE.BufferAttribute(m.block.sides, 1));
      const id = tex(m.id, { near: true }), wid = tex(m.wideId, { near: true }), sdf = tex(m.sdf); for (const t of [id, wid, sdf]) renderer.initTexture(t);
      return { ...m, g: { lines, wides, rims, T, W, id, wid, sdf }, gone: [lines, wides, rims, T, W, id, wid, sdf] };
    },
    /** this stop's close-up is the one from now on (null: only the light globe) */
    use(s) {
      if (s === stop) return; stop = s; const g = s && s.g;
      near.geometry = nearL.geometry = g ? g.lines : empty; wide_.geometry = wideL.geometry = g ? g.wides : empty; own.uWideId.value = g ? g.wid : none; rim.geometry = rimL.geometry = foot.geometry = g ? g.rims : empty; top.geometry = topL.geometry = g ? g.T : nil; side.geometry = g ? g.W : nil;
      own.uNearId.value = g ? g.id : none; G.uSdf.value = g ? g.sdf : none;
      if (!s) { G.uNear.value = 0; return; }
      const H = s.head, L = v3(H.c).multiplyScalar(0.55).addScaledVector(v3(H.e), -0.62).addScaledVector(v3(H.n), -0.55).normalize();   // (the lamp: over the block, from the left, a little towards the eye)
      G.uT.value.set(...H.c); G.uE.value.set(...H.e); G.uN.value.set(...H.n); G.uReach.value = H.reach; own.uExt.value = H.ext; G.uWReach.value = H.wreach; own.uWExt.value = H.wext; G.uOwn.value = H.id; wideU.uC.value.set(...H.c); wideU.uS.value = H.ws; G.uSdfExt.value = H.sdf; G.uDeep.value = H.deep;
      nearU.uC.value.set(...H.c); nearU.uS.value = H.ls; for (const u of [blockU, rimU, footU]) { u.uC.value.set(...H.c); u.uS.value = H.bs; } blockU.uLamp.value.copy(L); blockU.uR0.value = H.r;
    },
    /** the flat map's things: made once, ahead of the flight to it, piece by piece (`rest`: a quiet frame), its programs compiled beside the show (a first use that waits for them = 0.3 s of nothing) */
    async land(usa, rest) {
      if (flat) return flat; const made = await createFlat(G, mat, usa, { ADD, OVER, tex, renderer, rest }), all = [...made.day, ...made.night], day = new THREE.Group(), night = new THREE.Group(); day.add(...made.day); night.add(...made.night);
      await rest(); renderer.setRenderTarget(rt[0]); const a = built(night, glow); renderer.setRenderTarget(null); await a; await rest(); await built(day, scene); await rest();
      for (const m of all) m.visible = false; made.day.forEach(m => scene.add(m)); made.night.forEach(m => glow.add(m)); return flat = made;
    },
    flat: () => flat, eye: () => eye,
    capital(p) { if (stop) blockU.uCap.value.set(p[0] * stop.head.e[0] + p[1] * stop.head.e[1] + p[2] * stop.head.e[2], p[0] * stop.head.n[0] + p[1] * stop.head.n[1] + p[2] * stop.head.n[2]); },
    free: drop, stop: () => stop,
    /** THE END: these countries' outlines know which side of them is outside (end-view.js#sideOf) */
    outside(ids) { for (const id of ids) if (!sided.has(id)) { sided.add(id); sideOf(world.lines.P, world.lines.I, id); farG.attributes.aIds.data.needsUpdate = true; } },
    /** who is lit: r = the spin's light (0 … 255), g + b = the wrong pick, a = a missed one at the end (its outline's width, 255 = 5 pt) · the second row: the casino's lights · the third (STUDY, `show.study`): r = won, g = left out */
    paint() { pal.needsUpdate = true; },
    /** THE FRAME: `p` = the pose, `s` = the numbers of the show (stage.js fills them) */
    frame(p, s) {
      pose = p; eye = eyeOf(p); const f = 1 / Math.tan(p.fov / 2), asp = vw / vh, C = eye.C, high = Math.hypot(...C) - 1, zn = Math.max(0.002, Math.min(p.dist * 0.12, high * 0.5)), zf = high + 2.2, e = G.uVP.value.elements, R = eye.R, Up = eye.U, F = eye.F;
      const row = (a, k) => [a[0] * k, a[1] * k, a[2] * k, -(a[0] * C[0] + a[1] * C[1] + a[2] * C[2]) * k], x = row(R, f / asp), y = row(Up, f), z = row(F, 1), sh = 1 - 2 * p.sy, za = (zf + zn) / (zf - zn), zb = -2 * zf * zn / (zf - zn);
      for (let i = 0; i < 4; i++) { e[i * 4] = x[i]; e[i * 4 + 1] = y[i] + sh * z[i]; e[i * 4 + 2] = za * z[i] + (i === 3 ? zb : 0); e[i * 4 + 3] = z[i]; }
      G.uEye.value.set(...C); G.uR.value.set(...R); G.uU.value.set(...Up); G.uF.value.set(...F); G.uLens.value.set(asp / f, 1 / f, sh, Math.min(1, high / 1.1)); own.uPx.value = 2 / f / (vh * dpr);
      G.uTime.value = s.time; G.uCasino.value = s.casino ? 1 : 0; G.uTold.value = s.told || 0; G.uStudy.value = s.study || 0; if (s.won) G.uWon.value.set(s.won[0], s.won[1]); if (s.low) G.uLow.value.set(1 - 2 * s.low[0] / vh, 1 - 2 * s.low[1] / vh); else G.uLow.value.set(0, 0); G.uLand1.value = s.slam || 0; const half = s.half || 0, dark = 1 - (look.a.paper + (look.b.paper - look.a.paper) * half); for (const k in MEANT) lean(k, half); G.uTopHow.value.w = 1 - dark; G.uWave.value.set(s.wave, s.waveW, s.crest, s.mood); G.uLime.value.set(s.lime, s.limeK); G.uNear.value = stop ? s.near : 0; own.uSpin.value = s.spin; own.uFillAll.value = s.glowing;
      const H = stop ? tall(stop.head.r, stop.head.rings.length) * s.lift : 0, close = s.near; liftNow = H; G.uLift.value = H; blockU.uFill.value = s.fill; blockU.uBurst.value = s.burst; blockU.uRace.value = s.race; blockU.uGlass.value = Math.min(1, s.lift * 2); blockU.uKick.value = s.kick;
      const on = !!stop && s.lift > 0.002; for (const m of [side, top, rim, topL, rimL]) m.visible = on; foot.visible = on; near.visible = nearL.visible = wide_.visible = wideL.visible = !!stop && close > 0.004; G.uDim.value = Math.min(1, s.lift * 1.5);
      const wide = (WIDTH.far + (WIDTH.near - WIDTH.far) * close) * dpr, calm = 1 - Math.min(0.72, s.spin * 24); farU.uWide.value = wide; nearU.uWide.value = wideU.uWide.value = WIDTH.near * dpr; const flatNow = s.flat || 0, ballNow = 1 - smooth(flatNow / 0.55); own.uBall.value = ballNow; G.uSky.value = s.sky || 0; farU.uAlpha.value = 0.82 * calm * ballNow * ballNow; nearU.uAlpha.value = wideU.uAlpha.value = 0.95; farU.uGlowBy.value = nearU.uGlowBy.value = wideU.uGlowBy.value = 0.20; far.visible = farL.visible = ballNow > 0.01;
      const dash = f * vh / 2 / p.dist / 9; farU.uDash.value = Math.max(1, Math.round(dash)); if (stop) { nearU.uDash.value = Math.max(1, Math.round(dash * stop.head.ls)); wideU.uDash.value = Math.max(1, Math.round(dash * stop.head.ws)); }
      if (flat) { const on_ = flatNow > 0.001; for (const m of [...flat.day, ...flat.night]) m.visible = on_; if (on_) flat.set(s.usa, dpr); }
      rimU.uLiftBy.value = H; rimU.uWide.value = Math.max(1.1, Math.min(WIDTH.rim, stop ? stop.head.deep / p.dist * f * vh * 0.036 : 9)) * dpr; rimU.uAlpha.value = Math.min(1, s.lift * 3); const w = G.uRimC.value, q = Math.max(s.hollow ? 0.24 : 0, s.tiny || 0), z_ = G.uHot.value; rimU.uTint.value.set(w.x + (z_.x - w.x) * q, w.y + (z_.y - w.y) * q, w.z + (z_.z - w.z) * q, 1); rimU.uGlowBy.value = (0.24 + s.kick * 0.4) * dark; footU.uWide.value = WIDTH.foot * dpr; footU.uAlpha.value = (0.32 + 0.43 * s.fill) * Math.min(1, s.lift * 3); const K = G.uBlk.value; K.lerpVectors(G.uHot.value, G.uPale.value, s.pale || 0); footU.uTint.value.set(K.x, K.y, K.z, 1);
      smear.visible = s.spin > 0.0008; smearU.uSmear.value = -s.spinSign * Math.min(0.24, s.spin * 6.2832 * 1.6); smearU.uAxis.value.set(...s.axis); starU.uSlide.value = s.slide;
      renderer.info.reset();
      const T = TIERS[tier], shining = T.glow && !api.noGlow;
      if (shining) {
        renderer.setRenderTarget(rt[0]); renderer.render(glow, cam); postQ.material = blur; const B = blur.uniforms;
        const pass = (from, to, dx, dy) => { B.tMap.value = from.texture; B.uStep.value.set(dx / to.width, dy / to.height); renderer.setRenderTarget(to); renderer.render(post, cam); };
        pass(rt[0], rt[1], 1, 0); pass(rt[1], rt[2], 0, 1); pass(rt[2], rt[3], 1, 0); pass(rt[3], rt[4], 0, 1); renderer.setRenderTarget(null);
      }
      renderer.clear(); renderer.render(scene, cam);
      if (shining) { postQ.material = lay; lay.uniforms.tMap.value = rt[2].texture; lay.uniforms.uBy.value = 0.62; renderer.render(post, cam); lay.uniforms.tMap.value = rt[4].texture; lay.uniforms.uBy.value = 0.85; renderer.render(post, cam); }
    },
    /** a place on the map → [x, y] on the page (null: round the back); `up` = standing on the block */
    at(p, up = 0) { const k = 1 + (up ? liftNow : 0); if (!eye || p[0] * eye.C[0] + p[1] * eye.C[1] + p[2] * eye.C[2] < 1.002) return null; return spot([p[0] * k, p[1] * k, p[2] * k], eye, pose, vw, vh); },
    noGlow: false, held: () => ({ ...renderer.info.memory }), info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, tier, dpr, canvas: [canvas.width, canvas.height] }),
    /** every program compiled, every picture on the GPU, everything drawn once unseen: the first spin is no hitch */
    warm(p, s) { api.frame(p, { ...s, spin: 0.02, near: 1, lift: 1, fill: 0.5, burst: 0.5, race: 0.5, wave: 0.3, crest: 1, mood: 1 }); api.frame(p, s); },
    dispose() { over = true; drop(stop); if (flat) flat.dispose(); for (const t of [...rt, pal, none, own.uWorldId.value, own.uLights.value, G.uRelief.value, farG, quad, strip, starG]) t.dispose(); for (const sc of [scene, glow]) sc.traverse(o => { if (o.material) o.material.dispose(); }); blur.dispose(); lay.dispose(); renderer.dispose(); try { renderer.forceContextLoss(); } catch { /* gone already */ } },      // (the phone has only a few pictures to give: this one is handed back at once)
  };
  return api;
}
