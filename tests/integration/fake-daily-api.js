// THE DAILY SCREENS' PREVIEW API (DM2 — daily-preview.html swaps js/profile/api.js for this through its import map): answers `daily today`
// from a scripted state (window.__dyToday) + the friends list (window.__dyFriends); every other call refuses quietly (status 0 — "offline").
export class ApiFail extends Error {
  constructor(status, code, message, body = {}) { super(message || code); this.status = status; this.code = code; this.body = body; }
}
export const calls = [];
export async function api(name, body = {}) {
  calls.push({ name, body });
  // (PFIX-3: `today { share }` — SHARE TODAY's tap — carries the preview's scripted share inputs for the dailies that are done: window.__dyShare)
  if (name === 'daily' && body.action === 'today') { const t = JSON.parse(JSON.stringify(window.__dyToday || { dailies: [] })); if (body.share) t.share = Object.fromEntries(Object.entries(window.__dyShare || {}).filter(([id]) => t.mine && t.mine[id] != null)); return t; }
  if (name === 'daily' && body.action === 'room') return { mid: window.__dyMid || [] };
  if (name === 'daily' && body.action === 'every') { if (!window.__dyEvery) throw new ApiFail(0, 'offline', 'preview'); const e = JSON.parse(JSON.stringify(window.__dyEvery)); for (const g of body.all || []) if (e[g] && window.__dyEveryAll) e[g] = window.__dyEveryAll(g); return { day: 'd20261108', every: e }; }   // (DFIX5)
  if (name === 'daily' && body.action === 'ended' && window.__dyEnded && window.__dyEnded[body.game]) return JSON.parse(JSON.stringify(window.__dyEnded[body.game]));   // (TAP A TICKET: the server's own read-back, scripted)
  if (name === 'daily' && body.action === 'lesson') return { ok: true };
  // (THE PLAYERS' PASS — THE POINTS BREAKDOWN: a RACE row's week, built by the preview through the REAL rules — week-sample.js#weekPointsSample)
  if (name === 'daily' && body.action === 'weekPoints') { window.__dyWpCalls = (window.__dyWpCalls || 0) + 1; window.__dyWpLast = body; if (!window.__dyPointsOf) throw new ApiFail(0, 'offline', 'preview'); await new Promise(r => setTimeout(r, window.__dyWpDelay ?? 250)); const a = window.__dyPointsOf(body); if (!a) throw new ApiFail(404, 'not_found', 'preview'); return JSON.parse(JSON.stringify(a)); }
  // (THE FINAL RACE: the gold box's sheet — window.__dyFinal = the answer · 'old' = that week is over: 404 · 'down' = no answer)
  if (name === 'daily' && body.action === 'weekFinal') { window.__dyWfCalls = (window.__dyWfCalls || 0) + 1; window.__dyWfLast = body; await new Promise(r => setTimeout(r, window.__dyWfDelay ?? 250)); const a = window.__dyFinal; if (a === 'old') throw new ApiFail(404, 'not_found', 'preview'); if (!a || a === 'down') throw new ApiFail(0, 'offline', 'preview'); return JSON.parse(JSON.stringify(a)); }
  if (name === 'daily' && body.action === 'week') { window.__dyWeekCalls = (window.__dyWeekCalls || 0) + 1; if (!window.__dyWeek) throw new ApiFail(0, 'offline', 'preview'); return JSON.parse(JSON.stringify(window.__dyWeek)); }
  // (FIXES R1 — THE REVIEW A4: the uploads counted across reloads — localStorage test:shrup — wk-share-standalone.mjs proves a reopen uploads nothing)
  if (name === 'daily' && body.action === 'shareCard') { let n = 0; try { n = Number(localStorage.getItem('test:shrup') || 0) + 1; localStorage.setItem('test:shrup', String(n)); } catch { /* fine */ } window.__shrUp = n; return { code: 'PREVIEWcode1', v: 'h' + n, path: '/api/daily?s=PREVIEWcode1' }; }
  if (name === 'daily' && body.action === 'points') { if (!window.__dyPoints) throw new ApiFail(0, 'offline', 'preview'); return JSON.parse(JSON.stringify(window.__dyPoints)); }
  if (name === 'profile' && body.action === 'player') { if (!window.__ppAnswer) throw new ApiFail(0, 'offline', 'preview'); await new Promise(r => setTimeout(r, window.__ppDelay || 200)); return JSON.parse(JSON.stringify(window.__ppAnswer(body))); }
  if (name === 'profile' && body.action === 'friends') return { friends: window.__dyFriends || [], in: window.__dyIn || [], out: window.__dyOut || [], blocked: [], recent: [], caps: {} };   // (FIXES R3: + in / out — the player page's bar follows the relation)
  throw new ApiFail(0, 'offline', 'preview');
}
export async function board(b, p, { n = 3 } = {}) { return { rows: ((window.__dyBoard || {})[b] || []).slice(0, n) }; }
export const clearBoardCache = () => {};
export function reportRow() { return Promise.resolve(); }
export function activeGames() { return []; }
