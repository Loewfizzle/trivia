// BORDERLINE — WHAT YOUR FRIENDS PICKED (docs/borderline.md "A MATCH"): small tags at a reveal. FOUR BUTTONS: a tag for every player stands on the button he picked, yours first. THE FIVE STATES: while a state is told, those who put it
// somewhere else stand there. It reads the shared state that is there anyway (res[k][uid].a) and writes nothing. The upper half is PURE: words, widths, places; the lower half puts them on the page: transform + opacity only,
// every place worked out once a reveal, nothing on the page is measured.
import { h } from '../../../ui/dom.js';
import { stepOf } from '../steps.js';
import { shownOf, toldAt } from '../stop.js';
import { FIND_AT, unpackPut } from './logic.js';

/** THE SIZES (pt; a button at 375 has 164 inside): a tag's height, the gap, two letters' width, with seven or eight on one button, a name's own room, the most that stands on one button, how many side by side on a state */
export const TAG = Object.freeze({ h: 17, gap: 2, w: 22, small: 18, air: 6, most: 162, row: 4 });
/** WHEN (ms after the answer is told): the first tag, each further one, how long one rises, the text's own move just before · a state's: after it is told, before the next one */
export const WHEN = Object.freeze({ up: 400, each: 50, rise: 180, text: 150, state: 250, off: 150 });
/** the button's text while tags stand: one line, the biggest and the smallest it may be */
export const TEXT = Object.freeze({ big: 22, least: 15 });

const firstName = n => String(n || '').trim().split(/\s+/)[0].toLocaleUpperCase('en');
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
/** the state told as number i: who put its name where, only the wrong places → [{ key, who: [uid, …] }] in the order of `line` */
export function onStates(res, line, right, i) {
  const at = new Map(); for (const p of line) { const v = res && res[p.uid], key = v && unpackPut(v.a)[i]; if (!key || key === right) continue; if (!at.has(key)) at.set(key, []); at.get(key).push(p.uid); } return [...at].map(([key, who]) => ({ key, who }));
}
/** a group's size: four to a row */
export const groupSize = n => { const c = Math.min(TAG.row, n), r = Math.ceil(n / TAG.row); return { w: c * TAG.w + (c - 1) * TAG.gap, h: r * TAG.h + (r - 1) * TAG.gap }; };
const over = (a, b, air = 0) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0]) + air) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]) + air);
const STEPS_ = (() => { const l = []; for (let y = -96; y <= 96; y += 8) for (let x = -112; x <= 112; x += 8) l.push([x, y, Math.hypot(x, y)]); return l.sort((a, b) => a[2] - b[2]); })();
/** does the way from (x, y) to `at` go through the rectangle? */
const crosses = (x, y, at, r) => { let a = 0, b = 1; for (const [p, d, lo, hi] of [[x, at[0] - x, r[0], r[2]], [y, at[1] - y, r[1], r[3]]]) { if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) return false; continue; } const u = (lo - p) / d, v = (hi - p) / d; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); if (a >= b) return false; } return true; };
/**
 * WHERE A GROUP STANDS: on its state, or as near as it can. `at` = the state's place, `box` = the box round it, `beside` (the small Northeast): next to it rather than on it. Never on the asked state (`asked(x, y)`: is that place on it), never on a name that
 * says what is told (`names`), never on another group (`taken`), not on a state another group belongs to (`theirs(x, y)`), and the line to its state goes through none of them; in `view` = [x0, y0, x1, y1] → [x, y] (its middle); what cannot be had is had the least
 */
export function placeGroup({ at, box, w, h: high, beside = false, asked, theirs = () => false, names = [], taken = [], view }) {
  let best = null; for (const [dx, dy, d] of STEPS_) {
    if (best && d * 0.6 >= best.cost) break; const x = Math.max(view[0] + w / 2, Math.min(view[2] - w / 2, at[0] + dx)), y = Math.max(view[1] + high / 2, Math.min(view[3] - high / 2, at[1] + dy)), r = [x - w / 2, y - high / 2, x + w / 2, y + high / 2]; let cost = Math.hypot(x - at[0], y - at[1]) * 0.6;
    if (beside) cost += over(r, [box[0], box[2], box[1], box[3]]) * 0.25; for (const n of names) if (over(r, n)) cost += 300 + over(r, n); for (const n of taken) if (over(r, n, 3)) cost += 500 + over(r, n, 3); if (best && cost >= best.cost) continue; if (Math.abs(x - at[0]) > w / 2 + 2 || Math.abs(y - at[1]) > high / 2 + 2) for (const n of [...names, ...taken]) if (crosses(x, y, at, n)) cost += 80; if (best && cost >= best.cost) continue;
    let hit = 0, his = 0; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 3; j++) { const a = r[0] + w * i / 6, b = r[1] + high * j / 3; if (asked(a, b)) hit++; else if (theirs(a, b)) his++; } cost += (hit ? 260 + hit * 20 : 0) + (his ? 24 + his * 3 : 0); if (!best || cost < best.cost) best = { cost, x, y };
  }
  return [best.x, best.y, best.cost];
}

/** THE TAGS ON THE PAGE. `stage` = the match's own (stage.js), `line` = the squares' people in their order, `calm` = reduced motion */
export function createPicks(stage, line, me, calm = false) {
  const hud = stage.hud(), btns = [...hud.panel.querySelectorAll('.bl-choice')], texts = btns.map(b => b.firstChild), layers = btns.map(b => { const l = h('i.bl-picks', { 'aria-hidden': 'true' }); b.append(l); return l; }), ground = h('div.bl-stands', { 'aria-hidden': 'true' }); hud.tagsBox.after(ground);
  const tag = p => { const el = h('b.bl-pick-tag', { class: p.uid === me ? 'is-you' : null, style: { '--c': p.color || '' } }); return { ...p, el }; }, mine = new Map(line.map(p => [p.uid, tag(p)])), theirs = new Map(line.map(p => [p.uid, tag(p)]));
  const pen = document.createElement('canvas').getContext('2d'), size = new Map(); let face = '', words = null, set = '', up = 0, left = 0, state = -1, placed = '', shown = false, rested = true;
  const wide = (w, px = 13, em = 0) => { const id = `${px} ${w}`; if (!size.has(id)) { face ||= getComputedStyle(layers[0]).fontFamily; pen.font = `${px === 13 ? 800 : 700} ${px}px ${face}`; size.set(id, pen.measureText(w).width + em * px * w.length); } return size.get(id); };
  const word = () => (words ||= wordsOf(line, me, wide)), room = () => { const v = stage.view(), low = v.h <= 740; return { w: (Math.min(v.w, 560) - 32 - (low ? 8 : 9)) / 2 - 3, h: low ? 52 : 62 }; };
  function clear() { set = ''; up = 0; layers.forEach(l => { l.classList.remove('is-up'); l.replaceChildren(); }); texts.forEach(t => { t.classList.remove('is-high'); t.style.fontSize = t.style.transform = ''; }); }
  /** the reveal of a name or a capital: whose tag stands on which button (written while the answer is told, seen a moment later) */
  function write(res) {
    const on = onButtons(res, line), W = word(); let n = 0; const turn = Object.fromEntries(line.filter(p => on.some(l => l.includes(p.uid))).map(p => [p.uid, n++]));
    layers.forEach((l, i) => l.replaceChildren(...on[i].map(u => { const p = mine.get(u), w = W.of[u]; p.el.textContent = w; p.el.classList.toggle('is-small', !W.names && on[i].length > 6); p.el.style.width = `${tagWide(w, on[i].length, W.names, wide)}px`; p.el.style.setProperty('--wait', `${turn[u] * WHEN.each}ms`); return p.el; })));
  }
  /** the text of a button that carries tags moves up: in one line, over them */
  function lift(r) {
    const q = room(), W = q.w - 6; layers.forEach((l, i) => {
      if (!l.firstChild) return; const t = texts[i], say = t.textContent, w22 = wide(say, TEXT.big, 0.015), px = textSize(w22, W), was = btns[i].classList.contains('is-long') ? 22 : 25, one = wide(say, was, 0.015) <= q.w - 13, to = `translateY(${(textMiddle(q.h) - q.h / 2).toFixed(1)}px)`;
      t.classList.add('is-high'); t.style.fontSize = `${px}px`; t.style.transform = to; if (!calm && t.animate) t.animate([{ transform: `translateY(0) scale(${one ? (was / px).toFixed(3) : 1})` }, { transform: to }], { duration: WHEN.text, easing: 'ease-out' });
    });
  }
  function buttons(game, r, t) {
    const k = stepOf(r), id = `${game.matchId} ${k}`, on = r.phase === 'tell' && game.res && game.res[k];
    if (on) { left = 0; if (set !== id) { clear(); set = id; write(game.res[k]); } const d = t - r.at; if (up < 1 && d >= WHEN.up - WHEN.text) { up = 1; lift(r); } if (up < 2 && d >= WHEN.up) { up = 2; layers.forEach(l => l.classList.add('is-up')); } return; }
    if (!set) return; if (!['turn', 'spin', 'hop', 'home'].includes(r.phase)) { clear(); return; } if (!left) { left = t; layers.forEach(l => l.classList.remove('is-up')); } else if (t - left > 240 || t < left) clear();      // (the words fade first: hud.js#between)
  }
  // ---- THE FIVE STATES
  const hide = () => { if (shown) { shown = false; ground.classList.remove('is-on'); } };
  function put(game, r, i) {
    const A = stage.usa(), v = stage.view(), right = r.states[i].key, groups = onStates(game.res[FIND_AT], line, right, i), els = [], taken = [], names = Object.values(hud.tags).filter(q => q.on && q.x != null).map(q => [q.x - q.w / 2 - 2, q.y - q.hh / 2 - 1, q.x + q.w / 2 + 2, q.y + q.hh / 2 + 1]);
    // (the ones that have room where they belong stand first; the others find their place round them)
    const all = groups.map(q => ({ ...q, S: A.whereIs(q.key) })).filter(q => q.S).map(q => { const { S } = q, F = S.frame, others = groups.filter(o => o.key !== q.key).map(o => o.key); return { ...q, g: groupSize(q.who.length), want: { at: S.at, box: S.box, ...groupSize(q.who.length), beside: S.ne, asked: (a, b) => A.isOn(right, a, b), theirs: (a, b) => others.some(k => A.isOn(k, a, b)), names, view: F && A.open >= 1 ? [F.x + 3, F.y + 3, F.x + F.w - 3, F.y + F.h - 3] : [6, v.top + 14, v.w - 6, v.bottom - 6] } }; }); if (all.length > 1) all.forEach(q => { q.cost = placeGroup(q.want)[2]; }); all.sort((a, b) => a.cost - b.cost);
    for (const { who, S, g, want } of all) {
      const [x, y] = placeGroup({ ...want, taken }); taken.push([x - g.w / 2, y - g.h / 2, x + g.w / 2, y + g.h / 2]);
      const dx = S.at[0] - x, dy = S.at[1] - y, far = Math.hypot(dx, dy); if (Math.abs(dx) > g.w / 2 + 2 || Math.abs(dy) > g.h / 2 + 2) els.push(h('i.bl-stand-line', { style: { width: `${far.toFixed(1)}px`, transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${Math.atan2(dy, dx).toFixed(3)}rad)` } }));
      els.push(h('div.bl-stand', { style: { width: `${g.w}px`, transform: `translate(${(x - g.w / 2).toFixed(1)}px, ${(y - g.h / 2).toFixed(1)}px)` } }, who.map(u => { const p = theirs.get(u); p.el.textContent = u === me ? 'YOU' : p.short; return p.el; })));
    }
    ground.replaceChildren(...els.filter(e => e.matches('i')), ...els.filter(e => e.matches('div')));
  }
  // (`ripe`: the Northeast's box rests, and the names on the map stand where they stood a frame ago — a phone that comes back in the middle of it writes them only now)
  const names_ = Object.values(hud.tags); let stood = -1; const stand = () => { let n = 0; for (const q of names_) if (q.on && q.x != null) n += q.x * 1.37 + q.y * 2.11 + q.w; return n; };
  function states(game, r, t) {
    const all = r.states.length, i = r.phase === 'show' && game.res && game.res[FIND_AT] ? shownOf(r, t) - 1 : -1; if (i < 0) { if (state >= 0) { state = -1; placed = ''; hide(); } return; }
    if (i !== state) { state = i; placed = ''; hide(); } const d = t - r.at - toldAt(r, i), long = toldAt(r, i + 1) - toldAt(r, i), B = stage.box(), rests = B.on ? B.ready && B.open >= 1 : B.open === 0, now_ = stand(), still = Math.abs(now_ - stood) < 0.5, ripe = rests && rested && still; rested = rests; stood = now_; if (!still) placed = ''; if (!ripe || d < WHEN.state || d >= long - WHEN.off || t - r.at >= toldAt(r, all)) { hide(); return; }
    const v = stage.view(), id = `${game.matchId} ${i} ${v.w} ${v.h} ${B.on}`; if (placed !== id) { placed = id; put(game, r, i); } if (!shown) { shown = true; ground.classList.add('is-on'); }
  }
  return { paint(game, r, t) { buttons(game, r, t); states(game, r, t); }, wide, get words() { return word(); }, ground, layers };
}
