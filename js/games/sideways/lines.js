// SIDEWAYS — THE BOARD's LINES + YOUR BEST (P4A — docs/sideways.md "THE BOARD + AVG"; FREEFALL's lines.js + best.js are the pattern). PURE.
/** P6 — A FRESH BOARD: rule set v7's (the v6 board `sideways-solo` RETIRED — core/boards.js) */
export const BOARD = 'sideways-v13';   // (THE OLD BOARD BACK — Dec 18, the owner: v13 + v14 rank on ONE board, `sideways-v13`; v14's few rows carried in — api/_lib/sw-carry.js · `sideways-v14` RETIRED)   // (v14's line: ONE FRESH BOARD — `sideways-v13` RETIRED)   // (v13 — GOLD GEMS + SMART TRAFFIC: ONE FRESH BOARD — `sideways-v12` RETIRED · THE LATE GAME — ONE FRESH BOARD: rule set v12's — `sideways-v11` RETIRED · 7B — ONE FRESH BOARD with THE COP CHASE: rule set v11's — `sideways-v7` RETIRED)
/** the best the SERVER last told this phone (corners) — written only from the server's own answer (counting ON) */
export const SRV_BEST_KEY = 'sw:best13';   // (THE OLD BOARD BACK: the v13 board's key again — the server's table answer corrects it at the mount)   // (v14: a fresh key with the fresh board)   // (v13 + THE LATE GAME + 7B: a fresh key with the fresh board)   // (P6: a fresh key with the fresh board — a v6 best is never shown as the v7 road's)
/** the TEST PAGE's own memory (never a profile key): this phone's best corners + the furthest metres (YOUR BEST's gold line) */
export const BEST_KEY = 'sw:play:best13', BEST_M_KEY = 'sw:play:bestm13';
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

/** FIX B — S20 THE FIRST-PLAY HINT (the owner's pick): a run that ends in under `fastS` seconds shows ONE calm line on the end screen — until
 *  this phone has had `runs` runs of `corners`+ corners (`key` counts them, then never again), or the ACCOUNT's own best (THE BOARD's — the
 *  server's last word on this phone) is already `knows`+ corners (someone who drove that far has learnt it, on any phone) */
export const HINT = Object.freeze({ key: 'sw:learnt', fastS: 5, corners: 10, runs: 3, knows: 30, line: 'HOLD THE SIDE YOU TURN TO' });
const HZ = 60;   // (tuning.js#TICK_HZ — the engine's ticks a second)
const count = store => { const n = Math.floor(Number(store && store.get ? store.get(HINT.key) : 0)); return n > 0 ? n : 0; };
/** the run's end (corners) → the count of real runs (stops at HINT.runs) */
export function learnRun(store, corners) { const n = count(store); if (Number(corners) >= HINT.corners && n < HINT.runs && store && store.set) store.set(HINT.key, n + 1); }
/** the end screen's hint: the line, or '' — `ticks` = the run's out tick, `accountBest` = the account's best corners (0 = none known) */
export function hintFor({ ticks, store, accountBest = 0 }) {
  const t = Number(ticks);
  if (!(t >= 0) || t >= HINT.fastS * HZ || count(store) >= HINT.runs || Number(accountBest) >= HINT.knows) return '';
  return HINT.line;
}
