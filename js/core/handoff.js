// THE SCHOOL-BOOK FIX — THE HAND-OFF (the owner, Dec 8: "a game / daily opening is never a city stall"; docs/harbor.md "THE SCHOOL-BOOK FIX"). STALL
// reports Dec 1 8:22 am + Dec 3 8:02 pm were the FREEFALL daily's daily-run.js / stage.js / sfx.js loading in the ~3 s before the gap ("the page was
// BUSY" @ scene.js frameGap ← wakeLoop): the city was being handed over, not stalling. From the TAP that starts a game or a daily until the city is
// back in front, a frame gap is THE HAND-OFF: one quiet count ('stall-handoff', core/quiet-kinds.js), never a STALL row, never a tier step.
// The opener marks it (globalThis.__nsHandoff = { at, why } — host.js#startGameNow / #playSoloNow, screens/daily.js#openRun: a hub, no import in
// the boot); app.js#render says whether the city is in front (globalThis.__nsFront). PURE.
export const HANDOFF_MS = 12000;   // the opening's own window from the tap (a slow phone's load: a cartridge + its sheets + its first frame)
export const BACK_MS = 2000;       // … and the city's first seconds back in front (its own frames resume; a return's grace covers the rest)
/** h = { at, why, back? } (the opener's mark) | null · front = the city is the screen in front · now (the page clock) → the hand-off still on? */
export function handoffOn(h, front, now) {
  if (!h || !(h.at > 0) || now < h.at) return false;
  if (now - h.at < HANDOFF_MS) return true;
  if (!front) { h.back = null; return true; }
  if (h.back == null) h.back = now;
  return now - h.back < BACK_MS;
}
