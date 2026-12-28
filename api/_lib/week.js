// THIS WEEK — the server half (js/core/weekly.js = the pure rules; docs/progression.md "THIS WEEK + THE CHAMPION"):
//   weekView({ pid, now, games })   the `week` answer — ONE call for the whole tab: last week's CHAMPION · THE RACE · each daily's week · YOUR TABLE's week
//   crownWeek({ now })              Monday 4 am Eastern: last week's RACE winner → progress/champion, ONE idempotent transaction, at the first call after the
//                                   turn (`start` / `today`'s day's close, `week`); never a DON'T COUNT account, never a hidden profile (no public face)
//   recrownFor(pid)                 the owner flagged / un-flagged an account (/admin): the running champion decided afresh when that account is in it
//   finalOf / finalView             THE FINAL RACE (Dec 28 — docs/progression.md "THE FINAL RACE"): last week's list, FROZEN at the crowning (week/{wk}/fin)
//   pruneWeeks                      the weeks older than KEEP_WEEKS go (the champion record stays)
// `week/{wk}` is server-only (the rules); its one read a call is kept ~15 s per instance, like the boards. DON'T COUNT (api/_lib/nocount.js) is applied AT READ.
import { ref, val, emulated } from './fb.js';
import { noCountSet } from './nocount.js';
import { publicFaces, boardId } from './lb.js';
import { tablePids } from '../../js/core/friends.js';
import { weekKey, weekEndsAt, turnAt } from '../../js/core/week.js';
import { streakDay } from '../../js/core/streak.js';
import { todaysDailies } from '../../js/core/daily.js';
import { raceRows, dailyRows, reRank, topAndMe, weekBack, crownStep, crownLogStep, crownCount, weekPaths, RACE_SHOW, KEEP_WEEKS, WEEK_FROM } from '../../js/core/weekly.js';
import { pointsOf } from '../../js/core/week-points.js';
import { isPid } from './profiles.js';
import { ApiError } from './http.js';

const CACHE_MS = 15_000, MARGIN = 10;
let kept = null;   // { wk, at, node }
export function forgetWeek() { kept = null; ids = null; finKept = null; }
async function weekNode(wk, now) {
  if (kept && kept.wk === wk && now - kept.at >= 0 && now - kept.at < CACHE_MS) return kept.node;
  const node = (await val(`week/${wk}`)) || {};
  kept = { wk, at: now, node };
  return node;
}

// ---------------------------------------------------------------- THE CROWNING
const CROWNED = new Set();
/** how long into Monday the crown waits for a running settle (daily-places.js#settling) */
export const SETTLE_WAIT_MS = 3600e3;
export const forgetCrowned = () => CROWNED.clear();
/** THE FINAL RACE — the week's list FROZEN: `week/{wk}/fin` = { at, r: { [pid]: { t, at } } }, a copy of week/{wk}/r written ONCE (points can still land in
 *  a week after its crown: a run started late on Sunday, a held run released days later — the crown never moves, so neither does its list).
 *  `rec` = the record when the week is ALREADY crowned (crowned before this was built, or a freeze that got lost): frozen from r as it is now, with the
 *  champion's own total = his crown's; a champion with no row in r = no freeze. → what is STORED (whoever was first) | null (nobody played) */
async function freezeRace(wk, now, rec = null) {
  const r = Object.fromEntries(raceRows(await val(`week/${wk}/r`)).map(x => [x.k, { t: x.t, at: x.at }]));
  if (rec) { if (!r[rec.pid]) return val(`week/${wk}/fin`); r[rec.pid].t = Number(rec.pub.pts) || r[rec.pid].t; }
  if (!Object.keys(r).length) return val(`week/${wk}/fin`);
  const frozen = { at: Number(now) || 0, r };
  const tx = await ref(`week/${wk}/fin`).transaction(c => c || frozen);   // (never undefined: a cold first pass sees null — the database asks again on the real value)
  return tx.snapshot.val();
}
/** a week's RACE winner: the first place with a public face, never a DON'T COUNT account → { pid, id, t, at } | null — from THE FROZEN LIST when there is one */
async function winnerOf(wk, now, fin = null) {
  const [r, nc] = await Promise.all([fin ? fin.r : val(`week/${wk}/fin/r`).then(f => f || val(`week/${wk}/r`)), noCountSet(now)]);
  const rows = raceRows(r, { out: nc });
  for (let i = 0; i < rows.length; i += 5) {
    const some = rows.slice(i, i + 5), faces = await publicFaces(some.map(x => x.k));
    const win = some.find(x => faces[x.k]);
    if (win) return { pid: win.k, id: boardId(win.k), t: win.t, at: win.at };
  }
  return null;
}
const crownedFor = (rec, wk) => !!(rec && rec.pid && rec.pub && rec.pub.week === wk);
/** one week's crown, if it isn't decided yet → { week, win | null } (decided here) | null (nothing to do) */
export async function crownWeek({ now = Date.now(), force = false, retro = false } = {}) {
  const wk = weekBack(weekKey(now));
  if (!force && !retro && CROWNED.has(wk)) return null;
  const cur = await val('progress/champion');
  if (!force && cur && cur.pub && cur.pub.week >= wk) { CROWNED.add(wk); const rec = await healLog(cur, now).catch(() => cur); await markChampion(null, rec).catch(() => {}); return null; }   // (THE CHAMPION LOOK + THE CROWN COUNT: a crown given before the mark / the ledger existed, or a mark lost — healed once an instance)
  // (a week that began before this was built counts only once the BACKFILL made it whole — never a champion from half a week)
  if (wk < WEEK_FROM && !(await val(`week/${wk}/full`))) return null;
  // (THE BUG HUNT, Dec 21 — THE CROWN WAITS for a settle still running on another instance: the week's places are in it, or the next call crowns. Never
  //  past the week's first hour — a settle that keeps failing can't hold the crown)
  if (!force && !retro && now - turnAt(`d${weekKey(now).slice(1)}`) < SETTLE_WAIT_MS && await import('./daily-places.js').then(m => m.settling({ games: todaysDailies(), wk, now })).catch(() => false)) return null;
  // (THE FINAL RACE: frozen after the waits, right before the winner is decided — and decided FROM what was frozen, whichever instance was first: the
  //  champion and the list can never disagree. A freeze that fails = no crown now: the next call)
  const win = await winnerOf(wk, now, await freezeRace(wk, now, crownedFor(cur, wk) ? cur : null));
  const tx = await ref('progress/champion').transaction(c => crownStep(c, { wk, win, now, force }));
  CROWNED.add(wk);
  await pruneWeeks(now).catch(() => {});
  let rec = tx.snapshot.val();
  rec = await healLog(rec, now).catch(() => rec);
  if (tx.committed) { pubAt = 0; await markChampion(cur, rec).catch(e => console.warn('champion mark', e && e.message)); }
  return tx.committed ? { week: wk, win: rec && rec.pub && rec.pub.week === wk ? { pid: rec.pid, ...rec.pub } : null } : null;
}
/** THE CROWN COUNT's ledger made whole (progress/champion/log): the record's own crown, + the weeks crowned before the ledger existed whose race is still
 *  kept (week/{wk}/r — KEEP_WEEKS) → the record. Idempotent: a week in the ledger is never touched; nothing missing = nothing read past one node. */
async function healLog(rec, now) {
  const extra = {};
  for (let n = 2; n <= KEEP_WEEKS; n++) {
    const wk = weekBack(weekKey(now), n);
    if ((rec && rec.log && rec.log[wk]) || (rec && rec.pub && rec.pub.week === wk)) continue;
    if (wk < WEEK_FROM && !(await val(`week/${wk}/full`))) continue;
    const win = await winnerOf(wk, now);
    if (win) extra[wk] = win.pid;
  }
  if (!crownLogStep(rec, extra)) return rec;
  const tx = await ref('progress/champion').transaction(c => (c == null && !Object.keys(extra).length ? null : crownLogStep(c, extra)));
  return tx.snapshot.val();
}
/** THE CROWN COUNT's public half: `profiles/{pid}/cw` = how many weekly crowns (off the ledger — a number on the public face: lb.js#publicRow, never a
 *  pid) — every player in the ledger now or before; written only where it differs */
async function markCrowns(prev, rec) {
  const pids = new Set([...Object.values((prev && prev.log) || {}), ...Object.values((rec && rec.log) || {}), ...(prev && prev.pid ? [prev.pid] : [])]);
  await Promise.all([...pids].map(async pid => {
    const n = crownCount(rec, pid), p = await val(`profiles/${pid}`);
    if (p && p.n && (Number(p.cw) || 0) !== n) await ref(`profiles/${pid}/cw`).set(n || null);
  }));
}
/** THE CHAMPION LOOK (Nov 29 — docs/vault.md "THE CHAMPION LOOK"): the crown on the champion's own profile — `profiles/{pid}/ch` = the week WON — for the
 *  faces that carry no board id (a room's players read profiles/{pid}; the player page; your own card): no read of its own. A crown that moved (the
 *  owner's DON'T COUNT / UNDO) takes the old mark away; an old week's mark means nothing on any phone (core/champ.js#isLastWeek). */
export async function markChampion(prev, rec) {
  const old = prev && prev.pid, pid = rec && rec.pid, week = rec && rec.pub && rec.pub.week;
  if (old && old !== pid) await ref(`profiles/${old}/ch`).remove();
  await markCrowns(prev, rec);
  if (!pid || !week) return;
  const p = await val(`profiles/${pid}`);
  if (p && p.n && p.ch !== week) await ref(`profiles/${pid}/ch`).set(week);
}
/** the record a phone may know — { id (a BOARD id), week, n (the public USERNAME — THE ANNOUNCEMENT) } while that week is LAST week, else null; DON'T COUNT applied at read; kept ~60 s an instance.
 *  It rides on answers a phone already asks for (`today`, THE BOARD) — a database read at boot would open a socket on every title (THE PARKED DATABASE) */
let pubAt = 0, pubIs = null;
export const forgetChampion = () => { pubAt = 0; pubIs = null; };
export async function championPub(now = Date.now()) {
  if (pubAt && now - pubAt >= 0 && now - pubAt < (emulated() ? 800 : 60_000)) return pubIs;
  const [c, nc] = await Promise.all([val('progress/champion').catch(() => null), noCountSet(now).catch(() => new Set())]);
  pubIs = c && c.pub && c.pub.week === weekBack(weekKey(now)) && !nc.has(c.pid) ? { id: c.pub.id, week: c.pub.week } : null;
  if (pubIs) { const f = (await publicFaces([c.pid]).catch(() => ({})))[c.pid]; if (f && f.n) pubIs.n = f.n; }   // (a hidden profile: no name, no announcement)
  pubAt = now;
  return pubIs;
}
/** DON'T COUNT / UNDO (/admin): the running champion decided afresh FROM THE SAME FROZEN LIST — only when the account is the champion, or would be. This way
 *  skips the settle wait, so a week not crowned and not frozen yet (Monday's first hour) is left alone: its normal crowning comes, with the flag in it */
export async function recrownFor(pid, now = Date.now()) {
  const wk = weekBack(weekKey(now)), cur = await val('progress/champion');
  const crowned = crownedFor(cur, wk);
  if (!crowned && !(await val(`week/${wk}/fin/r/${pid}`))) return null;
  const win = await winnerOf(wk, now, crowned ? await freezeRace(wk, now, cur) : null);
  if (!((cur && cur.pid === pid) || (win && win.pid === pid))) return null;
  return crownWeek({ now, force: true });
}
/** the weeks past KEEP_WEEKS removed (a few back: nothing is listed to find them) */
export async function pruneWeeks(now = Date.now()) {
  const wk = weekKey(now), gone = {};
  for (let n = KEEP_WEEKS + 1; n <= KEEP_WEEKS + 6; n++) gone[`week/${weekBack(wk, n)}`] = null;
  await ref('/').update(gone);
}

// ---------------------------------------------------------------- THE FINAL RACE (Dec 28 — docs/progression.md "THE FINAL RACE")
const FIN_MS = 60_000;
let finKept = null;   // { wk, at, r } — the RAW frozen list only (it never changes); DON'T COUNT, the faces + the champion are applied on EVERY call: /admin runs in another function and can't clear this
async function frozenOf(wk, now, rec) {
  if (finKept && finKept.wk === wk && now - finKept.at >= 0 && now - finKept.at < FIN_MS) return finKept.r;
  const fin = (await val(`week/${wk}/fin`)) || (await freezeRace(wk, now, rec));   // (crowned without one: the first answer that needs it freezes it)
  if (!fin || !fin.r) return null;
  finKept = { wk, at: now, r: fin.r };
  return fin.r;
}
/**
 * the final race of week wk, for THE GOLD BOX and THE SHEET alike → { rows: [{ k, t, at, rank }], faces, by | null } | null (no list, or the champion isn't in it).
 * `rec` = that week's record, its champion's account counted. Without DON'T COUNT accounts and without hidden profiles, re-ranked, the crowned champion ALWAYS
 * first (with his crown's own number). Never `keep: pid` — a flagged viewer must not see himself in it. `pid` = the faces asked down to that row (its real
 * place). `by` = the champion's points minus second place's (0 = a tie) · null = no second place, or somebody has MORE (only a week frozen late)
 */
async function finalOf(wk, now, { rec, nc, pid = null }) {
  const r = await frozenOf(wk, now, rec);
  if (!r || !r[rec.pid]) return null;
  const all = raceRows(r, { out: nc }), faces = await publicFaces([rec.pid]), rows = [];
  const need = Math.max(RACE_SHOW + MARGIN, all.findIndex(x => x.k === pid) + 1);
  for (let i = 0; i < all.length && (i < need || rows.length < RACE_SHOW);) {
    const some = all.slice(i, i < need ? need : i + MARGIN);
    Object.assign(faces, await publicFaces(some.map(x => x.k)));
    rows.push(...some.filter(x => faces[x.k]));
    i += some.length;
  }
  if (!faces[rec.pid]) return null;
  const pts = Number(rec.pub.pts) || 0, rest = rows.filter(x => x.k !== rec.pid);
  const list = [{ k: rec.pid, t: pts, at: r[rec.pid].at || 0 }, ...rest].map((x, i) => ({ ...x, rank: i + 1 }));
  return { rows: list, faces, by: rest.length && rest.every(x => x.t <= pts) ? pts - rest[0].t : null };
}
/** THE SHEET's answer (`weekFinal`) → { week, rows: [{ …the public face, id, rank, t, me? }] (the top 10), me? (your row below it), n, out? (you have no row in
 *  that week — never said to a DON'T COUNT or a hidden account) } — LAST week only, with a champion on show, else 404. Board ids, NEVER a pid */
export async function finalView({ pid, week, now = Date.now() }) {
  const wk = weekBack(weekKey(now)), none = () => new ApiError(404, 'not_found', 'That race isn’t on show.');
  if (week !== wk) throw none();
  const [rec, nc, mine] = await Promise.all([val('progress/champion'), noCountSet(now), publicFaces([pid])]);
  if (!crownedFor(rec, wk) || nc.has(rec.pid)) throw none();
  const F = await finalOf(wk, now, { rec, nc, pid });
  if (!F) throw none();
  const row = x => { const f = F.faces[x.k]; return { id: f.id, n: f.n, a: f.a, c: f.c, r: f.r, l: f.l, cd: f.cd, es: f.es, tb: f.tb, g: f.g, ...(f.cw ? { cw: f.cw } : {}), rank: x.rank, t: x.t, ...(x.k === pid ? { me: 1 } : {}) }; };
  const T = topAndMe(F.rows, pid), inIt = F.rows.some(x => x.k === pid);
  return { week: wk, rows: T.rows.map(row), ...(T.me ? { me: row(T.me) } : {}), n: F.rows.length, ...(!inIt && !nc.has(pid) && mine[pid] ? { out: 1 } : {}) };
}

// ---------------------------------------------------------------- THE TAB's ONE ANSWER
/**
 * → { day, week, ends, champ: { id, week, pts, …face, me?, f?, by? (THE GOLD BOX's WON BY — 0 = a tie), fin? (1 = there is a final race to see) } | null, faces: { id: face }, race: { n, rows: [{ id, rank, t, me?, f? }], me? },
 *     games: { [g]: { n, rows: [{ id, rank? (none = under 3 days), v, dn (days), me?, f? }], me?, mine?: { rank?, v, dn } } }, friends: { race: [{ k, rank, t, me? }], games: { [g]: [{ k, rank, s, e?, me? }] } } }
 * PUBLIC FACES ONLY: a stranger is a board id (faces), never a pid; YOUR TABLE is keyed by pid — your own friends list (the server's, ≤ 12), as `today`'s.
 */
export async function weekView({ pid, now = Date.now(), games = [] }) {
  const wk = weekKey(now);
  const [node, champRec, nc, pfr] = await Promise.all([weekNode(wk, now), val('progress/champion'), noCountSet(now), val(`pfr/${pid}`)]);
  const friendsOf = new Set(Object.keys((pfr && pfr.f) || {}));
  const lists = { race: raceRows(node.r, { out: nc, keep: pid }) };
  for (const g of games) lists[g] = dailyRows(g, (node.b || {})[g], wk, { out: nc, keep: pid });
  // the faces of every row that can show (each list's top + a margin for hidden profiles), in one go
  const champ = champRec && champRec.pub && champRec.pub.week === weekBack(wk) && !nc.has(champRec.pid) ? champRec : null;
  const final = champ ? finalOf(champ.pub.week, now, { rec: champ, nc }).catch(e => { console.warn('final race', e && e.message); return null; }) : null;   // (beside the rest; if it fails the tab still answers, without it)
  const cands = new Set([pid, ...(champ ? [champ.pid] : [])]);
  for (const rows of Object.values(lists)) for (const r of rows.slice(0, RACE_SHOW + MARGIN)) cands.add(r.k);
  const faces = await publicFaces([...cands]);
  const hidden = new Set([...cands].filter(k => !faces[k] && k !== pid));
  const pub = {};
  const idOf = k => { const f = faces[k]; if (!f) return null; pub[f.id] = { id: f.id, n: f.n, a: f.a, c: f.c, r: f.r, l: f.l, cd: f.cd, es: f.es, tb: f.tb, g: f.g, ...(f.cw ? { cw: f.cw } : {}) }; return f.id; };
  // (THE RACE's points · a daily's average + its days, from w20261130 · the week's best before)
  const num = r => (r.t != null ? { t: r.t } : r.v != null ? { v: Math.round(r.v * 100) / 100, dn: r.n, ...(r.of ? { of: r.of } : {}) } : { s: r.s, ...(r.e ? { e: r.e } : {}) });   // (`of`: THE PAIR's days to be ranked — weekly.js#weekRule)
  const face = r => { const id = idOf(r.k); return { ...(id ? { id } : {}), ...(r.rank != null ? { rank: r.rank } : {}), ...num(r), ...(r.k === pid ? { me: 1 } : {}), ...(friendsOf.has(r.k) && r.k !== pid ? { f: 1 } : {}) }; };
  // (a hidden profile — the boards' opt-out — takes no place: THE BOARD's own rule; the viewer's own row always stays)
  const cut = rows0 => {
    const rows = reRank(rows0.filter(r => !hidden.has(r.k))), T = topAndMe(rows, pid), mine = rows.find(r => r.k === pid);
    return { n: rows.length, rows: T.rows.map(face), ...(T.me ? { me: face(T.me) } : {}), ...(mine ? { mine: { ...(mine.rank != null ? { rank: mine.rank } : {}), ...num(mine) } } : {}) };
  };
  const out = { day: streakDay(now), week: wk, ends: weekEndsAt(now), champ: null, race: cut(lists.race), games: {} };
  for (const g of games) out.games[g] = cut(lists[g]);
  if (champ && faces[champ.pid]) out.champ = { ...faces[champ.pid], id: champ.pub.id, week: champ.pub.week, pts: champ.pub.pts, ...(champ.pid === pid ? { me: 1 } : {}), ...(friendsOf.has(champ.pid) && champ.pid !== pid ? { f: 1 } : {}) };
  const F = await final;
  if (out.champ && F && F.rows.length > 1) Object.assign(out.champ, { fin: 1 }, F.by != null ? { by: F.by } : {});
  // YOUR TABLE's week: you + your friends (the same ≤ 12 `today` reads), ranked among themselves
  const table = new Set([pid, ...tablePids(pfr || {}, pid, null, now)]);
  const mineOnly = node2 => Object.fromEntries(Object.entries(node2 || {}).filter(([k]) => table.has(k)));
  const row = r => ({ k: r.k, ...(r.rank != null ? { rank: r.rank } : {}), ...num(r), ...(r.k === pid ? { me: 1 } : {}) });
  out.friends = { race: raceRows(mineOnly(node.r)).map(row), games: Object.fromEntries(games.map(g => [g, dailyRows(g, mineOnly((node.b || {})[g]), wk).map(row)])) };
  out.faces = pub;
  return out;
}

// ---------------------------------------------------------------- THE POINTS BREAKDOWN (THE PLAYERS' PASS, Dec 15 — docs/progression.md)
/** a RACE row's board id → its pid: this week's race only (week/{wk}/r — the copy THE RACE lists), kept ~15 s an instance like the week's node (a
 *  warm `week` call's node is used as it is) — the id map built once per read, never a per-tap scan; a miss reads the race again ONCE (a player
 *  who just joined it). THE FRESH-EYES REVIEW #3: only the rows a phone can be SHOWN — THE RACE's top RACE_SHOW + the hidden-profile margin
 *  (DON'T COUNT out first) — never anyone deeper in the race (their days are nobody's to read). You + your friends come by their own routes. */
let ids = null;   // { wk, at, r, map: Map(bid → pid) }
export function forgetRaceIds() { ids = null; }
async function raceNode(wk, now, fresh = false) {
  if (!fresh && ids && ids.wk === wk && now - ids.at >= 0 && now - ids.at < CACHE_MS) return ids;
  const r = !fresh && kept && kept.wk === wk && now - kept.at >= 0 && now - kept.at < CACHE_MS ? kept.node.r : await val(`week/${wk}/r`);
  ids = { wk, at: now, r: r || {}, map: new Map(Object.keys(r || {}).filter(isPid).map(k => [boardId(k), k])) };
  return ids;
}
async function raceShown(bid, wk, now, nc) {
  let R = await raceNode(wk, now);
  if (!R.map.has(bid)) R = await raceNode(wk, now, true);
  const pid = R.map.get(bid);
  if (!pid) return null;
  return raceRows(R.r, { out: nc }).slice(0, RACE_SHOW + MARGIN).some(x => x.k === pid) ? pid : null;
}
/**
 * THE POINTS BREAKDOWN — ONE player's week of THE RACE, by daily and by day (js/core/week-points.js#pointsOf — the same stats + the same rule THE
 * RACE is written from): `target` = { id } (a RACE row's board id — a STRANGER only this way, and only one on this week's race with a public face,
 * never a DON'T COUNT account) · { pid } (YOUR TABLE's rows: one of YOUR friends — pfr/{you}/f — or you) · {} (you).
 * READS: that player's own nodes only — pstats/{pid}/dp (ONE snapshot: the kept days + the two weeks) + their copy's total (week/{wk}/r/{pid}/t) —
 * never week/{wk} whole (the id map: the race's rows, cached as above). THE COPY HEALS: the stats are the truth; when THE RACE's copy holds a LOWER total (a copy
 * write lost after a finish) it is written again from them — what a finish sent again does (weekly.js#weekPaths) — so the row and the sheet agree.
 * → { week, day, face | null, me?, games: [{ id, p | null }], days: [{ d, t, c }], drop: { n, t }, total, sum?, other? } — NEVER a pid
 */
export async function pointsView({ pid, target = {}, now = Date.now(), games = [], live = null }) {
  const wk = weekKey(now);
  const [pfr, nc] = await Promise.all([target.pid && target.pid !== pid ? val(`pfr/${pid}/f`) : null, noCountSet(now)]);
  let who = null;
  if (target.id != null) {
    const bid = String(target.id);
    who = bid === boardId(pid) ? pid : /^[0-9a-f]{16}$/.test(bid) ? await raceShown(bid, wk, now, nc) : null;
  } else if (target.pid != null) who = String(target.pid) === pid ? pid : isPid(String(target.pid)) && pfr && pfr[String(target.pid)] ? String(target.pid) : null;
  else who = pid;
  if (!who) throw new ApiError(404, 'not_found', 'That player isn’t in this week’s race.');
  // (THE FRESH-EYES REVIEW #1: the stats as ONE snapshot — the kept days + the week read together, never a day newer than its week)
  const [dp0, copyT, faces] = await Promise.all([val(`pstats/${who}/dp`), val(`week/${wk}/r/${who}/t`), publicFaces([who])]);
  const face = faces[who] || null;
  // (a stranger with no public face — the boards' opt-out, the admin's hide — is never on THE RACE: never here either)
  if (who !== pid && target.id != null && !face) throw new ApiError(404, 'not_found', 'That player isn’t in this week’s race.');
  const W = dp0 && dp0.w && dp0.w[wk], dp = { d: (dp0 && dp0.d) || {}, w: W ? { [wk]: W } : {} };
  const b = pointsOf(dp, wk, { games, live });   // (THE RESCORE: + `live` — each day's own list → the OUT OF from RESCORE_WEEK on + every day's breakdown)
  // (only a copy BEHIND the stats: a week's RACE total never goes down, so a copy AHEAD means this read met a finish mid-way — never written back over)
  // (…and the copy read once more right before the write: a finish that landed meanwhile wrote its own, newer copy — never written over)
  if (b.total > (Number(copyT) || 0) && b.total > (Number(await val(`week/${wk}/r/${who}/t`).catch(() => Infinity)) || 0)) { await ref('/').update(weekPaths(who, dp, wk)).then(forgetWeek).catch(e => console.warn('race copy heal', e && e.message)); }
  const pubFace = face ? { id: face.id, n: face.n, a: face.a, c: face.c, r: face.r, l: face.l, cd: face.cd, es: face.es, tb: face.tb, g: face.g, ...(face.cw ? { cw: face.cw } : {}) } : null;
  return { week: wk, day: streakDay(now), face: pubFace, ...(who === pid ? { me: 1 } : {}), ...b };
}

/** THE RACE on THE BOARD (THE XP SCREEN + THE RACE, Dec 1 — the owner: THE BOARD's first tab): the PUBLIC slice of weekView — the REIGNING
 *  CHAMPION + THE RACE's top 10, public faces only (a board id, the username, the slim card's ids; never a pid), for /board (no sign-in) —
 *  GET /api/board?race=1, cached like a board. The app's sheet asks weekView itself (signed in: YOUR row under the 10). No new scan: the
 *  week's one node + the champion record, as weekView reads them. */
export async function raceView({ now = Date.now() } = {}) {
  const wk = weekKey(now);
  const [node, champRec, nc] = await Promise.all([weekNode(wk, now), val('progress/champion'), noCountSet(now)]);
  const rows0 = raceRows(node.r, { out: nc });
  const champ = champRec && champRec.pub && champRec.pub.week === weekBack(wk) && !nc.has(champRec.pid) ? champRec : null;
  const cands = new Set([...(champ ? [champ.pid] : [])]);
  for (const r of rows0.slice(0, RACE_SHOW + MARGIN)) cands.add(r.k);
  const faces = await publicFaces([...cands]);
  const pubFace = f => ({ id: f.id, n: f.n, a: f.a, c: f.c, r: f.r, l: f.l, cd: f.cd, es: f.es, tb: f.tb, g: f.g, ...(f.cw ? { cw: f.cw } : {}) });
  const rows = reRank(rows0.filter(r => faces[r.k])).slice(0, RACE_SHOW);
  const out = { day: streakDay(now), week: wk, ends: weekEndsAt(now), champ: null, race: { n: rows.length, rows: rows.map(r => ({ ...pubFace(faces[r.k]), rank: r.rank, t: r.t })) }, pub: true };
  if (champ && faces[champ.pid]) out.champ = { ...pubFace(faces[champ.pid]), id: champ.pub.id, week: champ.pub.week, pts: champ.pub.pts };
  return out;
}
