// THE DAILY MODULE — TODAY on the phone (DM2): ONE `today` answer (api/daily.js) shared by the title dock's DAILY button, the DAILY screen, the
// friends card's YOUR TABLE and the RESUME chip — fetched through /api (fetch + the ID token: THE PARKED DATABASE never wakes), kept ~20 s,
// re-read after a finish. Profiles are polish: /api down or the switch off → an empty list → no button, nothing drawn.
//   loadToday({ fresh }) → the answer (or the last one) · todayNow() · onToday(fn) → off() · markFinished(id, score)
//   THE HELD RUN (THE ROOM WINS): heldRun() → { id, day } | null · holdRun(id, day) · dropHeld()   (per device — the RESUME chip after the match)
import { api } from '../profile/api.js';
import { serverNow, setDailyLate } from '../firebase.js';
import { state } from '../store.js';
import { streakDay } from '../core/streak.js';
import { msToTurn } from './clock.js';
import { dayTurned, strayRun, DONE_KEY } from './today-logic.js';

const TTL = 20_000;
let cache = null, at = 0, inflight = null, marks = 0;
const subs = new Set();
const tell = () => { for (const fn of subs) { try { fn(cache); } catch (e) { console.warn('[daily today]', e); } } };

export const todayNow = () => cache;
// THE LID PASS — THE OWED RUN (docs/match-kit.md "A DAILY ACROSS A SLEEP"): a run whose end is still on its way registers (the hub); `today`
// names it OPEN — its own `today` never closes it under its queued chunks. ~3 AWAKE minutes at most (a frozen page's timers stop)
const OWED = new Map(), OWE_MS = 3 * 60_000, OWE_TICK = 5000;
let oweT = 0;
const oweTick = () => { for (const [id, o] of OWED) if ((o.awake += OWE_TICK) > OWE_MS) OWED.delete(id); if (!OWED.size) { clearInterval(oweT); oweT = 0; } };
globalThis.__nsDailyOwe = (id, p) => {
  if (!id) return;
  const o = { awake: 0 };
  OWED.set(id, o);
  if (!oweT && typeof setInterval === 'function') oweT = setInterval(oweTick, OWE_TICK);
  Promise.resolve(p).catch(() => {}).then(() => { if (OWED.get(id) === o) OWED.delete(id); });
};
/** … and a START this phone never heard the answer of (js/daily/again.js — THE START KEY): the run it opened is OPEN while it is asked again → its game | null */
const unheard = () => { try { const v = JSON.parse(localStorage.getItem('daily:start') || 'null'); return v && v.g && Date.now() - v.at < 12 * 3_600_000 ? v.g : null; } catch { return null; } };
/** the run still owed on this phone (its id) | null */
export const owedRun = () => (OWED.size ? OWED.keys().next().value : null);
// … + THE LIVE NODE (each run's node + z): another node, past z, or closed in `today` = late
const NODES = globalThis.__nsDailyNode = globalThis.__nsDailyNode || {};
setDailyLate(async ({ g, node }) => {
  const cur = NODES[g];
  if (cur && cur.node && cur.node !== node) return true;
  if (cur && Number(cur.z) > 0 && serverNow() > Number(cur.z)) return true;
  const t = await loadToday({ fresh: true });
  if (!t || t.down) return false;
  const tr = t.tries && t.tries[g];
  if (tr) return !tr.open;
  return !(t.started && t.started[g]);
});
export function onToday(fn) { subs.add(fn); return () => subs.delete(fn); }

/** today's dailies + your results + YOUR TABLE (≤ 12 friends — the server picks them) */
export function loadToday({ fresh = false } = {}) {
  // DFIX2 (FABLE REVIEW #2, finding 4): an answer from ANOTHER day is stale whatever its age — the 4 am turn re-reads it, never a reload
  if (dayTurned(cache, streakDay(serverNow()))) fresh = true;
  if (!fresh && cache && Date.now() - at < TTL) return Promise.resolve(cache);
  if (inflight) return inflight;
  // (PRISM WRAP — A RUN OPEN ON THIS PHONE is never closed by this phone's own `today`: the dock re-reads it the moment the page comes back, and
  //  it used to race THE DROP's away tail — the run ended `abandoned` at its checkpoint, without the 15 s of play the rule keeps; docs/prism.md)
  const run = (state && state.daily && state.daily.v === 'run' ? state.daily.id : null) || owedRun() || unheard();   // (THE LID PASS: + a run whose writes are owed)
  const m = marks;   // (THE BUG HUNT, Dec 21: a finish that landed while this was on its way — its answer is OLDER than the score shown: asked again)
  inflight = api('daily', { action: 'today', ...(run ? { open: run } : {}) })
    .then(r => { if (cache && m !== marks) return cache; cache = r && Array.isArray(r.dailies) ? r : { dailies: [] }; at = Date.now(); armTurn(); tell(); return cache; })
    .catch(() => { if (!cache) { cache = { dailies: [], down: true }; tell(); } return cache; })
    .finally(() => { inflight = null; if (m !== marks) loadToday({ fresh: true }); });
  return inflight;
}
/** a finish landed: the score in at once (the screen + the dock answer without waiting), then the server's own copy */
export function markFinished(id, score, extra = {}) {
  marks++;
  // (THE BUG HUNT, Dec 21: a run that crossed 4 am finished on YESTERDAY — its score is never today's: only its RESUME goes)
  if (cache && extra.day && cache.day && extra.day !== cache.day) {
    const { [id]: gone, ...startedDay } = cache.startedDay || {}; void gone;
    cache = { ...cache, started: { ...(cache.started || {}), [id]: false }, startedDay };
    tell();
  } else if (cache) {
    cache = { ...cache, mine: { ...(cache.mine || {}), [id]: score }, started: { ...(cache.started || {}), [id]: false },
      ...(extra.rf ? { rf: { ...(cache.rf || {}), [id]: true } } : {}),   // (PFIX-3: a finish the server could not check — the ticket says so)
      ...(extra.counted === false ? { gated: { ...(cache.gated || {}), [id]: extra.held ? 'held' : 'new' }, countsFrom: extra.countsFrom || cache.countsFrom } : {}) };
    tell();
  }
  if (heldRun() && heldRun().id === id) dropHeld();
  loadToday({ fresh: true });
}
/** a start landed (IN PROGRESS until it's scored) */
export function markStarted(id) {
  if (!cache || (cache.mine && cache.mine[id] != null) || (cache.started && cache.started[id])) return;
  cache = { ...cache, started: { ...(cache.started || {}), [id]: true } };
  tell();
}
/** the first-time hint seen (once per player — the server keeps it on the profile: pstats/{pid}/ls) */
export function markLesson(id) { if (cache) { cache = { ...cache, lessons: { ...(cache.lessons || {}), [id]: 1 } }; tell(); } }
/** (previews + tests: a scripted answer) */
export function setToday(t) { cache = t; at = Date.now(); tell(); }

// ---- THE 4 AM TURN (DFIX2): one timer to the next day start → a fresh `today` (docs/harbor/boot-headers.md)
let turnT = 0;
function armTurn() {
  if (typeof setTimeout !== 'function') return;
  clearTimeout(turnT);
  const t = serverNow();
  turnT = setTimeout(turnNow, Math.min(2 ** 31 - 1, msToTurn(t) + 1500));
}
/** the day turned (the timer, the screen's countdown at zero, a test): the answer re-read now */
export function turnNow() { if (!cache) return Promise.resolve(null); at = 0; return loadToday({ fresh: true }); }
/** (tests) make the kept answer look like yesterday's */
export function staleToday(day = 'd00000000') { if (cache) cache = { ...cache, day }; }

// ---- THE HELD RUN — the room started a game mid-daily: the run is saved on the server (THE PASSWORD has no clock; COAST CLEAR paused); the
// RESUME chip shows after the match until the run is opened again or finished
const HKEY = 'daily:held';
export function heldRun() {
  try { const v = JSON.parse(localStorage.getItem(HKEY) || 'null'); return v && v.id ? v : null; } catch { return null; }
}
/** the run the RESUME chip opens: the held one, else yesterday's run left on this phone that no ticket names (today-logic.js#strayRun) */
export function resumableRun() {
  return heldRun() || strayRun(cache, id => { try { return localStorage.getItem(`daily:run-day:${id}`); } catch { return null; } });
}
export function holdRun(id, day) { try { localStorage.setItem(HKEY, JSON.stringify({ id, day: day || null, at: Date.now() })); } catch { /* fine */ } tell(); }
export function dropHeld() { try { localStorage.removeItem(HKEY); } catch { /* fine */ } tell(); }

// ---- DAILY B — DONE (a `tries` daily — JAYWALK — ended early on this phone: its ticket is ADMITTED with tries unused; per phone, per day)
export function triesDone(id, day) { try { return !!day && localStorage.getItem(`${DONE_KEY}:${id}`) === day; } catch { return false; } }
export function markTriesDone(id, day) { try { localStorage.setItem(`${DONE_KEY}:${id}`, String(day || '')); } catch { /* private mode: the ticket waits for the last try */ } tell(); }
