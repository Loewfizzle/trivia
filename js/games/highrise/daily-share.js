// HIGH RISE's DAILY — SHARE TODAY's SECTION + its OWN card (HIGH RISE DAILY B — docs/highrise.md "THE DAILY"; THE ONE RULE: js/daily/share.js#RHYTHM).
// LAZY: registered in js/daily/share-today.js#SECTIONS (loaded only when a card is drawn — never in HIGH RISE's preload graph). The inputs are
// the SERVER's, SPOILER-FREE (api/_lib/highrise-daily.js#share → held.js#shareOf: the floors, the perfects, each landed floor's slab width +
// centre (in starting-slab units) + its perfect mark; NEW DAILY BEST; how it ended) — never the seed, never a tick.
//   the section = HIGH RISE (white — no win / lose) · the big "84 FLOORS" · "ONE SHOT · 32 PERFECTS" · THE ART = THE PLAYER'S TOWER: every
//     floor's slab stacked bottom-up where it landed, ~124 units wide at a full slab, filling the art box's height; the perfect floors lit in
//     HIGH RISE's ticket ink (a glow at night), the rest dim
//   the OWN card (HIGH RISE the day's only finished daily) = THE POSTER (share.js — approved Nov 20) + a small "DAILY · ONE SHOT" tag
//   THE BIG FIVE's line (share-today.js): { big: "84 FLOORS", stat: "ONE SHOT · 32 PERFECTS" }
import { RHYTHM, OWN, shareFrame, shareFoot, paintName, paintBig, paintStat, prepShare, base64Of } from '../../daily/share.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { inkOf } from '../../daily/ticket-art.js';
import { END_WORDS, dayTwist, twistName } from './logic.js';
import { RULE_SETS } from './rules.js';
import { nameInkOf } from '../../daily/ticket-art.js';   // (THE TICKET NAMES' LAST TWO, Dec 12: its OWN card's name in its ticket's ink — night bright, day darkened as far as its sky needs)

/** the held day's words (THE STALE-MODULE RULE: a lazy chunk never asks the boot's today-logic.js for a NEW export — pinned equal by a test) */
const BEING_CHECKED = 'YOUR SCORE IS BEING CHECKED';
export const NAME = 'HIGH RISE';
/** a full (starting) slab's width on the card, units of the 1080-wide card */
export const TOWER_W = 124;
/** the most a floor may stand on the card (a short tower is not stretched into fat bricks) */
export const SLAB_MAX = 12;
const DIM = { night: 'rgba(226,222,246,0.34)', day: 'rgba(22,48,92,0.3)' };

const num = (v, lo, hi) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : null; };
/** ENDLESS (Dec 1): the most floors a card reads — THE CEILING (rules.js; a run never stands higher) */
export const F_MAX = RULE_SETS.endless.ceiling;
/** PURE: the card's only inputs — { f, p, w[], x[], pf[], nb, chk (the day HELD for review: the stat line says so), day, c } (anything else dropped; the arrays cut to the floors, ≤ F_MAX) */
export function hrInputs(o = {}) {
  const f = Math.max(0, Math.min(F_MAX, Math.floor(Number(o && o.f) || 0))), p = Math.max(0, Math.min(f, Math.floor(Number(o && o.p) || 0)));
  const arr = (a, lo, hi) => (Array.isArray(a) ? a.slice(0, F_MAX).map(v => num(v, lo, hi)) : []);
  const w = arr(o && o.w, 0, 1.5), x = arr(o && o.x, -3, 3), pf = Array.isArray(o && o.pf) ? o.pf.slice(0, F_MAX).map(v => (v ? 1 : 0)) : [];
  const n = Math.min(w.length, x.length);
  return { f, p, w: w.slice(0, n), x: x.slice(0, n), pf: pf.slice(0, n), nb: !!(o && o.nb), chk: !!(o && o.chk), day: /^d\d{8}$/.test(String((o && o.day) || '')) ? String(o.day) : null, tw: twistName(o && o.tw) ? String(o.tw) : '',
    c: o && Object.prototype.hasOwnProperty.call(END_WORDS, o.c) ? o.c : null };
}
export const floorsLine = f => `${f} ${f === 1 ? 'FLOOR' : 'FLOORS'}`;
/** FUN PASS A — a twisted day's name ('GOLD FLOORS') in place of ONE SHOT on the stat line, the plain line + the own card's tag ('' = a plain day) */
export const twistOfDay = I => twistName(I && I.tw) || twistName(dayTwist(I && I.day));   // (the server's `tw` first — the day's own pick else)
export const statOf = I => (I.chk ? BEING_CHECKED : `${twistOfDay(I) || 'ONE SHOT'} · ${I.p} ${I.p === 1 ? 'PERFECT' : 'PERFECTS'}`);
/** THE BIG FIVE (share-today.js): the big result + ONE stat line */
export const fiveLine = ({ inputs } = {}) => { const I = hrInputs(inputs); return { big: floorsLine(I.f), stat: statOf(I) }; };
/** the plain line */
export const shareLine = (inputs, site = 'neonspeakeasy.com') => { const I = hrInputs(inputs); return `HIGH RISE · ${twistOfDay(I) || 'ONE SHOT'} · ${floorsLine(I.f)} · ${I.chk ? `${BEING_CHECKED} · ` : ''}${site}`; };

/** PURE: THE TOWER's slabs in a box (cx = its centre line, bottom = its foot, h = its height) → [{ x, y, w, h, lit }] bottom-up */
export function towerOf(inputs, { cx = 540, bottom = 0, h = 100, full = TOWER_W, max = SLAB_MAX } = {}) {
  const I = hrInputs(inputs), n = I.w.length;
  if (!n) return [];
  const sh = Math.min(max, h / n), gap = sh > 3 ? Math.min(1.2, sh * 0.16) : 0;
  return I.w.map((wv, i) => { const ww = Math.max(1.5, wv * full); return { x: cx + I.x[i] * full - ww / 2, y: bottom - (i + 1) * sh, w: ww, h: Math.max(0.6, sh - gap), lit: !!I.pf[i] }; });
}
function paintTower(c, look, inputs, cx, top, h, o = {}) {
  const L = look === 'day' ? 'day' : 'night', slabs = towerOf(inputs, { cx, bottom: top + h, h, ...o }), ink = inkOf('highrise', L);
  c.save();
  // the dim floors first, then the lit (perfect) ones over them — one glow pass at night
  c.fillStyle = DIM[L];
  for (const s of slabs) if (!s.lit) c.fillRect(s.x, s.y, s.w, s.h);
  if (L === 'night') { c.shadowColor = ink; c.shadowBlur = 10; }
  c.fillStyle = ink;
  for (const s of slabs) if (s.lit) c.fillRect(s.x, s.y, s.w, s.h);
  c.restore();
}

/** SHARE TODAY's SECTION on THE ONE RULE (share-today.js scales it — every section the same) */
export function paintSection(c, { inputs, look = 'night', W = 1080, ink = null } = {}) {   // (THE TICKET NAME IN ITS OWN COLOUR, Dec 12: `ink` = its ticket's name ink from SHARE TODAY — ticket-art.js#nameInkOf; its own card: none)
  const I = hrInputs(inputs), R = RHYTHM, cx = W / 2;
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  paintName(c, look, NAME, cx, R.nameY, R.namePx, W - 2 * R.COL, null, ink);   // (its ticket's ink in SHARE TODAY; WHITE alone — the daily has no win / lose)
  paintBig(c, look, floorsLine(I.f), cx, R.bigY, R.bigPx, W - 2 * R.COL, { gold: I.nb });   // (THE PERSONAL-BEST CARD: a NEW DAILY BEST in the house gold)
  paintStat(c, look, statOf(I), cx, R.statY, R.statPx, W - 2 * R.COL);
  paintTower(c, look, I, cx, R.artY + 14, R.artH - 18);
  c.restore();
}

/** HIGH RISE's OWN card (the day's only finished daily — share-today.js draws a single daily's own card) = THE POSTER + the "DAILY · ONE SHOT"
 *  tag in its mode line (always the night look — the poster's rule) */
export async function renderShare({ inputs } = {}) {
  const I = hrInputs(inputs);
  const S = await lazyImport(import('./share.js'), './share.js');
  const run = { floor: I.f, perfects: I.p, cause: I.c || '', made: I.c === 'made', mode: 'solo', name: '', pb: I.nb };   // (THE PERSONAL-BEST CARD: a NEW DAILY BEST = the gold + PERSONAL BEST · ENDLESS: the MOTHERSHIP's gold = a classic day's finish only — an endless day's card is its band's, solo's way)
  const hero = await S.loadHero(S.hiRunCard(run).hero);
  const card = { ...S.hiRunCard(run), mode: I.chk ? BEING_CHECKED : twistOfDay(I) ? `DAILY · ${twistOfDay(I)}` : DAILY_TAG };
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350;
  const c = cv.getContext('2d');
  if (!c) return null;
  S.paintPoster(c, card, hero);
  return cv;
}

// ---- TAP A TICKET (js/daily/end-sheet.js): the FINISHED run's end screen — the daily card's own frame in the look on screen (THE POSTER is night
// only): HIGH RISE · how it ended · the floors big (NEW DAILY BEST in the house gold) · ONE SHOT · the perfects · THE TOWER, its foot on one line
const CARD = { night: { bg0: '#0a0a22', bg1: '#05040e', dim: 'rgba(226,222,246,0.72)' }, day: { bg0: '#9fcdff', bg1: '#f2f8ff', dim: '#3a5582' } };
/** PURE: the tower's scale on that card — a short tower in big slabs, a tall one whole */
export const END_TOWER = Object.freeze({ full: 250, max: 26, top: 640, h: 480 });
export const endLine = I => (I.c ? END_WORDS[I.c] : '');
function dateOf(day) {
  const m = /^d(\d{4})(\d{2})(\d{2})$/.exec(String(day || ''));
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).replace(',', '').toUpperCase() : '';
}
export function renderEnd({ inputs, look = 'night' } = {}) {
  const I = hrInputs(inputs), day = look === 'day', L = CARD[day ? 'day' : 'night'], ink = inkOf('highrise', day ? 'day' : 'night'), E = END_TOWER;
  const { cv, c, W, H } = shareFrame(L, look), cx = W / 2;
  if (!day) { const hz = c.createRadialGradient(cx, -80, 0, cx, -80, 700); hz.addColorStop(0, 'rgba(79,214,255,0.15)'); hz.addColorStop(1, 'rgba(79,214,255,0)'); c.fillStyle = hz; c.fillRect(0, 0, W, H); }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  paintName(c, look, NAME, cx, OWN.nameY, OWN.namePx, W - 120, null, nameInkOf('highrise', look, 'share'));
  if (endLine(I)) paintStat(c, look, endLine(I), cx, 238, OWN.statPx, W - 120);
  paintBig(c, look, floorsLine(I.f), cx, OWN.bigY, OWN.bigPx, W - 160, { gold: I.nb });
  paintStat(c, look, I.nb ? `${statOf(I)} · NEW DAILY BEST` : statOf(I), cx, OWN.statY, OWN.statPx, W - 120);
  paintTower(c, look, I, cx, E.top, E.h, { full: E.full, max: E.max });
  c.save(); c.globalAlpha = 0.7; c.fillStyle = ink; c.fillRect(cx - 200, E.top + E.h + 4, 400, 3); c.restore();
  shareFoot(c, { note: dateOf(I.day), dim: L.dim, color: day ? '#2f86ff' : ink, W, look });
  return cv;
}
export const DAILY_TAG = 'DAILY · ONE SHOT';
export const prepHr = ({ inputs } = {}) => prepShare(async () => ({ cv: await renderShare({ inputs }), name: 'high-rise-daily.png', line: shareLine(inputs) }));
/** THE END CARD's SHARE (daily-run.js): the SERVER's share inputs for today's HIGH RISE (`today { share }` — never the phone's own numbers), THE
 *  POSTER drawn when the card shows; the LINK made at the first tap (the half-size PNG fitted under the cap → /api daily shareCard — the server
 *  takes it only with its own judged finish) — no link → the picture itself */
export function prepDaily({ day } = {}) {
  return prepShare(async () => {
    const C = await lazyImport(import('../../daily/contract.js'), '../../daily/contract.js');
    const r = await C.dailyShare().catch(() => null);
    const inputs = r && (!day || r.day === day) && r.share && r.share.highrise;
    if (!inputs) return null;
    const upload = async half => {
      const K = await lazyImport(import('../kit/share-run.js'), '../kit/share-run.js');
      const png = await K.fitPng(half);
      if (!png) return '';
      const res = await C.dailyShareCard(r.day, ['highrise'], await base64Of(png)).catch(() => null);
      return res && res.path ? new URL(res.path, location.origin).href : '';
    };
    return { cv: await renderShare({ inputs }), name: 'high-rise-daily.png', line: shareLine(inputs), upload, onTap: true };
  });
}
