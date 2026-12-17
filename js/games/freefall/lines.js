// FREEFALL — THE BOARD's LINES (F4A … lines.js#1
export const BOARD = 'freefall-solo';
/** the best the SERVER last told this phone (floors) — only ever written from the server's own answer (counting ON) */
export const SRV_BEST_KEY = 'ff:best';
const num = n => Math.round(Number(n) || 0).toLocaleString('en-US');

// THE SWITCH's line (counting OFF): what … lines.js#2
export function wouldLine(w) {
  if (!w || typeof w !== 'object') return '';
  if (w.skip) return `WOULD NOT COUNT · ${String(w.skip).toUpperCase()}`;
  const parts = [`FLOOR ${num(w.floor)}`, w.cap ? '+0 XP · DAILY CAP' : `+${num(w.xp)} XP`];
  if (w.best) parts.push('NEW BEST');
  if (w.cards && w.cards.length) parts.push(w.cards.length === 1 ? '1 CARD' : `${w.cards.length} CARDS`);
  if (w.cut) parts.push('CUT SHORT');
  return `WOULD COUNT · ${parts.join(' · ')}`;
}
// F4B's end-card line, its data wired … lines.js#3
export const bestAvgLine = (best, avg) => (best > 0 ? `YOUR BEST ${num(best)} · AVG ${avg != null && avg >= 0 ? num(avg) : '—'}` : '');
