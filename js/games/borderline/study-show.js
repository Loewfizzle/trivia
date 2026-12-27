// BORDERLINE — STUDY, WHAT IS SEEN (docs/borderline.md "STUDY"): the map that fills in, its own ways between two countries, the names on the whole continent, the finish, three maps kept and no more. The stage (stage.js) plays the
// run as it plays any other and asks here at the few places where a study is another thing; solo.js alone hands it over — a match and the daily never load it.
import { h } from '../../ui/dom.js';
import { between, dirOf, eyeOf, spot, clamp, smooth } from './camera.js';
import { breadthOf, EDGE, NARROW } from './end-view.js';
import { tall } from './look.js';
import { restPose } from './continent.js';
import { SKIP_AFTER } from './stop.js';
import { coming, doneWith, grow, longFor, newStudy, nextKey, placeFor, sizeOf, wayOf, OUT, WAVE } from './study.js';
import { leftOut, midPose, wayTrip, donePose, footed, gridOf, nameOn, tapped, wonOf, wonBy, lettersOn, SETTLE, AWAY } from './study-map.js';
import { landOf } from './choices.js';
import { createDone } from './study-page.js';

const D2R = Math.PI / 180, ROW2 = 2048, HALF = 1;      // (HALF: the outline's width that glsl.js draws at half its strength)
/** the names of the whole continent go this long before the map moves again (ms) */
const GO = 170;
/** how far the known ones step back while a NAME is asked (`smooth` makes about 0.7 of it; a capital: 1) */
const PART = 0.63;
/** the count's pop (ms) · the line of a phone's first miss */
export const POP = 200, FIRST = 'Outlined until you know it. Tap to go on';

/** `o` = { first() → is this the phone's first miss ever (asked once a miss: true once), book (study.js#studyBook), on() → the continent studied now (its id) or null, name(id) → what it is called, r() (chance), onAgain(), onBack() }. The stage calls `attach(X)` once: X = what it lends (stage.js: "STUDY") */
export function createStudy(o) {
  const { book } = o; let X = null, spare = null, id = null, idx = null, onNow = false, go = null, told = 0, waveAt = 0, waveFrom = null, jobs = [], shownWay = '', pen = null, low = 0, tuned = '', firstAt = -1;
  const wonL = new Float32Array(256), outL = new Float32Array(256), owedL = new Float32Array(256), won = new Set(), owed = new Set(), broad = new Map(), grids = new Map(), run = () => X.run();
  /** the record on the page: one that is through stands there until its study begins anew */
  const rec = () => book.of(id), layer = h('div.bl-won', { 'aria-hidden': 'true' }), num = h('span'), count = h('b.bl-count', { role: 'status', 'aria-live': 'off' }, num, h('span')), done = createDone({ onAgain: () => { X.snd.quiet(); X.snd.play('tap'); o.onAgain(); }, onBack: () => { X.snd.play('tap'); o.onBack(); } });
  /** the continent's countries, once: name → number, middle … */
  const lands = new Map(); function land(k) { if (lands.has(k)) return lands.get(k); const by = new Map(landOf(k).all.map(s => { const c = X.world().country(s.name); return [s.key, { ...s, id: c.id, v: dirOf(c.lon * D2R, c.lat * D2R) }]; })), L = { by, ids: new Map([...by.values()].map(s => [s.id, s])), left: leftOut(k, X.world()) }; lands.set(k, L); return L; }
  const idsOf = keys => keys.map(k => idx.by.get(k).id);
  /** what the map shows from now on: as the record stands */
  function stand() { const S = rec(); won.clear(); owed.clear(); for (const i of idsOf(S.won)) won.add(i); for (const i of idsOf(Object.keys(S.owed))) { owed.add(i); jobs.push(() => { X.globe().outside([i]); breadth(i); }); } tally(); }
  const breadth = i => { if (!broad.has(i)) { const H = X.world().home(X.world().countryOf(i).name); broad.set(i, H ? breadthOf(H.points, H.at) : 1); } return broad.get(i); };
  const tally = () => { const S = rec(), n = String(S.won.length), more = !!id && tuned === id && Number(n) > Number(num.textContent); tuned = id; num.textContent = n; count.lastChild.textContent = ` of ${sizeOf(S)} known`; if (more && !X.calm && num.animate) num.animate([{ transform: 'none' }, { transform: 'scale(1.2)', offset: 0.4 }, { transform: 'none' }], { duration: POP, easing: 'ease-out' }); };      // (a country that has just been won: the number pops as it settles)
  /** THE FIRST MISS on this phone, ever: what the outline means is said once, for as long as that reveal stands */
  const words = () => { const r = run(); if (firstAt !== r.n && o.first && o.first()) firstAt = r.n; return firstAt === r.n ? FIRST : 'Tap to go on'; };
  /** something is asked, or on its way: the won ones and the owed outlines have stepped back, and stay so from place to place; they are full on the held continent and at the finish · its CAPITAL: all the way · THE OUTLINES come up at a name's miss, too: that is what the line under it tells */
  const back = r => !['open', 'home', 'end'].includes(r.phase) && !(r.phase === 'spin' && wayOf(r) !== 'near') && !(r.phase === 'look' && wayOf(r) === 'whole'), lined = r => back(r) && !(r.phase === 'tell' && !r.q && !r.ok);
  const deep = r => (r.q === 1 && ['turn', 'ask', 'q', 'held', 'tell'].includes(r.phase)) || r.phase === 'turn' || (r.phase === 'drop' && !!r.stops[r.i].only);

  // ---- THE NAMES of the whole continent: which page shows whom (the globe's own picture, read once), where each name fits. Worked out in the quiet moments, a piece a frame; the last piece waits for nobody
  const wide = (t, px) => { if (!pen) { pen = document.createElement('canvas').getContext('2d'); pen.font = `700 100px ${getComputedStyle(layer).fontFamily}`; } return pen.measureText(t).width * px / 100; };
  function gridFor(end) {
    const k = `${id} ${end ? 'done' : 'whole'}`; if (grids.has(k)) return grids.get(k); const view = end ? footed(X.view()) : X.view(), pose = end ? donePose(id, view) : restPose(id, view), L = idx, Q = { pose, grid: null, names: new Map(), mids: [], job: null };
    Q.job = (function* () {
      const who = X.world().at; who(0, 0); yield; Q.grid = yield* gridOf(pose, view, who); const e = eyeOf(pose);
      for (const s of L.by.values()) { const p = s.v[0] * e.C[0] + s.v[1] * e.C[1] + s.v[2] * e.C[2] > 1.02 ? spot(s.v, e, pose, view.w, view.h) : null, on = p && p[1] > view.top && p[1] < view.bottom ? p : null; if (on) Q.mids.push({ id: s.id, x: p[0], y: p[1] }); const n = nameOn(Q.grid, s.id, s.name, wide, on); if (n) Q.names.set(s.id, n); yield; }
    })(); grids.set(k, Q); return Q;
  }
  const work = (Q, n) => { while (n-- > 0 && Q.job) if (Q.job.next().done) Q.job = null; return Q; };
  let named = null;
  function names(end) {
    const Q = work(gridFor(end), 1e9), list = [...Q.names].filter(([i]) => won.has(i)); while (layer.children.length < list.length) layer.append(h('b')); [...layer.children].forEach((b, k) => { const n = list[k] && list[k][1]; b.textContent = n ? n.lines.join('\n') : ''; if (n) { b.style.fontSize = `${n.px}px`; b.style.transform = `translate(${n.x.toFixed(1)}px, ${n.y.toFixed(1)}px) translate(-50%, -50%)`; } });
    const L = X.look(), c = wonOf(L); layer.style.color = lettersOn(c); named = end ? 'done' : 'whole'; layer.classList.add('is-on');
  }
  const unname = () => { if (named) { named = null; layer.classList.remove('is-on'); } };

  // ---- THREE MAPS: the last one, this one, the next; every other one goes at once, its pictures too
  function keep3() {
    const r = run(), next = nextKey(rec()), keep = new Set([r.stops[r.i - 1], r.stops[r.i]].filter(Boolean).map(s => s.key)); if (next) { keep.add(next); X.fetch(next); }
    for (const [k, g] of X.GL) if (!keep.has(k) && X.globe().stop() !== g) { X.globe().free(g); for (const p of [g.id, g.wideId, g.sdf]) if (p && p.close) p.close(); X.GL.delete(k); X.maps.delete(k); }
  }

  const api = {
    attach(x) { X = x; X.hud.tagsBox.append(layer); X.hud.head.append(count); return api; },
    /** THE ROUND (solo.js hands it to the stage): the place this continent's record stands at */
    deal(k, r) { let S = book.of(k); if (doneWith(S)) S = spare = spare && spare.id === k ? spare : newStudy(k, r); return { stops: [placeFor(S, r)], states: [], free: longFor }; },
    /** a run has been dealt: is it a study? The page and the map are told → did the page change its height */
    dealt() {
      const r = run(), k = r.free ? o.on() : null, was = onNow; id = k || id; onNow = !!k; go = null; told = 0; waveAt = 0; unname(); done.shut(); if (!k) done.el.remove(); X.hud.el.classList.toggle('is-study', onNow); document.body.toggleAttribute('data-leave-free', onNow);
      if (k) { idx = land(k); r.of = o.name(k); r.calm = X.calm; stand(); } return was !== onNow;
    },
    get on() { return onNow; }, first: () => wayOf(run()) === 'first', way: () => wayOf(run()), sounds: p => !['spin', 'look', 'drop', 'home', 'end'].includes(p) || (wayOf(run()) === 'first' && p !== 'home' && p !== 'end'),
    /** who a light never lands on · the names a reveal keeps back · the ones it names first */
    skip: () => idx.left, hush: () => idsOf(coming(rec())), wonIds: () => won,
    /** the way to the next place: just far enough out, or the whole continent */
    trip(from, dest, m) { const v = X.view(), last = X.globe().stop(), a = last ? last.head : m.head; return wayTrip(from, wayOf(run()) === 'whole' ? restPose(id, v) : midPose(id, v, a, m.head, Math.max(from.dist, dest.dist) * 1.04), dest); },
    began(p) {
      const r = run(), s = r.stops[r.i];
      if (p === 'spin') { go = null; if (r.i === 0 && doneWith(rec()) && spare) { book.keep(id, spare); spare = null; } stand(); if (wayOf(r) === 'whole') { gridFor(false); shownWay = 'whole'; } else shownWay = ''; }
      else if (p === 'look' && wayOf(r) === 'whole') names(false);
      else if (p === 'drop' || p === 'ask') { unname(); r.go = false; if (p === 'ask' && r.q) own(s); }
      else if (p === 'q') { if (!r.q || s.only) keep3(); if ((r.i + 1) % 5 === 0 || !nextKey(rec())) jobs.push(() => gridFor(false)); if (rec().left.length < 2) gridFor(true); }
      else if (p === 'held') { const S = book.tell(id, r.ok); if (r.q && !doneWith(S)) { grow(r, placeFor(S, o.r(), s.key)); X.fetch(S.at.key); } }
      else if (p === 'tell' && r.q) X.hud.tag('name', null);
      else if (p === 'home') home(); else if (p === 'end') end();
    },
    /** a tap while a reveal is told: it goes on as soon as the next map is there */
    tap() { const r = run(); if (r.phase !== 'tell' || X.now() - r.at < SKIP_AFTER) return false; r.go = true; return true; },
    /** a tap on the finished map */
    point(x, y) {
      const Q = grids.get(`${id} done`); if (!Q || !Q.grid) return; const i = tapped(Q.grid, Q.mids, x, y), s = i && idx.ids.get(i), c = i && X.world().countryOf(i); told = 0; if (s) { told = i; done.tell(s.name, `Capital: ${s.capital}`); } else if (i && idx.left.has(i) && c) done.tell('', `${c.name} is not in the game`); else done.tell(null); if (s || (i && idx.left.has(i))) X.snd.play('tap');
    },
    /** the page has another size */
    fit() { grids.clear(); pen = null; const P = run().phase; if (named) names(named === 'done'); if (P === 'home' || P === 'end') return { ...work(gridFor(true), 1e9).pose }; const s = run().stops[run().i]; if (onNow && run().q && ['ask', 'q', 'held'].includes(P)) own(s); return null; },
    wear() { if (named) names(named === 'done'); },
    waits: () => { const r = run(); return r.phase === 'tell' && r.wait; }, miss: () => { const r = run(); return r.phase === 'tell' && !r.ok && !r.go ? words() : null; },
    /** how a won country is painted now (glsl.js `uWon`) */
    get won() { return wonBy(X.look(), smooth(low)); },
    /** ONE FRAME: the palette's own row (won, left out), the outlines of what is owed; the quiet work. The stage draws after it */
    frame(t, dt) {
      const r = run(), P = r.phase, L = X.palette(), G = X.globe(); if (onNow && P === 'look' && named && t - r.at > 1500 - GO) unname();
      const quiet = P === 'open' || P === 'q' || P === 'end' || (P === 'tell' && !r.ok); if (quiet) { if (jobs.length) jobs.shift()(); else { const Q = [...grids.values()].find(q => q.job); if (Q) work(Q, 1); } }
      const asked = onNow && (['drop', 'ask', 'q', 'held', 'tell', 'turn'].includes(P) || (P === 'look' && wayOf(r) === 'first')) ? (X.world().country(r.stops[r.i].name) || {}).id : 0, pose = X.pose(), f = X.view().h / 2 / Math.tan(pose.fov / 2) / pose.dist, away = onNow && !(P === 'spin' && wayOf(r) === 'first') ? AWAY : 0, k = X.calm ? 1 : 1 - Math.exp(-dt / 0.12), by = X.calm ? 1 : dt * 1000 / SETTLE, dim = onNow && lined(r), goal = !onNow || !back(r) ? 0 : deep(r) ? 1 : PART; let any = false, some = false; low = low < goal ? Math.min(goal, low + by) : Math.max(goal, low - by);
      if (idx) for (let i = 1; i < 256; i++) {
        const w = onNow && won.has(i) && i !== asked ? 1 : 0, u = onNow && idx.left.has(i) ? 1 : idx.ids.has(i) ? 0 : away, e = onNow && owed.has(i) && i !== asked ? (dim ? HALF : breadth(i) * f < NARROW ? EDGE.thin : EDGE.wide) / 5 : 0; if (!w && !u && !e && !wonL[i] && !outL[i] && !owedL[i]) continue;
        wonL[i] = w > wonL[i] ? Math.min(1, wonL[i] + by) : Math.max(w, wonL[i] - by); outL[i] += (u - outL[i]) * k; if (Math.abs(u - outL[i]) < 0.004) outL[i] = u; owedL[i] += (e - owedL[i]) * k; if (Math.abs(e - owedL[i]) < 0.004) owedL[i] = e; some = some || wonL[i] > 0 || outL[i] > 0;
        for (const [at, v] of [[ROW2 + i * 4, smooth(wonL[i])], [ROW2 + i * 4 + 1, outL[i]], [i * 4 + 3, owedL[i]]]) { const b = Math.round(v * 255); if (L[at] !== b) { L[at] = b; any = true; } }
      }
      if (onNow && (P === 'home' || P === 'end') && waveFrom) { for (const s of idx.by.values()) { const x = waveAt ? t - waveAt - s.wave * (WAVE - 480) : -1, v = Math.max(X.calm || x < 0 ? 0 : smooth(x / 130) * (1 - smooth((x - 130) / 340)), told === s.id ? 1 : 0), b = Math.round(v * 255); if (L[s.id * 4] !== b) { L[s.id * 4] = b; any = true; } } if (waveAt && t >= waveAt && go !== 'rolled') { go = 'rolled'; X.snd.play('won'); } }
      if (any) G.paint(); return onNow || some ? 1 : 0;
    },
    labels() { if (ownAt && run().q && ['ask', 'q', 'held'].includes(run().phase)) X.hud.place('name', ownAt, X.view().w); },
    peek: () => ({ id, rec: id && rec(), won: [...won], owed: [...owed], named, names: named ? [...gridFor(named === 'done').names].filter(([i]) => won.has(i)).map(([i, n]) => ({ id: i, name: X.world().countryOf(i).name, px: n.px, x: n.x, y: n.y })) : [], pose: X.pose(), told, low, look: { won: [...wonL], owed: [...owedL] } }), page: done, count, off() { document.body.removeAttribute('data-leave-free'); },
  };
  let ownAt = null;
  /** THE CAPITAL'S QUESTION: the asked country wears its own name; on its land where there is room, else under it (or over it) */
  function own(s) {
    const m = X.stop(), v = X.view(), p = X.close(m), e = eyeOf(p), up = 1 + tall(m.head.r, m.head.rings.length), [w, H] = X.hud.sizeOf('name', s.name, '', 28), pts = m.head.frame.map(q => spot(q.map(x => x * up), e, p, v.w, v.h)).filter(Boolean), xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), B = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], at = spot(m.head.label.map(x => x * up), e, p, v.w, v.h);
    X.hud.tag('name', s.name, '', '', 28); X.hud.wait('name', 0); const x = clamp((B[0] + B[2]) / 2, w / 2 + 10, v.w - w / 2 - 10);
    ownAt = at && B[2] - B[0] > w + 20 && B[3] - B[1] > H * 2 ? [clamp(at[0], w / 2 + 10, v.w - w / 2 - 10), clamp(at[1], v.top + H, v.bottom - H)] : B[3] + 12 + H < v.bottom - 6 ? [x, B[3] + 12 + H / 2] : [x, Math.max(v.top + H / 2 + 6, B[1] - 12 - H / 2)];
  }
  // ---- THE FINISH: out to the whole continent, one wave of light from the last country over all of them, then it stays, every name that fits on it
  function home() {
    const { to, hud, now } = X; hud.el.append(done.el); hud.quiet(); hud.tagsOff(); to('lift', 0, 320); for (const c of ['mood', 'half']) to(c, 0, 480); to('limeK', 0, 300); to('crest', 0, 200); to('burst', 0, 300); to('nk', 0, 800); setTimeout(() => { if (['home', 'end'].includes(run().phase)) X.gold(false); }, 260);
    stand(); const Q = work(gridFor(true), 1e9); waveFrom = X.stop().head.c; let most = 0.01; for (const s of idx.by.values()) { s.wave = between(waveFrom, s.v); most = Math.max(most, s.wave); } for (const s of idx.by.values()) s.wave /= most;
    waveAt = now() + (X.calm ? 200 : OUT); go = null; X.walk(Q.pose, OUT);
  }
  function end() { X.globe().use(null); X.walk(null); X.gold(false); X.hud.mode('done'); names(true); const S = rec(); done.fill(sizeOf(S), S.first.length, leftOut(id, X.world()).size > 0); }
  return api;
}
