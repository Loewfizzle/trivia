// THE CHAMPION'S ANNOUNCEMENT — WHEN + WHAT (PURE, lazy with screens/harbor/champ-show.js — never in the boot graph; docs/harbor.md "THE CHAMPION'S
// ANNOUNCEMENT"; the owner, Nov 29). The weekly champion in the city's sky, for everyone, during the champion's week: ONE day show + ONE night show a
// phone, on different days (the 4 am line). DAY = F-22 sky typing · NIGHT, week A = the grand finale's last seconds (the gold willow curtain) → the
// drones · week B = the TR-3B → the drones; A / B by the week key's parity — the same for everyone. Every number = THE CITY TIMETABLE's champ.show.
import { knob } from './harbor-schedule.js';
import { droneShape } from './harbor-sky.js';
import { glyph, FONTS } from './harbor-windows.js';
import { weekKey, turnDay, easternParts, turnAt } from './week.js';
import { weekBefore } from './champ.js';

export const K = knob('champ.show');
/** NEVER on the phone's own clock: `now` = server ms */
const weekN = wk => { const m = /^w(\d{4})(\d{2})(\d{2})$/.exec(String(wk || '')); return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 6048e5) : 0; };
/** the champion's week (the week WON) → its night show: 'a' (the finale) | 'b' (the TR-3B), alternating */
export const nightOf = week => (weekN(week) % 2 ? 'b' : 'a');
/** Monday (from 4 am Eastern) NEW WEEK STARTS · Tuesday 6 DAYS LEFT … Sunday 1 DAY LEFT */
export function weekLine(now) {
  const dow = easternParts(turnAt(turnDay(now)) + 3600e3).dow;   // (the 4 am day's own weekday: 0 = Monday)
  const left = 7 - dow;
  return dow === 0 ? 'NEW WEEK STARTS' : left === 1 ? '1 DAY LEFT' : `${left} DAYS LEFT`;
}
/** the three lines, ≤ 16 letters each: the champion's USERNAME always (never YOU) — whole, 12 letters fit */
export const linesOf = (name, now) => ['WEEKLY CHAMPION', String(name || '').toUpperCase().trim().slice(0, 16) || 'THE CHAMPION', weekLine(now)];

// ---- WHO SEES WHAT (per phone)
// (nd:champ-seen2, Nov 30: the code before 9 am that day wrote nd:champ-seen as a show STARTED — every phone that had opened the city held a mark for a
// show it never saw, and the new rule honoured it ("at most one a day"): the old marks are ignored + removed — champ-show.js)
export const SEEN_KEY = 'nd:champ-seen2', OLD_SEEN_KEY = 'nd:champ-seen';
/** the stored record, cleaned: { w: the week, day?: the 4 am day it played, night?: … } — lost / broken storage = nothing seen (it may play again) */
export function seenOf(raw, week) {
  try { const v = JSON.parse(raw || 'null'); if (v && v.w === week) return { w: week, ...(v.day ? { day: String(v.day) } : {}), ...(v.night ? { night: String(v.night) } : {}) }; } catch { /* nothing seen */ }
  return { w: week };
}
/** is `look`'s show due? never seen this week, and no champion show at all on today's 4 am day */
export const due = (seen, look, today) => !seen[look] && seen.day !== today && seen.night !== today;
export const marked = (seen, look, today) => ({ ...seen, [look]: today });
// SEEN ONCE IT HAS VISIBLY STARTED (the owner, Dec 1 7:47 pm — REPLACES Nov 30's "seen only once the name has shown": a player who left before the drones
// spelled the name got the show again on every visit). SEEN after `K.seen` s (5) of the show's OWN pieces on screen — the jets typing (day), the finale /
// the TR-3B (night) — on a VISIBLE page with the city BARE; never the instant it begins (Nov 30's bug: marked as it started, never shown). Leaving,
// covering or a game after that = seen for that look this week; a show cut before its 5 visible s = NOT seen (the next visit tries again).
export const SEEN_S = K.seen;
/** when the show's own pieces come into the sky (server ms) — DAY the jets' typing (R.smoke), NIGHT the finale / the TR-3B (R.show); null until known */
export const piecesAt = R => (R.v === 'day' ? (R.smoke != null ? R.smoke : null) : (R.show != null ? R.show : null));
/** the visible time a frame adds (ms): only on a visible page, the city bare, the pieces up — a long gap (a frozen tab) adds at most 0.5 s */
export const visibleStep = (acc, dt, { visible, bare, on }) => acc + (visible && bare && on ? Math.max(0, Math.min(dt, 500)) : 0);
export const seenNow = acc => acc >= SEEN_S * 1000;
/** a hold's / a stop's reason → its quiet kind (core/quiet-kinds.js#CHAMP_KINDS — /admin's errors) */
const SLUG = { 'a forced moment': 'forced', 'not revealed': 'reveal', 'a legendary': 'legend', 'a legendary soon': 'legend-soon', 'a fireworks show': 'fireworks', 'a traffic hold': 'traffic', 'a sky message': 'sky', 'the Blackbird': 'blackbird', 'a fired moment': 'fired', 'the raid': 'raid', 'the F-22 model': 'f22', 'not bare': 'covered', 'no answer yet': 'today', 'no champion': 'record' };
export const heldKind = why => (SLUG[why] ? `champ-held:${SLUG[why]}` : null);
export const stopKind = why => `champ-stop:${why}`;
/** PLAYED (the owner, Nov 30): counted the moment seen is written — look = 'day' | 'night' */
export const playedKind = look => `champ-played:${look}`;
/** a hold is counted once it has lasted this long (s) — or when the page goes away still held */
export const HELD_S = K.held;

/** the champion a phone may announce: the record of LAST week (the dock's own `today`: { id, week, n }) */
export const champNow = (rec, now) => (rec && typeof rec.n === 'string' && rec.n && rec.week === weekBefore(weekKey(now)) ? rec : null);

// ---- THE DRONE SHOW: WEEKLY / CHAMPION → the name → a crown → the week's line
const GOLD = [255, 196, 84], ICE = [226, 244, 255], ROSE = [255, 120, 196];
/** the frames as drones.js takes them (text '' + no lines = the crown) */
export const framesOf = lines => [{ text: 'WEEKLY CHAMPION', lines: ['WEEKLY', 'CHAMPION'], col: GOLD }, { text: lines[1], lines: [lines[1]], col: ICE }, { text: '', lines: [], crown: true }, { text: lines[2], lines: lines[2].split(' ').length > 2 ? [lines[2].split(' ').slice(0, 2).join(' '), lines[2].split(' ').slice(2).join(' ')] : [lines[2]], col: ROSE }];
/** letters in the 5 × 7 font — an N never reads as an M (the 3 × 5 skytyping font only where the fleet is too small: the low tier) */
export function letters(f, n = 1e9) {
  const rows = f.lines.map(l => { let x = 0; const at = []; for (const ch of l) { const g = glyph(ch, FONTS.x); if (!g) continue; if (ch === ' ') { x += 3; continue; } g.forEach((r, y) => [...r].forEach((v, c) => { if (v === '#') at.push([x + c, y]); })); x += g[0].length + 1; } return { at, w: x - 1 }; }).filter(r => r.at.length);
  const w = Math.max(1, ...rows.map(r => r.w)), dots = rows.reduce((a, r) => a + r.at.length, 0);
  if (!dots || dots > n) return null;
  return { w: Math.max(1, w - 1), h: Math.max(1, rows.length * 9 - 3), pts: rows.flatMap((r, i) => r.at.map(([x, y]) => [x + Math.floor((w - r.w) / 2), y + i * 9, ...f.col])), kind: 'text' };
}
export const shapesOf = frames => n => frames.map(f => (f.crown ? crownShape(n) : letters(f, n) || droneShape(f, n))).filter(Boolean);
/** the drones the frames want (a tier's own cap still holds) */
export const needOf = frames => Math.max(...frames.map(f => { const L = f.crown ? null : letters(f); return L ? L.pts.length : 0; }));
/** the timeline (s): the rise, then each frame formed + HELD `hold`, a quick flow between, the scatter, home */
export function droneTl(count = 4) {
  const { launch, hold, morph, scatter, home } = K.drones;
  const shapes = Array.from({ length: count }, (_, i) => ({ t0: i ? launch + hold + (i - 1) * (morph + hold) : launch, morph: i ? morph : 0, hold }));
  const s0 = launch + hold + (count - 1) * (morph + hold);
  return { launch, shapes, scatter: s0, home: s0 + scatter, end: s0 + scatter + home };
}
// the crown: its outline first (the points + the three balls), then filled in — a solid gold crown, the band with its jewels
const CROWN = [[8, 74], [3, 22], [27, 46], [50, 8], [73, 46], [97, 22], [92, 74]];
const inCrown = (x, y) => { let c = false; for (let i = 0, j = CROWN.length - 1; i < CROWN.length; j = i++) { const [xi, yi] = CROWN[i], [xj, yj] = CROWN[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
export function crownShape(n) {
  const at = step => {
    const out = [], lit = y => [255, Math.round(226 - y * 0.55), Math.round(120 - y * 0.7)];
    for (let i = 0; i < CROWN.length; i++) { const [x0, y0] = CROWN[i], [x1, y1] = CROWN[(i + 1) % CROWN.length], k = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step)); for (let j = 0; j < k; j++) { const y = y0 + (y1 - y0) * j / k; out.push([x0 + (x1 - x0) * j / k, y, ...lit(y)]); } }
    for (let y = 8 + step; y < 74 - step * 0.45; y += step * 0.87) for (let x = (Math.round(y / (step * 0.87)) % 2 ? step / 2 : 0); x < 100; x += step) if (inCrown(x, y) && inCrown(x - step * 0.5, y) && inCrown(x + step * 0.5, y) && inCrown(x, y + step * 0.45)) out.push([x, y, ...lit(y)]);
    for (const [cx, cy] of [[3, 16], [50, 2], [97, 16]]) for (let j = 0; j < 5; j++) out.push([cx + Math.cos(j * 1.2566) * 2.6, cy + Math.sin(j * 1.2566) * 2.6, 255, 246, 214]);
    const band = Math.max(8, Math.round(84 / step));
    for (const y of [82, 90]) for (let j = 0; j <= band; j++) out.push([8 + 84 * j / band, y, ...(y === 82 && j % 4 === 2 ? [255, 60, 96] : y === 82 && j % 4 === 0 ? [90, 210, 255] : [255, 190, 80])]);
    return out;
  };
  let step = 4, pts = at(step);
  while (pts.length > n && step < 16) pts = at(step += 0.25);
  // (the box is wider than the crown: it stands in the middle of the sky, its lights close enough to read as one shape)
  const PAD = [38, 8];
  return { w: 100 + PAD[0] * 2, h: 92 + PAD[1] * 2, pts: pts.map(([x, y, ...c]) => [x + PAD[0], y + PAD[1], ...c]), kind: 'shape', r: 5.4 };
}

/** THE SKY IS CLEAR for a show `len` s long? → '' | what holds it (it waits): s = what the city knows now */
export function skyHeld(s, len) {
  if (!s.shown) return 'not revealed';
  if (s.forced) return 'a forced moment';
  if (s.legend) return 'a legendary';
  if ((s.legendsIn || []).some(L => L.in < len + K.gap && L.in + L.len > -K.gap)) return 'a legendary soon';
  if (s.fireworks) return 'a fireworks show';
  if (s.traffic) return 'a traffic hold';
  if (s.sky) return 'a sky message';
  if (s.bird) return 'the Blackbird';
  if (s.radio) return 'a fired moment';
  if (s.raid) return 'the raid';
  return '';
}
