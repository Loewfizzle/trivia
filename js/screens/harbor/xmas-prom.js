// THE CHRISTMAS PROMENADE (the owner, Nov 29 2026 — docs/harbor.md "THE CHRISTMAS PROMENADE"): THE BIG TREE on the compass, the PRESENTS growing under it,
// the velvet BOWS on the benches, warm LIGHTS on the two promenade trees. LAZY: loaded in the season / by a force only, its art after the reveal (0 in the
// boot). THE LIGHT RULE: no live light — every look is a picture baked offline from the 3D models with each bulb a real light (scripts/bake/xmas.mjs), only
// its opacity changes here; pictures decoded off the frame (createImageBitmap); nothing allocated in a running frame; each piece its own A/B switch.
//   THE TREE      day · gold · night-unlit, and the LIT stages (¼ · ½ · ¾ · all · all + the star): duskLevel() walks them bottom-up, cross-fading; the four
//                 middle stages are fetched a little before the lighting + let go after it. THE POOL on the stones + (wet stones only) THE REFLECTION lie
//                 under everyone; the tree + the presents are ONE depth-sorted piece (people pass in front + behind)
//   THE PRESENTS  one row a count of the atlas (the day's row is cut out at the decode): day · gold · night · lit by the bulbs
//   THE TWINKLE   a few baked glows on bulbs we see, breathing (opacity only; none at tier 0 / reduced motion); the star's gleam as it lights
//   THE LIGHTS    warm mini lights on the maple's + the crabapple's own branches (their plan: core/harbor-trees.js), baked into one picture a tree: the light
//                 on the bark + the snow, the points; they sway with the crown. THE CHRISTMAS RAMP: only the lowest share lit (the sign's day, bottom-up)
//   THE BOWS      drawn INTO the benches' sprites (still.js#deco — so the crisp overlay shows them too)
import { project, groundY } from '../../core/harbor-layout.js';
import { XTREE } from '../../core/harbor-holidayfolk.js';
import { treePlan } from '../../core/harbor-trees.js';
import { rampRanks } from '../../core/harbor-holiday.js';
import { rngFrom, hashString } from '../../core/rng.js';
import { safeCtx, freeCanvases, BAKE_CAP } from '../../ui/canvas-safe.js';

const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = t => { const k = clamp01(t); return k * k * (3 - 2 * k); };
const ART = '/assets/city/christmas/', TAU = Math.PI * 2;
/** THE DUSK LIGHTING (s): each stage's cross-fade [from, to] — bottom-up, then the star LAST; off: the lights-out fade at 1 am */
export const DUSK = Object.freeze({ stages: [[0, 1.7], [1.5, 3.2], [3, 4.7], [4.5, 6.1], [6.5, 7.6]], gleam: [6.5, 8.3], off: 5, prep: 600 });
/** PURE — s since the lights came on → the level 0 (dark) … 5 (all + the star): whole = that picture, between two = their cross-fade */
export function duskLevel(s) {
  if (!(s > 0)) return 0;
  const S = DUSK.stages; let lv = 0;
  for (let i = 0; i < S.length; i++) lv += ease((s - S[i][0]) / (S[i][1] - S[i][0]));
  return s >= S[S.length - 1][1] ? S.length : lv;
}
/** PURE — the evening's light: ev = core/harbor-xmas.js#xmasEvening → { level 0..5, k (the whole's opacity: the 1 am fade) } */
export function treeLight(ev) {
  if (ev.off != null) return ev.off < DUSK.off ? { level: 5, k: 1 - ease(ev.off / DUSK.off) } : { level: 0, k: 0 };
  return { level: duskLevel(ev.on), k: 1 };
}
/** the lit pictures by level (0 = the night-unlit base) */
export const LEVELS = Object.freeze(['s1', 's2', 's3', 's4', 'full']);
/** the presents in their atlas: a look's column */
const GCOL = { day: 0, gold: 1, night: 2, lit: 3 };
const TWINKLE_N = 9, LITE = { r: [255, 92, 70], g: [120, 255, 150], b: [130, 170, 255], a: [255, 190, 90], w: [255, 232, 196] };
/** the bow (Grok's art): its knot = the attach point, its height in world units — ONE big bow centred on each backrest (0.4 of the backrest's height — Grok's
 *  size, a bow on each end — is 4 pt on a phone: nothing; 1.2 u = 15–18 pt reads as a red bow at arm's length) */
export const BOW = Object.freeze({ w: 883, h: 1198, kx: 441, ky: 349, tall: 1.28, at: 1.04 });

/** PURE — the mini lights of one promenade tree (its own plan's branches, seeded): [{ u, v (world units from the trunk's foot), tw }] */
export function treeLights(t, opt = {}) {
  const P = treePlan(t, { season: 'winter', phase: 0.3, i: opt.i || 0 }), r = rngFrom(hashString(`xtl|${Math.round(t.x * 10)}|${t.kind}`)), out = [], crab = t.kind === 'crab';
  const gap = crab ? 0.36 : 0.42, near = (u, v) => out.some(q => Math.hypot(q.u - u, q.v - v) < gap * 0.8);
  for (const s of P.segs) {
    if (s.d < 1 || s.d > 5) continue;                       // (the limbs + the branches; the trunk and the finest twigs stay bare)
    const len = Math.hypot(s.x1 - s.x0, s.y1 - s.y0), n = Math.max(1, Math.round(len / gap));
    for (let i = 0; i < n; i++) { const f = (i + 0.2 + 0.6 * r()) / n, u = s.x0 + (s.x1 - s.x0) * f, v = s.y0 + (s.y1 - s.y0) * f; if (v > t.trunk * 0.9 && !near(u, v)) out.push({ u, v, tw: r() }); }
  }
  return out.slice(0, crab ? 70 : 130);
}

let metaP = null;
const loadMeta = () => metaP || (metaP = fetch(`${ART}prom.json`).then(r => (r.ok ? r.json() : Promise.reject(new Error(`prom.json ${r.status}`)))).catch(e => { metaP = null; throw e; }));
/** a picture fetched + decoded OFF the frame; box: the part of it to keep (the presents' row) */
async function pic(f, box = null) {
  const b = await fetch(`${ART}${f}`).then(r => (r.ok ? r.blob() : Promise.reject(new Error(`${f} ${r.status}`))));
  if (typeof createImageBitmap === 'function') { try { return box ? await createImageBitmap(b, box[0], box[1], box[2], box[3]) : await createImageBitmap(b); } catch { /* the image way */ } }
  const u = URL.createObjectURL(b), i = new Image(); i.src = u; await i.decode(); URL.revokeObjectURL(u);
  if (!box) return i;
  const c = document.createElement('canvas'); c.width = box[2]; c.height = box[3]; const x = safeCtx(c); if (x) x.drawImage(i, -box[0], -box[1]);
  return c;
}
const drop = p => { if (p && p.close) { try { p.close(); } catch { /* gone */ } } else if (p && p.getContext) p.width = p.height = 0; };

/** C = { still() } — scene-holiday.js drives it; E (its env, one object, kept): see frame() */
export function createXmasProm() {
  const SW = (typeof location !== 'undefined' && location.search) || '', off = n => new RegExp(`[?&]${n}=0(&|$)`).test(SW);
  const OFF = { tree: off('xtree'), gifts: off('xgifts'), bows: off('xbows'), lights: off('xtlights') };
  const P = Object.create(null);                            // the pictures by name
  const busy = new Set(), failed = new Map();
  let M = null, size = '', giftN = -1, dead = false, E = null, gen = 0, bowKey = 0, fade0 = 0, tw = [], glow = null, gleamCv = null, awayHid = false;
  // THE SCHOOL-BOOK FIX — A RETURN SHOWS EVERY PIECE IN ITS FIRST FRAME (the owner, Dec 3): the pictures this frame wants (wantNow) + a return's cut —
  // the art is fetched again under the held picture (AWAY, LIGHT keeps none of it: 0 MB kept), the scene's hold waits for backReady(), and a piece
  // that came back under the hold shows at once (cutBack: no 0.9 s fade-in, no pop after the city is up)
  const wantNow = new Set(); let cutBack = false;
  const stat = { drawn: 0, level: 0, k: 0, gifts: 0, pics: 0, lights: {}, rect: null, wet: 0, bows: false };
  const item = { z: 0, draw: c => drawTree(c) }, items = [item], none = [];

  // ---- the art: what shows now is fetched once; a hidden page keeps none of it (AWAY, LIGHT) — the return fetches it again, under the held picture
  function want(name, file, box = null) {
    wantNow.add(name);
    if (P[name] || busy.has(name) || dead || awayHid) return;
    const f = failed.get(name); if (f && performance.now() - f < 8000) return;
    busy.add(name); const g = gen;
    pic(file, box).then(p => { busy.delete(name); if (dead || g !== gen) { drop(p); return; } P[name] = p; stat.pics++; if (name === 'bowD' || name === 'bowN') bowKey++; }, e => { busy.delete(name); failed.set(name, performance.now()); console.warn('[harbor] christmas art', e); });
  }
  const free = n => { if (P[n]) { drop(P[n]); delete P[n]; } };
  function freeAll() { gen++; busy.clear(); for (const n of Object.keys(P)) free(n); giftN = -1; for (const k of Object.keys(lit)) { if (lit[k].cv) freeCanvases(lit[k].cv); if (lit[k].prev) freeCanvases(lit[k].prev); delete lit[k]; } bowKey++; }
  const onVis = () => { const h = document.visibilityState === 'hidden'; if (h === awayHid) return; awayHid = h; if (h) freeAll(); else cutBack = true; };
  document.addEventListener('visibilitychange', onVis);

  function bakeGlows() {
    if (glow) return;
    glow = {};
    for (const [k, c] of Object.entries(LITE)) { const cv = document.createElement('canvas'); cv.width = cv.height = 32; const x = safeCtx(cv); if (!x) continue; const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, `rgba(255,250,236,0.95)`); g.addColorStop(0.18, `rgba(${c},0.7)`); g.addColorStop(0.5, `rgba(${c},0.2)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, 32, 32); glow[k] = cv; }
    gleamCv = document.createElement('canvas'); gleamCv.width = gleamCv.height = 96; const x = safeCtx(gleamCv);
    if (x) { x.translate(48, 48); for (const [a, L] of [[0, 46], [Math.PI / 2, 46], [Math.PI / 4, 24], [-Math.PI / 4, 24]]) { x.save(); x.rotate(a); const g = x.createLinearGradient(-L, 0, L, 0); g.addColorStop(0, 'rgba(255,226,150,0)'); g.addColorStop(0.5, 'rgba(255,250,232,0.95)'); g.addColorStop(1, 'rgba(255,226,150,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(-L, 0); x.quadraticCurveTo(0, -2.4, L, 0); x.quadraticCurveTo(0, 2.4, -L, 0); x.fill(); x.restore(); } const g = x.createRadialGradient(0, 0, 0, 0, 0, 22); g.addColorStop(0, 'rgba(255,240,196,0.7)'); g.addColorStop(1, 'rgba(255,220,140,0)'); x.fillStyle = g; x.fillRect(-24, -24, 48, 48); }
  }
  function pickTwinkles() {
    // (a few of the bulbs we can see, far apart, one a colour in turn — the same on every phone)
    const r = rngFrom(hashString('xmas|twinkle')), left = M.twinkle.slice(); tw = [];
    while (tw.length < TWINKLE_N && left.length) { let b = -1, bd = -1; for (let i = 0; i < left.length; i++) { const d = tw.reduce((m, q) => Math.min(m, Math.hypot(q.x - left[i][0], q.y - left[i][1])), 1e9) * (0.75 + 0.5 * r()); if (d > bd) { bd = d; b = i; } } const q = left.splice(b, 1)[0]; tw.push({ x: q[0], y: q[1], c: q[2], lv: q[3] + 1, f: 0.16 + 0.16 * r(), ph: r() }); }
  }

  /** once a frame, before the passes. e: { L, prom (xmasProm's pieces) | null, ev (xmasEvening), T (the tones), lamps 0..1, power 0..1, fade 0..1, tier, motion, t (s), wet 0..1, snow 0..1, dpr, shown, sway(i) } */
  function frame(e) {
    E = e;
    if (dead || awayHid || !e.prom || !e.L || !e.L.medallion) { if (!e.prom && stat.pics) { freeAll(); stat.pics = 0; } return; }
    wantNow.clear();
    const sz = e.tier === 0 ? 'lo' : 'hi';
    if (sz !== size) { if (size) freeAll(); size = sz; }
    if (!M) { if (!busy.has('meta') && !(failed.get('meta') && performance.now() - failed.get('meta') < 8000)) { busy.add('meta'); loadMeta().then(m => { busy.delete('meta'); M = m; pickTwinkles(); }, () => { busy.delete('meta'); failed.set('meta', performance.now()); }); } return; }
    const q = e.prom, Lt = e.light, k = sz === 'lo' ? M.lo : 1;
    if (q.tree && !OFF.tree) {
      for (const n of ['day', 'gold', 'night', 'full']) want(n, `tree-${n}-${sz}.webp`);
      want('pool', 'tree-pool.webp'); if (e.wet > 0.02) want('refl', 'tree-refl.webp');
      // (the stages: ready before their moment, let go once the star is lit)
      const near = e.until != null && e.until < DUSK.prep, going = Lt.level > 0 && Lt.level < 5;
      for (const n of ['s1', 's2', 's3', 's4']) { if (near || going) want(n, `tree-${n}-${sz}.webp`); else free(n); }
      bakeGlows();
    } else for (const n of ['day', 'gold', 'night', 'full', 's1', 's2', 's3', 's4', 'pool', 'refl']) free(n);
    const g = q.tree && !OFF.gifts ? q.gifts : 0;
    if (g !== giftN) { free('gifts'); gen++; busy.clear(); giftN = g; }
    if (g > 0) { const w = Math.round(M.gift.w * k) * 4, h = Math.round(M.gift.h * k); want('gifts', `gifts-${sz}.webp`, [0, (Math.max(1, Math.min(M.gift.n, g)) - 1) * h, w, h]); }
    if (q.bows && !OFF.bows) { want('bowD', 'bow-day.webp'); want('bowN', 'bow-night.webp'); } else { if (P.bowD || P.bowN) bowKey++; free('bowD'); free('bowN'); }
    stat.bows = !!(P.bowD && P.bowN);
    if (treeIn()) { if (!fade0) fade0 = cutBack ? e.t - 1 : e.t; cutBack = false; } else fade0 = 0;
    stat.level = +Lt.level.toFixed(2); stat.k = +Lt.k.toFixed(2); stat.gifts = g; stat.wet = e.wet;
  }
  const treeIn = () => !!(P.day && P.night && P.gold && P.full);
  /** the night's share of the base looks + the lit pictures' strength (a lit tree at dusk: never a black cut-out on a pale city) */
  const nightOf = e => { const T = e.T || {}; return clamp01(Math.max(T.night || 0, 1 - clamp01((T.day || 0) + (T.gold || 0)))); };
  const litA = e => e.light.k * (0.62 + 0.38 * nightOf(e)) * clamp01(e.power == null ? 1 : e.power);
  const footOf = e => { const m = e.L.medallion; return project(e.L.cam, m.x + XTREE.dx, 0, m.z); };
  const inK = e => (e.fadeIn === 0 ? 1 : clamp01((e.t - fade0) / 0.9));

  function drawTree(c) {
    const e = E, has = treeIn(); if (!e || !e.prom || !M || (!has && !P.gifts)) return;
    const [fx, fy] = footOf(e), ppu = e.L.cam.F / e.L.medallion.z / M.ppu, n = nightOf(e), gk = clamp01((e.T && e.T.gold) || 0) * (1 - n), A = litA(e), lv = e.light.level, a0 = c.globalAlpha * e.fade;
    c.save();
    if (has) {
      const k = inK(e), w = M.tree.w * ppu, h = M.tree.h * ppu, x = fx - M.tree.footX * ppu, y = fy - M.tree.footY * ppu;
      const put = (p, a) => { if (p && a > 0.003) { c.globalAlpha = a0 * k * a; c.drawImage(p, x, y, w, h); } };
      if (n < 0.999) put(P.day, 1); put(P.gold, gk); put(P.night, n);   // (a lit picture holds only what its light changes: the base always under it)
      if (lv > 0 && A > 0.003) {
        const i = Math.min(4, Math.floor(lv)), f = lv >= 5 ? 1 : lv - i, lo = i > 0 ? P[LEVELS[i - 1]] || (i === 4 ? P.full : null) : null, hi = P[LEVELS[i]] || P.full;
        if (lv >= 5) put(P.full, A); else { if (lo) put(lo, A); if (f > 0) put(hi, A * f); }
        // THE TWINKLE + the star's gleam
        if (e.motion && e.tier > 0 && glow) {
          c.globalCompositeOperation = 'lighter';
          for (let j = 0; j < tw.length; j++) { const q = tw[j]; if (q.lv > lv) continue; const s = 0.5 + 0.5 * Math.sin((e.t * q.f + q.ph) * TAU), r = 13 * ppu * M.ppu / 44; c.globalAlpha = a0 * k * A * n * 0.62 * s * s; if (c.globalAlpha > 0.01) c.drawImage(glow[q.c], x + q.x * ppu - r, y + q.y * ppu - r, r * 2, r * 2); }
          const G = DUSK.gleam, s = e.ev && e.ev.off == null ? (e.ev.on - G[0]) / (G[1] - G[0]) : -1;
          if (s > 0 && s < 1 && gleamCv) { const z = Math.sin(Math.PI * s), r = (0.5 + 0.7 * z) * M.ppu * ppu * 1.5; c.globalAlpha = a0 * k * z; c.drawImage(gleamCv, x + M.tree.footX * ppu - r, y + (M.tree.footY - (M.H + 0.42) * M.ppu) * ppu - r, r * 2, r * 2); }
          c.globalCompositeOperation = 'source-over';
        }
      }
      stat.rect = { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), foot: [Math.round(fx), Math.round(fy)] };
    }
    if (P.gifts && giftN > 0 && (has || OFF.tree)) {
      const g = P.gifts, sw = g.width / 4, sh = g.height, w = M.gift.w * ppu, h = M.gift.h * ppu, x = fx - M.gift.footX * ppu, y = fy - M.gift.footY * ppu, k = OFF.tree ? 1 : inK(e);
      const col = (id, a) => { if (a > 0.003) { c.globalAlpha = a0 * k * a; c.drawImage(g, GCOL[id] * sw, 0, sw, sh, x, y, w, h); } };
      col('day', n < 0.999 ? 1 : 0); col('gold', gk); col('night', n); col('lit', A * clamp01(lv));
    }
    c.restore();
    stat.drawn++;
  }
  /** under everyone: the pool on the stones (it grows with the stages) + the wet stones' reflection */
  function ground(c) {
    const e = E; if (!e || !e.prom || !M || awayHid || !e.prom.tree || OFF.tree || !treeIn()) return;
    const lv = e.light.level, A = litA(e) * e.fade * inK(e); if (lv <= 0 || A < 0.004) return;
    const [fx, fy] = footOf(e), u = e.L.cam.F / e.L.medallion.z, n = nightOf(e);
    c.save(); c.globalCompositeOperation = 'lighter';
    if (P.refl && e.wet > 0.02) { const s = u / M.ppu / M.refl.k, w = M.refl.w * s, h = M.refl.h * s, yb = groundY(e.L.cam, 35.6); c.save(); c.beginPath(); c.rect(0, fy, e.L.cam.W, Math.max(1, yb - fy)); c.clip(); c.globalAlpha = A * n * clamp01(e.wet) * 0.75 * clamp01(lv / 5); c.drawImage(P.refl, fx - M.refl.footX * s, fy, w, h); c.restore(); }
    if (P.pool) { const p = M.pool, s = u / p.ppu, w = p.w * s, h = p.h * s, x = fx - p.footX * s, y = fy - p.footY * s, i = Math.min(3, Math.ceil(lv) - 1), f = Math.min(1, lv - i); const row = (j, a) => { if (j >= 0 && a > 0.003) { c.globalAlpha = Math.min(1, A * n * a); c.drawImage(P.pool, 0, j * p.h, p.w, p.h, x, y, w, h); } };
      row(i - 1, i > 0 ? 1 - f : 0); row(i, f); }
    c.restore();
  }
  // ---- THE LIGHTS ON THE TWO PROMENADE TREES: one picture a tree (the light on its bark + snow, the points), + a few that twinkle.
  // THE CHRISTMAS RAMP (core/harbor-holiday.js#xmasRamp): only the LOWEST share of its lights is baked in (e.share × n, bottom-up — the sign's day); a new
  // share re-bakes it once — while it shines the old picture stays under the new one, cross-fading over fadeS (the shared lights never dip: 'lighter' sums)
  const lit = Object.create(null);
  /** the tree's lights, their ramp ranks, its plan (pure + seeded: once a tree) */
  function ptsOf(t, i) {
    const id = `p${i}`; let q = lit[id];
    if (q && q.tx === t.x && q.tz === t.z) return q;
    const pts = treeLights(t, { i: t.v ?? i }), plan = treePlan(t, { season: 'winter', phase: 0.3, i: t.v ?? i }), rank = new Int16Array(pts.length);
    rampRanks(pts.map(p => p.v), pts.map(p => p.u), rank);
    return (lit[id] = { tx: t.x, tz: t.z, pts, plan, rank });
  }
  function litOf(e, t, i, dpr) {
    const cam = e.L.cam, s = cam.F / t.z, snow = e.snow > 0.25 ? 1 : 0, id = `t${i}`, Q = ptsOf(t, i), n = Q.pts.length, k = Math.round(clamp01(e.share == null ? 1 : e.share) * n);
    let o = lit[id];
    if (o && o.W === cam.W && o.H === cam.H && o.tx === t.x && o.tz === t.z && o.dpr === dpr && o.snow === snow && o.k === k) return o;
    // (the share moved while it shines → the picture it showed fades out under the new one; a resize / the snow / off-screen = simply the new one)
    const fade = !!(o && o.k !== k && o.W === cam.W && o.H === cam.H && o.dpr === dpr && o.snow === snow && e.strings > 0.01);
    const pad = 0.5, w = t.w + 2 * pad, h = t.h + 2 * pad + t.trunk * 0.4, [fx, fy] = project(cam, t.x, 0, t.z), x0 = fx - w / 2 * s, y0 = fy - (t.trunk + t.h + pad) * s;
    let cv = o ? o.cv : null, prev = o ? o.prev : null;
    if (fade) { const sw = prev || document.createElement('canvas'); prev = cv; cv = sw; } else if (prev) { prev.width = prev.height = 0; prev = null; }
    if (!cv) cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil(w * s * dpr)); cv.height = Math.max(1, Math.ceil(h * s * dpr));
    const x = safeCtx(cv); if (!x) return null;
    x.setTransform(dpr, 0, 0, dpr, -x0 * dpr, -y0 * dpr);
    const pts = Q.pts.filter((p, j) => Q.rank[j] < k), top = pts.reduce((m, p) => Math.max(m, p.v), -1e9), X = u => fx + u * s, Y = v => fy - v * s;
    x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    // the warm light lying on the branches (wider + brighter where snow lies on them — up to the highest lit light), a soft glow about each light, its point
    for (const g of Q.plan.segs) { if (g.d < 1 || g.d > 5 || Math.min(g.y0, g.y1) > top) continue; x.strokeStyle = `rgba(255,${snow ? 206 : 176},${snow ? 146 : 104},${snow ? 0.2 : 0.17})`; x.lineWidth = Math.max(0.5, (g.w0 * 0.75 + (snow ? 0.03 : 0)) * s); x.beginPath(); x.moveTo(X(g.x0), Y(g.y0)); x.lineTo(X(g.x1), Y(g.y1)); x.stroke(); }
    for (const p of pts) { const px = X(p.u), py = Y(p.v), R = 0.34 * s, g = x.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, 'rgba(255,190,108,0.3)'); g.addColorStop(0.45, 'rgba(255,170,84,0.09)'); g.addColorStop(1, 'rgba(255,170,80,0)'); x.fillStyle = g; x.fillRect(px - R, py - R, R * 2, R * 2); }
    for (const p of pts) { const px = X(p.u), py = Y(p.v), r = Math.max(0.55, 0.055 * s); x.fillStyle = 'rgba(255,206,134,0.95)'; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,240,206,0.95)'; x.beginPath(); x.arc(px, py, r * 0.55, 0, TAU); x.fill(); }
    const order = pts.slice().sort((a, b) => a.tw - b.tw).slice(0, 7);
    o = lit[id] = { W: cam.W, H: cam.H, tx: t.x, tz: t.z, dpr, snow, k, cv, prev, f0: fade ? e.t : -1e9, x: x0, y: y0, w: w * s, h: h * s, foot: fy, s, tw: order.map((p, j) => ({ x: X(p.u), y: Y(p.v), f: 0.14 + 0.05 * j % 0.2 + 0.02 * j, ph: p.tw * 7 })), n: pts.length };
    stat.lights[id] = { kind: t.kind, n: pts.length, of: n, x: Math.round(x0), y: Math.round(y0), w: Math.round(w * s), h: Math.round(h * s) };
    return o;
  }
  /** pass: 'ground' = the crabapple (its crown stands behind the people) · 'top' = the framing maple (over them) */
  function lights(c, pass) {
    const e = E; if (!e || !e.prom || !e.prom.lights || OFF.lights || awayHid || !e.L || !(e.strings > 0.01)) return;
    const a = c.globalAlpha * e.strings * e.fade * clamp01(e.power == null ? 1 : e.power), T = e.L.trees || [];
    for (let i = 0; i < T.length; i++) {
      const t = T[i]; if (t.kind === 'crab' ? pass !== 'ground' : !t.big || pass !== 'top') continue;
      const o = litOf(e, t, i, Math.min(BAKE_CAP, Math.max(1, e.dpr))); if (!o) continue;
      const sw = e.sway ? e.sway(i) : 0, f = o.prev ? clamp01((e.t - o.f0) / (e.fadeS || 2.5)) : 1;
      if (o.prev && f >= 1) { o.prev.width = o.prev.height = 0; o.prev = null; }
      c.save();
      // (the crabapple stands BEHIND the speakeasy's blade: never a light over its letters)
      if (pass === 'ground' && e.blade) { const b = e.blade; c.beginPath(); c.rect(o.x - 20, o.y - 20, o.w + 40, o.h + 40); c.rect(b.x, b.y, b.w, b.h); c.clip('evenodd'); }
      if (sw) c.transform(1, 0, -sw, 1, sw * o.foot, 0);
      c.globalCompositeOperation = 'lighter';
      if (o.prev) { c.globalAlpha = a * (1 - f); c.drawImage(o.prev, o.x, o.y, o.w, o.h); }
      c.globalAlpha = a * f; c.drawImage(o.cv, o.x, o.y, o.w, o.h);
      if (e.motion && e.tier > 0) { bakeGlows(); for (let j = 0; j < o.tw.length; j++) { const q = o.tw[j], v = 0.5 + 0.5 * Math.sin((e.t * q.f + q.ph) * TAU), r = 0.3 * o.s; c.globalAlpha = a * f * 0.8 * v * v; if (c.globalAlpha > 0.01 && glow) c.drawImage(glow.w, q.x - r, q.y - r, r * 2, r * 2); } }
      c.restore();
    }
  }
  // ---- THE BOWS: into the bench's own sprite (still.js#deco)
  const deco = {
    /** a key that changes with what is drawn ('' = none) */
    key: () => (stat.bows && E && E.prom && E.prom.bows && !awayHid ? `bow${bowKey}` : ''),
    /** how far past the bench's own box the bow reaches (pt) */
    box: (cam, b) => { const s = cam.F / b.z, [x, y] = bowAt(cam, b), h = BOW.tall * s, w = h * BOW.w / BOW.h; return { x: x - w * BOW.kx / BOW.w, y: y - h * BOW.ky / BOW.h, w, h }; },
    draw: (x, cam, b, T) => { const q = deco.box(cam, b), n = clamp01(Math.max((T && T.night) || 0, 1 - clamp01(((T && T.day) || 0) + ((T && T.gold) || 0)))); x.save(); x.imageSmoothingQuality = 'high'; if (n < 0.999) { x.globalAlpha = 1; x.drawImage(P.bowD, q.x, q.y, q.w, q.h); } if (n > 0.003) { x.globalAlpha = n * 0.76; x.drawImage(P.bowN, q.x, q.y, q.w, q.h); } x.restore(); },
  };
  /** the knot's place: the top rail of the backrest, its middle (the water bench is seen from behind: its back is the near side) */
  function bowAt(cam, b) { const back = b.face === 'water' ? b.z - 0.05 : b.z + 1.15; return project(cam, b.x, BOW.at, back); }

  return {
    frame, ground, lights, deco,
    /** the near pass's piece (people.js's extras), depth-sorted at the tree's foot */
    items(e2) { const e = E; if (!e || !e.prom || !e.prom.tree || !M || awayHid || (!treeIn() && !P.gifts)) return none; item.z = e.L.medallion.z; return items; },
    ready: () => treeIn(),
    /** THE SCHOOL-BOOK FIX: every picture this frame wants is in (a failed one never holds it) — the return's held picture waits for it */
    backReady: () => { if (dead || !E || !E.prom) return true; if (awayHid) return false; if (!M) return !!failed.get('meta'); for (const n of wantNow) if (!P[n] && !failed.get(n)) return false; return true; },
    debug: () => ({ ...stat, size, pics: Object.keys(P), in: fade0 && E ? +Math.min(1, Math.max(0, (E.t - fade0) / 0.9)).toFixed(2) : 0, off: OFF, meta: !!M, twinkles: tw.length }),
    free: freeAll,
    destroy() { dead = true; document.removeEventListener('visibilitychange', onVis); freeAll(); if (glow) freeCanvases(...Object.values(glow)); if (gleamCv) freeCanvases(gleamCv); glow = gleamCv = null; M = null; },
  };
}
