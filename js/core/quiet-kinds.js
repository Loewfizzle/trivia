// THE CITY POLISH PASS — THE QUIET KINDS, ONE LIST (the owner's Nov 24 inbox entry: 'not-host', 'slow-boot' + empty rows arrived as TAP rows in
// THE PHONE LOG): every kind of expected noise that is COUNTED (logstats/{kind}), never a row. api/_lib/log-pure.js (the server) and js/errlog.js
// (the phone) both read THIS list — tests/quiet-kinds.test.mjs. PURE, no imports.
// THE CHAMPION'S ANNOUNCEMENT, why one didn't play (the owner, Nov 30: never a silent stop): core/harbor-champshow.js#heldKind / stopKind
export const CHAMP_KINDS = Object.freeze([...['forced', 'reveal', 'legend', 'legend-soon', 'fireworks', 'traffic', 'sky', 'blackbird', 'fired', 'raid', 'f22', 'covered', 'today', 'record', 'module'].map(k => `champ-held:${k}`),
  ...['f22', 'smoke', 'tr3b', 'drones', 'short', 'covered', 'left', 'error'].map(k => `champ-stop:${k}`)]);
// … and PLAYED: the champion's NAME was on screen (the same moment “seen” is written — /admin alone answers “is it working”)
export const CHAMP_PLAYED = Object.freeze(['champ-played:day', 'champ-played:night']);
// 'late-round' = a write refused after its round had closed (core/rules-lag.js#roundMoved) · 'blur-gap' = a gap that began while the window was blurred (no stall)
// 'stall-handoff' = a frame gap while a game / daily was opening over the city (THE HAND-OFF — core/handoff.js: no stall, no row)
// 'taken' = a HOST's create-only claim of a hush word another room already holds (THE LOCKDOWN PASS — room.js#claimMeta: the next word is tried)
// 'resent' = a proof chunk / end in the air when the line dropped, refused after it (THE BOOT HANG PASS — js/firebase.js: the SDK re-sent it — its first copy had landed)
// 'seat-lost' = this phone's room closed under it — its seat gone, it left for the city (room.js#seatLost)
// 'late-daily' = a daily chunk that reached the server after its try / leg was over — a phone asleep (THE LID PASS — firebase.js#setDailyLate)
// 'lazy-fail' = a lazy import that never arrived, asked once more, still not there — and nobody caught it (THE iPHONE FIX PASS — errlog.js#lazyQuiet)
// 'trivision-retry' = the roof board's faces (their module / fonts) failed a try the next try may recover (CITY PASS 2 — the Dec 17 5:55 pm entry's
//   rule: only a load still failing at its 4th try is a row — screens/harbor/scene.js#triWarmFailed)
// 'lo-closed' = a write to LIGHTS OUT's closed lo/ (PAUSED — THE iPHONE FIX PASS: the lab writes none; one that still happens is counted)
// 'line-dead' = a phone in a BORDERLINE match found its line to the database dead and dialled again (js/games/borderline/match/signal.js)
export const QUIET_KINDS = Object.freeze(['old', 'gone', 'ext', 'snd', 'slow', 'dead', 'late-proof', 'slow-boot', 'late-vote', 'not-host', 'late-round', 'blur-gap', 'stall-handoff', 'taken', 'resent', 'seat-lost', 'late-daily', 'lazy-fail', 'lo-closed', 'line-dead', 'trivision-retry', ...CHAMP_KINDS, ...CHAMP_PLAYED]);
// (the invisible marks by their code points — no such character is ever typed into this file)
const invisible = c => (c >= 0x200b && c <= 0x200f) || (c >= 0x2028 && c <= 0x202f) || c === 0x2060 || c === 0xfeff;
/** a report's text with something to read (never empty, never only spaces / invisible marks) */
export const visibleText = t => typeof t === 'string' && [...t].some(ch => !/\s/.test(ch) && !invisible(ch.codePointAt(0)));
