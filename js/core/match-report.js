// What a finished match means for the global boards, PURE: per player the placing, a win or not, career counters
// and record values — each record checked for plausibility. The server runs this on the room's OWN copy of the
// match (rooms/{code}/game), never on numbers a client sends, so a host can't simply type in a score; the
// plausibility checks catch impossible values that made it into the room anyway (a hacked client's own node).
//
//   extractMatch(game, { pulseCounts }) → { gid, n, mode, rows: { uid: { rank, win, c: {counter: +n}, rec: {board: value}, f?: {flag: 1} } }, rejected: [...] }
// f = THE GAME'S ACHIEVEMENT FLAGS (PROGRESSION A — the contract each game's rework plugs into, core/achievements.js#GAME_ACHIEVEMENTS):
// what this match proved for this player that only the game can tell (PRISM DROP: quad = a 4-line clear; OVERCLOCK: exact = a Closest
// Call dead on, comeback = last at the halfway point, then the win). Read from the room's own copy, like everything here.
import { standings as cipherStandings, MAX_GUESSES } from '../games/cipher/logic.js';
import * as ocMeta from '../games/overclock/meta.js';
import * as prismMeta from '../games/prism/meta.js';
import * as jwMeta from '../games/jaywalk/meta.js';
import { standings as jaywalkStandings } from '../games/jaywalk/logic.js';
import { holdWhy as jwHoldWhy } from '../games/jaywalk/hold.js';
import * as hiMeta from '../games/highrise/meta.js';
import { holdWhy as hrHoldWhy } from '../games/highrise/hold.js';
import * as ffMeta from '../games/freefall/meta.js';
import * as swMeta from '../games/sideways/meta.js';
import { gameStandings as sidewaysStandings, swPlayed } from '../games/sideways/logic.js';
import { SIG } from '../games/sideways/sigline.js';
import { featWords as swFeatWords } from '../games/sideways/feats.js';
import * as bbMeta from '../games/botblitz/meta.js';
import { gameStandings as botblitzStandings, bbPlayed } from '../games/botblitz/logic.js';   // (BOT BLITZ P4A — PURE + tiny: never its engine)
import * as ccMeta from '../games/ccsolo/meta.js';
import { gameStandings as ccStandings, ccPlayed, LEVELS as CC_LEVELS } from '../games/ccsolo/logic.js';   // (COAST CLEAR ANY TIME — PURE)
import * as gwMeta from '../games/glowany/meta.js';
import { gameStandings as glowanyStandings, gwPlayed } from '../games/glowany/logic.js';   // (GLOW WORDS ANY TIME — PURE)
import { BOARD as BB_BOARD, HOLD as BB_HOLD, num as bbNum } from '../games/botblitz/lines.js';
import { BOARD as SW_BOARD_ID } from '../games/sideways/lines.js';   // (THE OLD BOARD BACK: the board's ONE name — lines.js is PURE, no imports)
import { gameStandings as freefallStandings } from '../games/freefall/logic.js';
import { gameStandings as highriseStandings, towerScore, dayTwist as hrDayTwist } from '../games/highrise/logic.js';
import { boardDef } from './boards.js';
import { VERIFIED_SOLO } from './proof.js';
import { cleanSplits } from './splits.js';
import { rankings as signalRankings } from '../games/signal/logic.js';
import { standings as ocStandings, MODES as OC_MODES, roundWin as ocRoundWin, ptsCeiling as ocPtsCeiling, matchMax as ocMatchMax } from '../games/overclock/logic.js';
import { SKILL_TYPES as OC_SKILL_TYPES } from '../games/overclock/challenges.js';
import { LUCK as OC_LUCK, dlVerify as ocLuckVerify } from '../games/overclock/luck.js';
import { standings as bluffStandings } from '../games/bluff/logic.js';
import { standings as pulseStandings, multiplier } from '../games/pulse/logic.js';
import { totals as golfTotals, standings as golfStandings, CAP as GOLF_CAP } from '../games/golf/logic.js';
import { standings as agentStandings } from '../games/agent/logic.js';
import { standings as prismStandings, survivalRowAt } from '../games/prism/logic.js';
import { standings as slipStandings } from '../games/slip/logic.js';
import { maxSpeed } from '../games/slip/course.js';
import { standings as gridlockStandings } from '../games/gridlock/logic.js';
import { standings as rumStandings, replay as rumReplay, verifyDays as rumVerify, fortune as rumFortune, LENGTHS as RUM_LENGTHS } from '../games/rum/logic.js';
import { standings as stakesStandings, ledger as stakesLedger, minBet as stakesMinBet, payout as stakesPayout, START as STAKES_START, LOAN as STAKES_LOAN } from '../games/stakes/logic.js';

/**
 * BORDERLINE MULTIPLAYER 2B — the places of a match, from `res` alone ({ step: { uid: { a, t, r } } }; r: 0 | 1, the five states "10110"): the most right answers, then the smaller answering time, still level = a shared place.
 * Tiny and PURE on purpose: the daily's server loads this file too, so nothing of the game is imported (the same places as js/games/borderline/match/logic.js#ranking: tests/borderline-pay.test.mjs)
 */
export function borderlineStandings(game) {
  const l = Object.keys(game.participants || {}).map(uid => { let score = 0, ms = 0; for (const step of Object.values(game.res || {})) { const v = step && step[uid]; if (!v) continue; score += String(v.r).split('1').length - 1; ms += Number(v.t) || 0; } return { uid, score, ms }; }).sort((a, b) => b.score - a.score || a.ms - b.ms);
  l.forEach((p, i) => { const q = l[i - 1]; p.rank = q && q.score === p.score && q.ms === p.ms ? q.rank : i + 1; }); return l;
}
const STANDINGS = {
  cipher: cipherStandings, signal: signalRankings, overclock: ocStandings, bluff: bluffStandings, pulse: pulseStandings,
  golf: golfStandings, agent: agentStandings, prism: prismStandings, slip: slipStandings, gridlock: gridlockStandings,
  stakes: stakesStandings, rum: rumStandings,
  borderline: borderlineStandings,   // (BORDERLINE MULTIPLAYER 2B: its matches; solo is practice and never reported — THE SWITCH api/_lib/borderline-match.js#BORDERLINE_COUNTS)
  ccsolo: ccStandings,   // (COAST CLEAR ANY TIME)
  glowany: glowanyStandings,   // (GLOW WORDS ANY TIME)
  botblitz: botblitzStandings,   // (BOT BLITZ P4A — hidden: THE OWNER's runs only until its go-live; THE SWITCH api/_lib/botblitz.js#BOTBLITZ_COUNTS)
  sideways: sidewaysStandings,   // (SIDEWAYS P4A; live + counted since THE GO-LIVE, Dec 6 — THE SWITCH api/_lib/sideways.js#SIDEWAYS_COUNTS)
  freefall: freefallStandings,   // (FREEFALL F4A; live + counted since THE GO-LIVE — THE SWITCH api/_lib/freefall.js#FREEFALL_COUNTS)
  highrise: highriseStandings,   // (HIGH RISE — playable + counting since THE GO-LIVE, Nov 20: THE SWITCH api/_lib/highrise.js#HIGHRISE_COUNTS)
  jaywalk: jaywalkStandings,   // (JAYWALK H1 — BEING BUILT: the server's report still refuses it until its row is playable — api/report.js#reportableGame)
};
export const REPORT_GAMES = Object.keys(STANDINGS);
/** HE10 (the Fable review's A2 / B1): the games THE SERVER DEALS ITSELF — their result exists only from the dealer's own record
 *  (api/_lib/holdem-store.js#reportMatch); the shared report path (api/report.js) never credits them */
export const DEALER_GAMES = Object.freeze(['holdem']);
/**
 * HOLD'EM IN THE CITY — THE HOLD'EM BOARD's counters for one player of one match, from the DEALER's own record (holdem-dealer.js#resultRows —
 * never a phone's claim), bounded: { tw: a TOURNAMENT win (0 | 1), ko: that player's knockouts (0 … players − 1) } — a CASH session counts for
 * neither (no winner); `reach` = the board standing moved (the stats keep WHEN — core/progress.js#matchStep → boards.js#tieSort's tie-break).
 */
export function holdemCounters({ mode, win, kos, n }) {
  // (THE HARDENING PASS — B5: a TOURNAMENT WIN + its KNOCKOUTS only with 3+ real seats dealt in — a heads-up "tournament" of a player's own two
  //  accounts was a free board win every 10.8 s; heads-up still counts as a match, a win, its XP)
  if (mode !== 'tournament' || (Number(n) || 0) < 3) return { tw: 0, ko: 0, reach: false };
  const tw = win ? 1 : 0, ko = Math.max(0, Math.min(Math.max(0, (Number(n) || 0) - 1), Math.floor(Number(kos) || 0)));
  return { tw, ko, reach: tw > 0 || ko > 0 };
}
const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const vals = o => Object.values(o || {});

// ------------------------------------------------------------------ plausibility bounds
/** The best possible PULSE score for a chart of n notes (every note perfect, the combo never broken). */
export function maxPulseScore(n) {
  let s = 0;
  for (let i = 0; i < n; i++) s += 100 * multiplier(i);
  return s;
}

/** The farthest a SLIPSTREAM rider can get in `sec` seconds (top speed the whole way), metres. */
export function maxSlipDistance(sec) {
  let d = 0;
  const T = Math.max(0, Math.min(sec, 20 * 60));
  for (let t = 0; t < T; t += 0.5) d += maxSpeed(t) * Math.min(0.5, T - t);
  return d;
}

/** A generous ceiling on a Score Rush score: every line a back-to-back perfect clear at the level it could reach. */
/** FR6 FIXES A (C3 — a board could be cheated): PRISM DROP's SCORE RUSH is ONE song; the bound's seconds came from `game.sd` — the HOST
 *  writes it (a hacked host: sd [1e9] → any score passed). Now capped from the songs themselves: the longest in data/prism/manifest.json
 *  (PD-5A: Feeling Human Again, 230.8 s — a day song) + 10 s, rounded up — tests/profiles.test.mjs fails if a longer song is added without raising it */
export const RUSH_MAX_S = 241;
/** PFIX-B (FABLE REVIEW finding 9 — the old ceiling, "every line a back-to-back perfect clear", sat 100–200 × above honest play): the bound
 *  comes from a SIM — scripts/sim-prism-rush.mjs: full-skill bot runs (bot.js, skill 1) on the real engine, every song, at a fast human pace
 *  (RUSH_PACE.pps pieces a second). The best runs clear ≈ lps lines a second and score ≈ ppl points per line per level (SCORE RUSH's level =
 *  1 + lines / 10, so a run of L lines scores ≈ ppl × (L + L² / 20)); the bound = margin × that. Pinned by tests/profiles.test.mjs (it runs the
 *  sim: the bound ≥ 2.5 × the best run of every song). */
export const RUSH_PACE = Object.freeze({ pps: 4, lps: 1.4, ppl: 130, margin: 2.8 });   // (FR7 FIXES B — PD2: 3 → 2.8 from a fresh sim, Nov 12 — `sim-prism-rush.mjs 24 4`: the best runs rise with more seeds (prism4's 248,202 at 24 runs); 2.8 keeps every song's best ≥ 2.5× under the bound with ~5 % to spare — 2.65× on prism4, the tightest)
const curve = L => L + (L * L) / 20;
/** the most lines a SCORE RUSH of `sec` seconds clears: rush has no junk, so 0.4 lines a piece, at 6¼ pieces a second (+ 20) */
export const maxRushLines = sec => Math.ceil(2.5 * Math.min(sec, RUSH_MAX_S) + 20);
/** the most points `lines` lines can be worth (what the level curve allows): every line at ~1 250 × its level (a back-to-back twist triple or
 *  perfect clear's worth a line, the combos in) + every piece hard-dropped from the top (80 a piece, ≤ 2.5 pieces a line + 100) */
export const rushLineCeiling = lines => Math.ceil(1250 * curve(lines) + 80 * (2.5 * lines + 100));
/** the SCORE RUSH bound: what the sim's best runs score in `seconds` × the margin — and never more than `lines` lines can be worth */
export function maxRushScore(lines, seconds) {
  const sec = Math.min(Math.max(0, seconds), RUSH_MAX_S);
  const { lps, ppl, margin } = RUSH_PACE;
  return Math.min(Math.ceil(margin * ppl * curve(lps * sec)) + 20_000, rushLineCeiling(lines));
}

/** CIPHER: the most one round can score. */
const cipherRoundMax = len => 100 + 25 * Math.max(0, len - 5) + 100 + 20 * MAX_GUESSES;
export const CIPHER_MIN_SOLVE_MS = 1500;

// ------------------------------------------------------------------ per-game extras
function cipherExtra(game, uid, out) {
  const res = game.results || {};
  let total = 0, fast = null, bad = false;
  for (const [r, rr] of Object.entries(res)) {
    const x = rr && rr[uid];
    if (!x) continue;
    const len = (game.lengths || [])[r] || 5;
    if (num(x.pts) < 0 || num(x.pts) > cipherRoundMax(len)) bad = true;
    total += num(x.pts);
    if (len === 5 && x.solved) {
      const t = num(x.t);
      if (t < CIPHER_MIN_SOLVE_MS || t > num(game.roundMs) + 1000) out.rejected.push({ uid, board: 'cipher-fast5', v: t });
      else if (fast == null || t < fast) fast = t;
    }
  }
  if (bad) out.rejected.push({ uid, board: 'cipher-score', v: total });
  else if (total > 0) out.rec['cipher-score'] = total;
  if (fast != null) out.rec['cipher-fast5'] = fast;
}

function signalExtra(game, uid, out) {
  let el = 0;
  for (const q of vals(game.log)) {
    const ev = Array.isArray(q && q.ev) ? q.ev : vals(q && q.ev);
    const outs = new Set(ev.filter(e => e && e.t === 'out').map(e => e.u));
    if (ev.some(e => e && e.t === 'hit' && e.a === uid && outs.has(e.v) && e.v !== uid)) {
      el += new Set(ev.filter(e => e && e.t === 'hit' && e.a === uid && outs.has(e.v)).map(e => e.v)).size;
    }
  }
  if (el) out.c.el = el;
}

function overclockExtra(game, uid, out, row, ctx, win) {
  // the achievement flags (every mode): DEAD ON + COMEBACK KID
  const order = game.order || [], res = game.results || {};
  if (order.some((t, ci) => t === 'closest' && res[ci] && res[ci][uid] && num(res[ci][uid].ok) >= 1)) (out.f ||= {}).exact = 1;
  const half = Math.floor(num(game.total) / 2), uids = Object.keys(game.participants || {});
  if (win && half >= 1 && uids.length >= 3 && Object.keys(res).length >= half) {
    const at = u => { let s = 0; for (let ci = 0; ci < half; ci++) s += num(res[ci] && res[ci][u] && res[ci][u].pts); return s; };
    const mine = at(uid);
    if (uids.every(u => u === uid || at(u) > mine)) (out.f ||= {}).comeback = 1;
  }
  // OVERCLOCK CARDS (Nov 5 night) — the two cards' flags, from the room's own record (2+ players: alone, "every challenge" is automatic)
  const tot = u => { let s = 0; for (const rr of vals(res)) s += num(rr && rr[u] && rr[u].pts); return s; };
  if (uids.length >= 2) {
    // REDLINE — sweep: a QUICK match, every challenge played (all 6 results), this player ALONE on top of every one (strictly the most, > 0)
    const quick = game.settings && game.settings.mode === 'quick' && num(game.total) === OC_MODES.quick && Object.keys(res).length === OC_MODES.quick;
    // (OC2: THE ROUND WIN is ONE rule — overclock/logic.js#roundWin, the same the game's ROUND WINNER banner + ROUND WINS use)
    // (FR7 FIXES A: a result the host marked `fl` — finished faster than a person could — never earns REDLINE)
    if (quick && Object.values(res).every(rr => { const r = ocRoundWin(rr, uids); return r.kind === 'win' && r.uid === uid && !(rr[uid] && rr[uid].fl); })) (out.f ||= {}).sweep = 1;
    // PHOTO FINISH — photo: the win, ALONE in first, by exactly one point over second (any mode)
    if (win && row.rank === 1) { const me = tot(uid), next = Math.max(...uids.filter(u => u !== uid).map(tot)); if (me - next === 1) (out.f ||= {}).photo = 1; }
    // THE HORSESHOE (OC5) — horseshoe: this player BACKED THE WINNER of a DUMB LUCK race — the server REPLAYS the race from the room's record
    // (game/dl/{ci}: the locked picks + the lock's ms → the draw must be the stored winner, every result its payout); a record that doesn't
    // replay = no flag
    if (order.some((t, ci) => t === OC_LUCK && res[ci] && (() => { const v = ocLuckVerify(game, ci); return v.ok && v.winners.includes(uid); })())) (out.f ||= {}).horseshoe = 1;
  }
  const mode = game.settings && game.settings.mode;
  // CITY PART 1 — OVERCLOCK = ONE BOARD (was OC5's overclock-quick-solo + the STANDARD boards): BEST QUICK RUN — a QUICK run, all six played,
  // SOLO OR IN A ROOM (the board's `both`: the solo lane keeps the id), each result inside THE SCORING TABLE (logic.js#ptsCeiling — ×2 on the
  // last) + the order six real challenges (DUMB LUCK only with 2+, at most once, never last); anything a real QUICK run can't reach is refused.
  // THE DUMB LUCK CHECK (measured: a 12-1 long shot pays luck.js#DL_MAX = 260 — a skill challenge's ceiling is 160, DUMB LUCK is never the ×2
  // final): the BOARD score leaves DUMB LUCK's points out (ocBoardScore) — the match's own total + its podium unchanged. STANDARD + MARATHON:
  // XP as ever, no board.
  if (mode === 'quick' && num(game.total) === OC_MODES.quick && Object.keys(res).length === OC_MODES.quick) {
    const v = ocBoardScore(game, uid);
    if (!ocRunPlausible(game, uid, OC_MODES.quick, uids.length > 1)) out.rejected.push({ uid, board: 'overclock-quick', v: row.score });
    // (OC8 — B1, THE FABLE REVIEW: a phone left on the table wrote a 0 to the board + "NEW PERSONAL BEST") a run that scored nothing — no
    // answered part, nothing on the board score — is never a record (not a cheat either: just nothing to keep)
    else if (v > 0 && Object.values(res).some(rr => num(rr && rr[uid] && rr[uid].ok) > 0)) out.rec['overclock-quick'] = v;
  }
}
/** CITY PART 1 — the BOARD score of an OVERCLOCK run: its points in every challenge EXCEPT DUMB LUCK (THE DUMB LUCK CHECK — a lucky ticket's 260
 *  out-scores any skill challenge's 160; the match's total keeps it) */
export function ocBoardScore(game, uid) {
  const res = (game && game.results) || {}, ord = Array.isArray(game && game.order) ? game.order : Object.values((game && game.order) || {});
  let s = 0;
  for (const [ci, rr] of Object.entries(res)) if (ord[Number(ci)] !== OC_LUCK) s += num(rr && rr[uid] && rr[uid].pts);
  return s;
}

/** OVERCLOCK's plausibility bound for a whole run (OC5's QUICK solo check; FR7 FIXES A made STANDARD take it too): `total` results, the order
 *  `total` real types (DUMB LUCK only with 2+ players — `luck` — at most once, never last), each result an integer inside THE SCORING TABLE
 *  (logic.js#ptsCeiling: the most its ok / parts could score, ×2 on the last), the sum ≤ matchMax(order) */
export function ocRunPlausible(game, uid, total, luck) {
  const res = (game && game.results) || {};
  const ord = Array.isArray(game && game.order) ? game.order : Object.values((game && game.order) || {});
  if (ord.length !== total) return false;
  if (!ord.every(t => OC_SKILL_TYPES.includes(t) || (luck && t === OC_LUCK))) return false;
  if (ord.filter(t => t === OC_LUCK).length > 1 || ord[total - 1] === OC_LUCK) return false;
  let sum = 0;
  for (let ci = 0; ci < total; ci++) {
    const x = res[ci] && res[ci][uid];
    if (!x) continue;   // (a challenge this player sat out — 0)
    const p = Number(x.pts);
    if (!Number.isInteger(p) || p < 0 || p > ocPtsCeiling(ord[ci], num(x.ok), num(x.parts), ci === total - 1)) return false;
    sum += p;
  }
  return sum <= ocMatchMax(ord);
}

function bluffExtra(game, uid, out) {
  let f = 0;
  for (const rr of vals(game.results)) f += num(rr && rr[uid] && rr[uid].fooled);
  if (f) out.c.fool = Math.min(f, 99);
}

function pulseExtra(game, uid, out, row, ctx) {
  const diff = (game.settings && game.settings.diff) || 'normal';
  (game.songs || []).forEach((song, si) => {
    const x = game.results && game.results[si] && game.results[si][uid];
    if (!song || !x) return;
    const counts = ctx.pulseCounts && ctx.pulseCounts[song.id];
    const n = counts && counts[diff];
    const board = `pulse-${song.id}-${diff}`;
    const s = num(x.s);
    const judged = num(x.p) + num(x.g) + num(x.o) + num(x.m);
    if (!n) return; // unknown song: nothing to check against, no record
    if (s < 0 || s > maxPulseScore(n) || judged > n + 2 || num(x.mc) > n) { out.rejected.push({ uid, board, v: s }); return; }
    if (s > 0 && (out.rec[board] == null || s > out.rec[board])) out.rec[board] = s;
  });
}

function golfExtra(game, uid, out) {
  if (!Array.isArray(game.holes) || game.holes.length !== 9) return;
  const t = golfTotals(game)[uid];
  if (!t || t.played !== 9) return;
  for (const hr of vals(game.results)) {
    const s = hr && hr[uid] && hr[uid].s;
    if (s != null && (!Number.isInteger(s) || s < 1 || s > GOLF_CAP)) { out.rejected.push({ uid, board: 'golf-par9', v: t.toPar }); return; }
  }
  out.rec['golf-par9'] = t.toPar;
}

function agentExtra(game, uid, out) {
  let esc = 0, spot = 0;
  for (const rr of vals(game.results)) {
    const x = rr && rr[uid];
    if (!x) continue;
    if (x.escaped) esc++;
    if (x.spotted) spot++;
  }
  if (esc) out.c.esc = esc;
  if (spot) out.c.spot = spot;
}

/** PFIX-B (FABLE REVIEW finding 6): the award flags only from plausible numbers — a match this player PLAYED long enough (from GO to their
 *  KO / the end), a piece count a person can place in that time (≤ 10 a second) */
export const PRISM_AWARD_MIN_MS = 15_000;
/** THE DROP B add-on: the longest a SOLO SURVIVAL can honestly last having taken `sd` rising rows — until the row after the next (+ slack) */
export const PRISM_T_SLACK_MS = 5000;
export const survivalCap = sd => survivalRowAt(Math.max(0, Math.floor(sd)) + 1) + PRISM_T_SLACK_MS;
function prismPlausible(game, uid, r) {
  const o = game.out && game.out[uid];
  const end = (o && Number(o.at)) || Number(game.phaseStartAt) || 0;
  // (THE HARDENING PASS — B1: the SERVER's time first — the board's own life (`life`, prismVerify: its last server-stamped save − the server's
  //  start stamp); a SCORE RUSH with none earns no award; the other modes fall back to the host's clock, as before)
  const host = game.playStartAt ? end - Number(game.playStartAt) : Infinity, rush = !!(game.settings && game.settings.mode === 'rush');
  const played = typeof r.life === 'number' ? Math.min(host, r.life) : rush ? 0 : host;
  const pn = num(r.pn);
  return { long: played >= PRISM_AWARD_MIN_MS, pn, pieces: r.pn == null || pn <= (played / 1000) * 10 + 20 };
}

function prismExtra(game, uid, out, row, ctx, win) {
  const r = (game.results || {})[uid] || {};
  const ok = prismPlausible(game, uid, r);
  // FOUR ON THE FLOOR (the match's best clear was four lines at once) — PFIX-B: with four lines on the board's own count, in a real match
  //  (THE HARDENING PASS — B1: `best` / `q` (the quads) / `bl` (the lines) are the player's OWN board's — prismVerify — never the host's final row)
  const lines = r.bl != null ? num(r.bl) : num(r.ln);
  if ((r.best === 'quad' || num(r.q) >= 1) && lines >= 4 && ok.long && ok.pieces) (out.f ||= {}).quad = 1;
  if (num(r.ko)) out.c.ko = Math.min(num(r.ko), 7);
  // PD-5B — THE THREE CARDS' flags, from the room's OWN record (PD-2's results + the eliminations the host wrote), each checked against it:
  const mode = game.settings && game.settings.mode, n = Object.keys(game.participants || {}).length;
  // FIRST KO — firstko: a BATTLE (2+ players) where this player knocked someone out: the KO count AND an elimination credited to them in
  // game.out (by: uid), never more KOs than opponents
  const byMe = vals(game.out).filter(o => o && o.by === uid).length;
  if (mode === 'battle' && n >= 2 && num(r.ko) >= 1 && num(r.ko) <= n - 1 && byMe >= 1) (out.f ||= {}).firstko = 1;
  // PERFECT CLEAR — pc: ≥ 1 perfect clear, any mode (a solo run too — the solo lane hands every row's flags to the award engine); each one
  // clears at least one line, so never more than the lines cleared. PFIX-B: at least TWO lines each (a piece is 4 cells, a row 10 — a one-line
  // perfect clear can't happen), enough pieces (from an empty well 5 a clear; with an opponent's junk under you one can do it — 2 a clear in
  // BATTLE / SURVIVAL), in a real match
  const pcs = num(r.pc), pcPieces = mode === 'rush' ? 5 : 2;
  if (pcs >= 1 && lines >= 2 * pcs && (r.pn == null || ok.pn >= pcPieces * pcs) && ok.long && ok.pieces) (out.f ||= {}).pc = 1;
  // COMEBACK — comeback: WON a BATTLE (2+ players, the room's winner) after the stack reached the danger zone (dz — the top 5 rows)
  if (mode === 'battle' && n >= 2 && win && game.winner === uid && r.dz === 1) (out.f ||= {}).comeback = 1;
  // THE DROP B add-on (Ben, Nov 13 9:59 pm — "SURVIVED 2:04 · 0 LINES" after 2 minutes away): a SOLO SURVIVAL's time is checked against what its
  // ENGINE really took — the rising rows (results `sd`, from the board's own save): a run can't outlast the row after the next one it took
  // (+ PRISM_T_SLACK_MS for a late save). A time past that (hidden time, a host's own number) → THE SOLO LANE counts the run as EMPTY (no XP, no
  // streak day, no lane count) — a hidden-time run never pays more than a played one. Old results with no `sd` are left alone.
  if (mode === 'survival' && n === 1 && r.sd != null && r.t != null && num(r.t) > survivalCap(num(r.sd))) { out.rejected.push({ uid, board: 'prism-survival', v: num(r.t) }); out.hidden = 1; }
  if (!game.settings || game.settings.mode !== 'rush') return;
  const sc = num(r.sc);
  // (PRISM WRAP — Ben, Nov 30: a SOLO run's score counts on this board too (core/boards.js `both`): its own signed board (prismVerify), the same
  //  bound; still no win, the solo XP cap, and no counted play toward WHO GETS LISTED)
  // (THE HARDENING PASS — B1: THE SERVER TIMES THE RUN — no server start stamp (an old page, /api down at the start) = no record; the run still pays)
  if (typeof r.life !== 'number') { if (sc > 0) out.rejected.push({ uid, board: 'prism-rush', v: sc }); return; }
  if (rushOutOfBounds(game, r)) { out.rejected.push({ uid, board: 'prism-rush', v: sc }); return; }
  if (sc > 0) out.rec['prism-rush'] = sc;
}
/**
 * THE HARDENING PASS — B1 (THE SERVER REVIEW, Dec 12: "#1 on the public board from a solo room in 0.1 s, no play" — every clock was the HOST's):
 * a PRISM board's SERVER-timed life in ms — its last save (`at`: the rules hold it to the server's `now`) − the SERVER's own start stamp
 * (rooms/{CODE}/pst/{match}/{uid}: /api/report { pst } at the board's first save — server-written, write-once) + PST_SLACK_MS (the stamp's
 * trip) | null (no stamp, or a board never saved after it).
 */
export const PST_SLACK_MS = 2000;
export function boardLife(b, t0) {
  const at = num(b && b.at), s = num(t0);
  return s > 0 && at >= s ? at - s + PST_SLACK_MS : null;
}
/** a SCORE RUSH's length in seconds, from the song the host wrote (game.sd) — one song, 30 s … RUSH_MAX_S; `bad` = more than one song or one
 *  longer than the longest there is (a host's own numbers) */
export function rushSec(game) {
  const sd = vals(game && game.sd).map(num);
  return { sec: Math.min(RUSH_MAX_S, Math.max(30, sd.reduce((s, x) => s + x, 0) / 1000 || RUSH_MAX_S)), bad: sd.length > 1 || sd.some(x => !(x > 0) || x > RUSH_MAX_S * 1000) };
}
/** a SCORE RUSH row past THE RUSH BOUND (maxRushLines / maxRushScore — the sim's best runs × the margin) — never a record, never a placing */
export function rushOutOfBounds(game, r) {
  const sc = num(r && r.sc), ln = num(r && r.ln);
  // (THE HARDENING PASS — B1: a row with the SERVER's life is bounded by it alone — never the host's song length; one without (an old page)
  //  keeps the old bound for its PLACE only — prismExtra never records it)
  const { sec, bad } = r && typeof r.life === 'number' ? { sec: Math.min(RUSH_MAX_S, Math.max(0, r.life / 1000)), bad: false } : rushSec(game);
  return bad || sc < 0 || ln < 0 || ln > maxRushLines(sec) || sc > maxRushScore(ln, sec);
}

/**
 * THE BEFORE-LAUNCH PASS — HOST TRUST for PRISM DROP (docs/games/passes/console-fix.md's ranked list, items 1 + 3 — the owner approved them;
 * docs/prism.md "HOST TRUST"). PURE: the room's final `game` + the players' OWN signed boards (rooms/{CODE}/prism/{matchId} — only each player
 * writes theirs, the rules bound every field by the play clock, frozen once out) → { game, bad, capped, voided }:
 * - SCORE RUSH — THE BOARD IS THE SCORE: a row's score + lines = that player's own board (the fresh-eyes review: a cap alone let a host
 *   write a RIVAL's row low; an honest host copies the boards at the end — the score only ever grows).
 * - SCORE RUSH — PAST THE BOUND LOSES THE PLACE (item 3): a row past THE RUSH BOUND (a modified rival's own board can say any number the
 *   rules allow) is ranked with a score of 0 — it loses its win / its placing, not just its record.
 * - BATTLE / SURVIVAL — A LIVE BOARD IS NEVER PUT OUT (item 1): the host put a player out (any place below 1) whose own board still says
 *   `play` and was saved within PRISM_FRESH_MS of that out — an honest director only puts out a board that topped out (`st: 'out'`), went
 *   quiet for OFFLINE_OUT_MS (30 s) or whose phone went offline as long → `bad` (the match is refused). A solo run (one player) is its own host.
 * `game` = the corrected copy the server credits from (the same object when nothing changed); the host's own placings are still checked
 * against the night record on the ORIGINAL (api/report.js).
 */
export const PRISM_FRESH_MS = 10_000;
export function prismVerify(game, boards, stamps = null) {
  const B = boards && typeof boards === 'object' ? boards : {}, T = stamps && typeof stamps === 'object' ? stamps : {};
  const mode = game && game.settings && game.settings.mode, uids = Object.keys((game && game.participants) || {});
  const out = { game, bad: null, capped: [], voided: [] };
  if (!game || game.id !== 'prism') return out;
  // THE HARDENING PASS — B1: every row's AWARD fields (FOUR ON THE FLOOR's best clear + quads, PERFECT CLEAR's count, the pieces, the lines) and
  // its SERVER-timed life come from the player's OWN board (sv.st = [pieces, quads, twists, perfect clears]) + the server's stamp — never the
  // host's final row (a `life` the host wrote is overwritten: always a fresh copy of the results)
  const res = { ...(game.results || {}) }, cl = (v, max) => Math.max(0, Math.min(max, Math.floor(num(v))));
  for (const uid of uids) {
    if (!res[uid] && mode !== 'rush') continue;
    const b = B[uid] || {}, st = (b.sv && Array.isArray(b.sv.st) ? b.sv.st : b.sv && b.sv.st && typeof b.sv.st === 'object' ? vals(b.sv.st) : []);
    res[uid] = { ...(res[uid] || {}), best: typeof b.best === 'string' ? b.best.slice(0, 12) : '', q: cl(st[1], 100_000), pc: cl(st[3], 99), pn: cl(st[0], 100_000), bl: cl(b.ln, 100_000), life: boardLife(b, T[uid]) };
  }
  out.game = { ...game, results: res };
  if (mode === 'rush') {
    // (the fresh-eyes review, H3: the score + lines ARE each player's own board — a host who wrote a rival's row below it no longer wins by it;
    //  a row the host left out is the board's too)
    for (const uid of uids) {
      const had = (game.results || {})[uid], b = B[uid] || {}, own = { sc: Math.max(0, num(b.sc)), ln: Math.max(0, num(b.ln)) };
      let x = res[uid];
      if (!had || num(had.sc) !== own.sc || num(had.ln) !== own.ln) { x = { ...x, sc: own.sc, ln: own.ln }; out.capped.push(uid); }
      if (rushOutOfBounds(out.game, x)) { x = { ...x, sc: 0 }; out.voided.push(uid); }
      res[uid] = x;
    }
    return out;
  }
  if (uids.length < 2) return out;
  for (const [uid, o] of Object.entries(game.out || {})) {
    if (!o || !uids.includes(uid)) continue;
    const b = B[uid];
    if (b && b.st !== 'out' && Number(b.at) > Number(o.at) - PRISM_FRESH_MS) { out.bad = `a live board put out (${uid})`; return out; }
  }
  return out;
}

/** PAY THE WINNER WHO LEAVES (Dec 22) — PURE: BATTLE / SURVIVAL's winner is the last one still playing: a board silent for OFFLINE_OUT_MS (30 s) is put out by
 *  every honest host. A LEAVER named the winner whose own board said nothing for this long before the end (30 s + the end show + a new host taking over)
 *  QUIT — the host gave him a win he did not have. SCORE RUSH: the board's own score is the result, whenever he left. */
export const PRISM_LEFT_WIN_MS = 60_000;
export const prismQuitWin = (game, row, silentMs) => !!(row && row.win) && !(game && game.settings && game.settings.mode === 'rush') && silentMs > PRISM_LEFT_WIN_MS;

function slipExtra(game, uid, out) {
  const r = (game.results || {})[uid] || {};
  const o = (game.out || {})[uid];
  const d = num(r.d) || num(o && o.d);
  if (d <= 0) return;
  const end = (o && o.at) || game.phaseStartAt || 0;
  const sec = Math.max(0, (end - num(game.playStartAt)) / 1000);
  if (!game.playStartAt || d > maxSlipDistance(sec + 3) * 1.05 + 40) { out.rejected.push({ uid, board: 'slip-dist', v: d }); return; }
  out.rec['slip-dist'] = Math.round(d);
}

function gridlockExtra(game, uid, out, row, ctx, win) {
  const r = (game.results || {})[uid] || {};
  const n = Object.keys(game.participants || {}).length;
  if (num(r.el)) out.c.sunk = Math.min(num(r.el), n - 1);
  const mode = game.mode || (game.settings && game.settings.mode) || 'classic';
  if (win && ['classic', 'salvo', 'royale', 'arcade'].includes(mode)) out.c[`w_${mode}`] = 1;
}

/** HIGH STAKES: every round replayed — each bet within the table's limits, each result the bet × the payout. */
function stakesExtra(game, uid, out) {
  let stack = STAKES_START;
  const rounds = Object.keys(game.res || {}).map(Number).sort((a, b) => a - b);
  for (const r of rounds) {
    const x = game.res[r] && game.res[r][uid];
    if (!x) continue;
    const plan = (game.plan || {})[r] || {};
    const okD = ['medium', 'hard'].includes(plan.d);
    const want = x.ok ? x.b * stakesPayout(plan.d, r) : -x.b;
    if (!okD || !Number.isInteger(x.b) || x.b < Math.min(stakesMinBet(stack), stack) || x.b > stack || x.d !== want) {
      out.rejected.push({ uid, board: 'stakes-chips', v: x.d });
      return;
    }
    stack += x.d;
    if (stack <= 0) stack += STAKES_LOAN;
  }
  const L = stakesLedger(game)[uid];
  if (!L) return;
  if (L.net > 0) out.rec['stakes-chips'] = L.net;
  if (L.best > 0) out.rec['stakes-big'] = L.best;
}

/** RUMRUNNER: the whole city replayed from the seed and the books — every price, every trade, every roll of the dice. */
const rumChecked = new WeakMap();
function rumExtra(game, uid, out, row) {
  if (!rumChecked.has(game)) rumChecked.set(game, (() => { try { return rumVerify(game); } catch { return false; } })());
  const R = rumReplay(game, uid, (game.books || {})[uid] || {});
  const f = rumFortune(R.S);
  if (!rumChecked.get(game) || !R.valid || f !== row.nw) { out.rejected.push({ uid, board: 'rum', v: f }); return; }
  const days = game.settings && game.settings.days;
  if (f > 0 && RUM_LENGTHS.includes(days)) out.rec[`rum-f${days}`] = f;
}

// JAYWALK (H3 — THE SOLO BEST): the lanes of a SOLO run the SERVER replayed itself (`game.sv` — api/report.js#jaywalkSolo builds that match
// from the player's proof node: the room's own results are never read) → rec 'jaywalk' (the solo lane maps it to the board jaywalk-solo). A
// run the server refused (`bad`: a forged log, a log ahead of the clock) is named in `rejected` and earns nothing.
// H6A — YOUR BEST ANYWHERE (the owner: his 212-lane match counted for XP but not for his best): a counted MATCH run's lanes raise the SAME
// best — the board keeps its id (`jaywalk-solo`: no data moved; everything a player reads calls it YOUR BEST). THE FOUR CARDS' flags
// (`f`: boom · ufo · airfield · mothership) come from that same replay — never from a room's own results; mothership never from a solo run.
export const JW_FEATS = Object.freeze(['boom', 'ufo', 'airfield', 'mothership']);
function jaywalkExtra(game, uid, out) {
  const r = (game.results || {})[uid] || {};
  if (r.bad) { out.rejected.push({ uid, board: 'jaywalk-solo', v: r.bad }); return; }
  if (game.sv !== 1) return;
  const solo = Object.keys(game.participants || {}).length === 1;
  // (THE ANTI-CHEAT PASS — THE HOLD, FREEFALL FIX C's S3: `hh` = the SERVER's replay found the run too perfect for a human (api/_lib/jaywalk.js
  //  #holdFields — js/games/jaywalk/hold.js) → HELD: the XP is paid; the best, the splits, THE AVERAGE + the cards are not written; named in
  //  `rejected` as 'held' with what /admin's HELD LIST + its RELEASE need — the board, the lanes, the feats the replay earned, solo / match)
  if (r.hh) { out.held = 1; out.rejected.push({ uid, board: 'jaywalk-solo', v: 'held', g: 'jaywalk', f: Math.floor(num(r.l)), ff: String(r.f || '').split(' ').filter(k => JW_FEATS.includes(k) && !(solo && k === 'mothership')).join(' '), so: solo ? 1 : 0, hw: Math.floor(num(r.hw)), hm: Math.floor(num(r.hm)), hmd: Math.floor(num(r.hmd)), ...(r.hf ? { hf: 1 } : {}) }); return; }
  if (num(r.l) > 0) out.rec[solo ? 'jaywalk' : 'jaywalk-solo'] = Math.floor(num(r.l));
  for (const k of String(r.f || '').split(' ')) if (JW_FEATS.includes(k) && !(solo && k === 'mothership')) (out.f ||= {})[k] = 1;
  // (J1 — SPLIT TIMES: the run's splits from the SAME server replay → the player's best splits — core/progress.js#matchStep)
  out.sp = cleanSplits(r.sp);   // (an EMPTY list too: the server's answer then says "no split" — the end card's boxes follow it)
  if (solo) out.av = { 'jaywalk-solo': Math.max(0, Math.floor(num(r.l))) };   // (JT2 — THE BOARD's AVERAGE: a SOLO run's lanes, 0 too — core/progress.js#matchStep counts it only with `sv`)
}

// HIGH RISE (S4A — JAYWALK's rule): the tower of a run the SERVER replayed itself (`game.sv` — api/_lib/highrise.js#highriseSolo builds that
// match from the player's proof node: the room's own results are never read) → rec 'highrise' (the solo lane maps it to the board
// highrise-solo; a counted MATCH run raises the SAME best) = the tower as ONE sort number (floor, then perfects, then the earlier tick).
// A run the server refused (`bad`) is named in `rejected` and earns nothing. THE TWO CARDS' flags (`ft`: reachedClouds · reachedTop) come
// from that same replay — `clouds` (floor 60, one run, any mode) · `top` (floor 200). NOTHING of this is ever written while counting is
// OFF (api/report.js: the switch returns before any credit).
export const HI_FEATS = Object.freeze({ reachedClouds: 'clouds', reachedTop: 'top' });
/** FUN PASS A — a held TWISTED run's /admin row names this "board": no board has it, so a RELEASE writes none (FREEFALL's daily rule) */
export const HR_TWIST_BOARD = 'highrise-twist';
function highriseExtra(game, uid, out) {
  const r = (game.results || {})[uid] || {};
  if (r.bad) { out.rejected.push({ uid, board: 'highrise-solo', v: r.bad }); return; }
  if (game.sv !== 1) return;
  const solo = Object.keys(game.participants || {}).length === 1;
  // (THE ANTI-CHEAT PASS, Nov 29 — THE HOLD, FREEFALL FIX C's S3: `hh` = the SERVER's replay found the run too perfect for a human (api/_lib/
  //  highrise.js#holdFields — js/games/highrise/hold.js) → HELD: the XP is paid; the board row, THE AVERAGE + the cards are not written; named in
  //  `rejected` as 'held' with what /admin's HELD LIST + its RELEASE need — the tower (floor · perfects · tick), the cards' flags, solo / match)
  // (FUN PASS A — THE BOARDS: a TWISTED run (`tw` — the server's own row: api/_lib/highrise.js#serverRow) NEVER counts on TALLEST TOWER — no record,
  //  no week, no AVERAGE, no height card; its XP, the streak + the match's result as ever. Held, its /admin row names NO board (HR_TWIST_BOARD — a
  //  RELEASE writes none) and no card)
  const tw = !!r.tw;
  if (r.hh) { out.held = 1; out.rejected.push({ uid, board: tw ? HR_TWIST_BOARD : 'highrise-solo', v: 'held', g: 'highrise', f: Math.floor(num(r.f)), p: Math.floor(num(r.p)), k: Math.floor(num(r.t)), ms: Math.floor(num(r.s)), ff: tw ? '' : String(r.ft || '').split(' ').filter(k => Object.prototype.hasOwnProperty.call(HI_FEATS, k)).map(k => HI_FEATS[k]).join(' '), so: solo ? 1 : 0, hy: String(r.hy || ''), hn: Math.floor(num(r.hn)), hm: Math.floor(num(r.hm)), ...(tw ? { tw: String(r.tw).slice(0, 8) } : {}) }); return; }
  if (tw) return;
  if (num(r.f) > 0) out.rec[solo ? 'highrise' : 'highrise-solo'] = towerScore(r.f, r.p, r.t);
  for (const k of String(r.ft || '').split(' ')) if (HI_FEATS[k]) (out.f ||= {})[HI_FEATS[k]] = 1;
  // (THE END-BOARD SWITCH-ON, Nov 27 — THE AVERAGE, JAYWALK's JT2 + FREEFALL's: a SOLO run's FLOORS (the floor alone — never the tower's sort
  //  number); core/progress.js#matchStep counts it only with `sv`, into pstats.av/highrise-solo — the last 14 played days, shown from 5 runs)
  if (solo) out.av = { 'highrise-solo': Math.max(0, Math.floor(num(r.f))) };
}

// FREEFALL (F4A — JAYWALK's + HIGH RISE's rule): the floors of a run the SERVER replayed itself (`game.sv` — api/_lib/freefall.js#freefallSolo
// builds that match from the player's proof node: the room's own results are never read) → rec 'freefall' (the solo lane maps it to the board
// freefall-solo; a counted MATCH run — F4B — raises the SAME best). A run the server refused (`bad`) is named in `rejected` and earns
// nothing. THE THREE CARDS' flags (`ft`: reachedHarbor · terminal · reachedBottom) come from that same replay — `harbor` (floor 120, one
// run) · `terminal` (15 floors in a row without a bounce) · `bottom` (floor 200, solo or match). THE AVERAGE (the owner: as JAYWALK's):
// a SOLO run's floors (`av` — a floor-0 run is `empty`: the step skips it, as JAYWALK's lane-0 run). NOTHING of this is ever written while counting is OFF (api/report.js: the switch returns before any credit).
export const FF_FEATS = Object.freeze({ reachedHarbor: 'harbor', terminal: 'terminal', reachedBottom: 'bottom' });
/** FIX C — S3 THE HOLD (the owner, Nov 27: anti-cheat ships with FREEFALL): a judged row TOO PERFECT FOR A HUMAN — a no-bounce run of
 *  `bestRun` floors or more, or fewer than `rate` bounces a floor over `from`+ floors. The sims' bots (tests/freefall-hold.test.mjs —
 *  sloppy · good · great · human, solo + match, 200 seeds each): best no-bounce run ≤ 18, ≥ 0.53 bounces a floor; a script that reads the
 *  tower: 401 floors / 1 bounce at MAX SPIN, a no-bounce run of 76–126 at a human's spin. HELD = the XP is paid (the run was played and
 *  proven), the board row, the AVERAGE and the cards are NOT written — named in `rejected` as 'held' for /admin. */
// (MAGMA A: the lines read the PLAYER's own play — `slam` = the floors an OVERDRIVE smashes through (FREEFALL tuning.js `od.floors`): a row's
//  `od` overdrives take `slam` floors each off the rate's floors, its `sb` bounces of a slam's own landing (the frozen tower's) off its bounces;
//  `br` never counted either (engine.js#pass · #landing). The rate is judged from `from` floors SCORED — what the board would show.)
export const FF_HOLD = Object.freeze({ bestRun: 40, from: 100, rate: 0.3, slam: 5 });
const ffOwn = r => Math.max(1, num(r.f) - FF_HOLD.slam * num(r.od)), ffOwnB = r => Math.max(0, num(r.b) - num(r.sb));
export const ffTooPerfect = r => !!r && (num(r.br) >= FF_HOLD.bestRun || (num(r.f) >= FF_HOLD.from && ffOwnB(r) / ffOwn(r) < FF_HOLD.rate));
/** GO-LIVE — THE HELD LIST's words: which line a held run crossed (the /admin row says it) */
/** GLOW WORDS (DAILY A — api/_lib/glow-run.js#HOLD): why a run was held, for /admin's HELD LIST */
export const glowHoldWhy = r => (r.hy === 'total' ? `${Math.floor(num(r.hm))} WORDS IN 80 S` : r.hy === 'rate' ? `${Math.floor(num(r.hm))} WORDS IN 15 S` : r.hy === 'swipe' ? `${Math.floor(num(r.hm))} SWIPES FASTER THAN A THUMB` : 'HELD');
/** THE SERVER-REVIEW PASS (D3) — THE PASSWORD's + COAST CLEAR's WHY, from the row's own numbers (the lines live in each game's logic.js) */
export const pwHoldWhy = r => `BOTH DOORS IN ${Math.floor(num(r.hm))} ${Math.floor(num(r.hm)) === 1 ? 'GUESS' : 'GUESSES'} (THE LINE: ${Math.floor(num(r.hl))} OR FEWER)`;
export const ccHoldWhy = r => `A CLEAR IN ${(num(r.hm) / 1000).toFixed(1)} S (THE LINE: UNDER ${Math.round(num(r.hl) / 1000)} S)`;
export const ffHoldWhy = r => (num(r.br) >= FF_HOLD.bestRun ? `NO BOUNCE FOR ${Math.floor(num(r.br))} FLOORS (THE LINE: ${FF_HOLD.bestRun})`
  : `${(ffOwnB(r) / ffOwn(r)).toFixed(2)} BOUNCES A FLOOR OVER ${Math.floor(ffOwn(r))} FLOORS (THE LINE: UNDER ${FF_HOLD.rate} FROM ${FF_HOLD.from})`);
/** GO-LIVE — a held run's /admin row (ffheld/{id} — api/_lib/held.js): who, the run's numbers, why, the feats its replay earned (PURE) */
export const heldId = (key, pid) => `${key}_${pid}`.replace(/[.#$[\]/]/g, '-').slice(0, 120);
// (THE JAYWALK ANTI-CHEAT PASS: + `bd` — the board a RELEASE writes (none = FREEFALL's freefall-solo, every row before it) · JAYWALK's rows
//  carry `f` = its LANES, its own measure (hw · hm · hmd — js/games/jaywalk/hold.js) + its own WHY; a FREEFALL row is unchanged)
export const heldNode = ({ key, pid, name, tag = null, r, gid, at, now }) => ({ pid, n: String(name || '?').slice(0, 24), t: tag == null ? null : tag, g: r.g || gid, key, at: Math.min(Number(at) || now, now),
  f: Math.floor(num(r.f)), ff: String(r.ff || ''), so: r.so ? 1 : 0, rec: now,
  // (THE HIGH RISE ANTI-CHEAT PASS: `f` = its FLOORS, `bv` = the tower as the board's ONE sort number — what a RELEASE writes (THE AVERAGE takes `f`) —
  //  its own measure (hy · hn · hm — js/games/highrise/hold.js) + WHY; a held DAILY day's row names no board: a RELEASE writes none, FREEFALL's rule)
  ...(r.g === 'highrise' ? { bd: r.board || 'highrise-solo', bv: towerScore(r.f, r.p, r.k), p: Math.floor(num(r.p)), ms: Math.floor(num(r.ms)), hy: String(r.hy || ''), hn: Math.floor(num(r.hn)), hm: Math.floor(num(r.hm)), why: hrHoldWhy(r), ...(r.board === 'highrise-daily' ? { dy: 1 } : {}), ...(r.tw ? { tw: String(r.tw).slice(0, 8) } : {}) }
    : r.g === 'jaywalk' ? { bd: r.board || 'jaywalk-solo', hw: Math.floor(num(r.hw)), hm: Math.floor(num(r.hm)), hmd: Math.floor(num(r.hmd)), why: jwHoldWhy({ w: num(r.hw), m: num(r.hm), md: num(r.hmd), far: !!r.hf, l: Math.floor(num(r.f)) }) }
    : r.g === 'sideways' ? { bd: r.board || SW_BOARD, p: Math.floor(num(r.p)), ...swSigFields(r), why: swHoldWhy({ c: num(r.f), p: num(r.p), sg: r.sg, a: r.sa, w: r.sw }), ...(r.board === 'sideways-daily' ? { dy: 1 } : {}) }   // (SIDEWAYS P4A: `f` = its CORNERS · THE SIDEWAYS DAILY A: a held DAILY try — its board is no board: a RELEASE writes none, FREEFALL's rule)
    : r.g === 'botblitz' ? { bd: r.board || BB_BOARD, tk: Math.floor(num(r.t)), hd: String(r.hd || ''), why: bbHoldWhy(r) }   // (BOT BLITZ P4A: `f` = its SCORE)
    : r.g === 'glow' ? { bd: 'glow-daily', dy: 1, nw: Math.floor(num(r.n)), hy: String(r.hy || ''), hm: Math.floor(num(r.hm)), why: glowHoldWhy(r) }
    // (THE SERVER-REVIEW PASS — D3: THE PASSWORD's + COAST CLEAR's held DAY — a daily: no board, a RELEASE writes none; `f` = the guesses in all /
    //  the clear's whole seconds, `hm` its measure, `hl` the line it crossed)
    : r.g === 'password' || r.g === 'coastclear' ? { bd: `${r.g}-daily`, dy: 1, hm: Math.floor(num(r.hm)), hl: Math.floor(num(r.hl)), why: r.g === 'password' ? pwHoldWhy(r) : ccHoldWhy(r) }   // (GLOW WORDS DAILY A: `f` = its POINTS — a daily: no board, a RELEASE writes none)
    : { b: Math.floor(num(r.b)), br: Math.floor(num(r.br)), ...(r.od ? { od: Math.floor(num(r.od)) } : {}), ...(r.sb ? { sb: Math.floor(num(r.sb)) } : {}), why: ffHoldWhy(r), ...(r.board === 'freefall-daily' ? { bd: 'freefall-daily', dy: 1 } : {}) }) });   // (FREEFALL DAILY A: a held DAILY try — its board is no board: a RELEASE writes none)
// SIDEWAYS (P4A — FREEFALL's rule: the CORNERS of a run the SERVER replayed itself — `game.sv`, api/_lib/sideways.js#sidewaysSolo — → rec
// 'sideways-v7' (P6 — a `both` board: the solo lane keeps the id) + THE AVERAGE; a refused run (`bad`) is named in `rejected`, earns nothing).
/** THE HOLD (FREEFALL FIX C's S3 — the owner's anti-cheat ships with the game): a judged run TOO LONG FOR A HUMAN — `corners`+ corners in one
 *  run. FIX A (the review's M1 — the owner, Dec 9): the "50 % PERFECT from 30 corners" clause is GONE — it was set on bots that hold the
 *  MIDDLE of the road; a real strong thumb drives the INSIDE line, which is what PERFECT rewards (the P6B fast thumb's MEDIAN share is 47 %:
 *  it held 28 % of that driver's runs, the owner's own 18 / 36 among them) while 37 % of 15-minute script runs passed it. The script's own
 *  signature (ACE-AGREE / ACE-WANT — js/games/sideways/signature.js) is LOGGED on every judged run of 40+ corners for a week (swsig/ —
 *  /admin's SIDEWAYS SIGNATURES), never enforced yet. A held SIDEWAYS row never moves a match's win (HELD_KEEPS_WIN).
 *  HELD = the XP is paid; the board row + the AVERAGE are not written — named in `rejected` as 'held' for /admin's HELD LIST. */
export const SW_HOLD = Object.freeze({ corners: 600 });
export const swTooPerfect = r => !!r && num(r.c) >= SW_HOLD.corners;
// (a row held under the old clause keeps the WHY it was given — ffheld/{id}.why; a new one names only the line it crossed)
export const swHoldWhy = ({ c, sg, a, w }) => (sg && num(c) < SW_HOLD.corners
  ? `THE SCRIPT'S SIGNATURE: ACE-AGREE ${Math.round(num(a) / 10)} % · ACE-WANT ${Math.round(num(w) / 10)} % (THE LINE: ${SIG.agree / 10} % / ${SIG.want / 10} %)`
  : `${Math.floor(num(c))} CORNERS IN ONE RUN (THE LINE: ${SW_HOLD.corners})`);
/** THE HOLD + THE CAP (B3 — the owner, Dec 16): the judge's row carries `sg` when THE SIGNATURE flagged it (api/_lib/sideways.js#sigMark) */
export const swSigHeld = r => !!r && num(r.sg) === 1;
/** … the held row's signature numbers (/admin's row + WHY): `sg` · `sa` ACE-AGREE ‰ · `sw` ACE-WANT ‰ (none when the length line held it) */
export const swSigFields = r => (swSigHeld(r) ? { sg: 1, sa: Math.floor(num(r.sa)), sw: Math.floor(num(r.sw)) } : {});
/** FIX A (M1 — the owner, Dec 9): the games whose HELD row KEEPS a match win it took (the replay's order stands; heldWinners + passNight never
 *  move it): SIDEWAYS — its hold is a length line only (600+ corners — a match ends at 4:00, ≈ 120 corners for the ace), never "too good" */
export const HELD_KEEPS_WIN = Object.freeze(['sideways']);
/** SIDEWAYS P6 — A FRESH BOARD: only a run on THE CURRENT rule set ranks (v7 — `sideways-v7`; the old `sideways-solo` is RETIRED). A run the judge
 *  replayed on an OLDER set (the row's `old` — api/_lib/sideways.js#serverRow: a phone still on the old deploy) keeps its XP + streak day, no board */
export { BB_BOARD };
export const SW_BOARD = SW_BOARD_ID;   // (THE OLD BOARD BACK — Dec 18: ONE name, js/games/sideways/lines.js#BOARD = `sideways-v13` — v13 + v14 on one board)   // (v14's line: ONE FRESH BOARD; `sideways-v13` RETIRED)   // (v13 — ONE FRESH BOARD: rule set v13's; `sideways-v12` RETIRED · THE LATE GAME — ONE FRESH BOARD: rule set v12's; `sideways-v11` RETIRED · 7B — ONE FRESH BOARD: rule set v11's; `sideways-v7` RETIRED)
/** BOT BLITZ (P4A — SIDEWAYS's rule): the SCORE of a run the SERVER replayed itself (`game.sv` — api/_lib/botblitz.js) → its one board (`both`: a solo run keeps the id).
 *  THE HOLD (`hd`: 'late' · 'high' · 'long') = the XP is paid, the board row waits on THE HELD LIST; a refused run (`bad`) is named and earns nothing */
export const bbHoldWhy = r => (r.hd === 'late' ? 'SENT LONG AFTER THE RUN ENDED' : r.hd === 'long' ? `A RUN OF ${Math.floor(num(r.t) / 3600)} MINUTES (THE LINE: ${BB_HOLD.ticks / 3600})` : `A SCORE OF ${bbNum(r.f)} (THE LINE: ${bbNum(BB_HOLD.score)})`);
/** COAST CLEAR ANY TIME: no board, no records, no cards — the level's private best (`cb`, core/level-best.js) + both clocks (`ct`: [the phone's ms, the server's ms]) */
function ccsoloExtra(game, uid, out) {
  const r = (game.results || {})[uid] || {}, L = Object.hasOwn(CC_LEVELS, String(r.lv)) ? CC_LEVELS[r.lv] : null;
  if (r.bad) { out.rejected.push({ uid, board: 'ccsolo', v: r.bad }); return; }
  if (game.sv !== 1 || !L) return;
  out.cb = { k: L.k, lv: r.lv, s: r.o === 'clear' ? num(r.s) : null }; out.ct = [num(r.t), num(r.w)];
}
/** GLOW WORDS ANY TIME: no board, no records, no cards. Alone: the private best (`gb`, core/level-best.js — a HELD run is paid and sets none) */
function glowanyExtra(game, uid, out) {
  const r = (game.results || {})[uid] || {};
  if (r.bad) { out.rejected.push({ uid, board: 'glowany', v: r.bad }); return; }
  if (game.sv === 1 && Object.keys(game.participants || {}).length === 1) out.gb = { p: num(r.p), n: num(r.n), ...(r.hh ? { hh: 1 } : {}) };
}
function botblitzExtra(game, uid, out) {
  const r = (game.results || {})[uid] || {};
  if (r.bad) { out.rejected.push({ uid, board: BB_BOARD, v: r.bad }); return; }
  if (game.sv !== 1) return;
  if (r.hd) { out.held = 1; out.rejected.push({ uid, board: BB_BOARD, v: 'held', g: 'botblitz', f: Math.floor(num(r.s)), t: Math.floor(num(r.t)), hd: String(r.hd), ff: '', so: 1 }); return; }
  if (num(r.s) > 0) out.rec[BB_BOARD] = Math.floor(num(r.s));
}
function sidewaysExtra(game, uid, out) {
  const r = (game.results || {})[uid] || {};
  if (r.bad) { out.rejected.push({ uid, board: SW_BOARD, v: r.bad }); return; }
  if (game.sv !== 1) return;
  const solo = Object.keys(game.participants || {}).length === 1;
  if (r.old) return;
  // (THE HOLD + THE CAP — B3: THE SIGNATURE HOLDS too — `held: 'sig'` = a run too much like the script: its match win MOVES (THE HELD WINNER,
  //  FREEFALL · JAYWALK · HIGH RISE's rule); the length line alone keeps HELD_KEEPS_WIN's)
  // (THE CARDS PASS: a held row keeps the feats its replay earned — `ff` — a RELEASE awards them, FREEFALL's way)
  if (swTooPerfect(r) || swSigHeld(r)) { out.held = swSigHeld(r) ? 'sig' : 1; out.rejected.push({ uid, board: SW_BOARD, v: 'held', g: 'sideways', f: Math.floor(num(r.c)), p: Math.floor(num(r.p)), ff: swFeatWords(r.ft).join(' '), so: solo ? 1 : 0, ...swSigFields(r) }); return; }
  if (num(r.c) > 0) out.rec[SW_BOARD] = Math.floor(num(r.c));
  // THE CARDS PASS (Dec 18 — docs/sideways.md "THE CARDS"): the cards' flags from the SAME replay (`ft` — feats.js: goldrush · shakedown · endofline)
  for (const k of swFeatWords(r.ft)) (out.f ||= {})[k] = 1;
  if (solo) out.av = { [SW_BOARD]: Math.max(0, Math.floor(num(r.c))) };
}
function freefallExtra(game, uid, out) {
  const r = (game.results || {})[uid] || {};
  if (r.bad) { out.rejected.push({ uid, board: 'freefall-solo', v: r.bad }); return; }
  if (game.sv !== 1) return;
  const solo = Object.keys(game.participants || {}).length === 1;
  // (GO-LIVE: the held row keeps what a RELEASE needs — the feats its replay earned + solo / match — ffheld/ via api/_lib/held.js)
  if (ffTooPerfect(r)) { out.held = 1; out.rejected.push({ uid, board: 'freefall-solo', v: 'held', f: Math.floor(num(r.f)), b: Math.floor(num(r.b)), br: Math.floor(num(r.br)), ...(r.od ? { od: Math.floor(num(r.od)) } : {}), ...(r.sb ? { sb: Math.floor(num(r.sb)) } : {}), ff: String(r.ft || '').split(' ').filter(k => Object.prototype.hasOwnProperty.call(FF_FEATS, k)).map(k => FF_FEATS[k]).join(' '), so: solo ? 1 : 0 }); return; }
  if (num(r.f) > 0) out.rec[solo ? 'freefall' : 'freefall-solo'] = Math.floor(num(r.f));
  for (const k of String(r.ft || '').split(' ')) if (Object.prototype.hasOwnProperty.call(FF_FEATS, k)) (out.f ||= {})[FF_FEATS[k]] = 1;
  if (solo) out.av = { 'freefall-solo': Math.max(0, Math.floor(num(r.f))) };
}

/**
 * FREEFALL LONE ROOM (the owner, Dec 2 — docs/freefall.md TRUSTED SCORING "A RUN ALONE IN A ROOM"): a proof game's MATCH where only ONE player
 * really played (the replay saw only them move — api/report.js's REAL PLAYER COUNT < 2) is paid as a solo run (api/report.js#asSoloRow: no win,
 * no placing, no night). Its PROVEN run keeps what a SOLO CARTRIDGE run of that game would earn — the per-run board, THE AVERAGE, the cards its
 * replay earned (+ JAYWALK's splits) — never a match-only thing (`drop`: JAYWALK's mothership, a match card a solo run never earns). An explicit
 * list: every other game's lone room keeps the bare solo row. A HELD / refused run has no `sv` → nothing here (THE HOLD keeps it, ffheld/).
 * → the fields to lay over the solo row, or null (PURE — tests/lone-room.test.mjs)
 */
export const LONE_RUN = Object.freeze({
  freefall: Object.freeze({ board: 'freefall-solo', av: r => Math.max(0, Math.floor(num(r.f))) }),
  sideways: Object.freeze({ board: SW_BOARD, av: r => Math.max(0, Math.floor(num(r.c))) }),
  // (Group 2: JAYWALK + HIGH RISE's lone room dropped their per-run best the SAME way — the one asSoloRow — so the same rule; nothing else of theirs is match-only but the mothership)
  highrise: Object.freeze({ board: 'highrise-solo', av: r => Math.max(0, Math.floor(num(r.f))) }),   // (THE AVERAGE = the floors, never the tower's sort number)
  jaywalk: Object.freeze({ board: 'jaywalk-solo', av: r => Math.max(0, Math.floor(num(r.l))), drop: Object.freeze(['mothership']) }),
});
export function loneExtras(gid, row, result) {
  const L = LONE_RUN[gid];
  if (!L || !row || row.sv !== 1 || !result || result.bad || result.tw) return null;   // (FUN PASS A: a TWISTED run never credits its game's per-run board)
  const out = { lr: 1, rec: {}, av: { [L.board]: L.av(result) } };
  const v = row.rec && row.rec[L.board];
  if (v != null) out.rec[L.board] = v;
  for (const k of Object.keys(row.f || {})) if (!(L.drop || []).includes(k)) (out.f ||= {})[k] = 1;
  if (Array.isArray(row.sp)) out.sp = row.sp;
  return out;
}
/**
 * DAILY RUNS COUNT ON THE BOARDS (the owner, Dec 7 — docs/games/plan.md): a COUNTED daily try's per-run board credit, from the SERVER's judge of
 * that try (FREEFALL legs.js#judgeTry `{ f, ft }` · HIGH RISE held.js#judgeHeld `{ f, p, k, ft }` · JAYWALK jaywalk-tries.js#scoreTry `{ l, f }`)
 * → { b, v, a, ft } for core/progress.js#dailyRunStep — the board a SOLO run of that game writes (LONE_RUN's), its value, THE AVERAGE's value, the
 * cards' words — or null: a refused (`bad`) / HELD (`hh`) try, a 0 run (nothing played — the solo lane's EMPTY run), a game with no such board.
 * JAYWALK's mothership stays (the daily is a CAPPED run — DAILY B's rule: api/_lib/jaywalk-credit.js). PURE.
 */
const DAILY_RUN = Object.freeze({
  freefall: r => ({ v: Math.floor(num(r.f)), ft: String(r.ft || '').split(' ').filter(k => Object.values(FF_FEATS).includes(k)).join(' ') }),
  highrise: r => ({ v: towerScore(r.f, r.p, r.k), a: Math.floor(num(r.f)), ft: String(r.ft || '').split(' ').filter(k => Object.prototype.hasOwnProperty.call(HI_FEATS, k)).map(k => HI_FEATS[k]).join(' ') }),
  jaywalk: r => ({ v: Math.floor(num(r.l)), ft: String(r.f || '').split(' ').filter(k => JW_FEATS.includes(k)).join(' ') }),
  sideways: r => ({ v: Math.floor(num(r.c)), ft: swFeatWords(r.ft).join(' ') }),   // (THE SIDEWAYS DAILY A — js/games/sideways/daily.js#judgeTry `{ c, p, ft? }`: its CORNERS on sideways-v13 · THE CARDS PASS: the try's feats)
});
export const DAILY_RUN_GAMES = Object.freeze(Object.keys(DAILY_RUN));
export function dailyRun(gid, r, day = null) {
  const D = DAILY_RUN[gid], L = LONE_RUN[gid];
  if (!D || !L || !r || r.bad || r.hh) return null;
  // (FUN PASS A — THE BOARDS: a TWISTED day's run (HIGH RISE from TWIST_DAY — the DAY says it, whatever the run row carries) never credits TALLEST TOWER;
  //  the daily's own board, points + ticket count it as ever)
  if (gid === 'highrise' && (r.tw || hrDayTwist(day))) return null;
  const a = Math.max(0, Math.floor(num(L.av(r))));
  if (!(a > 0)) return null;
  const x = D(r);
  return { b: L.board, v: x.v, a: x.a == null ? a : x.a, ft: x.ft };
}

/** the same rule for a HELD run of a lone room (THE HOLD still applies): its /admin row is a SOLO run's — a RELEASE writes the average + the
 *  counted play as for a solo run, never a match-only card (PURE) */
export function loneHeld(gid, r) {
  const L = LONE_RUN[gid];
  if (!L || !r || r.v !== 'held') return r;
  return { ...r, so: 1, ff: String(r.ff || '').split(' ').filter(k => k && !(L.drop || []).includes(k)).join(' ') };
}

const EXTRA = { borderline: () => {} /* (no leaderboard, no records, no cards: the owner) */, ccsolo: ccsoloExtra, glowany: glowanyExtra, botblitz: botblitzExtra, sideways: sidewaysExtra, freefall: freefallExtra, highrise: highriseExtra, jaywalk: jaywalkExtra, cipher: cipherExtra, signal: signalExtra, overclock: overclockExtra, bluff: bluffExtra, pulse: pulseExtra, golf: golfExtra, agent: agentExtra, prism: prismExtra, slip: slipExtra, gridlock: gridlockExtra, stakes: stakesExtra, rum: rumExtra };
/** THE FIX PASS — M1: does a game have its report extract? (a missed EXTRA threw on every report — tests/proof-lists.test.mjs) */
export const hasExtra = id => Object.prototype.hasOwnProperty.call(EXTRA, id);

/** Is this a finished match we can count? (null = yes, else the reason) */
// THE SOLO LANE (SHELL 2.0 B1 — D3): the cartridges a room of ONE may count (their meta's SOLO — the same flag the console starts them by)
export const SOLO_OK = Object.freeze({ overclock: ocMeta.SOLO === true, prism: prismMeta.SOLO === true, jaywalk: jwMeta.SOLO === true, highrise: hiMeta.SOLO === true, freefall: ffMeta.SOLO === true, sideways: swMeta.SOLO === true, botblitz: bbMeta.SOLO === true, ccsolo: ccMeta.SOLO === true, glowany: gwMeta.SOLO === true });
/** JAYWALK H3 — THE QUICK SOLO RUNS: the games whose SOLO runs last seconds and restart at once (HOP AGAIN — every run its own match + report).
 *  THE 45 s GAP (api/_lib/stats.js — "one match per player per 45 s", the forged-room win farm's stop) does not hold their solo rows back: a
 *  solo run is never a win, pays XP only for the day's first SOLO_DAY_XP runs, and its record is the server's own replay. Their ROOM matches
 *  keep the gap like every game. */
export const QUICK_SOLO = Object.freeze({ jaywalk: true, highrise: true, freefall: true, sideways: true, botblitz: true, ccsolo: true, glowany: true });   // (HIGH RISE S4A: XP + the streak by JAYWALK's rules — the owner, Nov 19)
/** a solo match's records go to the game's SOLO board (`<board>-solo` — core/boards.js), never the multiplayer one; none → dropped */
export const soloBoard = b => { const d = boardDef(b); if (d && d.both) return b; return boardDef(`${b}-solo`) ? `${b}-solo` : null; };   // (CITY PART 1: a `both` board takes the solo run itself — OVERCLOCK's BEST QUICK RUN)
export function unreportable(game) {
  if (!game || typeof game !== 'object') return 'no match';
  if (!STANDINGS[game.id]) return 'unknown game';
  if (game.phase !== 'final') return 'not finished';
  const np = Object.keys(game.participants || {}).length;
  if (np < 1 || (np < 2 && !SOLO_OK[game.id])) return 'too few players';   // (SHELL 2.0 B1 — THE SOLO LANE: one player, a SOLO cartridge)
  return null;
}

// THE CARD PASS — B1 (OVERCLOCK's FABLE REVIEW): AN EMPTY SOLO RUN NEVER COUNTS — a room of one that answered nothing and scored nothing (a
// phone left on the table) pays no solo XP, no streak day, no solo-lane count (core/progress.js#matchStep skips it: 'empty'). It counts
// with ≥ 1 answered part (a right part: `ok`) or a total > 0. PURE (the tests).
const SOLO_PLAYED = {
  overclock: (game, uid) => vals(game.results).some(rr => { const x = rr && rr[uid]; return !!x && (num(x.ok) > 0 || num(x.pts) > 0); }),
  prism: (game, uid) => { const r = (game.results || {})[uid] || {}; return num(r.sc) > 0 || num(r.ln) > 0; },
  jaywalk: (game, uid) => num(((game.results || {})[uid] || {}).l) > 0,   // (a lane reached: a phone left on the table never counts)
  highrise: (game, uid) => num(((game.results || {})[uid] || {}).f) > 0,
  ccsolo: (game, uid) => ccPlayed((game.results || {})[uid]),   // (a CLEAR, or a CAUGHT run of 20 s + 10 digs that opened something)
  glowany: (game, uid) => gwPlayed((game.results || {})[uid]),   // (three good words)
  botblitz: (game, uid) => bbPlayed((game.results || {})[uid]),   // (P4A: a thumb steered it — an army nobody steers marches + scores too)
  sideways: (game, uid) => swPlayed((game.results || {})[uid]),   // (FIX A — M2: 2+ corners AND 4+ input changes — a car nobody steers clears its first corner)
  freefall: (game, uid) => num(((game.results || {})[uid] || {}).f) > 0,   // (a floor passed: an EMPTY log — the darkness's own end at floor 0 — never counts)   // (a floor landed: an EMPTY log — THE FUSE's own end — never counts)
};
// (PD-2 — PRISM DROP's solo SURVIVAL: the standings' score is the SECONDS SURVIVED, which a phone on the table earns too (the pieces fall + lock
//  by themselves) — so PRISM's own check decides alone: points or lines (a solo SCORE RUSH's score IS its points — the same answer))
const SOLO_PLAYED_ONLY = new Set(['prism', 'sideways', 'botblitz', 'ccsolo', 'glowany']);   // (FIX A — M2: SIDEWAYS's score is its corners, which an unsteered car earns too (1) — its own check decides alone)
export function soloEmpty(game, uid, row = {}) {
  const f = SOLO_PLAYED[game && game.id];
  if (f && SOLO_PLAYED_ONLY.has(game.id)) return !f(game, uid);
  return !(num(row.score) > 0 || (f ? f(game, uid) : false));
}

/**
 * THE PROOF PASS — A VERIFIED SOLO RUN IS A COUNTED PLAY (the owner, Nov 20: a friend's account played JAYWALK solo for two days and never
 * appeared on THE BOARD): the games whose runs THE SERVER REPLAYS ITSELF from the player's proof node (api/report.js#PROOF_GAMES — JAYWALK's
 * verifyNode, HIGH RISE's judge; pinned equal by tests/proof-solo.test.mjs). A row of such a match the server built (`game.sv`) and did NOT
 * refuse (`bad`) carries `sv: 1` — core/progress.js#matchStep counts a SOLO run toward WHO GETS LISTED only with it. (THE DROP + JAYWALK's
 * daily are dailies: a counted daily finish was a counted play already — dailyStep.) Never a row from a room's own game blob: for these
 * ids api/report.js builds the match itself, on every path.
 */
export { VERIFIED_SOLO };   // (the list lives in core/proof.js — PURE, no imports: core/board-fill.js reads it too)
export function extractMatch(game, ctx = {}) {
  const why = unreportable(game);
  if (why) throw new Error(why);
  const rows = STANDINGS[game.id](game);
  const n = Object.keys(game.participants || {}).length;
  const firsts = rows.filter(r => r.rank === 1).length;
  const solo = n === 1;   // (THE SOLO LANE: no win, no placing, no night points — the streak + a small capped XP; the records on the solo boards)
  const out = { gid: game.id, n, solo, mode: game.mode || (game.settings && game.settings.mode) || null, rows: {}, rejected: [] }, held = [];
  for (const row of rows) {
    if (!game.participants[row.uid]) continue;
    // a win is a first place that isn't shared by the whole table (a total deadlock is nobody's win)
    const win = !solo && row.rank === 1 && firsts < n;
    const o = { rank: row.rank, win, c: { p: 1, ...(win ? { w: 1 } : {}) }, rec: {}, rejected: out.rejected };
    EXTRA[game.id](game, row.uid, o, row, ctx, win);
    if (solo && (soloEmpty(game, row.uid, row) || o.hidden)) o.empty = 1;   // (B1: nothing answered, nothing scored → never counted; THE DROP B: a solo SURVIVAL's time past its rows — hidden time — neither)
    // (FREEFALL FIX C — THE HOLD: a HELD row is no win on the wins board and no verified play toward THE BOARD's listing — the XP stands)
    if (o.held && (o.held === 'sig' || !HELD_KEEPS_WIN.includes(game.id))) { o.win = false; delete o.c.w; held.push(row.uid); }   // (FIX A: a held SIDEWAYS row keeps its win — HELD_KEEPS_WIN; THE HOLD + THE CAP: a SIGNATURE hold never does)
    if (game.sv === 1 && VERIFIED_SOLO.includes(game.id) && !((game.results || {})[row.uid] || {}).bad && !o.empty && !o.held) o.sv = 1;
    delete o.held;   // (THE PROOF PASS: the server's own replay, not refused)
    delete o.hidden;
    if (solo) { o.solo = true; const rec = {}; for (const [b, v] of Object.entries(o.rec)) { const sb = soloBoard(b); if (sb) rec[sb] = v; } o.rec = rec; }
    delete o.rejected;
    out.rows[row.uid] = o;
  }
  const w = solo ? [] : heldWinners(out.rows, held, game.results || {});
  if (w.length) { for (const u of w) { const o = out.rows[u]; o.rank = 1; o.win = true; o.c.w = 1; } out.hw = { w, h: held }; }
  return out;
}
/**
 * THE HELD WINNER (the owner, Nov 30 — FREEFALL WRAP; FREEFALL · JAYWALK · HIGH RISE, the one rule): a HELD run never takes a match's win — it
 * goes to the best NON-held run in the replay's order (a refused run is no run), credited AS IF FIRST (rank 1: the wins board, the win XP; the
 * night's points + Call the Winner: api/_lib/held.js#passNight). Only when the held runs kept EVERY first place: an honest first is untouched
 * (a held 2nd changes nothing). A full tie stays a draw; the honest runs all tied with each other (two or more) = a draw among them; nobody
 * honest = nobody wins. The held row keeps its own rank + XP. → the uids that take the win ([] = nothing changes) (PURE)
 */
export function heldWinners(rows, held, results) {
  const all = Object.keys(rows), H = new Set(held);
  if (!H.size || all.every(u => rows[u].rank === 1) || all.some(u => rows[u].rank === 1 && !H.has(u))) return [];
  const honest = all.filter(u => !H.has(u) && !(results[u] || {}).bad), best = Math.min(...honest.map(u => rows[u].rank)), top = honest.filter(u => rows[u].rank === best);
  return top.length > 1 && top.length === honest.length ? [] : top;
}
