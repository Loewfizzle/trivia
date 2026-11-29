// HIGH RISE — THE TAP BISECT (Nov 29 — docs/highrise.md "THE TAP BISECT"; the pass log docs/games/passes/highrise-tap-bisect.md). LAB ONLY:
// /highrise-play loads it (lazily) when its address has one of these, each combinable, each named on `?fps=2`'s first line; the cartridge never
// does. Ben's iPhone drops ONE frame at nearly every tap; our own pieces are 0.0–0.7 ms of it, a run with no finger + one with no sound do the
// same: these take the picture's own work at a tap away, one kind at a time.
//   &buf=ring   THE CANDIDATE FIX (bufring.js): the boxes' instance buffers (matrix · aColor · aFx · aUp) turn over three sets, every frame; the
//               sparks' + the rings' at each write. Same picture.
//   &up=0       a landing's frame + the next send NO instance data (the boxes, the sparks, the rings): the picture lags by those two frames
//   &fx=0       no tap effect at all: no PERFECT / grow-back / gold / pink ring, no flash, no flare, no bump, no swell, no sparks, no falling piece
//   &bloom=0    no bloom for the whole run, at any tier (by DAY there is none anyway: the day look never draws it)
//   &warm=1     behind the welcome, once: a scratch run through the REAL rules — cuts, perfects, a grow-back, the gold + the pink tape, a miss — drawn
//               where it would be seen, all inside ONE frame whose last draw is the welcome itself (nothing of it is ever shown)
// It works through night.js's `LAB` hooks (o.lab — null in the cartridge: nothing runs) + the scene's own handles, wrapped here.
import * as THREE from 'three';
import { createBufRing } from './bufring.js';
import { createRun, stepTo, tap, isOver } from './engine.js';
import { createTower } from './tower.js';
import { GROW_STREAK } from './tuning.js';
import { KEEP } from './night.js';

/** the frames a landing holds its uploads (&up=0): its own + the next (the ring's, the sparks') */
export const HOLD_FRAMES = 2;
export const SWITCHES = Object.freeze([['buf', 'ring'], ['up', '0'], ['fx', '0'], ['bloom', '0'], ['warm', '1']]);
/** the readout's words: ' · BUF RING · UP 0 …' */
export const tagOf = get => SWITCHES.filter(([k, v]) => get(k) === v).map(([k, v]) => ` · ${k.toUpperCase()} ${v.toUpperCase()}`).join('');

export function createBisect(get) {
  const is = ([k, v]) => get(k) === v, RING = is(SWITCHES[0]), UP0 = is(SWITCHES[1]), FX0 = is(SWITCHES[2]), NOBLOOM = is(SWITCHES[3]), WARM = is(SWITCHES[4]);
  let H = null, box = null, groups = [], hold = 0, sentN = 0, held = 0, turns = 0, warmN = 0, warmDraws = 0, warmMs = 0, warmSaw = {};
  const L = {
    tag: tagOf(get),
    noBloom: NOBLOOM,
    /** night.js, once its meshes are made: { boxes, sparks, rings, sparkA: [attributes], ringA: [attributes] } */
    scene(h) {
      H = h; hold = 0; sentN = 0;
      box = RING ? createBufRing(THREE, h.boxes, ['aColor', 'aFx', 'aUp']) : null;
      groups = [];
      if (RING || UP0) for (const [mesh, names] of [[h.sparks, ['aO', 'aV', 'aT', 'aC']], [h.rings, ['aA', 'aB', 'aP']]]) {
        const attrs = names.map(n => mesh.geometry.attributes[n]);
        groups.push({ attrs, v: Int32Array.from(attrs, a => a.version), pend: false, ring: RING ? createBufRing(THREE, mesh, names) : null });
      }
    },
    /** the frame's boxes are written (`nb` of them): → true = night.js sends them its own way */
    own(nb) {
      if (hold > 0) { H.boxes.count = Math.min(nb, sentN); held++; return false; }   // (what the GPU has is drawn again — never a slot it was not sent this run)
      sentN = nb;
      if (!box) return true;
      box.next(nb); turns++;
      return false;
    },
    /** … and the sparks + the rings (night.js has marked what changed) */
    sent() {
      for (let g = 0; g < groups.length; g++) {
        const G = groups[g]; let ch = false;
        for (let i = 0; i < G.attrs.length; i++) if (G.attrs[i].version !== G.v[i]) ch = true;
        if (hold > 0) { if (ch) { G.pend = true; for (let i = 0; i < G.attrs.length; i++) G.attrs[i].version = G.v[i]; } continue; }   // (held: the change is taken back — sent whole when the hold ends)
        if (!ch && !G.pend) continue;
        G.pend = false;
        if (G.ring) { G.ring.next(-1); turns++; }
        else if (UP0) for (let i = 0; i < G.attrs.length; i++) { const a = G.attrs[i], u = a._updateRange; if (u) { u.offset = 0; u.count = -1; } a.needsUpdate = true; }
        for (let i = 0; i < G.attrs.length; i++) G.v[i] = G.attrs[i].version;
      }
      if (hold > 0) hold--;
    },
    /** the scene's own handles → the ones the stage gets */
    view(api) {
      const was = { events: api.events, fall: api.fall, draw: api.draw, adopt: api.adopt, setBest: api.setBest, setFriend: api.setFriend, warm: api.warm, destroy: api.destroy };
      let run = null, tower = null, best = 0, friend = 0, warmed = !WARM || warmN > 0;   // (a scene rebuilt after a lost context is never warmed again: a run may be on)
      api.adopt = (r, T, snap) => { run = r; tower = T; was.adopt(r, T, snap); };
      api.setBest = (f, flash) => { best = f; was.setBest(f, flash && !FX0); };
      api.setFriend = (f, flash) => { friend = f; was.setFriend(f, flash && !FX0); };
      if (FX0) api.fall = () => {};
      if (FX0 || UP0) api.events = evs => {
        if (UP0) for (let i = 0; i < evs.length; i++) if (evs[i].e === 'land' || evs[i].e === 'out') hold = HOLD_FRAMES;
        if (!FX0) was.events(evs);   // (the frame's draw reads the tower itself: the camera's step stays)
      };
      if (WARM) {
        api.warm = () => warmed && was.warm();
        api.draw = r => {
          if (!warmed && was.warm()) { warmed = true; const t = performance.now(), a = api.io[0], b = api.io[1], c = api.io[2]; try { warmRun(); } catch (e) { console.warn('[warm]', e); } api.io[0] = a; api.io[1] = b; api.io[2] = c; warmMs = performance.now() - t; warmN++; }
          was.draw(r);
        };
      }
      api.destroy = () => { if (box) box.dispose(); for (const G of groups) if (G.ring) G.ring.dispose(); box = null; groups = []; was.destroy(); };
      /** &warm=1 — every tap-time state, drawn for real: the scene's own adopt → events → draw, on a scratch run + tower */
      function warmRun() {
        const keepRun = run, keepT = tower, keepBest = best, keepFriend = friend, R = createRun({ seed: 'warm', mode: 'solo' }), ev = [];
        const T2 = createTower(R, { onFall: (r, f, dx, dz, whole) => was.fall(r, f, dx, dz, whole) }, KEEP);
        was.setBest(0); was.setFriend(0); was.adopt(R, T2);
        const draw = n => { for (let i = 0; i < n; i++) { api.io[0] = R.t + i; api.io[1] = 1000 / 60; api.io[2] = performance.now(); was.draw(R); warmDraws++; } };
        /** the next slab dropped `off` ticks from dead on (null = a miss), then `n` frames of it: the landing's own, its later jobs', the effects in flight */
        const drop = (off, n) => {
          if (isOver(R)) return;
          stepTo(R, R.s0, ev);
          if (R.st === 'slide') { const at = off == null ? R.s0 + R.S - 2 : R.s0 + Math.floor(R.S / 2) + off;   // (none = at the sweep's end: clear of the tower)
            stepTo(R, at - 1, ev); api.io[0] = at - 1; draw(1); tap(R, at, ev); }
          for (const e of ev) warmSaw[e.e] = (warmSaw[e.e] || 0) + 1;
          T2.feed(ev); was.events(ev); ev.length = 0;
          draw(n);
        };
        drop(9, 4); drop(9, 4);                                   // (a cut on each axis: the piece, its sparks — and room to grow back)
        for (let i = 0; i <= GROW_STREAK + 1; i++) drop(0, i < GROW_STREAK ? 2 : 4);   // (the perfects: each streak's ring … the grow-back's)
        was.setBest(R.floor - 1, true); was.setFriend(R.floor - 2, true); draw(3);      // (NEW BEST's + a friend's flash round their tapes)
        drop(null, 4);                                             // (a miss: the whole slab falls)
        was.setBest(keepBest); was.setFriend(keepFriend); was.adopt(keepRun, keepT);
      }
      return api;
    },
    /** (the pass's checks) */
    info: () => ({ tag: L.tag, ring: !!box, set: box ? box.at() : -1, turns, held, warmN, warmDraws, warmMs, warmSaw: { ...warmSaw } }),
  };
  return L;
}
