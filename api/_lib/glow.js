// GLOW WORDS — THE GRID + THE SOLVER (DAILY A — docs/glow.md "THE GRID"). PURE: no database, no node module — the server (api/_lib/glow-daily.js),
// the unit tests and the owner's test page (its in-page judge) run the very same code. The rules a phone shares: js/games/glow/rules.js.
//   wordList()       → the day's dictionary (api/_lib/glow-words.js, decoded once — SCOWL minus THE BLOCKLIST)
//   rollGrid(seed,k) → attempt k's 16 tiles from the day's seed (THE CLASSIC 16 DICE: each die to a seeded place, a seeded face)
//   solve(grid)      → Map WORD → a path (every word the grid holds: a trie walk, 8 directions, no tile twice)
//   buildDay(seed)   → THE RE-ROLL: the first attempt k = 0, 1, … < MAX_ROLLS whose grid passes the three KID-SAFE rules — (a) no blocklisted
//                      word can be traced on it (glow-block.js#BLOCK_TRACE — listed or not), (b) ≥ MIN_WORDS words, (c) a word of LONG_LEN+ letters
//                      → { g, k, nw, pp, lg } (the tiles, the attempt, the words, the possible points, the longest word's length)
import { GLOW_PACKED } from './glow-words.js';
import { BLOCK_TRACE } from './glow-block.js';
import { TILES, NEIGHBORS, tileText, ptsFor, MIN_LEN } from '../../js/games/glow/rules.js';

export const MIN_WORDS = 60, LONG_LEN = 6, MAX_ROLLS = 50;
/** THE CLASSIC 16 LETTER DICE (the 4 × 4 word-grid set — 'Q' = the Qu face). The call named in docs/glow.md: Qu as one tile counting 2 letters. */
export const DICE = Object.freeze(['AAEEGN', 'ABBJOO', 'ACHOPS', 'AFFKPS', 'AOOTTW', 'CIMOTU', 'DEILRX', 'DELRVY', 'DISTTY', 'EEGHNW', 'EEINSU', 'EHRTVW', 'EIOSST', 'ELRTTY', 'HIMNUQ', 'HLNNRZ']);
/** THE FALLBACK (never seen in 3,650 days — tests/glow.test.mjs): no attempt in MAX_ROLLS passed → this grid, checked by the same rules */
export const SAFE_GRID = 'WCORBTEYSNSZHCAH';

// ---- THE DICTIONARY (decoded once a warm function: ~60,700 words)
let WORDS = null;
export function wordList() {
  if (WORDS) return WORDS;
  const out = [];
  let prev = '';
  for (let i = 0; i < GLOW_PACKED.length;) {
    const keep = GLOW_PACKED.charCodeAt(i++) - 48;
    let j = i;
    while (j < GLOW_PACKED.length && GLOW_PACKED.charCodeAt(j) >= 65) j++;
    prev = prev.slice(0, keep) + GLOW_PACKED.slice(i, j);
    out.push(prev);
    i = j;
  }
  WORDS = out;
  return out;
}
let SET = null;
export const isWord = w => (SET || (SET = new Set(wordList()))).has(String(w).toUpperCase());

// ---- THE TRIE (a node = { c: { LETTER: node }, w: the word ending here })
function trieOf(list) {
  const root = { c: {} };
  for (const w of list) { let n = root; for (const ch of w) n = n.c[ch] || (n.c[ch] = { c: {} }); n.w = w; }
  return root;
}
let TRIE = null, BLOCK = null;
const dictTrie = () => TRIE || (TRIE = trieOf(wordList()));
const blockTrie = () => BLOCK || (BLOCK = trieOf(BLOCK_TRACE));
/** step a trie node through a tile's letters (Qu = two steps) → the node | null */
function stepTile(n, ch) { for (const x of tileText(ch)) { n = n && n.c[x]; if (!n) return null; } return n; }
/** every word of a trie on the grid → Map WORD → path (the first path found); `stopAtOne` = any one is enough (the blocklist's check) */
export function walk(grid, trie, stopAtOne = false) {
  const g = String(grid), found = new Map(), used = new Array(TILES).fill(false), path = [];
  let done = false;
  const go = (t, n) => {
    if (done) return;
    const m = stepTile(n, g[t]);
    if (!m) return;
    used[t] = true; path.push(t);
    if (m.w && m.w.length >= MIN_LEN && !found.has(m.w)) { found.set(m.w, path.slice()); if (stopAtOne) done = true; }
    for (const u of NEIGHBORS[t]) if (!used[u]) go(u, m);
    used[t] = false; path.pop();
  };
  for (let t = 0; t < TILES && !done; t++) go(t, trie);
  return found;
}
/** every dictionary word on the grid → Map WORD → path */
export const solve = grid => walk(grid, dictTrie());
/** the blocklisted words that can be TRACED on the grid (listed or not) → [WORD…] */
export const rudeOn = grid => [...walk(grid, blockTrie()).keys()];

// ---- THE DICE ROLL (a small seeded PRNG — sfc32 from a cyrb128 hash of `seed:k`: the same numbers in Node + every browser)
function cyrb128(str) {
  let h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762;
  for (let i = 0; i < str.length; i++) {
    const k = str.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067); h2 = h3 ^ Math.imul(h2 ^ k, 2869860233); h3 = h4 ^ Math.imul(h3 ^ k, 951274213); h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067); h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233); h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213); h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  return [(h1 ^ h2 ^ h3 ^ h4) >>> 0, (h2 ^ h1) >>> 0, (h3 ^ h1) >>> 0, (h4 ^ h1) >>> 0];
}
export function rngOf(str) {
  let [a, b, c, d] = cyrb128(String(str));
  return () => { a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0; let t = (a + b) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = (c << 21) | (c >>> 11); d = (d + 1) | 0; t = (t + d) | 0; c = (c + t) | 0; return (t >>> 0) / 4294967296; };
}
/** attempt k's grid from the day's seed: the 16 dice shuffled into the 16 places, each showing a seeded face */
export function rollGrid(seed, k = 0) {
  const rnd = rngOf(`glow:${seed}:${k}`), dice = DICE.slice();
  for (let i = dice.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [dice[i], dice[j]] = [dice[j], dice[i]]; }
  return dice.map(d => d[Math.floor(rnd() * 6)]).join('');
}
/** a grid's numbers → { nw, pp, lg } */
export function gridStats(grid, words = solve(grid)) {
  let pp = 0, lg = 0;
  for (const w of words.keys()) { pp += ptsFor(w.length); lg = Math.max(lg, w.length); }
  return { nw: words.size, pp, lg };
}
/** the three KID-SAFE rules → null (passes) | the first it fails ('rude' | 'few' | 'short') */
export function gridProblem(grid, words = solve(grid)) {
  if (rudeOn(grid).length) return 'rude';
  if (words.size < MIN_WORDS) return 'few';
  let long = false;
  for (const w of words.keys()) if (w.length >= LONG_LEN) { long = true; break; }
  return long ? null : 'short';
}
/** THE RE-ROLL → { g, k (the attempt — -1 = THE FALLBACK), nw, pp, lg } — deterministic for a seed */
export function buildDay(seed) {
  for (let k = 0; k < MAX_ROLLS; k++) {
    const g = rollGrid(seed, k), words = solve(g);
    if (!gridProblem(g, words)) return { g, k, ...gridStats(g, words) };
  }
  return { g: SAFE_GRID, k: -1, ...gridStats(SAFE_GRID) };
}
