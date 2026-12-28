// THE GAME LOOK (SHELL 2.0 B2 — the owner, Nov 5 12:20 pm: the B1 sun / moon button above PLAY was "more confusing than helpful"): a SETTINGS
// row — ☰ → Settings → "Game look: AUTO · DAY · NIGHT" (ui/settings-panel.js), reachable in the room AND in a game. PER DEVICE (localStorage;
// multiplayer too — it only changes YOUR screen). NO LOCK (B1's "locked once the match starts" dropped): a change mid-game re-themes your
// screen at once. AUTO (the default) = the real sun (core/sky.js — like the city), re-read every minute. app.js#paintLook sets
// body[data-look="day|night"] while a match is on screen; games draw NO switch of their own and READ the look live (CSS: body[data-look="day"]
// …, JS: document.body.dataset.look + the 'ns-look' event). The city is untouched.
//   LOOKS · LOOK_LABEL · savedLook() · saveLook(l) (fires 'ns-look') · resolveLook(choice, sunUp) → 'day' | 'night' · sunUpNow(ms)
import { lazyImport } from '../../ui/lazy-import.js';
export const LOOKS = Object.freeze(['auto', 'day', 'night']);
export const LOOK_LABEL = Object.freeze({ auto: 'AUTO', day: 'DAY', night: 'NIGHT' });
export const LOOK_EVENT = 'ns-look';
const KEY = 'ns:look';
export function savedLook() { try { const v = localStorage.getItem(KEY); return LOOKS.includes(v) ? v : 'auto'; } catch { return 'auto'; } }
export function saveLook(l) {
  if (!LOOKS.includes(l)) return;
  try { localStorage.setItem(KEY, l); } catch { /* private mode: this tab only */ }
  mem = l;
  try { window.dispatchEvent(new CustomEvent(LOOK_EVENT, { detail: l })); } catch { /* not a browser */ }
}
let mem = null;
/** the choice now (a private-mode tab keeps its last pick in memory) */
export const currentLook = () => mem || savedLook();
/** the look a choice gives now: DAY / NIGHT as picked; AUTO = the real sun (sunUp: true by day) */
export const resolveLook = (choice, sunUp) => (choice === 'day' || choice === 'night' ? choice : sunUp ? 'day' : 'night');
// THE REAL SUNRISE + SUNSET (THE SMALL FIXES PASS — the owner, Dec 12: the games went DAY while it was still dark): AUTO = DAY exactly from the
// real sunrise to the real sunset — the sun's UPPER EDGE at the horizon (refraction + the disc: the −0.833° core/sky.js#sunTimes itself uses),
// from sky.js's own sun at this phone's zone's place; NIGHT otherwise. The
// CITY's own dawn / golden blend is untouched. Only sky.js exports older than this pass are read (placeOf ·
// localParts · sunPosition — THE STALE-MODULE RULE). sky.js unreachable → THE PHONE's CLOCK (day CLOCK_DAY[0] – CLOCK_DAY[1]), never always-day.
export const HORIZON_EL = -0.833;
export const CLOCK_DAY = Object.freeze([7, 17]);
/** PURE: is the sun's upper edge above the horizon at `ms` at the place of zone `tz`? (`S` = core/sky.js) */
export function sunUpAt(S, ms, tz) {
  const p = S.placeOf(tz, S.localParts(ms, tz).off);
  return S.sunPosition(ms, p.lat, p.lon).el > HORIZON_EL;
}
function hourOf(ms, tz) {
  let h;
  try { h = +new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hourCycle: 'h23' }).format(new Date(ms)) % 24; } catch { h = NaN; }
  return Number.isFinite(h) ? h : new Date(ms).getHours();
}
/** PURE: the phone's-clock fallback — DAY from CLOCK_DAY[0]:00 to CLOCK_DAY[1]:00 local */
export function clockSunUp(ms, tz) {
  const h = hourOf(ms, tz);
  return h >= CLOCK_DAY[0] && h < CLOCK_DAY[1];
}
/** PURE: THE EARLY DAY (docs/cartridge.md): `from`:00 to noon, the phone's clock */
export const earlyDay = (ms, from, tz = phoneZone()) => { const h = hourOf(ms, tz); return from > 0 && h >= from && h < 12; };
const phoneZone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; } };
/** is the sun up now at this phone's place? (the real sunrise → the real sunset; the phone's clock when sky.js can't load) */
export async function sunUpNow(ms, { load = () => lazyImport(import('../../core/sky.js'), '../../core/sky.js'), tz = phoneZone() } = {}) {
  const t = Number.isFinite(ms) ? ms : Date.now();
  let S = null;
  try { S = await load(); } catch { /* the fallback below */ }
  if (S) { try { return sunUpAt(S, t, tz); } catch { /* the fallback below */ } }
  return clockSunUp(t, tz);
}
