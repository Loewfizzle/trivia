// BORDERLINE — WHAT THIS PHONE HAS HAD (solo + the lab): the countries and states it was asked, so the others are dealt first; a group starts over once it is through. Kept on the phone; private mode: this visit.
import { TIERS, remember } from './questions.js';
const KEY = 'bl:had';
export function phoneHad(onKeep = () => {}) {
  const had = (() => { try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); return { c: new Set(v.c || []), s: new Set(v.s || []) }; } catch { return { c: new Set(), s: new Set() }; } })();
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ c: [...had.c], s: [...had.s] })); } catch { /* private mode */ } onKeep(had); };
  return { had, keep, add(kind, key) { had[kind] = remember(had[kind], key, kind === 'c' ? undefined : TIERS); keep(); }, forget() { had.c = new Set(); had.s = new Set(); keep(); } };
}
