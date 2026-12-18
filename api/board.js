// GET /api/board?b=<board>&p=week|all[&start=0&n=100] — a board's top 100, public (no sign-in: the /board page and
// non-players read it too), joined with each profile's emblem / colour / rank. Cached in memory for a few
// seconds and by Vercel's CDN (s-maxage), so a busy night costs a handful of database reads a minute.
// BNAME (Oct 28): a row is { id, n, t, a, c, r, rank, v } — `id` the opaque board id, `n` + `t` the HOUSE NICKNAME
// (js/core/nicknames.js); never the typed name, never the profile id. Your own row is found by `profile.bid` on your device.
// The caller's own exact rank comes from POST /api/profile { action: 'ranks' } (not cacheable).
//
// GET /api/board?race=1 — THE RACE (THE BOARD's first tab): the reigning champion + this week's top 10, public faces (the board id, never a pid).
// POST /api/board { action: 'report', b, id, why: 'score' | 'name', dev? } — REPORT a row (no sign-in): stored in
// flags/{id} for /admin (api/admin.js `flags`), rate-limited per device + IP + day. → { ok: true }
import { createHash } from 'node:crypto';
import { route, send, readBody, clientIp, canonicalGet, ApiError } from './_lib/http.js';
import { ref, fb } from './_lib/fb.js';
import { topRows, TOP_N } from './_lib/lb.js';
import { carryIfDue, CARRY } from './_lib/sw-carry.js';   // (SIDEWAYS — THE OLD BOARD BACK: v14's rows carried into sideways-v13 once)
import { boardDef } from '../js/core/boards.js';
import { isBoardId } from '../js/core/nicknames.js';
import { weekEndsAt } from '../js/core/week.js';
import { activity } from './_lib/activity.js';
import { take } from './_lib/limit.js';
import { notifyOwner } from './_lib/radio.js';
import { val } from './_lib/fb.js';
import { DAILIES } from '../js/config.js';
import { rowOpenOn } from '../js/core/daily.js';
import { streakDay } from '../js/core/streak.js';

// THE DROP B — THE SCHEDULED GO-LIVE on /board: a DAILIES board's answer carries the dailies in the set TODAY (a row that ships OFF joins on its
// scheduled day — progress/dlive), so a daily scheduled from /admin gets its chip without a deploy. One small read, memoised a minute.
let dliveMemo = null;
export async function liveDailyIds(now = Date.now()) {
  if (!dliveMemo || now - dliveMemo.at > 60_000 || now < dliveMemo.at) dliveMemo = { at: now, v: await val('progress/dlive').catch(() => null) };
  const day = streakDay(now), sc = dliveMemo.v || {};
  return DAILIES.filter(r => rowOpenOn(r, sc[r.id], day)).map(r => r.id);
}
export const forgetLiveDailies = () => { dliveMemo = null; };

// BOARD 2.0 A — a public row = the board id + the USERNAME + the SLIM CARD's display ids (cd · es · tb · g) + the level, the rank emblem, the place, the
// value. Never the pid, the key, the tag's digits or the member Nº (server.test.mjs walks every key)
// (JT2 — + `av`: the board's AVERAGE beside the best — only on a board that keeps one, core/boards.js `avg`; null = a dash)
export const ROW_KEYS = Object.freeze(['id', 'n', 'a', 'c', 'r', 'l', 'cd', 'es', 'tb', 'g', 'rank', 'v', 'av', 'cw']);
const pub = r => ({ id: r.id, n: r.n, a: r.a, c: r.c, r: r.r, l: r.l || 1, cd: r.cd || null, es: r.es || null, tb: r.tb || null, g: r.g || null, rank: r.rank, v: r.v, ...('av' in r ? { av: r.av } : {}), ...(r.cw ? { cw: r.cw } : {}) });   // (THE CROWN COUNT: `cw`)

export async function boardQuery(q, now = Date.now()) {
  const b = String(q.b || '');
  const p = q.p === 'all' ? 'all' : 'week';
  if (!boardDef(b)) throw new ApiError(400, 'bad_board');
  const start = Math.max(0, Math.min(TOP_N, Number(q.start) || 0));
  const n = Math.max(1, Math.min(TOP_N, Number(q.n) || TOP_N));
  if (b === CARRY.to) await carryIfDue(now);   // (THE OLD BOARD BACK: the board's first reader after the deploy sees v14's rows carried in — then free)
  const data = await topRows(b, p, now);
  const champ = await (await import('./_lib/week.js')).championPub(now).catch(() => null);   // (THE CHAMPION LOOK: the record rides on the answer)
  return { b, p, key: data.p, ...(champ ? { champ } : {}), rows: data.rows.slice(start, start + n).map(pub), more: data.rows.length > start + n, at: data.at, ends: p === 'week' ? weekEndsAt(now) : null,
    ...(/^daily(-|$)/.test(b) ? { live: await liveDailyIds(now) } : {}) };
}

/** THE RACE on /board: every row through ROW_KEYS' own picker (`pub` — the rank + the week's points as `t`), the champion the same face + its week */
export async function raceQuery(now = Date.now()) {
  const v = await (await import('./_lib/week.js')).raceView({ now });
  return { race: { n: v.race.n, rows: v.race.rows.map(r => ({ ...pub({ ...r, v: r.t }), t: r.t })) }, champ: v.champ ? { ...pub({ ...v.champ, rank: 1, v: v.champ.pts }), week: v.champ.week, pts: v.champ.pts } : null, week: v.week, ends: v.ends, day: v.day, pub: true };
}

export const FLAG_LIMITS = { ipPerHour: 8, devPerHour: 5, perDay: 400 };
export const FLAG_WHY = ['score', 'name'];

const hashOf = (kind, s) => createHash('sha256').update(`neon-flag:${kind}:${fb().pepper}:${s}`).digest('hex').slice(0, 20);

/** REPORT a board row: finds whose row it is (this week's or the all-time top 100) and counts the report under flags/{id}. */
export async function flagRow(body, { ip = '', now = Date.now() } = {}) {
  const b = String((body && body.b) || '');
  const id = String((body && body.id) || '');
  const why = String((body && body.why) || '');
  if (!boardDef(b) || !isBoardId(id) || !FLAG_WHY.includes(why)) throw new ApiError(400, 'bad_report');
  const dev = /^[a-z0-9]{8,32}$/.test(String(body.dev || '')) ? String(body.dev) : '';
  if (!(await take(`flag_ip_${hashOf('ip', ip)}`, FLAG_LIMITS.ipPerHour, 3600_000, now))) throw new ApiError(429, 'report_limit', 'Too many reports — try again later.');
  if (dev && !(await take(`flag_dev_${hashOf('dev', dev)}`, FLAG_LIMITS.devPerHour, 3600_000, now))) throw new ApiError(429, 'report_limit', 'Too many reports — try again later.');
  if (!(await take(`flag_day_${new Date(now).toISOString().slice(0, 10).replace(/-/g, '')}`, FLAG_LIMITS.perDay, 86_400_000, now))) throw new ApiError(429, 'report_limit', 'Too many reports today — try again tomorrow.');
  let row = null;
  for (const p of ['week', 'all']) {
    const data = await topRows(b, p, now);
    row = data && data.rows.find(r => r.id === id);
    if (row) break;
  }
  if (!row) throw new ApiError(404, 'no_row', 'That row is no longer on the board.');
  await ref(`flags/${id}`).transaction(cur => {
    const x = cur || { pid: row.pid, n: 0, first: now, why: {}, b: {} };
    x.pid = row.pid;
    x.n = (x.n || 0) + 1;
    x.last = now;
    x.why = { ...(x.why || {}), [why]: ((x.why || {})[why] || 0) + 1 };
    x.b = { ...(x.b || {}), [b]: ((x.b || {})[b] || 0) + 1 };
    return x;
  });
  // LOBBY 2.0 A — THE REPORT PUSH (the owner, Nov 3 7:31 pm): his phones get "Name reported: <name> — <reason>" → /admin's Board reports.
  // The reports' own limits hold (per IP / device / day) + ONE push a reported row an hour; a push that fails never fails the report.
  try {
    const t = await ref(`flags/${id}/pushedAt`).transaction(cur => (cur && cur > now - 3600e3 ? undefined : now));
    if (t.committed) await notifyOwner({ title: why === 'name' ? 'Name reported' : 'Score reported', body: `${why === 'name' ? 'Name' : 'Score'} reported: ${row.n} — ${REASON[why] || why}`, url: '/admin#reports', tag: `report-${id}` });
  } catch (e) { console.info('report push skipped:', e && e.message); }
  return { ok: true };
}
const REASON = { name: 'a rude or personal name', score: 'a score that looks wrong' };

export default route(['GET', 'POST'], async (req, res) => {
  if (req.method === 'POST') {
    const body = await readBody(req);
    if (body.action !== 'report') throw new ApiError(400, 'bad_action');
    send(res, 200, await flagRow(body, { ip: clientIp(req) }));
    return;
  }
  const q = Object.fromEntries(new URL(req.url, 'http://x').searchParams);
  // (THE HARDENING PASS — B10: ONE canonical address a GET — a junk value / key is a cached redirect, never a fresh call: http.js#canonicalGet)
  const one = v => v === '1';
  if (canonicalGet(req, res, '/api/board', q.active ? [['active', one]] : q.race ? [['race', one]]
    : [['b', v => /^[a-z0-9-]{1,40}$/.test(v)], ['p', v => /^(week|all|w\d{8})$/.test(v)], ['start', v => /^[1-9]\d{0,4}$/.test(v)], ['n', v => /^[1-9]\d{0,2}$/.test(v) && v !== '100']])) return;
  // ?active=1: which games are played most (THE BOARD opens on the busiest one)
  if (q.active) { send(res, 200, await activity(), { 'Cache-Control': 'public, max-age=60, s-maxage=120, stale-while-revalidate=600' }); return; }
  // ?race=1 (THE XP SCREEN + THE RACE, Dec 1): THE RACE tab on /board — the reigning champion + this week's top 10, public faces only (week.js#raceView)
  if (q.race) { send(res, 200, await raceQuery(), { 'Cache-Control': 'public, max-age=10, s-maxage=20, stale-while-revalidate=60' }); return; }
  send(res, 200, await boardQuery(q), { 'Cache-Control': 'public, max-age=10, s-maxage=20, stale-while-revalidate=60' });
});
