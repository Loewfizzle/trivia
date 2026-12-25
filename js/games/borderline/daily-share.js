// BORDERLINE's DAILY — SHARE TODAY's SECTION + its OWN card (DAILY B — docs/borderline.md "THE SHARE CARD"; THE ONE RULE: js/daily/share.js#RHYTHM). LAZY: js/daily/share-today.js#SECTIONS + the end screen's SHARE
// (daily-run.js). NOTHING ON IT GIVES AN ANSWER AWAY: its inputs are how many were right, the answering time, which boxes are full, the day. Never a key, a name, a capital, a place on the map.
//   the section = BORDERLINE · the big "16 OF 20" · "ANSWERED IN 1:21" · THE ART = two rows of ten boxes (solid = right, hollow = missed) · its own card = the four rows with their labels, in the day's own look
import { RHYTHM, OWN, INK, shareFrame, shareFoot, spacedText, paintName, paintBig, paintStat, prepShare, shareHold } from '../../daily/share.js';
import { ctx2d, freeCanvases } from '../../ui/canvas-safe.js';
import { EARTH } from '../../daily/ticket-art.js';
import { lookOfDay, clearOf, inCss as css } from './look.js';
import { clockLine } from './meta.js';

export const NAME = 'BORDERLINE', ROWS = Object.freeze(['COUNTRIES', 'CAPITALS', 'STATES', 'STATE CAPITALS']);
const int = (v, hi) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(0, Math.min(hi, n)) : 0; };
/** PURE: the card's ONLY inputs — { right 0 … 20, ms, rows: 4 × 5 yes / no, day }; anything else is dropped here */
export function blInputs(o) {
  const q = o || {}, rows = ROWS.map((_, r) => Array.from({ length: 5 }, (_, i) => !!(Array.isArray(q.rows) && Array.isArray(q.rows[r]) && q.rows[r][i] === true)));
  return { right: int(q.right, 20), ms: q.ms == null || !Number.isFinite(Number(q.ms)) ? null : Math.max(0, Math.round(Number(q.ms))), rows, day: /^d\d{8}$/.test(String(q.day || '')) ? String(q.day) : null };
}
export const bigOf = I => `${I.right} OF 20`;
export const statOf = I => (I.ms == null ? '' : `ANSWERED IN ${clockLine(I.ms)}`);
/** THE BIG FIVE (share-today.js): the big result + ONE stat line — text only */
export const fiveLine = ({ inputs } = {}) => { const I = blInputs(inputs); return { big: bigOf(I), stat: statOf(I) }; };
/** the plain line */
export const shareLine = (inputs, site = 'neonspeakeasy.com') => `BORDERLINE · ${bigOf(blInputs(inputs))} · ${site}`;

/** one box: solid = right, an open frame = missed (a shape first, a colour second) */
function box(c, x, y, w, h, on, full, frame, line) {
  c.beginPath(); if (c.roundRect) c.roundRect(on ? x : x + line / 2, on ? y : y + line / 2, on ? w : w - line, on ? h : h - line, 6); else c.rect(x, y, w, h);
  if (on) { c.fillStyle = full; c.fill(); } else { c.strokeStyle = frame; c.lineWidth = line; c.stroke(); }
}
/** SHARE TODAY's SECTION on THE ONE RULE (share-today.js scales it — every section the same) */
export function paintSection(c, { inputs, look = 'night', W = 1080, ink = null } = {}) {
  /* (a full box = EARTH's own green) */ const I = blInputs(inputs), R = RHYTHM, cx = W / 2, day = look === 'day' ? 'day' : 'night', w = 62, h = 44, g = 12, mid = 48, all = w * 10 + g * 8 + mid, x0 = cx - all / 2, y0 = R.artY + (R.artH - h * 2 - 20) / 2;
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; paintName(c, look, NAME, cx, R.nameY, R.namePx, W - 2 * R.COL, null, ink); paintBig(c, look, bigOf(I), cx, R.bigY, R.bigPx, W - 2 * R.COL); if (statOf(I)) paintStat(c, look, statOf(I), cx, R.statY, R.statPx, W - 2 * R.COL);
  I.rows.forEach((row, r) => row.forEach((on, i) => { const k = (r % 2) * 5 + i; box(c, x0 + k * (w + g) + (k > 4 ? mid - g : 0), y0 + (r >> 1) * (h + 20), w, h, on, EARTH.land[day], INK[day].stat, 5); })); c.restore();
}
function dateOf(day) { const m = /^d(\d{4})(\d{2})(\d{2})$/.exec(String(day || '')); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).replace(',', '').toUpperCase() : ''; }
/** ITS OWN CARD (the day's only finished daily — share-today.js — and the end screen's SHARE) on share.js#OWN, in the look the day had (a bright look: the day's inks) */
export const ART = Object.freeze({ w: 84, h: 56, gap: 16, row: 40, label: 40 });
/** THE BIG GLOBE behind the score: a baked still a look, the same view every day, nothing lit on it (scripts/build-borderline-share.mjs) · none in 3 s = the card without it */
const GLOBE = Object.freeze({ h: 660, from: 520 }), globeOf = look => new Promise(ok => { const im = new Image(), t = setTimeout(() => ok(null), 3000), end = v => { clearTimeout(t); ok(v); }; im.onload = () => end(im); im.onerror = () => end(null); im.src = new URL(`../../../assets/borderline/share/${look.id}.webp`, import.meta.url).href; });
function paintGlobe(c, im, W, L) {
  const cv = document.createElement('canvas'), h = GLOBE.h; cv.width = W; cv.height = h; const q = ctx2d(cv); if (!q) return; q.drawImage(im, 0, 0, W, h);
  // (the words over it read in every look: the look's own ground laid over the middle, then the whole of it fades out above the rows)
  const veil = q.createLinearGradient(0, 0, 0, h), tone = L.paper ? L.neb2 : L.ink, ink = css(tone); veil.addColorStop(0, clearOf(tone)); veil.addColorStop(0.45, ink); veil.addColorStop(1, ink); q.globalAlpha = L.paper ? 0.5 : 0.55; q.fillStyle = veil; q.fillRect(0, 0, W, h); q.globalAlpha = 1;
  q.globalCompositeOperation = 'destination-in'; const out = q.createLinearGradient(0, GLOBE.from, 0, h); out.addColorStop(0, 'black'); out.addColorStop(1, 'transparent'); q.fillStyle = out; q.fillRect(0, 0, W, h); c.drawImage(cv, 0, 0); freeCanvases(cv);
}
export async function renderShare({ inputs } = {}) {
  const I = blInputs(inputs), L = lookOfDay(I.day).a, look = L.paper ? 'day' : 'night', { cv, c, W, H } = shareFrame({ bg0: css(L.paper ? L.neb1 : L.sky), bg1: css(L.paper ? L.neb2 : L.ink) }, 'night'), K = INK[look], A = ART;
  const air = css(L.air), glow = c.createRadialGradient(W / 2, 300, 40, W / 2, 300, 760); glow.addColorStop(0, air); glow.addColorStop(1, clearOf(L.air)); c.globalAlpha = L.paper ? 0.22 : 0.26; c.fillStyle = glow; c.fillRect(0, 0, W, H); c.globalAlpha = 1; const im = await globeOf(lookOfDay(I.day)); if (im) paintGlobe(c, im, W, L);
  c.textAlign = 'center'; c.textBaseline = 'middle'; paintName(c, look, NAME, W / 2, OWN.nameY, OWN.namePx, W - 120); paintBig(c, look, bigOf(I), W / 2, OWN.bigY, OWN.bigPx, W - 160); if (statOf(I)) paintStat(c, look, statOf(I), W / 2, OWN.statY, OWN.statPx, W - 120);
  const wide = A.w * 5 + A.gap * 4, text = 330, x0 = (W - text - 46 - wide) / 2, tall = A.h * 4 + A.row * 3, y0 = (OWN.artY + OWN.artBot - tall) / 2;
  I.rows.forEach((row, r) => {
    const y = y0 + r * (A.h + A.row); c.save(); c.textAlign = 'left'; c.fillStyle = K.ink; let px = A.label; const set = () => { c.font = `700 ${px}px "Chakra Petch", system-ui, sans-serif`; }; set(); while (px > 30 && c.measureText(ROWS[r]).width > text) { px--; set(); } spacedText(c, ROWS[r], x0, y + A.h / 2 + 2, 0); c.restore();
    row.forEach((on, i) => box(c, x0 + text + 46 + i * (A.w + A.gap), y, A.w, A.h, on, css(L.hot), css(L.text), 6));
  });
  shareFoot(c, { note: dateOf(I.day), dim: K.stat, color: css(L.paper ? L.text : L.line), W, look }); return cv;
}
/** THE END SCREEN's SHARE (a run's own, a finished ticket's): the card is drawn as the screen shows; a tap before it is ready sends the line alone, never nothing. → { send() → 'line' | 'copied' | prepShare's own word } */
export function prepEnd({ inputs }) {
  const I = blInputs(inputs), P = prepShare(async () => ({ cv: await renderShare({ inputs: I }), name: 'borderline-daily.png', line: shareLine(I) })); let ok = false, busy = false; P.ready().then(v => { ok = v; });
  return { ready: () => P.ready(), async send() {
    if (busy) return 'busy'; busy = true;
    try {
      if (ok) { const how = await P.send(); if (how !== 'failed') return how; } const line = shareLine(I);
      if (navigator.share) { try { shareHold(); await navigator.share({ text: line }); return 'line'; } catch (e) { if (e && e.name === 'AbortError') return 'none'; } finally { shareHold(); } }
      try { await navigator.clipboard.writeText(line); return 'copied'; } catch { return 'failed'; }
    } finally { busy = false; }
  } };
}
