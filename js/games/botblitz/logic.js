// BOT BLITZ — what the CONSOLE + the server's report read of a run (P4A — docs/botblitz.md "THE GAME"). PURE + tiny: never the engine (core/match-report.js imports it).
/** a result row: { s: score, t: ticks, p: the biggest army, z: the zone, b: what ended it (tuning.js), m: how often the thumb moved, k: the boss (0 | 1 met | 2 beaten), bad? } */
export const NONE = Object.freeze({ s: 0, t: 0, p: 0, z: 0, b: 0, m: 0, k: 0 });
const n = v => Math.max(0, Math.floor(Number(v) || 0));
/** a run was PLAYED when a thumb steered it (a phone left on the table marches on by itself: never a counted play) */
export const PLAYED = 4;
export const bbPlayed = r => !!r && n(r.m) >= PLAYED && n(r.s) > 0;
export const gameStandings = game => Object.keys((game && game.participants) || {}).map(uid => { const r = ((game.results || {})[uid]) || NONE; return { uid, score: n(r.s), ticks: n(r.t), rank: 1 }; }).sort((a, b) => b.score - a.score).map((r, i) => ({ ...r, rank: i + 1 }));
