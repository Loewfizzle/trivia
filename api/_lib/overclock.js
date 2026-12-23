// OVERCLOCK — THE SERVER HALF OF THE SOLO PROOF (OC10 — THE SERVER GRADES OVERCLOCK SOLO; docs/overclock.md "OC10"). NOT a function (the 8 stay
// 8) and PURE: it never imports fb.js (THE UNIT JOB INSTALLS NOTHING — tests/overclock-oc10.test.mjs runs it in Node). It runs the SAME modules
// the phone runs (js/games/overclock/proof.js#judgeOcSolo → challenges.js#generate + grade.js#gradeProof + logic.js#computeResults) over the
// player's OWN proof node (rooms/{CODE}/ocs/{matchId}/{uid}) with this deployment's own pools (oc-banks.js — the files the phones fetch).
// FREEFALL's freefallSolo is the shape: a SOLO run as a match the report can read, built ONLY from the server's judge — never from the room's
// game.results (the host — the player — wrote those), never from a phone's claim. `sv` marks it: only such a run is A COUNTED PLAY.
import { judgeOcSolo } from '../../js/games/overclock/proof.js';
import { ocBank, ocWords } from './oc-banks.js';

/** the server's own judge of one solo run (the pools + the word lists of this deployment) */
export function judgeRun({ code, matchId, uid, node, ps = null, now = 0, nightAt = 0 } = {}) {
  const W = ocWords();
  return judgeOcSolo({ code, matchId, uid, node, ps, bank: ocBank, answersFor: W.answersFor, isValid: W.isValid, now, nightAt });
}

/** why a refused run is not counted, for its end screen (js/games/overclock/solo-end.js#NOT_COUNTED): a leaf that never came · an item of another
 *  build's pool · anything else (OC SOLO — BUG HUNT, Dec 22) */
export const whyCode = why => (/has no leaf|^no go/.test(String(why)) ? 'lost' : /pool|not rebuilt/.test(String(why)) ? 'old' : 'check');

/**
 * THE SERVER'S OWN RESULT (PURE): → { game, v } — `game` the match /api/report extracts (sv: 1 only when the judge took the run; a refused run =
 * no results: nothing paid — core/match-report.js#soloEmpty), `v` = { ok, why, wait? } (wait: a leaf may still be in the air — the report asks
 * again). `game` (the room's, when it still holds this match) gives only the SERVER's own start stamps (game/ps — rules: === now).
 */
export function overclockSolo({ code, matchId, uid, node, game = null, now = 0, nightAt = 0 } = {}) {
  const ps = game && game.matchId === matchId && game.ps && typeof game.ps === 'object' ? game.ps : null;
  const J = judgeRun({ code, matchId, uid, node, ps, now, nightAt });
  const base = { id: 'overclock', matchId, phase: 'final', participants: { [uid]: true } };
  // A SEED OF THE PHONE'S OWN (a re-roll): while the room still holds this match, the game its phone played must be the GO's — its seed + its
  // order (the host's start() made them from the GO: index.js#soloGo). Another = the run is refused outright (the picks were for other challenges)
  const mine = ps && J.ok && (game.seed !== J.seed ? 'a seed of its own' : JSON.stringify(game.order) !== JSON.stringify(J.order) ? 'an order of its own' : '');
  if (mine) return { game: { ...base, settings: {}, order: [], total: 0, results: {}, bad: mine }, v: { ok: false, why: mine } };
  if (!J.ok) return { game: { ...base, settings: {}, order: [], total: 0, results: {}, bad: J.why }, v: { ok: false, why: J.why, ...(J.wait ? { wait: true } : {}) } };
  return { game: { ...base, sv: 1, settings: { mode: J.mode }, seed: J.seed, order: J.order, total: J.total, results: J.results }, v: { ok: true, score: J.score } };
}
