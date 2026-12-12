// FREEFALL's DAILY — SHARE TODAY's SECTION + its OWN card (FREEFALL DAILY B — docs/freefall.md "THE DAILY — DAILY B"; THE ONE RULE:
// js/daily/share.js#RHYTHM). LAZY: registered in js/daily/share-today.js#SECTIONS (loaded only when a card is drawn — never in FREEFALL's preload
// graph). The inputs are the SERVER's, SPOILER-FREE (api/_lib/freefall-tries.js#shareOf: each try's floors, the best's index, NEW DAILY BEST) —
// NEVER the tower, the seed or a move.
//   the section = FREEFALL (white — no win / lose) · the big "84 FLOORS" · "BEST OF 3" (+ " · NEW DAILY BEST") · THE ART = 3 DEPTH BARS (~640 wide,
//     centred; each = that try's floors against the best, cut every 10 floors; the best lit in FREEFALL's ticket ink, the others dim; an unplayed
//     try = an empty outline)
//   THE BIG FIVE's line (share-today.js): { big: "84 FLOORS", stat: "BEST OF 3" } · the text line: "FREEFALL · BEST OF 3 · 84 FLOORS"
//   ffInputs(o) — PURE (the only keys) · barsOf(inputs, w) — PURE (each bar's length + kind + its floors) · paintSection(c, …) · renderShare(…)
import { RHYTHM, OWN, shareFrame, shareFoot, prepShare, base64Of, SHARE_LINK_KEY, paintName, paintBig, paintStat } from '../../daily/share.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { inkOf } from '../../daily/ticket-art.js';
import { nameInkOf } from '../../daily/ticket-art.js';   // (THE TICKET NAMES' LAST TWO, Dec 12: its OWN card's name in its ticket's ink — night bright, day darkened as far as its sky needs)

export const NAME = 'FREEFALL';
export const TRIES = 3;
/** the deepest floor a share shows (ENDLESS: a try falls past THE BOTTOM now — the real floors, bounded only against nonsense) */
export const BOTTOM = 99999;
/** the art's width on the card (units of the 1080-wide card) · a bar is cut every STEP floors */
export const BARS_W = 640, STEP = 10;
const DIM = { night: 'rgba(226,222,246,0.34)', day: 'rgba(22,48,92,0.28)' };
const RIM = { night: 'rgba(226,222,246,0.5)', day: 'rgba(22,48,92,0.42)' };

/** PURE: the card's only inputs — { t: [floors | null ×3], b: best index (-1 none), nb: NEW DAILY BEST, day } (anything else dropped) */
export function ffInputs(o = {}) {
  const t = Array.from({ length: TRIES }, (_, i) => { const v = o && Array.isArray(o.t) ? o.t[i] : null; return v == null || !Number.isFinite(Number(v)) ? null : Math.max(0, Math.min(BOTTOM, Math.floor(Number(v)))); });
  let b = Number.isInteger(o && o.b) && o.b >= 0 && o.b < TRIES && t[o.b] != null ? o.b : -1;
  if (b < 0) t.forEach((v, i) => { if (v != null && (b < 0 || v > t[b])) b = i; });
  return { t, b, nb: !!(o && o.nb), day: /^d\d{8}$/.test(String((o && o.day) || '')) ? String(o.day) : null };
}
export const bestFloors = I => (I.b >= 0 ? I.t[I.b] : 0);
export const floorsLine = n => `${n} ${n === 1 ? 'FLOOR' : 'FLOORS'}`;
export const statOf = I => `BEST OF ${TRIES}${I.nb ? ' · NEW DAILY BEST' : ''}`;
/** THE BIG FIVE (share-today.js): the big result + ONE stat line — text only */
export const fiveLine = ({ inputs } = {}) => ({ big: floorsLine(bestFloors(ffInputs(inputs))), stat: `BEST OF ${TRIES}` });
/** the plain line */
export const shareLine = (inputs, site = 'neonspeakeasy.com') => `FREEFALL · BEST OF ${TRIES} · ${floorsLine(bestFloors(ffInputs(inputs)))} · ${site}`;
/** PURE: the three bars — { len (0…w), kind: 'best' | 'try' | 'empty', f } — a played try's bar = its floors against the best (a 0-floor try a sliver) */
export function barsOf(inputs, w = BARS_W) {
  const I = ffInputs(inputs), top = Math.max(1, bestFloors(I));   // (a HELD try deeper than the honest best never outgrows it)
  return I.t.map((v, i) => (v == null ? { len: w, kind: 'empty', f: 0 } : { len: Math.max(w * 0.025, Math.min(w, w * v / top)), kind: i === I.b ? 'best' : 'try', f: v }));
}

/** THE ART: three depth bars, left-aligned in a centred column `w` wide, filling `h` (box from y) */
function paintBars(c, look, inputs, cx, y, h, w = BARS_W) {
  const L = look === 'day' ? 'day' : 'night', bars = barsOf(inputs, w), gap = h * 0.16, bh = (h - gap * (TRIES - 1)) / TRIES, x0 = cx - w / 2, ink = inkOf('freefall', L);
  const box = (x, by, bw) => { const r = Math.min(5, bh / 6, bw / 2); c.beginPath(); c.roundRect ? c.roundRect(x, by, bw, bh, r) : c.rect(x, by, bw, bh); };
  c.save();
  bars.forEach((b, i) => {
    const by = y + i * (bh + gap);
    if (b.kind === 'empty') { box(x0, by, b.len); c.setLineDash([10, 8]); c.lineWidth = 3; c.strokeStyle = RIM[L]; c.stroke(); c.setLineDash([]); return; }
    // (cut every STEP floors: the bar reads as floors passed — a 4-unit slot, never wider than a third of a step)
    const step = b.f > STEP ? b.len / (b.f / STEP) : b.len, slot = b.f > STEP ? Math.min(4, step / 3) : 0;
    c.fillStyle = b.kind === 'best' ? ink : DIM[L];
    if (b.kind === 'best' && L === 'night') { c.shadowColor = ink; c.shadowBlur = 16; }
    // (a last slice under a quarter of a step joins the one before it — never a sliver; the bar's length is its floors exactly)
    for (let x = 0; x < b.len - 0.5;) { let bw = Math.min(step, b.len - x), rest = b.len - x - bw; if (rest > 0.5 && rest < step / 4) { bw += rest; rest = 0; } const last = rest <= 0.5; box(x0 + x, by, bw - (last ? 0 : slot)); c.fill(); x += bw; }
    c.shadowBlur = 0;
  });
  c.restore();
}

/** SHARE TODAY's SECTION on THE ONE RULE (share-today.js scales it — every section the same) */
export function paintSection(c, { inputs, look = 'night', W = 1080, ink = null } = {}) {   // (THE TICKET NAME IN ITS OWN COLOUR, Dec 12: `ink` = its ticket's name ink from SHARE TODAY — ticket-art.js#nameInkOf; its own card: none)
  const I = ffInputs(inputs), R = RHYTHM, cx = W / 2;
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  paintName(c, look, NAME, cx, R.nameY, R.namePx, W - 2 * R.COL, null, ink);   // (its ticket's ink in SHARE TODAY; WHITE alone — the daily has no win / lose)
  paintBig(c, look, floorsLine(bestFloors(I)), cx, R.bigY, R.bigPx, W - 2 * R.COL, { gold: I.nb });   // (THE PERSONAL-BEST CARD: a NEW DAILY BEST in the house gold)
  paintStat(c, look, statOf(I), cx, R.statY, R.statPx, W - 2 * R.COL);
  paintBars(c, look, I, cx, R.artY + 18, R.artH - 30, Math.min(BARS_W, W - 2 * R.COL));
  c.restore();
}

const CARD = { night: { bg0: '#0b0820', bg1: '#05040e', dim: 'rgba(226,222,246,0.72)' }, day: { bg0: '#9fcdff', bg1: '#f2f8ff', dim: '#3a5582' } };
function dateOf(day) {
  const m = /^d(\d{4})(\d{2})(\d{2})$/.exec(String(day || ''));
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).replace(',', '').toUpperCase() : '';
}
/** FREEFALL's OWN card (the day's only finished daily — share-today.js draws a single daily's own card — and the end card's SHARE) on share.js#OWN */
export function renderShare({ inputs, look = 'night' } = {}) {
  const I = ffInputs(inputs), day = look === 'day', L = CARD[day ? 'day' : 'night'];
  const { cv, c, W, H } = shareFrame(L, look);
  if (!day) { const hz = c.createRadialGradient(W / 2, -80, 0, W / 2, -80, 700); hz.addColorStop(0, 'rgba(255,165,58,0.15)'); hz.addColorStop(1, 'rgba(255,165,58,0)'); c.fillStyle = hz; c.fillRect(0, 0, W, H); }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  paintName(c, look, NAME, W / 2, OWN.nameY, OWN.namePx, W - 120, null, nameInkOf('freefall', look, 'share'));
  paintBig(c, look, floorsLine(bestFloors(I)), W / 2, OWN.bigY, OWN.bigPx, W - 160, { gold: I.nb });
  paintStat(c, look, statOf(I), W / 2, OWN.statY, OWN.statPx, W - 120);
  paintBars(c, look, I, W / 2, OWN.artY + 70, 320, 760);
  shareFoot(c, { note: dateOf(I.day), dim: L.dim, color: day ? '#2f86ff' : inkOf('freefall', 'night'), W, look });
  return cv;
}
export const prepFf = ({ inputs, look = 'night' } = {}) => prepShare(async () => ({ cv: renderShare({ inputs, look }), name: 'freefall-daily.png', line: shareLine(inputs) }));
/** THE END CARD's SHARE (daily-run.js): the SERVER's share inputs for today's FREEFALL (`today { share }` — never the phone's own numbers), the card
 *  drawn when the end card shows; the LINK made at the first tap (/api daily shareCard — the server takes it only with its own judged finish) */
export function prepDaily({ day, look = 'night' } = {}) {
  return prepShare(async () => {
    const C = await lazyImport(import('../../daily/contract.js'), '../../daily/contract.js');
    const r = await C.dailyShare().catch(() => null);
    const inputs = r && (!day || r.day === day) && r.share && r.share.freefall;
    if (!inputs) return null;
    const upload = async half => {
      const K = await lazyImport(import('../kit/share-run.js'), '../kit/share-run.js');
      const png = await K.fitPng(half);
      if (!png) return '';
      const res = await C.dailyShareCard(r.day, ['freefall'], await base64Of(png)).catch(() => null);
      // (THE FRESH-EYES REVIEW #2: the day has ONE link — this card just took it: SHARE TODAY's remembered link is dropped, its next tap uploads again)
      if (res && res.path) { try { localStorage.removeItem(SHARE_LINK_KEY); } catch { /* private mode */ } }
      return res && res.path ? new URL(res.path, location.origin).href : '';
    };
    return { cv: renderShare({ inputs, look }), name: 'freefall-daily.png', line: shareLine(inputs), upload, onTap: true };
  });
}
