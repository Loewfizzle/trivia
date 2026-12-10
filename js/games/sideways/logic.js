// SIDEWAYS — THE RUN's WORDS, SEEDS + SCORING (P4A — docs/sideways.md "THE GAME"; FREEFALL's logic.js is the pattern). PURE: no DOM, no
// clock, no server — the stage, the end screen, the share card, the director, the server's judge all read it.
import { hashString } from '../../core/rng.js';

/** THE END's WORDS — one table (the stage, the end screen, the share card) */
export const END_WORDS = Object.freeze({
  out: 'OFF THE ROAD',
  car: 'HIT A CAR',        // (P4C — TRAFFIC: your box touched a car's)
  jump: 'MISSED THE JUMP', // (7A — over the broken edge without the ramp)
  cop: 'BUSTED',           // (7B — THE COP CHASE: he caught you)
  cap: 'OFF THE CHARTS',   // (THE CEILING — 30:00 of driving: no bot reaches it)
});
/** a cause → its words ('' = none / unknown — never an inherited key) */
export const endWords = c => (typeof c === 'string' && Object.prototype.hasOwnProperty.call(END_WORDS, c) ? END_WORDS[c] : '');
/** an OUT's cause from the engine's K.why (engine.js#WHY_*): 1 'car' · 2 'jump' (7A) · 3 'cop' (7B — BUSTED) · else 'out' (off the road) — ONE place */
export const causeOf = why => (why === 1 ? 'car' : why === 2 ? 'jump' : why === 3 ? 'cop' : 'out');

/**
 * THE SEED IS PICKED AFTER GO (JAYWALK's + HIGH RISE's + FREEFALL's way): hash(room code + matchId + a SERVER time the rules enforce). PURE —
 * the phone and the server derive the same seed; the course hashes a string seed itself (course.js#seedOf). Nobody can shop for a road:
 * the title's road is a stand-in, the run's own is laid behind THE DIP once the GO is answered.
 */
export const seedOf = (code, matchId, go) => `s${hashString(`${code}:${matchId}:${go}`).toString(36)}${hashString(`sw:${go}:${matchId}:${code}`).toString(36)}`;

/** THE RANKING (P4B — the owner): CORNERS first; equal corners → the EARLIER TICK THAT REACHED THAT COUNT (a match row's `t`); still equal
 *  = a DRAW. The perfects are SHOWN, never ranked (P4A ranked them second — the owner's match rule replaced it). (a < 0 = a is ahead) */
export const rankCompare = (a, b) => (b.corners - a.corners) || (a.tick - b.tick);
/** rows { uid, corners, perfects, tick } → [{ uid, rank, corners, perfects, tick }] (a shared place on a full tie) */
export function standings(rows) {
  const n = v => { const x = Number(v); return Number.isFinite(x) ? x : 0; };
  const list = (rows || []).map(r => ({ uid: r.uid, corners: n(r.corners), perfects: n(r.perfects), tick: n(r.tick) }));
  list.sort((a, b) => rankCompare(a, b) || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0));
  let rank = 0;
  return list.map((r, i) => {
    if (!i || rankCompare(list[i - 1], r) !== 0) rank = i + 1;
    return { uid: r.uid, rank, corners: r.corners, perfects: r.perfects, tick: r.tick };
  });
}
/** a GAME's standings (the console's podium + the server's report — core/match-report.js): its results { uid: { c: corners, p: perfects,
 *  t: the out tick } } → [{ uid, rank, score (= the corners), corners, perfects, tick }] for every participant (no row = no run) */
export function gameStandings(game) {
  const res = (game && game.results) || {};
  return standings(Object.keys((game && game.participants) || {}).map(uid => { const r = res[uid] || {}; return { uid, corners: r.c, perfects: r.p, tick: r.t }; })).map(r => ({ ...r, score: r.corners }));
}
/** one player = SOLO (4A) · a room of 2 – 8 = THE MATCH (4B) */
export const modeOf = participants => (Object.keys(participants || {}).length === 1 ? 'solo' : 'match');
/** "22 PERFECTS" · "1 PERFECT" — THE END SCREEN's small line + THE SHARE CARD's gold one */
export const perfectsLine = n => { const v = Math.max(0, Math.floor(Number(n) || 0)); return `${v.toLocaleString('en-US')} PERFECT${v === 1 ? '' : 'S'}`; };
/**
 * A SEAT IS NOT A PLAY (FIX A — the review's M2; the owner, Dec 9): a run is PLAYED only when the judge saw a THUMB — `corners`+ corners AND
 * `moves`+ input changes in the replay (a row's `c` + `m`: api/_lib/sideways.js#serverRow · director.js#matchRow). A car nobody steers clears
 * its first corner on every seed (the gentle opening carries it) and is out at 3.4 s — 1 corner, 0 changes: never a play, solo or match. The
 * probes (300 seeds a bot): the first-timer / decent / great bots PLAYED in 100 % (fewest corners 2, fewest changes 15). PURE.
 */
export const SW_PLAYED = Object.freeze({ corners: 2, moves: 4 });
const whole = v => { const x = Math.floor(Number(v)); return Number.isFinite(x) ? x : 0; };
export const swPlayed = r => !!r && !r.bad && whole(r.c) >= SW_PLAYED.corners && whole(r.m) >= SW_PLAYED.moves;
