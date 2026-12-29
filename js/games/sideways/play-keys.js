// SIDEWAYS — THE TEST PAGE's SWITCHES (THE WEATHER ZONES, Dec 17 — docs/sideways.md "THE TEST PAGE's SWITCHES"): the ONE list of the query
// keys /sideways-play hands on to the stage (play.js copies ONLY these — a key missing here never reaches the stage: every
// /sideways-play?district=… link started a plain run until this list held it). PURE (the unit test reads it:
// tests/sideways-play-switches.test.mjs — every switch the stage answers off a clocked run + every documented one is here; the lab's
// TUNING switches never are).
import { COL } from './tuning.js';
import { TUNNEL_FROM } from './districts.js';
export const PAGE_KEYS = Object.freeze([
  // the speed hunt's A/B switches + the look + a fixed road
  'fps', 'road', 'skid', 'fx', 'fire', 'chase', 'clouds', 'water', 'hud', 'gearvol', 'enginevol', 'engine', 'tier', 'dpr', 'look', 'seed',
  'traffic', 'streak', 'cardburst', 'bridge', 'music',
  // where a run starts: N stages up the road · inside a weather zone (clear | fog | snow | storm | tunnel | mouth: mouthTune)
  'from', 'district',
  // THE CARDS PASS — WHAT'S NEW as for a device that never saw it
  'whatsnew',
  // U2 — a cop chase pinned on
  'chaseon',
  // U7 — the day's sun held after N road corners (0 … 16)
  'sun',
]);
/** … the keys the PAGE itself reads (never the stage's): THE BOT ROOM + its local test hooks · `debug` (dropped from the address) */
export const PAGE_OWN = Object.freeze(['mode', 'rivals', 'spectate', 'bot', 'mseed', 'debug']);
/** the LAB's own switches (its tuning + its test eyes) — never handed on by the test page */
export const LAB_ONLY = Object.freeze(['car', 'turn', 'grip', 'assist', 'speed', 'lead', 'line', 'anchor', 'bot', 'paint', 'stage', 'live', 'soft', 'gpu', 'gear', 'cam', 'neon', 'aa', 'glow', 'world']);
/** U10 — `?district=mouth` (this page alone: play.js hands it to its own stage — the game, a match, the daily + the judge never load this file): the run's
 *  table → a COPY that starts in the stage before THE TUNNEL CITY, that row cut to `MOUTH_CORNERS` corners (with 3 a jump may come first). Everything else as it is */
export const MOUTH_CORNERS = 2;
export function mouthTune(T) {
  const from = TUNNEL_FROM - 1;
  return Object.freeze({ ...T, from, stages: Object.freeze(T.stages.map((r, i) => (i === from ? Object.freeze(r.map((v, k) => (k === COL.n ? MOUTH_CORNERS : v))) : r))) });
}
