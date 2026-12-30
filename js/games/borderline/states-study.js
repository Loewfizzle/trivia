// BORDERLINE — STUDY FOR THE 50 STATES, WHAT IS SEEN (docs/borderline.md "STUDY FOR THE 50"): the flat map that fills in, its own ways between two states, the names on it, the finish with the Northeast's box. The run is study.js's, as on a
// continent; study-show.js (the globe's) lends its count and its finish page, states-show.js (the round's) its camera, its box and its names. solo.js alone hands it over: a match and the daily never load it.
//   The stage asks here twice: as it asks any study (`SY()`: what is kept, what is said, what is heard) and as it asks the round of the fifty for its picture (`ZZ()`: `picture` below, in place of states-show.js's own).
import { h } from '../../ui/dom.js';
import { STATE_TIMES, landOf } from './choices.js';
import { clamp, easy, lerp, outCubic, smooth } from './camera.js';
import { askOf, LONG, SKIP_AFTER } from './stop.js';
import { CELL, sums } from './names.js';
import { heartOf, offTable, onTable, over, pick, project, unproject, within } from './table.js';
import { at, endView, frameIn, sheetOf, stateBox } from './states-view.js';
import { SETTLE, SIZES, lettersOn, nameOn, wonBy, wonOf } from './study-map.js';
import { createGround } from './pick-spot.js';
import { doneWith, grow, longFor, newStudy, nextKey, placeFor, sizeOf, wayOf, OUT as HOME, WAVE } from './study.js';
import { FIRST, POP } from './study-show.js';

export const ID = 'states', SAID = 'The 50 states';
/** THE WAYS (ms; study.js#WAY has the steps): out to the whole map and in to the next state — beside it, or with the map held in between · from one small state to the next: one move · when that one rises · how long the ring goes along · the turn: its wave [from, how long], the camera [from, how long] */
export const OUT = Object.freeze({ near: 600, whole: 700 }), INTO = Object.freeze({ first: 1000, near: 1000, whole: 1200 }), HOP = 1200, RISE = 900, RING = 400, TURN = Object.freeze({ wave: Object.freeze([100, 900]), cam: Object.freeze([100, 1000]) });
/** the names of the held map go so long before it moves · the box of the finish: how long it grows · the air over "50 of 50" (pt) · how far an outline steps back while something is asked · how far the known ones do while a NAME is asked (`smooth` makes about 0.7 of it; a capital: 1) */
export const GO = 170, GROW = 250, AIR = 16, BACK = -0.3, PART = 0.63;
/** the asked state's own name in its capital question: these sizes, whole on its own land, or none */
export const OWN = Object.freeze([28, 24, 22]);
export const HINT = 'Tap a state to see its name', HINT_BOX = 'Tap the box for the small ones';

// ---- PURE: which state every cell of the page shows, where the names stand, the open box of the finish
/** `Q` = a layout with its camera · `sheets` = the pieces that are asked · `F` = only inside this frame · `skip(key)` = not this one → the grid study-map.js#nameOn reads (`cell`: how fine, pt: that one reads 3). A generator: a state a piece */
export function* gridOf(Q, usa, lines, sheets, { F = null, skip = () => false, cell = CELL } = {}) {
  const y0 = Q.view.top, w = Math.ceil(Q.w / cell), H = Math.ceil((Q.view.bottom - y0) / cell), G = { w, h: H, y0, id: new Uint8Array(w * H) };
  for (const s of sheets) for (const o of lines[s]) {
    if (skip(o.key)) continue; const put = Q.put[s], R = o.rings.map(r => { const out = new Float64Array(r.length); for (let i = 0; i < r.length; i += 2) { const p = project(Q, onTable(put, [r[i], r[i + 1]])); out[i] = p[0]; out[i + 1] = p[1]; } return out; }); let a = 1e9, b = -1e9; for (const r of R) for (let i = 1; i < r.length; i += 2) { a = Math.min(a, r[i]); b = Math.max(b, r[i]); }
    for (let j = Math.max(0, Math.floor((a - y0) / cell)); j < Math.min(H, Math.ceil((b - y0) / cell)); j++) {
      const y = y0 + (j + 0.5) * cell, X = []; if (F && (y < F.y + 2 || y > F.y + F.h - 2)) continue; for (const r of R) for (let n = r.length, i = 0, k = n - 2; i < n; k = i, i += 2) if ((r[i + 1] > y) !== (r[k + 1] > y)) X.push(r[i] + (r[k] - r[i]) * (y - r[i + 1]) / (r[k + 1] - r[i + 1]));
      X.sort((p, q) => p - q); for (let k = 0; k + 1 < X.length; k += 2) for (let i = Math.max(0, Math.ceil(X[k] / cell - 0.5)); (i + 0.5) * cell <= X[k + 1] && i < w; i++) { const x = (i + 0.5) * cell; if (!F || (x > F.x + 2 && x < F.x + F.w - 2)) G.id[j * w + i] = usa.states[o.key].id; }
    } yield null;
  } return G;
}
/** one state's name on its own land: whole, 12 pt or more; else its two letters; else none (`null`) */
export const nameFor = (G, s, wide, want) => nameOn(G, s.id, s.name, wide, want) || nameOn(G, s.id, s.key, wide, want);
/** … where not even the letters find a place in cells of 3 pt (FLORIDA, TENNESSEE): once more in steps of 1 pt. `G` = a grid of 1 pt with that state alone → { lines, px, x, y } or null */
export function tightOn(G, s, wide, want) {
  const A = sums(G, s.id); for (const px of SIZES) {
    const w = Math.ceil(wide(s.key, px)) + 2, h = Math.ceil(px * 0.72) + 2, all = w * h; if (all > A.n) continue; let best = null; for (let j = 0; j + h <= G.h; j++) for (let i = 1; i + w < G.w; i++) { const x = i + w / 2, y = G.y0 + j + h / 2, far = (x - want[0]) ** 2 + (y - want[1]) ** 2; if (G.id[(j + (h >> 1)) * G.w + i + (w >> 1)] !== s.id || (best && far >= best.far) || A.in(i, j, i + w, j + h) !== all) continue; best = { lines: [s.key], px, x, y, far }; } if (best) return best;
  } return null;
}
/** the biggest of `sizes` (each () → [px, w, h]) that stands whole on a state's own land (`mine` = its cells: pick-spot.js#createGround), as near as it can to `want`, inside `bounds`; `UP` pt more under it: the hollow state floats → { px, x, y } or null */
export const UP = 4;
export function landSpot(g, mine, sizes, want, bounds) {
  for (const size of sizes) {
    const [px, w] = size(), W = w + 4, H = px * 0.72 + 6;      // (capitals: 0.72 of their size, their edge round them)
    if (mine.all < W * H / 4) continue; let best = null;
    for (let y = bounds[1] + H / 2; y <= bounds[3] - H / 2; y += 2) for (let x = bounds[0] + W / 2; x <= bounds[2] - W / 2; x += 2) { const far = (x - want[0]) ** 2 + (y - want[1]) ** 2; if (best && far >= best.far) continue; const a = x - W / 2, b = y - H / 2, c = x + W / 2, d = y + H / 2 + UP, cells = (Math.ceil(c / 2) - Math.floor(a / 2)) * (Math.ceil((d - g.y0) / 2) - Math.floor((b - g.y0) / 2)); if (g.count(mine, a, b, c, d) >= cells) best = { px, x, y, far }; }
    if (best) return best;
  } return null;
}
/** WHO WEARS A NAME on that map: the eight small ones only in the box (`F`), all the others only on the big map; the box `open`: everybody on its sheet, the big ones round the eight too. A generator → key → { lines, px, x, y } */
export function* namesOn(Q, usa, lines, wide, F, open = false) {
  const out = new Map(), small = k => !!usa.states[k].ne, all = landOf(ID).all; for (const box of open ? [true] : [false, true]) {
    const G = yield* gridOf(Q, usa, lines, box ? ['ne'] : ['main', 'ak', 'hi'], { F: box ? F : null }); for (const s of all) { if (open ? !lines.ne.some(o => o.key === s.key) : small(s.key) !== box) continue; const S = usa.states[s.key], sheet = open ? 'ne' : sheetOf(usa, s.key), one = { id: S.id, name: s.name, key: s.key }, want = project(Q, onTable(Q.put[sheet], S.label)); let n = nameFor(G, one, wide, want); if (!n) { yield null; n = tightOn(yield* gridOf(Q, usa, lines, [sheet], { F: box ? F : null, cell: 1, skip: k => k !== s.key }), one, wide, want); } if (n) out.set(s.key, n); yield null; }
  } return out;
}
/** THE BOX OPEN at the finish: as table.js opens it, but it ends at `bottom` → a layout with that camera, `frame` */
export function openTo(L, usa, bottom) {
  bottom = Math.max(bottom, L.view.top + 150);      // (table.js#ROOM, as a number: this file may run beside an older table.js)
  const { w, top } = L.view, H = bottom - top - 4, W = Math.min(w - 16, H * 1.05), frame = { x: (w - W) / 2, y: top + 4, w: W, h: H }, q = heartOf(L, usa), mid = [w / 2, frame.y + H / 2], s = { pt: L.pt * 2, tilt: L.open.stand.tilt, at: [...mid] }; let o = over(L, q, s);
  for (let i = 0; i < 8; i++) { const P = usa.sheets.ne.frame.map(p => project(o, onTable(L.put.ne, p))), x = P.map(p => p[0]), y = P.map(p => p[1]), a = Math.min(...x), b = Math.max(...x), c = Math.min(...y), d = Math.max(...y); s.pt *= Math.min((W - 12) / (b - a), (H - 12) / (d - c)); s.at[0] += mid[0] - (a + b) / 2; s.at[1] += mid[1] - (c + d) / 2; o = over(L, q, s); }
  return Object.assign(o, { frame });
}

/** `o` = { book, r() (chance), first() (is this the phone's first miss ever), study (study-show.js: its count, its page), fifty (states-show.js) } */
export function createStatesStudy(o) {
  const { book, study, fifty } = o, B = fifty.lend; let onNow = false, spare = null, tuned = false, firstAt = -1, low = 0, named = null, nameSet = null, due = [], pen = null, fin = null, wave = null, told = null, box = null, ringing = 0, some = false;
  const layer = h('div.bl-won', { 'aria-hidden': 'true' }), won = new Set(), owed = new Set(), look = new Map(landOf(ID).all.map(s => [s.key, 0])), by = new Map(landOf(ID).all.map(s => [s.key, s])), grids = new Map(), X = () => B.X, run = () => X().run(), rec = () => book.of(ID), S = () => run().stops[run().i], small = k => !!B.usa.states[k].ne, num = () => study.count.firstChild;
  /** what the map shows from now on: as the record stands */
  function stand() {
    const R = rec(), n = String(R.won.length); won.clear(); owed.clear(); for (const k of R.won) won.add(k); for (const k of Object.keys(R.owed)) owed.add(k); const more = tuned && Number(n) > Number(num().textContent); tuned = true; num().textContent = n; study.count.lastChild.textContent = ` of ${sizeOf(R)} known`;
    if (more && !X().calm && num().animate) num().animate([{ transform: 'none' }, { transform: 'scale(1.2)', offset: 0.4 }, { transform: 'none' }], { duration: POP, easing: 'ease-out' });
  }
  const words = () => { const r = run(); if (firstAt !== r.n && o.first && o.first()) firstAt = r.n; return firstAt === r.n ? FIRST : 'Tap to go on'; };
  /** something is asked, or on its way: the won ones and the outlines have stepped back, and stay so from place to place; they are full on the held map and at the finish · its CAPITAL: all the way · THE OUTLINES come up at a name's miss, too: that is what the line under it tells */
  const back = r => !['open', 'home', 'end'].includes(r.phase) && !(r.phase === 'spin' && wayOf(r) !== 'near') && !(r.phase === 'look' && wayOf(r) === 'whole'), lined = r => back(r) && !(r.phase === 'tell' && !r.q && !r.ok);
  const deep = r => (r.q === 1 && ['ask', 'q', 'held', 'tell'].includes(r.phase)) || r.phase === 'turn' || (r.phase === 'drop' && !!S().only);
  /** from one small state to the next the box stays: one move, never by way of the whole map — unless that is due, or only a capital is asked */
  const hops = r => { const a = r.i && r.stops[r.i - 1], b = r.stops[r.i]; return !!a && wayOf(r) === 'near' && !b.only && small(a.key) && small(b.key); };

  // ---- THE NAMES on the whole map, held or finished: worked out in the quiet moments, a state a frame; the last piece waits for nobody
  const wide = (t, px) => { if (!pen) { pen = document.createElement('canvas').getContext('2d'); pen.font = `700 100px ${getComputedStyle(layer).fontFamily}`; } return pen.measureText(t).width * px / 100; };
  function gridFor(kind) {
    const L = B.A.L, Q = kind === 'whole' ? L : kind === 'done' ? fin.Q : fin.O, was = grids.get(kind); if (was && was.Q === Q) return was; const F = kind === 'whole' ? L.frame : kind === 'done' ? fin.F : fin.O.frame, g = { Q, names: null, job: namesOn(Q, B.usa, B.A.lines, wide, F, kind === 'open') }; grids.set(kind, g); return g;
  }
  const work = (g, n) => { while (n-- > 0 && g.job) { const v = g.job.next(); if (v.done) { g.names = v.value; g.job = null; } } return g; };
  function names(kind) {
    const list = [...work(gridFor(kind), 1e9).names].filter(([k]) => won.has(k)); while (layer.children.length < list.length) layer.append(h('b')); [...layer.children].forEach((b, i) => { const n = list[i] && list[i][1]; b.textContent = n ? n.lines.join('\n') : ''; if (n) { b.style.fontSize = `${n.px}px`; b.style.transform = `translate(${n.x.toFixed(1)}px, ${n.y.toFixed(1)}px) translate(-50%, -50%)`; } });
    layer.style.color = lettersOn(wonOf(X().look())); named = kind; nameSet = list; layer.classList.add('is-on');
  }
  const unname = () => { if (named) { named = null; layer.classList.remove('is-on'); } };

  // ---- THE FINISH: the whole map over "50 of 50", the wave, the box that opens
  const fill = () => { const R = rec(); study.page.fill(sizeOf(R), R.first.length, false, `${HINT}\n${HINT_BOX}`); };
  /** where everything stands at the finish, from the page itself: read once (and at a new size), never in a frame */
  function layFinish() {
    const { A, usa } = B, L = A.L, V = X().view(), n = study.page.el.querySelector('.bl-done-n'), top = study.page.el.offsetTop + n.offsetTop, bottom = Math.max(V.top + 150, Math.round(top - AIR)), Q = endView({ ...L, view: { ...L.view, bottom } }, usa, V.top - 2, bottom), O = openTo({ ...L, view: { ...L.view, bottom } }, usa, bottom), p = (x, y) => project(Q, unproject(L, x, y)), a = p(L.spot.x, L.spot.y), b = p(L.spot.x + L.spot.w, L.spot.y + L.spot.h);
    fin = { Q, F: Q.F, O, spot: { x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1] } }; box = null; B.use({ ...KIND, wide: O.frame, end: finish }); X().hud.lay({ spot: fin.spot, frame: fin.F, open: { frame: O.frame } });
  }
  const shut = () => ({ pose: { ...fin.Q.pose }, box: 0, only: null }), openView = () => ({ pose: { ...fin.O.pose }, box: 1, only: null });
  /** once a frame at the finish: the box as it stands, the wave */
  function finish(t) {
    const { A } = B, r = run(), hud = X().hud, o_ = fifty.open, still = !B.trip, F = B.frameOf(); B.soften(t); A.open = o_; A.close = 0; A.eight = 0; A.live = A.L; A.pane = F; hud.over(true); hud.overBy(1); hud.opens(r.phase === 'end'); hud.box(F, r.phase === 'end' ? o_ : 1, r.phase === 'end' && !!box && still && o_ === 1);
    if (r.phase === 'home' && fin) work(gridFor('done'), 1); if (r.phase === 'end' && still && !named && t >= (box ? box.at : 0)) { const kind = box && box.on ? 'open' : 'done'; if (!work(gridFor(kind), 3).job) names(kind); }      // (all at once would hold the page for a quarter of a second)
    if (wave) { if (!wave.heard && t >= wave.at) { wave.heard = true; X().snd.play('won'); } for (const [k, d] of wave.far) { const x = t - wave.at - d * (WAVE - 480); A.to(k, 'lit', x < 0 ? 0 : smooth(x / 130) * (1 - smooth((x - 130) / 340))); } if (t > wave.at + WAVE) { wave = null; for (const k of by.keys()) A.to(k, 'lit', 0); } }
  }
  function tellState(key) { const was = told; told = key; if (was && was !== key) B.set(was, 'lit', 0, 200); if (key) { B.set(key, 'lit', 0.85, 90); const s = by.get(key); study.page.tell(s.name, `Capital: ${s.capital}`); } else study.page.tell(null); }
  function openBox(on) { if (!fin || B.trip || (box && box.on) === on) return; X().snd.play('tap'); tellState(null); study.page.hint(on ? HINT : `${HINT}\n${HINT_BOX}`); unname(); box = { on, at: X().now() + 40 }; B.go(on ? openView() : shut(), X().now(), GROW, smooth); }

  /** what a study of the fifty does otherwise than their round (states-show.js#use) */
  const KIND = { wave: TURN.wave, next: () => nextKey(rec()), frame: t => (run().phase === 'drop' && S().only ? 1 - smooth((t - run().at) / 250) : 1) };
  /** THE CAPITAL'S QUESTION: the asked state wears its own name where it stands whole on its own land, else none (the question says it): never on a neighbour. The land counts as it lies and as the hollow one floats over it */
  function own() {
    const { key, name } = S(), { hud } = X(), v = X().view(), Q = at(B.A.L, B.lean(key)), g = createGround({ Q, sheets: [sheetOf(B.usa, key)], lines: B.A.lines, put: B.A.L.put }), mine = g.sums([g.cells(key, false)]), n = landSpot(g, mine, OWN.map(px => () => [px, ...hud.sizeOf('name', name, '', px)]), project(Q, B.spot(key)), [8, v.top + 4, v.w - 8, v.bottom - 6]);
    if (!n) { hud.tag('name', null); return; } hud.tag('name', name, '', '', n.px); hud.wait('name', 0); hud.place('name', [n.x, n.y], v.w);
  }
  /** a state stands up, after `wait` ms · a hollow one, for its capital alone */
  function rise(key, wait = 0) { B.set(key, 'pale', 0); if (!wait) { B.land(key); return; } due.push([X().now() + wait, () => B.land(key)]); }
  const gone = () => { due = []; ringing = 0; B.ringOff(); };

  const picture = {
    get hand() { return fifty.hand; }, get sees() { return fifty.sees; }, get soft() { return fifty.soft; }, get open() { return fifty.open; }, box: () => fifty.box(), pane: () => fifty.pane(), labels: () => fifty.labels(),
    began(p) {
      const r = run(), { hud, snd, calm, now, to, gold } = X(), s = p === 'home' || p === 'end' ? null : S(), way = s && wayOf(r); B.take(r); if (p !== 'ask') hud.sayUp(!!s && !r.q && ['q', 'held', 'tell'].includes(p) && B.askAt(s.key).box);
      if (p === 'spin') {
        const first = way === 'first', was = r.i ? r.stops[r.i - 1].key : null; gone(); fin = wave = told = box = null; B.use(KIND); hud.mode('run'); hud.quiet(); hud.coming(first ? r : null, r.of); hud.tagsOff(); B.start(); for (const k of by.keys()) B.sink(k, calm ? 0 : SETTLE); if (was && won.has(was)) { B.set(was, 'pale', 0); B.set(was, 'fill', 1); } B.clean(); setTimeout(() => { if (run() === r && ['spin', 'look'].includes(r.phase)) gold(false); }, calm ? 0 : 240);
        B.keep([was, s.key, nextKey(rec())].filter(Boolean)); if (first) B.flash(r, true); if (first && X().ch.flat.v < 0.5) B.fly(); else if (hops(r)) { B.go({ ...B.ask(s.key), only: 'ne' }, r.at, HOP); rise(s.key, RISE); } else B.go(B.whole(), r.at, first ? 1100 : OUT[way], easy, was && B.spot(was));
      } else if (p === 'look') {
        if (way === 'first') { X().flat(); gold(false); B.landed(); B.dark(); if (!calm && !B.trip) B.here(B.whole()); rise(s.key); if (small(s.key) && !s.only) B.ringAt(s.key); } else if (way === 'whole') names('whole');
      } else if (p === 'drop') {
        unname(); hud.coming(null); B.ringOff(); const ms = INTO[way]; r.go = false;
        if (s.only) { B.hollow(way === 'first' ? 600 : 0); to('half', 0); X().goldWave(0, ms - 60); B.A.look.from = B.spot(s.key); B.go(B.close(s.key), r.at, ms, easy, B.spot(s.key)); }
        else if (!hops(r)) { if (way !== 'first') { rise(s.key); if (small(s.key)) { ringing = r.at + RING; B.ringAt(s.key); } } B.go(B.ask(s.key), r.at, ms, easy, B.spot(s.key)); }
      } else if (p === 'ask') {
        unname(); r.go = false; hud.ask(r); hud.coming(null); if (!hops(r) || r.q) gone();
        if (!r.q) { B.set(s.key, 'fill', 1); B.begin(); } else { B.unname(); B.hollow(); X().goldDone(); B.gold(true); own(); const m = B.trip; if (m && m.at + m.ms > r.at + LONG.ask) B.go(B.close(s.key), now(), 320, outCubic, B.spot(s.key)); }
      } else if (p === 'q') { if (r.q) B.later(); } else if (p === 'held') hud.locked(r, false);
      else if (p === 'tell') {
        hud.told(r); if (!r.q) { B.tellName(); return; } hud.tag('name', null); B.A.look.from = B.spotOf(s.key, B.A.look.cap);
        if (!r.ok) { B.set(s.key, 'pale', 1, 260); B.set(s.key, 'lift', 0.14, 520, 120); X().toldCity(s.capital); } else { hud.tag('city', s.capital, 'capital', ''); hud.wait('city', calm ? 0 : 260); to('race', 1, 380, { from: 0, ease: u => clamp(u) }); to('burst', 1, 400, { wait: 280, from: 0 }); to('kick', 0, 560, { wait: 600, from: 0 }); }      // (it has 1200 ms, and what fills the map is the won colour: no flood)
      } else if (p === 'turn') { B.unname(); hud.between(); B.hollow(500); B.gold(false); B.A.look.from = B.spot(s.key); if (calm) X().goldDone(); else X().goldWave(...TURN.wave); B.go(B.close(s.key), r.at + TURN.cam[0], TURN.cam[1], easy, B.spot(s.key)); }
      else if (p === 'home') home(r); else if (p === 'end') { gold(false); if (!calm) B.here(shut()); hud.mode('done'); fill(); }
    },
    /** a tap on the way: straight to the question; the map comes the rest of the way while the choices rise */
    rush() {
      const r = run(), s = S(), { to, now, ch, fade, flat, gold } = X(); B.take(r); gone(); unname(); B.dark(); const goal = () => (s.only ? B.close(s.key) : B.ask(s.key)); if (!s.only) { B.set(s.key, 'pale', 0); B.set(s.key, 'fill', 1); gold(false); to('mood', 0); to('half', 0, 200); to('crest', 0, 100); } B.set(s.key, 'lift', 1, 200);
      if (B.flying || ch.flat.v < 1) { B.landed(); fade(() => { flat(); B.here(goal()); }); } else B.go(goal(), now(), LONG.ask, outCubic, B.spot(s.key));
    },
    /** the page is left for the globe */
    leave() { gone(); unname(); fin = wave = told = box = null; B.take(run()); fifty.leave(); X().hud.lay(B.A.L); },
    /** another size of page */
    fit() {
      const r = run(), P = r.phase, s = P === 'home' || P === 'end' ? null : S(); B.take(r, true); grids.clear(); pen = null; const was = named; unname();
      if (!s) { layFinish(); if (P === 'end') { B.here(shut()); names('done'); } else B.go(shut(), X().now(), 200); return; } B.use(KIND); if (B.flying) { fifty.fit(); return; }
      if (P === 'spin' || (P === 'look')) { B.here(B.whole()); if (was) names('whole'); } else if (P === 'turn' || r.q || s.only) { B.here(B.close(s.key)); if (r.q && ['ask', 'q', 'held'].includes(P)) own(); } else { B.here(B.ask(s.key)); if (P !== 'drop') B.begin(); if (P === 'tell') B.tellName(true); }
    },
    frame(t) {
      while (due.length && t >= due[0][0]) due.shift()[1](); if (ringing) { if (t < ringing) { if (S().key) B.ringAt(S().key); } else { ringing = 0; B.ringOff(); } }
      fifty.frame(t);
    },
  };
  function home(r) {
    const { hud, calm, now, to, gold } = X(); gone(); hud.el.append(study.page.el); hud.quiet(); hud.tagsOff(); hud.coming(null); B.start(); const last = r.stops[r.stops.length - 1].key; for (const k of by.keys()) B.sink(k, calm ? 0 : SETTLE); B.set(last, 'pale', 0); B.set(last, 'fill', 1); B.clean(); to('mood', 0, 480); to('half', 0, 480); setTimeout(() => { if (run() === r) gold(false); }, 260);
    fill(); layFinish(); B.go(shut(), r.at, HOME, easy, B.spot(last)); if (calm) { wave = { at: r.at + 200, far: [], heard: false }; return; } const p = k => project(fin.Q, B.spot(k)), a = p(last); let most = 1; const far = [...by.keys()].map(k => { const q = p(k), d = Math.hypot(q[0] - a[0], q[1] - a[1]); most = Math.max(most, d); return [k, d]; }); wave = { at: r.at + HOME, far: far.map(([k, d]) => [k, d / most]), heard: false };
  }

  const api = {
    picture, get on() { return onNow; },
    /** THE ROUND (solo.js hands it to the stage): the place the record stands at. Its table of times says that it is one of the fifty's (states-show.js#isFifty), `free` that it is a study */
    deal(r) { let R = rec(); if (doneWith(R)) R = spare = spare || newStudy(ID, r); return { stops: [placeFor(R, r)], states: [], free: longFor, times: STATE_TIMES }; },
    /** a run has been dealt: is it a study of the fifty? (study-show.js has just said whether it is one of a continent) → did the page change its height */
    dealt() {
      const r = run(), was = onNow; if (!layer.isConnected) X().hud.tagsBox.append(layer); onNow = !!r.free && r.times === STATE_TIMES; due = []; wave = told = box = null; unname(); if (fin) { fin = null; X().hud.lay(B.A.L); } if (onNow) { X().hud.el.classList.add('is-study'); document.body.toggleAttribute('data-leave-free', true); r.of = SAID; r.calm = X().calm; tuned = false; stand(); } else if (was) B.use(); return was !== onNow;
    },
    first: () => wayOf(run()) === 'first', way: () => wayOf(run()), sounds: p => !['spin', 'look', 'drop', 'home', 'end'].includes(p) || (wayOf(run()) === 'first' && p !== 'home' && p !== 'end'), skip: () => null, hush: () => [], wonIds: () => won, waits: () => false,
    /** what is kept (the picture: `picture.began`, right after it) */
    began(p) {
      const r = run(); if (p === 'spin') { if (r.i === 0 && doneWith(rec()) && spare) { book.keep(ID, spare); spare = null; } stand(); } else if (p === 'home') stand();
      else if (p === 'held') { const key = S().key, R = book.tell(ID, r.ok); if (r.q && !doneWith(R)) grow(r, placeFor(R, o.r(), key)); }
    },
    miss: () => { const r = run(); return r.phase === 'tell' && !r.ok && !r.go ? words() : null; },
    /** a tap while a reveal is told: it goes on at once (every state is here already) */
    tap() { const r = run(); if (r.phase !== 'tell' || X().now() - r.at < SKIP_AFTER) return false; r.go = true; return true; },
    /** a tap on the finished map: a state says its name and its capital; the box opens, and shuts again on the open sea */
    point(x, y) {
      if (!fin || B.trip || run().phase !== 'end') return; const { A, usa } = B; if (box && box.on) { const k = within(fin.O.frame, x, y) ? pick(fin.O, usa, A.lines, x, y, 'ne') : null; if (k) { X().snd.play('tap'); tellState(k); } else if (within(fin.O.frame, x, y)) openBox(false); return; }
      if (within(fin.F, x, y, 4)) { openBox(true); return; } const k = y < fin.O.frame.y + fin.O.frame.h + 6 ? pick(fin.Q, usa, A.lines, x, y) : null; if (k && small(k)) openBox(true); else { if (k) X().snd.play('tap'); tellState(k); }
    },
    shut() { openBox(false); },
    /** the opener's globe has another size (the map's own: `picture.fit`) */
    fit: () => null, labels() {},
    wear() { if (named) names(named); },
    /** how a won state is painted now (glsl.js `uWon`) */
    get won() { return wonBy(X().look(), smooth(low)); },
    /** ONE FRAME: the look of every state that lies: won (above 0), missed (below), neither. The quiet work */
    frame(t, dt) {
      if (!B.A || (!onNow && !some)) return; const r = run(), P = r.phase, { calm, ch } = X(), step = calm ? 1 : dt * 1000 / SETTLE, unseen = P === 'open' && ch.flat.v < 0.01, dim = onNow && lined(r), goal = !onNow || !back(r) ? 0 : deep(r) ? 1 : PART; low = low < goal ? Math.min(goal, low + step) : Math.max(goal, low - step);
      if (onNow && P === 'look' && named && t - r.at > 1500 - GO) unname(); if (onNow && (P === 'q' || P === 'end' || (P === 'tell' && !r.ok)) && !B.trip) { const g = P === 'end' ? fin && gridFor(box && box.on ? 'done' : 'open') : gridFor('whole'); if (g && g.job) work(g, 1); }
      const asked = onNow && (['drop', 'ask', 'q', 'held', 'tell', 'turn'].includes(P) || (P === 'look' && wayOf(r) === 'first')) ? S().key : null, { picked } = B; some = false;
      for (const [k, v] of look) { const b = !onNow || k === asked || k === picked ? 0 : won.has(k) ? 1 : owed.has(k) ? (dim ? BACK : -1) : 0, n = v === b ? v : unseen ? b : v < b ? Math.min(b, v + step) : Math.max(b, v - step); if (n) some = true; if (n !== v) look.set(k, n); B.A.paint(k, n > 0 ? smooth(n) : n); }
    },
    /** the checks' */
    peek: () => ({ id: ID, rec: rec(), won: [...won], owed: [...owed], named, names: named ? nameSet.map(([k, n]) => ({ key: k, text: n.lines.join(' '), px: n.px, x: n.x, y: n.y })) : [], told, box: !!(box && box.on), fin, kept: B.kept, look: Object.fromEntries(look), low }),
  };
  return api;
}
