// THE DAILIES on the server (PROGRESSION A — the daily contract, core/daily.js; DM1 — THE DAILY MODULE's engine): the cartridges the server
// knows, THE GO-LIVE SWITCH, THE 4 AM PICKER + the secret seed.
//
// PLUG-AND-PLAY (DM1): config.js#DAILIES is the list; SERVER_CARTS maps a row's id to its server cartridge (THE PASSWORD — pw.js, COAST CLEAR —
// cc.js, THE DROP — drop.js). Adding a daily = its cartridge (client + server parts, docs/cartridge.md D2) + its row (+ its line in SERVER_CARTS, the cartridge's
// server half). Nothing else counts the dailies: THE SWEEP, the XP cap, `today`, the picker all read core/daily.js#todaysDailies.
//
// THE GO-LIVE SWITCH (DM1): progress/dailies = { on: true, at, by } (server-only — the rules' default deny), flipped by the owner only
// (/api/admin dailySwitch — audited). OFF (no node — the default, until THE SWITCH-OVER) → production registers NOTHING: every daily answers
// 404 no_daily. ON → the list's switched-on rows. DAILY_TEST=1 (the tests — `DAILY_TEST=1 node scripts/serve.mjs <port> --emu`; `--emu` alone does NOT set it, CITY G) opens them whatever the switch says, + THE FAKE
// DAILY (guess a number 0–999, the score = 1000 − how far off) + any test-registered daily (registerTestDaily) — never on the live site
// (Vercel has no DAILY_TEST).
//
// THE DROP B — THE SCHEDULED GO-LIVE (Ben, Nov 13 — he won't stay up for 4 am): a row that ships OFF (`on: false`) opens from a DAY the owner
// schedules — progress/dlive/{id} = { from: <the next streak day>, at, by } (server-only; /api/admin dailySchedule, audited). It opens AT that
// day's 4 am turn, never mid-day (the day key decides, read on every call — the 30 s cache only holds the schedule itself), cancellable only
// before then; plug-and-play for any daily, no code edit or deploy. THE SWEEP / PERFECT WEEK / the XP cap of a day read THAT day's set
// (liveFor(day) — a run that crossed 4 am keeps the set of ITS day).
import { createHmac } from 'node:crypto';
import { ref, val } from './fb.js';
import { dailySecret, clearSecretCache } from './daily-secret.js';
import { registerDaily, unregisterDaily, dailyOf, dailyIds, dailyRows, dailyRow, todaysDailies, addDailyRow, removeDailyRow, rowOpenOn, nextLiveDay, goLiveDay, schedOf, playsOn, pairOf, pairLiveIn, awaitsSwitch, altPairsOn, altPairsLive } from '../../js/core/daily.js';
import { streakDay, dayNum, dayOf } from '../../js/core/streak.js';
import { PW_DAILY } from './pw.js';
import { CC_DAILY } from './cc.js';
import { DROP_DAILY } from './drop.js';
import { JAYWALK_DAILY } from './jaywalk-daily.js';
import { HIGHRISE_DAILY } from './highrise-daily.js';
import { FREEFALL_DAILY } from './freefall-daily.js';
import { GLOW_DAILY } from './glow-daily.js';
import { SIDEWAYS_DAILY } from './sideways-daily.js';
import { BREACH_DAILY } from './breach-daily.js';
import { BORDERLINE_DAILY } from './borderline-daily.js';

export const FAKE_DAILY = {
  id: 'test', name: 'THE TEST DAILY', better: 'high', buckets: 101,
  bucket: score => score / 10,
  target: seed => seed % 1000,
  verify(seed, result) {
    const g = Number(result && result.guess);
    if (!Number.isInteger(g) || g < 0 || g > 999) return null;
    return 1000 - Math.abs(g - (seed % 1000));
  },
};
/** a row's id → its SERVER cartridge (the list's rows; the test ones join through registerTestDaily) */
export const SERVER_CARTS = { password: PW_DAILY, coastclear: CC_DAILY, drop: DROP_DAILY, jaywalk: JAYWALK_DAILY, highrise: HIGHRISE_DAILY, freefall: FREEFALL_DAILY, glow: GLOW_DAILY, sideways: SIDEWAYS_DAILY, breach: BREACH_DAILY, borderline: BORDERLINE_DAILY };   // (THE DROP A + DAILY A + HIGH RISE DAILY A + FREEFALL DAILY A + GLOW WORDS DAILY A: their rows ship `on: false`)
const TEST_CARTS = new Map();
/** PFIX-3 (the add-on, Nov 14 4:14 pm — "confirm a test / fake daily can NEVER reach a real card or the live site"): the test switch is
 *  honoured ONLY off Vercel. "Vercel has no DAILY_TEST" was a habit, not a guard — now a deployment (production OR preview: Vercel sets
 *  VERCEL / VERCEL_ENV on every one) never registers THE FAKE daily, a test daily, or an OFF row DAILY_TEST_OFF names, whatever its
 *  environment variables say. The phone's list of dailies is the server's `today`, so nothing of a test daily can reach a phone, a ticket
 *  or a share card there. PURE (tests/daily-test-guard.test.mjs). */
export const testingEnv = (env = process.env) => env.DAILY_TEST === '1' && !env.VERCEL && !env.VERCEL_ENV;
const testing = () => testingEnv(process.env);

/** TEST-ONLY: a whole daily (its row + its cartridge) — refused outside DAILY_TEST=1 */
export function registerTestDaily(row, cart) {
  if (!testing()) throw new Error('registerTestDaily: DAILY_TEST=1 only');
  addDailyRow({ ...row, id: cart.id });
  TEST_CARTS.set(cart.id, cart);
  syncDailies(lastSwitch, lastSched, lastDay);
}
export function removeTestDaily(id) {
  TEST_CARTS.delete(id); removeDailyRow(id); unregisterDaily(id);
}

// ---- THE GO-LIVE SWITCH + THE SCHEDULED GO-LIVE (cached ~30 s a warm function: a dig never waits on them)
export const SWITCH_PATH = 'progress/dailies';
export const SCHED_PATH = 'progress/dlive';
const TTL_MS = 30_000;
const DAY_KEY = /^d\d{8}$/;
let cache = null, lastSwitch = false, lastSched = {}, lastDay = null;
/** the schedule as stored → { id: { from } } (a malformed entry dropped) */
export function cleanSched(v) {
  const out = {};
  for (const [id, x] of Object.entries(v || {})) if (/^[a-z0-9-]{2,16}$/.test(id) && x && DAY_KEY.test(String(x.from || ''))) out[id] = { from: String(x.from), at: Number(x.at) || null, by: x.by || null };
  return out;
}
async function readState(now) {
  if (cache && now - cache.at >= 0 && now - cache.at < TTL_MS) return cache;
  const [v, sc] = await Promise.all([val(SWITCH_PATH).catch(() => null), val(SCHED_PATH).catch(() => null)]);
  cache = { at: now, on: !!(v && v.on === true), raw: v && typeof v === 'object' ? v : null, sched: cleanSched(sc) };
  return cache;
}
export async function dailiesOn(now = Date.now()) { return (await readState(now)).on; }
export const clearSwitchCache = () => { cache = null; };
/** the scheduled go-lives (cached with the switch) → { id: { from, at, by } } */
export async function dailySchedule(now = Date.now()) { return (await readState(now)).sched; }
/**
 * THE DROP B — schedule a daily's go-live at THE NEXT 4 AM (the caller checks the owner + audits): `from` = the next streak day. Refused for a
 * row that isn't OFF (already in the set) or unknown, and for a daily already live (from ≤ today). cancel = remove it — only BEFORE its day.
 * → the dailies' state
 */
export async function scheduleDaily(id, { cancel = false, by = null, now = Date.now() } = {}) {
  const row = dailyRow(id);
  if (!row || (row.test && !testing())) { const e = new Error('no_daily'); e.code = 'no_daily'; throw e; }
  if (row.on !== false) { const e = new Error('always_on'); e.code = 'always_on'; throw e; }
  // (BREACH P4a — THE ALTERNATING PAIRS: a pair's first game with NO switch day set (BREACH until P4b) goes live only BY its switch — never an /admin schedule)
  if (awaitsSwitch(id)) { const e = new Error('pair_unset'); e.code = 'pair_unset'; throw e; }
  const today = streakDay(now), cur = schedOf(row, cleanSched(await val(SCHED_PATH))[id] || null);
  if (cur && cur.from <= today) { const e = new Error('already_live'); e.code = 'already_live'; throw e; }
  // (HIGH RISE DAILY B: a go-live set IN CODE (the row's liveFrom) is the pass's — /admin may move it with its own schedule, never cancel it)
  if (cancel && cur && cur.code) { const e = new Error('in_code'); e.code = 'in_code'; throw e; }
  if (cancel) await ref(`${SCHED_PATH}/${id}`).remove();
  else await ref(`${SCHED_PATH}/${id}`).set({ from: nextLiveDay(now), at: now, by });
  clearSwitchCache();
  return dailiesState(now);
}
/** the owner's switch (the caller checks the admin role + audits) → { on, at, by, onAt } — CITY C 0a: `onAt` = when it last flipped OFF → ON
 *  (a repeated SWITCH ON keeps it — the go-live day a switched-on daily counts from: goLive) */
export async function setDailiesSwitch(on, by, now = Date.now()) {
  if (on) { const was = await val(SWITCH_PATH).catch(() => null), onAt = was && was.on === true ? Number(was.onAt || was.at) || now : now; await ref(SWITCH_PATH).set({ on: true, at: now, by, onAt }); }
  else await ref(SWITCH_PATH).remove();
  clearSwitchCache();
  return dailiesState(now);
}
export async function dailiesState(now = Date.now()) {
  clearSwitchCache();
  const v = await val(SWITCH_PATH);
  const live = await openDailies(now), sched = await dailySchedule(now), today = streakDay(now);
  // (THE DROP B: each row's go-live — 'live' (in the set from today) · 'scheduled' (+ its `from`) · 'off' — for /admin's rows)
  const rows = dailyRows().filter(r => !r.test || testing()).map(r => {
    const sc = schedOf(r, sched[r.id] || null);   // (HIGH RISE DAILY B: + a row's own liveFrom — the go-live set in code)
    const state = r.on !== false ? 'live' : sc && sc.from <= today ? 'live' : sc ? 'scheduled' : 'off';
    return { id: r.id, name: r.name, state, always: r.on !== false, ...(sc ? { from: sc.from, ...(sc.code ? { code: true } : {}) } : {}) };
  });
  return { on: !!(v && v.on === true), at: (v && v.at) || null, by: (v && v.by) || null, test: testing(), live, today, next: nextLiveDay(now), rows };
}

/** CITY C 0a — a daily's GO-LIVE DAY for the roof board ('YYYY-MM-DD' | null), "live" exactly as the daily screen reads it
 *  (core/daily.js#goLiveDay): the switch + the schedule as read (the 30 s cache); a switched-on row with no recorded flip → its first counted
 *  finish in the last `days` (the n counts — read once a streak day a warm function, only then) or today */
const FIRST = new Map();
export async function goLive(id, now = Date.now(), days = 14) {
  const row = dailyRow(id), st = await readState(now), today = streakDay(now);
  if (!row || !st.on) return null;
  const sw = st.raw || {}, onDay = Number(sw.onAt || sw.at) > 0 ? streakDay(Number(sw.onAt || sw.at)) : null;
  let firstDay = null;
  if (row.on !== false && !st.sched[id] && !onDay) {
    const k = `${id}|${today}`;
    if (!FIRST.has(k)) {
      const T = dayNum(today), keys = Array.from({ length: days }, (_, i) => dayOf(T - days + 1 + i));
      FIRST.set(k, Promise.all(keys.map(d => val(`dly/${id}/${d}/n`).catch(() => null))).then(ns => keys.find((d, i) => Number(ns[i]) > 0) || null));
    }
    firstDay = await FIRST.get(k);
  }
  const d = goLiveDay({ row, switchOn: st.on, sched: st.sched[id] || null, onDay, firstDay, today });
  return d ? `${d.slice(1, 5)}-${d.slice(5, 7)}-${d.slice(7, 9)}` : null;
}

/** the emulators' own opener: the OFF rows DAILY_TEST_OFF names (the tests + e2e-drop) — open on every day */
const testOff = id => testing() && String(process.env.DAILY_TEST_OFF || '').split(',').includes(id);
/** register exactly what should answer now: the list's switched-on rows + the OFF rows scheduled live by `day` (switch ON, or DAILY_TEST) +
 *  under DAILY_TEST the fake + the test ones */
export function syncDailies(live, sched = lastSched, day = lastDay) {
  lastSwitch = !!live; lastSched = sched || {}; lastDay = day || null;
  const open = lastSwitch || testing();
  const want = new Map();
  for (const r of dailyRows()) {
    // (THE DROP A: a row that ships OFF is never opened — THE DROP B: unless THE SCHEDULED GO-LIVE has reached its day; on the emulators the
    //  ids DAILY_TEST_OFF names too)
    if (!testOff(r.id) && !rowOpenOn(r, lastSched[r.id], lastDay)) continue;
    const c = SERVER_CARTS[r.id] || (testing() ? TEST_CARTS.get(r.id) : null);
    if (c && open) want.set(r.id, c);
  }
  if (testing()) want.set(FAKE_DAILY.id, FAKE_DAILY);
  for (const id of dailyIds()) if (!want.has(id) && (id === FAKE_DAILY.id || SERVER_CARTS[id] || TEST_CARTS.has(id))) unregisterDaily(id);
  for (const [id, c] of want) { const had = dailyOf(id); if (!had || had.verify !== c.verify) registerDaily(c); }
  return todaysDailies();
}
/** the dailies that answer now (the switch + the schedule read, cached; the day from the clock) → their ids, in the list's order */
export async function openDailies(now = Date.now()) { const st = await readState(now); return syncDailies(st.on, st.sched, streakDay(now)); }
/** the old sync entry (the tests): the env flag + the switch as last read */
export function loadDailies() { return syncDailies(lastSwitch, lastSched, lastDay); }
/** THE DROP B — the set a GIVEN day had (THE SWEEP, the XP cap, PERFECT WEEK of that day — a run that crossed 4 am keeps ITS day's set): the
 *  live dailies minus a scheduled row whose day had not come yet (call after openDailies) */
export function liveFor(day) {
  // (GLOW WORDS DAILY A — THE PAIR SCHEDULE: a paired row only on its own weekdays, once ITS PAIR is live · THE SIDEWAYS DAILY A: per pair ·
  //  BREACH P4a — THE ALTERNATING PAIRS: from a pair's switch day, its ONE game of the day — core/daily.js#playsOn)
  const only = testSet(), alt = altLiveOn(day);
  return todaysDailies().filter(id => { const r = dailyRow(id); return (!only || only.has(id)) && (!r || testOff(id) || rowOpenOn(r, lastSched[id], day)) && playsOn(r, day, pairLiveOn(day, id), alt); });   // (DAILY_TEST_PAIR=off: the alternating pairs off too — both games every day)
}
/** THE PAIRS SWITCH — the alternating pairs in force on `day`: both games live by their OWN go-live (as pairLiveOn's — never DAILY_TEST_OFF's
 *  opener); DAILY_TEST_PAIR=off → none (core/daily.js#altPairsLive) */
function altLiveOn(day) {
  if (pairTestOff()) return [];
  return altPairsLive(x => { const r = dailyRow(x); return !!dailyOf(x) && !!r && rowOpenOn(r, lastSched[x], day); });
}
/** A TEST's OWN DAY (THE PASSWORD TIE-BREAK pass, Dec 15 — DAILY_TEST=1 + DAILY_TEST_SET=a,b,c: testingEnv, never on Vercel): the day's set =
 *  the live dailies NAMED, nothing else — so a browser suite's day never changes with the calendar (TESTS ARE NEVER DATE-BOUND). Why:
 *  e2e-daily's list under DAILY_TEST_PAIR=off grew to SEVEN the day SIDEWAYS' go-live date passed (Dec 14) — one more than any real day has
 *  and than the phone's six rows then (today-logic.js#MAX_ROWS — gone since THE SERVER-REVIEW PASS: the phone follows any length): its dock count +
 *  its meter went red by the date alone. Unset = every live daily. */
const testSet = () => { const s = testing() ? String(process.env.DAILY_TEST_SET || '').trim() : ''; return s ? new Set(s.split(',').map(x => x.trim()).filter(Boolean)) : null; };
/** GLOW WORDS DAILY A — is THE PAIR live on `day`? Every row of the pair (THE SIDEWAYS DAILY A: per pair) registered AND in the set by its OWN go-live (its switch / THE SCHEDULED
 *  GO-LIVE / its liveFrom — never DAILY_TEST_OFF's emulator opener: a test of one paired daily keeps both every day). Until GLOW WORDS goes live
 *  this is false: COAST CLEAR runs every day, exactly as before. (call after openDailies) */
/** GLOW WORDS DAILY B — THE PAIR OFF FOR A TEST (DAILY_TEST=1 + DAILY_TEST_PAIR=off — testingEnv: never on Vercel): both halves of the pair every
 *  day, so a browser test of COAST CLEAR or GLOW WORDS plays on ANY date (TESTS ARE NEVER DATE-BOUND — the pair would otherwise refuse the other
 *  half 3 or 4 days a week). The /api suites test the real schedule (they never set it). */
const pairTestOff = () => testing() && process.env.DAILY_TEST_PAIR === 'off';
/** THE SIDEWAYS DAILY A — PER PAIR (core/daily.js#pairOf — the rows sharing an `order` with `days`): `id` given → THAT row's pair (COAST CLEAR +
 *  GLOW WORDS · THE DROP + SIDEWAYS — each pair turns on with ITS newer member's go-live, never the other's); no id → is ANY pair live (`today`'s
 *  `pair` flag — the week's help line) */
export function pairLiveOn(day, id = null) {
  if (pairTestOff()) return false;
  const isLive = x => { const r = dailyRow(x); return !!dailyOf(x) && !!r && rowOpenOn(r, lastSched[x], day); };
  if (id != null) return pairLiveIn(dailyRow(id), isLive);
  return livePairs(day).length > 0;
}
/** the live pairs on `day` → [[id, id], …] (`today`'s `pairs` — the phone's week help names each live pair's line) */
export function livePairs(day) {
  if (pairTestOff()) return [];
  const out = [], seen = new Set();
  for (const r of dailyRows()) { const P = pairOf(r); if (P.length < 2 || seen.has(P[0].id)) continue; seen.add(P[0].id); if (pairLiveOn(day, r.id)) out.push(P.map(x => x.id)); }
  // (BREACH P4a — + every ALTERNATING pair from its switch day; none while every switch is unset — `today` exactly as before)
  for (const P of altPairsOn(day, altLiveOn(day))) if (!out.some(q => q.includes(P[0]) || q.includes(P[1]))) out.push(P);   // (THE PAIRS SWITCH: only a pair whose two games are live)
  return out;
}

// ---- THE 4 AM PICKER (DM1): today's set FIXED for every live daily — each cartridge's `load(day)` builds its day from THE PEPPER (never the
// date) and stores it ONCE (THE PASSWORD's pair — pw.js#pwDay through THE FROZEN SCHEDULE; COAST CLEAR's board — cc-board.js#boardFor; both a
// transaction: two first calls at once keep one day). Lazy: the day's first start runs it for every daily (memo per warm function); idempotent.
const PICKED = new Map();
export async function pickDay(day, now = Date.now()) {
  const ids = liveFor(day);   // (GLOW WORDS DAILY A: the day's own set — THE PAIR's other one is never built on a day it doesn't play)
  const key = `${day}|${ids.join(',')}`;
  if (!PICKED.has(key)) {
    // DFIX2 (FABLE REVIEW #2, finding 3 → Ben's decision 5): a day this instance has not seen reads THE DAILY SECRET afresh — a RESEED on the
    // admin function in the last minute before 4 am can't hand the new day the OLD key from this instance's 60 s cache (one extra read a day)
    clearSecretCache();
    const p = Promise.all(ids.map(id => { const c = dailyOf(id); return c && c.load ? c.load(day, now) : null; }))
      .then(() => ids, e => { PICKED.delete(key); throw e; });
    PICKED.set(key, p);
    for (const k of [...PICKED.keys()].slice(0, -4)) PICKED.delete(k);
  }
  return PICKED.get(key);
}
export const forgetPicks = () => PICKED.clear();

/** The day's seed for a daily: from THE DAILY SECRET (daily-secret.js — never the pepper), the same for everyone, unknowable before the server
 *  hands it out (async: the secret lives in the database) */
export const dailySeed = async (id, day) => parseInt(createHmac('sha256', String(await dailySecret(day))).update(`daily:${id}:${day}`).digest('hex').slice(0, 8), 16);
