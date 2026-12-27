// BORDERLINE — THE PAGE OVER THE PICTURE (docs/borderline.md "THE PAGE"): the header's ten marks, the question + its four buttons + the clock, the five names + LOCK IN, the names that
// land on the map, the end. Real DOM text; motion = transform + opacity only. SOLID = right, HOLLOW = missed: a shape first, a colour second (on the map itself the right
// place is always the full, bright one; the wrong pick an outline). No colour is written here: they are the look's (look.js), as CSS variables.
import { h, HTML } from '../../ui/dom.js';
import { twoLines } from './names.js';
import { titleMarkup } from './title.js';
import { MARK, CLOSE } from './table.js';
import { PULSE, askOf, leftOf, clockOf, stateNow, placed } from './stop.js';
import { createEnd } from './end.js';
/** a match's last chance, whole (ms): match/logic.js#CHANCE (this file is the daily's too, and that one the match's alone; a test holds the two together) */
const CHANCE = 1500;

const BACK = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6"/></svg>';
const RING = '<svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle class="bl-ring-e" cx="32" cy="32" r="25" stroke-width="5"/><circle class="bl-ring-c" cx="32" cy="32" r="25" stroke-width="2.5"/><path class="bl-ring-c" d="M32 1v9M32 54v9M1 32h9M54 32h9" stroke-width="2.5"/></svg>';
/** the same ring round something long and thin: `wide` pt across, the same line (drawn new, never scaled) */
const wideRing = wide => { const r = wide / 2, c = Math.ceil(r + 7), s = 2 * c, z = s - 1; return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" fill="none" aria-hidden="true" style="margin:${32 - c}px"><circle class="bl-ring-e" cx="${c}" cy="${c}" r="${r}" stroke-width="5"/><circle class="bl-ring-c" cx="${c}" cy="${c}" r="${r}" stroke-width="2.5"/><path class="bl-ring-c" d="M${c} 1v9M${c} ${z - 9}v9M1 ${c}h9M${z - 9} ${c}h9" stroke-width="2.5"/></svg>`; };
const GROW_ = '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16.5 6.5h5v5M21.5 6.5l-6 6M11.5 21.5h-5v-5M6.5 21.5l6-6"/></svg>', SHUT_ = '<svg width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M14.5 14.5l15 15M29.5 14.5l-15 15"/></svg>';
/** What's the capital of THE … */
export const THE = new Set(['Central African Republic', 'Czech Republic', 'Dominican Republic', 'DR Congo', 'Netherlands', 'Philippines', 'Republic of the Congo', 'United Arab Emirates', 'United Kingdom', 'United States']);
export const upper = s => s.toLocaleUpperCase('en');

export function createHud({ world, usa, onAnswer, onBack, onStart, onAgain, onName, onLock, onShut, onBox, onCount = null, onShare, onHome, again = 'AGAIN', leave = '', room = false, who = null, once = '' }) {
  const set = (el_, c, on) => el_.classList.toggle(c, on), pair = () => [h('i'), h('i')], tap = f => e => { e.stopPropagation(); f(); };
  const halves = Array.from({ length: world }, pair), halvesU = Array.from({ length: usa }, pair);
  const group = l => (l.length ? h('div.bl-marks-g', { style: { '--n': l.length } }, l.map(p => h('span.bl-mark', p))) : null), theirs = group(halvesU), marks = h('div.bl-marks', { role: 'img', 'aria-label': 'Nothing answered yet' }, [group(halves), theirs].filter(Boolean)); set(marks, 'is-both', world > 0 && usa > 0);
  const back = h('button.bl-back', { type: 'button', 'aria-label': 'Back', onclick: onBack, [HTML]: BACK }), head = h(`header.bl-head${room ? (who ? '.is-room' : '.is-room.is-alone') : ''}`, room ? null : back, marks, who);
  const small = h('span.bl-q-s', '\u00a0'), big = h('span.bl-q-b', '\u00a0'),      // (never empty: the panel's height is measured before the first question)
     num = h('b.bl-num', { 'aria-hidden': 'true' }), bar = h('i'), said = h('p.bl-sr', { role: 'status', 'aria-live': 'polite' });
  const btns = [0, 1, 2, 3].map(i => h('button.bl-choice', { type: 'button', onclick: tap(() => onAnswer(i)) }, h('span')));
  const names = Array.from({ length: 5 }, (_, i) => h('button.bl-name', { type: 'button', 'aria-pressed': 'false', onclick: tap(() => onName(i)) }, h('i'), h('span', '\u00a0'))), lock = h('button.bl-lock', { type: 'button', disabled: true, onclick: tap(onLock) }, h('span', 'LOCK IN'));
  const choices = h('div.bl-choices', btns), five = h('div.bl-names', names, lock), panel = h('section.bl-panel', { 'aria-label': 'The question' }, h('div.bl-q', h('h2', small, big), num), h('div.bl-bar', bar), h('div.bl-both', choices, five));
  const sign = h('h1.bl-title', { 'aria-label': 'BORDERLINE', [HTML]: titleMarkup() }), go = h('button.bl-start', { type: 'button', onclick: tap(onStart) }, 'START'), title = h('div.bl-open', sign, go, once ? h('p.bl-once', once) : null);
  const where = h('p.bl-where', { 'aria-hidden': 'true' }), ring = h('div.bl-ring', { 'aria-hidden': 'true', [HTML]: RING });      // (the spin: which country is coming · the look: where it is, when it is too small to see)
  const last = createEnd({ world, usa, again, leave, onAgain, onShare, onBack: onHome, onBox, onCount }), end = last.el;
  const tag = kind => { const t = h(`div.bl-tag.is-${kind}`, h('i.bl-pin'), h('span', h('small'), h('b'))); return { el: t, small: t.querySelector('small'), b: t.querySelector('b'), on: false, w: 0, hh: 0 }; };
  let usual = 0; const tags = { name: tag('name'), pick: tag('pick'), city: tag('city'), wrong: tag('wrong') }; for (let i = 0; i < 5; i++) { tags[`p${i}`] = tag('pick'); tags[`s${i}`] = tag('state'); }
  // THE NEIGHBOURS' NAMES: four sets (nothing picked wrong, each of the three wrong ones), written while the question is on — so the reveal only turns one of them up
  const nears = [0, 1, 2, 3].map(() => h('div.bl-near', [0, 1, 2, 3].map(() => h('b')))), pen = document.createElement('canvas').getContext('2d'), wideOf = new Map(), sizes = new Map();
  /** the thin line from a wrong pick's name into its state (america.js): its two ends and the dot */
  const wire = h('i.bl-pick-line'), dot = h('i.bl-pick-dot'); let wired = '', ends = null;
  const map = h('div.bl-tags', { 'aria-hidden': 'true' }, wire, dot, nears, Object.values(tags).map(t => t.el)), over = h('div.bl-over');
  // (THE NORTHEAST'S BOX: its little place on the big map · its frame, four lines that only ever move + stretch · the mark that says it opens · the X that shuts it)
  const little = h('div.bl-little', { 'aria-hidden': 'true' }), lines = ['t', 'r', 'b', 'l'].map(k => h(`i.bl-line.is-${k}`, { 'aria-hidden': 'true' })), grow = h('i.bl-grow', { 'aria-hidden': 'true', [HTML]: GROW_ }), shut = h('button.bl-shut', { type: 'button', 'aria-label': 'Close the Northeast', onclick: tap(onShut), [HTML]: SHUT_ }); over.append(little, ...lines, grow, shut);
  const shade = h('div.bl-shade'), low = h('div.bl-shade.is-low'), words_ = h('p.bl-say', { 'aria-hidden': 'true' }), el = h('div.bl-hud', shade, low, h('div.bl-scrim'), over, ring, map, head, where, words_, panel, title, end, said);
  const LINE = 1.5; let wide = { w: 1, h: 1 }, shownN = -1, thing = 'country', state = '', look = null, warmNow = false, noted = null, inAsk = false, kept = '', waits = false, going = false, ringAt = '', ringWide = 0, softAt = -1e9, soft = null, told_ = null, now_ = '';
  const ringTo = (xy, wide) => { if (wide !== ringWide) { ringWide = wide; ring.replaceChildren(h('i', { [HTML]: wide ? wideRing(wide) : RING }).firstChild); } const to = `translate(${xy[0].toFixed(1)}px, ${xy[1].toFixed(1)}px)`; if (to !== ringAt) ring.style.transform = ringAt = to; };
  const mark = (x, v, now) => { set(x, 'is-right', v === true); set(x, 'is-miss', v === false); set(x, 'is-now', now); };
  return {
    el, panel, head, tags, tagsBox: map, last, open: title, start: go,
    /** WHAT THIS ROUND HAS (solo: it changes from round to round): with America's five or without → did it change. Nothing stays empty where they would be */
    shape(states, fifty = false) { const on = states && usa > 0, was = thing; thing = fifty ? 'state' : 'country'; if (!theirs || ((theirs.style.display !== 'none') === on && was === thing)) return false; theirs.style.display = on ? '' : 'none'; set(marks, 'is-both', world > 0 && on); last.shape(on, fifty); return true; },      // (`fifty`: THE 50 STATES: the five are states, asked like countries)
    /** every look the reveals will need, drawn once where nobody sees it (a browser prepares its shadows, dashes + dimming at their first drawing: 150 ms in the middle of a reveal) */
    warm() {
      const w = h('div.bl-warm', { 'aria-hidden': 'true', inert: '' }), looks = (p, sel, list) => p.querySelectorAll(sel).forEach((x, i) => { const s = x.querySelector('span'); if (s) s.textContent = 'ABC'; x.classList.add(list[i % list.length]); });
      const p = panel.cloneNode(true), n = panel.cloneNode(true); p.classList.add('is-on', 'is-done', 'is-last'); looks(p, '.bl-choice', ['is-right', 'is-miss', 'is-pick', 'is-long']); p.classList.add('is-wait'); n.classList.add('is-on', 'is-find'); looks(n, '.bl-name', ['is-cur', 'is-put', 'is-right', 'is-miss', 'is-long']); n.querySelector('.bl-lock').disabled = false;
      const t = ['name', 'pick', 'city', 'wrong', 's0', 's1'].map((k, i) => { const c = tags[k].el.cloneNode(true); c.classList.add('is-on'); set(c, 'is-here', k === 'city'); c.querySelector('b').textContent = 'ABC'; c.querySelector('small').textContent = 'abc'; c.style.transform = `translate(${90 + (i % 2) * 180}px, ${200 + i * 60}px)`; return c; });
      const m = marks.cloneNode(true), e = end.cloneNode(true); e.querySelectorAll('.bl-box').forEach((x, i) => x.classList.add(['is-right', 'is-miss'][i % 2])); m.querySelectorAll('i').forEach((x, i) => x.classList.add(['is-right', 'is-miss', 'is-now'][i % 3])); e.classList.add('is-warm-look'); w.append(p, n, ...t, e, h('header.bl-head', m)); return w;
    },
    /** THE WAIT (a run judged elsewhere): the answer is on its way: what was tapped breathes · one calm line (null: away), where the eye is · `still`: only seen (a screen reader keeps "Right" or "Missed") */
    waits(on) { if (on !== waits) { waits = on; set(panel, 'is-wait', on); } },
    /** A MATCH: you are in, the others still think: the clock's number and bar run on in full colour until the answer is told */
    runs(on) { if (on !== going) { going = on; set(panel, 'is-running', on); } },
    note(words, still = false) {
      if (words === noted) return; if (noted == null) { inAsk = panel.classList.contains('is-on'); kept = small.textContent; } noted = words;
      if (inAsk) { if (words || !panel.classList.contains('is-between')) small.textContent = words ?? kept; } else { if (words) where.textContent = words; set(where, 'is-on', !!words); set(where, 'is-note', !!words); } set(panel, 'is-note', !!words && inAsk); if (words && !still) said.textContent = words;      // (between two questions the words are fading: the line goes with them)
    },
    /** A MATCH: its words over a question have a place of their own, 4 pt over the small line (`y`: from the page's bottom to the panel's top); the question stays as it is. null: away */
    say(words) { if (words === told_) return; told_ = words; if (words) { words_.textContent = words; said.textContent = words; } set(words_, 'is-on', !!words); }, sayAt(y) { words_.style.bottom = `${Math.round(y + 4)}px`; }, sayUp(v) { words_.style.marginBottom = v ? '12px' : ''; },
    /** A MATCH: a pick that may be changed (source.js#chance; null: nothing of the kind): which button it stands on now, whether the others can be tapped, whether the question is closed for this phone */
    pick(i, C) {
      const id = C ? `${i} ${C.free} ${C.shut} ${C.all}` : ''; if (id === now_) return; now_ = id; set(panel, 'is-open', !!C && C.free); if (!C) return; set(panel, 'is-shut', C.shut);
      if (C.all != null && C.end - C.all > CHANCE - 1) panel.classList.add('is-fading');      // (everybody is in and the question closes before its clock would: the number stops counting for anything. It stays so through the answer: between() and ask() take it off)
      btns.forEach((b, k) => { b.disabled = !C.free; if (b.classList.contains('is-pick') && k !== i) b.classList.add('was-pick'); set(b, 'is-pick', k === i); });
    },
    /** the opener · the run · the end: which layer is there */
    mode(m) { if (m === state) return; state = m; el.dataset.mode = m; if (m === 'run') last.watch(); if (m === 'end') last.arm(); else last.stop(); },
    /** the page in the capital half's colours (`is-paper`: this half is a bright one) */
    gold(on) { warmNow = on; set(el, 'is-gold', on); set(el, 'is-paper', !!look && look[on ? 'b' : 'a'].paper === 1); },
    wear(l) { look = l; this.gold(warmNow); },
    /** the opener: the free part of the page between the title's foot and START (its globe stands there) */
    room() { return { top: sign.offsetTop + sign.offsetHeight, bottom: go.offsetTop }; },
    marks(r) {
      if (r.free) return;      // (STUDY counts for itself: study-show.js)
      const live = !['open', 'end', 'home'].includes(r.phase), words = [];
      r.marks.forEach((m, i) => m.forEach((v, q) => { mark(halves[i][q], v, live && !r.leg && i === r.i && q === r.q && v == null); if (v != null) words.push(`${thing} ${i + 1}${q ? ', capital' : ''} ${v ? 'right' : 'missed'}`); }));
      const at = r.leg ? r.order[r.j] : -1, capitals = r.leg && ['hop', 'ask', 'q', 'held', 'tell'].includes(r.phase);
      r.smarks.forEach((m, i) => m.forEach((v, q) => { mark(halvesU[i][q], v, live && v == null && (q ? capitals && i === at : ['fask', 'find', 'fheld'].includes(r.phase))); if (v != null) words.push(`state ${i + 1}${q ? ', capital' : ''} ${v ? 'right' : 'missed'}`); }));
      marks.setAttribute('aria-label', words.length ? words.join(', ') : 'Nothing answered yet');
    },
    /** one half of a state's mark (the reveals, one by one) */
    markState(i, ok) { mark(halvesU[i][0], ok, false); },
    ask(r) {
      noted = null; panel.classList.remove('is-note'); const a = askOf(r), cap = r.leg || r.q, name = r.leg ? stateNow(r).name : r.stops[r.i].name; small.textContent = cap ? `What’s the capital of${!r.leg && THE.has(name) ? ' the' : ''}` : r.of || (thing === 'state' ? `State ${r.i + 1} of ${r.stops.length}` : `Country ${r.i + 1} of ${r.stops.length}`); big.textContent = cap ? `${upper(name)}?` : `Name this ${thing}`;
      btns.forEach((b, i) => { const t = upper(a.choices[i]); b.firstChild.textContent = t; b.className = b.classList.contains('is-pick') && el.classList.contains('is-match') ? 'bl-choice was-pick' : 'bl-choice'; set(b, 'is-long', t.length > 12); b.disabled = false; }); shownN = -1; panel.classList.add('is-on'); panel.classList.remove('is-done', 'is-late', 'is-between', 'is-find', 'is-last', 'is-shut', 'is-fading'); said.textContent = cap ? `${small.textContent} ${big.textContent}` : big.textContent;
    },
    locked(r, open = false) { btns.forEach((b, i) => { b.disabled = !open; set(b, 'is-pick', i === r.pick); }); panel.classList.add('is-done'); set(panel, 'is-late', r.late); },
    told(r) { const a = askOf(r); if (r.late) { kept = 'Time’s up'; if (noted == null) small.textContent = kept; } btns.forEach((b, i) => { set(b, 'is-right', i === a.right); set(b, 'is-miss', i === r.pick && !r.ok); }); said.textContent = `${r.ok ? 'Right' : r.late ? 'Out of time' : 'Missed'}. ${a.choices[a.right]}.`; },
    /** the change: the buttons stay, their words go */
    between() { if (panel.classList.contains('is-find')) { btns.forEach(b => { b.firstChild.textContent = ''; }); num.textContent = ''; } /* (after the five states: the four still have the last country's words) */ panel.classList.add('is-between'); panel.classList.remove('is-shut', 'is-done', 'is-late', 'is-find', 'is-last', 'is-told', 'is-fading', 'is-one'); btns.forEach(b => { b.className = 'bl-choice'; b.disabled = true; }); },
    /** FIND 5 STATES: the panel with the five names */
    find(r) {
      noted = null; panel.classList.remove('is-note'); small.textContent = 'Tap a state. Hold or pinch to zoom.'; big.textContent = 'Find these states'; names.forEach((b, i) => { const t = upper(r.states[i].name); b.className = 'bl-name'; b.lastChild.textContent = t; set(b, 'is-long', /\S{10,}/.test(t)); b.disabled = false; }); shownN = -1;
      panel.classList.remove('is-done', 'is-late', 'is-between', 'is-last', 'is-told', 'is-fading', 'is-one'); panel.classList.add('is-on', 'is-find'); this.found(r); said.textContent = `Find these states: ${r.states.map(s => s.name).join(', ')}`;
    },
    /** which name is lit, which stand on the map, whether LOCK IN is awake */
    found(r) { names.forEach((b, i) => { set(b, 'is-cur', i === r.find.cur); set(b, 'is-put', r.find.put[i] != null); b.setAttribute('aria-pressed', String(i === r.find.cur)); }); lock.disabled = !placed(r) || r.phase !== 'find'; set(lock, 'is-awake', !lock.disabled); },
    sealed(r) { names.forEach(b => { b.disabled = true; b.classList.remove('is-cur'); }); lock.disabled = true; lock.classList.remove('is-awake'); panel.classList.add('is-told'); },
    toldState(r, i) { const ok = r.smarks[i][0]; set(names[i], 'is-right', ok); set(names[i], 'is-miss', !ok); said.textContent = `${r.states[i].name}: ${ok ? 'right' : 'missed'}`; this.turnOf(i); },
    /** the button of the state being told has the frame, the other four step back; −1: all are told, all five stand there as they are */
    turnOf(i) { set(panel, 'is-one', i >= 0); names.forEach((b, k) => set(b, 'is-now', k === i)); },
    /** the spin's own line: "Country 3 of 5" (or its own words); null = away */
    coming(r, words = null) { if (r) where.classList.remove('is-note'); if (r) where.textContent = words || (thing === 'state' ? `State ${r.i + 1} of ${r.stops.length}` : `Country ${r.i + 1} of ${r.stops.length}`); set(where, 'is-on', !!r); },
    /** the ring round a country too small to see from space; null = away */
    /** (`wide`: how far across, if it is not the usual one) */ ring(xy, wide = 0) { soft = null; if (xy) ringTo(xy, wide); set(ring, 'is-soft', false); set(ring, 'is-on', !!xy); },
    /** … while fingers move the globe: it follows the country and comes and goes softly */
    ringOn(xy, wide, on) { if (on !== soft) { soft = on; softAt = performance.now(); set(ring, 'is-soft', true); set(ring, 'is-on', on); } ringTo(xy, wide); }, ringing: () => performance.now() - softAt < 200,
    quiet() { panel.classList.remove('is-on'); },
    clock(r, now) {
      const ms = leftOf(r, now), n = Math.ceil(ms / 1000), on = r.phase === 'q' || r.phase === 'find'; bar.style.transform = `scaleX(${(ms / clockOf(r)).toFixed(4)})`;
      if (n !== shownN) { shownN = n; num.textContent = String(n); set(panel, 'is-last', on && ms <= PULSE); }
      if (on && ms <= PULSE) { const f = 1 - (ms % 1000) / 1000, k = Math.max(0, 1 - f * 3); num.style.transform = `scale(${(1 + k * 0.28).toFixed(3)})`; } else if (num.style.transform) num.style.transform = '';
    },
    /** THE BOX's things at this size: `L` = table.js#layout. The four lines are as long as the open frame; the small one's are the same, pressed together */
    lay(L) {
      const S = L.spot, O = L.open.frame, F = L.frame, r1 = v => v.toFixed(1), put = (e, x, y) => { e.style.left = `${r1(x)}px`; e.style.top = `${r1(y)}px`; }; wide = O; low.style.height = `${panel.offsetHeight + 6}px`;      // (America's page: the shade under the question ends under the box: a state told in it has its whole colour)
      put(little, S.x, S.y); little.style.width = `${r1(S.w)}px`; little.style.height = `${r1(S.h)}px`; lines.forEach((e, i) => { e.style[i % 2 ? 'height' : 'width'] = `${r1(i % 2 ? O.h : O.w)}px`; });
      put(grow, F.x + F.w - MARK - 5, F.y + F.h - MARK - 5); put(shut, O.x + O.w - CLOSE - 6, O.y + O.h - CLOSE - 6); this.box(F, 0, false);
    },
    /** the frame stands at `F` now · `open`: how far open (0 … 1) · `ready`: it stands open (the X is there) */
    box(F, open, ready) {
      const at = (e, x, y, sx, sy) => { e.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`; }, w = F.w / wide.w, h_ = F.h / wide.h; at(lines[0], F.x, F.y, w, 1); at(lines[1], F.x + F.w - LINE, F.y, 1, h_); at(lines[2], F.x, F.y + F.h - LINE, w, 1); at(lines[3], F.x, F.y, 1, h_);
      const o = Math.max(0, 1 - open * 4).toFixed(3); if (grow.style.opacity !== o) grow.style.opacity = little.style.opacity = o; set(over, 'is-open', ready);
    },
    over(on) { set(over, 'is-on', on); set(el, 'is-table', on); },
    /** how much of the frame is there (THE 50 STATES: it fades with the Northeast's own map) */
    overBy(v) { const s = v >= 0.995 ? '' : v.toFixed(2); if (over.style.opacity !== s) over.style.opacity = s; },
    /** the mark that says the box opens is there only while it does (never over the answers) */
    opens(on) { set(over, 'is-shut', !on); },
    end(E, line, count) { last.fill(E, line, count); said.textContent = `${E.right} of ${E.of}. ${line || ''}`; },
    /** a name on the map: its words; `null` = away */
    tag(k, words, line = '', how = '', px = 0) { const t = tags[k]; t.on = words != null; if (t.on) { set(t.el, 'is-here', how === 'here'); set(t.el, 'is-land', how === 'land'); set(t.el, 'is-little', how === 'little'); if (t.font) this.stateFont(k, 0); [t.w, t.hh] = this.sizeOf(k, words, line, px, how); } set(t.el, 'is-on', t.on); },
    /** … and when it lands (ms after its moment) */
    /** a state's name while one places it: its size (0: the usual one, and how big that is on this page) */
    stateFont(k, px) { const t = tags[k]; if (t.font === px) return; t.font = px; if (px) t.el.style.setProperty('--sfs', `${px}px`); else t.el.style.removeProperty('--sfs'); },
    stateSize: () => (usual ||= parseFloat(getComputedStyle(tags.s0.el.querySelector('span')).getPropertyValue('--sfs0')) || 16.5),
    wait(k, ms) { tags[k].el.style.setProperty('--wait', `${ms}ms`); },
    /** the sizes the answer's name may have on the globe, the biggest first (28 pt at least) */
    nameSizes(words) { const two = words.length > 16 && twoLines(words), long = (two ? Math.max(...two.map(l => l.length)) : words.length) > 11, low = el.clientHeight <= 740; return long ? [33, 28] : low ? [34, 28] : [40, 34, 28]; },
    /** how big a name will be, asked for ahead of its time (measured once: nothing is laid out while a reveal moves). A long one stands in two lines */
    /** has a told name a plate in this look? (it stands 5 pt out round the words) */
    plated: () => !/^\s*(transparent)?\s*$/.test(getComputedStyle(el).getPropertyValue('--bl-tag-plate')),
    sizeOf(k, words, line = '', px = 0, how = '') {
      const t = tags[k], id = `${/^[sp]\d$/.test(k) ? k[0] : k} ${words} ${line} ${px}${how === 'little' ? ' little' : ''}`; if (t.has !== id) { t.has = id; if (k === 'name') t.el.style.setProperty('--fs', `${px || this.nameSizes(words)[0]}px`); const two = (k === 'name' || k === 'pick') && words.length > 16 && twoLines(words); t.b.textContent = upper(two ? two.join('\n') : words); t.small.textContent = line; set(t.el, 'is-long', (two ? Math.max(...two.map(l => l.length)) : words.length) > 11); }
      if (!sizes.has(id) && t.font) this.stateFont(k, 0); if (!sizes.has(id)) sizes.set(id, [t.el.offsetWidth, t.el.offsetHeight]); return sizes.get(id);
    },
    /** a new size of page: everything is measured again */
    resized() { sizes.clear(); wideOf.clear(); usual = 0; },
    /** how wide a neighbour's name is (one line of it) */
    wide(text) { if (!wideOf.has(text)) { pen.font = `700 14px ${getComputedStyle(nears[0]).fontFamily}`; wideOf.set(text, pen.measureText(text).width + 1); } return wideOf.get(text); },
    /** the neighbours' names of set `i`: written, not shown */
    nearSet(i, list) { [...nears[i].children].forEach((b, k) => { const n = list[k]; b.textContent = n ? n.lines.join('\n') : ''; if (n) b.style.transform = `translate(${n.x.toFixed(1)}px, ${n.y.toFixed(1)}px) translate(-50%, -50%)`; }); },
    /** set `i` is the one of this reveal (−1: none) · how much of it is there, 0 … 1. OUTSIDE ITS OWN REVEAL NONE OF IT IS ON THE PAGE (an iPhone shows even a hair of it): it comes with the reveal, a hair at first so the browser has it ready, and once it has gone it is off */
    nearOn(i) { nears.forEach((e, k) => { set(e, 'is-on', k === i); if (k !== i) e.style.opacity = ''; }); this.nearAt = i; this.nearWas = false; },
    nearBy(v) { const e = nears[this.nearAt]; if (!e) return; if (v <= 0) { if (this.nearWas) this.nearOn(-1); return; } this.nearWas = true; const o = v.toFixed(3); if (e.style.opacity !== o) e.style.opacity = o; },
    /** a name steps back for a moment (it keeps its place) */
    /** the ground the line and its dot take, as boxes: nobody's tag stands on it (a match) */
    wireBoxes() { if (!ends) return []; const [a, b, c, d] = ends, n = Math.ceil(Math.hypot(c - a, d - b) / 6), out = [[c - 5, d - 5, c + 5, d + 5]]; for (let i = 0; i < n; i++) { const x = a + (c - a) * (i + 0.5) / n, y = b + (d - b) * (i + 0.5) / n; out.push([x - 4, y - 4, x + 4, y + 4]); } return out; },
    /** the line [x, y, x, y] and its dot; `id` = which one: a new one fades in once its name has landed; null = away */
    pickLine(l, id) {
      const was = wired; wired = l ? id : ''; if (was === wired) return; ends = l; for (const e of [wire, dot]) set(e, 'is-on', !!l); if (!l) return; const dx = l[2] - l[0], dy = l[3] - l[1];
      wire.style.width = `${Math.hypot(dx, dy).toFixed(1)}px`; wire.style.transform = `translate(${l[0].toFixed(1)}px, ${l[1].toFixed(1)}px) rotate(${Math.atan2(dy, dx).toFixed(3)}rad)`; dot.style.transform = `translate(${l[2].toFixed(1)}px, ${l[3].toFixed(1)}px)`; if (wire.animate) for (const e of [wire, dot]) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: 180, fill: 'backwards' });
    },
    away(k, on) { set(tags[k].el, 'is-away', on); },
    tagsOff(list = Object.keys(tags)) { this.nearOn(-1); this.pickLine(null); for (const k of list) if (tags[k].on) this.tag(k, null); },
    /** `spot` (table.js#clearOf): the name's own place, its dot stays at `xy` */
    place(k, xy, w, below, spot = null) { const t = tags[k]; if (!t.on) return; if (!xy) { t.x = null; t.el.style.transform = 'translate(-999px, 0)'; return; } const half = t.w / 2 + 8, x = Math.max(half, Math.min(w - half, spot ? spot[0] : xy[0])); t.x = x; t.y = xy[1]; t.el.style.transform = `translate(${x.toFixed(1)}px, ${xy[1].toFixed(1)}px)`; t.el.style.setProperty('--dx', `${(xy[0] - x).toFixed(1)}px`); if (t.below !== below) { t.below = below; set(t.el, 'is-below', !!below); } const ny = spot ? spot[1].toFixed(1) : ''; if (t.ny !== ny) { t.ny = ny; set(t.el, 'is-moved', !!spot); t.el.style.setProperty('--ny', `${ny || 0}px`); } },
  };
}
