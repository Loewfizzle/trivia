// BORDERLINE — WHAT YOUR FRIENDS PICKED (docs/borderline.md "A MATCH"): small tags at a reveal. FOUR BUTTONS: a tag for every player stands on the button he picked, yours first. THE FIVE STATES: while a state is told, those who put it
// somewhere else stand there. It reads the shared state that is there anyway (res[k][uid].a) and writes nothing. The upper half is PURE: words, widths, places; the lower half puts them on the page: transform + opacity only,
// every place worked out once a reveal, nothing on the page is measured.
import { h } from '../../../ui/dom.js';
import { stepOf } from '../steps.js';
import { shownOf, toldAt } from '../stop.js';
import { FIND_AT, unpackPut } from './logic.js';

/** THE SIZES (pt; a button at 375 has 164 inside): a tag's height, the gap, two letters' width, with seven or eight on one button, a name's own room, the most that stands on one button, how many side by side on a state */
export const TAG = Object.freeze({ h: 17, gap: 2, w: 22, small: 18, air: 6, most: 162, row: 4 });
/** WHEN (ms after the answer is told): the first tag, each further one, how long one rises, the text's own move just before · own / move: this player's pick, and the way to another button (+ the frame it begins in: 120) · a state's: after it is told, before the next one */
export const WHEN = Object.freeze({ up: 400, each: 50, rise: 180, text: 150, state: 250, off: 150, own: 100, move: 100, slide: 180 });
/** the button's text while tags stand: one line, the biggest and the smallest it may be */
export const TEXT = Object.freeze({ big: 22, least: 15 });

const none = Object.freeze({}), firstName = n => String(n || '').trim().split(/\s+/)[0].toLocaleUpperCase('en');
/** NAMES OR LETTERS, decided once a match: up to four players whose first names would all fit on ONE button have them; everybody else two letters. `line` = [{ uid, name, short }] in the squares' order, `wide(text)` = its width at 13 pt → { names, of: { uid: word } } */
export function wordsOf(line, me, wide) {
  const full = line.map(p => (p.uid === me ? 'YOU' : firstName(p.name))), fits = line.length <= 4 && full.every(Boolean) && new Set(full).size === full.length && full.reduce((a, w) => a + nameWide(w, wide), 0) + TAG.gap * (full.length - 1) <= TAG.most;
  return { names: fits, of: Object.fromEntries(line.map((p, i) => [p.uid, fits ? full[i] : p.uid === me ? 'YOU' : p.short])) };
}
const nameWide = (w, wide) => Math.ceil(wide(w)) + TAG.air;
/** how wide a player's tag is with `n` of them on one button */
export const tagWide = (word, n, names, wide) => (names ? nameWide(word, wide) : n > 6 && word !== 'YOU' ? TAG.small : TAG.w);
/** the button's text in one line: `w22` = its width at 22 pt, `room` = what there is → its size */
export const textSize = (w22, room) => Math.max(TEXT.least, Math.min(TEXT.big, Math.floor(TEXT.big * room / Math.max(1, w22) * 2) / 2));
/** where its middle stands, from the button's top edge: halfway over the tags (52 high: 18) */
export const textMiddle = high => (high - TAG.h) / 2 + 0.5;
/** who picked which of the four → [[uid, …] × 4], in the order of `line` */
export function onButtons(res, line) { const out = [[], [], [], []]; for (const p of line) { const a = res && res[p.uid] && res[p.uid].a; if (Number.isInteger(a) && out[a]) out[a].push(p.uid); } return out; }
/** the state told as number i: who put its name where, only the wrong places, and not mine ("your pick" stands there already) → [{ key, who: [uid, …] }] in the order of `line` */
export function onStates(res, line, right, i, me = null) {
  const at = new Map(); for (const p of line) { if (p.uid === me) continue; const v = res && res[p.uid], key = v && unpackPut(v.a)[i]; if (!key || key === right) continue; if (!at.has(key)) at.set(key, []); at.get(key).push(p.uid); } return [...at].map(([key, who]) => ({ key, who }));
}
/** a group's size: four to a row */
export const groupSize = n => { const c = Math.min(TAG.row, n), r = Math.ceil(n / TAG.row); return { w: c * TAG.w + (c - 1) * TAG.gap, h: r * TAG.h + (r - 1) * TAG.gap }; };
const over = (a, b, air = 0) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0]) + air) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]) + air);
const STEPS_ = (() => { const l = []; for (let y = -96; y <= 96; y += 8) for (let x = -112; x <= 112; x += 8) l.push([x, y, Math.hypot(x, y)]); return l.sort((a, b) => a[2] - b[2]); })();
const every4 = n => { const l = []; for (let i = 0; i < n; i += 4) l.push(i); l.push(n); return l; };
/** does the way from (x, y) to `at` go through the rectangle? */
const crosses = (x, y, at, r) => { let a = 0, b = 1; for (const [p, d, lo, hi] of [[x, at[0] - x, r[0], r[2]], [y, at[1] - y, r[1], r[3]]]) { if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) return false; continue; } const u = (lo - p) / d, v = (hi - p) / d; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); if (a >= b) return false; } return true; };
/** WHAT IS NEVER DONE while there is any other place (each worth more than all of those under it): two groups touch · a line goes over the asked state · a tag stands on it · a line goes through a name · a tag stands on a name that says what is told · a line ends beside a name (each pt nearer than it has to; a state that the names cover: the line lies under them) */
const NEVER = Object.freeze({ touch: 9000, line: 4000, asked: 2600, wire: 1300, name: 1200, near: 30 });
/** THE DOT a line ends in: how wide it is, how far its edge stays from every name, and how far in from its state's own edge its middle is where there is room (pt) */
export const DOT = Object.freeze({ w: 6, air: 6, inside: 7 });
const away = (x, y, r) => Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - y, 0, y - r[3]));
/** the places on a state (`own(x, y)`) where a line may end, looked for once a group; the best first: `cost` is nothing for one well inside it and clear of every name (a small one: as well as it goes), more for every other */
export const spotsOf = ({ at, box, own, names = [] }) => {
  const l = [], off = [], n = 16, see = (x, y) => { if (own(x, y)) l.push({ p: [x, y], far: Math.min(DOT.air + DOT.w / 2, ...names.map(q => away(x, y, q))) }); else off.push([x, y]); };
  see(at[0], at[1]); for (let i = -1; i <= n + 1; i++) for (let j = -1; j <= n + 1; j++) see(box[0] + (box[1] - box[0]) * i / n, box[2] + (box[3] - box[2]) * j / n); if (!l.length) l.push({ p: at, far: 0 });
  // (how far in: to the nearest place of the grid that is not on it)
  for (const q of l) { let m = DOT.inside * DOT.inside; for (const o of off) { const a = o[0] - q.p[0], b = o[1] - q.p[1], e = a * a + b * b; if (e < m) m = e; } q.m = Math.sqrt(m); }
  for (const q of l) q.c = Math.max(0, 3.5 - q.m) * 120 + Math.max(0, DOT.inside - q.m) * 10 + (DOT.air + DOT.w / 2 - q.far) * 40; l.sort((a, b) => a.c - b.c); const some = l.filter((_, i) => i < 24 || i % 5 === 0);      // (the best ones, and enough of the others to find one the tags leave free)
  return Object.assign(some.map(q => q.p), { cost: some.map(q => q.c - l[0].c), far: l[0].far });
};
/** THE LINE of a group whose middle is (x, y): none if that is on its state; to the best of its places, the first one first; if the tags cover those, or a name is in the way (`names`), to the next best one that is free → null | [x, y] | false (they cover all of it: there is nothing a line could show) */
export function lineTo(x, y, w, high, spots, own, names = []) {
  if (own(x, y)) return null; let best = false, d = Infinity; for (let i = 0; i < spots.length; i++) { const p = spots[i], c = spots.cost ? spots.cost[i] : 0; if (c >= d) break; if (Math.abs(p[0] - x) <= w / 2 + 6 && Math.abs(p[1] - y) <= high / 2 + 6) continue; let e = c + (i ? Math.hypot(p[0] - x, p[1] - y) : 0); if (e >= d) continue; if (names.some(n => crosses(x, y, p, n))) e += 1e4; if (e < d) { d = e; best = p; if (!e) break; } } return best;
}
/** how much of the way to `to` the tags themselves cover (0 … 1): the line begins at their edge, never in the gap between two of them */
const edge = (dx, dy, w, high) => Math.min(1, Math.min(w / 2 / (Math.abs(dx) || 1e-6), high / 2 / (Math.abs(dy) || 1e-6)));
/** does the line go over the asked state? */
const over_ = (x, y, w, high, to, asked) => { const dx = to[0] - x, dy = to[1] - y, len = Math.hypot(dx, dy) || 1, from = edge(dx, dy, w, high), n = Math.max(2, Math.ceil(len * (1 - from) / 2)); for (let i = 0; i <= n; i++) { const u = from + (1 - from) * i / n; if (asked(x + dx * u, y + dy * u)) return true; } return false; };
/**
 * WHERE A GROUP STANDS: on its state, or as near as it can. `at` = the state's place, `box` = the box round it, `own(x, y)`: is that place on it, `beside` (the small Northeast): next to it rather than on it. Never on the asked state (`asked(x, y)`), never on a
 * name that says what is told (`names`), never touching another group (`taken`), not on a state another group belongs to (`theirs(x, y)`), and the line to its state goes through none of them, over the asked state never: then it stands on another side; in
 * `view` = [x0, y0, x1, y1] → [x, y (its middle), cost, the line's end or null]; what cannot be had is had the least
 */
export function placeGroup({ at, box, own = (x, y) => x > box[0] && x < box[1] && y > box[2] && y < box[3], w, h: high, beside = false, asked, theirs = () => false, names = [], taken = [], wires = [], view }) {
  const spots = spotsOf({ at, box, own, names }), /* (a hair round it belongs to it: what is drawn is rounded) */ close = (x, y) => asked(x, y) || asked(x - 1.2, y) || asked(x + 1.2, y) || asked(x, y - 1.2) || asked(x, y + 1.2), /* (every 4 pt and at the far edges: places 8 apart ask for the same points, each is looked up once) */ xs = every4(w), ys = every4(high), seen = new Map(), kind = (x, y) => { const id = Math.round(x * 4) * 1e5 + Math.round(y * 4); let v = seen.get(id); if (v === undefined) seen.set(id, v = close(x, y) ? 2 : theirs(x, y) ? 1 : 0); return v; }; let best = null;
  const look = (x, y) => {
    const r = [x - w / 2, y - high / 2, x + w / 2, y + high / 2], worse = c => best && c >= best.cost; let cost = Math.hypot(x - at[0], y - at[1]) * 0.6; if (worse(cost)) return;
    if (beside) cost += over(r, [box[0], box[2], box[1], box[3]]) * 0.25; for (const n of names) if (over(r, n)) cost += NEVER.name + over(r, n); for (const n of taken) if (over(r, n, 3)) cost += NEVER.touch + over(r, n, 3); for (const q of wires) if (crosses(q[0], q[1], [q[2], q[3]], r)) cost += 80; if (worse(cost)) return;
    const to = lineTo(x, y, w, high, spots, own, names); if (to === false) cost += 90; else if (to) { for (const n of names) if (crosses(x, y, to, n)) cost += spots.far > 1 ? NEVER.wire : 80; const near = spots.far - 0.1 - Math.min(...names.map(n => away(to[0], to[1], n))); if (near > 0) cost += 60 + near * NEVER.near; for (const n of taken) if (crosses(x, y, to, n)) cost += 80; } if (worse(cost)) return;
    let hit = 0, his = 0; for (const a of xs) for (const b of ys) { const v = kind(r[0] + a, r[1] + b); if (v > 1) hit++; else if (v) his++; } cost += (hit ? NEVER.asked + hit * 20 : 0) + (his ? 24 + his * 3 : 0); if (worse(cost)) return;
    if (to && over_(x, y, w, high, to, close)) cost += NEVER.line; if (!worse(cost)) best = { cost, x, y, to: to || null };
  };
  const inX = x => Math.max(view[0] + w / 2, Math.min(view[2] - w / 2, x)), inY = y => Math.max(view[1] + high / 2, Math.min(view[3] - high / 2, y));
  for (const [dx, dy, d] of STEPS_) { if (best && d * 0.6 >= best.cost) break; look(inX(at[0] + dx), inY(at[1] + dy)); }
  // (no place round it without one of the four: anywhere in the picture)
  if (best.cost >= NEVER.name) for (let y = view[1] + high / 2; y <= view[3] - high / 2; y += 8) for (let x = view[0] + w / 2; x <= view[2] - w / 2; x += 8) look(x, y);
  return [best.x, best.y, best.cost, best.to];
}

/** nobody who stands there already is in the way of that place, nor of its line: it needs no second look */
const free = ([x, y, , to], g, taken, wires) => { const r = [x - g.w / 2, y - g.h / 2, x + g.w / 2, y + g.h / 2]; return !taken.some(n => over(r, n, 3) || (to && crosses(x, y, to, n))) && !wires.some(q => crosses(q[0], q[1], [q[2], q[3]], r)); };

/**
 * THE LAST CHANCE, SEEN: the picked button's frame, its bright line and the dark one inside it as ONE drawn outline, runs down once: from the top left corner clockwise, gone when the question closes. Transform only: four windows (the top and the bottom with
 * their corners, the two sides between them) slide away, the frame in each slides back by the same way and so stands still. It lies in the picked button, under the tags: a pick that moves takes it along, where it is
 */
const CORNER = 11;
export function burnFrames(w, high) {
  const side = high - 2 * CORNER, all = 2 * (w + side), at = [0, w, w + side, 2 * w + side, all].map(v => v / all), way = [['X', w], ['Y', side], ['X', -w], ['Y', -side]];
  return way.map(([axis, by], i) => { const f = v => { const z = { transform: `translate${axis}(0px)` }, o = { transform: `translate${axis}(${v}px)` }; return [{ ...z, offset: 0 }, { ...z, offset: at[i] }, { ...o, offset: at[i + 1] }, { ...o, offset: 1 }]; }; return { window: f(by), frame: f(-by), from: at[i], to: at[i + 1] }; });
}
function createBurn(panel, into) {
  const parts = ['t', 'r', 'b', 'l'].map(k => { const i = h('i'); return { w: h(`b.is-${k}`, i), i }; }), el = h('div.bl-burn', { 'aria-hidden': 'true' }, parts.map(p => p.w)); let at_ = -1, on = false, was = '', run = [], ran = [];
  const place = i => { if (at_ !== i) into(at_ = i); };
  return {
    el, /** along with the pick */ to(i, way, ms) { place(i); if (on && way && el.animate) run.push(el.animate(way, { duration: ms, easing: 'ease-out' })); },
    /** `S` = { i: the button, on: ms since it began, ms: how long it takes, w, h: the inside of a button } or null: away */
    at(S) {
      if (!S) { if (on) { on = false; was = ''; panel.classList.remove('is-burning'); for (const a of run) a.cancel(); run = ran = []; } return; } if (!el.animate) return;
      const w = S.w + 3, high = S.h, id = `${w} ${high} ${Math.round(S.ms / 50)}`; if (on && was === id) { for (const a of ran) if (Math.abs((a.currentTime || 0) - S.on) > 120 && S.on < S.ms) a.currentTime = S.on; return; } for (const a of run) a.cancel(); run = []; place(S.i); el.style.setProperty('--w', `${w}px`); el.style.setProperty('--h', `${high}px`);
      burnFrames(w, high).forEach((F, k) => { for (const [e, f] of [[parts[k].w, F.window], [parts[k].i, F.frame]]) { const a = e.animate(f, { duration: S.ms, fill: 'both', easing: 'linear' }); a.currentTime = Math.max(0, Math.min(S.ms, S.on)); run.push(a); } }); ran = [...run]; on = true; was = id; panel.classList.add('is-burning');
    },
  };
}

/** THE TAGS ON THE PAGE. `stage` = the match's own (stage.js), `line` = the squares' people in their order, `calm` = reduced motion */
export function createPicks(stage, line, me, calm = false) {
  const hud = stage.hud(), btns = [...hud.panel.querySelectorAll('.bl-choice')], texts = btns.map(b => b.firstChild), layers = btns.map(b => { const l = h('i.bl-picks', { 'aria-hidden': 'true' }); b.append(l); return l; }), ground = h('div.bl-stands', { 'aria-hidden': 'true' }), under = h('div.bl-stands', { 'aria-hidden': 'true' }); hud.tagsBox.after(ground); hud.tagsBox.before(under);      // (the lines lie under the names on the map: a state that is all covered by them can only be reached that way)
  const tag = p => { const el = h('b.bl-pick-tag', { class: p.uid === me ? 'is-you' : null, style: { '--c': p.color || '' } }); return { ...p, el }; }, mine = new Map(line.map(p => [p.uid, tag(p)])), theirs = new Map(line.map(p => [p.uid, tag(p)])), burn = createBurn(hud.panel, i => btns[i].insertBefore(burn.el, layers[i]));
  const pen = document.createElement('canvas').getContext('2d'), size = new Map(); let face = '', words = null, set = '', up = 0, left = 0, state = -1, placed = '', shown = false, rested = true;
  const wide = (w, px = 13, em = 0) => { const id = `${px} ${w}`; if (!size.has(id)) { face ||= getComputedStyle(layers[0]).fontFamily; pen.font = `${px === 13 ? 800 : 700} ${px}px ${face}`; size.set(id, pen.measureText(w).width + em * px * w.length); } return size.get(id); };
  const word = () => (words ||= wordsOf(line, me, wide)), room = () => { const v = stage.view(), low = v.h <= 740; return { w: (Math.min(v.w, 560) - 32 - (low ? 8 : 9)) / 2 - 3, h: low ? 52 : 62 }; };
  let going = []; const go = (el, frames, ms, o = {}) => { if (calm || !el.animate) return; try { going.push(el.animate(frames, { duration: ms, easing: 'ease-out', ...o })); } catch { /* an old browser: it is simply there */ } };
  let own = -1, seen = '';      // (the button that carries this player's own tag, from the tap on · the question it was put there for)
  function clear(but = -1) { set = ''; up = 0; if (own !== but) { own = -1; seen = ''; } layers.forEach((l, i) => { l.classList.remove('is-up'); if (i !== but) l.replaceChildren(); }); texts.forEach((t, i) => { if (i === but) return; t.classList.remove('is-high'); t.style.fontSize = t.style.transform = ''; }); }
  /** YOUR OWN PICK, AT ONCE: the button gives a little and is back by 120 ms (100 + the frame it begins in), its text has moved up in one line, the YOU tag stands under it (the fill: borderline.css) */
  function take(i) {
    const p = mine.get(me), W = word(); own = i; p.el.textContent = W.of[me]; p.el.classList.remove('is-small'); p.el.classList.add('is-kept'); p.el.style.width = `${tagWide(W.of[me], 1, W.names, wide)}px`; layers[i].replaceChildren(p.el); lift(i, WHEN.own);
    go(btns[i], [{ transform: 'none' }, { transform: 'scale(0.97)' }, { transform: 'none' }], WHEN.own); go(p.el, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], WHEN.own);
  }
  /** ANOTHER ANSWER: the fill, the YOU tag and the frame go across to it, the old button's words drop back, the new one's rise, all in the same 120 ms; a quick second tap cuts the first way short */
  function move(i) {
    for (const a of going) a.cancel(); going = []; const from = own, q = room(), gap = q.h === 52 ? 8 : 9, dx = ((from & 1) - (i & 1)) * (q.w + 3 + gap), dy = ((from >> 1) - (i >> 1)) * (q.h + gap), way = [{ transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` }, { transform: 'none' }], el = mine.get(me).el, t = texts[from], was = t.style.transform, one = btns[from].classList.contains('is-long') ? 22 : 25;
    own = i; layers[i].replaceChildren(el); if (was) { const px = parseFloat(t.style.fontSize) || one; t.classList.remove('is-high'); t.style.fontSize = t.style.transform = ''; go(t, [{ transform: `${was} scale(${(px / one).toFixed(3)})` }, { transform: 'none' }], WHEN.move); }
    lift(i, WHEN.move); go(btns[i], way, WHEN.move, { pseudoElement: '::before' }); go(el, way, WHEN.move); burn.to(i, calm ? null : way, WHEN.move);
  }
  /** the answer is told: the own tag goes from the button's middle to its place among the others (`l` = who stands on it) and is there before the first of them rises */
  function slide(l) { const W = word(), el = mine.get(me).el, ws = l.map(u => tagWide(W.of[u], l.length, W.names, wide)), at = l.indexOf(me), dx = (ws.reduce((a, w) => a + w, 0) + TAG.gap * (l.length - 1)) / 2 - ws.slice(0, at).reduce((a, w) => a + w + TAG.gap, 0) - ws[at] / 2; if (Math.abs(dx) > 0.5 && !calm && el.animate) el.animate([{ transform: `translateX(${dx.toFixed(1)}px)` }, { transform: 'none' }], { duration: WHEN.slide, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' }); }
  /** the reveal of a name or a capital: whose tag stands on which button (written while the answer is told, seen a moment later) */
  function write(res) {
    const on = onButtons(res, line), W = word(); let n = 0; const turn = Object.fromEntries(line.filter(p => on.some(l => l.includes(p.uid))).map(p => [p.uid, n++]));
    layers.forEach((l, i) => l.replaceChildren(...on[i].map(u => { const p = mine.get(u), w = W.of[u]; p.el.textContent = w; if (own !== i) p.el.classList.remove('is-kept'); p.el.classList.toggle('is-small', !W.names && on[i].length > 6); p.el.style.width = `${tagWide(w, on[i].length, W.names, wide)}px`; p.el.style.setProperty('--wait', `${turn[u] * WHEN.each}ms`); return p.el; })));
  }
  /** the text of a button that carries tags moves up: in one line, over them (`only`: that button's; else every one's but the own, which has it already) */
  function lift(only = -1, ms = WHEN.text) {
    const q = room(), W = q.w - 6; layers.forEach((l, i) => {
      if (!l.firstChild || (only >= 0 ? i !== only : i === own)) return; const t = texts[i], say = t.textContent, w22 = wide(say, TEXT.big, 0.015), px = textSize(w22, W), was = btns[i].classList.contains('is-long') ? 22 : 25, one = wide(say, was, 0.015) <= q.w - 13, to = `translateY(${(textMiddle(q.h) - q.h / 2).toFixed(1)}px)`;
      t.classList.add('is-high'); t.style.fontSize = `${px}px`; t.style.transform = to; go(t, [{ transform: `translateY(0) scale(${one ? (was / px).toFixed(3) : 1})` }, { transform: to }], ms);
    });
  }
  function buttons(game, r, t, C) {
    const k = stepOf(r), id = `${game.matchId} ${k}`, on = r.phase === 'tell' && game.res && game.res[k];
    if (r.phase === 'held' && me && r.pick >= 0 && !r.late) { if (seen !== id) { going = []; clear(); seen = id; take(r.pick); } else if (own !== r.pick) move(r.pick); burn.at(C && C.free && C.all != null && !calm ? { i: own, on: t - C.all, ms: C.end - C.all, ...room() } : null); return; } burn.at(null);
    if (on) { left = 0; if (set !== id) { const keep = own >= 0 && seen === id && (game.res[k][me] || none).a === own ? own : -1; clear(keep); set = id; write(game.res[k]); if (keep >= 0) slide(onButtons(game.res[k], line)[keep]); } const d = t - r.at; if (up < 1 && d >= WHEN.up - WHEN.text) { up = 1; lift(); } if (up < 2 && d >= WHEN.up) { up = 2; layers.forEach(l => l.classList.add('is-up')); } return; }
    if (!set && own < 0) return; if (!['turn', 'spin', 'hop', 'home'].includes(r.phase)) { clear(); return; } if (!left) { left = t; layers.forEach(l => l.classList.remove('is-up')); if (me) mine.get(me).el.classList.remove('is-kept'); /* (YOU goes with the words) */ } else if (t - left > 240 || t < left) clear();      // (the words fade first: hud.js#between)
  }
  // ---- THE FIVE STATES
  const hide = () => { if (shown) { shown = false; ground.classList.remove('is-on'); under.classList.remove('is-on'); } };
  function put(game, r, i) {
    const A = stage.usa(), v = stage.view(), right = r.states[i].key, groups = onStates(game.res[FIND_AT], line, right, i, me), els = [], taken = [], wires = [], names = Object.values(hud.tags).filter(q => q.on && q.x != null).map(q => [q.x - q.w / 2 - 2, q.y - q.hh / 2 - 1, q.x + q.w / 2 + 2, q.y + q.hh / 2 + 1]).concat(hud.wireBoxes());
    // (the ones that have room where they belong stand first; the others find their place round them)
    /** is a place on that state? (its box first: most places are far from it, and an outline has hundreds of corners) */
    const on = key => { const S = A.whereIs(key), b = S && S.box; return b ? (x, y) => x >= b[0] - 1 && x <= b[1] + 1 && y >= b[2] - 1 && y <= b[3] + 1 && A.isOn(key, x, y) : (x, y) => A.isOn(key, x, y); }, /* (a state that is told already stands there in its colour: tags on it would seem to be its own) */ lit = r.states.slice(0, i).map(q => q.key), isOn = new Map([right, ...lit, ...groups.map(q => q.key)].map(k => [k, on(k)]));
    const all = groups.map(q => ({ ...q, S: A.whereIs(q.key) })).filter(q => q.S).map(q => { const { S } = q, F = S.frame, others = [...new Set([...lit, ...groups.map(o => o.key)])].filter(k => k !== q.key); return { ...q, g: groupSize(q.who.length), want: { at: S.at, box: S.box, ...groupSize(q.who.length), beside: S.ne, own: isOn.get(q.key), asked: isOn.get(right), theirs: (a, b) => others.some(k => isOn.get(k)(a, b)), names, view: F && A.open >= 1 ? [F.x + 3, F.y + 3, F.x + F.w - 3, F.y + F.h - 3] : [6, v.top + 14, v.w - 6, v.bottom - 6] } }; }); if (all.length > 1) all.forEach(q => { q.own = placeGroup(q.want); q.cost = q.own[2]; }); all.sort((a, b) => a.cost - b.cost);
    for (const { key, who, g, want, own } of all) {
      const [x, y, , to] = own && free(own, g, taken, wires) ? own : placeGroup({ ...want, taken, wires }); taken.push([x - g.w / 2, y - g.h / 2, x + g.w / 2, y + g.h / 2]);
      if (to) { const all_ = [to[0] - x, to[1] - y], from = edge(...all_, g.w, g.h), dx = all_[0] * (1 - from), dy = all_[1] * (1 - from), x0 = x + all_[0] * from, y0 = y + all_[1] * from; wires.push([x, y, to[0], to[1]]); els.push(h('i.bl-stand-line', { 'data-key': key, style: { width: `${Math.hypot(dx, dy).toFixed(1)}px`, transform: `translate(${x0.toFixed(1)}px, ${y0.toFixed(1)}px) rotate(${Math.atan2(dy, dx).toFixed(3)}rad)` } })); }
      els.push(h('div.bl-stand', { 'data-key': key, style: { width: `${g.w}px`, transform: `translate(${(x - g.w / 2).toFixed(1)}px, ${(y - g.h / 2).toFixed(1)}px)` } }, who.map(u => { const p = theirs.get(u); p.el.textContent = p.short; return p.el; })));
    }
    under.replaceChildren(...els.filter(e => e.matches('i'))); ground.replaceChildren(...els.filter(e => e.matches('div')));
  }
  // (`ripe`: the Northeast's box rests, and the names on the map stand where they stood a frame ago — a phone that comes back in the middle of it writes them only now)
  const names_ = Object.values(hud.tags); let stood = -1; const stand = () => { let n = 0; for (const q of names_) if (q.on && q.x != null) n += q.x * 1.37 + q.y * 2.11 + q.w; return n; };
  function states(game, r, t) {
    const all = r.states.length, i = r.phase === 'show' && game.res && game.res[FIND_AT] ? shownOf(r, t) - 1 : -1; if (i < 0) { if (state >= 0) { state = -1; placed = ''; hide(); } return; }
    if (i !== state) { state = i; placed = ''; hide(); } const d = t - r.at - toldAt(r, i), long = toldAt(r, i + 1) - toldAt(r, i), B = stage.box(), rests = B.on ? B.ready && B.open >= 1 : B.open === 0, now_ = stand(), still = Math.abs(now_ - stood) < 0.5, ripe = rests && rested && still; rested = rests; stood = now_; if (!still) placed = ''; if (!ripe || d < WHEN.state || d >= long - WHEN.off || t - r.at >= toldAt(r, all)) { hide(); return; }
    const v = stage.view(), id = `${game.matchId} ${i} ${v.w} ${v.h} ${B.on}`; if (placed !== id) { placed = id; put(game, r, i); } if (!shown) { shown = true; ground.classList.add('is-on'); under.classList.add('is-on'); }
  }
  return { /** `C` = what may still be changed (source.js#chance) */ paint(game, r, t, C = null) { buttons(game, r, t, C); states(game, r, t); }, wide, get words() { return word(); }, ground, under, layers };
}
