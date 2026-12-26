// BOT BLITZ — THE REST ARRIVES (P4E — docs/botblitz.md "THE FIRST START"): what the first frame did not wait for, one after another, in the order THIS run needs it: the sounds of the first half minute, the
// mothership, the next zone's sky, MEGA BOT, THE UFO, THE BRUTE, the other sounds, THE BOSS. A model: its bytes (feed.js) → its maths (a worker) → its pictures (decoded off the page's thread) → the graphics
// chip, one thing a frame (view.js#land). It says whether all of it will be there in time (THE DEADLINES), asks again at every ship for what failed, and keeps the names of what came too late (the run's note).
// Pure but for what it is handed: no three.js, no page.
import { SIZE, MODELS, DUE, SOUNDS, SOUND_B } from './needs.js';

/** how much of the line's speed is counted on · what a file costs before its first byte + from its last byte to the screen (s) */
export const TRUST = 0.8, ASK_S = 0.35;
/** a file that brings nothing for so long (ms) holds nobody up: the next one sets off beside it */
export const QUIET_MS = 3000;
/** (a run that goes on: THE BOSS comes at 4:01 whatever happens) */
const BOSS_AT = 200;

/** createArrivals({ feed, land(name) → promise of true (it is on the chip), sky() → { id, go } the next zone's painting, sounds(names) → promise, has(n) → is that sound here }) */
export function createArrivals({ feed, land, sky = null, sounds = null, has = () => true, test = null, quiet = QUIET_MS }) {
  let at = 0, first = [], line = [], busy = null, dead = false, round = 0; const here = new Set(), bad = new Set(), tooLate = new Set(), subs = new Set(), aside = new Set();
  const tell = () => { for (const f of subs) f(); };
  const M = name => ({ id: name, model: true, left: () => feed.left(`glb/${name}`), go: async () => { const mine = round, ok = await land(name); if (mine !== round) return; if (ok) { here.add(name); bad.delete(name); } else bad.add(name); } });
  const Z = i => ({ id: `sounds ${i + 1}`, left: () => SOUND_B[i] * SOUNDS[i].filter(n => !has(n)).length / SOUNDS[i].length, go: async () => { await sounds(SOUNDS[i]); if (SOUNDS[i].some(n => !has(n))) bad.add(`sounds ${i + 1}`); else bad.delete(`sounds ${i + 1}`); } });
  const K = { id: 'sky', left: () => { const s = sky(); return s && SIZE[s.id] ? feed.left(s.id) : 0; }, go: () => { const s = sky(); return s ? s.go() : null; } };
  /** when is it due, in seconds of THIS run (what the first seconds show: at once) */
  const dueAt = (name, t0) => (name === 'boss' && at > 0 ? BOSS_AT : DUE[name]) - t0, due = name => (first.includes(name) ? -1 : dueAt(name, at));
  /** resolves once nothing of it came for QUIET_MS (what is here already and only goes to the chip is not stuck) */
  const still = j => new Promise(ok => { let had = j.left(), t = 0; const step = 500, w = setInterval(() => { const l = j.left(); t = l !== had || l <= 0 ? 0 : t + step; had = l; if (!aside.has(j) || dead) { clearInterval(w); ok(); } else if (t >= quiet) { clearInterval(w); ok(); } }, step); });
  async function pump() {
    if (busy || dead) return;
    while (line.length && !dead) { busy = line.shift(); const j = busy, t0 = test ? test() : 0, done = (async () => { try { await j.go(); } catch { bad.add(j.id); } if (test) test(j.id, t0); aside.delete(j); tell(); })(); aside.add(j); await Promise.race([done, still(j)]); busy = null; tell(); }
  }
  const put = j => { if (!line.some(q => q.id === j.id) && ![...aside].some(q => q.id === j.id) && !here.has(j.id)) line.push(j); };
  const api = {
    /** the start's files are here: the rest sets off. `t` = how far into a run this one begins (s) · `need` = the models its first seconds show */
    go({ t = 0, need = [] } = {}) {
      at = t; first = need; const models = [...MODELS].sort((a, b) => Math.max(0, due(a)) - Math.max(0, due(b)) || MODELS.indexOf(a) - MODELS.indexOf(b)), soon = models.filter(n => due(n) <= 0);
      for (const n of soon) put(M(n)); if (sounds) put(Z(0)); for (const n of models) { if (soon.includes(n)) continue; if (n === 'boss' && sounds) put(Z(1)); put(M(n)); if (n === 'mothership' && sky) put(K); } if (sky && soon.includes('mothership')) put(K); if (sounds) { put(Z(1)); put(Z(2)); }
      line.sort((a, b) => (soon.includes(b.id) ? 1 : 0) - (soon.includes(a.id) ? 1 : 0)); pump();
    },
    /** THE DEADLINES: by how many seconds the slowest model would be late, at the speed measured so far (0 = everything in time; a model that can't be had is not waited for). `from` = the run's own seconds now */
    short(from = at) {
      const v = feed.rate() * TRUST; let b = 0, k = 0, out = 0;
      for (const j of [...aside, ...line]) { const l = j.left(); b += l; k++; if (!j.model) continue; const d = first.includes(j.id) ? 0 : dueAt(j.id, from); if (d <= 0) { out = Math.max(out, v ? b / v + k * ASK_S - d : 1); continue; } if (v && b > 0) out = Math.max(out, b / v + k * ASK_S - d); }
      return out;
    },
    on(f) { subs.add(f); return () => subs.delete(f); }, here: n => here.has(n), failed: () => [...bad], waiting: () => [...aside, ...line].map(j => j.id),
    /** what failed is asked for again (at every ship) */
    again() { for (const id of [...bad]) { bad.delete(id); put(id === 'sky' ? K : id.startsWith('sounds') ? Z(Number(id.slice(7)) - 1) : M(id)); } if (sky) put(K); pump(); },
    /** a new picture (LOST GRAPHICS): every model has to go to its chip again → those that are on the phone already first, awaited */
    async renew() { round++; const had = [...here]; here.clear(); line = line.filter(j => !j.model); await Promise.all(had.map(async n => { if (await land(n)) here.add(n); })); for (const n of MODELS) if (!here.has(n) && !line.some(j => j.id === n)) line.push(M(n)); pump(); },
    /** its turn came and it was not there → the run's note */
    missed(name) { if (!here.has(name)) tooLate.add(name); }, late: () => [...tooLate], fresh() { tooLate.clear(); },
    dispose() { dead = true; line = []; subs.clear(); },
  };
  return api;
}
