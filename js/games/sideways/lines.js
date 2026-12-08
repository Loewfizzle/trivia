// SIDEWAYS — THE BOARD's LINES + YOUR BEST (P4A — docs/sideways.md "THE BOARD + AVG"; FREEFALL's lines.js + best.js are the pattern). PURE.
/** P6 — A FRESH BOARD: rule set v7's (the v6 board `sideways-solo` RETIRED — core/boards.js) */
export const BOARD = 'sideways-v7';
/** the best the SERVER last told this phone (corners) — written only from the server's own answer (counting ON) */
export const SRV_BEST_KEY = 'sw:best7';   // (P6: a fresh key with the fresh board — a v6 best is never shown as the v7 road's)
/** the TEST PAGE's own memory (never a profile key): this phone's best corners + the furthest metres (YOUR BEST's gold line) */
export const BEST_KEY = 'sw:play:best7', BEST_M_KEY = 'sw:play:bestm7';
/** a stored value → a whole best ≥ 0 (anything else = no best yet) */
export const cleanBest = v => { const n = Number(v); return Number.isSafeInteger(n) && n > 0 && n < 1e6 ? n : 0; };
const num = n => Math.round(Number(n) || 0).toLocaleString('en-US');
/** THE SWITCH's line (counting OFF): what the server WOULD have awarded — `w` = api/report.js#wouldAward's answer */
export function wouldLine(w) {
  if (!w || typeof w !== 'object') return '';
  if (w.skip) return `WOULD NOT COUNT · ${String(w.skip).toUpperCase()}`;
  const parts = [`${num(w.corners != null ? w.corners : w.floor)} CORNERS`, w.cap ? '+0 XP · DAILY CAP' : `+${num(w.xp)} XP`];
  if (w.best) parts.push('NEW BEST');
  if (w.cut) parts.push('CUT SHORT');
  return `WOULD COUNT · ${parts.join(' · ')}`;
}
