// BREACH's DAILY — SHARE TODAY's SECTION + its OWN card (P4b — docs/breach.md "THE SHARE CARD"; THE ONE RULE: js/daily/share.js#RHYTHM). LAZY:
// registered in js/daily/share-today.js#SECTIONS + the locked terminal's SHARE (daily-run.js). The inputs are the SERVER's (api/_lib/breach-daily.js
// #share — the run's END VIEW: { layer, points, granted }) + the day. THE OWNER's LIMIT (docs/games/plan.md "BREACH — P4b"): BREACH, LAYER NN ·
// NN POINTS (or ACCESS GRANTED · 100 POINTS) and the day — NEVER the code's length, the taps, a place, a photo or coordinates.
//   the section = BREACH (its ticket's blue) · the big "LAYER 07" / "ACCESS GRANTED" · "64 POINTS" · THE ART = the eye in the pyramid (the
//     ticket's own tubes, a dark slit pupil) over a few terminal scanlines
//   THE BIG FIVE's line: { big, stat } · the plain line: "BREACH · LAYER 07 · 64 POINTS · neonspeakeasy.com"
import { RHYTHM, OWN, shareFrame, shareFoot, paintName, paintBig, paintStat } from '../../daily/share.js';
import { inkOf, nameInkOf, BREACH_IRIS } from '../../daily/ticket-art.js';

export const NAME = 'BREACH';
const int = (v, lo, hi) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : lo; };
/** PURE: the card's ONLY inputs — { layer 1…15, points 10…100, granted, day } (anything else dropped: never the taps, a place, a file) */
export function brInputs(o = {}) {
  const granted = !!(o && o.granted);
  return { layer: int(o && o.layer, 1, 15), points: granted ? 100 : int(o && o.points, 0, 100), granted, day: /^d\d{8}$/.test(String((o && o.day) || '')) ? String(o.day) : null };
}
const pad2 = n => String(n).padStart(2, '0');
export const bigOf = I => (I.granted ? 'ACCESS GRANTED' : `LAYER ${pad2(I.layer)}`);
export const statOf = I => `${I.points} ${I.points === 1 ? 'POINT' : 'POINTS'}`;
/** THE BIG FIVE (share-today.js): the big result + ONE stat line — text only */
export const fiveLine = ({ inputs } = {}) => { const I = brInputs(inputs); return { big: bigOf(I), stat: statOf(I) }; };
/** the plain line */
export const shareLine = (inputs, site = 'neonspeakeasy.com') => { const I = brInputs(inputs); return `BREACH · ${bigOf(I)} · ${statOf(I)} · ${site}`; };

// THE EYE IN THE PYRAMID — the ticket's own shape (js/daily/ticket-art.js TICKET_ART.breach) in its 24 box
const TRI = 'M12 2.9l9.5 16.9H2.5z', LIDS = 'M6.4 14.9c3.5-4.3 7.7-4.3 11.2 0-3.5 4.3-7.7 4.3-11.2 0z';
/** the art centred at (cx, cy), `size` px a side: neon tubes by night (a glow + a light core), the plain ink by day; the iris an AMBER disc, the slit dark */
export function paintEye(c, look, cx, cy, size) {
  if (typeof Path2D !== 'function') return;
  const day = look === 'day', ink = inkOf('breach', day ? 'day' : 'night'), k = size / 24;
  c.save();
  c.translate(cx - 12 * k, cy - 11.6 * k); c.scale(k, k);
  c.lineCap = 'round'; c.lineJoin = 'round';
  const tubes = [new Path2D(TRI), new Path2D(LIDS)];
  if (!day) { c.shadowColor = ink; c.shadowBlur = 14 * size / 240; }
  c.strokeStyle = ink; c.lineWidth = 1.7;
  for (const p of tubes) c.stroke(p);
  c.shadowBlur = 0;
  if (!day) { c.strokeStyle = 'rgba(255,255,255,0.72)'; c.lineWidth = 0.6; for (const p of tubes) c.stroke(p); }
  // THE IRIS IS AMBER (THE FABLE REVIEW — the owner, Dec 20: the room's eye colour; the tubes stay the pair's blue) — its own amber glow by night
  const iris = day ? BREACH_IRIS.day : BREACH_IRIS.night;
  if (!day) { c.shadowColor = iris; c.shadowBlur = 10 * size / 240; }
  c.fillStyle = iris; c.beginPath(); c.arc(12, 14.9, 2.15, 0, Math.PI * 2); c.fill();
  c.shadowBlur = 0;
  c.strokeStyle = '#04121a'; c.lineWidth = 0.95; c.beginPath(); c.moveTo(12, 13.45); c.lineTo(12, 16.35); c.stroke();
  c.restore();
}
/** a few faint terminal scanlines behind the art (the terminal's look — night only) */
function scan(c, x, y, w, h) {
  c.save(); c.fillStyle = 'rgba(70, 255, 140, 0.05)';
  for (let i = 0; i < h; i += 8) c.fillRect(x, y + i, w, 3);
  c.restore();
}

/** SHARE TODAY's SECTION on THE ONE RULE (share-today.js scales it — every section the same) */
export function paintSection(c, { inputs, look = 'night', W = 1080, ink = null } = {}) {
  const I = brInputs(inputs), R = RHYTHM, cx = W / 2;
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  paintName(c, look, NAME, cx, R.nameY, R.namePx, W - 2 * R.COL, null, ink);
  paintBig(c, look, bigOf(I), cx, R.bigY, R.bigPx, W - 2 * R.COL);
  paintStat(c, look, statOf(I), cx, R.statY, R.statPx, W - 2 * R.COL);
  paintEye(c, look, cx, R.artY + R.artH / 2, R.artH * 0.86);
  c.restore();
}

const CARD = { night: { dim: 'rgba(226,222,246,0.72)' }, day: { dim: '#3a5582' } };
function dateOf(day) {
  const m = /^d(\d{4})(\d{2})(\d{2})$/.exec(String(day || ''));
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).replace(',', '').toUpperCase() : '';
}
/** BREACH's OWN card (the day's only finished daily — share-today.js — and the locked terminal's SHARE) on share.js#OWN */
export function renderShare({ inputs, look = 'night' } = {}) {
  const I = brInputs(inputs), day = look === 'day', L = CARD[day ? 'day' : 'night'];
  const { cv, c, W, H } = shareFrame({ bg0: day ? '#9fcdff' : '#03100a', bg1: day ? '#f2f8ff' : '#020607', dim: L.dim }, look);
  if (!day) {
    const hz = c.createRadialGradient(W / 2, OWN.artY + 260, 0, W / 2, OWN.artY + 260, 640); hz.addColorStop(0, 'rgba(79,214,255,0.13)'); hz.addColorStop(1, 'rgba(79,214,255,0)'); c.fillStyle = hz; c.fillRect(0, 0, W, H);
    scan(c, 0, OWN.artY - 20, W, OWN.artBot - OWN.artY + 40);
  }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  paintName(c, look, NAME, W / 2, OWN.nameY, OWN.namePx, W - 120, null, nameInkOf('breach', look, 'share'));
  paintBig(c, look, bigOf(I), W / 2, OWN.bigY, OWN.bigPx * (I.granted ? 0.78 : 1), W - 160);
  paintStat(c, look, statOf(I), W / 2, OWN.statY, OWN.statPx, W - 120);
  paintEye(c, look, W / 2, (OWN.artY + OWN.artBot) / 2, 470);
  shareFoot(c, { note: dateOf(I.day), dim: L.dim, color: day ? '#007f9e' : inkOf('breach', 'night'), W, look });
  return cv;
}
