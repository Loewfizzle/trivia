// The admin page's STATS (docs/profiles.md "Stats"), PURE: everything is computed from data the server already keeps —
//   rooms/{CODE}            live: who is connected, which game is running (open rooms only; idle rooms close after an hour)
//   results/{key}           every counted match: { st: 'done', at, g, mode, n (players), o: { pid: outcome } }
//   gplay/{all|w…}/{game}   matches per game (all time / this week; api/_lib/activity.js)
//   profiles/{pid}          { n, t, a, c, x (XP), r (rank), at (created), h (hidden) }
// Days, weeks and hours are Eastern time, like THE BOARD's weeks. Only matches the server verified are counted
// (that's nearly every match; none before profiles went live in Oct 2026).
import { dayKey, weekKey, easternParts } from './week.js';
import { presenceOnline, shortId } from './room-logic.js';

const DAY = 86_400_000;
const pad = n => String(n).padStart(2, '0');

/** The last n Eastern day keys, oldest first, ending today (calendar arithmetic, so DST never skips a day). */
export function lastDays(now, n) {
  const p = easternParts(now);
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(p.y, p.m - 1, p.d - i));
    out.push(`d${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`);
  }
  return out;
}

/** CITY PASS 3 — MATCHES PER DAY's RANGES: a day key → its week's Monday (a day key — the same calendar days the day bars use, so a week bar
 *  is the sum of its seven day bars) · → its month ('m202612') */
export const mondayOf = dk => { const k = String(dk); const d = new Date(Date.UTC(+k.slice(1, 5), +k.slice(5, 7) - 1, +k.slice(7, 9))); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return `d${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`; };
export const monthOf = dk => `m${String(dk).slice(1, 7)}`;
/** the last n weeks (their Mondays' day keys) / months, oldest first, ending with the one holding now */
export function lastMondays(now, n) { const out = []; const m = mondayOf(dayKey(now)); for (let i = n - 1; i >= 0; i--) { const d = new Date(Date.UTC(+m.slice(1, 5), +m.slice(5, 7) - 1, +m.slice(7, 9) - 7 * i)); out.push(`d${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`); } return out; }
export function lastMonths(now, n) { const p = easternParts(now), out = []; for (let i = n - 1; i >= 0; i--) { const d = new Date(Date.UTC(p.y, p.m - 1 - i, 1)); out.push(`m${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}`); } return out; }
export const RANGE_WEEKS = 26, RANGE_MONTHS = 12;

/** The last n week keys, oldest first, ending this week. */
export function lastWeeks(now, n) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) { const k = weekKey(now - i * 7 * DAY); if (!out.includes(k)) out.push(k); }
  return out;
}

/** PURE: live rooms → { online, rooms, playing: { game: rooms }, list: [...] } (no room codes, no names). */
export function liveRooms(rooms, now) {
  const list = [];
  for (const r of Object.values(rooms || {})) {
    if (!r || !r.meta) continue;
    const presence = r.presence || {};
    const players = r.players || {};
    const online = Object.keys(players).filter(u => presenceOnline(presence[u])).length;   // (one child per connection — room-logic.js)
    if (!online) continue;
    const playing = r.meta.status === 'playing' && r.game ? shortId(r.game.id) : null;   // (A1: a short plain string or nothing)
    list.push({ online, players: Object.keys(players).length, game: playing, phase: playing ? shortId(r.game.phase) : null, age: Math.max(0, now - (r.meta.createdAt || now)) });
  }
  list.sort((a, b) => b.online - a.online || a.age - b.age);
  const playing = {};
  for (const x of list) if (x.game) playing[x.game] = (playing[x.game] || 0) + 1;
  return { online: list.reduce((s, x) => s + x.online, 0), rooms: list.length, playing, list };
}

/** PURE: the whole STATS panel. */
const NEW_KEEP = 40;   // (CITY H2: NEW THIS WEEK's list — the sheet's copy keeps at most this many faces)
/** PURE (CITY PART 2 — STATS → MATCHES PER DAY's PLAYERS LINE, the owner Nov 20): the DIFFERENT accounts that played ANYTHING each day — a room
 *  match or a verified solo run (results/…/o) + a daily finish (dailyFin: { dYYYYMMDD: [pid…] }, the server's dly/{g}/{day}/r) — an account
 *  DON'T COUNT marks (skip) or one without a profile (a removed test player) left out → { dYYYYMMDD: n } over `days` */
export function playersPerDay(done, dailyFin, profiles, skip, days) {
  const want = new Set(days), per = Object.fromEntries(days.map(k => [k, new Set()])), ok = pid => !!(profiles && profiles[pid]) && !(skip && skip[pid]);
  for (const r of done || []) { const dk = dayKey(r.at); if (want.has(dk)) for (const pid of Object.keys(r.o || {})) if (ok(pid)) per[dk].add(pid); }
  for (const [dk, pids] of Object.entries(dailyFin || {})) if (want.has(dk)) for (const pid of pids || []) if (ok(pid)) per[dk].add(pid);
  return Object.fromEntries(days.map(k => [k, per[k].size]));
}
export function summarize({ results = {}, profiles = {}, rooms = {}, gplay = {}, now = Date.now(), topN = 10, dailyFin = {}, skip = {} } = {}) {
  const done = Object.values(results || {}).filter(r => r && r.st === 'done' && r.g && r.at);
  const wk = weekKey(now);
  const days30 = lastDays(now, 30);
  const day30Set = new Set(days30);
  const since90 = now - 90 * DAY;

  // ---- games
  const daily = Object.fromEntries(days30.map(k => [k, 0]));
  // (CITY PASS 3 — the 6 MONTHS (a bar a week) + 1 YEAR (a bar a month) ranges + the FIRST counted match's day: the phone shows nothing before it)
  const weeks = lastMondays(now, RANGE_WEEKS), months = lastMonths(now, RANGE_MONTHS);
  const weekly = Object.fromEntries(weeks.map(k => [k, 0])), monthly = Object.fromEntries(months.map(k => [k, 0]));
  let first = null;
  const today = dayKey(now), todayGames = {};
  const last30 = {};
  // (THE SMALL FIXES PASS — the owner, Dec 12: "avg players" FOLLOWS THE TAB — one average per tab, from the matches in that tab's own window;
  //  it was ONE all-time average shown on every tab: TODAY showed averages for games with no match today)
  const AVG_TABS = ['today', 'week', 'last30', 'all'], playersSum = {}, playersN = {};
  for (const t of AVG_TABS) { playersSum[t] = {}; playersN[t] = {}; }
  // ---- players: matches per pid (this week / all time) and the days they played
  const weekCount = {}, allCount = {}, dayCount = {}, daysOf = {};
  // (CITY PASS 3 — TAP A PLAYER: each player's matches per game, per tab — today / this week / all time)
  const byGame = { today: {}, week: {}, all: {} };
  const addGame = (tab, pid, g) => { const m = (byGame[tab][pid] ||= {}); m[g] = (m[g] || 0) + 1; };
  // ---- busiest times: weekday × hour, last 90 days
  const grid = Array.from({ length: 7 }, () => new Array(24).fill(0));
  for (const r of done) {
    const dk = dayKey(r.at);
    if (day30Set.has(dk)) { daily[dk]++; last30[r.g] = (last30[r.g] || 0) + 1; }
    { const w = mondayOf(dk), mo = monthOf(dk); if (w in weekly) weekly[w]++; if (mo in monthly) monthly[mo]++; if (!first || dk < first) first = dk; }
    const isToday = dk === today;
    if (isToday) todayGames[r.g] = (todayGames[r.g] || 0) + 1;
    const n = Number(r.n) || Object.keys(r.o || {}).length;
    if (n) {
      const inTab = { today: isToday, week: weekKey(r.at) === wk, last30: day30Set.has(dk), all: true };
      for (const t of AVG_TABS) if (inTab[t]) { playersSum[t][r.g] = (playersSum[t][r.g] || 0) + n; playersN[t][r.g] = (playersN[t][r.g] || 0) + 1; }
    }
    if (r.at >= since90) { const p = easternParts(r.at); grid[p.dow][p.h]++; }
    const thisWeek = weekKey(r.at) === wk;
    for (const pid of Object.keys(r.o || {})) {
      allCount[pid] = (allCount[pid] || 0) + 1; addGame('all', pid, r.g);
      if (thisWeek) { weekCount[pid] = (weekCount[pid] || 0) + 1; addGame('week', pid, r.g); }
      if (isToday) { dayCount[pid] = (dayCount[pid] || 0) + 1; addGame('today', pid, r.g); }
      (daysOf[pid] ||= new Set()).add(dk);
    }
  }
  /** { today | week | last30 | all: { game: the average players a match, one decimal } } — a game with no match in that tab has no entry */
  const avgPlayers = Object.fromEntries(AVG_TABS.map(t => [t, Object.fromEntries(Object.keys(playersN[t]).map(g => [g, Math.round((playersSum[t][g] / playersN[t][g]) * 10) / 10]))]));

  // ---- players
  const who = pid => {
    const p = profiles[pid] || {};
    return { pid, n: p.n || 'Player', t: p.t || null, a: p.a || null, c: p.c || null, r: p.r || 0, x: p.x || 0, h: !!p.h };   // (CITY PASS 3: the slim cards' face fields out — the sheet's lists are plain rows)
  };
  // (CITY PASS 3 — pg: the player's matches per game in the list's OWN window (XP: all time) — the sheet's tap-a-player, no second read)
  const pg = (tab, pid) => ({ ...(byGame[tab][pid] || {}) });
  const topWeek = Object.entries(weekCount).sort((a, b) => b[1] - a[1] || (allCount[b[0]] || 0) - (allCount[a[0]] || 0)).slice(0, topN).map(([pid, n]) => ({ ...who(pid), n_matches: n, pg: pg('week', pid) }));
  const topToday = Object.entries(dayCount).sort((a, b) => b[1] - a[1] || (allCount[b[0]] || 0) - (allCount[a[0]] || 0)).slice(0, topN).map(([pid, n]) => ({ ...who(pid), n_matches: n, pg: pg('today', pid) }));
  const topAll = Object.entries(allCount).sort((a, b) => b[1] - a[1]).slice(0, topN).map(([pid, n]) => ({ ...who(pid), n_matches: n, pg: pg('all', pid) }));
  const topXp = Object.entries(profiles || {}).filter(([, p]) => p && p.x).sort((a, b) => (b[1].x || 0) - (a[1].x || 0)).slice(0, topN).map(([pid]) => ({ ...who(pid), n_matches: allCount[pid] || 0, pg: pg('all', pid) }));
  const weeks8 = lastWeeks(now, 8);
  const newByWeek = weeks8.map(k => ({ wk: k, n: 0 }));
  const wIdx = Object.fromEntries(weeks8.map((k, i) => [k, i]));
  for (const p of Object.values(profiles || {})) if (p && p.at && wIdx[weekKey(p.at)] != null) newByWeek[wIdx[weekKey(p.at)]].n++;
  // (CITY H2 — STATS' NEW THIS WEEK: the week's new members, newest first — name#tag + when each joined; no pid)
  const newWeek = Object.entries(profiles || {}).filter(([, p]) => p && p.at && weekKey(p.at) === wk).sort((a, b) => b[1].at - a[1].at).slice(0, NEW_KEEP)
    .map(([pid, p]) => { const { pid: _drop, ...f } = who(pid); return { ...f, at: p.at }; });
  const activeWeek = Object.keys(weekCount).length, activeToday = Object.keys(dayCount).length;
  const matchesToday = daily[today] || 0;
  // (CITY CONTROLS A — THE LEDGER: the profiles made today, Eastern)
  let newToday = 0; for (const p of Object.values(profiles || {})) if (p && p.at && dayKey(p.at) === today) newToday++;
  // came back: played this week AND on a day before it (a week key is its Monday's date: w20261019 → d20261019)
  const monday = 'd' + wk.slice(1);
  const returningWeek = Object.keys(weekCount).filter(pid => [...(daysOf[pid] || [])].some(d => d < monday)).length;
  const multiNight = Object.values(daysOf).filter(s => s.size >= 2).length;

  const live = liveRooms(rooms, now);
  return {
    at: now,
    live,
    today: { matches: matchesToday, players: activeToday, newPlayers: newToday },
    totals: { matches: done.length, players: Object.keys(profiles || {}).length, played: Object.keys(allCount).length, multiNight },
    games: { today: todayGames, week: (gplay && gplay.week) || {}, all: (gplay && gplay.all) || {}, last30, avgPlayers, daily: (pp => days30.map(k => ({ k, n: daily[k], p: pp[k] })))(playersPerDay(done, dailyFin, profiles, skip, days30)),   // (CITY PART 2: + p — the players line)
      weekly: weeks.map(k => ({ k, n: weekly[k] })), monthly: months.map(k => ({ k, n: monthly[k] })), first },   // (CITY PASS 3 — the ranges + the first counted day)
    players: { activeToday, activeWeek, returningWeek, newByWeek, newWeek, topToday, topWeek, topAll, topXp },
    times: { grid, max: Math.max(0, ...grid.flat()), days: 90 },
  };
}

