// THIS WEEK — SCORES' middle tab (the owner, Nov 29 — docs/progression.md "THIS WEEK + THE CHAMPION"; css/daily.css `.dy-wk-*`). LAZY: loaded with the
// SCORES screen (js/screens/daily.js#paintScores), never at boot. ONE /api/daily call (`week` — api/_lib/week.js#weekView), asked once a visit, kept per
// player like the other scores (painted at once, marked UPDATING, replaced in place):
//   THE REIGNING CHAMPION (the gold-framed banner — never hidden by the FRIENDS box; none = no banner) → THE RACE (the week's DAILY POINTS: the top 10 + YOU)
//   → each daily's week as a COLLAPSIBLE row in the tickets' order: closed = its mark + name, the week's leader + result, YOUR place; a tap opens it — the
//   top 10 + you as slim cards, each with its result in the game's own measure. ONE open at a time, all closed on every visit; the slim cards are built only
//   as a row opens (THE LIVE LANE); transform + opacity only (a FLIP measured once, at the tap); reduced motion = at once.
//   createWeek(env) → { paint(host, t), load(key), refresh(), reset(), seed(kept), drop() }   env = the screen's own pieces (the ink vars, the opener, the result …)
// THE XP SCREEN + THE RACE (Dec 1 — the owner): THE BOARD's first tab THE RACE is THIS builder too (env.raceOnly: the champion + THE RACE, no
// daily rows; env.help: the light-blue "?" top-right of THE RACE box → the SAME week-help.js sheet; env.fetch: /board's public answer). The gold
// THE FINAL RACE (Dec 28): the gold box says the margin (WON BY 7 PTS — the server's `by`) + opens last week's final list (`fin` → week-final.js, lazy).
// box reads REIGNING CHAMPION · WON <dates> (the box only — the sky show's words stay).
import { h, reducedMotion } from '../ui/dom.js';
import { rankMedal } from '../ui/medal.js';
import { sfx } from '../audio/sfx.js';
import { api } from '../profile/api.js';
import { lazyImport } from '../ui/lazy-import.js';
import { stripKit, stripFor, stripFx, markMine } from '../ui/strip-board.js';
import { noteChampion } from '../core/champ.js';
import { TICKET_ART } from './ticket-art.js';
import { weekLabel, wonBy, youLine, ordOf, ofDays, avgValue, avgLine, RACE_LINE } from './week-text.js';
const HTML = Symbol.for('ns.html');   // (THE LOCKDOWN PASS — A1 / B17: markup only through this code-only key — js/ui/dom.js#HTML)

const ptsOf = n => `${n} ${n === 1 ? 'PT' : 'PTS'}`;
export const CHAMP_TITLE = 'REIGNING CHAMPION';
/** THE DAILIES' sheet (css/daily.css) — the week's blocks are styled there; THE BOARD asks for it when THE RACE opens (the same link the
 *  dailies' own screens/daily.js#dailySheet adds — one marker, never twice) */
let sheetP = null;
export function weekSheet() {
  if (sheetP) return sheetP;
  sheetP = new Promise(res => {
    if (document.querySelector('link[data-dy]')) { res(); return; }
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/css/daily.css'; l.dataset.dy = '1';
    l.onload = () => res(); l.onerror = () => res(); document.head.append(l); setTimeout(res, 2500);
  });
  return sheetP;
}
/** the "?" → HOW THE WEEK WORKS (week-help.js — lazy, ONE opener; the dailies' "?" beside SCORES opens the same) */
export const helpButton = (gone = () => false) => h('button.dy-help.dy-wk-help', { type: 'button', 'data-press': true, 'aria-label': 'How the week works', 'aria-haspopup': 'dialog',
  onclick: () => lazyImport(import('./week-help.js'), './week-help.js', import.meta.url).then(m => { if (!gone()) m.openWeekHelp(); }).catch(() => {}) }, h('i', { 'aria-hidden': 'true' }, '?'));
/** env: { inkVars, opener, resultEl, upd, me(), names(), friendCard(pid), myPublic(), friendsOnly(), repaint(), keep(w), gone() , scroller(),
 *        raceOnly?, help?, fetch?() } */
export function createWeek(env) {
  let w = null, cached = false, failed = false, p = null, again = false, key = '', open = null, rowEls = new Map(), surfaces = [];
  const drop = () => { for (const s of surfaces) { try { s.destroy(); } catch { /* fine */ } } surfaces = []; };

  // ---- the answer
  function load(k) {
    if (k === key) return;
    key = k;
    ask();
  }
  function ask() {
    if (p) { again = true; return; }
    p = (env.fetch ? env.fetch() : api('daily', { action: 'week' })).then(r => { if (r && r.race) { w = r; cached = false; failed = false; env.keep(r); } else throw new Error('no week'); })
      .catch(() => { if (w && cached) { cached = false; failed = true; } else if (!w) w = { down: true }; })
      .finally(() => { p = null; if (again) { again = false; ask(); } else if (!env.gone()) env.repaint(); });
  }
  /** the week kept from an earlier visit (painted at once) | null — a kept one of another player's goes */
  function seed(kept) { if (kept) { w = kept; cached = true; } else { w = null; cached = false; key = ''; } }

  // ---- the rows
  const rankEl = r => (r.rank == null ? h('span.lb-rank.is-none', { 'aria-hidden': 'true' }, '–') : h('span.lb-rank', rankMedal(r.rank, { size: 32 }) || ordOf(r.rank)));
  /** a daily row's result: the average + its days · under 3 days: how many of the 3 · (a week before the averages: the week's best) */
  const dailyLine = (id, r, cls) => (r.v == null ? env.resultEl(id, r.s, r.e, cls) : h(`span.${cls || 'lb-score.dy-cscore'}`, r.rank == null ? ofDays(r.dn, r.of) : cls ? `AVG ${avgValue(id, r.v)}` : avgLine(id, r)));
  /** one slim-card row: the place left, the card, `line` under it at its right end — `open` = the card's tap (a RACE row: THE POINTS BREAKDOWN) */
  const playerOf = r => (r.pid ? { pid: r.pid, row: { n: r.name } } : r.me && !r.id ? { pid: env.me().pid } : { id: r.id, dg: 'week', row: r });
  const nameOf = r => (r.me ? env.me().name : r.n || r.name);
  function rowEl(r, line, cls = '', open = null) {
    return h(`li.lb-row.lb-strip.dy-crow${r.me ? '.is-me' : ''}${r.rank === 1 ? '.is-first' : ''}${r.below ? '.is-below' : ''}${cls}`, { dataset: { pid: r.pid || r.id || 'me' } },
      rankEl(r), h('div.lb-card.dy-card', open || env.opener(playerOf(r), nameOf(r)), h('div.lb-sub', h('span.lb-pts', line))));
  }
  // THE POINTS BREAKDOWN (THE PLAYERS' PASS — the owner, Dec 15): a RACE row's tap (yours too) → that player's week by daily + by day (daily/week-points.js
  // — lazy, at the tap); the sheet's own card = their page (the row's old tap, one step in). Off where nothing can ask (/board's public race, no profile).
  const pointsOn = () => env.points !== false && (typeof env.points !== 'function' || !!env.points());
  function pointsOpener(r) {
    const nm = String(nameOf(r) || '').toUpperCase();
    const target = r.pid && !r.me ? { pid: r.pid } : r.me ? {} : { id: r.id };
    const face = r.me ? env.myPublic() || (r.id ? r : null) : r.pid ? env.friendCard(r.pid) || { n: r.name } : r;
    const go = () => {
      if (!r.me && !r.pid && !r.id) return;
      sfx('select');
      lazyImport(import('./week-points.js'), './week-points.js', import.meta.url).then(m => { if (!env.gone()) m.openWeekPoints({ target, face, me: !!r.me, name: nm, week: w && w.week, card: env.opener(playerOf(r), nameOf(r)) }); }).catch(() => {});
    };
    return { role: 'button', tabindex: '0', 'data-press': true, 'aria-haspopup': 'dialog', 'aria-label': nm ? `${nm} — points this week` : 'Points this week', onclick: go, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } } };
  }
  const faceOf = r => (r.id && w.faces && w.faces[r.id]) || {};
  const everyone = L => [...(L.rows || []), ...(L.me ? [{ ...L.me, below: true }] : [])].map(r => ({ ...faceOf(r), ...r }));
  const table = rows => { const nm = env.names(), mine = env.me(); return (rows || []).map(r => ({ ...r, pid: r.k, me: r.me || (mine.pid && r.k === mine.pid) ? 1 : 0, name: r.k === mine.pid ? mine.name : nm[r.k] || 'FRIEND' })); };
  /** the slim cards into a list's rows; `keep` = who holds the list's live surface (the tab's own list — or a sheet over it: a repaint destroys the tab's) */
  async function dress(list, rows, label, keep = s => surfaces.push(s)) {
    const K = await stripKit();
    if (env.gone() || !list.isConnected) return;
    const surface = K.liveList(list, { label });
    keep(surface);
    const slots = [...list.querySelectorAll('.dy-crow .dy-card')];
    rows.forEach((r, i) => {
      const slot = slots[i];
      if (!slot) return;
      const pub = r.pid ? (r.me ? env.myPublic() : env.friendCard(r.pid)) || { n: r.name } : r.me ? env.myPublic() || (r.id ? r : { n: env.me().name }) : r;
      const strip = stripFor(K, pub, { name: r.name });
      slot.prepend(markMine(strip.el, !!r.me));
      stripFx(K, surface, strip, i + 1);
    });
    list.dataset.strips = String(rows.length);
    return surface;
  }

  // ---- THE REIGNING CHAMPION (was LAST WEEK'S CHAMPION — the owner, Dec 1 8:09 pm: the champion holds the title this week)
  function champEl(c) {
    const slot = h('div.dy-champ-card', env.opener(c.me ? { pid: env.me().pid } : { id: c.id, dg: 'week', row: c }, c.n));
    const by = c.by != null ? wonBy(c.by) : '';
    const el = h(`section.dy-champ${c.fin ? '.has-fin' : ''}`, { 'aria-label': `Reigning champion: ${c.n}, won ${weekLabel(c.week)} with ${ptsOf(c.pts)}${by ? `, ${by.toLowerCase()}` : ''}` },
      h('i.dy-champ-fr', { 'aria-hidden': 'true' }), h('h2.dy-champ-t', CHAMP_TITLE), h('div.dy-champ-w', `WON ${weekLabel(c.week)}`), slot, h('div.dy-champ-p', ptsOf(c.pts)),
      by ? h('div.dy-champ-by', by) : null,
      c.fin ? h('button.dy-champ-see', { type: 'button', 'data-press': true, 'aria-haspopup': 'dialog', onclick: () => openFinal(c) }, 'SEE THE FINAL RACE', h('i', { 'aria-hidden': 'true' }, '›')) : null);
    stripKit().then(K => {
      if (env.gone() || !slot.isConnected) return;
      const surface = K.liveList(slot, { label: 'week:champion' });
      surfaces.push(surface);
      const strip = stripFor(K, (c.me && env.myPublic()) || c);
      slot.prepend(strip.el);
      stripFx(K, surface, strip, 1);
      el.dataset.strips = '1';
    }).catch(() => {});
    return el;
  }
  /** THE FINAL RACE's sheet (week-final.js — lazy, at the tap): THE RACE's own row + dress lent to it — one builder. A new week meanwhile = the tab asks again */
  function openFinal(c) {
    sfx('select');
    lazyImport(import('./week-final.js'), './week-final.js', import.meta.url).then(m => { if (!env.gone()) m.openWeekFinal({ week: c.week, rowEl, dress, onOld: () => { if (!env.gone()) ask(); } }); }).catch(() => {});
  }
  // ---- THE RACE
  function raceEl(fr) {
    const rows = fr ? table(w.friends && w.friends.race) : everyone(w.race);
    const sec = h(`section.dy-sec.dy-wk-race${env.help ? '.has-help' : ''}`, h('h2.dy-sec-h.dy-wk-h', fr ? 'THE RACE · YOUR FRIENDS' : 'THE RACE · THIS WEEK', env.upd(cached, failed)), h('p.dy-wk-line', RACE_LINE), env.help ? helpButton(env.gone) : null);
    if (!rows.length) { sec.append(h('p.dy-none', 'NO POINTS YET THIS WEEK')); return sec; }
    const list = h('ol.board-list.is-strips.dy-cards.dy-wkl', { 'aria-label': fr ? 'The race — your friends, this week' : 'The race — everyone, this week' },
      ...rows.map(r => rowEl(r, r.rank === 1 ? h('span.lb-score.dy-cscore.dy-wk-lead', 'LEADING · ', h('b', ptsOf(r.t))) : h('span.lb-score.dy-cscore', ptsOf(r.t)), '', pointsOn() ? pointsOpener(r) : null)));
    sec.append(list);
    if (!rows.some(r => r.me)) sec.append(h('p.dy-quiet.dy-wk-join', 'Play a daily to join the race.'));
    dress(list, rows, 'week:race').catch(() => {});
    return sec;
  }
  // ---- EACH DAILY'S WEEK
  const listOf = (g, fr) => (fr ? table(w.friends && w.friends.games && w.friends.games[g]) : everyone((w.games && w.games[g]) || {}));
  function dailyEl(d, fr) {
    const rows = listOf(d.id, fr), lead = rows.find(r => r.rank === 1), G = (w.games && w.games[d.id]) || {};
    const mine = fr ? rows.find(r => r.me) : G.mine;
    const id = `dy-wk-${d.id}`;
    const btn = h('button.dy-wk-b', { type: 'button', 'data-press': true, 'aria-expanded': 'false', 'aria-controls': id, onclick: () => { sfx('select'); toggle(d.id); } },
      h('span.dy-sec-art', { 'aria-hidden': 'true', [HTML]: TICKET_ART[d.ticket] || TICKET_ART.star }),
      h('span.dy-wk-mid', h('b.dy-wk-name', d.name),
        lead ? h('span.dy-wk-leader', h('span.dy-wk-ln', lead.me ? 'YOU' : String(lead.n || lead.name || '').toUpperCase()), h('span.dy-wk-lr', dailyLine(d.id, lead, 'dy-wk-res'))) : h('span.dy-wk-leader.is-none', rows.length ? 'NO ONE RANKED YET' : 'NO ONE YET')),
      h(`span.dy-wk-you${mine ? '' : '.is-none'}`, youLine(mine)), h('i.dy-wk-chev', { 'aria-hidden': 'true' }));
    const body = h('div.dy-wk-body', { id, hidden: true });
    const el = h('section.dy-sec.dy-wk-d', { style: env.inkVars(d.id), dataset: { id: d.id } }, btn, body);
    rowEls.set(d.id, { el, btn, body, d, surface: null });
    return el;
  }
  function fill(R) {
    const rows = listOf(R.d.id, env.friendsOnly());
    if (!rows.length) { R.body.replaceChildren(h('p.dy-none', 'NO ONE HAS PLAYED THIS WEEK')); return; }
    const list = h('ol.board-list.is-strips.dy-cards.dy-wkl', { 'aria-label': `${R.d.name} — the week, your best 5 days` }, ...rows.map(r => rowEl(r, dailyLine(R.d.id, r))));
    R.body.replaceChildren(list);
    dress(list, rows, `week:${R.d.id}`).then(s => { if (s && R.body.hidden) { try { s.destroy(); } catch { /* fine */ } surfaces = surfaces.filter(x => x !== s); } else R.surface = s || null; }).catch(() => {});
  }
  function shut(R) {
    R.btn.setAttribute('aria-expanded', 'false'); R.el.classList.remove('is-open'); R.body.hidden = true;
    if (R.surface) { try { R.surface.destroy(); } catch { /* fine */ } surfaces = surfaces.filter(x => x !== R.surface); R.surface = null; }
    R.body.replaceChildren();   // (no slim card stays built in a closed row)
  }
  /** open / close a row — ONE at a time. A FLIP: every row's place read once before and once after (at the tap, never in a frame loop), then the rows glide
   *  from the old place (transform) as the opened list fades in; the tapped row stays under the finger (the scroll takes what closed above it) */
  function toggle(id, { still = false } = {}) {
    const R = rowEls.get(id);
    if (!R) return;
    const els = [...rowEls.values()], calm = still || reducedMotion() || typeof R.el.animate !== 'function', sc = env.scroller();
    for (const x of els) for (const a of x.el.getAnimations ? x.el.getAnimations() : []) a.cancel();
    const top = () => new Map(els.map(x => [x, x.el.getBoundingClientRect().top]));
    const was = top();
    const opening = open !== id;
    for (const x of els) if (x !== R && !x.body.hidden) shut(x);
    if (opening) { open = id; fill(R); R.body.hidden = false; R.btn.setAttribute('aria-expanded', 'true'); R.el.classList.add('is-open'); }
    else { open = null; shut(R); }
    let now = top();
    const slip = now.get(R) - was.get(R);
    if (Math.abs(slip) > 0.5 && sc) { sc.scrollTop += slip; now = top(); }
    if (calm) return;
    const T = { duration: 260, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' };
    for (const x of els) { const dy = was.get(x) - now.get(x); if (Math.abs(dy) > 0.5) x.el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], T); }
    if (opening) R.body.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { ...T, duration: 300 });
  }

  function paint(host, t) {
    drop(); rowEls = new Map();
    if (!w) { host.append(h('p.dy-quiet', '…')); return; }
    if (w.down) { host.append(h('p.dy-quiet', 'The week is resting. Try again in a minute.')); return; }
    if (w.champ) noteChampion(w.champ);   // (THE CHAMPION LOOK on the champion's card — the record rides on this answer, as on a board's)
    const fr = env.friendsOnly(), keepOpen = open;
    open = null;
    const ds = (t.dailies || []).filter(d => w.games && w.games[d.id]);
    host.append(...[w.champ ? champEl(w.champ) : null, raceEl(fr), ds.length && !env.raceOnly ? h('div.dy-wk-rows', ...ds.map(d => dailyEl(d, fr))) : null].filter(Boolean));
    if (keepOpen && rowEls.has(keepOpen)) toggle(keepOpen, { still: true });   // (a repaint — a fresh answer, the FRIENDS box — keeps the row you opened)
  }
  return { paint, load, seed, drop, refresh: ask, reset() { open = null; }, has: () => !!w, cached: () => cached, test: { open: () => open, toggle, surfaces: () => surfaces.length } };
}
