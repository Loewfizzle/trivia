// POST /api/log { p: 'app'|'board', e: [{ m, s, l, c, k, w, t }] } — errors from players' phones (js/errlog.js).
// (9e: { p: 'report', r: { kind, text } } — a SEND REPORT / hang-watch snapshot, see logReport below)
// No sign-in (sendBeacon can't carry a token), so it is careful instead:
//   · small bodies only, at most 10 errors per request, every field clipped;
//   · the same error from many phones becomes ONE entry with a count: errlog/{sig} { m, s, l, c, k, w, n, first, last,
//     ua, v, d: { device: n }, b: { browser: n }, p } — the log can't grow with traffic, only with distinct errors;
//   · rate limits: 40 errors an hour per IP, 3000 a day in all (beyond that they're dropped, quietly);
//   · no ids, names or room codes are stored; the IP only as a salted hash inside the rate-limit bucket.
// Read and cleared on /admin (api/admin.js: errors, clearErrors). Entries untouched for 30 days are pruned there AND on a write, at most
// once an hour (FR6 FIXES A, C8 — api/_lib/prune.js: the reports, the errors + the rate-limit buckets).
import { createHash } from 'node:crypto';
import { route, send, readBody, clientIp } from './_lib/http.js';
import { ref, fb, val } from './_lib/fb.js';
import { sweepOldNodesIfDue } from './_lib/old-nodes.js';
import { pruneLogsIfDue } from './_lib/prune.js';
import { sweepRoomsIfDue } from './_lib/room-sweep.js';
import { dropAsBot } from '../js/core/bot-ua.js';
import { tooOld } from '../js/core/browser-floor.js';

export const LOG_LIMITS = { perRequest: 10, ipPerHour: 40, perDay: 3000, perDayKnown: 6000, maxBody: 32_000 };   // (B8: perDayKnown = the repeats of a stored error — their own cap)
// 9e — SEND REPORT (the &debug=1 strip's button) + THE HANG WATCH (a worker that reports when the page's main thread stops answering —
// js/hangwatch.js): POST /api/log { p: 'report', r: { kind: 'tap' | 'hang' | 'stall', text } } → phonelog/{push} { at, kind, text, ua, d,
// b, v } — plain text the owner reads (+ screenshots) on /admin. 8 an hour per IP, 120 a day in all, the newest 40 kept.
// (FIXES R1: REPORT_LIMITS, REPORT_KINDS + cleanReport live in ./_lib/log-pure.js — the unit tests import that, never this file)
export { REPORT_LIMITS, REPORT_KINDS, cleanReport } from './_lib/log-pure.js';
import { REPORT_LIMITS, REPORT_KINDS, cleanReport } from './_lib/log-pure.js';
// CITY A — THE QUIET COUNTS: kinds COUNTED on one line, never stored as a row — 'old' (a browser below THE SUPPORTED FLOOR), 'gone' (a room write
// the rules refused after this phone had left / lost the host / seen its room close — item 6), 'ext' (an error from a browser extension — item 28)
export { QUIET_KINDS } from './_lib/log-pure.js';   // (THE CITY POLISH PASS: ONE list — js/core/quiet-kinds.js — the phone's js/errlog.js reads the same)
import { QUIET_KINDS } from './_lib/log-pure.js';   // (CITY PART 1: + 'slow-boot' — a first load still ARRIVING at the watchdog's 12 s (index.html: no reload, no BOOT HANG row) · 'late-vote' — a rematch vote refused after the room left 'final' (room.js) · 'not-host' — a host write / chat from a phone that lost the host or the room (host.js, firebase.js))   // (CITY I: + 'late-proof' — a JAYWALK proof chunk / e after the match ended, view.js#flush)   // (CITY H2: + 'dead' — NEVER A DEAD SCREEN: a route with nothing to render sent to the city, app.js)   // (CITY G: + 'snd' — a non-admin phone's audio leave / cut; + 'slow' — a slow / timed-out HOLD'EM dealer call)   // (FR7 FIXES C2: 'old' — a browser below THE SUPPORTED FLOOR, COUNTED, never stored)   // (C4c: 'bench' — THE PHONE BENCH's report, &bench=1; CITY FIXES: 'lost' — THE TAP WATCH; LOAD FIX 3: 'boot' — THE BOOT WATCHDOG's BOOT HANG, index.html)
// CITY FIXES — THE TAP WATCH's LOST TAPS (js/ui/tapwatch.js — always on, ≤ 1 a minute + ≤ 20 a day per device): their OWN buckets, so a burst
// of lost taps never eats the hang watch's + SEND REPORT's; the newest REPORT_KEEP kept PER KIND (prune.js) — never pushing a hang out
export const LOST_LIMITS = { ipPerHour: 20, perDay: 400, text: 4000 };

/** Stores one report (rate-limited). Returns 1 when kept, 0 when dropped. */
export async function logReport(body, { ip = '', ua = '', now = Date.now() } = {}) {
  const r = cleanReport(body && body.r);
  if (!r) return 0;
  // FR7 FIXES C2 — THE SUPPORTED FLOOR (the owner's /admin: two BOOT HANGs from a bot's "Mac Chrome 83"): a browser below it is COUNTED on one
  // quiet line ("old browsers: n" — /admin's STATS), never a BOOT HANG — its own 'old' note, or a 'boot' report from a below-floor UA (an old page)
  if (r.kind === 'old' || (r.kind === 'boot' && tooOld(ua))) return countQuiet('old', { ip, now });
  if (QUIET_KINDS.includes(r.kind)) return countQuiet(r.kind, { ip, now });
  const lost = r.kind === 'lost', pre = lost ? 'lost' : r.kind === 'shortpage' ? 'short' : 'rep', L = lost ? LOST_LIMITS : REPORT_LIMITS;
  if (lost) r.text = r.text.slice(0, LOST_LIMITS.text);
  let n = await take(`${pre}_ip_${ipKey(ip)}`, 1, L.ipPerHour, 3600_000, now);
  if (n) n = await take(`${pre}_day_${dayKey(now)}`, 1, L.perDay, 86_400_000, now);
  if (!n) return 0;
  const { d, b } = deviceOf(ua);
  await ref('phonelog').push({ at: now, kind: r.kind, text: r.text, ua: str(ua, 220), d, b, v: str(process.env.VERCEL_GIT_COMMIT_SHA, 7) || 'local' });
  return 1;
}

const str = (x, n) => String(x == null ? '' : x).slice(0, n);

/** THE QUIET COUNTS (THE SUPPORTED FLOOR's first): logstats/{kind} { n, last } (≤ 3 an hour per IP + kind — a bot's reloads can't run it up).
 *  Returns 1 counted, 0 not. */
export const OLD_LIMITS = { ipPerHour: 3 };
async function countQuiet(kind, { ip = '', now = Date.now() } = {}) {
  if (!QUIET_KINDS.includes(kind)) return 0;
  if (!(await take(`${kind}_ip_${ipKey(ip)}`, 1, OLD_LIMITS.ipPerHour, 3600_000, now))) return 0;
  await ref(`logstats/${kind}`).transaction(cur => ({ n: ((cur && cur.n) || 0) + 1, last: now }));
  return 1;
}

/** PURE: which device and browser a user agent is (coarse, for counting). */
export function deviceOf(ua = '') {
  const d = /iPad/.test(ua) || (/Macintosh/.test(ua) && /Mobile\//.test(ua)) ? 'iPad' : /iPhone|iPod/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android'
    : /Macintosh|Mac OS X/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : 'Other';
  const b = /FBAN|FBAV|Instagram|Snapchat|Line\/|TikTok|musical_ly|GSA\//.test(ua) ? 'In-app' : /EdgA?\//.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung'
    : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Other';
  return { d, b };
}

/** PURE: the id two reports of the same error share. Long numbers are folded so "id 48213" and "id 99120" group. */
export function errorSig(e) {
  const m = str(e.m, 300).replace(/\d{3,}/g, 'N');
  return 'e' + createHash('sha1').update(`${m}|${str(e.s, 120)}|${Number(e.l) || 0}`).digest('hex').slice(0, 15);
}

/** PURE: one reported item, cleaned (null when it's not a usable report). */
export function cleanItem(x) {
  if (!x || typeof x !== 'object' || !x.m) return null;
  return { m: str(x.m, 300), s: str(x.s, 120), l: Math.max(0, Math.min(1e7, Number(x.l) || 0)), c: Math.max(0, Math.min(1e7, Number(x.c) || 0)), k: str(x.k, 700), w: str(x.w, 60) };
}

const dayKey = now => new Date(now).toISOString().slice(0, 10).replace(/-/g, '');
const ipKey = ip => createHash('sha256').update(`neon-log:${fb().pepper}:${ip}`).digest('hex').slice(0, 20);

async function take(bucket, n, max, windowMs, now) {
  let granted = 0;
  const r = await ref(`rl/${bucket}`).transaction(cur => {
    const x = cur && now - cur.t < windowMs ? cur : { n: 0, t: now };
    granted = Math.max(0, Math.min(n, max - x.n));
    if (!granted) return undefined;
    return { n: x.n + granted, t: x.t };
  });
  return r.committed ? granted : 0;
}

/** Stores a batch of reports. Returns how many were kept. */
export async function logErrors(body, { ip = '', ua = '', now = Date.now() } = {}) {
  const items = (Array.isArray(body && body.e) ? body.e : []).slice(0, LOG_LIMITS.perRequest).map(cleanItem).filter(Boolean);
  if (!items.length) return 0;
  let n = await take(`log_ip_${ipKey(ip)}`, items.length, LOG_LIMITS.ipPerHour, 3600_000, now);
  if (!n) return 0;
  // THE HARDENING PASS — B8 (the review: "the day cap is global — four addresses spend it and every real error that day is dropped"): a NEW
  // signature spends the day's cap (it adds an entry); a repeat of one ALREADY STORED spends its own (it adds nothing but a count) — a flood
  // of made-up errors can't silence the real ones already on /admin
  const known = await Promise.all(items.slice(0, n).map(e => val(`errlog/${errorSig(e)}/first`).then(v => v != null, () => false)));
  const fresh = items.slice(0, n).filter((e, i) => !known[i]), again = items.slice(0, n).filter((e, i) => known[i]);
  const nf = fresh.length ? await take(`log_day_${dayKey(now)}`, fresh.length, LOG_LIMITS.perDay, 86_400_000, now) : 0;
  const na = again.length ? await take(`log_dayk_${dayKey(now)}`, again.length, LOG_LIMITS.perDayKnown, 86_400_000, now) : 0;
  const keep = [...fresh.slice(0, nf), ...again.slice(0, na)];
  if (!keep.length) return 0;
  n = keep.length;
  const { d, b } = deviceOf(ua);
  const p = body.p === 'board' ? 'board' : 'app';
  const v = str(process.env.VERCEL_GIT_COMMIT_SHA, 7) || 'local';
  await Promise.all(keep.map(e => ref(`errlog/${errorSig(e)}`).transaction(cur => {
    const x = cur || { m: e.m, s: e.s, l: e.l, c: e.c, n: 0, first: now, d: {}, b: {} };
    x.n = (x.n || 0) + 1;
    x.last = now;
    x.k = e.k || x.k || '';
    x.w = e.w || x.w || '';
    x.ua = str(ua, 220);
    x.v = v;
    x.p = p;
    x.d = { ...(x.d || {}), [d]: ((x.d || {})[d] || 0) + 1 };
    x.b = { ...(x.b || {}), [b]: ((x.b || {})[b] || 0) + 1 };
    return x;
  })));
  return n;
}

/**
 * PFIX-3 — THE SERVER's OWN NOTE in the same log (/admin → Errors from phones): something a function wants the owner to hear about (THE DROP's
 * refused finish). ONE entry per message (long numbers folded), counted — never an id, a name or a room code. → 1 kept
 */
export async function logServer(e, { now = Date.now() } = {}) {
  const x0 = cleanItem(e);
  if (!x0) return 0;
  const v = str(process.env.VERCEL_GIT_COMMIT_SHA, 7) || 'local';
  await ref(`errlog/${errorSig(x0)}`).transaction(cur => {
    const x = cur || { m: x0.m, s: x0.s, l: x0.l, c: x0.c, n: 0, first: now, d: {}, b: {} };
    x.n = (x.n || 0) + 1; x.last = now; x.k = x0.k || x.k || ''; x.w = x0.w || x.w || ''; x.ua = 'server'; x.v = v; x.p = 'server';
    x.d = { ...(x.d || {}), Server: ((x.d || {}).Server || 0) + 1 };
    x.b = x.b || {};
    return x;
  });
  return 1;
}

export default route(['POST', 'GET'], async (req, res) => {
  // (HOTFIX Oct 29: GET = THE BUILD ID — the deployed commit, for City 2.0's &debug=1 readout's first line; nothing stored, nothing read)
  if (req.method === 'GET') { send(res, 200, { v: str(process.env.VERCEL_GIT_COMMIT_SHA, 7) || 'local' }, { 'Cache-Control': 'public, max-age=0, s-maxage=60' }); return; }
  if (Number(req.headers['content-length'] || 0) > LOG_LIMITS.maxBody) { send(res, 413, { error: 'too_large' }); return; }
  const body = await readBody(req);
  const meta = { ip: clientIp(req), ua: String(req.headers['user-agent'] || ''), now: Date.now() };
  // THE ERRORS GROUP (Nov 12 night): BOTS OUT OF /admin — HeadlessChrome, Vercel's screenshot robot, Lighthouse… dropped here too (an old cached
  // page still sends); never a real phone's (js/core/bot-ua.js)
  if (dropAsBot(meta.ua, process.env)) { send(res, 200, { kept: 0, bot: true }); return; }
  const kept = body && body.p === 'report' ? await logReport(body, meta) : await logErrors(body, meta);
  // (FR6 FIXES A — C8: a write prunes the logs + the rate-limit buckets, at most once an hour — never waiting for /admin)
  if (kept) await pruneLogsIfDue(meta.now).catch(e => console.warn('prune', e && e.message));
  if (kept) await sweepRoomsIfDue(meta.now).catch(e => console.warn('room sweep', e && e.message));   // (THE FIX PASS — S2: hourly at most)
  if (kept) await sweepOldNodesIfDue(meta.now).catch(e => console.warn('old nodes', e && e.message));   // (THE HARDENING PASS — C13: once a day)
  send(res, 200, { kept });
});
