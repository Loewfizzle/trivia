// THE DAILY MODULE — THE SCREENS' RULES (DM2 — docs/progression.md "THE DAILY MODULE — DM2"). PURE: what the dock button, TODAY, SCORES and
// SHARE TODAY show, from ONE `today` answer (api/daily.js — the live dailies in order, your scores, the ones in flight, YOUR TABLE, the everyone
// standing). No fixed count anywhere: everything walks `today.dailies` (1–6 rows).
//   dockState(today)         → { show, state: 'waiting' | 'done', left }       the title dock's DAILY button (no dailies → hidden)
//   rowState(today, id)      → 'waiting' | 'progress' | 'done'                 a TODAY row
//   sweepState(today)        → { segs: [{ id, done }], done, of, swept }       the sweep meter
//   tableFor(today, id, …)   → { rows: [{ pid, name, score, me, waiting, place }], place, of, line }   YOUR TABLE for one daily
//   ordinal(n)               → '1ST' · '2ND' · '3RD' · '4TH' · '11TH' …
//   everyoneLine(stand)      → 'TOP 12% OF EVERYONE' | ''                      only from BAND_MIN counting finishers (the server sends none below)
//   midLine(n)               → '2 PLAYERS ARE MID-DAILY' | ''                  the host's line in the room (THE ROOM WINS)
//   ticketState(today, d, …) → DAILY B: what ONE ticket shows — before / in progress / between tries / ADMITTED, DAILY BEST, the place, gold
//   bestLine(id, s, lineOf)  → DAILY B: a DAILY BEST in its daily's own measure ('4 GUESSES' · '1:12' · '3:41' · '168 LANES')

import { dayNum, dayOf } from '../core/streak.js';
import { cmpTie, cmpRows } from '../core/tie-order.js';   // (THE PASSWORD TIE-BREAK: YOUR TABLE's order = EVERYONE's — ONE compare, never a copy)

export const COUNTS_FROM_TOMORROW = 'COUNTS FROM TOMORROW';
export const BEING_CHECKED = 'YOUR SCORE IS BEING CHECKED', NOT_COUNTED = 'NOT COUNTED TODAY';
/** WHY a day doesn't count: the SERVER's word → 'held' | 'rejected' (/admin rejected the held day) | 'new' | null (an old answer's `true` = 'new') */
export function gatedWhy(today, id) {
  const g = today && today.gated && today.gated[id];
  if (!g) return null;
  if (g === 'rejected') return g;
  return g === 'held' || (g === true && !!(today.checked && today.checked[id])) ? 'held' : 'new';
}
/** PFIX-3: a run whose finish the server could not check (scored at the last point it could prove) — the ticket + the run's end card */
export const UNCHECKED = 'THIS RUN COULDN’T BE CHECKED';
export const ROOM_BANNER = 'GAME STARTING · YOUR DAILY IS SAVED';
export const RESUME_CHIP = 'RESUME YOUR DAILY';
// (THE SERVER-REVIEW PASS — A SEVENTH DAILY, the owner Dec 15: MAX_ROWS (6) is GONE — the dock count, THE GAUNTLET meter + SHARE TODAY follow the
//  day's own list (`today.dailies` = the server's todaysDailies / liveFor), any length. THE GAUNTLET = every daily live that day: core/daily.js#sweptDay)
/** FREEFALL DAILY B (the owner, Nov 26) — all the live dailies in one streak day: the player's word for what the code calls THE SWEEP (`sw`, `swept`,
 *  the id `the-triple` — stored names never change) */
export const GAUNTLET = 'THE GAUNTLET', GAUNTLET_DONE = 'GAUNTLET CLEARED';

const list = t => (t && Array.isArray(t.dailies) ? t.dailies : []);
const has = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k) && o[k] != null;

/** the title dock's DAILY button: hidden with no live daily (THE GO-LIVE SWITCH off, /api down); WAITING while any is unplayed (+ how many) */
export function dockState(today) {
  const ds = list(today);
  if (!ds.length) return { show: false, state: 'hidden', left: 0 };
  const left = ds.filter(d => !has(today.mine, d.id)).length;
  return { show: true, state: left ? 'waiting' : 'done', left };
}

/** a TODAY row: DONE (a score in) · IN PROGRESS (a start, no score — RESUME) · WAITING (PLAY) */
export function rowState(today, id) {
  if (has(today && today.mine, id)) return 'done';
  if (today && today.started && today.started[id]) return 'progress';
  return 'waiting';
}

/** the sweep meter: one segment per today's daily */
export function sweepState(today) {
  const segs = list(today).map(d => ({ id: d.id, done: has(today.mine, d.id) }));
  const done = segs.filter(s => s.done).length;
  return { segs, done, of: segs.length, swept: segs.length > 0 && done === segs.length };
}

export function ordinal(n) {
  const v = Math.abs(Math.round(n)), t = v % 100;
  const suf = t >= 11 && t <= 13 ? 'TH' : ['TH', 'ST', 'ND', 'RD'][v % 10] || 'TH';
  return `${v}${suf}`;
}

/**
 * YOUR TABLE for one daily: you + your friends (the server's `table` — ≤ 12 of YOUR friends, never anyone else). A friend's SCORE only once
 * you have played (the server sends { done: true } before — "waiting" for you); a friend who hasn't played is WAITING; a same-day profile's
 * own result never ranks (the server leaves a friend's out; YOUR gated score shows, unranked). Places share FULL ties (two on 7 = both 2ND).
 * THE PASSWORD TIE-BREAK (the owner, Dec 15): the order is EVERYONE's own (core/every.js — the score, then the run's verified time `t`, then
 * the earlier finish `at`: the server sends both with a tie daily's scores — `today.tie[id]` yours, `friends[pid][id].t / .at` theirs); a TIE
 * DAILY (its row says `tie` — THE PASSWORD) never shares a place: the pid settles a full tie, as on EVERYONE. Every other daily sends no
 * time, so an equal score still shares its place.
 *   names: { pid: name } · me: { pid, name } · better: 'low' | 'high'
 */
export function tableFor(today, id, { names = {}, me = {}, better = 'high' } = {}) {
  const t = today || {}, mine = has(t.mine, id) ? t.mine[id] : null, gated = !!(t.gated && t.gated[id]);
  const rows = [];
  const tk = k => (k && k.t != null ? { t: k.t, ...(k.at != null ? { at: k.at } : {}) } : {});
  if (me.pid) rows.push({ pid: me.pid, name: me.name || 'YOU', score: mine, me: true, played: mine != null, waiting: mine == null, gated, ...tk(t.tie && t.tie[id]) });
  for (const pid of t.table || []) {
    if (pid === me.pid) continue;
    const f = (t.friends && t.friends[pid] && t.friends[pid][id]) || null;
    rows.push({ pid, name: names[pid] || 'FRIEND', score: f && f.score != null ? f.score : null, played: !!f, me: false, waiting: !f, ...tk(f) });
  }
  // (ONE compare: a tie daily → cmpRows (the pid last: distinct places); else cmpTie (0 = a full tie: the place is shared))
  const tieDaily = list(t).some(d => d.id === id && d.tie), cmp = (tieDaily ? cmpRows : cmpTie)(better);
  const key = r => ({ k: r.pid, s: r.score, t: r.t, at: r.at });
  const scored = rows.filter(r => r.score != null && !r.gated).sort((a, b) => cmp(key(a), key(b)));
  let place = 0, prev = null;
  scored.forEach((r, i) => { if (prev === null || cmp(key(prev), key(r)) !== 0) place = i + 1; prev = r; r.place = place; });
  // the order on screen: the ranked ones, then those who played (their score hidden until you play), then the waiting ones
  const rank = r => (r.place ? r.place : r.played ? 1e3 : r.gated ? 1e3 + 1 : 2e3);
  rows.sort((a, b) => rank(a) - rank(b) || (a.me ? -1 : b.me ? 1 : 0) || String(a.name).localeCompare(String(b.name)));
  const you = rows.find(r => r.me) || null, of = scored.length;
  const line = you && you.place && of > 1 ? `${ordinal(you.place)} OF ${of} AT YOUR TABLE` : '';
  return { rows, place: you ? you.place || null : null, of, line };
}

/** the everyone line — only where the server sent a standing (≥ BAND_MIN counting finishers); "TOP 12%" = your place from the top */
export function everyoneLine(stand) {
  if (!stand || !(stand.n > 0) || !Number.isFinite(stand.top)) return '';
  const top = stand.top < 1 ? 1 : Math.ceil(stand.top);
  return `TOP ${Math.min(100, top)}% OF EVERYONE`;
}

/** THE ROOM WINS — the host's line before START (who only: a count, never a run) */
export const midLine = n => (n > 0 ? `${n} ${n === 1 ? 'PLAYER IS' : 'PLAYERS ARE'} MID-DAILY` : '');

/** SHARE TODAY's plain line: "NEON SPEAKEASY · DAILIES · THE PASSWORD 7 guesses · COAST CLEAR 2:41 · GAUNTLET CLEARED · neonspeakeasy.com" */
export function shareTodayLine(today, lineOf, site = 'neonspeakeasy.com') {
  const ds = list(today), parts = [];
  // (DAILY B: a `tries` daily says so — "JAYWALK · BEST OF 3 · 143 lanes")
  for (const d of ds) parts.push(`${d.name}${d.tries && has(today.mine, d.id) ? ` · BEST OF ${d.tries} ·` : ''} ${has(today.mine, d.id) ? lineOf(d.id, today.mine[d.id]) : '—'}`);
  const sw = sweepState(today);
  return ['NEON SPEAKEASY DAILIES', ...parts, sw.swept ? GAUNTLET_DONE : `${sw.done} of ${sw.of}`, site].join(' · ');
}

// ---- DFIX2 — THE DAILIES FIX PASS (FABLE REVIEW #2)
/** the 4 am turn (finding 4): a `today` answer from another day is stale — the dock + the screen re-read it, never a reload */
export const dayTurned = (today, dayNow) => !!(today && today.day && dayNow && today.day !== dayNow);

/**
 * THE RESUME CHIP's rule (finding 5): 'show' only while the held run is still resumable — its daily live, no score of yours in for it, and its
 * day = today's, or yesterday's with the server saying a run is still in flight there (`started` + `startedDay`); 'drop' = the hold is stale (the
 * run finished elsewhere, its day gone — the chip clears itself); 'none' = nothing to show (no hold, or no answer yet / the dailies off).
 */
export function chipState(today, held) {
  if (!held || !held.id) return 'none';
  const ds = list(today);
  if (!ds.length) return 'none';
  // (THE BUG HUNT, Dec 21: a pair takes turns — YESTERDAY's game is off today's list while its run may still be in flight: the server names it)
  if (!ds.some(d => d.id === held.id)) return held.day && today.startedDay && today.startedDay[held.id] === held.day ? 'show' : 'drop';
  if (has(today.mine, held.id)) return 'drop';
  if (!held.day || !today.day || held.day === today.day) return 'show';
  const sd = today.startedDay && today.startedDay[held.id];
  const inFlight = !!(today.started && today.started[held.id]) && (sd ? sd === held.day : held.day === dayOf(dayNum(today.day) - 1));
  return inFlight ? 'show' : 'drop';
}

/** YESTERDAY's run of a daily that is not on today's list (a pair's other game), left on THIS phone without a hold (`dayOf(id)` = the day its run
 *  remembers — run-day.js): no ticket names it, so the chip offers it → { id, day } | null */
export function strayRun(today, dayOf) {
  const ds = list(today);
  if (!ds.length) return null;
  for (const [id, day] of Object.entries((today && today.startedDay) || {})) if (day && !ds.some(d => d.id === id) && !has(today.mine, id) && dayOf(id) === day) return { id, day };
  return null;
}

/** SLIM CARDS ON SCORES — a long table shows the top TABLE_TOP finishers + you (with your real place) and a SHOW ALL n row for the rest */
export const TABLE_TOP = 5;
export function tableCut(finishers, { top = TABLE_TOP, all = false } = {}) {
  const rows = finishers || [];
  if (all || rows.length <= top + 1) return { shown: rows, hidden: [], more: 0 };
  const shown = rows.slice(0, top);
  const me = rows.find((r, i) => r.me && i >= top);
  if (me) shown.push(me);
  return { shown, hidden: rows.filter(r => !shown.includes(r)), more: rows.length };
}
/** the table's split for the cards: the FINISHERS (a score, or PLAYED — their score hidden until you play) and the ones STILL TO PLAY */
export function cardRows(rows) {
  const finishers = (rows || []).filter(r => r.played || r.score != null);
  return { finishers, waiting: (rows || []).filter(r => !finishers.includes(r)) };
}
/** the one line under the cards: "STILL TO PLAY · YOU · LOU · MAXIMILIANOS" (whole names; '' when everyone played) */
export function stillToPlay(waiting) {
  const names = (waiting || []).map(r => (r.me ? 'YOU' : String(r.name || 'FRIEND').toUpperCase()));
  return names.length ? ['STILL TO PLAY', ...names].join(' · ') : '';
}

/** BOARD 2.0 B — SCORES → ALL TIME: YOUR TABLE's average a day per daily (`/api/daily points` → { mine, friends: { pid: { [board]: { avg, days } } } }).
 *  Ranked = an average from `need` days played (the boards' MIN_DAYS), best first, with a place; the rest after it, unranked, in the order of
 *  their days; nobody who never played. → [{ pid, me, name, avg, days, place }] */
export function allTimeRows(points, { board, me = {}, names = {}, need = 10 } = {}) {
  if (!points || !board) return [];
  const one = (pid, vals, isMe) => { const v = (vals || {})[board]; return v && v.avg != null ? { pid, me: !!isMe, name: isMe ? me.name || 'YOU' : names[pid] || 'FRIEND', avg: Number(v.avg), days: Number(v.days) || 0 } : null; };
  const rows = [one(me.pid || 'me', points.mine, true), ...Object.entries(points.friends || {}).map(([pid, v]) => one(pid, v, false))].filter(Boolean);
  const ranked = rows.filter(r => r.days >= need).sort((a, b) => b.avg - a.avg || (a.me ? -1 : b.me ? 1 : 0));
  let place = 0, last = null;
  ranked.forEach((r, i) => { if (r.avg !== last) place = i + 1; last = r.avg; r.place = place; });
  const rest = rows.filter(r => r.days < need).sort((a, b) => b.days - a.days || b.avg - a.avg).map(r => ({ ...r, place: null }));
  return [...ranked, ...rest];
}
/** the line under an ALL TIME card: a ranked average, or how far from being ranked (YOU: "3 MORE DAYS TO BE RANKED · YOUR AVERAGE 83.3") */
export function allTimeLine(r, need = 10) {
  const avg = Number(r.avg).toFixed(1);
  if (r.place) return { score: avg, unit: 'AVG' };
  const left = Math.max(1, need - r.days);
  return r.me ? { note: `${left} MORE DAY${left === 1 ? '' : 'S'} TO BE RANKED · YOUR AVERAGE ${avg}` } : { note: `${r.days} OF ${need} DAYS · ${avg} AVG` };
}

// ---- DAILY B — THE TICKETS (the owner, Nov 18 — docs/games/plan.md "DAILY A / B"; docs/progression.md "DAILY B — THE TICKETS")
export const NEW_BEST = 'NEW DAILY BEST';
/** the DROP's best = its TIME alone (its score packs the lines in — drop/meta.js#scoreLine); every other daily = its own result line */
export function bestLine(id, s, lineOf) {
  if (id === 'drop') { const d = Math.floor(Math.max(0, Number(s) || 0) / 1000), sec = Math.floor(d / 10); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; }
  return String(lineOf(id, s));
}
/** the ticket's place line: "2ND OF 5 PLAYERS" (one finisher: "1ST OF 1 PLAYER") */
export const placeLine = (p, n) => `${ordinal(p)} OF ${n} ${n === 1 ? 'PLAYER' : 'PLAYERS'}`;
const lanesOf = l => `${l} ${l === 1 ? 'LANE' : 'LANES'}`;
/** the DONE tap (a `tries` daily ended early on this phone): the day it was tapped (per phone — today.js). A row with `allDay` ignores it. */
export const DONE_KEY = 'dy:done';
/** DAILY FIX — the between-tries ticket's big line: "LAST TRY · 143 LANES" */
export const LAST_TRY = 'LAST TRY';

/** ONE TICKET (PURE) → { st, result?, line: { text, best?, gold? } | null, act, under? } — every state: docs/harbor/boot-headers.md */
export function ticketState(today, d, { lineOf = (id, v) => String(v), done = false } = {}) {
  const t = today || {}, id = d.id, B = (t.best && t.best[id]) || null, mine = has(t.mine, id) ? t.mine[id] : null;
  const earlier = B && B.best && B.best.day !== t.day ? B.best : null;
  const bestText = s => `DAILY BEST · ${bestLine(id, s, lineOf)}`;
  // (HIGH RISE DAILY B — a HELD run (`today.prog` — the floor the SERVER's log stands on): "FLOOR 47 · ONE SHOT" in the hook's place)
  // (HIGH RISE FUN PASS A — THE DAY's TWIST (`today.tw` — the server names it, PURE: 'GOLD FLOORS'): the ticket says it before the run — "GOLD FLOORS · ONE
  //  SHOT" in the hook's place (over DAILY BEST: the twist is today's news) · a held run "FLOOR 47 · GOLD FLOORS")
  const tw = t.tw && typeof t.tw[id] === 'string' ? t.tw[id].slice(0, 24) : '';
  const before = st => { const P = st === 'progress' ? progLine(d, t.prog && t.prog[id], tw) : ''; return { st, line: P ? { text: P } : tw ? { text: twistLine(tw, d.hook) } : earlier ? { text: bestText(earlier.s), best: true } : { text: d.hook || '' }, act: st === 'progress' ? 'RESUME' : 'PLAY' }; };
  const doneLine = () => {
    if (t.gated && t.gated[id]) { const w = gatedWhy(t, id); return { text: w === 'held' ? BEING_CHECKED : w === 'rejected' ? NOT_COUNTED : COUNTS_FROM_TOMORROW, why: true }; }
    if (t.rf && t.rf[id]) return { text: UNCHECKED };
    if (B && B.newBest && B.best && B.best.day === t.day) return { text: NEW_BEST, gold: true };
    const pl = t.place && t.place[id];
    if (pl && pl.p) return { text: placeLine(pl.p, Math.max(pl.n || 0, pl.p)) };
    return { text: everyoneLine(t.stand && t.stand[id]) || 'DONE FOR TODAY' };
  };
  if (d.tries) {
    const T = (t.tries && t.tries[id]) || { left: d.tries, tries: [] };
    const closed = (T.tries || []).filter(x => !x.open), left = Math.max(0, Number(T.left ?? d.tries) || 0);
    if (!closed.length && !(T.tries || []).some(x => x.open)) return before('waiting');
    const open = (T.tries || []).some(x => x.open);
    // (GLOW WORDS DAILY B — a ONE-try daily with its run in flight (its clock still running on the server): IN PROGRESS · RESUME — back in at once)
    if (Number(d.tries) === 1 && open && !closed.length) return before('progress');
    if (closed.length && mine != null && !open && (left === 0 || (done && !d.allDay))) return { st: 'done', result: lineOf(id, mine), line: doneLine(), act: null };
    const last = closed.length ? closed[closed.length - 1] : null;
    const bs = B && B.best ? B.best.s : mine;
    // (the big line names the LAST try — today's score is the BEST; a `floors` daily's try says `f`; a try HELD in flight = RESUME: docs/harbor/boot-headers.md)
    const lastN = last ? Math.floor(Number(d.measure === 'floors' ? last.f : d.measure === 'corners' ? last.c : last.l) || 0) : 0, unit = n => (d.measure === 'floors' ? `${n} ${n === 1 ? 'FLOOR' : 'FLOORS'}` : d.measure === 'corners' ? `${n} ${n === 1 ? 'CORNER' : 'CORNERS'}` : lanesOf(n));   // (THE SIDEWAYS DAILY A: a `corners` daily's try says `c`)
    return { st: 'between', result: last ? `${LAST_TRY} · ${unit(lastN)}` : open && d.holds ? 'TRY PAUSED' : 'TRY ENDED', line: bs != null ? { text: bestText(bs), best: true } : null,
      act: open && d.holds ? 'RESUME' : left > 0 ? 'TRY AGAIN' : null, under: left > 0 ? `${left} ${left === 1 ? 'TRY' : 'TRIES'} LEFT` : '' };
  }
  const st = rowState(t, id);
  if (st === 'done') return { st, result: lineOf(id, mine), line: doneLine(), act: null };
  return before(st);
}
/** HIGH RISE DAILY B — a held run's line (a `floors` daily: ONE SHOT, THE HELD RUN): "FLOOR 47 · ONE SHOT" | '' (no progress sent) */
export function progLine(d, p, tw = '') {
  if (!p || !Number.isFinite(Number(p.f)) || (d && d.measure && d.measure !== 'floors')) return '';
  return `FLOOR ${Math.max(0, Math.floor(Number(p.f)))} · ${tw || 'ONE SHOT'}`;
}
/** HIGH RISE FUN PASS A — a twisted day's ticket line: "GOLD FLOORS · ONE SHOT" (the hook's words, its full stop off, in the ticket's caps) */
export const twistLine = (tw, hook = '') => { const k = String(hook || '').replace(/\.$/, '').toUpperCase(); return k ? `${tw} · ${k}` : tw; };
/** THE ROOM WINS on a `tries` daily: the try ended, no RESUME — "TRY ENDED · 2 TRIES LEFT" (none left: "TRY ENDED") */
export const tryEndedLine = left => (left > 0 ? `TRY ENDED · ${left} ${left === 1 ? 'TRY' : 'TRIES'} LEFT` : 'TRY ENDED');
