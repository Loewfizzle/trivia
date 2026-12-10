// GLOW WORDS — THE THIN META (DAILY A — docs/glow.md; docs/cartridge.md D1): what the console reads of a DAILY-ONLY game. PURE + tiny, no imports.
// A 4 × 4 letter grid, 80 seconds, swipe through touching tiles to spell words — the same grid for everyone, once a day; THE SERVER JUDGES every
// word. A DAILIES row (config.js — ships `on: false`), never GAMES. The screen + the look: DAILY B.
export const DEFAULT_SETTINGS = {};
export const OPTIONS = [];
export const estimateMinutes = () => 2;
export const SOLO = true;
export const MIN_PLAYERS = 1;
export const BANNER_NAME = 'GLOW WORDS';
/** the DAILY SCREEN's line for a score (spoiler-free — never a word): its POINTS (js/games/glow/rules.js#glowScore — points × 1e7 + …) */
export const scoreLine = s => { const p = Math.floor(Math.max(0, Number(s) || 0) / 1e7); return `${p} ${p === 1 ? 'POINT' : 'POINTS'}`; };
