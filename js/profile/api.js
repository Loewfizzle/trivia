// The /api client. Every call is optional polish: a server that is down, slow or not deployed never blocks a game.
//   api('profile', { action: 'me' })  → JSON (throws ApiFail with .status / .code; status 0 = unreachable)
//   board(b, p, start)                → GET /api/board (public, cached here for a few seconds too)
import { registerItems } from '../core/items.js';
import { registerAchievements } from '../core/achievements.js';
// (this device's own items' names, kept between visits so a screen that opens before /api answers — or with /api down — still has them)
const mergeShow = sh => { let o = {}; try { o = JSON.parse(localStorage.getItem('ns:show') || '{}') || {}; } catch { o = {}; } return { items: { ...(o.items || {}), ...(sh.items || {}) }, ach: { ...(o.ach || {}), ...(sh.ach || {}) } }; };
try { const o = JSON.parse(localStorage.getItem('ns:show') || 'null'); if (o) { registerItems(o.items); registerAchievements(o.ach); } } catch { /* fine */ }
import { idToken, firebaseReady } from '../firebase.js';

export class ApiFail extends Error {
  constructor(status, code, message, body = {}) { super(message || code); this.status = status; this.code = code; this.body = body; }
}

const TIMEOUT = 9000;

async function fetchJson(url, opts = {}) {
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const t = ctl ? setTimeout(() => ctl.abort(), opts.timeout || TIMEOUT) : 0;
  let res, body = null;
  try {
    res = await fetch(url, { ...opts, signal: ctl ? ctl.signal : undefined });
  } catch (e) {
    clearTimeout(t);
    throw new ApiFail(0, 'offline', 'Couldn’t reach the server.');
  }
  // (FR7 FIXES A — THE FROZEN BUTTONS: the abort covers the BODY too — the timer was cleared before res.json(), so a body that stalled hung the call)
  try { body = await res.json(); } catch { body = null; } finally { clearTimeout(t); }
  if (!body && ctl && ctl.signal.aborted) throw new ApiFail(0, 'offline', 'Couldn’t reach the server.');
  if (!res.ok || !body) throw new ApiFail(body ? res.status : (res.status === 404 ? 0 : res.status), (body && body.error) || 'http', (body && body.message) || `HTTP ${res.status}`, body || {});
  // THE VAULT 1B — NAMES ONLY TO OWNERS: the server sends display rows only for what this player owns / just earned → the registries
  if (body.show) { registerItems(body.show.items); registerAchievements(body.show.ach); try { localStorage.setItem('ns:show', JSON.stringify(mergeShow(body.show))); } catch { /* fine */ } }
  return body;
}

/** FR7 FIXES A — THE FROZEN BUTTONS: ONE time limit around a whole step — `p` settles, or ApiFail(0, 'offline') after `ms` (like a lost line). */
export function withLimit(p, ms) {
  let t = 0;
  const cap = new Promise((_, rej) => { t = setTimeout(() => rej(new ApiFail(0, 'offline', 'Couldn’t reach the server.')), ms); });
  return Promise.race([p, cap]).finally(() => clearTimeout(t));
}

/** Authenticated POST to /api/<name> (opts.timeout: ms — the restore's retries wait longer). FR7 FIXES A — THE FROZEN BUTTONS: the ID token
 *  (Firebase's getIdToken — an HOURLY refresh over the network), the fetch and the body under ONE limit — a stalled token refresh (a weak line,
 *  a locked phone, iOS pausing the tab) used to hang the call forever, and with it every lock that waits on it (HOLD'EM's action buttons). The
 *  boot's wait for Firebase stays outside it (a slow phone's boot is never cut short). */
export async function api(name, body, opts = {}) {
  await firebaseReady;
  return withLimit((async () => {
    // (THE BUG HUNT, Dec 21: an ID token that must be renewed with no signal rejects with Firebase's own error — no status: every caller took it for a
    //  REFUSAL and gave up — THE PASSWORD's keys locked for good, COAST CLEAR's run never retried. It is a lost signal like any other)
    const token = await idToken().catch(e => { throw e && e.code === 'auth/network-request-failed' ? new ApiFail(0, 'offline', 'Couldn’t reach the server.') : e; });
    return fetchJson(`/api/${name}`, {
      method: 'POST', timeout: opts.timeout, ...(opts.keepalive ? { keepalive: true } : {}),   // (THE DROP A: a checkpoint as the page goes — it outlives the page)
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify(body || {}),
    });
  })(), (opts.timeout || TIMEOUT) + 1000);
}

const cache = new Map();
const BOARD_CACHE_MS = 12_000;

/** A board's rows (top 100, or a page): { b, p, key, rows: [{ rank, id, n, a, c, r, l, v }], more, ends } (n: the player's username — LOBBY 2.0 A; a rude one arrives as its house nickname). */
export async function board(b, p = 'week', { start = 0, n = 100, fresh = false } = {}) {
  const key = `${b}|${p}|${start}|${n}`;
  const hit = cache.get(key);
  if (!fresh && hit && Date.now() - hit.at < BOARD_CACHE_MS) return hit.data;
  const q = new URLSearchParams({ b, p });
  if (start) q.set('start', String(start));
  if (n !== 100) q.set('n', String(n));
  const data = await fetchJson(`/api/board?${q}`, { timeout: 7000 });
  cache.set(key, { at: Date.now(), data });
  return data;
}

export const clearBoardCache = () => cache.clear();
/** THE RACE on /board (no sign-in — THE XP SCREEN + THE RACE): the reigning champion + this week's top 10 (GET /api/board?race=1, public faces) */
export const raceBoard = () => fetchJson('/api/board?race=1', { timeout: 7000 });

/** BNAME: REPORT a board row (no sign-in; the server limits it per device + IP). why: 'score' | 'name'. */
export function reportRow(b, id, why, dev = '') {
  return fetchJson('/api/board', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'report', b, id, why, dev }), timeout: 7000 });
}

/** Games by activity: { week, all, order } (most played this week first). Null when /api is unreachable. */
let activeP = null;
export function activeGames() {
  return (activeP ||= fetchJson('/api/board?active=1', { timeout: 5000 }).catch(() => { activeP = null; return null; }));
}
