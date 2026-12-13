// BOARD 2.0 A — THE PLAYER PAGE's DATA: POST /api/profile { action: 'player', pid } | { action: 'player', b, bid } (THE BOARD's opaque row id + its
// board — the row on screen) | { action: 'player', id } (either) → ONE answer BOARD 2.0 B draws the page from (js/core/player.js — the owner's list):
//   { rel, card: { n, a, c, l, r, cd, g, tb, es, at, mn, fd, cn }, band, streak: { n, alive }, top: [{ id, name, group, item, tier, pct }], limited? }
//   rel = friend · out (request sent) · in (request received) · blocked (you blocked them) · none · self — from YOUR list only (pfr/{you}; theirs is
//   read on the server to see whether THEY blocked you, never returned).
//   THE APPROVED EXCEPTION to ITEM NAMES ONLY TO OWNERS (the owner, Nov 9): `top` = the player's TOP 3 RAREST achievements (the lowest X% of players —
//   pcount/; a tie → the newest) WITH their names — only these 3, only here, only ones that player holds (tests/vault-names.test.mjs allows exactly
//   this). Never: a pid, the key, the tag's digits, the member Nº, stats, the best game, matches, wins.
//   CARD NAMES YOU CAN SEE (the owner, Nov 13 — the second approved exception): `card.cn` = the name of the card they WEAR (catalog.js#wornCardName —
//   the worn card only; the profile's `cd` is server-written by `style`, which checks the player owns it), so their full card's name is never blank on
//   your phone (vault/full.js reads `who.cardName`). No other item's name — un-equipped, unearned, the catalog — ever rides on this answer.
//   A hidden / banned / opted-out player, or one who BLOCKED you → `limited: true` + only what a room already shows (the name + the emblem); no card.
//   Signed-in only (the caller's ID token); rate-limited (PLAYER_LIMIT a uid per 10 min); each player's part cached PLAYER_TTL per warm instance.
import { ref, val } from './fb.js';
import { ApiError } from './http.js';
import { take } from './limit.js';
import { isPid, publicProfile, pidOf } from './profiles.js';
import { memberNo } from './members.js';
import { topRows, publicName, boardId } from './lb.js';
import { ownerCounts, pctOf } from './owners.js';
import { ACH_ROWS, ITEM_ROWS, wornCardName } from './catalog.js';
import { boardDef, OVERALL_IDS } from '../../js/core/boards.js';
import { relOf, fresh } from '../../js/core/friends.js';
import { bandOf } from '../../js/core/levels.js';
import { rarestThree, flameOf } from '../../js/core/player.js';
import { DAILIES } from '../../js/config.js';
import { streakDay } from '../../js/core/streak.js';
import { weekKey } from '../../js/core/week.js';
import { weekBack } from '../../js/core/weekly.js';
import { topRows as dailyTop } from '../../js/core/every.js';

export const PLAYER_LIMIT = { max: 120, windowMs: 10 * 60_000 };
export const PLAYER_TTL = 30_000;
const AROW = Object.fromEntries(ACH_ROWS.map(a => [a.id, a])), IROW = Object.fromEntries(ITEM_ROWS.map(x => [x.id, x]));
const BID = /^[0-9a-f]{16}$/;

/** a board row's id → its pid: the board on screen (`b`), else THE OVERALL BOARDS' (this week, then all time) */
async function pidOfRow(b, bid, now) {
  const boards = boardDef(String(b || '')) ? [String(b)] : OVERALL_IDS;
  for (const bd of boards) for (const p of ['week', 'all']) {
    const data = await topRows(bd, p, now);
    const row = data && data.rows.find(r => r.id === bid);
    if (row) return row.pid;
  }
  return null;
}

/** FIXES R2 (the owner's SCORES add-on): a board id from a daily's EVERYONE · TODAY list → its pid — matched in THAT daily's top for today
 *  (dly/{g}/{day}/t — the list the row came from; a finisher there need not be on any board yet). Today's streak day only. */
async function pidOfDaily(g, bid, now) {
  if (!DAILIES.some(d => d.id === g)) return null;
  // (CITY PART 1 — the review: a page opened before the 4 am line, tapped after it — yesterday's list too)
  for (const day of [streakDay(now), streakDay(now - 864e5)]) { const row = dailyTop(await val(`dly/${g}/${day}/t`)).find(r => boardId(r.k) === bid); if (row) return row.k; }
  return null;
}

/** THIS WEEK (SCORES): a board id from THE RACE / a daily's week / the champion's banner → its pid — matched in this week's race or last week's only */
async function pidOfWeek(bid, now) {
  const wk = weekKey(now);
  for (const w of [wk, weekBack(wk)]) for (const k of Object.keys((await val(`week/${w}/r`)) || {})) if (isPid(k) && boardId(k) === bid) return k;
  return null;
}

const cache = new Map();
export const forgetPlayers = () => cache.clear();
/** the player's own part (the same for every viewer) — cached briefly */
async function partOf(pid, now) {
  const hit = cache.get(pid);
  if (hit && now - hit.at < PLAYER_TTL && now >= hit.at) return hit.v;
  const [p, held, oc] = await Promise.all([publicProfile(pid), val(`pstats/${pid}/ac`), ownerCounts(now)]);
  if (!p) return null;
  const top = rarestThree(held || {}, oc.a, oc.n).map(({ id }) => {
    const a = AROW[id]; if (!a) return null;
    return { id, name: a.name, group: a.group, item: a.item || null, tier: (IROW[a.item] || {}).tier || 'common', pct: pctOf(oc.a[id], oc.n) };
  }).filter(Boolean);
  const v = { p, top };
  cache.set(pid, { at: now, v });
  if (cache.size > 2000) cache.delete(cache.keys().next().value);
  return v;
}

/** CITY PART 1 — ADD FRIEND ON THE PLAYER PAGE: THE ONE TARGET RESOLVER — the page's own query ({ pid } | { b, bid } | { id } | { id, dg } — a
 *  board row, a SCORES row, a room's tag) → the pid behind it, the same for the page AND every friend action taken from it (api/_lib/friends.js) */
/** THE LOCKDOWN PASS — B13 (THE SERVER REVIEW: the exact sign-up time to the millisecond, next to MEMBER Nº, joined a board row to a profile):
 *  a card shown to anyone but its owner carries only the sign-up MONTH (the 15th, noon UTC — the same month in every time zone; the card
 *  prints MEMBER SINCE <MON YEAR>); MEMBER Nº stays. */
export const sinceMonth = at => { const t = Number(at) || 0; if (!(t > 0)) return 0; const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 15, 12); };

export async function pidOfQuery(body = {}, now = Date.now()) {
  const id = String(body.pid || body.id || '');
  const bid = String(body.bid || (BID.test(id) ? id : ''));
  let pid = isPid(id) ? id : null;
  if (!pid && BID.test(bid) && body.dg === 'week') pid = await pidOfWeek(bid, now);
  else if (!pid && BID.test(bid) && typeof body.dg === 'string') pid = await pidOfDaily(body.dg, bid, now);
  if (!pid && BID.test(bid)) pid = await pidOfRow(body.b, bid, now);
  return pid;
}

/** THE CITY POLISH PASS — a board id in the caller's OWN lists (friends · in · out · blocked · recent) → its pid, else null: the friends
 *  list's rows carry no stranger's pid, so an ACCEPT / DECLINE / CANCEL / UNBLOCK names the row by its board id — never a lookup of anyone else's */
export async function pidInMyLists(me, bid, now = Date.now()) {
  const A = (await val(`pfr/${me}`)) || {}, X = fresh(A, now);
  for (const m of [X.f, X.in, X.out, X.b, A.rp]) for (const p of Object.keys(m || {})) if (isPid(p) && boardId(p) === bid) return p;
  return null;
}
export async function playerAnswer(uid, body = {}, now = Date.now()) {
  if (!(await take(`pv_${String(uid).replace(/[.#$[\]/]/g, '_')}`, PLAYER_LIMIT.max, PLAYER_LIMIT.windowMs, now))) throw new ApiError(429, 'slow_down', 'Too many looks — wait a minute.');
  const me = await pidOf(uid);   // (a viewer with no profile yet still sees the page — rel 'none')
  const pid = (await pidOfQuery(body, now)) || (me && /^[0-9a-f]{16}$/.test(String(body.bid || '')) ? await pidInMyLists(me, String(body.bid), now) : null);   // (THE CITY POLISH PASS: a row of YOUR friends list — its board id)
  if (!pid) throw new ApiError(404, 'no_profile', 'That player isn’t here.');
  const part = await partOf(pid, now);
  if (!part) throw new ApiError(404, 'no_profile', 'That player isn’t here.');
  const { p, top } = part;
  const [mine, theirsBlock, ban] = await Promise.all([me && me !== pid ? val(`pfr/${me}`) : null, me && me !== pid ? val(`pfr/${pid}/b/${me}`) : null, val(`ppriv/${pid}/ban`)]);
  const rel = !me ? 'none' : me === pid ? 'self' : relOf(mine || {}, me, pid, now);
  const id0 = boardId(pid), name = p.h || ban ? publicName(id0, p.n) : p.n;
  // a hidden / banned / opted-out player, or one who blocked YOU: only what a room already shows — the name + the emblem (never for yourself)
  if (rel !== 'self' && (p.h || ban || theirsBlock)) return { rel: theirsBlock && rel !== 'blocked' ? 'none' : rel, limited: true, card: { n: name, a: p.a, c: p.c, es: p.es || null } };
  // (THE TWO MORE GIFTS PASS — the owner, Dec 12: EVERY full card carries the player's MEMBER Nº — the page's card had none (DIMETIME's, from THE BOARD).
  //  A profile with no number yet gets one by the server's own rule (members.js — sequential, never reused), never a made-up one)
  const mn = p.mn || await memberNo(pid, now).catch(() => null);
  return {
    rel,
    // (FR7 FIXES A — C6: the rude-name filter on THE PLAYER PAGE too — THE BOARD showed the HOUSE NICKNAME, a tap on the row the raw name;
    //  the real name only for the player themself + their friends)
    card: { n: rel === 'self' || rel === 'friend' ? p.n : publicName(id0, p.n), a: p.a, c: p.c, l: p.l, r: p.r || 0, cd: p.cd || null, g: p.g || null, tb: p.tb || null, es: p.es || null, at: rel === 'self' ? p.at || 0 : sinceMonth(p.at), mn: mn || null, fd: !!p.fd, ...(p.pr ? { pr: true } : {}), cn: wornCardName(p.cd), ...(p.ch ? { ch: p.ch } : {}), ...(p.cw ? { cw: p.cw } : {}) },
    band: bandOf(p.l || 1).name,
    streak: flameOf(p.s, p.sd, now),
    top,
  };
}
