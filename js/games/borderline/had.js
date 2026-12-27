// BORDERLINE — WHAT THIS PHONE HAS HAD (solo + the lab): the countries and states it was asked, so the others are dealt first; a group starts over once it is through. A CONTINENT and THE 50 STATES (choices.js) have a memory of their own (`x`), round by round. Kept on the phone; private mode: this visit.
import { TIERS, remember } from './questions.js';
import { LIST, EMPTY, landAdd } from './choices.js';
const KEY = 'bl:had';
export function phoneHad(onKeep = () => {}) {
  /** a memory as it was kept, or a new one: whatever stands there, the deal gets numbers */
  const land = m => (m && Number(m.n) > 0 && Number(m.from) > 0 && m.at && typeof m.at === 'object' ? { n: Number(m.n), from: Number(m.from), at: { ...m.at } } : EMPTY);
  const had = (() => { let v = null; try { v = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* not ours */ } if (!v || typeof v !== 'object') v = {}; const l = k => new Set(Array.isArray(v[k]) ? v[k] : []), x = v.x || {}; return { c: l('c'), s: l('s'), x: Object.fromEntries(LIST.filter(c => c.code).map(c => [c.id, land(x[c.id])])) }; })();
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ c: [...had.c], s: [...had.s], x: Object.fromEntries(Object.entries(had.x).filter(([, m]) => m.n)) })); } catch { /* private mode */ } onKeep(had); };
  return { had, keep, add(kind, key) { had[kind] = remember(had[kind], key, kind === 'c' ? undefined : TIERS); keep(); },
    /** one country of a continent's round `n` */
    addLand(id, n, key) { had.x[id] = landAdd(had.x[id], id, n, key); keep(); },
    forget() { had.c = new Set(); had.s = new Set(); for (const k in had.x) had.x[k] = EMPTY; keep(); } };
}
