// JAYWALK — HALLOWEEN (SEASONS 2, Nov 30 2026 — docs/jaywalk.md "SEASONS 2"): part of THE SEASONAL PACK, fetched only in Halloween's window (the city
// timetable's: season.js#HALLOWEEN — seasonal.js asks for it). A VIEW (THE GAMEPLAY LOCK): it draws from (the course's seed, the lane, the cell, the
// run's day) and writes nothing of theirs — the same pumpkin on the same edge on every phone and in every replay.
//   THE PUMPKINS   plain ones on the edge of the ground lanes from the first day, more each week · jack-o'-lanterns mixed in over the last week · on the
//                  day jack-o'-lanterns everywhere. By night their carved faces glow (the recessed inner faces are emissive; the glow billboards + a pool
//                  on the ground carry the bloom, like every other light: no light object)
//   THE BARE TREES some EDGE trees
//   THE GRAVESTONES (the last week) every static prop of a PLAY cell draws as a gravestone a / b / c — the same cell, the same box: the course's
//   THE HEAD       (the day) the jack-o'-lantern over every kid's head — merged into the kid's own geometry (seasonal.js#hatsTo: no draw of its own)
import * as THREE from 'three';
import { MODELS, COLS, SIZE, stoneOf, pumpkinsAt } from './halloween-plan.js';

const DIR = new URL('../../../assets/jaywalk/halloween/', import.meta.url);
export const HALLOWEEN_REV = 1;
export function createHalloween(A) {
  const { kind, unkind, K, KM, X, hsh } = A;
  let G = null, loading = null, F = null, SZ = null, put = 0, stones = 0;
  const GLOW = { value: 0 }, list = [], KEYS = ['h-pumpkin', 'h-jack', 'h-a', 'h-b', 'h-c', 'h-tree'];
  /** the lit material + the carved faces' own light (COLOR_0's alpha mask = `paint`): emissive by night, a touch by day */
  function jackMat() {
    const m = A.lambert(), base = m.onBeforeCompile;
    m.onBeforeCompile = sh => {
      base(sh);
      sh.uniforms.uJack = GLOW;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float paint; varying float jwJack;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  jwJack = paint;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float jwJack; uniform float uJack;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vec3(1.0, 0.62, 0.12) * jwJack * uJack;');
    };
    const key = m.customProgramCacheKey;
    m.userData.jwKey = '-jack';
    if (!/-jack$/.test(key())) m.customProgramCacheKey = () => `${key()}-jack`;
    m.needsUpdate = true;
    return m;
  }
  function load() {
    if (G) return Promise.resolve(true);
    if (!loading) loading = Promise.all(MODELS.map(n => fetch(new URL(`${n}.glb?v=${HALLOWEEN_REV}`, DIR)).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(n)))).then(A.parseGlb))).then(gs => {
      loading = null;
      if (A.dead()) { for (const g of gs) g.dispose(); return false; }
      G = Object.fromEntries(MODELS.map((n, i) => [n, gs[i]]));
      KM['h-pumpkin'] = kind(G.pumpkin, A.lambert(), 90); KM['h-jack'] = kind(G['jack-o-lantern'], jackMat(), 90);
      KM['h-a'] = kind(G['gravestone-a'], A.lambert(), 60); KM['h-b'] = kind(G['gravestone-b'], A.lambert(), 60); KM['h-c'] = kind(G['gravestone-c'], A.lambert(), 60);
      KM['h-tree'] = kind(G['bare-tree'], A.lambert(), 60);
      KM['h-tree'].th = SIZE.tree[0] * KM['h-tree'].hy;   // (DAY SHADOWS: its height per unit of the tree's scale)
      for (const k of KEYS) KM[k].show(false);   // (hidden until a quiet frame shows + warms them — never built mid-run)
      return true;
    }, () => { loading = null; return false; });   // (a failed pack: tried again next time — never thrown)
    return loading;
  }
  return {
    load, ready: () => !!G,
    /** a quiet frame: the kinds come in (seasonal.js#quiet warms them) */
    show() { if (G) for (const k of KEYS) if (KM[k]) KM[k].show(true); },
    frame(f, s) { F = f; SZ = s; put = 0; stones = 0; GLOW.value = f.day ? 0.12 : 1.15; },
    /** an EDGE tree → bare (true = drawn here) */
    bare(x, zz, s, q, i, dim) {
      if (!G || (q.c >= 0 && q.c < COLS) || q.tk === 'palm' || hsh(F.vseed ^ (i * 887), q.c * 13 + 5) >= SZ.bare) return null;
      const h = SIZE.tree[0] * s, w = SIZE.tree[1] * s;
      KM['h-tree'].put(x, 0, zz, w, h, w * 1.5, q.ry * 1.4, 0xffffff, dim * 1.2);
      return KM['h-tree'];
    },
    /** a static prop on a PLAY cell → its gravestone (true = drawn here) */
    stone(q, x, zz, i, dim, lt) {
      if (!G || q.edge || q.big || q.c < 0 || q.c >= COLS) return false;
      const n = stoneOf(hsh, F.vseed, i, q.c), s = SIZE[MODELS[2 + n]];
      const gk = KM[n === 0 ? 'h-a' : n === 1 ? 'h-b' : 'h-c'];
      gk.put(x, 0, zz, s[0], s[1], s[2], q.ry * 0.3, 0xffffff, dim * 1.35);
      K.shadow.put(x, 0.03, zz + 0.06, 1.0, gk.hy * s[1], 0.8, 0, gk.shp, 1, 0, 0.5 * lt);
      stones++;
      return true;
    },
    /** a ground lane in view: its edges' pumpkins */
    lane(i, L, z, lt) {
      if (!G || L.mark) return;
      for (let side = -1; side <= 1; side += 2) {
        pumpkinsAt(hsh, F.vseed, i, side, SZ, list);
        for (let n = 0; n < list.length; n++) {
          const p = list[n], x = X(side < 0 ? -p.x : COLS + p.x), zz = z + p.dz, s = SIZE.pumpkin * p.s;
          const pk = KM[p.jack ? 'h-jack' : 'h-pumpkin'];
          pk.put(x, 0, zz, s, s, s, p.ry, 0xffffff, lt * (F.day ? 1.05 : 1.3));
          K.shadow.put(x, 0.03, zz + 0.04, 0.48 * s, pk.hy * s, 0.4 * s, 0, pk.shp, 1, 0, 0.5 * lt);
          if (p.jack && !F.day && lt > 0.3) {
            K.bill.put(x + Math.sin(p.ry) * 0.2 * s, 0.14 * s, zz + Math.cos(p.ry) * 0.2 * s, 0.42 * s, 0.36 * s, 1, 0, 0xff9a24, 1, 0, 0.62 * lt);
            F.LF(x, 0.035, zz + 0.3, 1.5, 1, 1.15, 0, 0xff8a1c, 1, 0, 0.34 * lt);
          }
          put++;
        }
      }
    },
    /** THE HEAD: the jack-o'-lantern over the kid's own head (seasonal.js#hatGeo's answer: { g, bone }) — its face where his is */
    headGeo(H) {
      const g = G['jack-o-lantern'].clone(), b = G['jack-o-lantern'].boundingBox, w = b.max.x - b.min.x, h = b.max.y - b.min.y, s = H.hw * 2.34 / w, sy = Math.max(s * 0.95, H.hh * 1.16 / h);
      g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(H.cx, H.top - H.hh * 0.94, H.cz), new THREE.Quaternion(), new THREE.Vector3(s, sy, s)));
      g.attributes.paint.array.fill(0);   // (its own colours: never the player's)
      if (!g.index) return { g, bone: H.bone, bald: true };
      const f = g.toNonIndexed(); g.dispose();   // (seasonal.js#withHat reads the hat's triangles in order)
      return { g: f, bone: H.bone, bald: true };   // (bald: his own head + cap fold away inside it — the box would poke through the round pumpkin)
    },
    info: () => ({ models: !!G, pumpkins: put, stones, draws: G ? KEYS.filter(k => KM[k] && KM[k].mesh.visible && KM[k].mesh.count > 0).length : 0 }),
    destroy() { G = null; },
  };
}
