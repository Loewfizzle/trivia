// GLOW WORDS' DAILY — SHARE TODAY's SECTION + its OWN card (DAILY B — docs/glow.md "THE SHARE"; THE ONE RULE: js/daily/share.js#RHYTHM). LAZY:
// registered in js/daily/share-today.js#SECTIONS (loaded only when a card is drawn). The inputs are the SERVER's, SPOILER-FREE
// (api/_lib/glow-run.js#shareOf: the points, the words, the longest word's LENGTH, the per-length counts, NEW DAILY BEST) — NEVER the grid or a word.
//   the section = GLOW WORDS (white — no win / lose) · the big "41 POINTS" (gold on a NEW DAILY BEST) · "23 WORDS" (+ " · NEW DAILY BEST") ·
//     THE ART = a small bar chart of the word lengths (3s · 4s · 5s · 6s · 7+), each bar in the ticket's green against the tallest, its count over it
//   THE BIG FIVE's line (share-today.js — text only): { big: "41 POINTS", stat: "23 WORDS" } · the text line: "GLOW WORDS · 41 POINTS · 23 WORDS"
//   gwInputs(o) — PURE (the only keys) · barsOf(inputs) — PURE · paintSection(c, …) · renderShare(…) · prepDaily(…) (the end card's SHARE)
import { RHYTHM, OWN, shareFrame, shareFoot, prepShare, base64Of, SHARE_LINK_KEY, paintName, paintBig, paintStat } from '../../daily/share.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { inkOf } from '../../daily/ticket-art.js';
import { lenBars, BAR_LABELS } from './play.js';
import { nameInkOf } from '../../daily/ticket-art.js';   // (THE TICKET NAMES' LAST TWO, Dec 12: its OWN card's name in its ticket's ink — night bright, day darkened as far as its sky needs)

export const NAME = 'GLOW WORDS';
const DIM = { night: 'rgba(226,222,246,0.3)', day: 'rgba(22,48,92,0.22)' };
const LABEL = { night: 'rgba(232,236,252,0.86)', day: '#2d4670' };
const FONT_N = '"Chakra Petch", system-ui, sans-serif';

const int = (v, max) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : 0; };
/** PURE: the card's only inputs — { p: points, n: words, lc: the 6 per-length digits, nb, day } (anything else dropped) */
export function gwInputs(o = {}) {
  return { p: int(o && o.p, 9999), n: int(o && o.n, 999), lc: /^[0-9a-z]{6}$/.test(String((o && o.lc) || '')) ? String(o.lc) : '000000', nb: !!(o && o.nb), day: /^d\d{8}$/.test(String((o && o.day) || '')) ? String(o.day) : null };
}
export const pointsLine = n => `${n} ${n === 1 ? 'POINT' : 'POINTS'}`;
export const wordsLine = n => `${n} ${n === 1 ? 'WORD' : 'WORDS'}`;
export const statOf = I => `${wordsLine(I.n)}${I.nb ? ' · NEW DAILY BEST' : ''}`;
/** THE BIG FIVE (share-today.js): the big result + ONE stat line — text only */
export const fiveLine = ({ inputs } = {}) => { const I = gwInputs(inputs); return { big: pointsLine(I.p), stat: wordsLine(I.n) }; };
/** the plain line (the owner's: "GLOW WORDS · N POINTS · N WORDS") */
export const shareLine = (inputs, site = 'neonspeakeasy.com') => { const I = gwInputs(inputs); return `GLOW WORDS · ${pointsLine(I.p)} · ${wordsLine(I.n)} · ${site}`; };
/** PURE: the five bars — { label, n, h (0…1 of the tallest; a played length never under 0.06) } */
export function barsOf(inputs) {
  const b = lenBars(gwInputs(inputs).lc), top = Math.max(1, ...b);
  return b.map((n, i) => ({ label: BAR_LABELS[i], n, h: n ? Math.max(0.2, n / top) : 0 }));
}

/** THE ART: five bars side by side in a centred column `w` wide, filling `h` from y (the counts over the bars, the lengths under them) */
function paintBars(c, look, inputs, cx, y, h, w) {
  const L = look === 'day' ? 'day' : 'night', bars = barsOf(inputs), ink = inkOf('glow', L), n = bars.length;
  const lab = Math.round(Math.max(34, h * 0.2)), top = Math.round(Math.max(32, h * 0.19)), bh = h - lab - top, gap = w * 0.06, bw = (w - gap * (n - 1)) / n, x0 = cx - w / 2;
  const box = (x, by, ww, hh, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, by, ww, hh, r) : c.rect(x, by, ww, hh); };
  c.save();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  bars.forEach((b, i) => {
    const x = x0 + i * (bw + gap), base = y + top + bh, hh = Math.max(4, b.h * bh);
    // (an unplayed length = a thin base line, never a bar)
    if (!b.n) { box(x, base - 4, bw, 4, 2); c.fillStyle = DIM[L]; c.fill(); }
    else {
      box(x, base - hh, bw, hh, Math.min(8, bw / 5, hh / 4));   // (never a capsule — a short bar keeps square-ish ends)
      c.fillStyle = ink;
      if (L === 'night') { c.shadowColor = ink; c.shadowBlur = 14; }
      c.fill(); c.shadowBlur = 0;
      c.fillStyle = LABEL[L]; c.font = `700 ${Math.round(top * 0.82)}px ${FONT_N}`;
      c.fillText(String(b.n), x + bw / 2, base - hh - top * 0.5);
    }
    c.fillStyle = LABEL[L]; c.font = `700 ${Math.round(lab * 0.8)}px ${FONT_N}`;
    c.fillText(b.label, x + bw / 2, base + lab * 0.58);
  });
  c.restore();
}

/** SHARE TODAY's SECTION on THE ONE RULE (share-today.js scales it — every section the same) */
export function paintSection(c, { inputs, look = 'night', W = 1080, ink = null } = {}) {   // (THE TICKET NAME IN ITS OWN COLOUR, Dec 12: `ink` = its ticket's name ink from SHARE TODAY — ticket-art.js#nameInkOf; its own card: none)
  const I = gwInputs(inputs), R = RHYTHM, cx = W / 2;
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  paintName(c, look, NAME, cx, R.nameY, R.namePx, W - 2 * R.COL, null, ink);   // (its ticket's ink in SHARE TODAY; WHITE alone — the daily has no win / lose)
  paintBig(c, look, pointsLine(I.p), cx, R.bigY, R.bigPx, W - 2 * R.COL, { gold: I.nb });
  paintStat(c, look, statOf(I), cx, R.statY, R.statPx, W - 2 * R.COL);
  paintBars(c, look, I, cx, R.artY + 4, R.artH - 8, Math.min(480, W - 2 * R.COL));
  c.restore();
}

const CARD = { night: { dim: 'rgba(226,222,246,0.72)' }, day: { dim: '#3a5582' } };
function dateOf(day) {
  const m = /^d(\d{4})(\d{2})(\d{2})$/.exec(String(day || ''));
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).replace(',', '').toUpperCase() : '';
}
/** GLOW WORDS' OWN card (the day's only finished daily — share-today.js draws a single daily's own card — and the end card's SHARE) on share.js#OWN */
export function renderShare({ inputs, look = 'night' } = {}) {
  const I = gwInputs(inputs), day = look === 'day', L = CARD[day ? 'day' : 'night'];
  const { cv, c, W, H } = shareFrame({ bg0: day ? '#9fcdff' : '#0b0820', bg1: day ? '#f2f8ff' : '#05040e', dim: L.dim }, look);
  if (!day) { const hz = c.createRadialGradient(W / 2, -80, 0, W / 2, -80, 700); hz.addColorStop(0, 'rgba(156,255,122,0.14)'); hz.addColorStop(1, 'rgba(156,255,122,0)'); c.fillStyle = hz; c.fillRect(0, 0, W, H); }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  paintName(c, look, NAME, W / 2, OWN.nameY, OWN.namePx, W - 120, null, nameInkOf('glow', look, 'share'));
  paintBig(c, look, pointsLine(I.p), W / 2, OWN.bigY, OWN.bigPx, W - 160, { gold: I.nb });
  paintStat(c, look, statOf(I), W / 2, OWN.statY, OWN.statPx, W - 120);
  paintBars(c, look, I, W / 2, OWN.artY + 40, 440, 700);
  shareFoot(c, { note: dateOf(I.day), dim: L.dim, color: day ? '#2f86ff' : inkOf('glow', 'night'), W, look });
  return cv;
}
export const prepGw = ({ inputs, look = 'night' } = {}) => prepShare(async () => ({ cv: renderShare({ inputs, look }), name: 'glow-words-daily.png', line: shareLine(inputs) }));
/** THE END CARD's SHARE (daily-run.js): the SERVER's share inputs for today's GLOW WORDS (`today { share }` — never the phone's own numbers), the
 *  card drawn when the end card shows; the LINK made at the first tap (/api daily shareCard — the server takes it only with its own judged finish) */
export function prepDaily({ day, look = 'night' } = {}) {
  return prepShare(async () => {
    const C = await lazyImport(import('../../daily/contract.js'), '../../daily/contract.js');
    const r = await C.dailyShare().catch(() => null);
    const inputs = r && (!day || r.day === day) && r.share && r.share.glow;
    if (!inputs) return null;
    const upload = async half => {
      const K = await lazyImport(import('../kit/share-run.js'), '../kit/share-run.js');
      const png = await K.fitPng(half);
      if (!png) return '';
      const res = await C.dailyShareCard(r.day, ['glow'], await base64Of(png)).catch(() => null);
      // (the day has ONE link — this card just took it: SHARE TODAY's remembered link is dropped, its next tap uploads again)
      if (res && res.path) { try { localStorage.removeItem(SHARE_LINK_KEY); } catch { /* private mode */ } }
      return res && res.path ? new URL(res.path, location.origin).href : '';
    };
    return { cv: renderShare({ inputs, look }), name: 'glow-words-daily.png', line: shareLine(inputs), upload, onTap: true };
  });
}
