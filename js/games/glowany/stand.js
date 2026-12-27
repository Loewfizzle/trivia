// GLOW WORDS ANY TIME — BETWEEN TWO ROUNDS (docs/glow.md "ANY TIME"): the dark card with everybody's points. The rows stand in the order of before, with what this round brought; then
// they slide into the new one. The totals once shown never change. Transform + opacity only.
import { h } from '../../ui/dom.js';
import { serverNow } from '../../firebase.js';
import { standingsAfter, byLine, nextIn, nextLine } from './logic.js';
import { glassCard } from './glass.js';
import { REDUCED } from './table.js';

/** when the rows turn from the old order into the new one (ms after the card stands) */
export const SLIDE_AT = 2400;
export const ROW = Object.freeze({ h: 38, least: 27 });
/** the card's own height without its rows: the title, the best word, the line at its foot, the gaps between them */
const FOOT = 156;

/** PURE: what the card says → { rows: [{ uid, name, was: { at, rank, p }, now: { at, rank, p }, gain }], best } in the old order */
export function standRows(game, nameOf) {
  const r = Number(game.r) || 0, uids = Object.keys(game.participants || {}), before = r > 0 ? standingsAfter(game, r) : uids.slice().sort((a, b) => (nameOf(a) < nameOf(b) ? -1 : 1)).map(uid => ({ uid, rank: 1, p: 0 })), after = standingsAfter(game, r + 1), got = (game.res && game.res[r]) || {};
  return before.map((b, i) => { const j = after.findIndex(x => x.uid === b.uid), a = after[j]; return { uid: b.uid, name: nameOf(b.uid), was: { at: i, rank: r > 0 ? b.rank : 0, p: b.p }, now: { at: j, rank: a.rank, p: a.p }, gain: Number((got[b.uid] || {}).p) || 0 }; });
}

/** `still` = everything stands at once (a refresh in the middle, reduced motion) · next() → the next board's GO, once this phone has it (null: no round comes after this one) */
export function standCard(table, host, { game, me, nameOf, colorOf, still = false, next = null }) {
  const rows = standRows(game, nameOf), n = rows.length, best = game.bw && game.bw[game.r], calm = still || REDUCED();
  const els = rows.map(x => { const place = h('span.ga-st-n'), sum = h('span.ga-st-s'), el = h('li.ga-st', { class: x.uid === me ? 'is-me' : null, style: { '--c': colorOf(x.uid) }, dataset: { uid: x.uid } }, h('i.ga-st-bar', { 'aria-hidden': 'true' }), place, h('span.ga-st-w', x.name), h('span.ga-st-g', `+${x.gain}`), sum); return { x, el, place, sum }; });
  const list = h('ol.ga-sts', ...els.map(e => e.el)), late = h('p.ga-late'), bestEl = h('p.ga-bw', ...(best ? [h('span', 'BEST WORD'), ' ', h('b', `${best.w} +${best.p}`), h('small', byLine(best.by, nameOf))] : [h('span', 'NO WORDS THIS ROUND')])), soon = next ? h('p.ga-next') : null;
  const card = glassCard(table, host, { cls: '.ga-stand', label: 'the standings', kids: [h('h2.ga-st-h', `ROUND ${game.r + 1} OF ${game.rounds}`), list, bestEl, late, soon] });
  let step = ROW.h, turned = false, t = 0, nextT = 0, sec = Infinity;
  const put = () => { for (const e of els) { const w = turned ? e.x.now : e.x.was; e.el.style.transform = `translateY(${(w.at * step).toFixed(1)}px)`; e.place.textContent = w.rank ? String(w.rank) : '–'; e.sum.textContent = String(w.p); } };
  function size() { const F = table.fit(); if (!F) return; const X = table.machine.boxes(), room = X.strip.y + X.strip.h - X.lcd.y - (soon ? FOOT : 128); step = Math.max(ROW.least, Math.min(ROW.h + 6, room / Math.max(n, 5))); list.style.setProperty('--rh', `${(step - 4).toFixed(1)}px`); list.style.height = `${(step * n - 4).toFixed(1)}px`; put(); card.fit(); }
  const turn = () => { turned = true; list.classList.add('is-turned'); put(); card.el.dataset.told = '1'; };
  if (calm) { turned = true; list.classList.add('is-still', 'is-turned'); card.el.dataset.told = '1'; } else t = setTimeout(turn, SLIDE_AT);
  size();
  /** NEXT ROUND IN n, on the second's own edge */
  const count = () => { const now = serverNow(); sec = nextIn({ now, at: game.phaseStartAt, go: next(), was: sec }); soon.textContent = nextLine(sec); if (sec > 0) nextT = setTimeout(count, 100); };
  if (soon) count();
  return { el: card.el, fit: size, late(on) { late.textContent = on ? 'YOUR WORDS CAME TOO LATE' : ''; card.fit(); }, off() { clearTimeout(t); clearTimeout(nextT); card.off(); } };
}
