// THE POINTS BREAKDOWN (THE PLAYERS' PASS — the owner, Dec 15: "players asked" — docs/progression.md "THE POINTS BREAKDOWN"; css/daily.css `.dy-wp-*`).
// LAZY: loaded at a RACE row's tap (js/daily/week-tab.js — THIS WEEK + THE BOARD's RACE tab), never at boot. ONE /api/daily call (`weekPoints` —
// api/_lib/week.js#pointsView) → THE SHEET (ui/sheet.js), top to bottom:
//   the player's SLIM CARD (a tap = their page, as the row's card was) → one row per daily in the tickets' order: its mark + its name in its ticket's
//   ink (THE SHEET is dark in BOTH looks — THE SHELL — so the BRIGHT ink in both, as the ticket's own pop-up: daily/end-sheet.js) + its points over
//   the WHOLE week, right, big ("—" = not played this week) → MON–SUN: each day's total, the dropped days dimmed (no word on them), a day with no
//   points empty → "2 LOWEST DAYS DROPPED  −74" (none dropped = no line) → the TOTAL (= THE RACE's row).
// THE PLACE BONUS (the owner, Dec 18–19 — docs/progression.md "THE PLACE BONUS"): a PLACE BONUS row under the dailies (the week's places summed —
//   the server's `bonus`; a day: that day's) + TAP A DAY's own lines, one a place: "1ST · THE PASSWORD  +15" (each day's `b`, sent with the sheet) —
//   in the foot's shared cell, its room kept for the day with the most places, so a day box never moves under the finger.
// THE PHONE COMPUTES NOTHING: every number is the server's (tests/week-points.test.mjs keeps it so). The sheet opens AT ONCE with the card (the
// row's own face) and fills in place when the answer lands (THE TAP WATCH: never under a finger — ui/tapwatch.js#afterTap).
import { h } from '../ui/dom.js';
import { openSheet } from '../ui/sheet.js';
import { api } from '../profile/api.js';
import { afterTap } from '../ui/tapwatch.js';
import { tubeButton } from '../ui/components.js';
import { stripKit, stripFor, stripFx, markMine } from '../ui/strip-board.js';
import { TICKET_ART, nameInkOf } from './ticket-art.js';
import { weekLabel } from './week-text.js';
import { dropLine } from '../core/week-points.js';
const HTML = Symbol.for('ns.html');   // (THE LOCKDOWN PASS — markup only through this code-only key — js/ui/dom.js#HTML)

export const WD = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
/** TAP A DAY's bottom line ("MONDAY 312") */
export const DAY_NAMES = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
const ptsOf = n => `${n} ${n === 1 ? 'PT' : 'PTS'}`;
/** a place's word ("1ST" · "2ND" · "3RD") */
export const placeWord = n => `${n}${n === 1 ? 'ST' : n === 2 ? 'ND' : n === 3 ? 'RD' : 'TH'}`;
/** THE PLACE BONUS row's mark: a three-step podium (drawn like the tickets' marks — a tube + its white core) */
const PODIUM = '<svg viewBox="0 0 28 28" aria-hidden="true"><g class="t"><path d="M3 23h22M10.5 23V11h7v12M3.5 23v-7h7M17.5 23v-5h7"/><path d="M14 4.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6"/></g><g class="c"><path d="M3 23h22M10.5 23V11h7v12M3.5 23v-7h7M17.5 23v-5h7"/></g></svg>';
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
    // THE RESCORE (Dec 17 — docs/progression.md "THE POINTS BREAKDOWN"): THE OUT OF ("259 / 300" — the server's `mx`, only on a week from the
    // line on: `r.of`) + TAP A DAY (a played day box → the rows show THAT day; the same box again or BACK TO WEEK → the week). Every number the
    // server's (each day's `g` / `mx` / `on` came with the sheet — a tap loads nothing); the rows are built ONCE and set in place.
    const rows = (r.games || []).map(g => {
      const ink = nameInkOf(g.ticket || g.id, 'night');
      const p = h('span.dy-wp-p', { 'aria-hidden': 'true' }), mx = h('small.dy-wp-mx', { 'aria-hidden': 'true' });
      const li = h('li.dy-wp-g', { style: { '--tk': ink }, dataset: { id: g.id } },
        h('span.dy-wp-mark', { 'aria-hidden': 'true', [HTML]: TICKET_ART[g.ticket] || TICKET_ART.star }),
        h('b.dy-wp-name', { 'aria-hidden': 'true' }, g.name),
        h('span.dy-wp-v', { 'aria-hidden': 'true' }, p, mx));
      return { g, li, p, mx };
    });
    const games = h('ol.dy-wp-games', { 'aria-label': 'Points by daily, the whole week' }, ...rows.map(x => x.li));
    // (THE PLACE BONUS: its row only when the week has a place — the week's sum, a day's own on TAP A DAY)
    const nameOf = id => { const g = (r.games || []).find(x => x.id === id); return (g && g.name) || String(id).toUpperCase(); };
    const inkOf = id => { const g = (r.games || []).find(x => x.id === id); return nameInkOf((g && g.ticket) || id, 'night'); };
    const bonusP = h('span.dy-wp-p', { 'aria-hidden': 'true' });
    const bonusRow = r.bonus > 0 ? h('li.dy-wp-g.is-bonus', { style: { '--tk': '#ffc2ee' }, dataset: { id: 'bonus' } },
      h('span.dy-wp-mark', { 'aria-hidden': 'true', [HTML]: PODIUM }), h('b.dy-wp-name', { 'aria-hidden': 'true' }, 'PLACE BONUS'), h('span.dy-wp-v', { 'aria-hidden': 'true' }, bonusP)) : null;
    if (bonusRow) games.append(bonusRow);
    const placeMax = Math.max(0, ...(r.days || []).map(x => (x.b || []).length));
    const places = h('ol.dy-wp-pl', { 'aria-label': 'Places that day', style: { '--pl': String(placeMax) } });
    const other = r.other > 0 ? h('li.dy-wp-g.is-other', { 'aria-label': `Earlier dailies: ${ptsOf(r.other)}` }, h('span.dy-wp-mark', { 'aria-hidden': 'true' }), h('b.dy-wp-name', { 'aria-hidden': 'true' }, 'EARLIER DAILIES'), h('span.dy-wp-v', { 'aria-hidden': 'true' }, h('span.dy-wp-p', String(r.other)))) : null;
    if (other) games.append(other);
    const today = String(r.day || '');
    let open = null;   // (the day on show — null = the week)
    const boxes = (r.days || []).map((x, i) => {
      const drop = x.t > 0 && !x.c, later = today && x.d > today, tappable = x.t > 0 && !later;
      const cls = `${drop ? '.is-drop' : ''}${x.t > 0 ? '' : '.is-empty'}${later ? '.is-later' : ''}${x.d === today ? '.is-today' : ''}`;
      const label = `${WD[i]}: ${x.t > 0 ? `${ptsOf(x.t)}${drop ? ', dropped' : ''}` : 'no points'}`;
      const kids = [h('small', { 'aria-hidden': 'true' }, WD[i]), h('b', { 'aria-hidden': 'true' }, x.t > 0 ? String(x.t) : '')];
      return tappable
        ? h(`button.dy-wp-day${cls}`, { type: 'button', 'data-press': true, 'aria-pressed': 'false', dataset: { d: x.d }, 'aria-label': `${label} — show this day`, onclick: () => show(open === i ? null : i) }, ...kids)
        : h(`li.dy-wp-day${cls}`, { dataset: { d: x.d }, 'aria-label': label }, ...kids);
    });
    const days = h('ol.dy-wp-days', { 'aria-label': 'Each day’s points, Monday to Sunday — tap a played day to see it' }, ...boxes.map(b => (b.tagName === 'BUTTON' ? h('li.dy-wp-slot', b) : b)));
    const dl = r.drop && r.drop.n > 0 && !r.sum ? h('p.dy-wp-drop', h('span', dropLine(r.drop.n)), h('b', minus(r.drop.t))) : null;
    const total = h('div.dy-wp-total', { 'aria-label': `Total: ${ptsOf(r.total)}` }, h('span', { 'aria-hidden': 'true' }, 'TOTAL'), h('b', { 'aria-hidden': 'true' }, ptsOf(r.total)));
    const weekFoot = [...(dl ? [dl] : []), total];
    // (the day's name, DROPPED a small tag over it — THE FRESH-EYES REVIEW #1: "WEDNESDAY · DROPPED" on one line beside "312 / 700"
    //  overran a 390 phone; stacked, the longest line is the day's name)
    const dName = h('i.dy-wp-dn'), dDrop = h('small.dy-wp-dd');
    const dayLine = h('div.dy-wp-total.dy-wp-dayline', h('span', dName, dDrop), h('b'));
    // (BACK TO WEEK hides itself: the focus goes back to the day box it came from — never lost to the page — THE REVIEW #4)
    const back = tubeButton('BACK TO WEEK', { size: 'sm', cls: 'dy-wp-back', attrs: { 'data-press': true }, onClick: () => { const j = open; show(null); if (j != null && boxes[j] && boxes[j].focus) boxes[j].focus({ preventScroll: true }); } });
    // (the week's foot + the day's foot share ONE grid cell — the cell is as tall as the taller one, so the sheet never changes height between
    //  the two and a day box never moves under the finger; the one not on show is `.is-off` — visibility: hidden + aria-hidden: out of sight AND out of the words; never [hidden] — base.css makes that display: none)
    const wkF = h('div.dy-wp-wk', ...weekFoot), dayF = h('div.dy-wp-dy.is-off', { 'aria-hidden': 'true' }, back, ...(placeMax ? [places] : []), dayLine);   // (THE PLACE BONUS: the day's places between BACK and the day's line — their room the busiest day's)   // (BACK where the drop line was, the day's line where the TOTAL was — the same height: the eight-dailies sheet still fits a 375 × 667)
    const onShow = (el, on) => { el.classList.toggle('is-off', !on); if (on) el.removeAttribute('aria-hidden'); else el.setAttribute('aria-hidden', 'true'); };
    const foot = h('div.dy-wp-foot', wkF, dayF);
    /** the rows + the foot for the week (i = null) or day i — set in place (never rebuilt under a finger) */
    function show(i) {
      open = i;
      const x = i == null ? null : r.days[i];
      for (const R of rows) {
        const v = x ? ((x.g || {})[R.g.id] ?? null) : R.g.p, max = x ? (r.of && x.on && x.on.includes(R.g.id) ? r.pm || null : null) : (r.of ? R.g.mx || null : null);
        R.p.textContent = v == null ? '—' : String(v);
        R.mx.textContent = max ? `/ ${max}` : '';
        R.li.classList.toggle('is-none', v == null);
        R.li.setAttribute('aria-label', `${R.g.name}: ${v == null ? (x ? 'not played that day' : 'not played this week') : ptsOf(v)}${max ? ` of ${max}` : ''}`);
      }
      if (other) other.hidden = !!x;
      if (bonusRow) {
        const v = x ? (x.bt > 0 ? x.bt : null) : r.bonus;   // (the server's sums — the phone adds nothing)
        bonusP.textContent = v == null ? '—' : `+${v}`;
        bonusRow.classList.toggle('is-none', v == null);
        bonusRow.setAttribute('aria-label', `Place bonus: ${v == null ? (x ? 'no place that day' : 'none') : ptsOf(v)}`);
      }
      if (placeMax) {
        const list = (x && x.b) || [];
        places.classList.toggle('is-drop', !!(x && x.t > 0 && !x.c));
        places.replaceChildren(...list.map(y => h('li.dy-wp-pli', { style: { '--tk': inkOf(y.id) }, 'aria-label': `${placeWord(y.n)} place, ${nameOf(y.id)}: plus ${ptsOf(y.p)}` },
          h('span', { 'aria-hidden': 'true' }, h('em', placeWord(y.n)), ' · ', h('i', nameOf(y.id))), h('b', { 'aria-hidden': 'true' }, `+${y.p}`))));
      }
      boxes.forEach((b, j) => { if (b.tagName === 'BUTTON') { b.classList.toggle('is-open', j === i); b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); } });
      games.setAttribute('aria-label', x ? `Points by daily, ${DAY_NAMES[i]}` : 'Points by daily, the whole week');
      if (x) {
        const dropped = x.t > 0 && !x.c;
        dName.textContent = DAY_NAMES[i]; dDrop.textContent = dropped ? 'DROPPED' : '';
        dayLine.lastChild.replaceChildren(String(x.t), ...(r.of && x.mx ? [h('small.dy-wp-mx', ` / ${x.mx}`)] : []));
        dayLine.setAttribute('aria-label', `${DAY_NAMES[i]}${dropped ? ', dropped' : ''}: ${ptsOf(x.t)}${r.of && x.mx ? ` of ${x.mx}` : ''}`);
        onShow(wkF, false); onShow(dayF, true);
        s.el.dataset.day = x.d;
      } else { onShow(wkF, true); onShow(dayF, false); delete s.el.dataset.day; }
    }
    show(null);
    body.replaceChildren(games, days, foot);
    s.el.dataset.total = String(r.total);
  }
  return { ...s, ready };
}
