// OVERCLOCK — SHARE YOUR RUN (PLAY NOW's add-on, Nov 13 noon): a solo run's card on the same frame (js/games/kit/share-run.js): the score as
// the hero + "POINTS", the result line (7 OF 10 CHALLENGES RIGHT), the mode, the name. Lazy (index.js#shareRun — the first SHARE).
import { runCard, shareRunCard, warmRunCard } from '../kit/share-run.js';
import { spacedText } from '../../daily/share.js';
import { totals } from './logic.js';
import { serverScore, setServerScore, noteFor, answerOf } from './solo-end.js';
import { ACCENT } from './meta.js';
import { fmtNum } from '../../ui/components.js';

// OC10 GROUP 0 (the games chat, Nov 30 — found by PRISM WRAP): the card asked for the family Barlow Condensed, a face the page never loads — OVERCLOCK's
// number face is declared as 'OD Barlow' (css/overclock.css @font-face — the OVERDRIVE fonts) — so the big number printed in a fallback face.
// ONE place now: the face's NAME + its file; the card makes sure the face is in (document.fonts) before it draws — never a fallback kept.
export const OC_NUM_FACE = 'OD Barlow';
export const OC_NUM_FONT = `italic 900 230px "${OC_NUM_FACE}", "Chakra Petch", system-ui, sans-serif`;
const OC_NUM_FILE = new URL('../../../assets/fonts/overclock/barlow-condensed-900i.woff2', import.meta.url);
let faceIn = null, faceReady = false;
/** → resolves once OVERCLOCK's number face can draw (its @font-face from css/overclock.css, or the file added here when the sheet isn't in);
 *  never rejects, never waits past ~1.5 s (a face that can't load = the fallback, as before — the card still goes out) */
export function ocNumFace() {
  if (faceIn) return faceIn;
  const D = globalThis.document;
  if (!D || !D.fonts || !D.fonts.load) return (faceIn = Promise.resolve(false));
  const want = `italic 900 100px "${OC_NUM_FACE}"`;
  const add = () => {
    if (D.fonts.check && D.fonts.check(want) && [...D.fonts].some(f => f.family.replace(/["']/g, '') === OC_NUM_FACE && f.status === 'loaded')) return true;
    if (typeof FontFace !== 'function' || [...D.fonts].some(f => f.family.replace(/["']/g, '') === OC_NUM_FACE && f.style === 'italic' && String(f.weight) === '900')) return D.fonts.load(want).then(l => l.length > 0);
    const f = new FontFace(OC_NUM_FACE, `url(${OC_NUM_FILE.href})`, { style: 'italic', weight: '900' });
    D.fonts.add(f);
    return f.load().then(() => true);
  };
  faceIn = Promise.race([Promise.resolve().then(add).catch(() => false), new Promise(r => setTimeout(() => r(false), 1500))]).then(v => { faceReady = true; return v; });
  return faceIn;
}

/** PURE: the card's inputs from the match's PUBLIC fields — the mode, this player's total, the challenges they got right, their display name */
export function ocRunCard(game, { uid, name, look, sc = null }) {   // (sc — OC SOLO, Dec 22: THE SERVER's score, once it has answered; else the phone's own sum)
  const res = (game && game.results) || {}, n = Array.isArray(game && game.order) ? game.order.length : Object.keys(res).length;
  const right = Object.values(res).filter(r => r && r[uid] && (r[uid].ok === true || (r[uid].pts || 0) > 0)).length;
  const score = sc != null ? sc : (totals(game || {})[uid]) || 0, mode = game && game.settings && game.settings.mode;
  return runCard({ game: 'overclock', title: 'OVERCLOCK', mode: mode === 'standard' ? 'STANDARD' : mode === 'marathon' ? 'MARATHON' : 'QUICK', name, big: fmtNum(score), bigUnit: 'POINTS',
    result: `${right} OF ${n} CHALLENGE${n === 1 ? '' : 'S'} RIGHT`, look, accent: ACCENT });
}
/** the middle: the score, big, in the game's orange */
export function drawScoreMiddle(c, box, card) {
  const day = card.look === 'day', cx = box.x + box.w / 2;
  c.save(); c.textAlign = 'center';
  c.font = OC_NUM_FONT;   // (OC10 GROUP 0: the loaded face's own name — OC_NUM_FACE)
  c.fillStyle = card.accent; if (!day) { c.shadowColor = card.accent; c.shadowBlur = 40; }
  c.fillText(card.big || '0', cx, box.y + box.h * 0.58);
  c.shadowBlur = 0; c.font = '800 54px "Orbitron", "Chakra Petch", system-ui, sans-serif';
  c.fillStyle = day ? '#2f3653' : '#ffe2cc'; spacedText(c, card.bigUnit || 'POINTS', cx + 7, box.y + box.h * 0.58 + 90, 14);   // (PFIX-3 — S10: the kit's helper)
  c.restore();
}
function cardOf(game, state) {
  const uid = state && state.uid, me = (state && state.players && state.players[uid]) || {};
  const look = typeof document !== 'undefined' && document.body.dataset.look === 'day' ? 'day' : 'night';
  return ocRunCard(game, { uid, name: me.name, look, sc: serverScore(game && game.matchId) });
}
// (the tap's share goes out IN the tap once the face is settled — the podium's warmShare settled it seconds before: iOS opens the share sheet
//  only from a user gesture; a tap before that waits for the face, as the warm card would)
// (OC SOLO — BUG HUNT, Dec 22: a SHARE before the server has answered WAITS for its number (≤ SHARE_WAIT_MS — PREPARING…): the card never shows
//  another score than THE BOARD. The wait outlived the tap → 'ready': SHARE lights up, the next tap sends it. No answer at all (the line is gone):
//  the phone's own sum, as the end screen shows)
export const SHARE_WAIT_MS = 4000;
const tapLive = () => { try { return !navigator.userActivation || navigator.userActivation.isActive; } catch { return true; } };
export const shareRun = (game, state) => {
  const go = () => shareRunCard(cardOf(game, state), drawScoreMiddle), send = () => (faceReady ? go() : ocNumFace().then(go));
  if (Object.keys((game && game.participants) || {}).length !== 1 || serverScore(game.matchId) != null) return send();
  return answerOf(game, state, SHARE_WAIT_MS).then(async o => {
    if (noteFor(game, o)) return 'none';   // (refused: the end screen says so, and SHARE goes)
    if (!o) return send();
    if (typeof o.sc === 'number') setServerScore(game.matchId, o.sc);
    if (tapLive()) return send();
    await warmShare(game, state);
    return 'ready';
  });
};
/** PRISM WRAP — the card built before the tap (ui/final.js warms it once the podium has settled) — OC10: behind the number's face */
export const warmShare = (game, state) => ocNumFace().then(() => warmRunCard(cardOf(game, state), drawScoreMiddle));
