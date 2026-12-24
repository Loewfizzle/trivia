// BOT BLITZ — THE SOUND HOOKS (still SILENT — docs/botblitz.md "THE SOUND HOOKS"): ONE hook an event. The sound pass hands its player to `setPlayer` and drops the
// files in; nothing in the rules or the view changes. A hook that throws never reaches the game.
export const CUES = Object.freeze({
  PLUS: 'gate-plus', MINUS: 'gate-minus', TIMES: 'gate-times', DIVIDE: 'gate-divide',   // a gate passed, by its kind → { n, from, to }
  BURST: 'times-burst',                                                                  // the × burst's shockwave → { from, to }
  LOST: 'bot-lost',                                                                      // a body left the army → { left } (one a body, at most one a frame)
  TICK: 'count-tick',                                                                    // the count moved a step → { shown, up }
  GUN: 'gun-up',                                                                         // a gun gate taken → the gate's event, n = the new level
  COUNT: 'gate-count',                                                                   // a + or − counts up as it is shot → { i, side, n (signed) } (at most one a frame)
  FLIP: 'gate-flip',                                                                     // … and it went through 0: a − is a + now → { i, side, n }
  MISS: 'missed-more',                                                                   // the other side had more → { n } (no buzz: the owner)
  DOWN: 'target-down',                                                                   // an enemy, a rock or a pod is shot down → { kind, x, f, n = bots back, gold }
  HIT: 'contact',                                                                        // bots + a crowd trade 1 : 1 → { kind, n } (many a second: rate-limit it)
  LIFT: 'beam-lift', STOMP: 'stomp', CRASH: 'rock-crash', SHIELDED: 'shield-burst',      // the beam takes some · the walker lands · a rock runs into the army · a crowd or a rock bursts on the shield
  WARN: 'telegraph', GONE: 'enemy-gone',                                                 // a beam or a stomp is locked on → { kind } · the one that stayed leaves
  STRAY: 'stray-in', SPECIAL: 'special-on', SPENT: 'special-off', VOLLEY: 'rockets-off', BOOM: 'rocket-hit', ZAP: 'arc-strike',
  START: 'run-start', OUT: 'run-out',
});
let player = null;
/** the sound pass: { cue(name, detail), music(zone | null) } — null = silent again */
export function setPlayer(p) { player = p || null; }
export function cue(name, detail = null) { if (player && player.cue) { try { player.cue(name, detail); } catch { /* sound is polish */ } } }
/** the music by zone: 1 | 2 · null = stop */
export function music(zone) { if (player && player.music) { try { player.music(zone); } catch { /* sound is polish */ } } }
/** the hook of an engine event (all but `gate` + `out`) */
export const EVENT_CUE = Object.freeze({ flip: CUES.FLIP, down: CUES.DOWN, trade: CUES.HIT, burst: CUES.SHIELDED, lift: CUES.LIFT, stomp: CUES.STOMP, crash: CUES.CRASH, warn: CUES.WARN, gone: CUES.GONE, stray: CUES.STRAY, special: CUES.SPECIAL, spent: CUES.SPENT, volley: CUES.VOLLEY, boom: CUES.BOOM, zap: CUES.ZAP });
/** the hook of a gate's kind (tuning.js: ADD 1 · SUB 2 · MUL 3 · DIV 4 · GUN 5) */
export const GATE_CUE = Object.freeze([null, CUES.PLUS, CUES.MINUS, CUES.TIMES, CUES.DIVIDE, CUES.GUN]);
