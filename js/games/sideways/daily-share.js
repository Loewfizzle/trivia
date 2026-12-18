// SIDEWAYS' DAILY — SHARE TODAY's SECTION + its OWN card (SIDEWAYS DAILY B — docs/sideways.md "THE DAILY" (DAILY B); THE ONE RULE:
// js/daily/share.js#RHYTHM). LAZY: registered in js/daily/share-today.js#SECTIONS (loaded only when a card is drawn — never in SIDEWAYS' preload
// graph, never its budget). The inputs are the SERVER's judged tries, SPOILER-FREE (api/_lib/sideways-tries.js#shareOf: each try's corners,
// PERFECT, cops escaped, its cause, the best's index, NEW DAILY BEST) — NEVER the course, the seed or a move.
//   the section = SIDEWAYS (white — no win / lose) · the big "63 CORNERS" (the house gold on a NEW DAILY BEST) · ONE stat line ("14 PERFECT ·
//     2 COPS ESCAPED" · "14 PERFECT · BUSTED" · "14 PERFECT") · THE ART = SIDEWAYS' own mark, THE CHEVRONS (core/marks.js — the corner sign)
//   THE BIG FIVE's line (share-today.js — text only): { big: "63 CORNERS", stat: "14 PERFECT · 2 COPS ESCAPED" } · the text line:
//   "SIDEWAYS · 63 CORNERS · 14 PERFECT · 2 COPS ESCAPED · neonspeakeasy.com"
//   swInputs(o) — PURE (the only keys) · bestOf(I) · statLine(…) — PURE · paintSection(c, …) · renderShare(…) · prepDaily(…) (the end card's SHARE)
import { RHYTHM, OWN, shareFrame, shareFoot, prepShare, base64Of, SHARE_LINK_KEY, paintName, paintBig, paintStat } from '../../daily/share.js';
import { shortByCorners, reachedShort } from './districts.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { inkOf } from '../../daily/ticket-art.js';
import { MARKS } from '../../core/marks.js';
import { nameInkOf } from '../../daily/ticket-art.js';   // (THE TICKET NAMES' LAST TWO, Dec 12: its OWN card's name in its ticket's ink — night bright, day darkened as far as its sky needs)

export const NAME = 'SIDEWAYS';
export const TRIES = 3;
/** the most corners a share shows (no ceiling in the game — bounded only against nonsense) */
export const TOP = 99999;
const CAUSES = ['out', 'car', 'jump', 'cop', 'cap'];

const int = (v, max) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : null; };
const arr = (a, f) => Array.from({ length: TRIES }, (_, i) => f(Array.isArray(a) ? a[i] : null));
/** PURE: the card's only inputs — { c: [corners | null ×3], p: [PERFECT | null], e: [cops escaped | null], w: [cause | ''], b: the best try's
 *  index (−1 none — the most corners, then PERFECT), nb: NEW DAILY BEST, day } (anything else dropped) */
export function swInputs(o = {}) {
  const c = arr(o && o.c, v => (v == null ? null : int(v, TOP)));
  const p = arr(o && o.p, v => (v == null ? null : int(v, TOP))), e = arr(o && o.e, v => (v == null ? null : int(v, 999)));
  const w = arr(o && o.w, v => (CAUSES.includes(v) ? v : '')), g = arr(o && o.g, v => (v == null ? null : int(v, 999)));   // (v13: the try's STAGE — its zone; a try kept before v13 has none)
  let b = Number.isInteger(o && o.b) && o.b >= 0 && o.b < TRIES && c[o.b] != null ? o.b : -1;
  if (b < 0) c.forEach((v, i) => { if (v != null && (b < 0 || v > c[b] || (v === c[b] && (p[i] || 0) > (p[b] || 0)))) b = i; });
  return { c, p, e, w, g, b, nb: !!(o && o.nb), day: /^d\d{8}$/.test(String((o && o.day) || '')) ? String(o.day) : null };
}
/** the kept try's numbers → { c, p, e, w } (none played: zeros) */
export const bestOf = I => (I.b >= 0 ? { c: I.c[I.b] || 0, p: I.p[I.b] || 0, e: I.e[I.b] || 0, w: I.w[I.b] || '', g: I.g ? I.g[I.b] : null } : { c: 0, p: 0, e: 0, w: '', g: null });
export const cornersLine = n => `${n} ${n === 1 ? 'CORNER' : 'CORNERS'}`;
/** THE ONE STAT LINE (the owner's words): "14 PERFECT · 2 COPS ESCAPED" — a try the cop caught: "14 PERFECT · BUSTED" (BUSTED takes the cops'
 *  place) — no chase escaped: "14 PERFECT" */
export function statLine({ p = 0, e = 0, w = '', c = 0, g = null } = {}) {
  const P = `${Math.max(0, Math.floor(Number(p) || 0))} PERFECT`, E = Math.max(0, Math.floor(Number(e) || 0));
  // (THE WEATHER ZONES: the zone the kept try reached rides IN the one line — "14 PERFECT · THE SNOW · 2 COPS ESCAPED"; the painter fits it)
  // (v13: a try's corners hold its GOLD GEMS too — its zone comes from the STAGE it reached when the server kept it; by the corners before v13)
  return [P, g != null ? reachedShort(g) : shortByCorners(c), w === 'cop' ? 'BUSTED' : E > 0 ? `${E} ${E === 1 ? 'COP' : 'COPS'} ESCAPED` : ''].filter(Boolean).join(' · ');
}
/** THE BIG FIVE (share-today.js): the big result + ONE stat line — text only */
export const fiveLine = ({ inputs } = {}) => { const B = bestOf(swInputs(inputs)); return { big: cornersLine(B.c), stat: statLine(B) }; };
/** the plain line */
export const shareLine = (inputs, site = 'neonspeakeasy.com') => { const B = bestOf(swInputs(inputs)); return `SIDEWAYS · ${cornersLine(B.c)} · ${statLine(B)} · ${site}`; };

/** THE ART: THE CHEVRONS (core/marks.js — the owner's tubes: the white plate, three red chevrons, the grey post) `s` units square, centred on
 *  (cx, cy). Night: each tube in its colour with a soft glow · day: the plate's red edge under it (the ticket's way — else the white vanishes) */
export function paintMark(c, look, cx, cy, s) {
  const M = MARKS.sideways, k = s / 100, day = look === 'day';
  if (!M || typeof Path2D !== 'function') return;
  c.save();
  c.translate(cx - s / 2, cy - s / 2); c.scale(k, k);
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const t of M.tubes) {
    const P = new Path2D(t.d), w = t.w || M.w || 6;
    if (day && t.o) { c.strokeStyle = t.o; c.lineWidth = w + 3; c.stroke(P); }
    if (!day) { c.shadowColor = t.col; c.shadowBlur = s * 0.05; }   // (a blur is never scaled by the transform: device units)
    c.strokeStyle = t.col; c.lineWidth = w; c.stroke(P);
    c.shadowBlur = 0;
  }
  c.restore();
}

/** SHARE TODAY's SECTION on THE ONE RULE (share-today.js scales it — every section the same) */
export function paintSection(c, { inputs, look = 'night', W = 1080, ink = null } = {}) {   // (THE TICKET NAME IN ITS OWN COLOUR, Dec 12: `ink` = its ticket's name ink from SHARE TODAY — ticket-art.js#nameInkOf; its own card: none)
  const I = swInputs(inputs), B = bestOf(I), R = RHYTHM, cx = W / 2;
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  paintName(c, look, NAME, cx, R.nameY, R.namePx, W - 2 * R.COL, null, ink);   // (its ticket's ink in SHARE TODAY; WHITE alone — the daily has no win / lose)
  paintBig(c, look, cornersLine(B.c), cx, R.bigY, R.bigPx, W - 2 * R.COL, { gold: I.nb });   // (THE PERSONAL-BEST CARD: a NEW DAILY BEST in the house gold)
  paintStat(c, look, statLine(B), cx, R.statY, R.statPx, W - 2 * R.COL);
  paintMark(c, look, cx, R.artY + R.artH / 2, Math.min(R.artH - 10, 150));
  c.restore();
}

const CARD = { night: { bg0: '#0d0722', bg1: '#05040e', dim: 'rgba(226,222,246,0.72)' }, day: { bg0: '#9fcdff', bg1: '#f2f8ff', dim: '#3a5582' } };
export function dateOf(day) {
  const m = /^d(\d{4})(\d{2})(\d{2})$/.exec(String(day || ''));
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).replace(',', '').toUpperCase() : '';
}
/** SIDEWAYS' OWN card (the day's only finished daily — share-today.js draws a single daily's own card — and the end card's SHARE) on share.js#OWN */
export function renderShare({ inputs, look = 'night' } = {}) {
  const I = swInputs(inputs), B = bestOf(I), day = look === 'day', L = CARD[day ? 'day' : 'night'];
  const { cv, c, W, H } = shareFrame(L, look);
  if (!day) { const hz = c.createRadialGradient(W / 2, -80, 0, W / 2, -80, 700); hz.addColorStop(0, 'rgba(167,123,255,0.18)'); hz.addColorStop(1, 'rgba(167,123,255,0)'); c.fillStyle = hz; c.fillRect(0, 0, W, H); }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  paintName(c, look, NAME, W / 2, OWN.nameY, OWN.namePx, W - 120, null, nameInkOf('sideways', look, 'share'));
  paintBig(c, look, cornersLine(B.c), W / 2, OWN.bigY, OWN.bigPx, W - 160, { gold: I.nb });
  paintStat(c, look, statLine(B), W / 2, OWN.statY, OWN.statPx, W - 120);
  paintMark(c, look, W / 2, (OWN.artY + OWN.artBot) / 2, 400);
  shareFoot(c, { note: dateOf(I.day), dim: L.dim, color: day ? '#2f86ff' : inkOf('sideways', 'night'), W, look });
  return cv;
}
export const prepSw = ({ inputs, look = 'night' } = {}) => prepShare(async () => ({ cv: renderShare({ inputs, look }), name: 'sideways-daily.png', line: shareLine(inputs) }));
/** THE END CARD's SHARE (daily-run.js): the SERVER's share inputs for today's SIDEWAYS (`today { share }` — never the phone's own numbers), the
 *  card drawn when the end card shows; the LINK made at the first tap (/api daily shareCard — the server takes it only with its own judged finish) */
export function prepDaily({ day, look = 'night' } = {}) {
  return prepShare(async () => {
    const C = await lazyImport(import('../../daily/contract.js'), '../../daily/contract.js');
    const r = await C.dailyShare().catch(() => null);
    const inputs = r && (!day || r.day === day) && r.share && r.share.sideways;
    if (!inputs) return null;
    const upload = async half => {
      const K = await lazyImport(import('../kit/share-run.js'), '../kit/share-run.js');
      const png = await K.fitPng(half);
      if (!png) return '';
      const res = await C.dailyShareCard(r.day, ['sideways'], await base64Of(png)).catch(() => null);
      // (FREEFALL's FRESH-EYES REVIEW #2: the day has ONE link — this card just took it: SHARE TODAY's remembered link is dropped)
      if (res && res.path) { try { localStorage.removeItem(SHARE_LINK_KEY); } catch { /* private mode */ } }
      return res && res.path ? new URL(res.path, location.origin).href : '';
    };
    return { cv: renderShare({ inputs, look }), name: 'sideways-daily.png', line: shareLine(inputs), upload, onTap: true };
  });
}
