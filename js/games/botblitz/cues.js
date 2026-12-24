// BOT BLITZ — THE SOUND HOOKS (P1 is SILENT — docs/botblitz.md "THE SOUND HOOKS"): ONE hook an event. The sound pass hands its player to `setPlayer` and drops the
// files in; nothing in the rules or the view changes. A hook that throws never reaches the game.
export const CUES = Object.freeze({
  PLUS: 'gate-plus', MINUS: 'gate-minus', TIMES: 'gate-times', DIVIDE: 'gate-divide',   // a gate passed, by its kind → { n, from, to }
  BURST: 'times-burst',                                                                  // the × burst's shockwave → { from, to }
  LOST: 'bot-lost',                                                                      // a body left the army → { left } (one a body, at most one a frame)
  TICK: 'count-tick',                                                                    // the count moved a step → { shown, up }
  START: 'run-start', OUT: 'run-out',
});
let player = null;
/** the sound pass: { cue(name, detail), music(look | null) } — null = silent again */
export function setPlayer(p) { player = p || null; }
export function cue(name, detail = null) { if (player && player.cue) { try { player.cue(name, detail); } catch { /* sound is polish */ } } }
/** the music by look: 'night' | 'day' · null = stop */
export function music(look) { if (player && player.music) { try { player.music(look); } catch { /* sound is polish */ } } }
/** the hook of a gate's kind (tuning.js: ADD 1 · SUB 2 · MUL 3 · DIV 4) */
export const GATE_CUE = Object.freeze([null, CUES.PLUS, CUES.MINUS, CUES.TIMES, CUES.DIVIDE]);
