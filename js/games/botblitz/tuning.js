// BOT BLITZ — EVERY NUMBER OF THE RULES (P1 — docs/botblitz.md "THE RULES"): integers only, FP = 1000 to the unit. Nothing here knows a frame, a
// clock or a screen; the view's own numbers live with the view.
export const TICK_HZ = 60;
export const TICK_MS = 1000 / TICK_HZ;
/** positions: 1000 = one unit */
export const FP = 1000;
/** the causeway: half its width between the rails */
export const LANE_HALF = 4500;
/** the army rolls this far a tick (7.2 units a second) */
export const SPEED = 120;
/** the army at the start · the most it can ever count */
export const START = 10, COUNT_MAX = 9999;
/** the bodies DRAWN at most (decoration — the number keeps counting); a bigger army is no wider than this many */
export const BODIES = 300;
/** half a bot · the army's half width = BOT_HALF + isqrt((n − 1) × WIDTH_K): 1 → 210 · 10 → 771 · 100 → 2071 · 300 → 3444 */
export const BOT_HALF = 210, WIDTH_K = 35000;
/** the gates: the first pair's distance from the start line, then one pair every GATE_EVERY (165 ticks = 2.75 s) */
export const GATE_FIRST = 23400, GATE_EVERY = 19800;
/** the four gates */
export const ADD = 1, SUB = 2, MUL = 3, DIV = 4;
export const OP_NAME = Object.freeze({ [ADD]: 'plus', [SUB]: 'minus', [MUL]: 'times', [DIV]: 'divide' });
export const OP_SIGN = Object.freeze({ [ADD]: '+', [SUB]: '−', [MUL]: '×', [DIV]: '÷' });
/** good for you (gold) or bad (red) — told by the kind, never by the count */
export const isGood = op => op === ADD || op === MUL;
/** the longest run anything steps or replays (30:00 — the site's ENDLESS RULE; never felt) */
export const CEILING = 30 * 60 * TICK_HZ;
/** THE ENEMIES (P2): the internal working names; `name` stays EMPTY until the owner names them — nothing may print an id */
export const ENEMIES = Object.freeze(['blob', 'snatcher', 'tripod', 'rogues'].map(id => Object.freeze({ id, name: '' })));
