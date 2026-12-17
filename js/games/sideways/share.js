// SIDEWAYS — SHARE (P4A — docs/sideways.md "THE SHARE CARD"; FREEFALL F4B / F5B's way: THE PICTURE ONLY). The run's card (card.js — the
// drawing, shared with the test page) from THE JUDGE's own numbers + this phone's STAGED hero frame of the run (kept by the cartridge's
// screen under the match's id), DRAWN + ENCODED while the end screen is read (warmShare — final.js); the tap hands the share sheet EXACTLY
// ONE PNG (FREEFALL's send.js — the payload, the sheet's fallback): no text, no link, nothing uploaded. Lazy: never in the start bundle.
import { cardFor } from './card.js';
import { prepPicture } from '../freefall/send.js';

export const PIC_NAME = 'neon-speakeasy-sideways.png';
let shot = null;   // { key, canvas } — THE HERO FRAME of ONE run on this phone
/** keep a run's hero frame (the one before it is let go) */
export function keepShot(key, canvas) { if (shot && shot.canvas && shot.canvas !== canvas) { shot.canvas.width = 0; shot.canvas.height = 0; } shot = canvas ? { key, canvas } : null; }
export const shotFor = key => (shot && key && shot.key === key ? shot.canvas : null);
const whole = n => Math.max(0, Math.floor(Number(n) || 0));
/** PURE: this player's run in the game's results — THE JUDGE's row (director.js#scoreNode: c corners · p perfects) */
export function runOf(game, uid, extra = {}) {
  const r = ((game && game.results) || {})[uid] || {};
  // (FIX B — S11: a MATCH's card says MATCH — the game's own mode, never a hard-coded SOLO)
  return { corners: whole(r.c), perfects: whole(r.p), stage: whole(r.g), mode: game && game.mode && game.mode !== 'solo' ? 'match' : 'solo', isNew: !!extra.isNew, look: extra.look || 'night' };
}
let held = null;   // { m, prep } — ONE match's picture at a time
function prepRun(game, state, extra) {
  const m = game && game.matchId, uid = state && state.uid;
  if (held && held.m === m) return held;
  const prep = prepPicture(() => cardFor(runOf(game, uid, extra()), shotFor(m)), PIC_NAME);
  held = { m, prep };
  return held;
}
/** FIX B — S11: the server's answer landed (NEW BEST is the SERVER's word, never the phone's guess at the out): the match's picture is drawn again */
export function redraw(game) { if (held && (!game || held.m === game.matchId)) held = null; }
/** the end screen is up: the card is drawn + encoded (its PNG kept) — the tap has nothing left to wait for */
export function warmShare(game, state, extra = () => ({})) { try { prepRun(game, state, extra).prep.warm(); } catch { /* the tap builds it */ } }
/** SHARE → 'shared' | 'none' | 'shown' | 'busy' | 'failed' */
export function shareRun(game, state, extra = () => ({})) { return prepRun(game, state, extra).prep.send(); }
/** THE TEST PAGE's own card (no game: its run's numbers + its hero frame) → prepPicture's { warm, send } */
export const pagePicture = (run, canvas) => prepPicture(() => cardFor(run, canvas), PIC_NAME);
