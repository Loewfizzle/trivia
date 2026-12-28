// SIDEWAYS — THE TEST PAGE's SWITCHES (THE WEATHER ZONES, Dec 17 — docs/sideways.md "THE TEST PAGE's SWITCHES"): the ONE list of the query
// keys /sideways-play hands on to the stage (play.js copies ONLY these — a key missing here never reaches the stage: every
// /sideways-play?district=… link started a plain run until this list held it). PURE (the unit test reads it:
// tests/sideways-play-switches.test.mjs — every switch the stage answers off a clocked run + every documented one is here; the lab's
// TUNING switches never are).
export const PAGE_KEYS = Object.freeze([
  // the speed hunt's A/B switches + the look + a fixed road
  'fps', 'road', 'skid', 'trails', 'fx', 'fire', 'chase', 'clouds', 'water', 'hud', 'gear', 'gearvol', 'tier', 'dpr', 'look', 'seed',
  'traffic', 'streak', 'cardburst', 'bridge', 'music',
  // where a run starts: N stages up the road · inside a weather zone (clear | fog | snow | storm | tunnel)
  'from', 'district',
  // the backup takes, by ear: the storm's rain + thunder · the touchdown · the cop's whoop + the siren's fade · THE WRECK
  'rain', 'thunder', 'landing', 'whoop', 'sirenfade', 'wreck',
  // v13 — the gem's backup chime · THE CARDS PASS — WHAT'S NEW as for a device that never saw it
  'gem', 'whatsnew',
  // U2 — the old car beside the new one · a cop chase pinned on · ONE STARRY NIGHT
  'car', 'chaseon', 'sky',
]);
/** … the keys the PAGE itself reads (never the stage's): THE BOT ROOM + its local test hooks · `debug` (dropped from the address) */
export const PAGE_OWN = Object.freeze(['mode', 'rivals', 'spectate', 'bot', 'mseed', 'debug']);
/** the LAB's own switches (its tuning + its test eyes) — never handed on by the test page */
export const LAB_ONLY = Object.freeze(['turn', 'grip', 'assist', 'speed', 'lead', 'line', 'anchor', 'bot', 'paint', 'stage', 'live', 'soft', 'gpu', 'crash', 'cam', 'neon', 'aa', 'glow', 'world']);
