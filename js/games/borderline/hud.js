// BORDERLINE — THE PAGE OVER THE PICTURE (docs/borderline.md "THE PAGE"): the header's five marks, the question + its four buttons + the clock, the names that land on the map. Real
// DOM text; motion = transform + opacity only. SOLID = right, HOLLOW = missed: a shape first, a colour second.
import { h, HTML } from '../../ui/dom.js';
import { CLOCK, PULSE, askOf, leftOf } from './stop.js';

const BACK = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6"/></svg>';
export const upper = s => s.toLocaleUpperCase('en');

export function createHud({ stops, onAnswer, onBack, onStart, onAgain }) {
  const halves = Array.from({ length: stops }, () => [h('i'), h('i')]);
  const marks = h('div.bl-marks', { role: 'img', 'aria-label': 'Nothing answered yet' }, halves.map(p => h('span.bl-mark', p)));
  const back = h('button.bl-back', { type: 'button', 'aria-label': 'Back', onclick: onBack, [HTML]: BACK }), head = h('header.bl-head', back, marks);
  const small = h('span.bl-q-s', '\u00a0'), big = h('span.bl-q-b', '\u00a0'),      // (never empty: the panel's height is measured before the first question)
     num = h('b.bl-num', { 'aria-hidden': 'true' }), bar = h('i'), said = h('p.bl-sr', { role: 'status', 'aria-live': 'polite' });
  const btns = [0, 1, 2, 3].map(i => h('button.bl-choice', { type: 'button', onclick: e => { e.stopPropagation(); onAnswer(i); } }, h('span')));
  const panel = h('section.bl-panel', { 'aria-label': 'The question' }, h('div.bl-q', h('h2', small, big), num), h('div.bl-bar', bar), h('div.bl-choices', btns));
  const title = h('div.bl-open', h('h1', 'BORDERLINE'), h('button.bl-start', { type: 'button', onclick: e => { e.stopPropagation(); onStart(); } }, 'START'));
  const where = h('p.bl-where', { 'aria-hidden': 'true' });      // (the spin: which country is coming)
  const again = h('div.bl-end', h('button.bl-start', { type: 'button', onclick: e => { e.stopPropagation(); onAgain(); } }, 'AGAIN'));
  const tag = kind => { const t = h(`div.bl-tag.is-${kind}`, h('i.bl-pin'), h('span', h('small'), h('b'))); return { el: t, small: t.querySelector('small'), b: t.querySelector('b'), on: false, w: 0, hh: 0 }; };
  const tags = { name: tag('name'), pick: tag('pick'), city: tag('city'), wrong: tag('wrong') }, map = h('div.bl-tags', { 'aria-hidden': 'true' }, Object.values(tags).map(t => t.el));
  const shade = h('div.bl-shade'), el = h('div.bl-hud', shade, map, head, where, panel, title, again, said);
  let shownN = -1, state = '';
  const set = (el_, c, on) => el_.classList.toggle(c, on);
  return {
    el, panel, head, tags,
    /** every look the reveals will need, drawn once where nobody sees it (a browser prepares its shadows, dashes + dimming at their first drawing: 150 ms in the middle of a reveal) */
    warm() {
      const w = h('div.bl-warm', { 'aria-hidden': 'true', inert: '' }), p = panel.cloneNode(true), b = [...p.querySelectorAll('.bl-choice')]; p.classList.add('is-on', 'is-done', 'is-last'); b.forEach((x, i) => { x.firstChild.textContent = 'ABC'; x.disabled = true; x.classList.add(['is-right', 'is-miss', 'is-pick', 'is-long'][i]); });
      const t = Object.values(tags).map((x, i) => { const c = x.el.cloneNode(true); c.classList.add('is-on'); c.querySelector('b').textContent = 'ABC'; c.querySelector('small').textContent = 'abc'; c.style.transform = `translate(${90 + (i % 2) * 180}px, ${200 + i * 90}px)`; return c; });
      const m = marks.cloneNode(true); m.querySelectorAll('i').forEach((x, i) => x.classList.add(['is-right', 'is-miss', 'is-now'][i % 3])); w.append(p, ...t, h('header.bl-head', m)); return w;
    },
    /** the opener · the run · the end: which layer is there */
    mode(m) { if (m === state) return; state = m; el.dataset.mode = m; },
    marks(r) {
      const words = []; r.marks.forEach((m, i) => m.forEach((v, q) => { const x = halves[i][q], now = r.phase !== 'open' && r.phase !== 'end' && r.phase !== 'home' && i === r.i && q === r.q && v == null; set(x, 'is-right', v === true); set(x, 'is-miss', v === false); set(x, 'is-now', now); if (v != null) words.push(`${i + 1}${q ? ' capital' : ' country'} ${v ? 'right' : 'missed'}`); }));
      marks.setAttribute('aria-label', words.length ? words.join(', ') : 'Nothing answered yet');
    },
    ask(r) {
      const a = askOf(r), s = r.stops[r.i]; small.textContent = r.q ? 'What’s the capital of' : `Country ${r.i + 1} of ${r.stops.length}`; big.textContent = r.q ? `${upper(s.name)}?` : 'Name this country';
      btns.forEach((b, i) => { const t = upper(a.choices[i]); b.firstChild.textContent = t; b.className = 'bl-choice'; set(b, 'is-long', t.length > 12); b.disabled = false; }); shownN = -1; panel.classList.add('is-on'); panel.classList.remove('is-done', 'is-late'); said.textContent = r.q ? `${small.textContent} ${big.textContent}` : big.textContent;
    },
    locked(r) { btns.forEach((b, i) => { b.disabled = true; set(b, 'is-pick', i === r.pick); }); panel.classList.add('is-done'); set(panel, 'is-late', r.late); },
    told(r) { const a = askOf(r); btns.forEach((b, i) => { set(b, 'is-right', i === a.right); set(b, 'is-miss', i === r.pick && !r.ok); }); said.textContent = `${r.ok ? 'Right' : r.late ? 'Out of time' : 'Missed'}. ${a.choices[a.right]}.`; },
    /** the spin's own line: "Country 3 of 5"; null = away */
    coming(r) { if (r) where.textContent = `Country ${r.i + 1} of ${r.stops.length}`; set(where, 'is-on', !!r); },
    quiet() { panel.classList.remove('is-on'); },
    clock(r, now) {
      const ms = leftOf(r, now), n = Math.ceil(ms / 1000); bar.style.transform = `scaleX(${(ms / CLOCK).toFixed(4)})`;
      if (n !== shownN) { shownN = n; num.textContent = String(n); set(panel, 'is-last', r.phase === 'q' && ms <= PULSE); }
      if (r.phase === 'q' && ms <= PULSE) { const f = 1 - (ms % 1000) / 1000, k = Math.max(0, 1 - f * 3); num.style.transform = `scale(${(1 + k * 0.28).toFixed(3)})`; } else if (num.style.transform) num.style.transform = '';
    },
    /** a name on the map: its words; `null` = away */
    tag(k, words, line = '') { const t = tags[k]; t.on = words != null; set(t.el, 'is-on', t.on); if (!t.on) return; t.b.textContent = upper(words); t.small.textContent = line; t.el.classList.toggle('is-long', words.length > 11); t.w = t.el.offsetWidth; t.hh = t.el.offsetHeight; },
    place(k, xy, w, below) { const t = tags[k]; if (!t.on) return; if (!xy) { t.el.style.transform = 'translate(-999px, 0)'; return; } const half = t.w / 2 + 8, x = Math.max(half, Math.min(w - half, xy[0])); t.el.style.transform = `translate(${x.toFixed(1)}px, ${xy[1].toFixed(1)}px)`; t.el.style.setProperty('--dx', `${(xy[0] - x).toFixed(1)}px`); if (t.below !== below) { t.below = below; set(t.el, 'is-below', !!below); } },
  };
}
