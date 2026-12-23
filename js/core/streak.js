// THE STREAK (PROGRESSION A), PURE — the server keeps it (pstats/{pid}/st, inside the match / daily transaction); screens only read it.
//   THE DAY turns at 4 am EASTERN (late nights count for the evening they started). A COUNTED MATCH keeps it (a daily too, once they exist).
//   FREEZES: the first on streak day 3, then one every 7 more (10, 17, 24 …); hold 2; used AUTOMATICALLY on a missed day.
//   WIN IT BACK: a broken streak comes back with 3 plays within 3 days of coming back (back within 3 days of the break) — once a month.
//   THE OUTAGE: a day the owner marks in /admin (the site was down) breaks nobody's streak (it doesn't add a day either; no freeze used).
//   MILESTONES (cosmetic — NO XP): 3 FULL NEON · 7 a name glow · 14 a tube style · 30 THE 30-NIGHT FLAME · 50 an emblem shape ·
//   100 a rare card + a FAVOR · 200 + 365 legendary cards.
//
//   st = { n (the run, days played), d ('d20261102' — the last day played), b (best), f (freezes held), fn (the run length that earns the
//          next freeze), h { day: 1 played · 2 frozen · 3 outage · 4 won back } (the last 15 days), w (a WIN IT BACK in progress:
//          { n: the run lost, B: the break day, s: the day they came back, k: plays so far }) | null, wm ('m202611' — the month one was won back),
//          THE LEGENDS PASS (Dec 10): t (THE TRUE RUN — streak days in a row with NO save: a day a freeze or a WIN IT BACK covered breaks it;
//          THE SMOKE FIX (Dec 10, the owner): an OUTAGE day neither counts nor breaks it), tb (its best), tg (the SEED's marker — 1 = seeded from
//          the streak's OWN record only (a play came first) · 2 = TRUE_PROOF: the records LOOKED UP by the server — the `me` read; until then
//          every `me` runs the proof again) }
import { turnDay, turnAt, DAY_TURN_H } from './week.js';

export { DAY_TURN_H };
export const FREEZE = { first: 3, every: 7, hold: 2 };
export const WIN_BACK = { plays: 3, days: 3 };
// (THE VAULT 1B — NAMES ONLY TO OWNERS: WHICH items each milestone gives is the server's — api/_lib/catalog.js → registerMilestoneItems)
export const MILESTONES = [
  { n: 3, items: [] },
  { n: 7, items: [] },
  { n: 14, items: [] },
  { n: 30, items: [] },
  { n: 50, items: [] },
  { n: 100, items: [], favor: 1 },
  { n: 200, items: [] },
  { n: 365, items: [] }
];
export function registerMilestoneItems(map) { for (const m of MILESTONES) if (map[m.n]) m.items = [...map[m.n]]; }
const KEEP_DAYS = 15;

/** The streak day of an instant: the Eastern date, turning at 4:00 AM America/New_York WALL CLOCK ('d20261102' from Nov 2 4:00 am to Nov 3
 *  3:59 am) — THE ONE DAY LINE (FR7 FIXES C, M3): it was `dayKey(ms − 4 h)`, which turned at 5 am the day the clocks spring forward and at
 *  3 am the day they fall back (core/week.js#turnDay). */
export const streakDay = ms => turnDay(ms);
/** 'd20261102' ↔ a day number (days since 1970) — plain calendar arithmetic. */
export const dayNum = dk => { const s = String(dk); return Math.round(Date.UTC(+s.slice(1, 5), +s.slice(5, 7) - 1, +s.slice(7, 9)) / 864e5); };
export const dayOf = num => { const d = new Date(num * 864e5); const p = x => String(x).padStart(2, '0'); return `d${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}`; };
/** DM1 — THE THROWAWAY GATE (PURE — moved from api/daily.js, PD-3 Group 0): a profile made at `createdAt` counts on `day` only if it existed before
 *  that day's 4 am Eastern start (no creation time = an old profile = counts) */
export const countsOn = (createdAt, day) => !(Number(createdAt) > 0) || Number(createdAt) < dayStartAt(day);
/** DM1 — the INSTANT a streak day starts: its 4:00 am America/New_York wall clock (core/week.js#turnAt — THE ONE DAY LINE) */
export const dayStartAt = dk => turnAt(dk);
const monthOf = dk => `m${String(dk).slice(1, 7)}`;
/** The weekday of a streak day (0 = Monday … 6 = Sunday). */
export const weekdayOf = dk => (new Date(dayNum(dk) * 864e5).getUTCDay() + 6) % 7;

function prune(h, today) {
  const t = dayNum(today), out = {};
  for (const [k, v] of Object.entries(h || {})) if (t - dayNum(k) < KEEP_DAYS) out[k] = v;
  return out;
}
const milestonesBetween = (a, b) => MILESTONES.filter(m => m.n > a && m.n <= b);

/**
 * One play (a counted match / a daily) on streak day `day`. outage: a Set (or object) of outage day keys.
 * → { st, ev: { first (the day's first play), frozen [days], outage [days], broke: { lost } | null, offer (a WIN IT BACK began),
 *     restored: { n } | null, freezes (earned), milestones [{ n, items, favor? }] } }
 */
export function streakPlay(st0, day, outage = null) {
  const isOut = d => !!outage && (outage instanceof Set ? outage.has(d) : !!outage[d]);
  const ev = { first: false, frozen: [], outage: [], broke: null, offer: false, restored: null, freezes: 0, milestones: [] };
  const s = st0 && st0.d ? { n: st0.n || 1, d: st0.d, b: st0.b || st0.n || 1, f: st0.f || 0, fn: st0.fn || FREEZE.first, h: { ...(st0.h || {}) }, w: st0.w || null, wm: st0.wm || null } : null;
  // (THE LEGENDS PASS — THE TRUE RUN: a streak from before the deploy is seeded from its OWN record first — the days its h proves played.
  //  THE SMOKE FIX: that seed is marked 1, never TRUE_PROOF — a play that comes before the first profile read no longer seals the run short: the
  //  `me` read still looks the records up (api/profile.js) — the owner's 37 nights, Dec 10)
  if (s) { const T = st0.tg ? { t: Number(st0.t) || 0, tb: Number(st0.tb) || 0 } : trueSeed(st0, null, outage); s.t = T.t; s.tb = T.tb; s.tg = Number(st0.tg) || 1; }
  const D = dayNum(day);
  if (!s) {
    // (FR7 FIXES B — E2: a streak with no run yet may still HOLD freezes — THE PROGRESS RESET keeps `st = { f }`, "a freeze is a reward" —
    // so a new run starts with them, capped at the hold limit; they used to vanish at the first play after the reset)
    const f = Math.max(0, Math.min(FREEZE.hold, Math.floor(Number(st0 && st0.f) || 0)));
    // (a first run has nothing before it to prove: TRUE_PROOF at once — THE SMOKE FIX)
    const st = { n: 1, d: day, b: 1, f, fn: FREEZE.first, h: { [day]: 1 }, w: null, wm: null, t: 1, tb: Math.max(1, Number(st0 && st0.tb) || 0), tg: TRUE_PROOF };
    ev.first = true;
    return { st, ev };
  }
  const L = dayNum(s.d);
  // THE BUG HUNT (Dec 21): YESTERDAY's run, finished AFTER today's first play (the dailies offer an unfinished run back past 4 am): its night was
  // taken for a missed one a moment ago — a freeze spent on it, or the streak broken. It was played: that one gap is undone, nothing more. (A break is
  // undone from its WIN IT BACK offer, which holds the lost run; a month already won back has none — that break stays.)
  if (D === L - 1 && s.h[day] !== 1) {
    const w = s.w && s.w.B === day && s.w.s === L ? s.w : null, had = s.h[day];
    if (had !== 2 && had !== 3 && !w) return { st: s, ev };
    if (had === 2) s.f = Math.min(FREEZE.hold, s.f + 1);
    const lost = w ? w.n : s.n;
    s.n = w ? w.n + 1 + s.n : s.n + 1;
    if (w) { s.w = null; s.fn = FREEZE.first; while (s.fn <= w.n) s.fn += FREEZE.every; }
    s.h[day] = 1; s.tg = 1;   // (THE TRUE RUN: the next profile read proves it from the records again — true-streak.js)
    return finish(s, lost, dayOf(L), ev);
  }
  if (D < L) return { st: s, ev };                                   // a clock from the past: nothing changes
  const prevN = s.n;
  if (D === L) {
    // the same day: only a WIN IT BACK counts plays
    if (s.w) winBackPlay(s, D, ev);
    return finish(s, prevN, day, ev);
  }
  ev.first = true;
  // THE TRUE RUN (THE LEGENDS PASS): the day right after the last one played → one more; a gap (frozen, the break) → it starts over.
  // THE SMOKE FIX (Dec 10, the owner — overruling the pass's call): a gap made ONLY of OUTAGE days (the site's fault) neither counts nor breaks it
  let bridged = D > L; for (let m = L + 1; m < D && bridged; m++) if (!isOut(dayOf(m))) bridged = false;
  s.t = bridged ? (s.t || 0) + 1 : 1; s.tb = Math.max(s.tb || 0, s.t);
  // the days missed between: outage days are free, then freezes, then the break
  let brokeAt = null;
  for (let m = L + 1; m < D; m++) {
    const mk = dayOf(m);
    if (isOut(mk)) { s.h[mk] = 3; ev.outage.push(mk); continue; }
    if (s.f > 0) { s.f--; s.h[mk] = 2; ev.frozen.push(mk); continue; }
    brokeAt = m; break;
  }
  if (s.w && D > s.w.s + WIN_BACK.days - 1) s.w = null;             // a WIN IT BACK that ran out of days
  if (brokeAt != null) {
    ev.broke = { lost: s.n };
    // back within 3 days of the break, and none won back this month → the offer (this play is its first)
    const offer = D - brokeAt <= WIN_BACK.days - 1 && s.wm !== monthOf(day) && s.n >= 2;
    s.w = offer ? { n: s.n, B: dayOf(brokeAt), s: D, k: 0 } : null;
    s.n = 1; s.f = 0; s.fn = FREEZE.first;
    ev.offer = offer;
    if (s.w) winBackPlay(s, D, ev);
  } else {
    s.n += 1;
    if (s.w) winBackPlay(s, D, ev);
  }
  s.d = day;
  s.h[day] = 1;
  return finish(s, prevN, day, ev);
}

function winBackPlay(s, D, ev) {
  const w = s.w;
  if (D > w.s + WIN_BACK.days - 1) { s.w = null; return; }
  w.k = (w.k || 0) + 1;
  if (w.k >= WIN_BACK.plays) {
    // restored: the lost run + the days played since (the gap counted as won back)
    for (let m = dayNum(w.B); m < w.s; m++) { const mk = dayOf(m); if (!s.h[mk]) s.h[mk] = 4; }
    s.n = w.n + s.n;
    s.wm = monthOf(dayOf(D));
    ev.restored = { n: s.n, lost: w.n };
    s.w = null;
  }
}

function finish(s, prevN, day, ev) {
  if (!s.h[day]) s.h[day] = 1;
  while (s.n >= s.fn) { if (s.f < FREEZE.hold) { s.f++; ev.freezes++; } s.fn += FREEZE.every; }
  s.b = Math.max(s.b || 0, s.n);
  // milestones: the run passing them; a broken run starting over passes nothing new it had. A WIN IT BACK restores the LOST run — only what
  // lies ABOVE it counts (FR7 FIXES C — S3: a 100+ night run broken + won back paid its milestones — + a second FAVOR — all over again)
  const from = ev.restored ? Math.max(prevN, ev.restored.lost || 0) : ev.broke ? 0 : prevN;
  ev.milestones = milestonesBetween(from, s.n).filter(m => !(ev.broke && m.n <= 1));
  s.h = prune(s.h, day);
  return { st: s, ev };
}

// ---- THE TRUE RUN (THE LEGENDS PASS, Dec 10 — the owner: THE SMOKE TUBE = a TRUE 30-night streak, GRANDFATHERED "only as far as the server's
// records PROVE the days were unbroken"). A day is PROVEN PLAYED by the streak's own day record (h = 1 — its last 15 days) or by a record the server
// reads for it (`proven` — a Set / array of day keys: api/_lib/true-streak.js — a counted DAILY finish in dly/, a counted match's key in pstats.m
// reported 6 h or more into its day). A freeze, a WIN IT BACK's day or a day nobody can prove = NOT played. THE SMOKE FIX (Dec 10, the owner): an
// OUTAGE day (h 3, or a day in the owner's outage list — streak/outage) is BRIDGED: it neither counts nor breaks the run.
export const TRUE_RUN = 30;
/** THE SMOKE FIX — the SEED's marker once the server has LOOKED THE RECORDS UP (the `me` read): a streak below it is proven again at its next read
 *  (THE LEGENDS PASS's tg 1 could be sealed by a play before the read, or a failed look-up — the owner's 37 nights) */
export const TRUE_PROOF = 2;
/** the days the streak's record proves PLAYED (h = 1) ∪ proven → a Set of day numbers */
const playedSet = (st, proven) => {
  const P = new Set();
  for (const [k, v] of Object.entries((st && st.h) || {})) if (v === 1) P.add(dayNum(k));
  for (const k of proven || []) P.add(dayNum(k));
  return P;
};
/** the OUTAGE days (bridged — THE SMOKE FIX): the record's h 3 ∪ the owner's list (a Set / an object / an array of day keys) → a Set of day numbers */
const outageSet = (st, outage) => {
  const O = new Set();
  for (const [k, v] of Object.entries((st && st.h) || {})) if (v === 3) O.add(dayNum(k));
  const keys = !outage ? [] : outage instanceof Set || Array.isArray(outage) ? [...outage] : Object.keys(outage).filter(k => outage[k]);
  for (const k of keys) O.add(dayNum(k));
  return O;
};
/** the PLAYED days in a row ending on `D` in P — an outage day between two is stepped over (neither counted nor a break) */
const runBack = (P, D, O = null) => { let n = 0; for (let d = D; ; d--) { if (P.has(d)) n++; else if (O && O.has(d) && n > 0) continue; else break; } return n; };
/**
 * THE TRUE RUN's seed for a streak kept before the deploy (PURE): t = the days in a row PROVEN played back from the last one (never more than the
 * run itself, n), tb = the longest run proven anywhere in the records (never more than the best, b — + a tb already kept). → { t, tb }
 */
export function trueSeed(st, proven = null, outage = null) {
  if (!st || !st.d) return { t: 0, tb: Number(st && st.tb) || 0 };
  const P = playedSet(st, proven), O = outageSet(st, outage), D = dayNum(st.d);
  const t = Math.min(Number(st.n) || 1, Math.max(1, runBack(P, D, O)));
  // (the longest proven run anywhere — outage days stepped over, as in runBack)
  let long = 0; { const ds = [...P].sort((a, b) => a - b); let cur = 0, prev = null;
    for (const d of ds) { let joined = prev != null; for (let x = (prev == null ? d : prev + 1); joined && x < d; x++) if (!O.has(x)) joined = false; cur = joined ? cur + 1 : 1; prev = d; long = Math.max(long, cur); } }
  const tb = Math.max(t, Number(st.tb) || 0, Math.min(Math.max(Number(st.b) || 0, Number(st.n) || 0), long));
  return { t, tb };
}
/** the streak days a player's counted MATCH KEYS prove (pstats.m — { key: the report's time }): a report can be at most `maxAge` (6 h —
 *  api/report.js#REPORT_MAX_AGE_MS) after its match, so one reported `maxAge` or more into a streak day can only be of THAT day → day keys */
export function matchDays(m, maxAge = 6 * 3600_000) {
  const out = new Set();
  // (XP, LEVELS + ACCOUNTS — BUG HUNT, Dec 22: a MATCH's keys only — a daily settled the next day, or a PENTHOUSE given at the day's close, is stamped with a
  //  day nobody has to have played; the dailies are looked up by themselves — api/_lib/true-streak.js)
  for (const [k, v] of Object.entries(m || {})) { if (/^(?:daily|ph)_/.test(k)) continue; const at = Number(v); if (!(at > 0)) continue; const d = streakDay(at); if (at - dayStartAt(d) >= maxAge) out.add(d); }
  return [...out];
}
/**
 * The days a server should LOOK UP to prove more than the streak's own record can (PURE): the current run past the record's window (the run is
 * longer than the days h proves in a row) + — a best of TRUE_RUN or more — every day before the window back to `first`. ≤ max days, newest first.
 * → day keys
 */
export function trueSeedNeeds(st, first, max = 60, outage = null) {
  if (!st || !st.d || (Number(st.tg) || 0) >= TRUE_PROOF) return [];
  // (inside the record's window — its last KEEP_DAYS days — the record is the answer: a day it doesn't show played was not; only the days before it
  //  can be looked up. THE SMOKE FIX: an outage day (the record's h 3, the owner's list) is stepped over — never a break, never looked up)
  const P = playedSet(st, null), O = outageSet(st, outage), D = dayNum(st.d), W = D - KEEP_DAYS + 1, n = Number(st.n) || 0, out = new Set();
  const F = first ? dayNum(first) : D - max, hRun = runBack(P, D, O);
  let e = D; for (let k = 0; k < hRun; e--) if (P.has(e)) k++;
  while (O.has(e)) e--;                                                // e = the first day before the record's run
  if (e < W && n > hRun) for (let d = e, k = hRun; k < n && d >= F && out.size < max; d--) { if (O.has(d)) continue; out.add(d); k++; }
  if (Math.max(Number(st.b) || 0, n) >= TRUE_RUN) for (let d = W - 1; d >= F && out.size < max; d--) if (!O.has(d)) out.add(d);
  return [...out].sort((a, b) => b - a).map(dayOf);
}

/**
 * The streak as it looks NOW (the screens; nothing is written): today = streakDay(now).
 * → { n, best, state: 'lit' (played today) | 'waiting' (not yet today — still alive) | 'frozen' (alive, a freeze will cover / covered a
 *     missed day) | 'out', freezes, full (3+ — full neon), week [{ day, wd, s: 'played'|'frozen'|'outage'|'won'|'missed'|'today'|'future' }]
 *     (Monday → Sunday of this week), winBack: { need, have, until (day key) } | null, nextMilestone }
 */
export function streakView(st, today, outage = null) {
  const isOut = d => !!outage && (outage instanceof Set ? outage.has(d) : !!outage[d]);
  const T = dayNum(today);
  const s = st && st.d ? st : null;
  // (FR7 FIXES C — S5: THE PROGRESS RESET keeps `st = { f }` — no run, the freezes held; the card shows them before the first play, capped
  //  at the hold limit like streakPlay — they used to read 0 until then)
  let state = 'out', n = 0, freezes = s ? s.f || 0 : Math.max(0, Math.min(FREEZE.hold, Math.floor(Number(st && st.f) || 0))), winBack = null;
  const h = { ...((s && s.h) || {}) };
  if (s) {
    const L = dayNum(s.d);
    if (L === T) { state = 'lit'; n = s.n; }
    else if (L > T) { state = 'lit'; n = s.n; }
    else {
      let need = 0, broken = false;
      for (let m = L + 1; m < T; m++) { const mk = dayOf(m); if (isOut(mk)) { h[mk] = 3; continue; } need++; if (need <= freezes) h[mk] = 2; else { broken = true; break; } }
      if (!broken) { state = need ? 'frozen' : 'waiting'; n = s.n; freezes -= need; }
      else {
        state = 'out'; n = 0; freezes = 0;
        let brokeAt = L + 1; for (let m = L + 1, k = 0; m < T; m++) { if (isOut(dayOf(m))) continue; if (k++ >= (s.f || 0)) { brokeAt = m; break; } }
        if (T - brokeAt <= WIN_BACK.days - 1 && s.wm !== monthOf(today) && s.n >= 2) winBack = { need: WIN_BACK.plays, have: 0, until: dayOf(T + WIN_BACK.days - 1), lost: s.n };
      }
    }
    if (s.w && T <= s.w.s + WIN_BACK.days - 1) winBack = { need: WIN_BACK.plays, have: s.w.k || 0, until: dayOf(s.w.s + WIN_BACK.days - 1), lost: s.w.n };
  }
  const wd = weekdayOf(today), mon = T - wd;
  const KIND = { 1: 'played', 2: 'frozen', 3: 'outage', 4: 'won' };
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = dayOf(mon + i);
    const k = h[d] ? KIND[h[d]] : mon + i === T ? 'today' : mon + i > T ? 'future' : 'missed';
    return { day: d, wd: i, s: k };
  });
  const next = MILESTONES.find(m => m.n > n);
  return { n, best: s ? Math.max(s.b || 0, s.n || 0) : 0, state, freezes: Math.max(0, freezes), full: n >= 3, week, winBack, nextMilestone: next ? next.n : null };
}
