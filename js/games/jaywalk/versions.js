// JAYWALK — COURSE RULES VERSIONS (J2 — docs/jaywalk.md "COURSE RULES v2"): a course is a PURE function of (seed, course version). ONE
// The long notes: docs/games/jaywalk-notes.md
// (JAYWALK ENDLESS, Dec 2 — COURSE RULES v3: v2's course + wall to the tick; a match / the daily has NO clock — THE MOTHERSHIP a flyby, THE
//  CEILING the server's last resort: tuning.js#MODES_V3 · docs/jaywalk.md "ENDLESS". Every run replays on the version it was started on.)

/** the moment v2 switches on: 2026-11-22 09:00 UTC = 4 am America/New_York (EST) — the daily turn */
export const CV_SWITCH_MS = Date.UTC(2026, 10, 22, 9, 0, 0);
/** the streak day that is v2's first (THE ONE DAY LINE's key) — its 4 am IS the switch moment (tests/jaywalk-versions.test.mjs) */
export const CV_SWITCH_DAY = 'd20261122';
/** JAYWALK ENDLESS — the moment v3 switches on: 2026-12-03 09:00 UTC = 4 am America/New_York (EST) — the daily turn after the deploy */
export const CV3_SWITCH_MS = Date.UTC(2026, 11, 3, 9, 0, 0);
export const CV3_SWITCH_DAY = 'd20261203';
/** the newest version this code knows (the daily's START tells the server so: an old phone says less) */
export const CV_LATEST = 3;
export const CV_IDS = Object.freeze([1, 2, 3]);
/** a version as the rules read it (1 | 2 | 3; anything else = 1 — a run that names none is v1, as every run before J2 was) */
export const cvOf = cv => (cv === 3 || cv === 2 ? cv : 1);
/** J2 FIX — the REVISION of v2's numbers this code plays: 2 = THE BLACKBIRD YOU CAN SEE (the jets slower, the tell 1.2 s — tuning.js#RUNWAY, … */
export const CV_REV = 2;

// (TESTS ONLY — the emulator's E2E plays the newest rules before the real switch: the page's `?emu&jwcv=<ms>` · the local /api's
//  JW_CV_SWITCH_MS, both … JAYWALK ENDLESS: 0 / Infinity move BOTH switches (0 = the NEWEST from the start — v3; Infinity = v1 always); any
//  other time moves v2's alone. `setCv3Switch` (`?emu&jwcv3=` · JW_CV3_SWITCH_MS) moves v3's alone — `jwcv=0&jwcv3=…` plays v2)
let switchAt = CV_SWITCH_MS, switchDay = CV_SWITCH_DAY, switch3At = CV3_SWITCH_MS, switch3Day = CV3_SWITCH_DAY;
const dayFor = (ms, day, real) => (typeof day === 'string' && /^d\d{8}$/.test(day) ? day : ms === 0 ? 'd00000000' : ms === Infinity ? 'd99999999' : real);
export function setCvSwitch(ms, day = null) {
  switchAt = typeof ms === 'number' && !Number.isNaN(ms) ? ms : CV_SWITCH_MS;
  switchDay = dayFor(ms, day, CV_SWITCH_DAY);
  if (ms === 0 || ms === Infinity) setCv3Switch(ms);
  else if (ms == null) setCv3Switch(null);
}
export function setCv3Switch(ms, day = null) {
  switch3At = typeof ms === 'number' && !Number.isNaN(ms) ? ms : CV3_SWITCH_MS;
  switch3Day = dayFor(ms, day, CV3_SWITCH_DAY);
}
export const cvSwitch = () => switchAt;
export const cv3Switch = () => switch3At;
// (the emulator page's own: `?emu&jwcv=0` = the newest rules from the start — read ONCE at load, on a LOCAL host only; the phone, its host's podium and …
if (typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname || '') && /[?&]emu(?:&|=|$)/.test(location.search || '')) {
  const m = /[?&]jwcv=(\d+|Infinity)/.exec(location.search), m3 = /[?&]jwcv3=(\d+|Infinity)/.exec(location.search);
  if (m) setCvSwitch(Number(m[1]));
  if (m3) setCv3Switch(Number(m3[1]));
}

/** the version in force at a server time (a run's GO) */
export const versionAt = ms => (Number(ms) >= switch3At ? 3 : Number(ms) >= switchAt ? 2 : 1);
/** the version a DAY's daily is played on — the one in force at that day's 4 am (day keys sort as strings: d20261122 > d20261121) */
export const versionOfDay = day => (typeof day !== 'string' ? 1 : day >= switch3Day ? 3 : day >= switchDay ? 2 : 1);
/** … the version ONE run replays on: its own `cv` (the proof node's — written once beside its GO) checked against the version in force at its
 *  GO (E) → E, or 0 = refused. No `cv`: v1 (as every run before J2) — or v3 (JAYWALK ENDLESS — THE RULES-LAG's fallback: until the owner
 *  re-publishes the rules they refuse a `cv` of 3, so a v3 phone's node holds none; nothing is gained by leaving it out — the GO's own version
 *  is played). An old phone that names 2 on a v3 GO is refused (ONE DEPLOY AT A TIME reloads it at its next return). */
export function runVersion(cv, E) {
  if (cv != null) return cv === E ? E : 0;
  return E === 1 || E === 3 ? E : 0;   // (HIGH RISE GO FIX: an old-code phone's unversioned run was v1 until Nov 27 09:00 UTC — that grace is over, its branch out)
}
/** the daily's START: the version a NEW try is opened on → 1 | 2 | 3, or 0 = refused. ONE COURSE A DAY ("a day's daily uses the version in force … */
export function tryVersion(day, cvs, now, cvr = null) {
  const E = versionOfDay(day);
  void now;
  return E === 1 ? 1 : Number(cvs) >= E && Number(cvr) >= CV_REV ? E : 0;
}
