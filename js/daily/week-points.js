// THE POINTS BREAKDOWN (THE PLAYERS' PASS — the owner, Dec 15: "players asked" — docs/progression.md "THE POINTS BREAKDOWN"; css/daily.css `.dy-wp-*`).
// LAZY: loaded at a RACE row's tap (js/daily/week-tab.js — THIS WEEK + THE BOARD's RACE tab), never at boot. ONE /api/daily call (`weekPoints` —
// api/_lib/week.js#pointsView) → THE SHEET (ui/sheet.js), top to bottom:
//   the player's SLIM CARD (a tap = their page, as the row's card was) → one row per daily in the tickets' order: its mark + its name in its ticket's
//   ink (THE SHEET is dark in BOTH looks — THE SHELL — so the BRIGHT ink in both, as the ticket's own pop-up: daily/end-sheet.js) + its points over
//   the WHOLE week, right, big ("—" = not played this week) → MON–SUN: each day's total, the dropped days dimmed (no word on them), a day with no
//   points empty → "2 LOWEST DAYS DROPPED  −74" (none dropped = no line) → the TOTAL (= THE RACE's row).
// THE PHONE COMPUTES NOTHING: every number is the server's (tests/week-points.test.mjs keeps it so). The sheet opens AT ONCE with the card (the
// row's own face) and fills in place when the answer lands (THE TAP WATCH: never under a finger — ui/tapwatch.js#afterTap).
import { h } from '../ui/dom.js';
import { openSheet } from '../ui/sheet.js';
import { api } from '../profile/api.js';
import { afterTap } from '../ui/tapwatch.js';
import { stripKit, stripFor, stripFx, markMine } from '../ui/strip-board.js';
import { TICKET_ART, nameInkOf } from './ticket-art.js';
import { weekLabel } from './week-text.js';
import { dropLine } from '../core/week-points.js';
const HTML = Symbol.for('ns.html');   // (THE LOCKDOWN PASS — markup only through this code-only key — js/ui/dom.js#HTML)

export const WD = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const ptsOf = n => `${n} ${n === 1 ? 'PT' : 'PTS'}`;
/** the minus a drop line reads ("−74", a real minus sign) */
export const minus = n => `−${n}`;

/**
 * opts: { target: { id } | { pid } | {} (you), face (the row's public face — the card drawn at once), me (your own row), name, week (the
 * week key on screen — the kicker), card: the slim card's tap attributes (the row's own opener → their page) | null }
 * → the sheet's api (+ `.ready` — a promise of the answer: the E2E waits on it)
 */
export function openWeekPoints({ target = {}, face = null, me = false, name = '', week = '', card = null } = {}) {
  let surface = null, closed = false;
  const slot = h('div.dy-wp-card', card || {});
  const body = h('div.dy-wp-body', { 'aria-busy': 'true' }, h('p.dy-quiet.dy-wp-wait', '…'));
  const s = openSheet({ kicker: week ? `THE RACE · ${weekLabel(week)}` : 'THE RACE', title: 'POINTS THIS WEEK', cls: 'dy-wp-sheet', label: `${String(name || 'Their').toUpperCase()} — points this week`,
    body: [slot, body], onClose: () => { closed = true; if (surface) { try { surface.destroy(); } catch { /* fine */ } surface = null; } } });
  const dress = pub => stripKit().then(K => {
    if (closed || !slot.isConnected || slot.querySelector('.vl-strip')) return;
    surface = K.liveList(slot, { label: 'week:points' });
    const strip = stripFor(K, pub || { n: name });
    slot.prepend(markMine(strip.el, !!me));
    stripFx(K, surface, strip, 1);
    slot.dataset.strips = '1';
  }).catch(() => {});
  if (face) dress(face);
  const ask = { id: target.id, pid: target.pid };
  const ready = api('daily', { action: 'weekPoints', ...(ask.id ? { id: ask.id } : ask.pid ? { pid: ask.pid } : {}) })
    .then(r => { if (!r || !Array.isArray(r.days)) throw new Error('no points'); return r; })
    .then(r => { afterTap(() => { if (closed) return; if (!face) dress(r.face || (me ? null : { n: name })); fill(r); }); return r; },
      e => { afterTap(() => { if (closed) return; body.removeAttribute('aria-busy'); body.replaceChildren(h('p.dy-quiet.dy-wp-down', e && e.status === 404 ? 'Not in this week’s race any more.' : 'The week is resting. Try again in a minute.')); }); throw e; });
  ready.catch(() => {});

  function fill(r) {
    body.removeAttribute('aria-busy');
    // (THE FRESH-EYES REVIEW #6: the week is the SERVER's — a list kept from before Monday 4 am names the old one; the answer's own week wins)
    const k = s.el.querySelector('.sh-t small');
    if (k && r.week && r.week !== week) k.textContent = `THE RACE · ${weekLabel(r.week)}`;
    const games = h('ol.dy-wp-games', { 'aria-label': 'Points by daily, the whole week' }, ...(r.games || []).map(g => {
      const ink = nameInkOf(g.ticket || g.id, 'night'), none = g.p == null;
      return h(`li.dy-wp-g${none ? '.is-none' : ''}`, { style: { '--tk': ink }, dataset: { id: g.id }, 'aria-label': `${g.name}: ${none ? 'not played this week' : ptsOf(g.p)}` },
        h('span.dy-wp-mark', { 'aria-hidden': 'true', [HTML]: TICKET_ART[g.ticket] || TICKET_ART.star }),
        h('b.dy-wp-name', { 'aria-hidden': 'true' }, g.name),
        h('span.dy-wp-p', { 'aria-hidden': 'true' }, none ? '—' : String(g.p)));
    }));
    if (r.other > 0) games.append(h('li.dy-wp-g.is-other', { 'aria-label': `Earlier dailies: ${ptsOf(r.other)}` }, h('span.dy-wp-mark', { 'aria-hidden': 'true' }), h('b.dy-wp-name', { 'aria-hidden': 'true' }, 'EARLIER DAILIES'), h('span.dy-wp-p', { 'aria-hidden': 'true' }, String(r.other))));
    const today = String(r.day || '');
    const days = h('ol.dy-wp-days', { 'aria-label': 'Each day’s points, Monday to Sunday' }, ...(r.days || []).map((x, i) => {
      const drop = x.t > 0 && !x.c, later = today && x.d > today;
      return h(`li.dy-wp-day${drop ? '.is-drop' : ''}${x.t > 0 ? '' : '.is-empty'}${later ? '.is-later' : ''}${x.d === today ? '.is-today' : ''}`, { dataset: { d: x.d }, 'aria-label': `${WD[i]}: ${x.t > 0 ? `${ptsOf(x.t)}${drop ? ', dropped' : ''}` : 'no points'}` },
        h('small', { 'aria-hidden': 'true' }, WD[i]), h('b', { 'aria-hidden': 'true' }, x.t > 0 ? String(x.t) : ''));
    }));
    const dl = r.drop && r.drop.n > 0 && !r.sum ? h('p.dy-wp-drop', h('span', dropLine(r.drop.n)), h('b', minus(r.drop.t))) : null;
    const total = h('div.dy-wp-total', { 'aria-label': `Total: ${ptsOf(r.total)}` }, h('span', { 'aria-hidden': 'true' }, 'TOTAL'), h('b', { 'aria-hidden': 'true' }, ptsOf(r.total)));
    body.replaceChildren(games, days, ...(dl ? [dl] : []), total);
    s.el.dataset.total = String(r.total);
  }
  return { ...s, ready };
}
