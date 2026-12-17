// GLOW WORDS — THE RULES (DAILY A — docs/glow.md; the owner's decisions: docs/games/plan.md "GLOW WORDS (Dec 8)"). PURE + tiny: the phone (DAILY
// B's screen, the owner's test page) and the server (api/_lib/glow.js · glow-run.js) share it — it never holds a word list (that stays on the
// server: api/_lib/glow-words.js). INTEGERS ONLY.
//   THE GRID: 16 tiles, 4 × 4, a string of 16 capitals — 'Q' is the "Qu" tile (one tile, two letters: QUEEN = Qu-E-E-N, 4 tiles)
//   A WORD: 3+ letters, traced through touching tiles (8 directions), no tile twice; a path = the tiles' indexes (r × 4 + c)
//   THE SCORE by length: 3 or 4 letters 1 · 5 → 2 · 6 → 3 · 7 → 5 · 8+ → 11 (Qu counts its two letters)
//   THE RUN: 80 s from GO (the server's START + LEAD_MS); the words go up as found — THE CHUNK below — the server judges them all at FINISH
export const SIZE = 4, TILES = 16;
export const RUN_MS = 80_000;
export const MIN_LEN = 3, MAX_LEN = 16;
/** a tile's letters ('Q' → 'QU') */
export const tileText = c => (c === 'Q' ? 'QU' : c);
/** do tiles a + b touch (8 directions, never the same tile)? */
export function touches(a, b) {
  if (a === b || a < 0 || b < 0 || a >= TILES || b >= TILES) return false;
  return Math.abs((a >> 2) - (b >> 2)) <= 1 && Math.abs((a & 3) - (b & 3)) <= 1;
}
/** the tiles touching tile i */
export const NEIGHBORS = Object.freeze(Array.from({ length: TILES }, (_, i) => Object.freeze(Array.from({ length: TILES }, (_, j) => j).filter(j => touches(i, j)))));
/** a legal path? (2–16 tiles, each touching the last, none twice) */
export function pathOk(path) {
  if (!Array.isArray(path) || path.length < 2 || path.length > TILES) return false;
  const seen = new Set();
  for (let k = 0; k < path.length; k++) {
    const t = path[k];
    if (!Number.isInteger(t) || t < 0 || t >= TILES || seen.has(t)) return false;
    if (k && !touches(path[k - 1], t)) return false;
    seen.add(t);
  }
  return true;
}
/** the word a path spells on a grid (upper case) */
export const spell = (grid, path) => path.map(t => tileText(String(grid)[t])).join('');
/** a word's points (by its LETTERS) */
export const ptsFor = len => (len < MIN_LEN ? 0 : len <= 4 ? 1 : len === 5 ? 2 : len === 6 ? 3 : len === 7 ? 5 : 11);

// ---- INSTANT FEEDBACK (the owner: "the phone gets the day's valid words only as salted fingerprints"): FNV-1a 32 over `salt:WORD`, cut to 24 bits
//      (6 hex) — a word the phone traced is green when its fingerprint is in the day's list. The server re-judges everything at FINISH.
export function fingerprint(salt, word) {
  let h = 0x811c9dc5;
  const s = `${salt}:${String(word).toUpperCase()}`;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return (h & 0xffffff).toString(16).padStart(6, '0');
}

// ---- THE CHUNK (what the phone appends to its proof node dly/glow/{day}/w/{uid}/c/{k} — database.rules.json): s = one or more words, comma-
//      separated, each `WORD.PATH.T` — PATH = one hex digit a tile, T = when it was found, TENTHS of a second from GO, base 36. ≤ 12 words a chunk
//      (THE DROPPED SIGNAL: the words found offline go up together, each with its own T).
export const CHUNK_MAX = 12;
export const CHUNK_RE = /^[A-Z]{3,16}\.[0-9a-f]{2,16}\.[0-9a-z]{1,3}(,[A-Z]{3,16}\.[0-9a-f]{2,16}\.[0-9a-z]{1,3}){0,11}$/;
/** one found word → its piece of a chunk */
export const packWord = (word, path, ms) => `${String(word).toUpperCase()}.${path.map(t => t.toString(16)).join('')}.${Math.max(0, Math.floor(ms / 100)).toString(36)}`;
/** a chunk's text → [{ w, path, t (ms from GO) }] | null (not a chunk) */
export function unpackChunk(s) {
  if (typeof s !== 'string' || !CHUNK_RE.test(s)) return null;
  return s.split(',').map(x => { const [w, p, t] = x.split('.'); return { w, path: [...p].map(c => parseInt(c, 16)), t: parseInt(t, 36) * 100 }; });
}

// ---- THE DAY's SCORE (one number the boards sort — DAILY BEST, the histogram, the points): POINTS first, then the WORDS, then the day's CAP (the
//      50 % mark (CAP_SHARE — DAILY B, the owner Dec 9: was 30 %) — daily-points.js reads it: the points are relative to the day's grid). Every part an integer.
export const SCORE_P = 1e7, SCORE_W = 1e4;
/** the cap = CAP_SHARE of the grid's possible points (≥ 1) — reaching it = 100 DAILY POINTS on the old curve (THE RESCORE, from d20261221: 70 % of it = 100 — daily-points.js `glowR1`). DAILY B (the owner, Dec 9): 50 % (was 30 % — the
 *  "great" bot maxed it); re-check after a week of real play. A stored score carries its own cap, so a change never moves a day already scored. */
export const CAP_SHARE = 0.5;
export const capOf = possible => Math.max(1, Math.min(SCORE_W - 1, Math.ceil(CAP_SHARE * Math.max(0, Math.floor(possible)))));
export const glowScore = (points, words, cap) => Math.max(0, Math.floor(points)) * SCORE_P + Math.min(999, Math.max(0, Math.floor(words))) * SCORE_W + Math.max(1, Math.min(SCORE_W - 1, Math.floor(cap)));
/** a stored score → { p: points, n: words, cap } */
export const glowParts = s => { const v = Math.max(0, Math.floor(Number(s) || 0)); return { p: Math.floor(v / SCORE_P), n: Math.floor(v / SCORE_W) % 1000, cap: v % SCORE_W || 1 }; };
