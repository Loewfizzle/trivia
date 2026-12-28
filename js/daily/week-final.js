// THE FINAL RACE (Dec 28 — docs/progression.md "THE FINAL RACE"; css/daily.css `.dy-wf-*`): last week's list as it stood when its champion was crowned.
// LAZY: loaded at the gold box's SEE THE FINAL RACE (js/daily/week-tab.js — THIS WEEK + THE BOARD's RACE tab), never at boot. ONE /api/daily call
// (`weekFinal` — api/_lib/week.js#finalView) → THE SHEET (dark in BOTH looks): the same rows as THE RACE (week-tab.js lends its own row + dress): the winner
// WON · 1204 PTS in gold foil, the others 1197 PTS · 7 BEHIND, you lit — below the ten with your real place. A row's tap = that player's page.
// It opens AT ONCE with a waiting line and fills when the answer lands (THE TAP WATCH: never under a finger).
import { h } from '../ui/dom.js';
import { openSheet } from '../ui/sheet.js';
import { api } from '../profile/api.js';
import { afterTap } from '../ui/tapwatch.js';
import { weekLabel, behind } from './week-text.js';

const ptsOf = n => `${n} ${n === 1 ? 'PT' : 'PTS'}`;
/** opts: { week, rowEl(r, line), dress(list, rows, label, keep) (week-tab.js's own), onOld() (that week is over: the tab asks again) } → the sheet's api + `.ready` */
export function openWeekFinal({ week, rowEl, dress, onOld = () => {} }) {
  let closed = false, fx = [];   // (the sheet's OWN live surfaces — a repaint of the tab behind destroys the tab's)
  const drop = () => { for (const s of fx) { try { s.destroy(); } catch { /* fine */ } } fx = []; };
  const body = h('div.dy-wf-body', { 'aria-busy': 'true' }, h('p.dy-quiet', '…'));
  const s = openSheet({ title: 'THE FINAL RACE', kicker: weekLabel(week), cls: 'dy-wf-sheet', label: `The final race, ${weekLabel(week)}`, body, onClose: () => { closed = true; drop(); } });
  const say = t => { body.removeAttribute('aria-busy'); body.replaceChildren(h('p.dy-quiet', t)); };
  function fill(r) {
    const rows = [...r.rows, ...(r.me ? [{ ...r.me, below: true }] : [])], top = rows[0].t, ahead = rows.some(x => x.t > top);   // (somebody ahead of the champion — a week frozen late: only the points)
    const line = (x, i) => (i === 0 ? h('span.lb-score.dy-cscore.dy-wk-lead', 'WON · ', h('b', ptsOf(x.t))) : h('span.lb-score.dy-cscore', ptsOf(x.t), ahead ? null : h('i.dy-wf-by', ` · ${behind(x.t, top)}`)));
    const list = h('ol.board-list.is-strips.dy-cards.dy-wkl', { 'aria-label': `The final race, ${weekLabel(week)}` }, ...rows.map((x, i) => rowEl(x, line(x, i))));
    body.removeAttribute('aria-busy');
    body.replaceChildren(...[list, r.out ? h('p.dy-quiet.dy-wf-out', 'YOU WEREN’T IN THIS RACE') : null].filter(Boolean));
    dress(list, rows, 'week:final', x => { if (closed) { try { x.destroy(); } catch { /* fine */ } } else fx.push(x); }).catch(() => {});
  }
  const ready = api('daily', { action: 'weekFinal', week }).then(r => { if (!r || !Array.isArray(r.rows) || !r.rows.length) throw new Error('no race'); return r; })
    .then(r => { afterTap(() => { if (!closed) fill(r); }); return r; },
      e => { const old = !!(e && e.status === 404); afterTap(() => { if (!closed) say(old ? 'A new week has started.' : 'Can’t load the final race. Try again in a minute.'); if (old) onOld(); }); throw e; });
  ready.catch(() => {});
  return { ...s, ready };
}
