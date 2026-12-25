// BORDERLINE — THE THIN META (docs/borderline.md; docs/cartridge.md D1): what the console reads before a match = its ROW in js/games/metas.js. Under it the DAILY's own lines (THE SERVER JUDGES every answer; a DAILIES row
// of its own in config.js: live from Dec 28 2026, taking turns with JAYWALK).
import { META } from '../metas.js';
/** the DAILY SCREEN's line for a score (spoiler-free: never a country): the right answers */
export const scoreLine = s => `${Math.max(0, Math.floor(Number(s) || 0))} OF 20`;
/** a time as the lists + the share say it: "1:21", with tenths "1:21.2". Rounded ONCE, before it is split: never "0:60", never "1:60.0" */
export function clockLine(ms, tenths = false) { const n = Math.max(0, Math.round(Number(ms) / (tenths ? 100 : 1000))), one = tenths ? 600 : 60, s = n % one; return `${Math.floor(n / one)}:${tenths ? `${String(Math.floor(s / 10)).padStart(2, '0')}.${s % 10}` : String(s).padStart(2, '0')}`; }
/** a LIST row says the answering time too, with tenths: it is what puts one 14 above another ("14 OF 20 · 1:21.2") */
export const rowLine = (s, t) => (t != null && t !== '' && Number.isFinite(Number(t)) && Number(t) >= 0 ? `${scoreLine(s)} · ${clockLine(t, true)}` : scoreLine(s));
export const { DEFAULT_SETTINGS, SOLO, UNCOUNTED, MUSIC, BANNER_NAME, LOOKS, ACCENT, cleanSettings, OPTIONS, estimateMinutes, chatLocked } = META.borderline;
