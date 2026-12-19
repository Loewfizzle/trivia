// GET /api/admin?live=1 — CONN (Oct 28): CITY 2.0's EVERYONE preview (city2/live) for ANY visitor, no sign-in, edge-cached 15 s
//                         (`s-maxage`): { live: {…} | null, at } — the title polls it instead of holding a database socket
//                         (harbor/remote.js; on an existing function: Vercel Hobby caps how many there are)
// POST /api/admin { action, … } — moderation, for the profile ids in the ADMIN_PIDS environment variable only.
// Every change is written to audit/{push} with who did it. Actions:
//   whoami                         → { pid, admin }   (anyone: the /admin page shows your id so you can add it)
//   search { q }                   → { players: [...] }  by name prefix, "Name#1234", or a profile id
//   player { pid }                 → { profile, priv, stats, boards: [{ b, all, week }] }
//   removeRecord { pid, b, p? }    → removes a record (p: 'all' | 'week' | both) from the board and the player's bests
//   resetBoard { pid, b }          → resets the player's counter (career) or best (record) behind one board
//   rename { pid, name }           → renames (no daily limit; the tag rule still applies)
//   hide { pid, on }               → hides the player from (or returns them to) every global board
//   audit { limit? }               → { log: [...] } newest first
//   swSig                          → SIDEWAYS FIX A: THE SCRIPT'S SIGNATURE log (api/_lib/swsig.js — read-only, no audit line): { sig: { rows, week } }
//   swRuns · swRun { pid, key }    → SIDEWAYS v12: KEEP CRASHED RUNS (api/_lib/swrun.js — read-only, no audit line): { runs: { rows, keep } } · { run }
//   stats { fresh? }               → STATS (js/core/insights.js#summarize): live rooms, games, players, busiest times
//   errors                         → { errors: [...] } errors from players' phones (api/log.js), newest first
//   clearErrors { sig? | sigs? }   → removes one error (sig), a GROUP (sigs — THE SPEED PASS: /admin's grouped logs) or all of them
//   reports                        → { reports: [...] } 9e: SEND REPORT / hang-watch snapshots from phones (api/log.js), newest first
//   clearReports { id? | ids? }    → removes one report (id), a group (ids) or all of them
//   seenLogs { sigs?, ids? }       → THE SPEED PASS — MARK SEEN: errlog/{sig}/seen = its count now, phonelog/{id}/seen = true (audited) →
//                                    { errors, reports } — /admin's headers count what came in since ("ERRORS 214 · 3 new")
//   flags                          → { flags: [...] } BNAME: THE BOARD's REPORT button (api/board.js#flagRow), newest first, with the
//                                    player's real name + their house nickname (the admin can open the player + HIDE them)
//   clearFlag { id? }              → dismisses one board report (the row's board id) or all of them
//   cityLive { state, mins?, delay? } → CITY 2.0's PREVIEW PANEL, EVERYONE ON CITY 2: writes city2/live (every phone on ?city=2 plays
//                                    it from startAt until `until`; js/core/harbor-remote.js validates the state; C2: `delay` 0–10 s
//                                    pushes startAt — every phone counts down + starts on the same beat) → { live }
//   cityClear                      → removes city2/live (back to the real city) → { live: null }
//   labMarks / labMark { id, mark: 'approve'|'fix'|'cut'|null, note? } → THE CARD LAB (THE VAULT 1A): the owner's marks per collectible
//                                    (vault/lab, audited); GET /api/admin?lab=export → the marks for the next pass + the site (no names)
//   tableCheck { b }               → THE FRIENDS FIX — WHY ISN'T A FRIEND ON MY TABLE: one row per friend (public name + board id, never a pid): on
//                                    it, or the exact reason (api/_lib/friends.js#tableCheck; read-only)
//   testPlayers { since?, also? }  → LOBBY FIXES — REMOVE TEST PLAYERS (api/_lib/testplayers.js): the profiles made since `since` (+ `also`:
//                                    "Name#1234") → { players, since, next }
//   removeTestPlayers { pids, confirm } → the dry run (confirm false) or the removal (confirm true, audited): { remove, counter, done }
//   progressReset { confirm?, typed? } · progressBackups · progressRestore { stamp, confirm?, typed? } → THE SPEED PASS add-on — THE PROGRESS
//                                    RESET (api/_lib/reset.js): the preview (a dry run), then a backup + FOUNDING MEMBER first + the reset
//                                    (typed RESET); the backups; a restore (typed RESTORE) — every one audited
//   giftList · giftGive { card, tag } → SHELL 2.0 B2 — THE GIFT TOOL (api/_lib/gifts.js): the giftable 1-of-1 cards + who has each; GIVE a
//                                    card to a player's name tag — server-granted (OFFERED, never equipped), a reveal waiting; ONE PROFILE EVER
//                                    (gifts/{card}), the owner's own card never giftable; audited
//   giftEquipFor { card } · giftShowAgain { card } → THE TRIM + GIFT PASS (Dec 16): THE OWNER's OVERRIDE — the given card worn for that player
//                                    ONCE (their own EQUIP IT's write) · a seen gift's reveal queued again; both audited; the list carries each
//                                    gift's STATE (WAITING · SEEN · WORN · KEPT · WORN NOW) + the player's MEMBER Nº
//   radio…                         → CITY CONTROLS A — THE RADIO (api/_lib/radio.js): radioState · radioFire · radioStop · radioClearAll ·
//                                    radioBoard · radioBoardEdit · radioBoardCancel · radioDial · radioRooms · radioWho · radioHello —
//                                    each checks the caller's ROLE (the owner = ADMIN_PIDS, THE CREW = radio/crew/{pid}) per action
//   dailyState · dailySwitch { on } · dailyFresh { confirm, typed } → DM1 — THE GO-LIVE SWITCH (api/_lib/dailies.js): the dailies' state; the
//                                    owner's switch (progress/dailies — OFF until THE SWITCH-OVER, audited); FRESH = wipe every stored daily day
//                                    (dly/ — the test runs, the pairs, the boards) + THE FROZEN SCHEDULE (dsched/) so the first live day builds them
//                                    anew — refused while the switch is ON, typed FRESH (docs/progression.md "THE SWITCH-OVER")
//   dailySchedule { game, cancel? } → THE DROP B — THE SCHEDULED GO-LIVE: GO LIVE AT THE NEXT 4 AM (progress/dlive/{game}.from = the next
//                                    streak day — it opens by itself at that 4 am turn) / CANCEL before then; owner only, audited
//   dailyStats                     → DFIX3 — THE DAILIES' STATS (admin only, cheap reads — never a scan of the profiles): per live daily STARTED +
//                                    FINISHED today and the last 7 days (dly/{game}/{day}/s + /r keys), + TODAY'S PLAYERS: everyone with a start today
//                                    (newest first, ≤ 50 of n) — name#tag, level, each daily's score / PLAYING / —, COUNTS or NEW TODAY (the gate),
//                                    the admin's friend relation (the page's ADD FRIEND = the ordinary friend request). Nothing leaves the admin.
//   dailyRecount { cursor?, sum? } → DAILY RUNS COUNT ON THE BOARDS (Dec 7) — THE RECOUNT: one chunk (api/_lib/daily-recount.js) →
//                                    { done, cursor, sum, lines } — the page calls again with the cursor until done; owner only, every chunk audited
//   dailyReseed { confirm?, force? } → DM2 ADD-ON — THE RESEED, SERVER-SIDE (the owner's rule: no service-account key on his PC): the same
//                                    reseedDailies() as scripts/dailies-reseed.mjs (now the emulators' + tests' only) — no confirm = the DRY RUN
//                                    (the plan, nothing written); confirm: true = a new daily secret from the NEXT 4 am (today + the past + every
//                                    result untouched; a second run says "already reseeded"); audited (dailyReseed). Owner only (the admin gate)
import { QUIET_KINDS } from '../js/core/quiet-kinds.js';
import { sheetShape } from '../js/core/stats-shape.js';   // (THE TWO GIFTS PASS: the stored STATS copy's empty lists put back)
import { cleanHoldem } from '../js/core/harbor-holdem.js';
import { cleanJaywalk, cleanDropMode } from '../js/core/harbor-trivision.js';
import { founderState } from './_lib/founder.js';
import { dayKey as weekDayKey } from '../js/core/week.js';
import { knob as schedKnob } from '../js/core/harbor-schedule.js';
/** CITY FIXES + HOLD'EM: the switch as /admin shows it (the timetable's default when never set) */
const holdemPublic = v => { const D = schedKnob('billboard.holdem'), c = cleanHoldem(v && v.holdem); return c ? { on: c.on, bar: c.bar, since: c.since || D.since, set: true } : { on: D.on !== false, bar: D.bar || 'soon', since: D.since, set: false }; };
/** THE TRI-VISION: JAYWALK's switch as /admin shows it (the timetable's default when never set: ON, COMING SOON, no open day) */
const jaywalkPublic = v => { const D = schedKnob('billboard.jaywalk'), c = cleanJaywalk(v && v.jaywalk); return c ? { on: c.on, bar: c.bar, open: c.open, since: c.since || D.since, set: true } : { on: D.on !== false, bar: 'soon', open: D.open || null, since: D.since, set: false }; };
import { displayOf } from './_lib/catalog.js';   // (THE VAULT 1B: the server-only catalog registered before anything grants)
import { dailiesState, setDailiesSwitch, forgetPicks, openDailies, scheduleDaily, goLive } from './_lib/dailies.js';
import { countsOn } from './daily.js';
import { relOf as friendRel } from '../js/core/friends.js';
import { dailyRow } from '../js/core/daily.js';
import { forgetPwDays, reseedSchedule } from './_lib/pw.js';
import { reseedDailies } from './_lib/daily-secret.js';
import { DAILIES } from '../js/config.js';
import { forgetBoards } from './_lib/cc-board.js';
import { route, send, readBody, requireUser, clientIp, canonicalGet, ApiError } from './_lib/http.js';
import { callBudget } from './_lib/budget.js';
import { ref, val, adminPids } from './_lib/fb.js';
import { pidOf, publicProfile, rename, privateInfo, isPid, encodeKey } from './_lib/profiles.js';
import { syncBoards, clearEntry, boardPaths, rankOf, publicName, clearBoardCache } from './_lib/lb.js';
import { seenGroupsNow } from './_lib/seen.js';
import { SEEN_DAYS } from './_lib/seen-pure.js';
import { boardDef, fromSort } from '../js/core/boards.js';
import { nameKey } from '../js/core/names.js';
import { houseNick, isBoardId } from '../js/core/nicknames.js';
import { weekKey } from '../js/core/week.js';
import { summarize, liveRooms } from '../js/core/insights.js';
import { activity, gameOrder } from './_lib/activity.js';
import { cleanRemote, isEmpty, toParams, describe, cleanDelay, DEFAULT_MINS, MAX_MINS } from '../js/core/harbor-remote.js';
import { streakDay, dayNum, dayOf } from '../js/core/streak.js';
import { dailyOf as dailyOfCart } from '../js/core/daily.js';
import { radioAction, radioPublic, clipOf } from './_lib/radio.js';
import { labMarks, labMark, labExport, LAB_CACHE, LAB_TEXT, LAB_CHANGES } from './_lib/lab.js';
import { liveRoomsRead } from './_lib/rooms-live.js';
import { listTestPlayers, removeTestPlayers } from './_lib/testplayers.js';
import { progressReset, progressBackups, progressRestore } from './_lib/reset.js';
import { boardsBackfill } from './_lib/board-fill.js';
import { weekBackfill } from './_lib/week-fill.js';   // (THIS WEEK — THE BACKFILL)
import { recrownFor } from './_lib/week.js';
import { bestBackfill } from './_lib/daily-best-fill.js';   // (DAILY A — THE DAILY BEST BACKFILL)
import { giftList, giftGive, giftEquipFor, giftShowAgain } from './_lib/gifts.js';

async function audit(by, act, pid, detail = {}) {
  await ref('audit').push({ at: Date.now(), by, act, pid: pid || null, ...detail });
}

async function search(q) {
  q = String(q || '').trim();
  if (!q) return [];
  if (isPid(q)) { const p = await publicProfile(q); return p ? [p] : []; }
  const tagged = /^(.*)#(\d{4})$/.exec(q);
  if (tagged) {
    const pid = await val(`tags/${encodeKey(nameKey(tagged[1]))}/${tagged[2]}`);
    const p = pid && await publicProfile(pid);
    return p ? [p] : [];
  }
  const nk = nameKey(q);
  const snap = await ref('profiles').orderByChild('nk').startAt(nk).endAt(`${nk}`).limitToFirst(30).once('value');
  const out = [];
  snap.forEach(c => { const p = c.val(); out.push({ pid: c.key, n: p.n, t: p.t, a: p.a, c: p.c, x: p.x || 0, r: p.r || 0, h: !!p.h }); });
  return out;
}

async function playerView(pid, now) {
  const [profile, priv, stats] = await Promise.all([publicProfile(pid), privateInfo(pid), val(`pstats/${pid}`)]);
  if (!profile) throw new ApiError(404, 'no_profile');
  const s = stats || {};
  const paths = boardPaths(pid, s, { now });
  const wk = weekKey(now);
  const boards = {};
  for (const [path, v] of Object.entries(paths)) {
    if (v == null) continue;
    const [, b, period] = path.split('/');
    const def = boardDef(b);
    (boards[b] ||= { b, label: def.label, game: def.game })[period === 'all' ? 'all' : 'week'] = { v: fromSort(def, v), rank: await rankOf(b, period, v, now) };
  }
  // records the player holds but which aren't on the boards (hidden) still show here
  for (const b of Object.keys(s.b || {})) if (!boards[b] && boardDef(b)) boards[b] = { b, label: boardDef(b).label, game: boardDef(b).game, all: { v: s.b[b].a, rank: null }, week: s.b[b].wk === wk ? { v: s.b[b].w, rank: null } : null };
  // (THE SERVER-REVIEW PASS — D5 b: the link-card block's state — one small read; the cards themselves are found only by the block's own tap
  //  (cardsOf reads the whole card index — never on every player open: THE FRESH-EYES REVIEW #3))
  const { blockedOf } = await import('./_lib/share-card.js');
  return { profile, priv: { ...priv, shareBlocked: !!(await blockedOf(pid)) }, stats: { xp: s.xp || 0, g: s.g || {}, gw: s.wk === wk ? s.gw || {} : {} }, boards: Object.values(boards) };
}

async function removeRecord(pid, b, p, now) {
  const def = boardDef(b);
  if (!def) throw new ApiError(400, 'bad_board');
  const wk = weekKey(now);
  if (def.kind === 'record') {
    await ref(`pstats/${pid}/b/${b}`).transaction(cur => {
      if (!cur) return cur;
      const x = { ...cur };
      if (!p || p === 'all') delete x.a;
      if (!p || p === 'week') { delete x.w; delete x.wk; }
      return x.a == null && x.w == null ? null : x;
    });
  }
  await clearEntry(pid, b, p === 'all' ? 'all' : p === 'week' ? wk : null, now);
}

async function resetBoard(pid, b, now) {
  const def = boardDef(b);
  if (!def) throw new ApiError(400, 'bad_board');
  if (def.kind === 'record') return removeRecord(pid, b, null, now);
  // (BOARD 2.0 A: an OVERALL board — XP, the daily points — is the player's whole earning, never a counter to zero: hide the player instead)
  if (def.kind === 'overall') throw new ApiError(400, 'overall_board', 'An overall board can’t be reset — hide the player instead.');
  const stats =['wins', 'wr'].includes(b.split('-').slice(1).join('-')) ? ['p', 'w'] : [def.stat];
  await ref(`pstats/${pid}`).transaction(cur => {
    if (!cur) return cur;
    const x = JSON.parse(JSON.stringify(cur));
    for (const scope of ['g', 'gw']) {
      const g = x[scope] && x[scope][def.game];
      if (!g) continue;
      for (const k of stats) delete g[k];
      // the per-mode win counters (GRIDLOCK) go with WINS
      if (stats.includes('w')) for (const k of Object.keys(g)) if (k.startsWith('w_')) delete g[k];
    }
    return x;
  });
  await clearEntry(pid, b, null, now);
  await syncBoards(pid, { now, only: def.game });
}

// STATS (js/core/insights.js): live rooms, matches per game, the most active players, busiest times. Reads open rooms,
// counted matches and profiles once per 30 s at most (the page refreshes "live now" while it's open).
let statsCache = null;
async function stats(now, fresh = false) {
  if (!fresh && statsCache && Math.abs(now - statsCache.at) < 30_000) return statsCache.data;
  const [results, profiles, rooms, gplay, fin, nc] = await Promise.all([val('results'), val('profiles'), liveRoomsRead(now), activity(now), dailyFinishers(now).catch(() => ({})), val('nocount').catch(() => null)]);   // (FR7 FIXES B — C5: the live rooms by the index, never the whole tree)
  const data = summarize({ results: results || {}, profiles: profiles || {}, rooms: rooms || {}, gplay, now, dailyFin: fin, skip: nc || {} });   // (CITY PART 2: + the players line — the daily finishers + DON'T COUNT)
  // (FR7 FIXES C2 — THE SUPPORTED FLOOR: browsers below it, counted by api/log.js — never a BOOT HANG)
  try { const o = await val('logstats/old'); data.oldBrowsers = { n: (o && o.n) || 0, last: (o && o.last) || null }; } catch { data.oldBrowsers = { n: 0, last: null }; }
  statsCache = { at: now, data };
  return data;
}

// CITY PART 2 — STATS → MATCHES PER DAY's PLAYERS LINE: who FINISHED a daily on each of the last 30 streak days (dly/{g}/{day}/r — the open
// dailies; a day the server no longer keeps simply adds nothing) — its OWN 5-min cache (the /admin page asks stats() every 30 s)
let finCache = null;
async function dailyFinishers(now) {
  if (finCache && Math.abs(now - finCache.at) < 5 * 60e3) return finCache.data;
  const games = await openDailies(now).catch(() => []), today = streakDay(now), days = Array.from({ length: 30 }, (_, i) => dayOf(dayNum(today) - i));
  const out = {};
  await Promise.all((games || []).map(g => Promise.all(days.map(async d => { const r = await val(`dly/${g}/${d}/r`).catch(() => null); if (r && typeof r === 'object') (out[d] ||= []).push(...Object.keys(r).filter(isPid)); }))));
  finCache = { at: now, data: out };
  return out;
}

// CITY C — STATS (the ☰ sheet — js/admin/stats-view.js#openStatsSheet): the HISTORY in ONE snapshot (progress/statsSnap — every phone, every
// warm function hands out the same copy), rebuilt at most every 5 min (a REFRESH tap: once it is over a minute old) — the stats (core/insights.js
// #summarize, the same builder as /admin), the dailies (plays a day + finish rates — dailyStats, its players' list left out), the legendaries
// spotted a day (radio/spotted), the founders, the week (visits + games — THE LEDGER's old THIS WEEK block)
const STATS_SHEET_MS = 5 * 60e3, STATS_SHEET_FRESH_MS = 60e3;
async function statsSheet(me, now, fresh = false) {
  const cur = await val('progress/statsSnap').catch(() => null);
  // (THE TWO GIFTS PASS — the STORED copy loses its empty lists (a daily nobody played today came back { n: 0 }, no rows — the owner's dead ☰ STATS):
  //  every list put back before it leaves — core/stats-shape.js, the phone reads through it too)
  if (cur && cur.v === 3 && cur.data && now - cur.at < (fresh ? STATS_SHEET_FRESH_MS : STATS_SHEET_MS) && now >= cur.at) return { ...sheetShape(cur.data), at: cur.at, cached: true };
  const [S, D, F, visits, spotted, who] = await Promise.all([stats(now, true), dailyStats(me, now).catch(() => null), founderState().catch(() => null), val('radio/visits'), val('radio/spotted'), dailyWho(now).catch(() => null)]);
  const days = []; for (let k = 6; k >= 0; k--) days.push(weekDayKey(now - k * 864e5));
  const daily = Object.fromEntries(((S.games && S.games.daily) || []).map(x => [x.k, x.n]));
  const V = visits || {}, SP = spotted || {};
  const data = {
    S: { games: S.games, players: S.players, totals: S.totals, times: S.times, today: S.today },
    daily: D ? { dailies: (D.dailies || []).map(g => ({ id: g.id, name: g.name, days: g.days })) } : null,
    who,   // (CITY D — the add-on: WHO played each daily, today + this week — dailyWho)
    founders: (F && F.holders) || 0, founder: F ? { open: F.open, at: F.at } : null,
    week: days.map(d => ({ d, visits: Object.keys(V[d] || {}).length, games: daily[`d${d.replace(/-/g, '')}`] || daily[d] || 0 })),
    spotted: days.map(d => ({ d, n: Number(SP[d]) || 0 })),
  };
  const clean = JSON.parse(JSON.stringify(data));   // (no undefined into the database)
  await ref('progress/statsSnap').set({ v: 3, at: now, data: clean })   /* (CITY D: v 2 — + who; CITY PART 2: v 3 — + the players line) */.catch(() => {});
  return { ...clean, at: now, cached: false };
}

// CITY D — the add-on (Nov 15 10:47 am — STATS → THE DAILIES: WHO is playing, not only the counts): per open daily, TODAY + THIS WEEK (the last
// 7 streak days) — every player who STARTED it, newest first, with their result (the day's score — or none: didn't finish) and a NOT COUNTED
// mark (THE THROWAWAY GATE — dly/{g}/{day}/x). From the nodes the server keeps (dly/{g}/{day}/s · r · x — 3 reads a day a daily, inside the
// 5-min snapshot; never a scan of every profile); the faces once per player (publicProfile — what a slim card wears). Rows point at a face by
// index (no pid in the sheet's copy); WHO_KEEP rows a list, the count beside it (the sheet folds past ~10).
const WHO_KEEP = 30, WHO_FACES = 80;
async function dailyWho(now) {
  const games = await openDailies(now);
  const today = streakDay(now), days = Array.from({ length: STATS_DAYS }, (_, i) => dayOf(dayNum(today) - i));   // (newest first)
  const per = await Promise.all(games.map(async g => ({ g, byDay: await Promise.all(days.map(async d => {
    const [s, r, x] = await Promise.all([val(`dly/${g}/${d}/s`), val(`dly/${g}/${d}/r`), val(`dly/${g}/${d}/x`)]);
    return { d, s: s || {}, r: r || {}, x: x || {} };
  })) })));
  const faceAt = new Map(), faces = [];
  const idx = pid => { if (!faceAt.has(pid)) { faceAt.set(pid, faces.length); faces.push(pid); } return faceAt.get(pid); };
  const rowOf = (pid, day) => ({ i: idx(pid), at: Number(day.s[pid]) || 0, d: day.d, ...(day.r[pid] != null ? { s: day.r[pid] } : {}), ...(day.x[pid] ? { x: 1 } : {}) });
  const dailies = per.map(({ g, byDay }) => {
    const t = byDay[0], todayRows = Object.keys(t.s).filter(isPid).map(p => rowOf(p, t)).sort((a, b) => b.at - a.at);
    const seen = new Set(), weekRows = [];
    for (const day of byDay) for (const p of Object.keys(day.s).filter(isPid).sort((a, b) => (Number(day.s[b]) || 0) - (Number(day.s[a]) || 0))) if (!seen.has(p)) { seen.add(p); weekRows.push(rowOf(p, day)); }
    weekRows.sort((a, b) => b.at - a.at);
    const row = dailyRow(g) || {};
    return { id: g, name: row.name || g.toUpperCase(), today: { n: todayRows.length, rows: todayRows.slice(0, WHO_KEEP) }, week: { n: weekRows.length, rows: weekRows.slice(0, WHO_KEEP) } };
  });
  // (the faces a kept row points at — every other index dropped; WHO_FACES at most)
  const used = new Set(dailies.flatMap(x => [...x.today.rows, ...x.week.rows].map(r => r.i)));
  const keepPids = faces.filter((_, i) => used.has(i)).slice(0, WHO_FACES), map = new Map(keepPids.map((p, j) => [faces.indexOf(p), j]));
  const pubs = await Promise.all(keepPids.map(p => publicProfile(p).catch(() => null)));
  const face = p => (p ? { ...(p.ch ? { ch: p.ch } : {}), ...(p.cw ? { cw: p.cw } : {}), n: p.n, x: p.x || 0, l: p.l, cd: p.cd || null, es: p.es || null, tb: p.tb || null, g: p.g || null, mn: p.mn || null, a: p.a, c: p.c, h: p.h ? 1 : 0 } : { n: 'GONE' });
  for (const x of dailies) for (const k of ['today', 'week']) x[k].rows = x[k].rows.filter(r => map.has(r.i)).map(r => ({ ...r, i: map.get(r.i) }));
  return { day: today, days: days.length, dailies, faces: pubs.map(face) };
}

// Errors from players' phones (api/log.js): newest first; entries quiet for 30 days are pruned on the way.
const ERR_KEEP_MS = 30 * 86_400_000;
// (THE SPEED PASS — the grouped logs' ids: a group is ≤ 200 entries, every id checked; a bad list is refused, never "all")
const SIG_RE = /^e[0-9a-f]{15}$/, REP_RE = /^[-_A-Za-z0-9]{10,40}$/;
function logIds(list, re) {
  if (list == null) return null;
  if (!Array.isArray(list) || !list.length || list.length > 200 || !list.every(x => typeof x === 'string' && re.test(x))) throw new ApiError(400, 'bad_ids');
  return [...new Set(list)];
}
// CITY A — THE QUIET COUNTS beside the errors (api/log.js#QUIET_KINDS): never a row each — one number + when it last happened
async function quietCounts() {
  const all = (await val('logstats').catch(() => null)) || {};
  // (Nov 30: the whole list — /admin's line also names dead … not-host + THE CHAMPION's reasons; this answered only five of them)
  return Object.fromEntries(QUIET_KINDS.filter(k => all[k] || !k.startsWith('champ-')).map(k => [k, { n: (all[k] && all[k].n) || 0, last: (all[k] && all[k].last) || null }]));
}
async function errorList(now) {
  const all = (await val('errlog')) || {};
  const stale = Object.keys(all).filter(k => !(all[k].last > now - ERR_KEEP_MS));
  if (stale.length) await ref('errlog').update(Object.fromEntries(stale.map(k => [k, null])));
  return Object.entries(all).filter(([k]) => !stale.includes(k))
    .map(([sig, e]) => ({ sig, ...e }))
    .sort((a, b) => b.last - a.last)
    .slice(0, 150);
}

// 9e — the phones' REPORTS (SEND REPORT + the hang watch, api/log.js#logReport): newest first, only the newest 40 kept
async function reportList() {
  const all = (await val('phonelog')) || {};
  const list = Object.entries(all).map(([id, r]) => ({ id, ...r })).sort((a, b) => b.at - a.at);
  // (CITY FIXES: the newest 40 PER KIND — THE TAP WATCH's LOST TAPS keep their own 40 beside the hangs + SEND REPORTs)
  const per = {}, keep = [], old = [];
  for (const r of list) ((per[r.kind || 'tap'] = (per[r.kind || 'tap'] || 0) + 1) > 40 ? old : keep).push(r);
  if (old.length) await ref('phonelog').update(Object.fromEntries(old.map(r => [r.id, null])));
  return keep;
}

// BNAME — THE BOARD's REPORTS (api/board.js#flagRow): newest first, joined with the real profile (only the admin sees it)
async function flagList() {
  const all = (await val('flags')) || {};
  const list = Object.entries(all).map(([id, f]) => ({ id, ...f })).sort((a, b) => (b.last || 0) - (a.last || 0)).slice(0, 100);
  await Promise.all(list.map(async f => {
    const p = f.pid && await publicProfile(f.pid);
    f.player = p ? { pid: p.pid, n: p.n, t: p.t, a: p.a, c: p.c, h: p.h, m: p.m } : null;
    f.nick = { n: publicName(f.id, p && p.n) };   // (LOBBY 2.0 A — the name the board shows: the username, or a rude one's house nickname)
  }));
  return list;
}

// DFIX3 — THE DAILIES' STATS for /admin: started / finished per daily per day from the day nodes' KEYS (s = the starts, r = the scores — a few
// small reads, never the profiles), TODAY'S PLAYERS from today's starts (≤ PLAYERS_MAX, newest first — their public profile + the gate + the admin's
// friend relation). Read-only: no audit line.
export const STATS_DAYS = 7, PLAYERS_MAX = 50;
async function dailyStats(me, now) {
  const games = await openDailies(now);
  const today = streakDay(now), days = Array.from({ length: STATS_DAYS }, (_, i) => dayOf(dayNum(today) - i)).reverse();
  const keys = o => Object.keys(o || {});
  const perGame = await Promise.all(games.map(async g => {
    const byDay = await Promise.all(days.map(async d => {
      const [s, r] = await Promise.all([val(`dly/${g}/${d}/s`), val(`dly/${g}/${d}/r`)]);
      return { day: d, started: keys(s).length, finished: keys(r).length, s: d === today ? s || {} : null, r: d === today ? r || {} : null };
    }));
    const t = byDay[byDay.length - 1];
    const x = (await val(`dly/${g}/${today}/x`)) || {};
    const row = dailyRow(g) || {};
    return { id: g, name: row.name || g.toUpperCase(), better: (dailyOfSafe(g) || {}).better || 'high', today: { started: t.started, finished: t.finished }, days: byDay.map(({ day, started, finished }) => ({ day, started, finished })), _s: t.s, _r: t.r, _x: x };
  }));
  // TODAY'S PLAYERS: every pid with a start today, newest start first
  const at = new Map();
  for (const g of perGame) for (const [pid, t] of Object.entries(g._s || {})) if (isPid(pid)) at.set(pid, Math.max(at.get(pid) || 0, Number(t) || 0));
  const pids = [...at.entries()].sort((a, b) => b[1] - a[1]).map(([p]) => p);
  const mine = (await val(`pfr/${me}`)) || {};
  const players = (await Promise.all(pids.slice(0, PLAYERS_MAX).map(async pid => {
    const [p, created] = await Promise.all([publicProfile(pid), val(`ppriv/${pid}/at`)]);
    if (!p) return null;
    const results = {};
    for (const g of perGame) {
      const r = g._r && g._r[pid];
      results[g.id] = r != null ? { score: r, gated: !!(g._x && g._x[pid]) } : g._s && g._s[pid] ? { playing: true } : null;
    }
    return { pid, n: p.n, t: p.t, a: p.a, c: p.c, l: p.l, h: p.h, at: at.get(pid), counts: countsOn(created, today), results, rel: friendRel(mine, me, pid, now) };
  }))).filter(Boolean);
  return { day: today, days, dailies: perGame.map(({ _s, _r, _x, ...g }) => g), players, n: pids.length, max: PLAYERS_MAX };
}
const dailyOfSafe = g => { try { return dailyOfCart(g); } catch { return null; } };

// CITY 2.0 — THE PREVIEW PANEL (docs/harbor.md): one public node, written here only (the rules: read by signed-in users, no
// client writes). Plain values only — the state is rebuilt from the registry's lists; anything it had to drop refuses the call.
async function cityLive(me, body, now) {
  const { state, bad } = cleanRemote(body.state);
  if (bad.length) throw new ApiError(400, 'bad_state', `Not allowed: ${bad.slice(0, 6).join(', ')}`);
  if (isEmpty(state)) throw new ApiError(400, 'empty_state', 'Nothing to send (use cityClear).');
  const m = body.mins == null ? DEFAULT_MINS : Number(body.mins);
  if (!Number.isInteger(m) || m < 1 || m > MAX_MINS) throw new ApiError(400, 'bad_mins');
  const d = cleanDelay(body.delay);
  if (d == null) throw new ApiError(400, 'bad_delay');
  const startAt = now + d * 1000;
  const live = { v: 1, kind: 'preview', state, params: toParams(state), label: describe(state), startAt, until: startAt + m * 60_000, by: me };
  await ref('city2/live').set(live);
  await audit(me, 'cityLive', null, { b: live.label.slice(0, 140), mins: m });
  return { live };
}

// CITY I — SECOND ACCOUNTS (owner-only): the groups of accounts that share a hashed address within SEEN_DAYS (api/_lib/seen.js) — each account's
// username, first seen, counted plays + its DON'T COUNT state; + every DON'T COUNT account (in a group or not) so UNDO is always one tap away.
// It only FLAGS: nothing happens until the owner taps DON'T COUNT (api/_lib/nocount.js — applied at read, undone at once).
async function secondAccounts(now) {
  const [groups, nc] = await Promise.all([seenGroupsNow(now), val('nocount')]);
  const flagged = nc || {};
  const pids = [...new Set([...groups.flatMap(g => g.pids), ...Object.keys(flagged)])];
  const info = Object.fromEntries(await Promise.all(pids.map(async p => {
    const [prof, cp] = await Promise.all([val(`profiles/${p}`), val(`pstats/${p}/cp`)]);
    return [p, { pid: p, n: prof ? prof.n : '?', t: prof ? prof.t : '', plays: Number(cp) || 0, nc: flagged[p] ? { at: flagged[p].at || 0 } : null }];
  })));
  return {
    days: SEEN_DAYS,
    groups: groups.map(g => ({ shared: g.shared, accounts: g.pids.map(p => ({ ...info[p], first: g.first[p], last: g.last[p] })) })),
    flagged: Object.keys(flagged).map(p => info[p]).sort((a, b) => (b.nc ? b.nc.at : 0) - (a.nc ? a.nc.at : 0)),
  };
}

export async function adminAction(uid, body, now = Date.now()) {
  const me = await pidOf(uid);
  const admin = !!me && adminPids().includes(me);
  if (body.action === 'whoami') return { pid: me, admin };
  // CITY CONTROLS A — THE RADIO (api/_lib/radio.js): its own ROLE check per action (the owner + THE CREW), before the admin-only gate
  if (typeof body.action === 'string' && body.action.startsWith('radio')) return radioAction(me, uid, body, now, { stats: t => stats(t), errors: t => errorList(t) });
  if (!admin) throw new ApiError(403, 'not_admin', 'This profile is not an admin.');
  const pid = body.pid ? String(body.pid) : null;
  if (pid && !isPid(pid)) throw new ApiError(400, 'bad_pid');
  switch (body.action) {
    case 'search': return { players: await search(body.q) };
    case 'secondAccounts': return secondAccounts(now);
    case 'noCount': {   // (CITY I — DON'T COUNT / UNDO: the owner's tap, never automatic; audited)
      if (!pid) throw new ApiError(400, 'bad_pid');
      const on = !!body.on;
      if (on && !(await val(`profiles/${pid}`))) throw new ApiError(404, 'no_profile');
      await ref(`nocount/${pid}`).set(on ? { at: now, by: me } : null);
      clearBoardCache();
      // (THE PLACE BONUS: the running week's settled days decided again — the places move up past a flagged account / back for an UNDO — BEFORE the
      //  champion is decided afresh from THE RACE's copy)
      await Promise.all([import('./_lib/daily-places.js'), openDailies(now).catch(() => [])]).then(([m, games]) => m.resettleWeek({ games, now })).catch(e => console.warn('place resettle', e && e.message));
      await recrownFor(pid, now).catch(e => console.warn('recrown', e && e.message));   // (THIS WEEK: THE CHAMPION is never a DON'T COUNT account — decided afresh, UNDO the same)
      await audit(me, on ? 'noCount' : 'countAgain', pid);
      return secondAccounts(now);
    }
    case 'player': return playerView(pid, now);
    case 'removeRecord': await removeRecord(pid, String(body.b), body.p || null, now); await audit(me, 'removeRecord', pid, { b: String(body.b), p: body.p || 'both' }); return playerView(pid, now);
    case 'resetBoard': await resetBoard(pid, String(body.b), now); await audit(me, 'resetBoard', pid, { b: String(body.b) }); return playerView(pid, now);
    case 'rename': {
      const before = await publicProfile(pid);
      const after = await rename(pid, body.name, { force: true, now });
      await audit(me, 'rename', pid, { from: before ? `${before.n}#${before.t}` : null, to: `${after.n}#${after.t}` });
      return playerView(pid, now);
    }
    case 'hide': {
      const on = !!body.on;
      const opt = !!(await val(`ppriv/${pid}/opt`));
      await ref('/').update({ [`ppriv/${pid}/ban`]: on ? true : null, [`profiles/${pid}/h`]: on || opt ? true : null });
      await syncBoards(pid, { now });
      await audit(me, on ? 'hide' : 'unhide', pid);
      return playerView(pid, now);
    }
    case 'shareBlock': {   // (THE SERVER-REVIEW PASS — D5 b, the owner Dec 15: ONE tap = every live card of theirs deleted + their uploads refused; again = unblocked; audited)
      if (!pid) throw new ApiError(400, 'bad_pid');
      const on = !!body.on;
      if (on && !(await val(`profiles/${pid}`))) throw new ApiError(404, 'no_profile');
      const { blockShares } = await import('./_lib/share-card.js');
      const r = await blockShares(pid, { on, now, by: me });
      await audit(me, on ? 'shareBlock' : 'shareUnblock', pid, on ? { b: `${r.removed} card${r.removed === 1 ? '' : 's'} removed` } : undefined);
      return { ...(await playerView(pid, now)), share: r };
    }
    case 'audit': {
      const snap = await ref('audit').orderByChild('at').limitToLast(Math.min(200, Number(body.limit) || 60)).once('value');
      const log = [];
      snap.forEach(c => { log.push({ id: c.key, ...c.val() }); });
      log.reverse();
      const names = {};
      await Promise.all([...new Set(log.flatMap(l => [l.by, l.pid]).filter(Boolean))].map(async p => { const x = await publicProfile(p); names[p] = x ? `${x.n}#${x.t}` : p; }));
      return { log, names };
    }
    case 'stats': return stats(now, !!body.fresh);
    // (THE FIX PASS — D1: /admin's 30 s poll asks for LIVE NOW only — the rooms by the index, never results/ + profiles/ again)
    case 'live': return { live: liveRooms(await liveRoomsRead(now), now), at: now };
    // CITY C — STATS in the ☰ menu (the owner only — this gate): ONE snapshot for everyone, built at most every STATS_SHEET_MS (REFRESH: a minute)
    case 'statsSheet': return statsSheet(me, now, !!body.fresh);
    case 'errors': return { errors: await errorList(now), quiet: await quietCounts() };
    case 'clearErrors': {
      const sig = body.sig ? String(body.sig) : null, sigs = logIds(body.sigs, SIG_RE);
      if (sig && !SIG_RE.test(sig)) throw new ApiError(400, 'bad_sig');
      if (sigs) await ref('errlog').update(Object.fromEntries(sigs.map(k => [k, null])));
      else await ref(sig ? `errlog/${sig}` : 'errlog').remove();
      await audit(me, sig || sigs ? 'clearError' : 'clearErrors', null, sig ? { b: sig } : sigs ? { b: `${sigs.length} in a group` } : {});
      return { errors: await errorList(now) };
    }
    case 'seenLogs': {
      const sigs = logIds(body.sigs, SIG_RE) || [], ids = logIds(body.ids, REP_RE) || [];
      if (!sigs.length && !ids.length) throw new ApiError(400, 'nothing', 'Nothing to mark.');
      const [el, pl] = await Promise.all([val('errlog'), val('phonelog')]), patch = {};
      for (const k of sigs) if (el && el[k]) patch[`errlog/${k}/seen`] = el[k].n || 1;
      for (const k of ids) if (pl && pl[k]) patch[`phonelog/${k}/seen`] = true;
      if (Object.keys(patch).length) await ref('/').update(patch);
      await audit(me, 'seenLogs', null, { b: `${sigs.length} error${sigs.length === 1 ? '' : 's'} · ${ids.length} report${ids.length === 1 ? '' : 's'}` });
      return { errors: await errorList(now), reports: await reportList() };
    }
    case 'reports': return { reports: await reportList() };
    case 'clearReports': {
      const id = body.id ? String(body.id) : null, ids = logIds(body.ids, REP_RE);
      if (id && !REP_RE.test(id)) throw new ApiError(400, 'bad_id');
      if (ids) await ref('phonelog').update(Object.fromEntries(ids.map(k => [k, null])));
      else await ref(id ? `phonelog/${id}` : 'phonelog').remove();
      await audit(me, id || ids ? 'clearReport' : 'clearReports', null, ids ? { b: `${ids.length} in a group` } : {});
      return { reports: await reportList() };
    }
    case 'flags': return { flags: await flagList() };
    case 'clearFlag': {
      const id = body.id ? String(body.id) : null;
      if (id && !isBoardId(id)) throw new ApiError(400, 'bad_id');
      await ref(id ? `flags/${id}` : 'flags').remove();
      await audit(me, id ? 'clearFlag' : 'clearFlags', null, id ? { b: id } : {});
      return { flags: await flagList() };
    }
    case 'cityLive': return cityLive(me, body, now);
    case 'cityClear': await ref('city2/live').remove(); await audit(me, 'cityClear', null); return { live: null };
    // THE OUTAGE (PROGRESSION A): a streak day the site was down → nobody's streak breaks over it (core/streak.js); audited
    case 'outage': {
      const day = String(body.day || '');
      if (!/^d\d{8}$/.test(day) || dayNum(day) > dayNum(streakDay(now)) || dayNum(streakDay(now)) - dayNum(day) > 14) throw new ApiError(400, 'bad_day');
      await ref(`streak/outage/${day}`).set(body.on === false ? null : { by: me, at: now });
      await audit(me, body.on === false ? 'outageOff' : 'outageOn', null, { b: day });
      return { outage: (await val('streak/outage')) || {} };
    }
    case 'outages': return { outage: (await val('streak/outage')) || {}, today: streakDay(now) };
    // DM1 — THE GO-LIVE SWITCH (owner only — the admin gate above): OFF until THE SWITCH-OVER; every flip audited
    // CITY FIXES + HOLD'EM — THE BILLBOARD: the roof board's BASE POSTER (HOLD'EM on / off, COMING SOON / NOW OPEN) → city2/billboard (every
    // phone through the cached GET ?live=1 → radioPublic.base); turning it ON starts it from TODAY (Eastern) — the billposter pastes it at ~5 pm
    // CITY C — THE FOUNDER WINDOW at the foot of /admin: its CURRENT state (OPEN / CLOSED + since when + the founders); the switch = radioFounder
    case 'founderState': return { founder: await founderState() };
    // CITY E — THE NIGHTLY BACKUP: the last pickup of each copy (GitHub · the PC) — progress/backup/{gh|pc} = { at, bytes, parts }
    case 'backupState': return { backup: (await val('progress/backup')) || {}, now };
    case 'billboardState': { const [v, live] = await Promise.all([val('city2/billboard'), goLive('drop', now)]); return { billboard: holdemPublic(v), jaywalk: jaywalkPublic(v), drop: { mode: cleanDropMode(v && v.drop && v.drop.mode), live, days: schedKnob('billboard.drop').days } }; }
    // CITY B — THE DROP's face (the roof board's third): ON = 14 days from THE DROP's go-live day, then it retires by itself · OFF · KEEP ON
    // (never retires) → city2/billboard.drop (every phone through the cached feed)
    case 'billboardDrop': {
      const mode = cleanDropMode(body.mode);
      await ref('city2/billboard').update({ drop: { mode }, at: now });
      await audit(me, 'billboardDrop', null, { b: mode });
      return { drop: { mode } };
    }
    case 'billboardSet': {
      const cur = holdemPublic(await val('city2/billboard')), on = body.on !== false, bar = body.bar === 'open' ? 'open' : body.bar === 'soon' ? 'soon' : cur.bar;
      const since = on && cur.on && cur.since ? cur.since : new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date(now));
      await ref('city2/billboard').update({ holdem: { on, bar, since }, at: now });   // (THE TRI-VISION: update — JAYWALK's switch beside it stays)
      await audit(me, 'billboardSet', null, { b: `${on ? 'on' : 'off'} · ${bar}` });
      return { billboard: holdemPublic({ holdem: { on, bar, since } }) };
    }
    // THE TRI-VISION — JAYWALK's switch (the roof board's second face): ON / OFF · COMING SOON / NOW OPEN · an OPEN DAY (YYYY-MM-DD — from that day
    // NOW OPEN, the days before stay COMING SOON; '' clears it) → city2/billboard.jaywalk (every phone through the cached feed); off = HOLD'EM alone
    case 'billboardJaywalk': {
      const cur = jaywalkPublic(await val('city2/billboard')), on = body.on !== false, bar = body.bar === 'open' ? 'open' : body.bar === 'soon' ? 'soon' : cur.bar;
      const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date(now));
      // (CITY H2: a switch to NOW OPEN with no OPEN DAY typed STAMPS today — the roof board opens on the game switched on most recently)
      let open = body.open === '' || body.open === null ? null : /^\d{4}-\d{2}-\d{2}$/.test(String(body.open || '')) ? String(body.open) : cur.open;
      if (bar === 'open' && cur.bar !== 'open' && !open && body.open !== '' && body.open !== null) open = today;
      const since = on && cur.on && cur.since ? cur.since : today;
      await ref('city2/billboard').update({ jaywalk: { on, bar, open, since }, at: now });
      await audit(me, 'billboardJaywalk', null, { b: `${on ? 'on' : 'off'} · ${bar}${open ? ` · open ${open}` : ''}` });
      return { jaywalk: jaywalkPublic({ jaywalk: { on, bar, open, since } }) };
    }
    case 'dailyState': return { dailies: await dailiesState(now) };
    // CITY E — THE TAPPABLE SHARE CARD: the live share cards (their words only) + the owner deletes ONE (audited) — api/_lib/share-card.js
    // THE HELD LIST (the go-live, Nov 28 — api/_lib/held.js): RELEASE = the board + the average + the cards, exactly once; REJECT = off the list
    case 'heldList': { const { heldList } = await import('./_lib/held.js'); return { held: await heldList() }; }
    // SIDEWAYS FIX A — THE SCRIPT'S SIGNATURE (a week's log, never a hold — api/_lib/swsig.js): read-only
    case 'swSig': { const { sigList } = await import('./_lib/swsig.js'); return { sig: await sigList(now) }; }
    // SIDEWAYS v12 — KEEP CRASHED RUNS (api/_lib/swrun.js): every judged run's replay record, 7 days — the list (no logs) · ONE record (its log: REPLAY)
    case 'swRuns': { const { runList } = await import('./_lib/swrun.js'); return { runs: await runList(now) }; }
    case 'swRun': { const { runGet } = await import('./_lib/swrun.js'); return { run: await runGet(body.pid, body.key) }; }
    case 'heldRelease': case 'heldReject': {
      const H = await import('./_lib/held.js'), r = body.action === 'heldRelease' ? await H.heldRelease(String(body.id || ''), now) : await H.heldReject(String(body.id || ''), now);
      await audit(me, body.action, r.pid, { b: String(r.id).slice(0, 120), ...(r.day ? { n: `${r.day.day} · ${r.day.first ? 'the day counts now' : 'the day already counted'}` } : {}) });
      return { ...r, held: await H.heldList() };
    }
    // DAILY RUNS COUNT ON THE BOARDS (Dec 7) — THE RECOUNT (api/_lib/daily-recount.js): the stored daily tries whose PROOF is still kept, re-judged +
    // credited on their game's per-run board (never XP / the streak / a daily record); ONE chunk a call (the page calls again with `cursor` until done);
    // `sum` = the page's running counts (only echoed back with this chunk's added); idempotent; every chunk audited
    case 'dailyRecount': {
      const R = await import('./_lib/daily-recount.js');
      const r = await R.recountChunk({ cursor: body.cursor || null, now });
      const sum = R.addCounts(R.cleanCounts(body.sum), r.counts);
      await audit(me, 'dailyRecount', null, { b: Object.entries(r.counts).map(([g, c]) => R.recountLine(g, c)).join(' | ').slice(0, 600) || 'nothing to read', n: r.done ? 'done' : 'part — the page goes on' });
      return { done: r.done, cursor: r.cursor, sum, lines: Object.entries(sum).map(([g, c]) => R.recountLine(g, c)) };
    }
    // THE FRIENDS FIX (Nov 29) — WHY ISN'T A FRIEND ON MY TABLE (api/_lib/friends.js#tableCheck): reads only, the caller's own table, no pid in the answer
    case 'tableCheck': { const { tableCheck } = await import('./_lib/friends.js'); return { check: await tableCheck(me, String(body.b || ''), now) }; }
    case 'shareCards': { const { listShares } = await import('./_lib/share-card.js'); return { cards: await listShares({ limit: 20 }) }; }
    case 'shareDelete': {
      const { deleteShare, listShares } = await import('./_lib/share-card.js');
      const code = String(body.code || '').trim().replace(/^.*[?&]s=/, '').slice(0, 24);
      const r = await deleteShare(code);
      await audit(me, 'shareDelete', null, { b: code });
      return { ...r, cards: await listShares({ limit: 20 }) };
    }
    case 'dailyStats': return { stats: await dailyStats(me, now) };
    case 'dailySwitch': {
      const on = body.on === true;
      const st = await setDailiesSwitch(on, me, now);
      await audit(me, on ? 'dailiesOn' : 'dailiesOff', null);
      return { dailies: st };
    }
    // THE DROP B — THE SCHEDULED GO-LIVE (owner only — the admin gate above; the page's confirm tap): GO LIVE AT THE NEXT 4 AM = progress/dlive/{id}
    // { from: the next streak day } — the daily opens by itself at that 4 am turn, never mid-day; CANCEL only before then; audited
    case 'dailySchedule': {
      const id = String(body.game || ''), cancel = body.cancel === true;
      let st;
      try { st = await scheduleDaily(id, { cancel, by: me, now }); } catch (e) {
        const code = e && e.code;
        if (code === 'no_daily') throw new ApiError(404, 'no_daily');
        if (code === 'always_on') throw new ApiError(409, 'always_on', 'That daily is always in the set.');
        if (code === 'already_live') throw new ApiError(409, 'already_live', 'It’s already live — it can’t be cancelled mid-day.');
        throw e;
      }
      forgetPicks();
      await audit(me, cancel ? 'dailyGoLiveCancel' : 'dailyGoLive', null, { b: `${id}${cancel ? '' : ` from ${st.next}`}` });
      return { dailies: st };
    }
    case 'dailyFresh': {
      if ((await dailiesState(now)).on) throw new ApiError(409, 'switch_on', 'Switch the dailies OFF first.');
      if (body.confirm !== true || body.typed !== 'FRESH') return { dryRun: true, wipes: ['dly', 'dsched'] };
      await ref('/').update({ dly: null, dsched: null });
      forgetPicks(); forgetPwDays(); forgetBoards();
      await audit(me, 'dailyFresh', null);
      return { fresh: true, dailies: await dailiesState(now) };
    }
    // DM2 ADD-ON — THE RESEED from /admin (the dry run first, the real one on a second tap — the page's confirm)
    case 'dailyReseed': {
      const confirm = body.confirm === true, force = body.force === true;
      const r = await reseedDailies({ now, dryRun: !confirm, force, hooks: { games: [...DAILIES.map(d => d.id), 'test'], schedule: reseedSchedule } });
      if (r.changed) { forgetPicks(); forgetPwDays(); await audit(me, 'dailyReseed', null, { b: r.from }); }
      return { reseed: r };
    }
    // THE VAULT 1A — THE CARD LAB (api/_lib/lab.js): the owner's marks, read + written by admins only, every change audited
    // (THE VAULT 1B: the owner's &sgdemo preview — a preview never claims, so its pair's NAMES come from here, admins only)
    case 'sightShow': { const id = String(body.id || ''); if (!/^[a-z0-9]{2,16}$/.test(id)) throw new ApiError(400, 'bad_id'); return { show: { items: displayOf([`card-sg-${id}`, `emb-sg-${id}`]), ach: {} } }; }
    case 'labMarks': return { marks: await labMarks(), text: LAB_TEXT, changes: LAB_CHANGES };   // (VAULT 1B: the lab's names come with the marks — admins only)
    case 'labMark': { const marks = await labMark(me, body, now); await audit(me, 'labMark', null, { b: `${String(body.id).slice(0, 40)} ${body.mark || 'clear'}`, note: String(body.note || '').slice(0, 140) }); return { marks }; }
    // LOBBY FIXES — REMOVE TEST PLAYERS (/admin's TEST PLAYERS card): the list, the dry run, then the removal (the server's own key; audited)
    case 'testPlayers': return listTestPlayers({ since: body.since, also: body.also });
    // BOARD 2.0 A — THE BACK-FILL (/admin → THE BOARDS): the PREVIEW (confirm false), then the real run on a second tap — idempotent, audited
    case 'boardsBackfill': {
      const r = await boardsBackfill({ confirm: body.confirm === true, now });
      if (r.done) await audit(me, 'boardsBackfill', null, { b: `${r.preview.wk} · ${r.preview.weekPlayers} players · ${r.preview.weekXp} XP this week · ${r.rows} rows` });
      return { backfill: r };
    }
    // DAILY A — THE DAILY BEST BACKFILL (/admin → THE DAILIES): the PREVIEW (confirm false), the run on a second tap — idempotent, audited
    case 'dailyBestBackfill': {
      const r = await bestBackfill({ confirm: body.confirm === true, now });
      if (r.done) await audit(me, 'dailyBestBackfill', null, { b: `${r.written} players · ${r.preview.days} days from ${r.preview.from} · ${Object.entries(r.preview.games).map(([g, x]) => `${g} ${x.days}d/${x.scores}`).join(' ')}`.slice(0, 300) });
      return r;
    }
    // THIS WEEK — THE BACKFILL (/admin → THE DAILIES): the PREVIEW (confirm false), the run on a second tap — idempotent, audited
    case 'weekBackfill': {
      const r = await weekBackfill({ confirm: body.confirm === true, now });
      if (r.done) await audit(me, 'weekBackfill', null, { b: `${r.written} players · ${r.preview.weeks.map(w => `${w.week} ${w.players}p/${w.points}pts`).join(' ')} · crowned ${r.crowned ? `${r.crowned.week} ${r.crowned.pts}` : '—'}`.slice(0, 300) });
      return r;
    }
    case 'progressReset': {
      const r = await progressReset({ confirm: body.confirm === true, typed: String(body.typed || ''), me, now });
      if (r.done) await audit(me, 'progressReset', null, { b: `${r.line} · backup ${r.stamp} · ${r.founders} founder card${r.founders === 1 ? '' : 's'} first` });
      return r;
    }
    case 'progressBackups': return progressBackups();
    // SHELL 2.0 B2 — THE GIFT TOOL (api/_lib/gifts.js): the giftable cards + who has each; GIVE (one profile ever — audited)
    case 'giftList': return giftList();
    case 'giftGive': { const r = await giftGive(me, body, now); await audit(me, 'giftGive', r.gift.pid, { b: `${r.gift.id} → ${r.gift.who}` }); return { ...r, ...(await giftList()) }; }
    // (THE TRIM + GIFT PASS — THE GIFT CHECK: EQUIP FOR THEM — the owner's override, once · SHOW AGAIN — a seen gift's reveal re-queued; both audited)
    case 'giftEquipFor': { const r = await giftEquipFor(me, body, now); await audit(me, 'giftEquipFor', r.gift.pid, { b: `${r.gift.id} → ${r.gift.who} (worn for them)` }); return { ...r, ...(await giftList()) }; }
    case 'giftShowAgain': { const r = await giftShowAgain(me, body, now); await audit(me, 'giftShowAgain', r.gift.pid, { b: `${r.gift.id} → ${r.gift.who} (shown again)` }); return { ...r, ...(await giftList()) }; }
    case 'progressRestore': {
      const r = await progressRestore({ stamp: body.stamp, confirm: body.confirm === true, typed: String(body.typed || '') });
      if (r.done) await audit(me, 'progressRestore', null, { b: `${r.stamp} · ${r.profiles} profiles` });
      return r;
    }
    case 'removeTestPlayers': {
      const r = await removeTestPlayers(body.pids, { confirm: body.confirm === true, now });
      if (r.done) await audit(me, 'removeTestPlayers', null, { b: r.remove.map(x => `${x.n}#${x.t}${x.mn ? ` Nº${x.mn}` : ''}`).join(', ').slice(0, 400), counter: `${r.counter.from}→${r.counter.to}` });
      return r;
    }
    default: throw new ApiError(400, 'bad_action');
  }
}

/** CONN — the public read of city2/live (the fields a phone plays; the label + the audit stay private) */
export async function cityLiveNow(now = Date.now()) {
  const v = await val('city2/live');
  const ok = v && typeof v === 'object' && Number.isFinite(v.startAt) && Number.isFinite(v.until) && v.until > now;
  // (CITY CONTROLS A: + THE RADIO's public part — the city's fired moments, the billboard's messages, the dial; never who fired them)
  let radio = null; try { radio = await radioPublic(now); } catch (e) { console.warn('radioPublic', e && e.message); }
  // (CITY H2 — THE GAMES LIST ORDER: the playable games most played (different players, 14 days) first — the order only, once a streak day)
  let order = null; try { order = await gameOrder(now); } catch (e) { console.warn('gameOrder', e && e.message); }
  // (FR6 FIXES A — C5: `by` was the ADMIN's PROFILE ID, served to anyone + edge-cached — and profiles/{pid} is readable one at a time: his
  //  name, tag, Nº 0001. The public read says only that the owner sent it, like THE RADIO's publicMoment; the admins' own socket keeps the pid)
  return { live: ok ? { state: v.state || {}, startAt: v.startAt, until: v.until, by: v.by ? 'owner' : null } : null, radio, order, at: now };
}
export const LIVE_CACHE = 'public, max-age=0, s-maxage=15';
export const CLIP_CACHE = 'public, max-age=0, s-maxage=60';

export default route(['GET', 'POST'], async (req, res) => {
  if (req.method === 'GET') {
    const q = new URL(req.url || '/', 'http://x').searchParams;
    // (THE HARDENING PASS — B10: ONE canonical address for each PUBLIC GET — a junk value / key is a cached redirect, never a fresh call)
    const pub = q.get('clip') ? [['clip', v => /^[A-Za-z0-9_-]{1,40}$/.test(v)]] : q.get('lab') === 'export' ? [['lab', v => v === 'export']] : q.get('live') === '1' ? [['live', v => v === '1']] : null;
    if (pub && canonicalGet(req, res, '/api/admin', pub)) return;
    // CC-B — THE INTERCOM's clip (any phone: the id is the key; cached a minute at the edge — an UNSEND is gone within it)
    if (q.get('clip')) {
      const c = await clipOf(q.get('clip'));
      if (!c) { send(res, 404, { error: 'gone' }); return; }
      res.statusCode = 200; res.setHeader('Content-Type', c.mime); res.setHeader('Content-Length', String(c.buf.length));
      res.setHeader('Cache-Control', CLIP_CACHE); res.end(c.buf); return;
    }
    // CITY E — THE NIGHTLY BACKUP's EXPORT (api/_lib/backup.js): the x-backup-token header = env BACKUP_TOKEN (constant time; no env → 404)
    if (q.has('backup')) { const { backupGet } = await import('./_lib/backup.js'); await backupGet(req, res); return; }
    // THE VAULT 1A — THE CARD LAB's EXPORT (ids + marks + notes, no names / profile ids; a minute at the edge)
    if (q.get('lab') === 'export') { send(res, 200, await labExport(), { 'Cache-Control': LAB_CACHE }); return; }
    if (q.get('live') !== '1') throw new ApiError(400, 'bad_action');
    send(res, 200, await cityLiveNow(), { 'Cache-Control': LIVE_CACHE });
    return;
  }
  const uid = await requireUser(req);
  const body = await readBody(req);
  // (THE HARDENING PASS — B9: a CALL BUDGET by uid + address — any uid may say radioHello (the review: "any uid, no profile, no limit" inflated
  //  VISITORS TODAY); the owner's /admin polls far under it)
  if (!adminBudget(uid, Date.now(), clientIp(req))) throw new ApiError(429, 'slow_down', 'Too many requests — wait a minute.');
  send(res, 200, await adminAction(uid, body));
});
export const ADMIN_CALLS = { max: 300, windowMs: 10 * 60_000 };
const adminBudget = callBudget('ad', ADMIN_CALLS);
