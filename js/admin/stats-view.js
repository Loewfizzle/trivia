// CITY C — ONE STATS BUILDER (the owner: STATS in an owner-only ☰ sheet, the SAME code as /admin — never a second copy): the blocks /admin's STATS
// card shows (moved here from js/admin/admin.js) + the sheet's own sections (legendaries spotted, players, the week) — each a pure
// function of the server's numbers (api/admin.js#stats → core/insights.js#summarize; the sheet's snapshot: api/admin.js#statsSheet).
// CITY PASS 3 (the owner, Dec 20): THE DAILIES OUT of the sheet (the daily scoreboard already shows them — /admin keeps its own THE DAILIES,
// dailyChart below) · every player list a PLAIN TEXT ROW (name#tag · the count — THE OWNER-ONLY EXCEPTION to SLIM CARDS EVERYWHERE) · a tap
// on a MOST ACTIVE PLAYERS row opens its games for the tab in view · MATCHES PER DAY in three ranges (30 DAYS · 6 MONTHS · 1 YEAR).
//   statsBlocks(S, { view, rerender, onPlayer })   → [games, players, matches per day, players' growth, the heat map]
//   openStatsSheet({ api })                        → THE SHEET over the city (loads once + REFRESH; no timer)
// CITY H2 (the owner, Nov 18): THE TILES (PLAYERS = who has PLAYED + "N signed up, never played" · NEW THIS WEEK → its members' sheet · MATCHES
// TODAY — three in one row; FOUNDING MEMBERS gone) → MATCHES PER DAY (a tap on a bar = a small box above it, "NOV 17 · 84 MATCHES") → GAMES
// PLAYED → the rest; NO GOLD IN STATS (every bar cyan; a two-tone bar = a dim cyan outer + a hot-pink inner — THE WEEK's visits + games
// too); /admin's matching charts follow (the same builders — MATCHES PER DAY's three ranges too). (CITY H2's slim-card folds: gone with the cards.)
import { h } from '../ui/dom.js';
import { avatar } from '../ui/components.js';
import { emblem } from '../ui/emblems.js';
import { fmtTag } from '../core/names.js';
import { GAMES, DAILIES } from '../config.js';
import { neonTabs } from '../ui/neon-tabs.js';   // (CITY E: THE NEON TABS — ONE builder with THE BOARD's)
import { sheetShape, avgLine } from '../core/stats-shape.js';   // (THE TWO GIFTS PASS: every stored list made a real array)

const gameName = id => String(([...GAMES, ...DAILIES].find(g => g.id === id) || { name: id }).name);   // (THE LOCKDOWN PASS — A1: always TEXT)
const CYAN = '#5fe3ff';   // (CITY H2 — NO GOLD IN STATS: every bar the one cyan)
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function big(n, label, sub) {
  return h('div.ad-big', h('b', String(n)), h('span', label), sub ? h('small', sub) : null);
}

function tabs(view, key, opts, rerender) {
  return neonTabs(opts.map(([v, l]) => ({ v, l })), { value: view[key], cls: 'ad-tabs', onPick: v => { view[key] = v; rerender(); } }).el;
}

function gamesBlock(S, o) {
  const view = o.view, G = S.games;
  const src = view.games === 'today' ? (G.today || {}) : view.games === 'week' ? G.week : view.games === '30' ? G.last30 : G.all;
  // (THE SMALL FIXES PASS: the average FOLLOWS THE TAB — core/insights.js counts it from the same window; a game with no match there: no line)
  const avgTab = ((G.avgPlayers || {})[view.games === '30' ? 'last30' : view.games === 'today' || view.games === 'week' ? view.games : 'all']) || {};
  // (THE POOL FIXES add-on 3: the PLAYABLE games + any game that has plays in this period — never the ten frozen games at 0)
  const rows = GAMES.map(g => ({ id: g.id, n: src[g.id] || 0, on: !!g.playable })).filter(r => r.on || r.n > 0).sort((a, b) => b.n - a.n);
  const max = Math.max(1, ...rows.map(r => r.n));
  const total = rows.reduce((a, r) => a + r.n, 0);
  return h('div.ad-block',
    h('div.ad-row.ad-between', h('h3', 'Games played'), tabs(view, 'games', [['today', 'Today'], ['week', 'This week'], ['30', '30 days'], ['all', 'All time']], o.rerender)),
    h('ol.ad-bars', ...rows.map((r, i) => h('li', { style: { '--c': CYAN, '--w': `${(r.n / max) * 100}%` } },
      h('span.ad-bar-n', `${i + 1}`),
      h('span.ad-bar-name', gameName(r.id)),
      h('span.ad-bar', h('i')),
      h('b', String(r.n)),
      h('small', avgLine(r.n, avgTab[r.id]))))),
    h('p.ad-note', `${total} matches · counted when the server verifies a finished match`));
}

const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const fmtN = n => (Number(n) || 0).toLocaleString('en-US');
const listOf = x => (Array.isArray(x) ? x : x && typeof x === 'object' ? Object.keys(x).sort((a, b) => (+a) - (+b)).map(k => x[k]) : []);
/** CITY PASS 3 — MATCHES PER DAY's THREE RANGES (the owner, Dec 20): 30 DAYS (a bar a day — the default) · 6 MONTHS (a bar a week) · 1 YEAR (a bar
 *  a month), the server's numbers (core/insights.js — games.daily / weekly / monthly + first) */
export const RANGES = [
  { v: '30', l: '30 days', head: 'Matches per day', key: 'daily', unit: 'day' },
  { v: '6m', l: '6 months', head: 'Matches per week', key: 'weekly', unit: 'week' },
  { v: '1y', l: '1 year', head: 'Matches per month', key: 'monthly', unit: 'month' },
];
const kDate = k => new Date(Date.UTC(+k.slice(1, 5), +k.slice(5, 7) - 1, k.length > 7 ? +k.slice(7, 9) : 1));
const mondayKey = dk => { const d = kDate(dk); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return `d${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`; };
/** PURE: a range's bars from the FIRST counted match on — never a fake zero before it (a range with less history = what exists); no counted
 *  match at all = none; an older copy without `first` = the bars as they are */
export function rangeBars(G, v) {
  const R = RANGES.find(r => r.v === v) || RANGES[0];
  const all = listOf(G && G[R.key]).filter(d => d && typeof d.k === 'string');
  if (!G || !('first' in G)) return all;
  if (!G.first) return [];
  const from = R.key === 'weekly' ? mondayKey(G.first) : R.key === 'monthly' ? `m${G.first.slice(1, 7)}` : G.first;
  return all.filter(d => d.k >= from);
}
/** PURE: a bar's words — its label under the bar + its tap box ("NOV 17 · 84 MATCHES" · "WEEK OF NOV 16 · 412 MATCHES" · "NOV · 1,730 MATCHES") */
export function barWords(v, d) {
  const t = kDate(d.k), m = MON[t.getUTCMonth()], n = `${fmtN(d.n)} ${d.n === 1 ? 'MATCH' : 'MATCHES'}`;
  if (v === '1y') return { label: m, tip: `${m} · ${n}` };
  const md = `${t.getUTCMonth() + 1}/${t.getUTCDate()}`;
  return v === '6m' ? { label: md, tip: `WEEK OF ${m} ${t.getUTCDate()} · ${n}` } : { label: md, tip: `${m} ${t.getUTCDate()} · ${n}${typeof d.p === 'number' ? ` · ${fmtN(d.p)} ${d.p === 1 ? 'PLAYER' : 'PLAYERS'}` : ''}` };
}
/** MATCHES PER DAY (CITY H2: a TAP on a bar → a small box above it, "NOV 17 · 84 MATCHES"; another bar moves it, a tap outside closes it). ONE hit
 *  zone over the whole chart (data-press; the full chart height ≥ 44 pt, so every bar's target is 44 pt tall) — the bar from the tap's x (a tap is
 *  no frame loop: its rect read then). CITY PASS 3: the three ranges on THE NEON TABS — a pick redraws THIS block's chart in place (the tabs set in
 *  place, never a new row under a finger); the range survives a REFRESH (view.range) */
function dailyBlock(S, view = {}) {
  const G = S.games || {};
  const head = h('h3'), body = h('div.st-mpd-body');
  let closeTip = () => {};
  const draw = () => {
    closeTip();
    const v = RANGES.some(r => r.v === view.range) ? view.range : '30', R = RANGES.find(r => r.v === v);
    head.textContent = R.head;
    const D = rangeBars(G, v);
    if (!D.length) { body.replaceChildren(h('p.ad-dim', 'No matches yet.')); closeTip = () => {}; return; }
    // (CITY PART 2 — THE PLAYERS LINE (the owner, Nov 20): the DIFFERENT players who played anything that day, a PINK line + a dot a day over the
    //  cyan bars — ONE scale (both are counts); 30 DAYS only — an older snapshot without it = the bars alone)
    const hasP = v === '30' && D.some(d => typeof d.p === 'number');
    const max = Math.max(1, ...D.map(d => d.n || 0), ...(hasP ? D.map(d => d.p || 0) : []));
    const step = D.length <= 7 ? 1 : Math.ceil(D.length / 6);   // (~6 labels whatever the range; the newest always labelled)
    const words = D.map(d => barWords(v, d));
    const cols = D.map((d, i) => h('div.ad-col', { style: { '--h': `${((d.n || 0) / max) * 100}%` } }, h('i'), h('small', (D.length - 1 - i) % step === 0 ? words[i].label : '')));
    const tip = h('div.st-tip', { hidden: true, role: 'status' });
    const hit = h('div.st-hit', { 'data-press': true, 'aria-label': `Tap a ${R.unit} for its matches` });
    let line = null;
    if (hasP) {
      const pts = D.map((d, i) => `${((i + 0.5) / D.length) * 100},${100 - ((d.p || 0) / max) * 100}`).join(' ');
      line = h('div.st-pl', { 'aria-hidden': 'true' });
      line.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pts}"/></svg>`;
      line.append(...D.map((d, i) => h('i', { style: { '--x': `${((i + 0.5) / D.length) * 100}%`, '--y': `${((d.p || 0) / max) * 100}%` } })));
    }
    const chart = h(`div.st-chart.is-${v}`, h('div.ad-cols.st-mpd', ...cols), line, hit, tip);
    let on = -1, down = null;
    const outside = e => { if (!chart.contains(e.target)) close(); };
    function close() { if (on >= 0 && cols[on]) cols[on].classList.remove('is-on'); on = -1; tip.hidden = true; document.removeEventListener('pointerdown', outside, true); }
    function show(i) {
      if (on >= 0 && cols[on]) cols[on].classList.remove('is-on');
      on = i; cols[i].classList.add('is-on');
      const x = (i + 0.5) / D.length;
      tip.textContent = words[i].tip;
      tip.style.setProperty('--x', `${x * 100}%`);
      tip.style.setProperty('--yf', String(Math.max(D[i].n || 0, hasP ? D[i].p || 0 : 0) / max));
      tip.dataset.edge = x < 0.3 ? 'l' : x > 0.7 ? 'r' : '';   // (the box anchored to the nearer edge — a long box never runs off the block)
      tip.hidden = false;
      document.addEventListener('pointerdown', outside, true);
    }
    closeTip = close;
    hit.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
    hit.addEventListener('pointerup', e => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) { down = null; return; }   // (a scroll, not a tap)
      down = null;
      const r = hit.getBoundingClientRect(), i = Math.max(0, Math.min(D.length - 1, Math.floor(((e.clientX - r.left) / Math.max(1, r.width)) * D.length)));
      if (i === on) close(); else show(i);
    });
    // (a range with LESS history than it spans says where the kept history starts — never zeros before the first counted match)
    const full = listOf(G[R.key]).length, since = D.length < full && G.first ? (t => `${MON[t.getUTCMonth()]} ${t.getUTCDate()}, ${t.getUTCFullYear()}`)(kDate(G.first)) : null;
    body.replaceChildren(
      hasP ? h('p.st-legend', h('i.st-lg-bar', { 'aria-hidden': 'true' }), 'matches', h('span', { 'aria-hidden': 'true' }, ' · '), h('i.st-lg-dot', { 'aria-hidden': 'true' }), 'players') : h('p.st-legend', h('i.st-lg-bar', { 'aria-hidden': 'true' }), `matches a ${R.unit}`),
      chart,
      h('p.ad-note', [hasP ? 'Tap a day for both numbers. Players = different accounts that played anything that day.' : `Tap a bar for its ${R.unit}.`, since ? ` The history starts ${since} — the first counted match.` : ''].join('')));
  };
  const T = neonTabs(RANGES.map(r => ({ v: r.v, l: r.l })), { value: RANGES.some(r => r.v === view.range) ? view.range : '30', cls: 'ad-tabs st-range-tabs', label: 'Range', onPick: v => { view.range = v; T.set(v); draw(); } });
  draw();
  return h('div.ad-block.st-mpd-block', h('div.ad-row.ad-between', head, T.el), body);
}

function playersBlock(S, o) {
  const view = o.view, P = S.players;
  const list = view.players === 'today' ? (P.topToday || []) : view.players === 'week' ? P.topWeek : view.players === 'all' ? P.topAll : P.topXp;
  const empty = { today: 'No matches yet today.', week: 'No matches yet this week.', all: 'No matches yet.', xp: 'No XP yet.' }[view.players];
  return h('div.ad-block',
    h('div.ad-row.ad-between', h('h3', 'Most active players'), tabs(view, 'players', [['today', 'Today'], ['week', 'This week'], ['all', 'All time'], ['xp', 'XP']], o.rerender)),
    list.length ? h('ol.ad-top', ...list.map((p, i) => h('li',
      h('span.ad-bar-n', String(i + 1)),
      avatar(p.a, p.c, 26),
      o.onPlayer ? h('button.ad-linkbtn', { type: 'button', onclick: () => o.onPlayer(p.pid) }, p.n, h('small', p.t ? fmtTag(p.t) : '')) : h('span.ad-linkbtn', p.n),
      emblem(p.r, 18),
      p.h ? h('span.ad-tag.is-hidden', 'HIDDEN') : null,
      h('b', view.players === 'xp' ? `${p.x.toLocaleString()} XP` : `${p.n_matches} ${p.n_matches === 1 ? 'match' : 'matches'}`)))) : h('p.ad-dim', empty));
}

/** CITY PASS 3 — THE PLAIN PLAYER ROW (the owner, Dec 20 — THE OWNER-ONLY EXCEPTION to SLIM CARDS EVERYWHERE: the sheet's player lists are TEXT):
 *  the username + the player number (name#tag) on the left, the count on the right — 44 pt, one line (a long name ends in an ellipsis, the tag
 *  always whole). `tag: 'button'` = a tappable row (MOST ACTIVE PLAYERS) */
function nameRow(p, right, { tag = 'div', attrs = {} } = {}) {
  return h(`${tag}.st-prow`, attrs,
    h('span.st-prow-n', h('span.st-prow-nm', String(p.n || 'Player')), p.t != null && p.t !== '' ? h('span.st-prow-t', fmtTag(p.t)) : null, p.h ? h('span.st-prow-h', 'HIDDEN') : null),
    h('b.st-prow-c', right),
    tag === 'button' ? h('i.st-prow-v', { 'aria-hidden': 'true' }) : null);
}
/** PURE (CITY PASS 3 — TAP A PLAYER): a listed player's matches per game in the tab's window (the server's `pg`) → [{ id, name, n }], the biggest first */
export function gamesOf(p) {
  return Object.entries((p && p.pg && typeof p.pg === 'object') ? p.pg : {}).map(([id, n]) => ({ id, name: gameName(id), n: Number(n) || 0 })).filter(x => x.n > 0)
    .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
}
const P_TABS = [['today', 'Today'], ['week', 'This week'], ['all', 'All time'], ['xp', 'XP']];
const P_WHEN = { today: 'TODAY', week: 'THIS WEEK', all: 'ALL TIME', xp: 'ALL TIME' };
/** CITY PASS 3 — the sheet's MOST ACTIVE PLAYERS: plain rows (nameRow); a TAP on a row opens its games IN PLACE under it (one open at a time; a
 *  second tap closes) — for the tab in view (XP: all time), from the copy the sheet already loaded (no read a tap). THE TAP WATCH: each row a
 *  data-press button (acts on its press + lift), the open / close flips `hidden` + aria IN PLACE — nothing re-rendered under a finger; a tab
 *  pick redraws only this list (the tabs set in place). Ten rows at most (the server's topN) — no fold. */
function playersRows(S, view) {
  const P = S.players || {};
  const listEl = h('div.st-plist');
  const draw = () => {
    const tab = P_TABS.some(t => t[0] === view.players) ? view.players : 'today';
    const L = listOf(tab === 'today' ? P.topToday : tab === 'week' ? P.topWeek : tab === 'all' ? P.topAll : P.topXp);
    if (!L.length) { listEl.replaceChildren(h('p.ad-dim', { today: 'No matches yet today.', week: 'No matches yet this week.', all: 'No matches yet.', xp: 'No XP yet.' }[tab])); return; }
    let open = null;
    listEl.replaceChildren(h('ol.st-prows', ...L.map(p => {
      const G = gamesOf(p);
      const more = h('div.st-prow-x', { hidden: true },
        h('small.st-pg-k', `MATCHES BY GAME · ${P_WHEN[tab]}`),
        G.length ? h('ol.st-pg', ...G.map(g => h('li', h('span', g.name), h('b', fmtN(g.n))))) : h('p.ad-dim.st-pg-none', 'No matches in this window.'));
      const row = nameRow(p, tab === 'xp' ? `${fmtN(p.x)} XP` : `${fmtN(p.n_matches)} ${p.n_matches === 1 ? 'match' : 'matches'}`, { tag: 'button', attrs: { type: 'button', 'data-press': true, 'aria-expanded': 'false' } });
      row.addEventListener('click', () => {
        const opening = more.hidden;
        if (open && open.row !== row) { open.more.hidden = true; open.row.setAttribute('aria-expanded', 'false'); }
        more.hidden = !opening; row.setAttribute('aria-expanded', String(opening)); open = opening ? { row, more } : null;
      });
      return h('li.st-prow-li', row, more);
    })));
  };
  const T = neonTabs(P_TABS.map(([v, l]) => ({ v, l })), { value: P_TABS.some(t => t[0] === view.players) ? view.players : 'today', cls: 'ad-tabs', onPick: v => { view.players = v; T.set(v); draw(); } });
  draw();
  return h('div.ad-block', h('div.ad-row.ad-between', h('h3', 'Most active players'), T.el), listEl);
}
function growthBlock(S) {
  const P = S.players, T = S.totals;
  const max = Math.max(1, ...P.newByWeek.map(w => w.n));
  const wl = k => `${+k.slice(5, 7)}/${+k.slice(7, 9)}`;
  return h('div.ad-block',
    h('h3', 'Players'),
    h('div.ad-bigs.is-small',
      big(S.today ? S.today.players : 0, 'played today', S.today ? `${S.today.matches} ${S.today.matches === 1 ? 'match' : 'matches'} today` : null),
      big(P.activeWeek, 'played this week', P.activeWeek ? `${P.returningWeek} came back from an earlier week` : null),
      big(T.played, 'have played', `${T.multiNight} on more than one night`),
      big(T.players, 'profiles')),
    h('div.ad-subh', 'New players per week'),
    h('div.ad-cols.is-weeks', ...P.newByWeek.map(w => h('div.ad-col', { title: `week of ${wl(w.wk)}: ${w.n}`, style: { '--h': `${(w.n / max) * 100}%` } },
      h('i'), h('em', String(w.n)), h('small', wl(w.wk))))));
}

function timesBlock(S) {
  const T = S.times;
  const hours = [0, 6, 12, 18];
  return h('div.ad-block.ad-wide',
    h('h3', `Busiest times · last ${T.days} days · Eastern`),
    h('div.ad-heat',
      h('span'), ...Array.from({ length: 24 }, (_, hr) => h('small.ad-heat-h', hours.includes(hr) ? ['12a', '6a', '12p', '6p'][hours.indexOf(hr)] : '')),
      ...T.grid.flatMap((row, d) => [h('small.ad-heat-d', DOW[d]), ...row.map((n, hr) => h('i', { title: `${DOW[d]} ${hr}:00 — ${n} ${n === 1 ? 'match' : 'matches'}`, style: { '--a': T.max ? (n ? 0.15 + 0.85 * (n / T.max) : 0) : 0 } }))])),
    h('p.ad-note', 'Each square is an hour; brighter = more matches finished then.'));
}

/** the blocks both places show */
export function statsBlocks(S, o = {}) {
  const O = { view: o.view || { games: 'today', players: 'today' }, rerender: o.rerender || (() => {}), onPlayer: o.onPlayer || null };
  return [part('games', () => gamesBlock(S, O)), part('players', () => playersBlock(S, O)), part('matches per day', () => dailyBlock(S, O.view)), part('growth', () => growthBlock(S)), part('times', () => timesBlock(S))];
}
/** THE TWO GIFTS PASS — ONE BAD BLOCK NEVER KILLS THE SHEET (THE ERROR BOUNDARY's idea, a block at a time): a block that throws renders its own
 *  small line, the rest still shows */
export function part(name, fn) {
  try { const el = fn(); return el || h('p.ad-dim', `Nothing to show (${name}).`); }
  catch (e) { console.warn(`[stats] ${name}:`, e); return h('div.ad-block.st-broke', h('p.ad-dim', `Couldn’t read this part (${name}) — the rest is fine.`)); }
}

// ---- THE SHEET's own sections (the snapshot's extras)
const dayLabel = k => { const m = /^d?(\d{4})-?(\d{2})-?(\d{2})$/.exec(String(k || '')); return m ? `${+m[2]}/${+m[3]}` : String(k || ''); };
const DOW3 = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
/** CITY G — THE DAILIES CHART (the 5:42 pm entry — ONE builder: /admin's THE DAILIES + the ☰ STATS sheet): each column a day — the TALL bar =
 *  started with the BRIGHT bar INSIDE it = finished, "finished/started" on top, the day under (TODAY for today); "STARTED n · FINISHED n" (today)
 *  in the header; the note under it. days: [{ day, started, finished }] · today: the day key that reads TODAY → [the head row, the columns, the note] */
export function dailyChart(name, days, today, { head = 'h3' } = {}) {
  const D = days || [], max = Math.max(1, ...D.map(x => x.started || 0)), t = D.find(x => x.day === today) || { started: 0, finished: 0 };
  return [
    h('div.ad-row.ad-between', h(head, name), h('b.ad-dly-today', `STARTED ${t.started || 0} · FINISHED ${t.finished || 0}`)),
    h('div.ad-cols.is-weeks.ad-dly-cols', ...D.map(x => h('div.ad-col', { title: `${dayLabel(x.day)}: ${x.started || 0} started · ${x.finished || 0} finished`, style: { '--h': `${((x.started || 0) / max) * 100}%`, '--f': `${((x.finished || 0) / max) * 100}%` } },
      h('i'), h('i.ad-col-f'), h('em', `${x.finished || 0}/${x.started || 0}`), h('small', x.day === today ? 'TODAY' : dayLabel(x.day))))),
    h('p.ad-note', 'Each column is a day: the tall bar = started, the bright one = finished (finished/started).'),
  ];
}
/** THE WEEK — CITY I (the owner, Nov 18 6:50 pm: H2's bar-inside-a-bar was "too chaotic" — labels on the bars, one day's visits dwarfing the games,
 *  two rows of dates): SEVEN HORIZONTAL ROWS, newest on top — the day (WED 11/18) · a VISITS bar (cyan) + its number AFTER the bar's end · a GAMES
 *  bar (pink) + its number — each measure on ITS OWN scale (the week's longest = full); no number on a bar, no "x/y"; one legend line. A tap on a
 *  row = that day's detail under it (one open at a time, MATCHES PER DAY's way). LEGENDARIES SPOTTED the same rows — or ONE line when the week is
 *  all zero (never an empty chart). */
const dayWord = k => { const m = /^d?(\d{4})-?(\d{2})-?(\d{2})$/.exec(String(k || '')); if (!m) return String(k || ''); const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return `${DOW3[d.getUTCDay()]} ${+m[2]}/${+m[3]}`; };
const dayLong = k => { const m = /^d?(\d{4})-?(\d{2})-?(\d{2})$/.exec(String(k || '')); if (!m) return String(k || ''); const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return `${DOW3[d.getUTCDay()]} ${MON[d.getUTCMonth()]} ${+m[3]}`; };
function weekRows(days, bars, detail) {
  const max = bars.map(b => Math.max(1, ...days.map(x => Number(x[b.k]) || 0)));
  let open = null;
  const rows = days.map(x => {
    const more = h('span.st-wk-x', { hidden: true }, detail(x));
    const row = h('button.st-wk-row', { type: 'button', 'data-press': true, 'aria-expanded': 'false' },
      h('span.st-wk-d', dayWord(x.d)),
      h('span.st-wk-bars', ...bars.map((b, i) => { const v = Number(x[b.k]) || 0; return h(`span.st-wk-bar.is-${b.k}`, h('i', { style: { '--w': String(v / max[i]) } }), h('b', String(v))); })),
      more);
    row.addEventListener('click', () => {
      const on = more.hidden;
      if (open && open !== row) { open.querySelector('.st-wk-x').hidden = true; open.setAttribute('aria-expanded', 'false'); open.classList.remove('is-on'); }
      more.hidden = !on; row.setAttribute('aria-expanded', String(on)); row.classList.toggle('is-on', on); open = on ? row : null;
    });
    return row;
  });
  return h('div.st-wk', ...rows);
}
function weekBlock(W, spotted) {
  const wk = (W || []).slice().reverse(), sp = (spotted || []).slice().reverse();
  const anySpotted = sp.some(x => (Number(x.n) || 0) > 0);
  return h('div.ad-block', h('h3', 'The week · visits + games'),
    weekRows(wk, [{ k: 'visits' }, { k: 'games' }], x => `${dayLong(x.d)} · ${x.visits || 0} ${x.visits === 1 ? 'VISIT' : 'VISITS'} · ${x.games || 0} ${x.games === 1 ? 'GAME' : 'GAMES'}`),
    h('p.ad-note', h('span.st-key.is-visits'), ' VISITS  ', h('span.st-key.is-games'), ' GAMES — each on its own scale. Visits = phones with the city on screen that day (an estimate: it says hello every ~5 min). Tap a day.'),
    h('div.ad-subh', 'Legendaries spotted'),
    anySpotted ? weekRows(sp, [{ k: 'n' }], x => `${dayLong(x.d)} · ${x.n} ${x.n === 1 ? 'SIGHTING' : 'SIGHTINGS'} COUNTED`) : h('p.ad-note.st-none', 'None spotted this week.'));
}
/** THE TILES (CITY H2): PLAYERS = who has PLAYED (big) + "N signed up, never played" · NEW THIS WEEK (a tap → its members as plain rows, the day
 *  each joined) · MATCHES TODAY — three in one row at 390 (FOUNDING MEMBERS gone) */
function tilesRow(S, openSheet) {
  const T = S.totals || {}, P = S.players || {};
  const newWeek = (P.newByWeek && P.newByWeek.length) ? P.newByWeek[P.newByWeek.length - 1].n : 0, never = Math.max(0, (T.players || 0) - (T.played || 0));
  const nw = h('button.ad-big.st-tile-go', { type: 'button', 'data-press': true, 'aria-label': `${newWeek} new this week — see who`, onclick: () => openNewMembers(P.newWeek || [], newWeek, openSheet) },
    h('b', String(newWeek)), h('span', 'new this week'), h('small', 'SEE WHO ›'));
  return h('div.ad-bigs.st-tiles', big(T.played || 0, 'players', `${never} signed up, never played`), nw, big((S.today && S.today.matches) || 0, 'matches today'));
}
const DOW_SHORT = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
/** NEW THIS WEEK's sheet (on top — ONE SHEET STACK): the week's new members, newest first, the day each joined — CITY PASS 3: plain rows
 *  (name#tag · JOINED WED DEC 16), THE OWNER-ONLY EXCEPTION to SLIM CARDS EVERYWHERE */
function openNewMembers(list, n, openSheet) {
  const ol = h('ol.st-prows.st-new', ...listOf(list).map(p => {
    const d = new Date(p.at || 0);
    return h('li.st-prow-li', nameRow(p, `JOINED ${DOW_SHORT[d.getDay()]} ${MON[d.getMonth()]} ${d.getDate()}`));
  }));
  return openSheet({ title: 'NEW THIS WEEK', kicker: `${n} NEW ${n === 1 ? 'MEMBER' : 'MEMBERS'}`, cls: 'st-sheet st-new-sheet', label: 'New this week',
    body: [list.length ? ol : h('p.ad-dim', 'Nobody new yet this week.'), n > list.length ? h('p.ad-note', `+${n - list.length} more not kept in this copy`) : null].filter(Boolean) });
}

/** THE SHEET (the ☰ menu's STATS — the owner only, the server checks): loads ONCE when opened + REFRESH; NO timer; the server hands everyone
 *  the same copy built at most every few minutes (statsSheet) — opening it ten times costs ~nothing */
export function openStatsSheet({ api, openSheet }) {
  const css = document.querySelector('link[data-ad]') ? null : Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '/css/admin.css' });
  if (css) { css.dataset.ad = '1'; document.head.append(css); }
  const view = { games: 'today', players: 'today' };   // (FIXES R2 — the owner: every tab group in the STATS sheet opens on TODAY)
  view.range = '30';   // (CITY PASS 3 — MATCHES PER DAY opens on 30 DAYS; the pick survives a REFRESH)
  const body = h('div.st-body', h('p.ad-dim', 'Reading the numbers…'));
  const stamp = h('small.st-stamp');
  let X = null, busy = false;
  const paint = () => {
    if (!X) return;
    sheetShape(X); const S = X.S || {};
    // (CITY H2 — THE ORDER: the tiles → matches per day → games played → the rest; CITY PASS 3: THE DAILIES OUT) · (THE TWO GIFTS PASS: each block its own boundary)
    body.replaceChildren(part('tiles', () => tilesRow(S, openSheet)), h('div.ad-stats-grid', part('matches per day', () => dailyBlock(S, view)), part('games', () => gamesBlock(S, { view, rerender: paint })), part('times', () => timesBlock(S)), part('players', () => playersRows(S, view)), part('the week', () => weekBlock(X.week, X.spotted))));
    stamp.textContent = `built ${new Date(X.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} · the same copy for everyone`;
  };
  const load = async fresh => {
    if (busy) return; busy = true;
    try { X = await api('admin', { action: 'statsSheet', ...(fresh ? { fresh: true } : {}) }); paint(); }
    catch (e) { body.replaceChildren(h('p.ad-dim', /not_owner|not_admin|403/.test(String(e && (e.code || e.message))) ? 'The owner only.' : `Couldn’t read the numbers (${(e && e.message) || 'offline'}).`)); }
    finally { busy = false; }
  };
  const refresh = h('button.st-refresh', { type: 'button', 'data-press': true, onclick: () => load(true) }, 'REFRESH');
  const s = openSheet({ title: 'STATS', kicker: 'THE OWNER ONLY · THE HISTORY', cls: 'st-sheet', label: 'Stats', body: [h('div.st-top', stamp, refresh), body] });
  load(false);
  return s;
}
