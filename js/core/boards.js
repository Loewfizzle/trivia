// The global boards, PURE: shared by the server (what to write), THE BOARD (what to show) and the public /board page.
//
// A board id names what is ranked: records ("slip-dist", "pulse-pulse3-hard") and career counters ("cipher-wins",
// "gridlock-w-salvo"); dashes, never dots, because board ids are database keys. Each board has two periods: 'all' and the current week ("w20261012", core/week.js).
// lb/{board}/{period}/{pid} holds a SORT value where higher is always better; `toSort`/`fromSort` convert.
import { GAMES } from '../config.js';
import { POINT_DAILIES, MIN_DAYS } from './daily-points.js';
export const PERIODS = ['week', 'all'];
export const MIN_WR_GAMES = 10;     // win rate shows only after this many games of that game

const rec = (id, label, fmt, opts = {}) => ({ id, kind: 'record', label, fmt, dir: opts.dir || 1, short: opts.short || label, unit: opts.unit || '', ...(opts.both ? { both: true } : {}), ...(opts.near ? { near: true } : {}), ...(opts.avg ? { avg: opts.avg } : {}) });   // (CITY PART 1 — `both`: a SOLO run and a ROOM match share this ONE board: match-report.js#soloBoard)
const car = (id, label, opts = {}) => ({ id, kind: 'career', label, fmt: opts.fmt || 'int', dir: 1, short: opts.short || label, stat: opts.stat, min: opts.min || 0, ...(opts.tie ? { tie: opts.tie } : {}), ...(opts.note ? { note: opts.note } : {}), ...(opts.week ? { week: opts.week, all: opts.all || label } : {}) });

// per game: records (pure skill) and career (activity + winning). `stat` = the career counter in pstats/g/{game}.
export const GAME_BOARDS = {
  slip: { records: [rec('slip-dist', 'LONGEST RIDE', 'dist', { short: 'DISTANCE' })], career: [] },
  pulse: { records: [], career: [], songs: true },
  prism: { records: [rec('prism-rush', 'SCORE RUSH', 'int', { short: 'BEST SCORE', both: true })], career: [car('prism-ko', 'KNOCKOUTS', { stat: 'ko', short: 'KOs' })] },
  // (the solo lane's own boards — OC5: QUICK · SOLO from the room's record; B3: each its own name)
  jaywalk: { records: [rec('jaywalk-solo', 'FARTHEST RUN', 'int', { short: 'LANES', avg: { days: 14, min: 5 } })], career: [] },   // (H3: the server's replay only · JT2: + the AVERAGE of the counted SOLO runs over the last 14 played days, from 5 runs — core/board-avg.js; never an import here: boards.js boots)
  // HIGH RISE (S4A — the server's replay only; written since THE GO-LIVE, Nov 20: api/_lib/highrise.js#HIGHRISE_COUNTS). Its value = a
  // tower as ONE sort number — the floor, then the perfects, then the earlier tick (js/games/highrise/logic.js#towerScore); fmt 'floor' shows the floor
  highrise: { records: [rec('highrise-solo', 'TALLEST TOWER', 'floor', { short: 'FLOORS', avg: { days: 14, min: 5 } })], career: [] },   // (THE END-BOARD SWITCH-ON, Nov 27: + THE AVERAGE as JAYWALK's — a counted SOLO run's FLOORS, never the sort number; from this deploy)
  freefall: { records: [rec('freefall-solo', 'DEEPEST RUN', 'int', { short: 'FLOORS', avg: { days: 14, min: 5 } })], career: [] },
  // SIDEWAYS P6 — A FRESH BOARD (the owner, Dec 7: rule set v7 = FAIR TRAFFIC + THE MEANER CURVE II — only v7 runs ranked): `sideways-v7`, a solo
  // run + a room match on ONE board (`both` — as `sideways-solo` took both); the old id is RETIRED (its rows kept, never shown, never written)
  // SIDEWAYS 7B — ONE FRESH BOARD (the owner, Dec 9: with THE COP CHASE in "the rules are final for now" — rule set v11): `sideways-v11`, P6's
  // way — `sideways-v7` RETIRED (its rows kept, never shown, never written); XP + streaks earned stay
  // SIDEWAYS THE LATE GAME (Dec 11 — rule set v12: THE RAMP + BIG GEAR + THE LATE CHASE + THE SHAKE): ONE FRESH BOARD `sideways-v12` — `sideways-v11`
  // RETIRED (its rows kept, never shown, never written); XP + streaks earned stay
  // SIDEWAYS v13 (Dec 18 — GOLD GEMS + SMART TRAFFIC): ONE FRESH BOARD `sideways-v13` — `sideways-v12` RETIRED (its rows kept, never shown,
  // never written); XP + streaks earned stay
  // SIDEWAYS — THE OLD BOARD BACK (Dec 18 — the owner: "keep the friends' scores"): v14's fresh board UNDONE — v13 + v14 rank on `sideways-v13`
  // again (the name = js/games/sideways/lines.js#BOARD — tests/sideways-board.test.mjs holds every copy to it); `sideways-v14` RETIRED, its rows
  // carried in once (api/_lib/sw-carry.js — each player's best kept)
  sideways: { records: [rec('sideways-v13', 'MOST CORNERS', 'int', { short: 'CORNERS', avg: { days: 14, min: 5 }, both: true })], career: [] },   // (P4A; counted since THE GO-LIVE, Dec 6; the AVERAGE as JAYWALK's — docs/sideways.md "THE BOARD + AVG")   // (F4A — hidden; the AVERAGE as JAYWALK's: docs/freefall.md)
  // BOT BLITZ (P4A — hidden until its go-live): ONE board, BEST SCORE. Its id carries the game's RULES (js/games/botblitz/lines.js#BOARD): every change of the rules starts a
  // fresh board and the old id goes into RETIRED_BOARDS (tests/botblitz-lines.test.mjs holds the two together). `near` = the list opens on YOUR row, the player above you in sight (board/view.js)
  botblitz: { records: [rec('botblitz-r21', 'BEST SCORE', 'int', { both: true, near: true })], career: [], tab: ['botblitz-r21'] },
  // CITY PART 1 — OVERCLOCK = ONE BOARD (the owner, Nov 19: "the whole overclock board menus and categories is complicated and weird — simplify"):
  //  BEST QUICK RUN — a QUICK run of all six (`both`: the solo lane keeps the id — but THE FIX PASS S4: api/report.js writes it for ROOM matches
  //  with 2+ verified players only), the plausibility bound, a 0 never a record, DUMB LUCK's points left out
  //  (match-report.js — THE DUMB LUCK CHECK); its tab = this one board (no picker — THIS WEEK / ALL TIME). STANDARD + MARATHON pay XP, no board.
  //  The three old boards are RETIRED: no definition (hidden from every screen + never written), their rows KEPT in the database
  overclock: { records: [rec('overclock-quick', 'BEST QUICK RUN', 'int', { short: 'BEST SCORE', both: true })], career: [], tab: ['overclock-quick'] },
  cipher: { records: [rec('cipher-score', 'BEST MATCH', 'int', { short: 'BEST SCORE' }), rec('cipher-fast5', 'FASTEST 5-LETTER SOLVE', 'ms', { dir: -1, short: 'FASTEST' })], career: [] },
  golf: { records: [rec('golf-par9', 'BEST 9 HOLES', 'par', { dir: -1, short: 'TO PAR' })], career: [] },
  gridlock: {
    records: [],
    career: [car('gridlock-sunk', 'FLEETS SUNK', { stat: 'sunk' }), car('gridlock-w-classic', 'CLASSIC WINS', { stat: 'w_classic', short: 'CLASSIC' }),
      car('gridlock-w-salvo', 'SALVO WINS', { stat: 'w_salvo', short: 'SALVO' }), car('gridlock-w-royale', 'BATTLE ROYALE WINS', { stat: 'w_royale', short: 'ROYALE' }),
      car('gridlock-w-arcade', 'ARCADE WINS', { stat: 'w_arcade', short: 'ARCADE' })],
  },
  agent: { records: [], career: [car('agent-esc', 'ESCAPES', { stat: 'esc' }), car('agent-spot', 'AGENTS CAUGHT', { stat: 'spot', short: 'CAUGHT' })] },
  signal: { records: [], career: [car('signal-el', 'ELIMINATIONS', { stat: 'el', short: 'ELIMS' })] },
  bluff: { records: [], career: [car('bluff-fool', 'PLAYERS FOOLED', { stat: 'fool', short: 'FOOLED' })] },
  rum: { records: [15, 20, 30].map(n => rec(`rum-f${n}`, `BIGGEST FORTUNE · ${n} DAYS`, 'int', { short: `${n} DAYS` })), career: [] },
  stakes: { records: [rec('stakes-chips', 'BEST FINAL STACK', 'int', { short: 'CHIPS' }), rec('stakes-big', 'BIGGEST SINGLE HAND', 'int', { short: 'WON' })], career: [] },
  // HOLD'EM IN THE CITY (the owner, Nov 11): THE HOLD'EM BOARD = TOURNAMENT WINS (this week / all time), KNOCKOUTS the tie-break, then whoever
  // reached it first — ONE sort value (tieSort). CASH never counts (no winner); only a COUNTED match (the dealer's COUNTS: 3+ hands) — the
  // numbers ONLY from the dealer's own record (api/_lib/holdem-dealer.js#resultRows → match-report.js#holdemCounters). `tab`: what its tab shows.
  holdem: { records: [], career: [car('holdem-tw', 'TOURNAMENT WINS', { stat: 'tw', tie: 'ko', fmt: 'twko', short: 'TOURNAMENT WINS', note: 'TOURNAMENTS ONLY (NOT CASH) · KOs BREAK A TIE' })], tab: ['holdem-tw'] },
};
export const BOARD_GAMES = Object.keys(GAME_BOARDS);
/** CITY PART 1: the RETIRED board ids — no definition any more (never written, never shown); their lb/ + pstats b/ rows stay as they are.
 *  overclock-quick-solo seeds overclock-quick once (core/board-fill.js#seedOcQuick — the owner's BACK-FILL) */
export const RETIRED_BOARDS = Object.freeze(['overclock-std', 'overclock-std-solo', 'overclock-quick-solo', 'sideways-solo', 'sideways-v7', 'sideways-v11', 'sideways-v12', 'sideways-v14', 'botblitz-r11', 'botblitz-r12', 'botblitz-r13', 'botblitz-r14', 'botblitz-r15', 'botblitz-r16', 'botblitz-r17', 'botblitz-r18', 'botblitz-r19', 'botblitz-r20']);   // (BOT BLITZ P4B: + botblitz-r11 — RULES 12 ranks on botblitz-r12 · THE OLD BOARD BACK: sideways-v13 back ON, + sideways-v14 — its rows carried into v13 · v13: + sideways-v12 — v12's; v13 ranks on sideways-v13 · THE LATE GAME: + sideways-v11 — v11's; v12 ranks on sideways-v12 · SIDEWAYS P6: + sideways-solo — the v6 board · 7B: + sideways-v7 — v7 … v10's; v11 ranks on sideways-v11)
// BOARD 2.0 A — THE OVERALL BOARDS (not under any game): `xp` = THE OVERALL BOARD — THIS WEEK = the XP earned since Monday 00:00 ET (pstats.xw),
// ALL TIME = the total XP (the level order). Server-written like every board (lb/xp/{period}/{pid} — api/_lib/lb.js#overallPaths).
const ovr = (id, label, o = {}) => ({ id, kind: 'overall', label, fmt: o.fmt || 'int', dir: 1, short: o.short || label, week: o.week || label, all: o.all || label, game: null, ...o });
// `daily` + `daily-<game>` — THE DAILIES' BOARDS (DAILY POINTS — core/daily-points.js): THIS WEEK = the week's BEST 5 DAYS (core/weekly.js — THE RACE's one rule), ALL TIME = the
// average per day (ranked from MIN_DAYS days played; its sort value = the average × 100 — `allFmt: 'avg'`); a board per daily on the points table
export const OVERALL_BOARDS = Object.freeze({
  xp: ovr('xp', 'XP', { week: 'XP THIS WEEK', all: 'TOTAL XP' }),
  daily: ovr('daily', 'DAILY POINTS', { week: 'BEST 5 DAYS THIS WEEK', all: 'AVERAGE A DAY', points: true, of: null, allFmt: 'avg', minDays: MIN_DAYS }),
  ...Object.fromEntries(POINT_DAILIES.map(g => [`daily-${g}`, ovr(`daily-${g}`, 'DAILY POINTS', { week: 'BEST 5 DAYS THIS WEEK', all: 'AVERAGE A DAY', points: true, of: g, allFmt: 'avg', minDays: MIN_DAYS })])),
});
export const OVERALL_IDS = Object.keys(OVERALL_BOARDS);
/** the games a weekly goal may name: the board games a player can START today (config.js GAMES[].playable — the one switch) */
export const GOAL_GAMES = BOARD_GAMES.filter(id => (GAMES.find(g => g.id === id) || {}).playable !== false);
/** FREEFALL's GO-LIVE (Sat Nov 28): a game that goes live MID-WEEK would re-roll that week's featured game (ranks.js — index % length) →
 *  it joins the goal's games from its first whole week (the Monday 4 am line: the week key, core/week.js) */
export const GOAL_FROM = Object.freeze({ freefall: 'w20261130', sideways: 'w20261207' });   // (SIDEWAYS's GO-LIVE, Sun Dec 6: in from the Monday 4 am line, Dec 7)
export const goalGames = wk => GOAL_GAMES.filter(id => !GOAL_FROM[id] || String(wk) >= GOAL_FROM[id]);
export const PULSE_DIFFS = ['easy', 'normal', 'hard'];

/** Every game also has WINS and WIN RATE (first), then its own highlights. */
export function careerBoards(game) {
  return [car(`${game}-wins`, 'WINS', { stat: 'w' }), car(`${game}-wr`, 'WIN RATE', { fmt: 'pct', stat: 'wr', min: MIN_WR_GAMES, short: 'WIN %' }),
    ...((GAME_BOARDS[game] && GAME_BOARDS[game].career) || [])];
}

/** songs: [{ id, title }] (PULSE manifest) — each song × difficulty is its own board. */
export function recordBoards(game, songs = []) {
  if (game === 'pulse') {
    return songs.flatMap(s => PULSE_DIFFS.map(d => ({ ...rec(`pulse-${s.id}-${d}`, `${(s.title || s.id).toUpperCase()}`, 'int', { short: 'BEST SCORE' }), song: s.id, diff: d })));
  }
  return (GAME_BOARDS[game] && GAME_BOARDS[game].records) || [];
}

/** The boards a game's tab on THE BOARD shows (null = its records + career, the RECORDS / CAREER switch) — HOLD'EM: its one board */
export const tabBoards = game => (GAME_BOARDS[game] && GAME_BOARDS[game].tab ? GAME_BOARDS[game].tab.map(boardDef) : null);

/** The board shown first for a game (title preview cards): its tab's board, else its first record, else WINS. */
export function primaryBoard(game, songs = []) {
  const tab = tabBoards(game);
  if (tab && tab[0]) return tab[0];
  const recs = recordBoards(game, songs);
  return recs.find(b => b.diff === 'normal') || recs[0] || careerBoards(game)[0];
}

const PULSE_RE = /^pulse-(pulse\d{1,3})-(easy|normal|hard)$/;
/** The board definition for an id (null for an unknown id). */
export function boardDef(id) {
  id = String(id || '');
  if (Object.prototype.hasOwnProperty.call(OVERALL_BOARDS, id)) return { ...OVERALL_BOARDS[id] };
  const m = PULSE_RE.exec(id);
  if (m) return { ...rec(id, `TRACK ${m[1].replace(/\D/g, '').padStart(2, '0')}`, 'int', { short: 'BEST SCORE' }), game: 'pulse', song: m[1], diff: m[2] };
  const game = id.split('-')[0];
  if (!GAME_BOARDS[game]) return null;
  const all = [...recordBoards(game), ...careerBoards(game)];
  const d = all.find(b => b.id === id);
  return d ? { ...d, game } : null;
}

// THE TIE-BREAK SORT (HOLD'EM IN THE CITY): a career board with a `tie` stat ranks by its count, then the tie stat, then the EARLIER to reach
// it — packed into ONE sort value (lb/{board}/{period}/{pid} orders by value): count × 1e10 + min(tie, 999) × 1e7 + (1e7 − 1 − when), where
// `when` = seconds since the week began (THIS WEEK — under 604 800) or minutes since TIE_EPOCH (ALL TIME — ~19 years of room). Safe to 9e15.
export const TIE_EPOCH = Date.UTC(2026, 0, 1);
const TIE_W = 1e10, TIE_K = 1e7;
export function tieSort(n, tie, at, { weekStart = null } = {}) {
  if (!(n > 0)) return null;
  const t = Number(at) || 0, when = weekStart != null ? Math.floor(Math.max(0, t - weekStart) / 1000) : Math.floor(Math.max(0, t - TIE_EPOCH) / 60000);
  return Math.floor(n) * TIE_W + Math.min(999, Math.max(0, Math.floor(tie || 0))) * TIE_K + (TIE_K - 1 - Math.min(TIE_K - 1, when));
}
/** a tie-break sort value → { n, tie } (what the row shows) */
export const tieOf = v => ({ n: Math.floor(v / TIE_W), tie: Math.floor((v % TIE_W) / TIE_K) });
/** a CAREER board's sort value from a player's counters for one period (s = pstats g/{game} or gw/{game}; null = off the board) — the server's
 *  writer (api/_lib/lb.js#boardPaths) and the unit tests both read it. `weekStart` = THIS WEEK's start (a tie-break board's WHEN). */
export function careerValue(def, s, { weekStart = null } = {}) {
  if (!s) return null;
  if (def.stat === 'wr') return (s.p || 0) >= MIN_WR_GAMES ? winRate(s.w || 0, s.p) : null;
  const n = s[def.stat] || 0;
  if (def.tie) return n > 0 ? tieSort(n, s[def.tie] || 0, s.ra || 0, { weekStart }) : null;   // (HOLD'EM IN THE CITY: count, tie stat, the earlier)
  return n > 0 ? n : null;
}
export const toSort = (def, value) => (def.dir === -1 ? -value : value);
export const fromSort = (def, v) => (def.dir === -1 ? -v : v);
/** Is `a` (display value) better than `b`? (b null = always) */
export const better = (def, a, b) => b == null || (def.dir === -1 ? a < b : a > b);

const num = n => Math.round(n).toLocaleString('en-US');
/** Display text for a board value. */
export function fmtValue(def, v) {
  if (v == null || !Number.isFinite(v)) return '—';
  switch (def.fmt) {
    case 'dist': return v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 1 : 2)} km` : `${Math.round(v)} m`;
    case 'ms': return `${(v / 1000).toFixed(v < 10000 ? 2 : 1)} s`;
    case 'par': return v === 0 ? 'E' : v > 0 ? `+${v}` : `−${Math.abs(v)}`;
    case 'pct': return `${(v / 100).toFixed(1)}%`;
    case 'avg': return (v / 100).toFixed(1);   // (BOARD 2.0 A: a points board's ALL TIME — the average a day, stored × 100)
    case 'floor': return num(v >= 1e11 ? Math.floor(v / 1e11) : v);   // (HIGH RISE: a tower's ONE sort number shows its floor — js/games/highrise/logic.js#TOWER_SPAN)
    case 'twko': { const { n, tie } = tieOf(v); return `${num(n)} ${n === 1 ? 'WIN' : 'WINS'} · ${num(tie)} ${tie === 1 ? 'KO' : 'KOs'}`; }   // (HOLD'EM's board)
    default: return num(v);
  }
}

/** win rate as stored (basis points: 6250 = 62.50 %) */
export const winRate = (w, p) => (p > 0 ? Math.round((w / p) * 10000) : 0);
