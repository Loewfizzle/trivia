// BORDERLINE — THE 50 STATES, WHAT IS SEEN (docs/borderline.md "THE 50 STATES"): a state lights up on the flat map, the map moves in, you name it, then its capital. The stage (stage.js) plays the run as it plays any other — the run's steps are a country's (0 to 9) — and asks here
// for the picture: this file owns the camera, which pieces of the map are there, the Northeast's box, the light, the state's name. solo.js and match/screen.js hand it over; THE DAILY NEVER LOADS IT. (STUDY of all fifty: states-study.js, solo's alone; it borrows the camera, the box and the names from here: `lend`.) The map itself, its numbers and its layout are the full game's (america.js, flat.js, table.js).
import { STATE_TIMES } from './choices.js';
import { over, project, unproject, placeOf, onTable, leanPose } from './table.js';
import { clamp, lerp, smooth, easy, outCubic } from './camera.js';
import { askOf, LONG } from './stop.js';
import { STATES } from './states.js';
import { askView, at, endView, frameIn, jumps, limits, nameSpot, stateBox } from './states-view.js';
import { createGround, placePick } from './pick-spot.js';
import { createFlatHand } from './states-hand.js';
import { endOfRun, nameBeside, asStates } from './end-view.js';

const SHEETS = ['main', 'ak', 'hi', 'ne'], ALL = Object.freeze({ main: 1, ak: 1, hi: 1, ne: 1 }), spring = u => { u = clamp(u); return 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; }, { max, min } = Math;
/** THE LIGHT (ms from the step's beginning): the first state's comes after the flight, the others' after the way out · how long it jumps · THE WAY OUT to the whole map · THE WAY IN · THE TURN: the wave, the camera */
export const LIGHT = Object.freeze({ first: 2800, then: 300, ms: 900 }), FLIGHT = 2500, OUT = 600, INTO = 1000, TURN = Object.freeze({ wave: [150, 1200], cam: [100, 1200] }), HERE = 400;

/** is this run one of the fifty states'? (its own table of times says so) */
export const isFifty = r => !!r && r.times === STATE_TIMES;

export function createFifty() {
  let X = null, A = null, usa = null, run = null, trip = null, spinTo = null, open = 0, sees = { ...ALL }, soft = 0, lights = null, lit = -1, names = null, picked = null, E = null, told = null, ringing = null, goldAt = false, slack = 0;
  /** what a study does otherwise (states-study.js; the round's own are these): the turn's wave (ms) · who comes next (its views are worked out ahead) · which piece of the map loses its frame already on the way in (0 … 1: how much of it is still there) · the end's own page (it draws the box itself) · the box's open frame */
  const ROUND = { wave: TURN.wave, next: () => { const n = run.stops[run.i + 1]; return n && n.key; }, frame: () => 1, end: null, wide: null }; let K = ROUND;
  const views = new Map(), lims = new Map(), grounds = new Map(), S = () => run.stops[run.i], L = () => A.L, once = (m, k, f) => { let v = m.get(k); if (!v) m.set(k, v = f()); return v; };
  const askAt = key => once(views, key, () => askView(L(), usa, A.lines, key)), limOf = key => once(lims, key, () => Object.assign(limits(L(), usa, A.lines, askAt(key)), { table: L() })), keyOf = name => (STATES.find(s => s.name === name) || {}).key, lean = key => leanPose(L(), usa, key);
  const set = (key, k, b, ms, wait, e) => A.to(key, k, b, ms, wait, e);

  // ---- THE CAMERA: one move at a time, from where it stands to a pose; a state goes straight over the page while the map comes nearer by ratio. `only` = the one piece of the map that stays (null: all of them), `box` = how far the Northeast's box is open there
  const all = only => (only ? { main: 0, ak: 0, hi: 0, ne: 0, [only]: 1 } : ALL);
  function here(goal) { trip = null; X.pose({ ...goal.pose }); open = goal.box; sees = { ...all(goal.only) }; }
  function go(goal, from, ms, ease = easy, q = null) {
    if (X.calm) { trip = null; X.fade(() => here(goal)); return; } const p = X.pose(), a = at(L(), p), b = at(L(), goal.pose); q ||= [goal.pose.px, goal.pose.py];
    trip = { goal, at: from, ms, ease, q, a: { pt: a.pt, tilt: p.tilt, sy: p.sy, at: project(a, q) }, b: { pt: b.pt, tilt: goal.pose.tilt, sy: goal.pose.sy, at: project(b, q) }, open, sees: { ...sees } };
  }
  function moved(t) {
    const m = trip, u = clamp((t - m.at) / m.ms); if (t < m.at) return; if (u >= 1) { here(m.goal); return; } const e = m.ease(u), { a, b } = m, T = { ...L(), pose: { ...L().pose, sy: lerp(a.sy, b.sy, e) } };
    X.pose(over(T, m.q, { pt: a.pt * (b.pt / a.pt) ** e, tilt: lerp(a.tilt, b.tilt, e), at: [lerp(a.at[0], b.at[0], e), lerp(a.at[1], b.at[1], e)] }).pose); open = lerp(m.open, m.goal.box, e); const to = all(m.goal.only); for (const k of SHEETS) sees[k] = lerp(m.sees[k], to[k], to[k] ? smooth(e / 0.5) : smooth(e / 0.75));
  }
  const whole = () => ({ pose: { ...L().pose }, box: 0, only: null }), ask = key => { const v = askAt(key); return { pose: v.Q.pose, box: v.box ? 1 : 0, only: v.box ? null : v.sheet }; }, close = key => ({ pose: lean(key), box: 0, only: placeOf(L(), usa, key).sheet }), spot = key => placeOf(L(), usa, key).at;
  /** THE BOX's FRAME on the page: the small one wherever the camera has it, growing to the open one */
  function frameOf() { const F = frameIn(at(L(), X.pose())), O = K.wide || L().open.frame; return { x: lerp(F.x, O.x, open), y: lerp(F.y, O.y, open), w: lerp(F.w, O.w, open), h: lerp(F.h, O.h, open) }; }

  // ---- THE LIGHT: it jumps over any of the fifty, slows down, and lands. Nothing of the round is told by it: only one in five hundred of its places is the round's
  function jumping(t) {
    if (!lights) return; const u = t - lights.at; let i = -1; while (i + 1 < lights.path.length && u >= lights.path[i + 1].at) i++; if (u >= LIGHT.ms) i = lights.path.length; if (i === lit || i < 0) return;
    if (lit >= 0 && lit < lights.path.length) off(lights.path[lit].key); lit = i; if (i >= lights.path.length) { lights = null; return; } const { key } = lights.path[i]; set(key, 'pale', 0); set(key, 'fill', 1); set(key, 'lit', 1); set(key, 'lift', 0.55, 90); X.snd.play('light', i, 99);
  }
  const flash = (r, first) => { lights = X.calm ? null : { at: r.at + (first ? LIGHT.first : LIGHT.then), path: jumps(usa, S().key, r.stops.map(q => q.key).join(''), LIGHT.ms) }; lit = -1; }, dark = () => { if (lights && lit >= 0 && lit < lights.path.length) off(lights.path[lit].key); lights = null; };
  /** from the globe to the flat map */
  const fly = () => { sees = { ...ALL }; open = 0; if (X.calm) X.fade(() => { X.flat(); here(whole()); }); else { spinTo = X.flight(L().pose); X.to('flat', 1, 1500, { wait: 900, from: 0, ease: u => clamp(u) }); X.to('ne', 1, 560, { wait: 1850, from: 0 }); } };
  const off = key => { set(key, 'lit', 0, 110); set(key, 'lift', 0, 100); };
  const land = (key, ms = 320) => { set(key, 'pale', 0); set(key, 'fill', 1); set(key, 'lit', 1); set(key, 'lit', 0, ms * 1.6); set(key, 'lift', 1, ms, 0, spring); };
  const sink = (key, ms = 420) => { for (const k of ['lift', 'lit', 'pick', 'flash']) set(key, k, 0, ms); };
  /** the ring round one of the eight small ones: where it stands on the whole map */
  const ringAt = key => { const B = stateBox(at(L(), X.pose()), usa, A.lines, key, 0); X.hud.ring([(B[0] + B[1]) / 2, (B[2] + B[3]) / 2]); ringing = key; }, ringOff = () => { if (ringing) { ringing = null; X.hud.ring(null); } };

  // ---- THE NAMES of a reveal, worked out while the question is on, a piece a frame: the state's own, and the one of each wrong pick that is on the page (pick-spot.js)
  function begin() {
    const s = S(), v = askAt(s.key), F = v.box ? L().open.frame : null; X.hud.sayUp(v.box); const V = X.view(), bounds = F ? [F.x + 5, F.y + 5, F.x + F.w - 5, F.y + F.h - 5] : [8, V.top + 6, V.w - 8, V.bottom - 6], shut = X.keep();
    names = { key: s.key, own: null, picks: new Map(), job: (function* () {
      const g = once(grounds, s.key, () => createGround({ Q: v.Q, sheets: [v.sheet], lines: A.lines, put: L().put, big: v.box })); let n = 0; for (const k of g.keys) { g.cells(k, false); if (++n % 5 === 0) yield; } g.land(); yield;
      const label = project(v.Q, spot(s.key)), of = px => { const [w, h] = X.hud.sizeOf('name', s.name, '', px); return { px, w, h }; }, most = s.name.length > 11 ? [28, 24, 21] : [34, 28, 24], B = stateBox(v.Q, usa, A.lines, s.key, 0), sizes = /* a name wider than its state stands small: 22 pt, or 18 where that finds its own land or the sea */ !v.box && of(most[0]).w > B[1] - B[0] ? [22, 18].map(of) : most.map(of); yield; names.own = nameSpot({ g, key: s.key, label, sizes, bounds, shut, three: s.asks[0].choices.filter(n => n !== s.name).map(keyOf) }); yield; const o = names.own, box = o && [o.x - o.w / 2 - 8, o.y - o.h / 2 - 2, o.x + o.w / 2 + 8, o.y + o.h / 2 + 2];
      for (const wrong of s.asks[0].choices) {
        if (wrong === s.name) continue; const key = keyOf(wrong); if (!g.has(key)) continue; const B = stateBox(v.Q, usa, A.lines, key, 0), W = F ? [F.x, F.y, F.x + F.w, F.y + F.h] : [0, V.top, V.w, V.bottom], seen = max(0, min(B[1], W[2]) - max(B[0], W[0])) * max(0, min(B[3], W[3]) - max(B[2], W[1])), share = seen / max(1, (B[1] - B[0]) * (B[3] - B[2]));
        if (share < 0.3) continue; yield; const how = v.box && usa.states[key].ne ? 'little' : '', [w, hh] = X.hud.sizeOf('pick', wrong, 'your pick', 0, how), p = spot(key), at_ = project(v.Q, v.box ? inBox(key) : p); const q = yield* placePick({ g, t: { w, hh }, pick: key, asked: s.key, label: at_, name: box, plated: !!o && o.on && X.hud.plated(), bounds, shut }); if (q) names.picks.set(wrong, { ...q, how });
      }
    })() };
  }
  const inBox = key => onTable(L().put.ne, usa.states[key].label);
  const think = n => { while (n-- > 0 && names && names.job) if (names.job.next().done) names.job = null; }, ready = () => { if (!names || names.key !== S().key) begin(); think(1e9); return names; };
  function tellName(still = false) {
    const s = S(), n = ready(), o = n.own, wrong = !run.ok && !run.late ? askOf(run).choices[run.pick] : null, wait = still || X.calm || !wrong ? 0 : HERE;
    if (o) { X.hud.tag('name', s.name, '', o.on ? 'land' : '', o.px); X.hud.wait('name', wait); X.hud.place('name', [o.x, o.y], X.view().w); }
    picked = wrong && keyOf(wrong); if (picked) { set(picked, 'fill', 0); set(picked, 'pick', 1, still ? 0 : 200); if (!still) { set(picked, 'flash', 1); set(picked, 'flash', 0, 380, 60); } const p = n.picks.get(wrong); if (p) { X.hud.tag('pick', wrong, 'your pick', p.how); X.hud.wait('pick', 0); X.hud.place('pick', p.at, X.view().w); X.hud.pickLine(p.line, `${run.n} ${p.line}`); } }
    if (still) return; if (wrong && !X.calm) { set(s.key, 'lift', 0.5, 260); set(s.key, 'lift', 1, 520, wait, spring); } else { set(s.key, 'lift', 1.22, 140); set(s.key, 'lift', 1, 340, 150); }
  }
  const unname = () => { X.hud.tag('name', null); X.hud.tag('pick', null); X.hud.pickLine(null); if (picked) { sink(picked, 220); picked = null; } };

  /** the capital's question: the state stands hollow, everything else lies; what the reveal needs */
  /** how high the hollow state floats over its ground in the capital question: one of the eight small ones lower, or its outline lies over its neighbour and it seems to stand in two places */
  const glassLift = key => (usa.states[key].ne ? 0.35 : 1);
  function hollow(ms = 0) { const { key } = S(), c = usa.cities[key][0], K = A.look; K.cur = usa.states[key].id; K.cap = [c[1], c[2]]; set(key, 'pale', 0, ms); set(key, 'fill', 0, ms); set(key, 'lift', glassLift(key), 200); }
  /** THE GOLD GOES, and with it what the last reveal lit: before the next light is there */
  function clean() { for (const k of ['burst', 'race', 'limeK', 'crest', 'kick']) X.to(k, 0, k === 'limeK' ? 240 : 0); X.to('mood', 0, 460); X.to('half', 0, 460); X.waveOn(0); for (const k of ['pale', 'names', 'nk']) X.to(k, k === 'nk' ? 1 : 0); X.to('fill', 1); A.look.cur = 0; }

  const Z = {
    is: isFifty, hand: null,
    attach(x) { X = x; Z.hand = createFlatHand(X.calm); return Z; },
    /** America is here (its files, its layout) */
    land(a, info) { A = a; usa = info; },
    /** the picture's own numbers, for the stage's `show` */
    get sees() { return sees; }, get soft() { return soft; }, get open() { return open; }, box: () => ({ on: open > 0.5, ready: open === 1 }),

    began(p) {
      run = X.run(); const { hud, snd } = X, s = p === 'home' || p === 'end' ? null : S(), r = run;
      if (p !== 'ask') hud.sayUp(!!s && !r.q && ['q', 'held', 'tell'].includes(p) && askAt(s.key).box);
      if (p === 'spin') {
        const first = !r.i; hud.mode('run'); hud.quiet(); hud.marks(r); hud.coming(r); hud.tagsOff(); ringOff(); picked = names = E = told = null; for (const k of Object.keys(usa.states)) sink(k, X.calm ? 0 : 420); clean(); setTimeout(() => { if (run === r && ['spin', 'look'].includes(r.phase)) X.gold(false); }, X.calm ? 0 : 240); flash(r, first); spinTo = null; open = open > 0.5 ? 1 : 0;
        if (first && X.ch.flat.v < 0.5) fly();
        else go(whole(), r.at, first ? 1100 : OUT, easy, r.i ? spot(r.stops[r.i - 1].key) : null);
      } else if (p === 'look') { X.flat(); X.gold(false); spinTo = null; dark(); if (!X.calm && !trip) here(whole()); land(s.key); if (usa.states[s.key].ne) ringAt(s.key); }
      else if (p === 'drop') { ringOff(); hud.coming(null); go(ask(s.key), r.at, INTO, easy, spot(s.key)); }
      else if (p === 'ask') {
        hud.ask(r); hud.marks(r); hud.coming(null); ringOff(); if (!r.q) { set(s.key, 'fill', 1); begin(); } else { unname(); hollow(); X.goldDone(); goldAt = true; if (trip && trip.at + trip.ms > r.at + LONG.ask) go(close(s.key), X.now(), 320, outCubic, spot(s.key)); }
      } else if (p === 'q') { if (!r.q) X.had(s.key); if (r.q) slack = 6; }
      else if (p === 'held') { hud.locked(r, X.live && r.pick >= 0); hud.clock(r, X.now()); }
      else if (p === 'tell') { hud.told(r); hud.marks(r); if (!r.q) tellName(); else { if (!r.ok) { set(s.key, 'pale', 1, 260); set(s.key, 'lift', 0.4 * glassLift(s.key), 520, 120); } A.look.from = placeOf(L(), usa, s.key, A.look.cap).at; X.toldCity(s.capital); } }
      else if (p === 'turn') { unname(); hud.between(); hollow(700); goldAt = false; A.look.from = spot(s.key); if (X.calm) X.goldDone(); else X.goldWave(TURN.wave[0], TURN.wave[1]); go(close(s.key), r.at + TURN.cam[0], TURN.cam[1], easy, spot(s.key)); }
      else if (p === 'home') { hud.quiet(); hud.tagsOff(); hud.marks(r); hud.coming(null); clean(); X.to('mood', 0, 800); X.to('half', 0, 800); setTimeout(() => { if (run === r) X.gold(false); }, 420); E = asStates(endOfRun(r)); rest(700); go(whole2(), r.at, X.calm ? 0 : LONG.home - 300, easy, r.stops.length ? spot(r.stops[r.stops.length - 1].key) : null); }
      else if (p === 'end') { X.gold(false); rest(0); if (!X.calm) here(whole2()); X.ended(E); }
    },
    /** what the end says (end-view.js) */
    get E() { return E; },
    /** SOLO: a tap once the light has landed: straight to the question, the map comes the rest of the way while the choices rise */
    rush() { ringOff(); const s = S(); set(s.key, 'fill', 1); set(s.key, 'lift', 1, 200); go(ask(s.key), X.now(), LONG.ask, outCubic, spot(s.key)); X.snd.play('drop', run); },
    /** A MATCH, or a refresh: the picture as it is at the step `p`, at once */
    stand(p, r) {
      run = r; X.flat(); A.clear(); A.look.cur = 0; trip = spinTo = lights = names = picked = told = ringing = null; const s = S(); if (p === 'spin' || p === 'home') { here(p === 'spin' || !r.q ? whole() : close(s.key)); return; } set(s.key, 'fill', 1); set(s.key, 'lift', 1); if (!r.q) { here(ask(s.key)); return; } hollow(); A.look.from = spot(s.key); here(close(s.key));
    },
    /** the page is left for the globe (homeward): the stage folds the map from here */
    leave() { X.hud.sayUp(false); for (const k of Object.keys(usa.states)) sink(k, 300); trip = spinTo = lights = names = picked = told = E = null; ringOff(); for (const k of SHEETS) { X.ch[`see_${k}`].v = sees[k]; X.to(`see_${k}`, 1, 300); } open = 0; sees = { ...ALL }; soft = 0; X.hud.over(false); X.hud.overBy(1); if (Z.hand) Z.hand.reset(); },
    /** another size of page */
    fit() {
      views.clear(); lims.clear(); grounds.clear(); if (!run || !isFifty(run) || run.phase === 'open') return; const P = run.phase; if (P === 'spin' && spinTo) { spinTo = X.flight(L().pose); return; } trip = null;
      if (P === 'home' || P === 'end') { here(whole2()); const b = told; told = null; if (b) Z.tellBox(b.row, b.i); return; } const { key } = S(); if (P === 'spin' || P === 'look') { here(whole()); if (ringing) ringAt(key); } else if (P === 'turn' || run.q) here(close(key)); else { here(ask(key)); begin(); if (P === 'tell') tellName(true); }
    },

    // ---- one frame, before the picture is drawn
    frame(t) {
      run = X.run(); const P = run.phase, H = Z.hand; jumping(t);
      if (spinTo) { const u = clamp((t - run.at) / FLIGHT); X.pose({ ...spinTo(u) }); if (u >= 1) { spinTo = null; here(whole()); } } else if (trip) moved(t);
      if (P !== 'end' && P !== 'home' && !run.q && P !== 'spin') {
        const key = S().key, on = X.looking() && (H.on || !trip || H.waits()); if (P === 'ask') limOf(key); if (on !== H.on) { if (on) { if (trip) here(ask(key)); H.open(limOf(key), X.pose()); } else H.close(X.live ? t : min(t, run.at)); }
        if (X.live && run.told && run.pace) H.due(run.pace.due, t); const p = H.frame(t); if (p) { X.pose({ ...p }); const v = askAt(key), u = v.box ? 0 : smooth((limOf(key).out(p.dist) - 0.12) / 0.7); if (!v.box) for (const k of SHEETS) sees[k] = k === v.sheet ? 1 : u; }
        if (H.away && !['q', 'held'].includes(P)) { if (P === 'tell') here(ask(key)); H.reset(); }
      } else if (H.away || H.on) H.reset();
      if (names && names.job && ['ask', 'q', 'held'].includes(P) && !run.q) think(2); if (slack > 0 && run.q && P === 'q' && !--slack) { const n = K.next(); if (n) { askAt(n); limOf(n); } }
      if (P === 'turn' && !goldAt) { const v = X.view(), Q = at(L(), X.pose()), g = unproject(Q, v.w / 2, v.bottom + 30), f = A.look.from; if (X.ch.wave.v > Math.hypot(g[0] - f[0], g[1] - f[1]) && t >= run.at + K.wave[0] + 60) { goldAt = true; X.gold(true); } }
      // (the box's frame: there as long as the Northeast's own map is; while a capital is asked its map is a whole piece without one, soft at its sides)
      if (K.end && (P === 'home' || P === 'end')) { K.end(t); return; }
      const kept = K.frame(t), bare = P === 'turn' || (run.q && ['ask', 'q', 'held', 'tell'].includes(P)) || kept <= 0, F = frameOf(), ne = X.ch.ne.v, up = P === 'spin' && spinTo ? smooth((ne - 0.6) / 0.4) : 1, v = bare ? 0 : sees.ne * up * kept, gone = bare && open <= 0; soft += ((bare ? 1 : 0) - soft) * (X.calm ? 1 : min(1, 0.14)); A.open = open; A.close = 0; A.eight = 0; A.live = L(); A.pane = v > 0.01 || !gone ? F : null; X.hud.over(v > 0.01); X.hud.opens(false); X.hud.overBy(v); X.hud.box(F, max(open, P === 'spin' && spinTo ? 0 : clamp((at(L(), X.pose()).pt / L().pt - 1) * 6), P === 'home' || P === 'end' ? 1 : 0), false);
      if (told && !told.done && t >= told.at) named();
    },
    pane: () => (soft > 0.98 ? null : A.pane),
    labels() { if (run.q && run.phase === 'tell') A.cities(S().key, askOf(run), run.pick, X.view()); },

    /** a box of the end is chosen (its row, its number) or let go (−1): its state is ringed, its name beside it */
    tellBox(row, i) { X.hud.tag('name', null); X.hud.ring(null); told = null; const q = row >= 0 && E && E.states[i]; if (!q || !A) return; told = { row, i, key: q.key, name: q.name, done: false, at: X.now() + (trip ? max(0, trip.at + trip.ms - X.now()) : 0) }; if (!trip) named(); }, told: () => told,
    /** WHAT STUDY BORROWS (states-study.js): the camera's moves, the box, the light, the names */
    lend: {
      go, here, whole, ask, close, spot, set, land, sink, flash, dark, fly, ringAt, ringOff, begin, tellName, unname, hollow, clean, askAt, lean, keyOf, frameOf, use(k) { K = { ...ROUND, ...k }; }, get X() { return X; }, get A() { return A; }, get usa() { return usa; }, get trip() { return trip; }, get flying() { return spinTo; }, landed() { spinTo = null; }, get picked() { return picked; }, spotOf: (key, p) => placeOf(L(), usa, key, p).at,
      /** the run that is on now, everything of the one before forgotten */
      take(r, fresh = false) { run = r; if (fresh) { K = ROUND; views.clear(); lims.clear(); grounds.clear(); } }, start() { ringOff(); picked = names = E = told = null; spinTo = null; open = open > 0.5 ? 1 : 0; }, gold(v) { goldAt = v; }, later() { slack = 6; },
      /** only what these states need is kept: a long run takes no more memory than a short one */
      keep(keys) { for (const m of [views, lims, grounds]) for (const k of m.keys()) if (!keys.includes(k)) m.delete(k); }, get kept() { return [views.size, lims.size, grounds.size]; },
      soften(t) { soft += (0 - soft) * (X.calm ? 1 : min(1, 0.14)); return soft; },
    },
  };
  // ---- THE END: all of America where the globe stands; the five of the round stand on it, full = right, an outline = missed
  let last = null; const whole2 = () => { const V = X.view(), { top } = X.edge(), k = `${V.w} ${V.h} ${top}`; if (!last || last.k !== k || last.L !== L()) last = { k, L: L(), Q: endView(L(), usa, V.top - 8, top - 20) }; return { pose: last.Q.pose, box: 0, only: null }; };
  function rest(ms) { run.stops.forEach((q, i) => { const ok = run.marks[i][0] === true; set(q.key, 'pale', ok ? 0 : 1, ms); set(q.key, 'fill', ok ? 1 : 0, ms); set(q.key, 'lift', 1, ms); set(q.key, 'lit', 0, ms); }); }
  function named() {
    told.done = true; const Q = at(L(), whole2().pose), B = stateBox(Q, usa, A.lines, told.key), b = { x: (B[0] + B[1]) / 2, y: (B[2] + B[3]) / 2, w: B[1] - B[0], h: B[3] - B[2] }, wide = max(b.w, b.h), ring = max(56, Math.round(wide + 20)); let to = null, px = 0; for (px of [30, 25, 21]) { const [w, h] = X.hud.sizeOf('name', told.name, '', px); to = nameBeside(b, w, h, X.view(), X.edge().top, ring / 2 + 2); if (!to[2]) break; }
    X.hud.tag('name', told.name, '', '', px); X.hud.wait('name', 0); X.hud.place('name', to, X.view().w); X.hud.ring([b.x, b.y], ring > 64 ? ring : 0);
  }
  return Z;
}
