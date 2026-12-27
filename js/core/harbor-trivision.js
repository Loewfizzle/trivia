// THE TRI-VISION (Nov 12 night — the owner's notes; docs/harbor.md "THE TRI-VISION") — the speakeasy's roof board TURNS between its faces: vertical
// slats turn in a quick ripple left → right like a real tri-vision. PURE + one small module state (the weekly champion's record).
// CITY PASS 2 — THE ROOF BOARD REDONE (the owner, Dec 19 9:30 am + Dec 20 11:47 am — the inbox): the faces = THE NEWEST 8 GAMES (each `playable` GAMES row's
//   `live` day, or else its `board` day — on the roof, never NEW: COAST CLEAR —, newest first; until its `boardUntil`, counted: HOLD'EM left on Dec 26; a ninth
//   pushes the oldest off; a row with neither day is never on it) + THE WEEKLY CHAMPION's face in the same rotation (only in the champion's week — no champion, no face). Each
//   face = the game's NAME drawn in code in its own style (screens/harbor/board-faces.js — lazy), self-lit, the same by day + night. No posters, no
//   COMING SOON / NOW OPEN, no /admin switches (they were retired with the posters).
//   THE CLOCK (every phone the same face at the same server-clock moment): the turns come in CHAPTERS of every[0] + every[1] s (105 s) — two turns
//   a chapter, at 0 and at p = every[0] + (every[1] − every[0]) × h(chapter) (an integer hash — never Math.sin: its last bits differ by engine),
//   so EVERY gap is between every[0] and every[1] (45–60 s) and a phone finds the face at any moment without walking from the epoch. Turn n lands
//   on face n % N. &force=trivision: a turn every `force` s (8 — the look review).
//   THE CHAMPION's FIVE STYLES (the owner, Dec 17 4:47 pm): one per appearance — appearance a (= the champion turn's n ÷ N) wears style a % 5, from
//   the turn TO it, so every phone shows the same style at the same time (its id 'champ-<style>').
import { knob } from './harbor-schedule.js';
import { streakDay } from './streak.js';
import { weekKey } from './week.js';
import { GAMES } from '../config.js';

const KEY_RE = /^\d{4}-\d{1,2}-\d{1,2}$/;
const dayNum = key => { const [y, m, d] = String(key).split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };

/** THE NEWEST 8 (the owner, Dec 26 — was 5): how many game faces the board turns between */
export const BOARD_N = 8;
/** PURE on a GAMES row: its first day on the roof ('YYYY-MM-DD') = its `live` day, or else its `board` day (the games list never reads that one) | null (hidden / neither = never on the board) */
export const rowLive = row => (row && row.playable ? [row.live, row.board].map(d => String(d || '')).find(d => KEY_RE.test(d)) || null : null);
/** PURE: is a row still on the roof on day number d? `boardUntil` = its last day there, counted (none = until a newer game pushes it off) */
const stays = (row, d) => !KEY_RE.test(String(row.boardUntil || '')) || d <= dayNum(row.boardUntil);
/** PURE: the game faces a day key shows — the newest BOARD_N rows on the roof that day, newest first (a tie: the later row first) */
export function boardGames(dayKey, games = GAMES, n = BOARD_N) {
  if (!KEY_RE.test(String(dayKey || ''))) return [];
  const d = dayNum(dayKey);
  return (games || []).map((g, i) => ({ id: g && g.id, l: rowLive(g), i, g })).filter(x => x.l && dayNum(x.l) <= d && stays(x.g, d))
    .sort((a, b) => dayNum(b.l) - dayNum(a.l) || b.i - a.i).slice(0, n).map(x => x.id);
}
/** THE ONE DAY LINE: a game goes live at the 4 am ET turn (the streak day), but the board's own day key is its WORK DAY — still YESTERDAY until
 *  the evening (CITY D, THE DROP's lesson) — PURE: the day the faces are judged on = the later of the board's key and the streak day of `nowMs`
 *  (null = the board's key alone — the day chart, the tests' fixed days) */
export function faceKey(dayKey, nowMs = null) {
  if (!Number.isFinite(nowMs)) return dayKey;
  const s = String(streakDay(nowMs) || ''), k = /^d\d{8}$/.test(s) ? `${s.slice(1, 5)}-${s.slice(5, 7)}-${s.slice(7, 9)}` : null;
  return k && (!KEY_RE.test(String(dayKey || '')) || dayNum(k) > dayNum(dayKey)) ? k : dayKey;
}

// ---- THE WEEKLY CHAMPION's face (the owner, Dec 17 4:34 + 4:47 pm): the record the dock's own `today` call carries (api/daily.js — championPub:
// { n: the champion's public name, week: the week WON }), handed in by the lazy faces module once its fonts are in (board-faces.js)
let CHAMP = null, CREV = 0;
export const CHAMP_PRE = 'champ-';
export const CHAMP_STYLES = 5;
export const isChampId = id => typeof id === 'string' && id.startsWith(CHAMP_PRE);
/** the champion's record (from `today`'s champ — null clears it) */
export function setBoardChamp(rec) {
  const n = rec && typeof rec.n === 'string' && rec.n.trim() && /^w\d{8}$/.test(String(rec.week || '')) ? { n: rec.n, week: String(rec.week) } : null;
  if (JSON.stringify(n) !== JSON.stringify(CHAMP)) { CHAMP = n; CREV++; }
}
export const champRev = () => CREV;
/** PURE: the champion's name on the board at `nowMs` — only in the champion's week (the week AFTER the one won: THE CHAMPION'S ANNOUNCEMENT's
 *  week — core/harbor-champshow.js#champNow), else null (no champion that week = no face) */
export function champOn(rec, nowMs) {
  if (!rec || !rec.n || !Number.isFinite(nowMs)) return null;
  return rec.week === lastWeekKey(nowMs) ? rec.n : null;
}
/** PURE: LAST week's key at `nowMs` (core/champ.js#weekBefore of this week's — inlined: champ.js is not in the boot graph) */
export function lastWeekKey(nowMs) {
  const m = /^w(\d{4})(\d{2})(\d{2})$/.exec(weekKey(nowMs)); if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] - 7)), p = x => String(x).padStart(2, '0');
  return `w${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}`;
}
export const boardChamp = (nowMs, rec = CHAMP) => champOn(rec, nowMs);
/** PURE: the champion's style for the appearance on show / next — the last turn ≤ n that landed on the champion's index c of N faces */
export function champStyle(n, c, N) {
  const k = Math.max(1, N | 0), nc = n - ((((n - c) % k) + k) % k);
  return ((Math.floor(nc / k) % CHAMP_STYLES) + CHAMP_STYLES) % CHAMP_STYLES;
}
/** the faces a day key turns between, in order: the newest 8 games (newest first), then the champion's face ('champ-<style>') in its week; null
 *  when fewer than two are up. nowMs: the games judged on the streak day (faceKey) + the champion's week + style on the city clock (force: the
 *  &force=trivision pace — the style follows the turns the phone shows) */
export function triFaces(dayKey, nowMs = null, force = 0, rec = CHAMP) {
  const F = boardGames(faceKey(dayKey, nowMs));
  if (F.length && champOn(rec, nowMs)) {
    const N = F.length + 1, C = triClock(nowMs / 1000, triKnobs(), force, N);
    F.push(`${CHAMP_PRE}${champStyle(C.n, N - 1, N)}`);
  }
  return F.length >= 2 ? F : null;
}
/** CITY H1 — THE BOARD OPENS ON THE NEWEST GAME (the owner): PURE — the index in F of the face whose date is the latest (rowLive);
 *  a tie → the FIRST of them (F has the newest first, of one day the newest ROW: GLOW WORDS + COAST CLEAR, both Dec 27); no dates → 0 (the champion's face has none: never the opening face) */
export function newestFace(F, dates = {}) {
  let best = 0, bd = -Infinity;
  (F || []).forEach((f, i) => { const ds = [].concat(dates[f] || []).filter(d => KEY_RE.test(String(d))); const n = ds.length ? Math.max(...ds.map(dayNum)) : -Infinity; if (n > bd) { bd = n; best = i; } });
  return best;
}
/** each game face's date — rowLive (for newestFace) */
export function faceDates(games = GAMES) {
  const o = {};
  for (const g of games || []) { const l = rowLive(g); if (l) o[g.id] = [l]; }
  return o;
}
/** the same face across a list change (a champion's style id moves on with the clock: the same face) */
export const sameFace = (a, b) => a === b || (isChampId(a) && isChampId(b));
/** THE BILLPOSTER stays home while the tri-vision is up (the turning board is the motion — no paste) */
export const triKeeps = dayKey => !!triFaces(dayKey);

// ---- THE CLOCK (PURE)
/** an integer hash of a chapter → [0, 1) (Math.imul — the same bits on every engine) */
export function chapterHash(j, seed = 1924) {
  let h = Math.imul((j | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(seed | 0, 0xc2b2ae35);
  h ^= h >>> 16; h = Math.imul(h, 0x7feb352d); h ^= h >>> 15; h = Math.imul(h, 0x846ca68b); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
/** the knobs (the timetable's billboard.trivision) */
export const triKnobs = () => knob('billboard.trivision');
/** PURE (CITY A — item 7, THE BILLBOARD FLASH): the turn's progress e s after its start → 0..1 while it turns, 1 while the NEW face's bake is
 *  still on its way (the slats HOLD it — on a slow phone the city's re-bake lands seconds late, and the crisp copy follows the LANDED bake:
 *  letting go at a fixed 3 s showed the OLD face for a moment), null = over. `holdMax` (s, THE CITY TIMETABLE) = the safety cap only */
export function triProgress(e, dur, baking, holdMax = 20) {
  if (e < dur) return Math.max(0, e / dur);
  if (baking && e < dur + holdMax) return 1;
  return null;
}
/** the turns' times (s) in chapter j: [j × C, j × C + p] */
export function chapterTurns(j, K = triKnobs()) { const [e0, e1] = K.every, C = e0 + e1; return [j * C, j * C + e0 + (e1 - e0) * chapterHash(j, K.seed)]; }
/** the clock at t (server s) → { n (turns started so far — the face shown = n % faces), at (the last turn's start), u (0 → 1 while it turns,
 *  else null), id } — `force` (s) = a turn every force s (&force=trivision) · `faces` = N (the turns' TIMES never depend on it, only which face
 *  each turn lands on) */
export function triClock(t, K = triKnobs(), force = 0, faces = 2) {
  const dur = K.turn;
  let n, at;
  if (force > 0) { const k = Math.floor(t / force); n = k + 1; at = k * force; }
  else {
    const C = K.every[0] + K.every[1], j = Math.floor(t / C), [t0, t1] = chapterTurns(j, K);
    if (t >= t1) { n = 2 * j + 2; at = t1; } else { n = 2 * j + 1; at = t0; }
  }
  const u = t - at < dur ? (t - at) / dur : null;
  const N = Math.max(1, faces | 0);
  return { n, face: ((n % N) + N) % N, at, u, id: `${force ? 'f' : 'c'}${n}` };
}
/** the turns that START in [t0, t1) (the day chart, the golden table) */
export function turnsBetween(t0, t1, K = triKnobs(), force = 0) {
  const out = [];
  if (force > 0) { for (let k = Math.ceil(t0 / force); k * force < t1; k++) out.push(k * force); return out; }
  const C = K.every[0] + K.every[1];
  for (let j = Math.floor(t0 / C); j * C < t1; j++) for (const T of chapterTurns(j, K)) if (T >= t0 && T < t1) out.push(T);
  return out;
}
// ---- THE RIPPLE (PURE): slat i of n at the turn's u → its own progress (each slat turns in `per` of the turn, the starts staggered left → right)
export function slatU(i, n, u, per = 0.45) {
  const s = n > 1 ? (i / (n - 1)) * (1 - per) : 0, v = (u - s) / per;
  return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
}
/** a slat's look at its progress v: a three-faced prism turning 120° — the old face (A) going round to the left, the new (B) coming round from the
 *  right: { a, b } their share of the slat's width (a + b = 1), { la, lb } their light (the face square on to the street brightest) */
export function slatLook(v) {
  const th = v * (2 * Math.PI / 3), ca = Math.max(0, Math.cos(th)), cb = Math.max(0, Math.cos(th - 2 * Math.PI / 3)), s = ca + cb || 1;
  return { a: ca / s, b: cb / s, la: 0.5 + 0.5 * ca, lb: 0.5 + 0.5 * cb };
}
