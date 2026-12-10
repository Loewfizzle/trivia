// GLOW WORDS — THE PLAY SCREEN's PURE HALF (DAILY B — docs/glow.md "THE PLAY SCREEN"). No DOM, no clock: the swipe's hit zones, the path's
// steps, the scale the tile notes climb, a traced word's verdict on the phone, the share's length bars, THE RULES CARD's visits. Unit-tested
// (tests/glow-play.test.mjs); the screen (board.js, daily-run.js) only wires these to the pointer + the paint.
import { SIZE, TILES, touches, spell, ptsFor, fingerprint, MIN_LEN } from './rules.js';

// ---- THE HIT ZONES (the owner: "a tile counts only when the finger passes its inner ~60 %; diagonals never grab a neighbour")
/** the inner share of a tile that takes the finger (each side) — 0.6 = the middle 60 % (a square: a diagonal swipe's line through the corner
 *  where four tiles meet never enters a side neighbour's inner square — it passes 0.2 of a tile from it) */
export const INNER = 0.6;
/** a point in GRID units (0…4 across + down, the board's own box) → the tile it is INSIDE the inner zone of, or -1 (a gap, an edge, outside) */
export function hitTile(gx, gy, inner = INNER) {
  if (!(gx >= 0 && gy >= 0 && gx < SIZE && gy < SIZE)) return -1;
  const c = Math.floor(gx), r = Math.floor(gy), m = (1 - inner) / 2, fx = gx - c, fy = gy - r;
  return fx >= m && fx <= 1 - m && fy >= m && fy <= 1 - m ? r * SIZE + c : -1;
}
/** a finger's move from (ax, ay) to (bx, by) in grid units → every tile it passes the inner zone of, in order (a fast flick that skips past a
 *  tile between two pointer events still takes it — sampled every 1/12 of a tile), each once */
export function tilesAlong(ax, ay, bx, by, inner = INNER) {
  const d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(d * 12)), out = [];
  for (let i = 1; i <= n; i++) {
    const t = hitTile(ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n, inner);
    if (t >= 0 && out[out.length - 1] !== t) out.push(t);
  }
  return out;
}
/** THE PATH's step: the finger reaches tile i → the new path. A touching tile not used yet is ADDED; backing onto the tile before the last
 *  UN-SELECTS the last; anything else (a used tile, one that doesn't touch, the same tile) leaves it as it is. Never mutates. */
export function stepPath(path, i) {
  if (!(i >= 0 && i < TILES)) return path;
  if (!path.length) return [i];
  const last = path[path.length - 1];
  if (i === last) return path;
  if (path.length > 1 && i === path[path.length - 2]) return path.slice(0, -1);
  if (!path.includes(i) && touches(last, i)) return [...path, i];
  return path;
}

// ---- A TRACED WORD on the phone (INSTANT FEEDBACK — the day's salted fingerprints; the server's verdict at FINISH is final)
/** 'short' (under 3 letters — nothing happens) · 'again' (already found — a gentle FOUND) · 'bad' (not a word) · 'good' (+ its points) */
export function verdictOf({ grid, path, salt, fps, found }) {
  const w = spell(grid, path);
  if (w.length < MIN_LEN) return { v: 'short', w, p: 0 };
  if (found && found.has(w)) return { v: 'again', w, p: 0 };
  if (!fps || !fps.has(fingerprint(salt, w))) return { v: 'bad', w, p: 0 };
  return { v: 'good', w, p: ptsFor(w.length) };
}
/** the length a word's moment reacts to: 'grid' (8+ — the whole grid surges) · 'green' (6+ — the path flashes the ticket green) · 'plain' */
export const momentOf = len => (len >= 8 ? 'grid' : len >= 6 ? 'green' : 'plain');
/** the points a list of found words is worth on the phone (the server's count is the one that stands) */
export const pointsOf = words => words.reduce((s, w) => s + ptsFor(w.length), 0);

// ---- THE TILE NOTES: a long word climbs (the owner: "pitched up a rising scale per letter") — a major pentatonic from the file's own note,
// starting a little under it; past the table's top it holds (a 16-tile word never shrieks)
export const SCALE = Object.freeze([-5, -3, 0, 2, 4, 7, 9, 12, 14, 16, 19, 21]);
/** the k-th tile of a swipe (0 = the first) → its playback rate (2^(semitones / 12)) */
export const noteRate = k => 2 ** (SCALE[Math.max(0, Math.min(SCALE.length - 1, Math.floor(k) || 0))] / 12);

// ---- THE CLOCK (the server's: GO = START + 3 s, the run RUN_MS) → the screen's numbers
/** ms since GO → { phase: 'count' | 'live' | 'over', n: the 3 · 2 · 1 digit, left (ms), s (whole seconds shown, rounded up), last10, frac (0…1 left) } */
export function clockOf(t, runMs) {
  if (t < 0) return { phase: 'count', n: Math.min(3, Math.ceil(-t / 1000)), left: runMs, s: Math.ceil(runMs / 1000), last10: false, frac: 1 };
  const left = Math.max(0, runMs - t);
  return { phase: left > 0 ? 'live' : 'over', n: 0, left, s: Math.ceil(left / 1000), last10: left > 0 && left <= 10_000, frac: left / runMs };
}
export const clockText = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// ---- THE RULES CARD (the owner: shown on a player's FIRST 3 visits before START; after that a "?" reopens it and the welcome shows PLAY)
export const CARD_VISITS = 3;
/** this visit shows the card first? (visits = the visits BEFORE this one) */
export const cardFirst = visits => !(Number(visits) >= CARD_VISITS);

// ---- THE SHARE's ART (the owner: "a small bar chart of word lengths (3s, 4s, 5s, 6s, 7+), never the grid or any word")
export const BAR_LABELS = Object.freeze(['3', '4', '5', '6', '7+']);
/** the server's per-length counts (glow-run.js#lengthsOf — 6 base-36 digits: 3 · 4 · 5 · 6 · 7 · 8+) → the five bars' counts */
export function lenBars(lc) {
  const d = String(lc || '').padEnd(6, '0').slice(0, 6).split('').map(c => { const v = parseInt(c, 36); return Number.isFinite(v) ? v : 0; });
  return [d[0], d[1], d[2], d[3], d[4] + d[5]];
}
