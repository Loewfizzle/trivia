// Finished matches → the server, never lost and never counted twice.
// Every phone in a match queues one report when the podium appears (the host's and the others' are the same request:
// the server counts the first and hands everyone their own outcome). The queue lives in localStorage, so a phone that
// was offline, locked or refreshed sends it later; the server keys every match (room + match id) and every player's
// stats remember the matches they already hold, so retries are harmless.
//
//   queueReport(code, game)   once per match (the podium)
//   onOutcome(fn)             fn(key, outcome) when the server answers (the results callouts listen)
//   outcomeFor(key)           an outcome already received (refresh on the podium)
import { api } from './api.js';
import { loadQueue, saveQueue, loadDone, saveDone } from '../identity.js';
import { firebaseReady } from '../firebase.js';
import { countMatch, applyOutcome } from './me.js';

// THE ONE DAY LINE (FR7 FIXES C — M1): the queue never drops a report by ITS OWN clock (it used to at 5 h — under the server's 6 h cap: a phone
// offline 10 pm → 9 am lost its match). An item goes only on the server's answer (`too_old`, `before_reset`, counted …).
const SNAP_MAX = 250_000;
/** M4 — at most this many "count it in a moment" (425 + retryAfter) answers for one report: bounded, never a loop */
export const RETRY_MAX = 8;
const listeners = new Set();
const outcomes = new Map();
let timer = 0;
let busy = false;

export const matchKey = (code, matchId) => `${code}_${matchId}`;

/**
 * BOT BLITZ P4A — A PARCEL: something the server needs BEFORE it can check a match (the run's packed steering log — api/report.js#bbEnd). It is written down first, so a lost
 * signal, a locked phone or a closed page never loses it; it goes out ahead of its report, stays until the report is ANSWERED, and is sent once more, marked `o`, when the
 * server says the room can't be checked any more (the parcel then proves itself). One match, one parcel, one result.
 */
const PARCEL = k => `parcel:${k}`;
export function keepParcel(k, body) { try { localStorage.setItem(PARCEL(k), JSON.stringify(body)); } catch { /* private mode: it goes from memory */ } parcels.set(k, body); }
const parcels = new Map();
export function parcelOf(k) { if (parcels.has(k)) return parcels.get(k); try { return JSON.parse(localStorage.getItem(PARCEL(k)) || 'null'); } catch { return null; } }
function dropParcel(k) { parcels.delete(k); try { localStorage.removeItem(PARCEL(k)); } catch { /* fine */ } }
const mark = (k, o) => { const q = loadQueue(), x = q.find(y => y.k === k); if (x) { Object.assign(x, o); saveQueue(q); } };

/** `wait` (a parcel's match): its report waits that long for the room's own end — the podium's call lets it go at once */
export function queueReport(code, game, { wait = 0 } = {}) {
  if (!code || !game || !game.matchId) return;
  const k = matchKey(code, game.matchId);
  const q = loadQueue(), have = q.find(x => x.k === k);
  if (have && have.hold && !wait) { have.hold = 0; have.next = 0; have.at = Date.now(); saveQueue(q); countMatch(); flush(); return; }
  if (have || loadDone().includes(k)) return;
  let snap = null;
  try { const s = JSON.stringify(game); if (s.length < SNAP_MAX) snap = JSON.parse(s); } catch { snap = null; }
  q.push({ k, code, matchId: game.matchId, snap, at: Date.now(), n: 0, next: wait ? Date.now() + wait : 0, ...(wait ? { hold: 1 } : {}) });
  saveQueue(q);
  if (!wait) countMatch();
  flush();
}

export function onOutcome(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export function outcomeFor(k) {
  if (outcomes.has(k)) return outcomes.get(k);
  try { const s = sessionStorage.getItem(`rc:${k}`); return s ? JSON.parse(s) : null; } catch { return null; }
}
export const pending = k => loadQueue().some(x => x.k === k);

function deliver(k, outcome) {
  outcomes.set(k, outcome);
  applyOutcome(outcome);
  try { sessionStorage.setItem(`rc:${k}`, JSON.stringify(outcome)); } catch { /* fine */ }
  for (const fn of listeners) { try { fn(k, outcome); } catch (e) { console.warn('outcome', e); } }
}

function done(k) {
  const d = loadDone().filter(x => x !== k);
  d.push(k);
  saveDone(d.slice(-60));
  dropParcel(k);
  saveQueue(loadQueue().filter(x => x.k !== k));
  // (CITY F — A QUEUED REPORT's PROOF: a room kept for this report (room.js — its last one out left while it was queued) closes now)
  if (globalThis.__nsSweepKept) globalThis.__nsSweepKept();
}

const GONE = new Set(['unverifiable', 'too_old', 'not_in_match', 'not_reportable']);
const backoff = n => Math.min(5 * 60_000, 2500 * 2 ** n);

const SETTLE_MAX_MS = 60_000;
export async function flush(force = false) {
  if (busy) return;
  busy = true;
  try {
    await firebaseReady;
    for (const item of loadQueue()) {
      const box = parcelOf(item.k), post = box && !item.ps;
      if (!force && item.next > Date.now() && !post) continue;
      try {
        if (post) {
          const p = await api('report', { ...box, ...(item.po ? { o: 1 } : {}) });
          if (p.ok === false && p.retry) throw Object.assign(new Error(p.code), { status: 429, after: p.retryAfter || 0 });
          mark(item.k, { ps: 1 });
          if (!force && item.next > Date.now()) { const now1 = loadQueue().find(x => x.k === item.k); if (!now1 || now1.next > Date.now()) continue; }
        }
        const r = await api('report', { code: item.code, matchId: item.matchId, snap: item.snap || undefined });
        // (M4: "count it in a moment" — a player of this match was credited < 45 s ago: resend after the server's retryAfter, at most RETRY_MAX times)
        // (THE CONSOLE FIX: 'still_live' — a run of the match is still going; the SERVER's cap ends that wait, so it never uses up the tries)
        if (r.ok === false && r.retry && r.retryAfter > 0 && r.code === 'still_live') throw Object.assign(new Error(r.code), { status: 425, after: Math.min(60_000, r.retryAfter), live: true });
        if (r.ok === false && r.retry && r.retryAfter > 0 && (item.w || 0) < RETRY_MAX) throw Object.assign(new Error(r.code), { status: 425, after: Math.min(5 * 60_000, r.retryAfter), sv: r.code === 'too_soon' });   // (sv: the server holds this match CHECKED in results/{key} — its resend needs no room: room.js#leaveRoom)
        if (r.ok === false && r.retry && !(r.retryAfter > 0)) throw Object.assign(new Error(r.code), { status: 425 });   // still settling: soon
        if (r.ok === false && box && !item.po && GONE.has(r.code)) { mark(item.k, { ps: 0, po: 1, next: 0 }); continue; }   // (the room can't tell any more: the parcel can)
        done(item.k);
        deliver(item.k, r.ok === false ? { none: true, error: r.code } : Array.isArray(r.why) && r.why.length ? { ...(r.outcome || { none: true }), rjw: r.why.slice(0, 4) } : r.outcome || { none: true });   // (SIDEWAYS FIX A — S7: why a run was kept off THE BOARD)
      } catch (e) {
        const permanent = e.status >= 400 && e.status < 500 && ![401, 408, 425, 429].includes(e.status);
        if (permanent) { done(item.k); deliver(item.k, { none: true, error: e.code }); continue; }
        // unreachable / busy / not final yet: try again later (sooner while the match is still settling)
        const q = loadQueue();
        const x = q.find(y => y.k === item.k);
        // (FR7 FIXES B — FR7-A's NICE line: "still settling" (425) was retried every 2 s for up to 5 h — now 2, 4, 8 … s, at most 60 s)
        if (x && e.after) { if (!e.live) x.w = (x.w || 0) + 1; if (e.sv) x.sv = 1; x.next = Date.now() + e.after + Math.round(Math.random() * 1500); saveQueue(q); }
        else if (x) { x.n += 1; x.next = Date.now() + (e.status === 425 ? Math.min(SETTLE_MAX_MS, 2000 * 2 ** Math.max(0, x.n - 1)) : backoff(x.n)); saveQueue(q); }
      }
    }
  } finally {
    busy = false;
    schedule();
  }
}

/**
 * THE DROP A Group 0 (c) — THE LOST RUN: a solo room's BACK TO THE CITY closes (deletes) the room, and a report still waiting on its retry then
 * found nothing to check and was refused for good — that run never credited. The leave now SETTLES this match's report first: sent at once
 * (no backoff), the leave waiting until the server answered it or `ms` passed. A "count it in a moment" answer (M4 — the server holds the
 * VERIFIED match in results/{key}: api/report.js) no longer needs the room, so its later resend still credits. → true = answered
 */
export async function settle(k, ms = 3000) {
  if (!k || !pending(k)) return true;
  const until = Date.now() + ms;
  const q = loadQueue(), x = q.find(y => y.k === k);
  if (x) { x.next = 0; saveQueue(q); }
  flush(true).catch(() => {});
  while (Date.now() < until) {
    await new Promise(r => setTimeout(r, 100));
    const y = loadQueue().find(z => z.k === k);
    if (!y || (y.w || 0) > 0) return true;     // answered — or held by the server for a resend (it no longer needs the room)
    if (!busy && y.next <= Date.now()) flush(true).catch(() => {});
  }
  return !pending(k);
}

function schedule() {
  clearTimeout(timer);
  const q = loadQueue();
  if (!q.length) return;
  const next = Math.max(800, Math.min(...q.map(x => x.next || 0)) - Date.now());
  timer = setTimeout(flush, Math.min(next, 60_000));
}

export function startQueue() {
  window.addEventListener('online', () => flush(true));   // the network is back: try now, not after the backoff
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') flush(); });
  flush();
}
