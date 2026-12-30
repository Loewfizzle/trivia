// BORDERLINE — THE STAGE (docs/borderline.md "ONE RUN"): the loop between the steps (stop.js: pure, on the clock) and the picture (globe.js). Every number of the show is a CHANNEL:
// it goes from where it is to where it should be in its own time — so a skipped reveal, a phone that comes back or a lost picture always lands in the right place.
import { h, reducedMotion } from '../../ui/dom.js';
import { createTiers, quantile } from '../kit/tiers.js';
import { createGlobe } from './globe.js';
import { createHud } from './hud.js';
import { loadWorld, loadStop, loadUsa } from './maps.js';
import { deal, byKey } from './questions.js';
import { createRun, step, start, answer, skip, hurry, partOf, askOf, longOf, kindOf, leftOf, stateNow, tapState, choose, lockIn, shownOf, placed, LONG, SKIP_AFTER } from './stop.js';
import { FIND_AT, farRun, stepOf, hear, land, clockIs } from './steps.js';
import { WIDE, WIDE_WAS, outlineOn, spacePose, openPose, stopPose, askPose, trip, mix, glide, easy, dirOf, eyeOf, lonLat, clamp, lerp, smooth, outCubic, between, spot, ground } from './camera.js';
import { AT, LEAN, leanPose, outlines, pick, lens, over, heartOf, project, within, apart, toldNames, placeOf, ROOM } from './table.js';
import { createFingers, createBox, REST } from './finger.js';
import { createHint } from './hint.js';
import { createHand, limitsOf, ringed as ringNow, ringWide, smallness, EDGE as SIDE } from './hand.js';
import { plan } from './names.js';
import { spinPlan, level, pop, richOf } from './casino.js';
import { createAmerica } from './america.js';
import { HOLOGRAM, cssOf, rgb, tall } from './look.js';
import { inEurope } from './choices.js';
import { TURN, faint, swayAt, restPose, landTrip, landLights, needsRing, heavy, SOFT, SOFT_IN } from './continent.js';
import { endOfRun, countryOfBox, faceOf, globePose, radiusOf, turnTo, sizeOn, nameBeside, breadthOf, EDGE, NARROW, TINY } from './end-view.js';

const D2R = Math.PI / 180, QUIET = { play() {}, quiet() {}, frame() {}, load() {} };
/** createStage(app, { part, country, state, stops, slow, autoplay ('right' | 'wrong' | 'mix'), fps, tier, seed, sound, look (look.js: HOLOGRAM), paintOn (whose CSS variables the look's colours are: app), onAgain (() => another look, or nothing), onHome, had (() => { c, s }: what this phone has had), onHad (kind, key), keep (() => the places of the page a name keeps off), endLine (E → the line under the score: a daily's), onShare (SHARE + BACK TO THE DAILIES stand at the end; without it: AGAIN), ended (a finished run as end-view.js tells it: the stage is its end screen, nothing else),
 *  source: WHERE THE STEPS COME FROM (none: the lab deals for itself) = { begin() → the judge's view of the run, or null (steps.js), open(k) → { k, left }, answer(k, { i } | { put }) → { k, told, next }, lost() → is the signal gone, done(v) } — each one asks until it is through ·
 *  A MATCH's source is `live: true` (match/source.js): everybody's steps stand on the server's clock; the run is taken up wherever the match is, at any moment · room: the room's own buttons stand in the header's corners (no back arrow), `who`: what stands under the marks · podium: the end is the console's (this stage only turns the globe behind it) · onPut (the five states as they stand now) ·
 *  wider (camera.js#WIDE, OUT; false: the view before Dec 26): more of the world round a country, the ring round a small one while its question stands, its capital a little farther out
 *  fingers (camera.js#WIDE; false: camera.js#WIDE_WAS, the daily with daily-run.js#DAILY_FINGERS off): the start view of the middle, and in a country question the fingers move the globe (hand.js)
 *  aside (names.js#standOff, america.js#pickSpot): the answer's name keeps off the other countries that were offered, the name of a wrong pick off the asked state
 *  count (solo.js; the daily: a function, true for a run that ended on this page): at the end the boxes fill one after the other and the number counts up with them
 *  sure (solo.js): may a run begin now? (a finished STUDY asks once more before it is wiped)
 *  straight (solo.js): a tap once the light has landed on a country goes straight to its question
 *  THE 50 STATES (solo.js, match/screen.js; states-show.js; nobody else sets it): fifty = the picture of a round of states, asked wherever `ZZ()` stands below (a run of any other choice never gets there)
 *  STUDY (solo.js; study-show.js; nobody else sets it): study = what a run without a clock (`run.free`) does its own way; asked wherever `SY` stands below · study50 (states-study.js; it may come later than the stage: solo.js) = the same for all fifty states: `SY()` is it then, `ZZ()` its picture
 *  WHAT IS PLAYED (solo.js; choices.js + continent.js; nobody else sets them): round(seed) → { stops, states, times }: this round, dealt by the caller — with America's five or without, as it comes · land(world) → the continent it is about, or null: the opener's globe stands turned to it */
export function createStage(app, o = {}) {
  let fixed = null, mute = false;   // (the checks' own clock: `play`)
  const calm = reducedMotion(), part = o.part || 'all', nStops = part === 'america' ? 0 : o.stops || 5, t0 = Date.now(), now = () => (fixed != null ? fixed : o.slow ? t0 + (Date.now() - t0) * 0.35 : Date.now());
  let nStates = part === 'world' ? 0 : 5; const wider = o.wider !== false, hands = o.fingers !== false, sizes = hands ? WIDE : WIDE_WAS;
  const canvas = h('canvas.bl-canvas', { 'aria-label': 'The globe' }), snd = o.sound || QUIET;
  let run = null, G = null, world = null, usa = null, A = null, dead = false, raf = 0, hold = false, last = 0, frames = 0, work = 0, seed = o.seed || String(Date.now()), pose = null, space = null, opener = null, look = o.look || HOLOGRAM, view = { w: 1, h: 1, top: 80, bottom: 500 }, way = 1;
  let T = null, dest = null, near = 0, autoAt = 0, cut = 0, casino = null, colours = null, golden = false;
  const maps = new Map(), GL = new Map(), Z = o.fifty || null, ZZ = () => (Z && Z.is(run) ? (run.free && o.study50 ? o.study50.picture : Z) : null), glowOf = new Float32Array(256);
  const J = o.source || null, live = !!(J && J.live), hud = createHud({ room: !!o.room, who: o.who || null, once: J && !live ? '20 questions against the clock. One try.' : '', world: nStops, usa: nStates, again: o.onShare ? '' : o.again || 'AGAIN', leave: o.leave || '', onShare: () => o.onShare(), onHome: () => o.onHome(true), onBox: (row, i) => { if (row >= 0) snd.play('tap'); tellBox(row, i); }, onCount: o.count ? (what, i) => (what === 'row' ? snd.play('row', i) : snd.play('end', run)) : null, onAnswer: i => say(i), onBack: () => { if (J || o.ended) o.onHome(); else home(); }, onStart: () => { snd.play('tap'); go(0); }, onAgain: () => { snd.quiet(); snd.play('tap'); const l = o.onAgain && o.onAgain(); if (l) wear(l); deck(); go(0); }, onName: i => { if (choose(run, i, now())) { snd.play('tap'); hud.found(run); BX.stay(); } }, onShut: () => { const Y = SY(); if (Y && Y.shut) Y.shut(); else if (BX.ready(now())) { snd.play('tap'); box(false); } }, onLock: () => { if (lockIn(run, now())) began('fheld'); } });
  const el = h('div.bl-stage', canvas, hud.el); app.append(el);
  /** another look, at once: numbers in the picture, variables on the page — nothing is loaded, compiled or laid out again */
  function wear(l) { look = l; colours = null; const to_ = o.paintOn || app; for (const [k, v] of Object.entries(cssOf(l))) to_.style.setProperty(k, v); hud.wear(l); if (G) G.wear(l); if (study) study.wear(); if (o.study50 && study) o.study50.wear(); } let study = null; wear(look);
  if (!o.ended) { const warm = hud.warm(); el.append(warm); setTimeout(() => warm.remove(), 1500); }      // (while the maps are on their way)

  // ---- the channels: value, from, to, when, how long
  const ch = {}, chan = (k, v) => { ch[k] = { v, a: v, b: v, at: 0, ms: 0, e: smooth }; };
  for (const [k, v] of Object.entries({ lift: 0, fill: 1, burst: 0, race: 0, wave: 0, crest: 0, mood: 0, lime: 0, limeK: 0, kick: 0, flat: 0, ne: 0, pale: 0, names: 0, half: 0, flash: 0, nk: 1, see_main: 1, see_ak: 1, see_hi: 1, see_ne: 1 })) chan(k, v);
  /** a channel goes to `b` in `ms` (after `wait`); `from`: it starts over from there */
  const to = (k, b, ms = 0, { wait = 0, from = null, ease = smooth } = {}) => { const c = ch[k]; if (from != null) c.v = from; c.a = c.v; c.b = b; c.at = now() + wait; c.ms = calm ? Math.min(ms, 260) : ms; c.e = ease; if (!ms && !wait) c.v = b; };
  const settle = t => { for (const k in ch) { const c = ch[k]; if (c.v === c.b) continue; const u = c.ms ? (t - c.at) / c.ms : t >= c.at ? 1 : 0; c.v = u >= 1 ? c.b : u <= 0 ? c.a : c.a + (c.b - c.a) * c.e(u); } };
  const grow = (a, b) => u => (a * (b / a) ** clamp(u) - a) / (b - a);   // (a wave rolls by RATIO: it crosses the country, then the continent, then the planet)
  const spring = u => { u = clamp(u); return 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; };
  /** the far edge as this camera sees it (radians from the stop's middle): a wave that has passed it has crossed all there is to see */
  const farEdge = (at = pose) => { const C = eyeOf(at).C, r = Math.hypot(...C), m = M().head; return Math.acos(1 / r) + between(C.map(v => v / r), m.c) + 0.12; };

  const ready = i => { if (ZZ()) return !!A && drawn; if (i === 'usa') return !!A; const s = run.stops[i]; return !!(s && GL.has(s.key)); };
  async function fetchStop(key) { if (maps.has(key)) return maps.get(key); const p = loadStop(key).then(m => { if (dead) return null; GL.set(key, G.build(m)); return m; }); maps.set(key, p); p.catch(() => maps.delete(key)); return p; }
  let usaP = null;
  /** a frame goes by, and more while something moves: what is made ahead is made in the quiet moments (the opener, a question) */
  const rest = async () => { do { await new Promise(r => requestAnimationFrame(r)); if (dead) throw new Error('gone'); } while (!hold && run && !['open', 'q', 'held', 'tell', 'end'].includes(run.phase)); };
  /** America: its files, its things on the GPU, its layout at this size — all of it long before the flight there */
  async function fetchUsa() { if (A) return; usaP ||= loadUsa().then(async u => { if (dead) return; const F = await G.land(u, rest); usa = u; A = createAmerica({ usa: u, F, G, hud, now, calm, snd, lines: outlines(u.info, u.sheets), aside: !!o.aside }); A.fit(view); if (Z) Z.land(A, u.info); }); const p = usaP; try { await p; } catch (e) { usaP = null; throw e; } }
  let drawn = false;
  /** … and drawn once, unseen, in a quiet moment: its first real frame is no hitch */
  const readyUsa = async () => { await sure(fetchUsa); if (dead || !A || drawn) return; drawn = true; await rest(); if (!flatOn()) A.warm(pose, show); };
  /** asked for until it is here (a dead spot on the line never ends a run) */
  const sure = async (get, on = () => true) => { for (;;) { try { return await get(); } catch (e) { if (dead || !on()) return null; await new Promise(r => setTimeout(r, 1500)); } } };
  /** the stops of this run, the next ones asked for ahead (one after another: the first is what the player waits for), then America */
  /** where the map's part of the page ends: at the panel, but never without room for a map (a phone on its side) */
  const footOf = top => Math.max(top + ROOM, hud.panel.offsetTop);
  const fresh = () => { seed = o.seed || `${Date.now()}`; run = live ? J.deal(now()) : J ? farRun(now()) : createRun(o.round ? o.round(seed) : deal(seed, { part, n: nStops, country: o.country, state: o.state, had: o.had ? o.had() : null }), now()); if (o.round || live) { nStates = run.states.length; if (hud.shape(nStates > 0, !!ZZ()) && G) { edges = null; hud.last.fit(view.w, view.h); } } if (study && (o.study50 ? study.dealt() | o.study50.dealt() : study.dealt()) && G) { poses.clear(); asks.clear(); lims.clear(); rests.clear(); view = { ...view, bottom: footOf(view.top) }; } whose(); };
  /** whose fingers: the globe's (hand.js), or the flat map's */
  const whose = () => { const h_ = ZZ() ? (hand ? Z.hand : null) : ball; if (!ball || h_ === hand) return; hand.reset(); hand = h_; if (hand) hand.reset(); };
  /** STUDY: this run is one (study-show.js), or null */
  const counts = () => (typeof o.count === 'function' ? o.count() : !!o.count) && !calm && !SY();
  const SY = () => (study && run && run.free ? (o.study50 && Z.is(run) ? o.study50 : study) : null), here_ = () => (run.free ? run.stops.slice(run.i) : run.stops);
  const had = (kind, key) => { if (o.onHad) o.onHad(kind, key); };
  const STUCK = 3000;      // (a file that hangs keeps nobody waiting: the next one is asked for beside it)
  function deck(keepRun = false) {
    if (!keepRun) { fresh(); if (HINT_) HINT_.fresh(); } names = null; if (hand) hand.reset(); leaveEnd(); hud.marks(run); hud.quiet(); hud.coming(null); hud.ring(null); hud.gold(false); golden = false; hud.mode('open'); hud.tagsOff(); hud.over(false); if (A && !(ZZ() && ch.flat.v > 0.5)) A.clear(); unlens();
    if (!J || live) (async () => { const mine = run, on = () => live || run === mine; if (Z && Z.is(mine)) { if (warmed) await readyUsa(); return; } const /* (a match: a landing deals its run anew, the maps are the same ones: they are asked for until they are here) */ P = live && J.where(now()), from = P && P.k < FIND_AT ? P.k >> 1 : 0; for (const s of [...mine.stops.slice(from), ...mine.stops.slice(0, from)]) {      // (a match that is on: the country that is asked now first)
       const one = sure(() => fetchStop(s.key), on); await Promise.race([one, new Promise(r => setTimeout(r, STUCK))]); if (dead || !on()) return; if (cold && warmed && run.phase === 'open' && GL.has(s.key)) warmBlock(s.key); } if (mine.states.length) { await sure(fetchUsa, on); if (o.round && warmed) await readyUsa(); } })();
    const keep = new Set(run.stops.map(s => s.key)); if (!(J && keepRun)) for (const [k, g] of GL) if (!keep.has(k) && G.stop() !== g) { G.free(g); GL.delete(k); maps.delete(k); }
  }
  /** a stop's two poses at this size — where it is (the country question), and close up (its capital) —, each worked out once, ahead of its use */
  const asks = new Map(), poses = new Map(), lims = new Map(), ball = hands && wider && !o.ended ? createHand(calm) : null, HINT_ = ball ? createHint({ mouse: matchMedia('(hover: hover) and (pointer: fine)').matches }) : null, once = (m, k, f) => { let p = m.get(k); if (!p) m.set(k, p = f()); return p; };
  let hand = ball;
  const askFor = m => (S().only ? closeFor(m) : poseFor(m)), closeFor = m => once(poses, m.key, () => stopPose(m.head, view, { out: wider }));
  const idOf = name => (world.country(name) || {}).id, poseFor = m => once(asks, m.key, () => askPose(m.head, view, { space, wide: sizes, km: !wider ? 0 : inEurope(m.key) ? sizes.europe : sizes.far, must: ((byKey(m.key) || {}).countries || []).slice(1).map(idOf).filter(Boolean) }));
  /** how far the fingers may take the globe from this country's question (hand.js), worked out ahead of it */
  const limOf = m => once(lims, m.key, () => limitsOf(m.head, poseFor(m), view, space, tall(m.head.r, m.head.rings.length)));
  let want = 0, stale = false;
  /** SOLO: something else is to be played (on the opener): it is dealt now, or as soon as the first round's maps are through */
  function change() { if (dead || (run && run.phase !== 'open')) return; aimGlobe(); if (warmed) deck(); else stale = true; }
  function go(dir) { if (o.sure && run && run.phase === 'open' && !want && !o.sure()) return; way = dir; if (stale) { want = 1; return; } if (live) { if (!want) { want = 1; snd.load(); hud.mode('run'); } return; } if (J) { if (run.phase === 'open' && !want) { want = 1; snd.load(); arrive(); } return; } want = 1; snd.load(); const p = run.stops.length ? 'spin' : 'fly'; if (start(run, now(), ready)) { want = 0; began(p); } }
  function home() {
    want = 0; snd.quiet(); if (run.phase === 'open') { if (o.onHome) o.onHome(); return; } homeward();
  }
  function homeward() {
    snd.quiet(); if (ZZ() && run.phase !== 'open') ZZ().leave();
    to('lift', 0, 300); to('mood', 0, 500); to('half', 0, 500); to('limeK', 0, 300); to('crest', 0, 200); to('nk', 1, 300); fold(700); const flat = ch.flat.v > 0.01; deck(); T = { spin: flat ? back(pose, opener) : mover(pose, opener), t: now(), ms: 1100 }; aimGlobe(1100);
  }
  // ---- THE OPENER's GLOBE turned to a continent (continent.js): there in 0.7 s, its countries come up from the middle out and stay faintly lit, then it sways. No continent: it turns on, as ever
  let facing = null;
  /** the continent this run is about (a run with a timetable of its own: choices.js#timesOf), or null */
  const landNow = () => (run && (run.times || run.free) && o.land && world ? o.land(world) : null), rests = new Map();
  function aimGlobe(wait = 0) { const L = o.land && world ? o.land(world) : null; facing = L && { L, at: now() + wait, from: null }; }
  function face_(t) {
    const { L, at } = facing; if (t < at) return; facing.from ||= { ...pose }; const u = calm ? 1 : clamp((t - at) / TURN), to_ = { ...opener, lon: L.lon, lat: L.lat }; if (u < 1) { pose = glide(facing.from, to_, easy(u), {}); return; } if (F.on) return;
    const lon = L.lon + (calm ? 0 : swayAt(t - at - TURN)), d = Math.atan2(Math.sin(lon - pose.lon), Math.cos(lon - pose.lon)), k = facing.there ? 0.08 : 1; pose = { ...to_, lon: Math.abs(d) < 0.02 ? lon : pose.lon + d * k, lat: Math.abs(L.lat - pose.lat) < 0.02 ? L.lat : pose.lat + (L.lat - pose.lat) * k }; facing.there = true;      // (after a finger has turned it: back, softly)
  }
  // ---- A RUN THAT IS JUDGED ELSEWHERE (steps.js): the way in (a new run, or one that goes on somewhere in the middle), what is sent, what comes back
  let landing = null, slow = 0, warmed = false, cold = true;
  /** a country's block drawn once, unseen */
  const warmBlock = key => { cold = false; const g = GL.get(key); G.use(g); closeFor(g); G.warm(poseFor(g), show); G.use(null); G.frame(pose, show); };
  /** the maps the next step needs: asked for the moment it is handed out */
  const ahead_ = n => { if (n && n.key) sure(() => fetchStop(n.key)); else if (n) sure(fetchUsa); };
  /** the way in: the judge's view of the run, the map of the step it is at — then it begins (frame()). Until then the globe turns, faster than on the opener */
  async function arrive() {
    const mine = run; hud.mode('run'); slow = 0; const v = await J.begin(); if (dead || run !== mine) return; if (!v) { want = 0; hud.note(null); hud.mode('open'); return; }
    ahead_(v.next); landing = { v, at: now(), ok: () => warmed && (!v.next || (v.next.key ? GL.has(v.next.key) : !!A)) };
  }
  /** … the judge has gone on without this phone (another one played): everything from where it is now */
  function anew() { if (dead) return; hud.note(null); homeward(); want = 1; arrive(); }
  function touchdown(t) {
    const { v, at } = landing, p = land(run, v, t, v.now == null ? undefined : v.now + (t - at)); landing = null; stand(p, !!(v.next && v.next.find));
  }
  /** the picture + the page as they are at the step a run is taken up at (`p`: the phase it begins with) */
  function stand(p, find) {
    want = 0; T = walk = null; near = 0; names = null; if (hand) hand.reset(); golden = null; clearPick(); hud.note(null); hud.tagsOff(); hud.over(false); hud.coming(null); hud.ring(null); hud.mode('run'); hud.marks(run); setGold(false);
    const put_ = (k, x) => { ch[k].v = ch[k].a = ch[k].b = x; }; for (const k of ['lift', 'burst', 'race', 'kick', 'crest', 'lime', 'limeK', 'mood', 'half', 'pale', 'names', 'flat', 'ne', 'wave', 'flash']) put_(k, 0); put_('fill', 1);
    if (ZZ() && !(p === 'spin' && !run.i)) { if (G.stop()) G.use(null); canvas.style.transition = 'none'; canvas.style.opacity = '0'; cut = now() + 30; cutDo = () => { canvas.style.transition = 'opacity 260ms ease-out'; }; if (run.q) { put_('wave', A.edge); put_('mood', 1); put_('half', 1); } Z.stand(p, run); began(p); return; }
    if (p === 'spin' || p === 'fly' || p === 'home') { if (G.stop()) G.use(null); began(p); return; }      // (it begins with its own arrival: from wherever the globe stands)
    canvas.style.transition = 'none'; canvas.style.opacity = '0'; cut = now() + 30; cutDo = () => { canvas.style.transition = 'opacity 260ms ease-out'; };      // (the picture is another one at once, and comes up)
    {
      if (p === 'end') { G.use(null); E = endOfRun(run); face = null; pose = endPose(); began('end'); return; }
      if (!run.leg) { const m = M(); G.use(m); put_('lift', 1); dest = poseFor(m); pose = { ...(run.q ? closeFor(m) : dest) }; if (run.q) { put_('wave', farEdge()); put_('mood', 1); put_('half', 1); } began('ask'); return; }
      G.use(null); put_('flat', 1); put_('ne', 1); pose = { ...A.L.pose }; A.back(run); if (find) { began('fask'); return; }
      put_('wave', A.edge); put_('mood', 1); put_('half', 1); if (p === 'ask') pose = { ...leanPose(A.L, usa.info, stateNow(run).key) }; else if (run.j) pose = { ...leanPose(A.L, usa.info, run.states[run.order[run.j - 1]].key) };
      { const s = p === 'ask' ? stateNow(run).key : p === 'hop' && run.j ? run.states[run.order[run.j - 1]].key : null; pieces(s && placeOf(A.L, usa.info, s).sheet); } began(p);
    }
  }
  /** an answer · in a match, as long as its question is open, another one: it moves over at once */
  function say(i) { if (answer(run, i, now())) { began('held'); return true; } if (!live || !J.change(run, i, now())) return false; snd.play('tap'); return true; }
  let closing = null, looks = false;
  /** what may still be changed, once a frame: the buttons, and the sound of the last chance's end */
  function chance(t) { const C = J.chance(run, t); looks = !!C && !C.shut; hud.pick(run.pick, C); if (C && C.free && C.all != null) closing = C.end; else if (closing != null) { if (C && C.shut && t - closing < 700) snd.play('shut'); closing = null; } }
  // ---- A MATCH (match/source.js): once a frame, before the run's own step. A phone that was away, or is anywhere else than the match, lands in the step that is on; its own answer stands as it was sent
  const mapsFor = r => (Z && Z.is(r) ? !!A && drawn : r.phase === 'home' || (r.leg ? !!A : GL.has(r.stops[r.i].key)));
  function alight(t) {
    const r = J.deal(t), L = J.land(r, t); if (!L || !warmed || !mapsFor(r)) return; if (run.phase !== 'open') snd.quiet(); run = r; whose(); names = null; if (A) unlens(); leaveEnd(); stand(L.phase, L.phase === 'fask');
    if (L.phase === 'fask') { hud.found(run); A.placed(run); } if (L.held) began(J.hold(run, L.pick, t)); J.follow(run, t);
  }
  function match(t) { if (J.tick) J.tick(t); if ((run.phase !== 'open' && t - run.last >= 1000 && J.where(t)) || J.follow(run, t) === 'land') alight(t); chance(t); const P = J.where(t), words = J.note(run, !!P && P.phase !== 'home' && !(P.k < FIND_AT && !ZZ() ? GL.has(run.stops[P.k >> 1].key) : A)), own = run.phase !== 'open' && stepOf(run) !== FIND_AT; hud.say(own ? words || hinted() : null); if (run.phase !== 'open' || want) hud.note(own ? null : words); }
  /** an answer goes out; the verdict comes back into the run that waits for it */
  function sent() {
    const mine = run, k = stepOf(run); slow = 0;
    J.answer(k, k === FIND_AT ? { put: [...run.find.put] } : { i: run.pick }).then(v => {
      if (dead || run !== mine) return; if (!v || (v.next && v.next.k !== k + 1)) { anew(); return; }      // (another phone is further)
      ahead_(v.next); hear(run, k, v.told, v.next); if (v.done) J.done(v);
    });
  }
  /** the question is on the screen: the judge is told, and says how much of its clock is left */
  function shown() { const mine = run, k = stepOf(run); J.open(k).then(v => { if (!dead && run === mine && v) clockIs(run, k, v.k === k ? v.left : 0, now()); }); }
  /** THE WAIT, said calmly: nothing for the first moment, then the button breathes, then a line. Never a frozen screen: the globe goes on */
  const LINES = { answer: ['Checking your answer', 'No signal. Still sending it.'], next: ['The next one is on its way', 'No signal. The next one is coming.'], begin: ['Getting your questions', 'No signal. Still trying.'] };
  /** THE HINT (hint.js): the fingers may move the globe, in a country's question that has no answer yet */
  function hinted() { if (!HINT_) return null; if (hand.used) HINT_.learned(); return HINT_.words(run.phase === 'q' && !run.leg && !run.q ? run.i : null); }
  function waiting(t, dt) {      // (the lab + solo ask nobody: there it only ever says how to go on)
    const P = run.phase, Y = SY(), kind = Y && Y.waits() ? 'next' : !J ? '' : run.wait && (P === 'held' || P === 'fheld') ? 'answer' : run.wait && P === 'tell' ? 'next' : want ? 'begin' : ''; slow = kind ? slow + dt * 1000 : 0; hud.waits(kind === 'answer' && slow > 250);
    if (hand) hud.say(slow ? null : hinted());
    if (kind && slow > (kind === 'answer' ? 1300 : 1800)) hud.note(LINES[kind][(J ? J.lost() : navigator.onLine === false) ? 1 : 0]); else hud.note(Y ? Y.miss() : tapOn && !run.wait ? (run.late ? 'Time’s up. Tap to go on' : 'Tap to go on') : null, true);
  }
  /** ONCE A RUN: its first reveal says that a tap goes on, until the first tap or its end (`o.hint`: may it, asked as that reveal begins — solo: once a visit). Never in a match: nothing can be skipped there */
  let tapOn = false; const firstTold = p => (p === 'tell' ? !run.leg && !run.i && !run.q : p === 'show' && !run.stops.length);
  const mover = (a, b) => { const A_ = { ...a }, B = { ...b, lon: a.lon, lat: a.lat * 0.4 }, q = {}; return t => { const e = smooth(t); mix(A_, B, e, q); q.lon = A_.lon; q.lat = A_.lat + (B.lat - A_.lat) * e; q.px = q.py = 0; return q; }; };
  /** from the flat map back over the globe */
  const back = (a, b) => { const A_ = { ...a }, B = { ...b, lon: AT.lon, lat: 0.3, px: 0, py: 0 }, q = {}; return t => glide(A_, B, easy(t), q); };
  const fold = ms => { to('flat', 0, ms); to('ne', 0, ms * 0.3); };
  /** the camera walks to `b` in `ms`, from wherever it is */
  let walk = null; const walkTo = (b, ms, wait = 0) => { if (calm) { pose = { ...b }; walk = null; return; } walk = { a: { ...pose }, b: { ...b }, at: now() + wait, ms }; };
  const S = () => run.stops[run.i], M = () => GL.get(S().key), placeOfCity = name => { const c = world.city(name); return dirOf(c.lon * D2R, c.lat * D2R); };
  const flatOn = () => !!(run && (run.leg || (run.phase !== 'open' && ZZ())));

  // ---- WHAT BEGINS WITH EACH STEP
  function began(p) {
    if (p === 'all') return; tapOn = !live && firstTold(p) && (!o.hint || o.hint()); if (live) { if (p === 'held' || p === 'fheld') J.lock(run); } else if (J) { if (p === 'q' || p === 'find') shown(); else if (p === 'held' || p === 'fheld') sent(); }
    const Y = SY(); if (Y) Y.began(p); if ((!Y || Y.sounds(p)) && !(p === 'end' && counts())) snd.play(p, run, p === 'tell' ? { ok: run.ok, q: run.leg ? 1 : run.q } : null);
    if (ZZ()) { ZZ().began(p); if (p === 'q') ahead(); return; }
    if (flatOn() && p !== 'home' && p !== 'end') { america(p); return; }
    const s = run.phase === 'open' || run.phase === 'end' || !run.stops.length || flatOn() ? null : S();
    if (p === 'spin') {
      hud.mode('run'); hud.quiet(); hud.marks(run); if (Y) hud.coming(Y.first() ? run : null, run.of); else hud.coming(run); hud.tagsOff(); const kind = kindOf(run.i, run.stops.length), m = M();
      to('lift', 0, 260); to('mood', 0, 420); to('half', 0, 420); to('crest', 0, 200); to('limeK', 0, 420); to('kick', 0, 100); clearPick(); walk = null; setTimeout(() => { if (run.phase === 'spin' || run.phase === 'look') setGold(false); }, 260);
      const L = landNow(), rest = L && once(rests, m.key, () => restPose(L.id, view, m.head.c, m.head.r)); dest = askFor(m); if (Y) to('nk', 0, 460); if (Y && !Y.first()) { T = Y.trip({ ...pose }, dest, m); casino = null; } else { T = L ? landTrip({ ...pose }, rest, dest, { id: L.id, kind, ms: longOf(run), space, way, rich: landAt() }) : trip({ ...pose }, dest, { kind, space, way, rich: landAt() }); casino = calm ? null : lightsOf(m, kind, T, L && landLights({ ids: L.ids, size: L.ids.size, rest, space, kind, trip_: T, ms: longOf(run), view })); }
      if (calm) fade(() => { swap(m); pose = { ...(Y && Y.way() === 'whole' ? T.up : dest) }; });
    } else if (p === 'look') {      // THE LOOK: the whole globe stands still, the country lit — which part of the world is it?
      setGold(false); swap(M()); if (Y && !Y.first()) { bulky = false; glowOf.fill(0); return; } const H = M().head; bulky = !!(T && T.land && !calm) && heavy(areaOf(H.id), H.c, T.up, view); glowOf.fill(0); glowOf[H.id] = bulky ? 0 : 1; if (!calm) { to('lime', 0.75, 620, { from: H.r * 0.5, ease: grow(H.r * 0.5, 0.75) }); to('limeK', 0, 480, { wait: 160, from: bulky ? 1.1 : 2.2 }); } if (!calm && (T && T.land ? needsRing(H.r, areaOf(H.id), T.up, view.h) : H.r < 5.2 * D2R)) { ringed = true; hud.ring(spot(H.c, eyeOf(pose), pose, view.w, view.h), (ringOf(M()) || { wide: 0 }).wide); }
    } else if (p === 'drop') {
      ringed = ringed && ringOf(M()); if (!ringed) hud.ring(null); swap(M()); const ms = longOf(run);
      to('pale', 0); to('fill', 1); to('burst', 0); to('race', 0); to('wave', 0); waveOn = 0; to('lift', 1, calm ? 200 : ms * 0.5, { wait: calm ? 0 : ms * 0.5, from: 0, ease: spring }); to('kick', 0, 420, { wait: ms * 0.93, from: 0 });
      ch.kick.a = 1; const c = ch.kick; c.v = 0; c.late = true;
      if (Y) { to('nk', 1, ms * 0.5); if (calm && Y.way() === 'whole') fade(() => { pose = { ...dest }; }); if (S().only) goldIn(ms - 40); }
    } else if (p === 'ask') { if (!run.q) begin(); else if (!Y) hud.tag('name', null); hud.coming(null); hud.ask(run); hud.marks(run); ringed = !run.q && ringOf(M()); if (!ringed) hud.ring(null); }
    else if (p === 'q') { ahead(); if (!run.q && !Y) had('c', s.key); }
    else if (p === 'held') { hud.locked(run, live && run.pick >= 0); if (!Y) hud.clock(run, now()); }
    else if (p === 'tell') {
      if (ringed) { ringed = null; hud.ring(null); } hud.told(run); hud.marks(run); const right = run.ok;
      if (!run.q) {
        toNames(); hud.tag('name', s.name, '', names.out && names.out.name.on ? 'land' : '', names.out ? names.out.name.size : 0); if (right) { to('kick', 0, 700, { from: 1 }); hud.wait('name', 0); }
        else { const wait = wrongCountry() ? HERE : 0; hud.wait('name', calm ? 0 : wait); if (!calm) { to('lift', 0.3, wait * 0.8); rise = now() + wait; } }      // (A MISS: the wrong pick flashes once — then the right country stands up, full, with its name: here it is)
      } else {
        G.capital(placeOfCity(s.capital)); to('race', 1, 640, { from: 0, ease: u => clamp(u) }); hud.tag('city', s.capital, 'capital', right ? '' : 'here'); hud.wait('city', calm ? 0 : Y && right ? 260 : 520);
        if (right && Y) { to('race', 1, 380, { from: 0, ease: u => clamp(u) }); to('burst', 1, 400, { wait: 280, from: 0 }); to('kick', 0, 560, { wait: 600, from: 0 }); }      // (it has 1200 ms, and what fills the map is the won colour: no flood)
        else if (right) { to('burst', 1, 480, { wait: 560, from: 0 }); const r = M().head.r, e = farEdge(); to('limeK', 1, 0); to('lime', e, 1250, { wait: 760, from: r * 0.5, ease: grow(r * 0.5, e) }); limeOn = now() + 760; to('kick', 0, 600, { wait: 940, from: 0 }); } else { to('lift', 0.45, 520, { wait: 120 }); to('pale', 1, 300); to('burst', POOL, 460, { wait: 520, from: 0 }); if (!run.late) hud.tag('wrong', askOf(run).choices[run.pick], 'your pick'); }      // (missed: the shell sinks, pale; round the city itself the answer's colour comes up)
      }
    } else if (p === 'turn') {      // THE CHANGE: one wave turns the planet to gold, and with it — one move — the camera goes in
      clearPick(); hud.tag('pick', null); hud.tag('name', null); to('names', 0, 140); hud.between(); if (Y) { const ms = longOf(run); to('lift', 1, 240); to('pale', 0, 400); goldIn(ms - 200, 150); walkTo(closeFor(M()), ms - 200, 100); return; } const r = M().head.r, e = farEdge(); waveOn = now() + 460; to('half', 1, 800, { wait: 300 }); to('lift', 1, 300); to('pale', 0, 700); to('fill', 0, 820, { ease: u => clamp(u) });
      to('mood', 1, 0); to('crest', 1, 300, { wait: 460, from: 0 }); to('wave', e, LONG.turn - 500, { wait: 460, from: r * 0.45, ease: grow(r * 0.45, e) }); walkTo(closeFor(M()), LONG.turn - 200, 160);      // (every name is gone before the camera moves)
    } else if (Y && (p === 'home' || p === 'end')) return;
    else if (p === 'home') {
      hud.quiet(); hud.tagsOff(); hud.over(false); to('lift', 0, 420); to('mood', 0, 900); to('half', 0, 900); to('limeK', 0, 700); to('crest', 0, 200); walk = T = null; hud.marks(run); const from = { ...pose }, flat = ch.flat.v > 0.01; if (flat) { A.sink(500); pieces(null, 400); fold(1050); }
      E = endOfRun(run); face = null; litFrom = now() + 1100; sail(from, endPose(), LONG.home, flat ? 0.3 : 0);
    } else if (p === 'end') { if (!sailing) G.use(null); T = null; setGold(false); if (o.podium) { hud.mode('podium'); return; } hud.end(E, o.endLine ? o.endLine(E) : '', counts()); hud.mode('end'); }
    if (p === 'ask' && run.q) { to('fill', 0); to('pale', 0); to('half', 1); to('lift', 1, 200); names = null; to('names', 0); hud.nearOn(-1); ch.mood.v = ch.mood.b = 1; waveOn = 0; if (ch.wave.v !== ch.wave.b) to('wave', farEdge(), 300); to('crest', 0, 260); setGold(true); if (walk) walkTo(closeFor(M()), 320); }   // (a skipped change: it is simply done)
    if (p === 'turn' || p === 'spin') ch.kick.late = false;
  }
  /**
   * THE RING STAYS round a country that is small on the page (camera.js#WIDE `ring`: its longer side), or as thin as a thread (its shorter side: Gambia; if it is longer than the ring is wide, the ring is drawn round all of it): from its landing through the fall and while its question stands, still; it goes at the reveal. `ringed` = the ring that is on now (true: the landing's
   * own), else null. Its middle: the outline's, on the page of the question
   */
  const rings = new WeakMap(); let ringed = null;
  function ringOf(m) {
    if (!wider || S().only) return null; const p = poseFor(m); if (!rings.has(p)) { const B = outlineOn(m.head, p, view), long = B ? Math.max(B[1] - B[0], B[3] - B[2]) : 0, g = B && (long < sizes.ring.long || Math.min(B[1] - B[0], B[3] - B[2]) < sizes.ring.short) && ground(p, (B[0] + B[1]) / 2, (B[2] + B[3]) / 2, view.w, view.h); rings.set(p, g ? { v: g, wide: long < sizes.ring.long ? 0 : Math.round(long + 18), c: m.head.c, up: tall(m.head.r, m.head.rings.length) / 2 } : null); } return rings.get(p);
  }
  function ringFrame(P, u) { if (!ringed || ringed === true || run.q || !['drop', 'ask', 'q', 'held'].includes(P)) return; const k = P === 'drop' ? smooth(u) : 1, up_ = 1 + ringed.up * ch.lift.v; hud.ring(spot([0, 1, 2].map(i => lerp(ringed.c[i], ringed.v[i], k) * up_), eyeOf(pose), pose, view.w, view.h), ringed.wide); }
  // ---- YOUR FINGERS MOVE THE GLOBE (hand.js): while a COUNTRY question is open for this phone: until its answer or the end of its clock; in a match until the question closes (one may look around while he waits). Then the globe goes back to where the names were planned
  const looking = () => !run.leg && !run.q && (run.phase === 'q' || (live && run.phase === 'held' && !run.told && looks)); let ringOnNow = false, ringW = 0;
  function byHand(t) {
    const P = run.phase, on = looking() && (hand.on || !walk || hand.waits()); if (P === 'ask' && !run.q && !run.leg) limOf(M()); if (on !== hand.on) { F.on = false; if (on) { walk = null; hand.open(limOf(M()), pose); } else hand.close(live ? t : Math.min(t, run.at)); }      // (a finger that lies there is no tap any more, whenever it is lifted)
    if (live && run.told) hand.due(run.pace.due, t); const p = hand.frame(t); if (p) pose = p; const B = hand.box(), O = B && outlineOn(M().head, pose, view);
    if (O) { const w = O[1] - O[0], h_ = O[3] - O[2], long = Math.max(w, h_), was = ringOnNow; ringOnNow = ringNow(long, Math.min(w, h_), was, sizes.ring); show.tiny = smallness(long, Math.min(w, h_), sizes.ring); if (ringOnNow && !was) ringW = ringWide(long); if (ringOnNow || was || hud.ringing()) hud.ringOn([(B[0] + B[1]) / 2, (B[2] + B[3]) / 2], ringW, ringOnNow); }
    if (hand.away && !['q', 'held'].includes(P)) { if (P === 'tell') pose = { ...poseFor(M()) }; hand.reset(); show.tiny = 0; } if (ringOnNow && !hand.away) { ringOnNow = false; hud.ring(null); }
  }
  /** STUDY: the wave that turns the planet to gold, in `ms`, from `wait` on */
  function goldIn(ms, wait = 0) { const r = M().head.r * (wait ? 1 : 0.06), e = farEdge(closeFor(M())); waveOn = now() + wait; to('fill', 0, ms * 0.7, { ease: u => clamp(u) }); to('half', 1, ms * 0.8, { wait }); to('mood', 1, 0); to('crest', 1, 200, { wait, from: 0 }); to('wave', e, ms, { wait, from: r * 0.45, ease: grow(r * 0.45, e) }); }
  /** `straight`: what a tap skips is simply done, and the camera comes the rest of the way while the choices rise, slowing (stop.js#hurry) */
  function rush() {
    const p = hurry(run, now()), Y = SY(); if (!p) return null; snd.quiet(); if (ZZ()) { ZZ().rush(); began(p); return p; } if (Y) { to('nk', 1, 300, { from: G.stop() === M() ? null : 0 }); hud.coming(null); clearPick(); to('mood', 0); to('half', 0, 200); to('crest', 0, 100); } else snd.play('look'); hud.ring(null); swap(M()); for (const k of ['pale', 'burst', 'race', 'wave']) to(k, 0); to('fill', 1); to('limeK', 0, 200); waveOn = 0; to('lift', 1, calm ? 200 : 300, { ease: spring });
    to('kick', 0, 420, { wait: 260, from: 0 }); ch.kick.a = 1; ch.kick.v = 0; ch.kick.late = true; dest = askFor(M()); walkTo(dest, LONG.ask); if (walk) walk.e = outCubic; if (Y && run.q) to('wave', farEdge(dest), 0); began(p); if (Y && run.q) { walkTo(dest, LONG.ask); if (walk) walk.e = outCubic; } else if (Y) setGold(false); return p;
  }
  /** while a question is on: what the next moves need is worked out now, never in a moving picture (one thing a question) */
  function ahead() { autoAt = now() + 900 + (run.i * 131 + run.q * 277 + run.j * 191) % 500; if (ZZ()) return; const n = run.stops[run.i + (run.leg ? 9 : 1)]; if (n && GL.has(n.key)) { (run.q ? closeFor : poseFor)(GL.get(n.key)); if (hand && run.q && !run.leg) limOf(GL.get(n.key)); } if (run.q || run.leg) for (const x of run.stops) if (x && x.name) world.home(x.name); const x = run.stops[run.leg ? 5 + run.j : run.i], id = x && x.name && idOf(x.name); if (id) G.outside([id]); }      // (… and where the countries lie, for the end's globe: a big one takes a slow phone more than a frame)
  const setGold = on => { if (golden === on) return; golden = on; hud.gold(on); if (o.onGold) o.onGold(on, look); };

  // ---- AMERICA (america.js holds the map's own show; here: the camera, the panel, the shared channels)
  /**
   * THE PIECES (the big map, Alaska, Hawaii, the Northeast): each has a channel of its own, 0 … 1. All of them while the states are found and told; while a capital is asked + told only the one its state stands on
   * (table.js#placeOf: the eight small ones on the Northeast's, never on the big map too). On the way from one to the next the whole map comes in once, and the others are gone before the question stands
   */
  const PIECES = ['main', 'ak', 'hi', 'ne'], pieceOf = r => placeOf(A.L, usa.info, stateNow(r).key).sheet, sees = { main: 1, ak: 1, hi: 1, ne: 1 };
  function pieces(only, ms = 0) { for (const k of PIECES) to(`see_${k}`, only && k !== only ? 0 : 1, ms); }
  function hopPieces(only, ms) {
    for (const k of PIECES) { const v = ch[`see_${k}`].v; if (k === only || calm) to(`see_${k}`, k === only ? 1 : 0, calm ? ms : ms * 0.4); else to(`see_${k}`, 0, ms, { wait: -1, from: 1, ease: u => (u < 0.3 ? (1 - v) * (1 - smooth(u / 0.3)) : u < 0.45 ? 0 : smooth((u - 0.45) / 0.5)) }); }
  }
  /** the flight from the globe to the flat map → where the camera is, u = 0 … 1 */
  function flight(dest) {
    const at = dirOf(pose.lon, pose.lat), to_ = dirOf(AT.lon, AT.lat), ang = between(at, to_), from = { ...pose }, up = { ...space, dist: Math.min(space.dist, 5.6), lon: AT.lon, lat: AT.lat }, ax = Math.sin(ang) || 1, q = {}, m = {};
    return t => { mix(from, up, easy(t / 0.52), m); mix({ ...m }, dest, easy((t - 0.34) / 0.66), q); const e = easy(t / 0.6), v = ang > 1e-3 ? [0, 1, 2].map(i => (at[i] * Math.sin((1 - e) * ang) + to_[i] * Math.sin(e * ang)) / ax) : to_, l = lonLat(v), z = easy((t - 0.34) / 0.66); q.lon = l[0]; q.lat = l[1]; q.px = dest.px * z; q.py = dest.py * z; return q; };
  }
  /** the wave that turns America to gold · a told capital: its name, the burst (right) or the pool of colour (missed) */
  const goldRoll = (wait, ms) => { waveOn = now() + wait; to('half', 1, 900, { wait }); to('mood', 1, 0); to('crest', 1, 300, { wait, from: 0 }); to('wave', A.edge, ms, { wait, from: 0.05, ease: grow(0.05, A.edge) }); };
  function toldCity(capital) {
    to('race', 1, 640, { from: 0, ease: u => clamp(u) }); hud.tag('city', capital, 'capital', run.ok ? '' : 'here'); hud.wait('city', calm ? 0 : 520);
    if (run.ok) { to('burst', 1, 480, { wait: 560, from: 0 }); to('limeK', 1, 0); to('lime', 0.9, 1100, { wait: 760, from: 0.02, ease: grow(0.02, 0.9) }); limeOn = now() + 760; to('kick', 0, 600, { wait: 940, from: 0 }); } else { to('burst', POOL, 460, { wait: 520, from: 0 }); if (!run.late) hud.tag('wrong', askOf(run).choices[run.pick], 'your pick'); }
  }
  function america(p) {
    if (p === 'fly') {
      pieces(null); hud.mode('run'); hud.quiet(); hud.marks(run); hud.tagsOff(); hud.coming(run, 'Now America'); setTimeout(() => { if (run.phase === 'fly') setGold(false); }, 260); clearPick(); walk = null; A.begin(run); dest = A.L.pose; T = { spin: flight(dest) };
      to('lift', 0, 260); to('mood', 0, 620); to('half', 0, 620); to('crest', 0, 200); to('limeK', 0, 300); to('kick', 0, 100); to('burst', 0); to('race', 0); waveOn = 0; to('flat', 1, 1500, { wait: 900, from: 0, ease: u => clamp(u) }); to('ne', 1, 560, { wait: 1850, from: 0 });
      if (calm) fade(() => { G.use(null); pose = { ...dest }; });
    } else if (p === 'fask') { pieces(null); G.use(null); T = null; pose = { ...A.L.pose }; ch.flat.v = ch.flat.b = 1; ch.ne.v = ch.ne.b = 1; hud.coming(null); hud.find(run); hud.marks(run); hud.opens(true); hud.over(true); setGold(false); for (const s of run.states) had('s', s.key); }
    else if (p === 'find') { autoAt = now() + 1000; hud.marks(run); }
    else if (p === 'fheld') { if (run.find.late) A.placed(run); A.ahead(run); T2.clear(); T2.shut(); aim = null; A.hover(null); box(false); hud.opens(false); hud.sealed(run); hud.clock(run, now()); }
    else if (p === 'show') A.show(run);
    else if (p === 'gold') { A.gold(run); hud.between(); hud.marks(run); goldRoll(200, LONG.gold - 350); }
    else if (p === 'hop') { if (way_) { unlens(); pose = { ...A.L.pose }; }
      goldDone(); hud.over(false); hud.marks(run); hud.tagsOff(); hud.between(); to('limeK', 0, 200); to('burst', 0); to('race', 0); const ms = longOf(run); A.hop(run, ms); hopPieces(pieceOf(run), ms); walkTo(leanPose(A.L, usa.info, stateNow(run).key), (run.j ? ms : ms * 0.5) + LONG.ask - 20, run.j ? 0 : ms * 0.5);
    } else if (p === 'ask') { goldDone(); hud.ask(run); hud.marks(run); A.land(run); }
    else if (p === 'q') { ahead(); pieces(pieceOf(run)); if (walk) { pose = { ...walk.b }; walk = null; } }
    else if (p === 'held') { hud.locked(run, live && run.pick >= 0); hud.clock(run, now()); }
    else if (p === 'tell') {
      hud.told(run); hud.marks(run); A.tell(run); toldCity(stateNow(run).capital);
    }
  }
  function goldDone() { ch.mood.v = ch.mood.b = 1; if (ch.half.b !== 1) to('half', 1, 260); waveOn = 0; if (ch.wave.v !== ch.wave.b || ch.wave.b !== A.edge) to('wave', A.edge, 260); if (ch.crest.b) to('crest', 0, 260); setGold(true); }

  // ---- THE END (end-view.js: the numbers + the words, end.js: the page): the globe behind the score, in one calm move from the last question; the right countries lit, the missed ones an outline; a tapped box turns it to its country
  let E = null, face = null, litFrom = 0, sailing = null, told = null; const edgeOf = new Float32Array(256);
  const homeAt = q => { const H = q && world.home(q.name); return H && H.at; }, edge = () => hud.last.at.edge, over_ = () => hud.last.at.top;
  const endPose = () => { face ||= faceOf(E.list.filter((q, i) => E.rows[0][i]).map(homeAt).filter(Boolean), homeAt(E.list[0]), view, edge(), over_()); return globePose(view, edge(), ...face); };
  /** from `a` to `b` in one move, the farther the longer; `late`: the turn itself begins a little after the rise (the flat map folds first) */
  function sail(a, b, ms, late = 0) {
    if (calm) { sailing = null; fade(() => { if (G.stop()) G.use(null); pose = { ...b }; }); return; } const way = between(dirOf(a.lon, a.lat), dirOf(b.lon, b.lat)), q = {}, h_ = {};
    sailing = { at: now(), ms: ms + way * 430, f: u => { glide(a, b, easy(u), q); if (late) { glide(a, b, easy((u - late) / (1 - late)), h_); q.lon = h_.lon; q.lat = h_.lat; } return q; } };
  }
  /** a box is chosen (row, its number) or let go (−1) */
  function tellBox(row, i) {
    if (!G) return; if (ZZ()) { Z.tellBox(row, i); return; }      // (its words stand; the globe goes there as it comes: fit)
    hud.tag('name', null); hud.ring(null); const name = row >= 0 && countryOfBox(E, row, i), H = name && world.home(name); if (!H) { told = null; return; }
    const to_ = turnTo(view, edge(), H.at, over_() / 2), B = sizeOn(H.points, to_, view), tiny = !!B && Math.min(B.w, B.h) < TINY && Math.max(B.w, B.h) < TINY * 1.8, same = told && told.name === name; told = { id: idOf(name), name, tiny, done: false, xy: B && [B.x, B.y], B, pose: to_ };
    if (!same || sailing) sail({ ...pose }, to_, 420); told.at = now() + (sailing ? sailing.ms - 160 : 180);
  }
  /** … the globe is there: its name beside it, a ring round a small one */
  function named() {
    told.done = true; if (!told.B) return; let at = null, px = 0; for (px of [30, 25, 21]) { const [w, h_] = hud.sizeOf('name', told.name, '', px); at = nameBeside(told.B, w, h_, view, over_(), told.tiny ? 32 : 0); if (!at[2] || told.B.w > w + 16) break; }
    hud.tag('name', told.name, '', at[2] && glowOf[told.id] > 0.5 ? 'land' : '', px); hud.wait('name', 0); hud.place('name', at, view.w); hud.ring(told.tiny ? told.xy : null);
  }
  /** the missed ones: which side of their outline is outside, which of them are too narrow for a wide one */
  let edges = null;
  function endLights(t, dt) {
    if (!edges) { const R = radiusOf(view.w, edge()); G.outside(E.list.map(q => idOf(q.name)).filter((id, i) => id && !E.rows[0][i])); edges = E.list.map(q => { const H = q.name && world.home(q.name); return H && breadthOf(H.points, H.at) * R < NARROW ? EDGE.thin : EDGE.wide; }); }
    let any = false; const on = t >= litFrom, k = calm ? 1 : 1 - Math.exp(-dt / 0.17); for (let i = 1; i < 256; i++) {
      const n = E.list.findIndex(q => q.name && idOf(q.name) === i), mine = !!told && told.id === i, full = n >= 0 && on && E.rows[0][n] ? 1 : 0, thin = n >= 0 && on && !full ? (mine ? (edges[n] === EDGE.thin ? EDGE.toldThin : EDGE.told) : edges[n]) / 5 : 0;      // (SOLID = right, always; a missed one is an outline, the tapped one the widest)
      if (!full && !thin && !glowOf[i] && !edgeOf[i]) continue;
      for (const [L, to_, c] of [[glowOf, full, 0], [edgeOf, thin, 3]]) { L[i] += (to_ - L[i]) * k; if (Math.abs(to_ - L[i]) < 0.004) L[i] = to_; const v = Math.round(L[i] * 255); if (G.palette[i * 4 + c] !== v) { G.palette[i * 4 + c] = v; any = true; } }
    }
    if (any) G.paint();
  }
  function leaveEnd() { E = face = sailing = told = edges = null; edgeOf.fill(0); if (!G) return; let any = false; for (let i = 0; i < 256; i++) if (G.palette[i * 4 + 3]) { G.palette[i * 4 + 3] = 0; any = true; } if (any) G.paint(); }

  /** A MISS: how long the wrong pick has the page to itself (ms), then the right country stands up · how far the answer's colour reaches round a missed capital (0 … 1: its whole country) */
  const HERE = 400, POOL = 0.30; let soft = 1, waveOn = 0, limeOn = 0, rise = 0, flashed = 0;
  const swap = m => { if (G.stop() === m) return; G.use(m); };
  function clearPick() { let any = false; for (let i = 0; i < 256; i++) { if (G.palette[i * 4 + 2] || G.palette[i * 4 + 1]) { G.palette[i * 4 + 2] = G.palette[i * 4 + 1] = 0; any = true; } } if (any) G.paint(); flashed = 0; rise = 0; }
  function wrongCountry() {
    if (run.late || !names || !names.out) return false; const k = names.wrong.indexOf(askOf(run).choices[run.pick]), p = names.out.picks[k]; if (!p) return false;      // (it is not in the picture: a red piece at the edge, without a name, would say nothing)
    flashed = idOf(names.wrong[k]); G.palette[flashed * 4 + 2] = 255; G.paint(); to('flash', 0, 380, { from: 1 }); hud.tag('pick', names.wrong[k], 'your pick'); return true;
  }

  // ---- THE NAMES OF A COUNTRY'S REVEAL (names.js): every place is worked out while its question is on, a piece a frame; the reveal only shows them
  let names = null;
  function begin() {
    const s = S(), m = M(); s.name ||= world.countryOf(m.head.id).name; const wrong = s.asks[0].choices.filter(n => n !== s.name), sized = (k, n, line, id, at) => { const [w, h_] = hud.sizeOf(k, n, line, k === 'name' ? hud.nameSizes(n)[0] : 0); return { id, name: n, w, h: h_, at }; };
    const at = poseFor(m), eye = eyeOf(at), up = tall(m.head.r, m.head.rings.length), page = (p, k = 1) => (p[0] * eye.C[0] + p[1] * eye.C[1] + p[2] * eye.C[2] < 1.002 ? null : spot(p.map(v => v * k), eye, at, view.w, view.h)), pageOf = c => c && page(dirOf(c.lon * D2R, c.lat * D2R));      // (the camera as it will stand, wherever it is now)
    names = { key: s.key, own: m.head.id, wrong, out: null, set: 0, job: (function* () {
      const own = sized('name', s.name, '', m.head.id, page(m.head.label, 1 + up)); own.sizes = hud.nameSizes(s.name).map(px => { const [w, h_] = hud.sizeOf('name', s.name, '', px); return { px, w, h: h_ }; }); yield; const picks = []; for (const n of wrong) { const c = world.country(n); picks.push(sized('pick', n, 'your pick', c.id, pageOf(c))); yield; }
      const seen = new Map(), land = id => { if (!seen.has(id)) { const c = world.countryOf(id); seen.set(id, c && { name: c.name, un: c.un, at: pageOf(c) }); } return seen.get(id); }, next = run.stops.slice(run.i + 1).map(q => idOf(q.name)).filter(Boolean), Y = SY();      // (a run judged elsewhere: nobody here knows what comes; the judge deals no country a map has named)
      names.out = yield* plan({ pose: at, view, head: m.head, who: m.who, up, own, picks, wrong: wrong.map(idOf), next: m.head.hood.map(q => q[0]), never: Y ? Y.hush() : next, first: Y && Y.wonIds(), land, wide: t => hud.wide(t), keep: o.keep ? o.keep() : [], aside: !!o.aside, far: wider ? world.at : null, spot: (x, y) => { const g = ground(at, x, y, view.w, view.h); return g && lonLat(g).map(v => v / D2R); } });
      for (let i = 0; i < 4; i++) { hud.nearSet(i, names.out.near[i]); yield; }
    })() };
  }
  /** the wrong pick's one flash · the right country rises: with its light, a little over its height and back */
  function missed(t) {
    if (flashed) { const v = Math.round(255 * ch.flash.v); if (G.palette[flashed * 4 + 1] !== v) { G.palette[flashed * 4 + 1] = v; G.paint(); } }
    if (rise && t >= rise) { rise = 0; to('lift', 1, 520, { ease: spring }); to('kick', 0, 900, { from: 1 }); }
  }
  /** a few pieces of it (at the reveal: the rest) */
  function think(n) { while (n-- > 0 && names.job) if (names.job.next().done) names.job = null; }
  function toNames() {
    if (!names || names.key !== S().key) begin(); think(1e9); if (SY() && run.ok) { hud.nearOn(-1); return; } const k = run.ok || run.late ? 0 : names.wrong.indexOf(askOf(run).choices[run.pick]) + 1; hud.nearOn(k); to('names', 1, 250, { wait: run.ok ? 350 : 900, from: 0 });
  }
  /** reduced motion: a short fade, the camera cut behind it */
  function fade(then) { canvas.style.transition = 'opacity 150ms linear'; canvas.style.opacity = '0'; cut = now() + 170; cutDo = then; }
  let cutDo = null;

  // ---- the finger: on the opener it turns the globe; a flick starts the run · on the map of America it finds a state (what it means is lit while it is down) · a tap skips a reveal
  const F = { on: false, id: 0, x: 0, y: 0, t: 0, vx: 0, vy: 0, far: 0 }, T2 = createFingers();
  let LK = 1, LX = 0, LY = 0, aim = null;      // (THE LENS: how near, round which place of the page · the state under the finger that aims)
  /** the lens + the box shut, every finger forgotten, at once */
  function unlens() { T2.clear(); T2.shut(); LK = T2.near = 1; aim = null; BX.clear(); way_ = null; if (A && A.L) { A.live = A.L; A.close = A.open = A.eight = 0; A.pane = null; hud.box(A.L.frame, 0, false); A.hover(null); } }
  /**
   * THE NORTHEAST'S BOX (finger.js#createBox says whether it is open): it grows from where its sheet + its frame stand NOW to the whole room over the panel, and back; the camera goes with it, nothing is laid out again. `way_`
   * = the way it is on: from → to, each { pt, tilt, at: where the sheet's middle stands, F: its frame, close: how far the lens was open, open }. The box open to find states has the lens too, over its own sheet (THE ZOOM IN IT): it goes with the box
   */
  const BX = createBox(calm); let way_ = null;
  function box(on) {
    if (!A || !(on ? BX.open(now()) : BX.shut(now()))) return; const L = A.L, f = view.h / 2 / Math.tan(pose.fov / 2), here = { pt: f / pose.dist, tilt: pose.tilt, at: project({ ...L, pose, eye: eyeOf(pose) }, heartOf(L, usa.info)), F: A.pane || L.frame, close: A.close, open: A.open };
    T2.shut(); LK = T2.near = 1; aim = null; A.hover(null); way_ = { a: here, b: on ? { ...L.open.stand, F: L.open.frame, close: 0, open: 1 } : { pt: L.pt, tilt: LEAN, at: project(L, heartOf(L, usa.info)), F: L.frame, close: 0, open: 0 } }; hud.over(true);
  }
  function boxFrame(t) {
    if (!way_) return; const { a, b } = way_, u = BX.leg(t), e = smooth(u), L = A.L; if (u < 1 || A.open !== b.open) {
      const s = { pt: lerp(a.pt, b.pt, e), tilt: lerp(a.tilt, b.tilt, e), at: [0, 1].map(i => lerp(a.at[i], b.at[i], e)) }; A.live = u >= 1 ? (BX.on ? L.open : L) : over(L, heartOf(L, usa.info), s); A.close = lerp(a.close, 0, e); A.open = u >= 1 ? b.open : lerp(a.open, b.open, e);
      A.pane = Object.fromEntries(['x', 'y', 'w', 'h'].map(k => [k, lerp(a.F[k], b.F[k], e)])); pose = { ...A.live.pose }; hud.box(A.pane, A.open, BX.ready(t));
    } if (u >= 1 && !BX.on) { way_ = null; A.pane = null; }
  }
  let boxed = null;      // (the finger on the end's boxes)
  const zoomed = t => !!way_ && BX.ready(t) && A.open === 1;      // (the box stands open: the lens may come in it)
  const finding = () => run && run.phase === 'find' && A, big = () => LK > 1.001 || T2.open || !!T2.pinch, small = key => !!key && !!usa.info.states[key].ne;
  /** which state a place of the page means: in the open box · on the big map, never in the small box (a finger there opens it) */
  const under = (x, y) => (y > view.bottom + 6 || y < view.top - 4 ? null : way_ ? (BX.ready(now()) && within(A.L.open.frame, x, y) ? pick(A.live, usa.info, A.lines, x, y, 'ne') : null) : big() && (T2.open || (T2.aim && T2.aim.main)) ? pick(A.live, usa.info, A.lines, x, y, 'main') : within(A.L.frame, x, y, 2) ? null : pick(A.L, usa.info, A.lines, x, y));
  const aimed = () => { const q = finding() && T2.aim ? under(T2.aim.x, T2.aim.y) : null; if (q && T2.aim) T2.aim.met = true; if (q !== aim) { aim = q; A.hover(q); } };
  /** … and what it would PLACE there: one of the eight only in the open box; on the big map such a finger opens it */
  const meant_ = () => (way_ || !small(aim) ? aim : null);
  /**
   * AN ANSWER TAPPED WHILE ANOTHER FINGER RESTS ON THE GLOBE: the browser sends no click for a second finger. So a press on an answer that had company is taken here, when it is lifted on the same button (a click that comes after all says the same thing again)
   * — a TAP only: short, on its place, and no other finger moving meanwhile. A swipe, a long hold or a pinch that ends on a button is no answer of ours; what the browser itself calls a click still is
   */
  let flicked = -1e9;      // (Chrome swallows the click of a tap that comes right after a flick, over the globe and over the map of the states; such a press is taken at its lift too)
  const STILL = 12, SHORT = 600, touching = new Map() /* id → where it is, and where it was as the last answer was pressed */, pressed = new Map(), choiceAt = (x, y) => { const q = document.elementFromPoint(x, y); return q && q.closest('.bl-choice'); };
  function press(e, btn) { if (e.isPrimary) { touching.clear(); pressed.clear(); if (hand) hand.forget(); } touching.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }); if (btn && btn.matches('.bl-choice')) { pressed.set(e.pointerId, { btn, x: e.clientX, y: e.clientY, at: e.timeStamp, far: 0, two: e.timeStamp - flicked < 400 }); for (const f of touching.values()) { f.x0 = f.x; f.y0 = f.y; } } if (touching.size > 1) for (const p of pressed.values()) p.two = true; }
  function moved(e) {
    const p = pressed.get(e.pointerId), f = touching.get(e.pointerId); if (p) p.far = Math.max(p.far, Math.hypot(e.clientX - p.x, e.clientY - p.y)); if (!f) return;
    f.x = e.clientX; f.y = e.clientY; if (Math.hypot(f.x - f.x0, f.y - f.y0) > STILL) for (const [id, q] of pressed) if (id !== e.pointerId) q.busy = true;      // (a finger that dragged before and rests now has its place from the press on)
  }
  function let_(e) { if (e.type === 'pointerup') moved(e); touching.delete(e.pointerId); const p = pressed.get(e.pointerId); if (!p || p.far >= STILL) flicked = e.timeStamp; pressed.delete(e.pointerId); if (p && p.two && !p.busy && p.far < STILL && e.timeStamp - p.at < SHORT && e.type === 'pointerup' && !p.btn.disabled && choiceAt(e.clientX, e.clientY) === p.btn) say([...hud.panel.querySelectorAll('.bl-choice')].indexOf(p.btn)); }
  /** does this touch take the globe? On its free part; one that begins at the page's side edge is the phone's own */
  const grabs = e => !!hand && !run.leg && run.phase !== 'open' && run.phase !== 'end' && e.clientY > view.top && e.clientY < view.bottom && (e.pointerType === 'mouse' ? e.button === 0 : e.clientX >= SIDE && e.clientX <= view.w - SIDE);
  const down = e => {
    if (e.target.closest('.bl-lab')) return; const btn = e.target.closest('button, a'); press(e, btn); if (run.phase === 'end' && !btn && hud.last.land()) return;      // (the boxes are still filling: the first tap shows all)
    if (run.phase === 'end' && !SY() && !btn && e.isPrimary && hud.last.down(e.clientX, e.clientY)) { boxed = e.pointerId; return; } if (!G) return;
    if (finding()) { const x = e.clientX, y = e.clientY; if (T2.down(e.pointerId, x, y, now(), btn || y > view.bottom + 6 ? 'off' : way_ ? (BX.ready(now()) ? 'sheet' : 'off') : T2.open ? 'map' : within(A.L.frame, x, y, 4) ? 'box' : y < A.L.frame.y - 4 ? 'map' : 'side', e.isPrimary, !way_ && !T2.open && LK < 1.02 ? A.L.spot : null)) { snd.play('tap'); box(true); } aimed(); return; }
    if (btn) return; if (grabs(e)) hand.down(e.pointerId, e.clientX, e.clientY, now()); if (hand && looking()) return;      // (while the question is open a touch is never a tap; in STUDY a finger ends the camera's own last move)
    F.on = true; F.id = e.pointerId; F.x = F.x0 = e.clientX; F.y = F.y0 = e.clientY; F.t = e.timeStamp; F.vx = F.vy = F.far = 0;
  };
  const move = e => {
    moved(e); if (e.pointerId === boxed) { hud.last.move(e.clientX, e.clientY); return; }
    if (finding()) { T2.move(e.pointerId, e.clientX, e.clientY); aimed(); return; }
    if (hand) { if (e.pointerType === 'mouse' && !e.buttons) hand.up(e.pointerId, now()); else hand.move(e.pointerId, e.clientX, e.clientY, now()); }
    if (!F.on || e.pointerId !== F.id) return; const dx = e.clientX - F.x, dy = e.clientY - F.y, dt = Math.max(1, e.timeStamp - F.t); F.x = e.clientX; F.y = e.clientY; F.t = e.timeStamp; F.far = Math.max(F.far, Math.hypot(e.clientX - F.x0, e.clientY - F.y0)); F.vx += (dx / dt - F.vx) * 0.5; F.vy += (dy / dt - F.vy) * 0.5;
    if (run.phase === 'open' || (run.phase === 'end' && !SY() && !ZZ())) { const k = 1 / (run.phase === 'end' ? radiusOf(view.w, edge()) : Math.min(view.w * 0.44, view.h * 0.245)); if (run.phase === 'end') { if (F.far > 12) hud.last.clear(); if (told) return; sailing = null; } pose.lon -= dx * k; pose.lat = clamp(pose.lat + dy * k, -1.1, 1.1); }
  };
  const up = e => { let_(e); if (hand) hand.up(e.pointerId, now(), e.type === 'pointerup');
    if (e.pointerId === boxed) { boxed = null; hud.last.up(e.clientX, e.clientY, e.type === 'pointerup'); return; }
    const ok = e.type === 'pointerup'; if (finding()) {
      const key = aim, met = T2.aim && T2.aim.met, near_ = T2.open || (T2.aim && now() - T2.aim.since > REST), meant = T2.up(e.pointerId, ok); aimed(); if (!meant) return;
      if (way_) { if (key) put(key); else if (!met && BX.ready(now()) && within(A.L.open.frame, e.clientX, e.clientY)) { snd.play('tap'); if (near_) T2.shut(); else box(false); } } else if (small(key)) { snd.play('tap'); box(true); } else if (key) put(key); return;      // (open sea, touched and left: the zoom shuts, then the box)
    } T2.up(e.pointerId, false);
    if (!F.on || e.pointerId !== F.id) return; F.on = false; const quick = e.timeStamp - F.t < 90;
    if (run.phase === 'open' && quick && F.far > 24 && Math.abs(F.vx) > 0.55 && Math.abs(F.vx) > Math.abs(F.vy) * 0.8) { go(F.vx > 0 ? -1 : 1); return; }
    if (F.far < 12 && ok) { if (run.phase === 'end') { if (SY()) SY().point(e.clientX, e.clientY); else hud.last.clear(); } else skipNow(); }
  };
  function put(key) { const did = tapState(run, key, now()); if (did) { snd.play(did === 'lift' ? 'unplace' : 'place'); A.placed(run); hud.found(run); T2.shut(); BX.did(did, now()); if (o.onPut) o.onPut(run.find.put); } return did; }
  function skipNow() { if (now() - run.at >= SKIP_AFTER) tapOn = false; const Y = SY(), p = skip(run, now(), ready); if (!p && Y && Y.tap()) return true; if (!p && o.straight) return !!rush(); if (p) { if (p === 'all') A.showAll(run); else snd.quiet(); began(p); } return !!p; }
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  const roll = e => { if (!hand || !hand.on || e.clientY <= view.top || e.clientY >= view.bottom) return; e.preventDefault(); hand.wheel(e.clientX, e.clientY, Math.exp(clamp(e.deltaY * (e.deltaMode ? 24 : 1), -120, 120) * (e.ctrlKey ? 0.01 : 0.0022)), now()); }; el.addEventListener('wheel', roll, { passive: false });
  // (Safari's own page zoom never starts: two fingers are the map's)
  const never = e => e.preventDefault(), two = e => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, NO = ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']; for (const n of NO) document.addEventListener(n, never, { passive: false }); for (const n of ['touchstart', 'touchmove']) document.addEventListener(n, two, { passive: false });
  const key = e => { if (e.target.closest && e.target.closest('button, a, input')) { if (!/^[1-5]$/.test(e.key)) return; } if (/^[1-5]$/.test(e.key)) { const i = Number(e.key) - 1; if (run.phase === 'find') { if (choose(run, i, now())) { hud.found(run); BX.stay(); } } else say(i); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (run.phase === 'open') go(1); else skipNow(); } };
  addEventListener('keydown', key);

  // ---- the size: read once, by the observer (never in a frame)
  const tellTag = () => !run.ok && !run.late;
  function fit() {
    const w = el.clientWidth, H = el.clientHeight; if (!w || !H) return; poses.clear(); asks.clear(); lims.clear(); rests.clear(); if (hand) hand.reset(); hud.resized(); const top = hud.head.offsetTop + hud.head.offsetHeight; view = { w, h: H, top, bottom: footOf(top) }; hud.last.fit(w, H); if (live || hand) hud.sayAt(H - view.bottom); unlens(); G.resize(w, H, devicePixelRatio || 1);
    space = spacePose(w, H, pose ? pose.lon : 0.35, pose ? pose.lat : 0.24); opener = openPose(w, H, space.lon, space.lat, hud.room()); if (!pose) pose = { ...opener }; if (facing) opener = { ...opener, lon: facing.L.lon, lat: facing.L.lat }; if (A) A.fit(view);
    if (!run) return; const P = run.phase; if (ZZ() && P !== 'open' && A) { ZZ().fit(); return; }
    const Y = SY(), at_ = Y && Y.fit(); if (P === 'open') pose = { ...opener }; else if (at_) { walk = null; pose = at_; } else if (E && (P === 'end' || P === 'home')) { face = sailing = null; pose = endPose(); const q = P === 'end' && hud.last.box; if (q) { tellBox(q.row, q.i); if (told) { sailing = null; pose = { ...told.pose }; told.at = 0; } } }
    else if (flatOn()) { if (P !== 'fly' && P !== 'home') { walk = null; pose = { ...(['ask', 'q', 'held', 'tell'].includes(P) ? leanPose(A.L, usa.info, stateNow(run).key) : A.L.pose) }; if (P === 'hop') pose = { ...leanPose(A.L, usa.info, stateNow(run).key) }; } }
    else if (G.stop() && P !== 'spin' && P !== 'look' && P !== 'home') { dest = Y ? askFor(G.stop()) : poseFor(G.stop()); walk = null; if (P === 'drop') T = trip({ ...pose }, dest, { kind: 'hop', space: pose }); else pose = { ...(P === 'turn' || run.q ? closeFor(G.stop()) : dest) }; }
    if (ringed && ringed !== true && !flatOn()) { ringed = ringOf(M()); if (!ringed) hud.ring(null); }
    if (names && !flatOn() && !run.q && ['ask', 'q', 'held', 'tell'].includes(P)) { begin(); if (P === 'tell') { think(1e9); hud.tag('name', S().name, '', names.out.name.on ? 'land' : '', names.out.name.size); hud.nearOn(run.ok || run.late ? 0 : names.wrong.indexOf(askOf(run).choices[run.pick]) + 1); if (tellTag()) wrongCountry(); } }
  }

  // ---- ONE FRAME
  const show = { time: 0, wave: 0, waveW: 0.1, crest: 0, mood: 0, lime: 0, limeK: 0, near: 0, spin: 0, spinSign: 1, axis: [0, 1, 0], lift: 0, fill: 1, burst: 0, race: 0, kick: 0, half: 0, low: null, glowing: 1, hollow: 0, tiny: 0, slide: 0, flat: 0, sky: 0, usa: null };
  /** THE CASINO SPIN: this spin's lights (casino.js). `seen`: on the page, not at the globe's very edge — asked of the trip itself, a twentieth of a second at a time */
  let places = null, rich = null, bulky = false;      // (bulky: this country's landing would fill the page: continent.js#heavy)
  const areaOf = id => (places ||= world.places()).find(p => p.id === id).area;
  const landAt = () => { places ||= world.places(); return rich ||= richOf(places, 1 + space.dist); };
  function lightsOf(m, kind, trip_, own = null) {
    return { at: run.at, ms: longOf(run), n: 0, ...planOf(kind, longOf(run), trip_, m.head.id, askOf(run).choices.map(idOf), `${seed} ${run.i} ${m.key}`, own) };
  }
  /** once while the opening screen stands still: a browser is slow at the first one */
  function rehearse() { for (const kind of ['first', 'hop', 'last']) planOf(kind, 2800, trip({ ...opener }, { ...space, lon: 1.2, lat: 0.4 }, { kind, space, rich: landAt() }), 1, [], kind); }
  function planOf(kind, ms, trip_, goal, choices, name, own = null) {
    places ||= world.places(); const no = SY() && SY().skip(), all = no ? places.filter(p => !no.has(p.id)) : places, at = new Map(), seen = t => { const k = Math.min(ms, Math.round(t / 60) * 60); let f = at.get(k); if (!f) { const p = { ...trip_.spin(k / ms) }, e = eyeOf(p), on = new Set(places.filter(q => { const d = q.v[0] * e.C[0] + q.v[1] * e.C[1] + q.v[2] * e.C[2]; if (d < 1.0 + (Math.hypot(...e.C) - 1) * 0.2) return false; const s = spot(q.v, e, p, view.w, view.h); return s && s[0] > 14 && s[0] < view.w - 14 && s[1] > view.top && s[1] < view.h - 40; }).map(q => q.v)); at.set(k, f = v => on.has(v)); } return f; };
    return spinPlan({ ms, kind, places: all, goal: all.some(p => p.id === goal) ? goal : all[0].id, choices, seen, seed: name, ...own });
  }
  const lit = new Float32Array(256), wash = new Uint8Array(256), flare = new Float32Array(256);
  function casinoLights(t) {
    const C = casino, u = t - C.at, over = u > C.ms + 200 || !['spin', 'look'].includes(run.phase), P = G.palette; colours ||= look.casino.map(rgb); lit.fill(0); flare.fill(0); const white = look.a.paper ? 0 : 0.36;      // (a light's first moment is whiter than the light: its pop)
    if (!over) for (const l of C.lights) { const v = level(l, u); if (v > lit[l.id]) { lit[l.id] = v; wash[l.id] = l.c; flare[l.id] = pop(l, u) * white; } }
    for (let i = 1; i < 256; i++) { const k = 1024 + i * 4, v = lit[i], c = colours[wash[i]]; for (let j = 0; j < 3; j++) P[k + j] = Math.round(v * (c[j] + (1 - c[j]) * flare[i]) * 255); P[k + 3] = Math.round(v * 255); }
    while (C.n < C.ticks.length && C.ticks[C.n] <= u) { const q = C.ticks[C.n++]; if (u - q < 70 && run.phase === 'spin') snd.play('tick', q < C.alone ? 0 : (q - C.alone) / (C.ms - C.alone)); }
    if (over) casino = null; return true;
  }
  function turnLights(t, dt) {
    let any = false; const Y = SY(), own_ = !!Y && !Y.first(), looking = run.phase === 'look' && !own_;
    if (casino) any = casinoLights(t);
    const keep = looking || run.phase === 'drop' ? M().head.id : 0, u = run.phase === 'drop' ? partOf(run, t) : 0, from_ = run.phase === 'open' && facing && !Y ? t - facing.at : -1, beat = looking && !calm ? 0.74 + 0.26 * Math.cos(clamp((t - run.at - 320) / 540) * Math.PI * 2) : 1;      // (it lands and stays; one breath; then the fall)
    for (let i = 1; i < 256; i++) {
      const v = glowOf[i]; let g = v; if (from_ >= 0 && facing.L.ids.has(i)) g = Math.max(faint(facing.L, i, from_, calm), v * Math.exp(-dt / 0.16)); else if (i !== keep) g = v < 0.012 ? 0 : v * Math.exp(-dt / 0.16); else if (looking) g = beat * (bulky ? SOFT * smooth((t - run.at) / SOFT_IN) : 1); else if (u > 0) g = (1 - smooth((u - 0.52) / 0.3) * 0.999) * (own_ ? smooth(u / 0.35) : bulky ? lerp(SOFT, 1, smooth(u / 0.45)) : 1); if (g !== v || G.palette[i * 4] !== Math.round(g * 255)) { glowOf[i] = g < 0.003 ? 0 : g; const b = Math.round(glowOf[i] * 255); if (b !== G.palette[i * 4]) { G.palette[i * 4] = b; any = true; } }
    }
    if (any) G.paint();
  }
  const was = { lon: 0, lat: 0 }; let idle = 0.11;
  function autoplay(t) {
    if (SY() && run.phase === 'tell' && !run.ok && t - run.at > 1600) skipNow();
    if (run.phase === 'q' && t >= autoAt && t - run.at < 7000) { const a = askOf(run), n = run.leg ? run.j + 1 : run.i + run.q, right = o.autoplay === 'right' || (o.autoplay === 'mix' && n % 2 === 0); if (answer(run, right ? a.right : (a.right + 1 + n % 3) % 4, t)) began('held'); }
    if (run.phase === 'find' && t >= autoAt) {
      autoAt = t + 620; const f = run.find; if (placed(run)) { if (lockIn(run, t)) began('fheld'); return; }
      const i = f.cur, good = o.autoplay === 'right' || (o.autoplay === 'mix' && i % 3 !== 1), s = good ? run.states[i].key : usa.info && Object.keys(usa.info.states).find((k, n) => n >= (run.states[i].id + 3) % 40 && !f.put.includes(k) && !run.states.some(q => q.key === k)); A.hover(s); A.hover(null); put(s);
    }
  }
  function frame(t, dt) {
    if (live) match(t); else if (J) { if (landing && landing.ok()) touchdown(t); } else if (want && !stale && start(run, t, ready)) { want = 0; began(run.phase); } if (!live) waiting(t, dt);
    if (cutDo && t >= cut) { const f = cutDo; cutDo = null; f(); requestAnimationFrame(() => { canvas.style.opacity = '1'; }); }
    if (o.autoplay) autoplay(t);
    if (o.still && t - run.last >= 1000 && ['q', 'find'].includes(run.phase)) run.at += t - run.last;      // (solo: a page nobody sees has no clock)
    for (const p of step(run, t, ready, aim && meant_())) began(p);
    const P = run.phase, u = partOf(run, t), usaOn = flatOn(); was.lon = pose.lon; was.lat = pose.lat;
    if (ZZ() && P !== 'open') { /* states-show.js has the camera */ } else if (sailing && (P === 'home' || P === 'end')) { const q = clamp((t - sailing.at) / sailing.ms); pose = { ...sailing.f(q) }; if (q >= 1) { sailing = null; if (G.stop()) G.use(null); } }
    else if (P === 'end' && !SY()) { if (!F.on && !told && !calm) pose.lon += 0.1 * dt; if (!F.on && !told && face) pose.lat += (face[1] - pose.lat) * Math.min(1, dt * 0.5); }
    if (told && !told.done && t >= told.at) named();
    if (P === 'open') { if (T) { const q = clamp((t - T.t) / T.ms); pose = { ...T.spin(q) }; if (q >= 1) { T = null; G.use(null); } } else if (facing) face_(t); else { if (!F.on && !hold) { const sea = calm ? 0 : clamp((24 - landAt()(pose.lon, pose.lat)) / 10); idle += ((calm ? 0.03 : J && want ? 1.5 : 0.11 + 0.75 * smooth(sea)) - idle) * Math.min(1, dt * 2); pose.lon += idle * dt; }      // (over the open Pacific the globe hurries: there is always land to look at)
      if (!F.on) pose.lat += (0.24 - pose.lat) * Math.min(1, dt * 0.5); } }
    else if (!calm && T && P === 'spin') { pose = { ...T.spin(u) }; if (G.stop() && G.stop() !== M() && near < 0.01 && ch.lift.v < 0.01) swap(M()); } else if (!calm && T && P === 'drop') pose = { ...T.drop(u) }; else if (!calm && T && P === 'fly') { pose = { ...T.spin(u) }; if (P === 'fly' && G.stop() && near < 0.01) G.use(null); }
    if (walk && !(P === 'spin' || P === 'fly')) { const w = clamp((t - walk.at) / walk.ms); pose = glide(walk.a, walk.b, (walk.e || easy)(w), {}); if (w >= 1) { pose = { ...walk.b }; walk = null; } }
    if (hand && P !== 'open' && P !== 'end' && !ZZ()) byHand(t);
    settle(t); if (ZZ() && P !== 'open') ZZ().frame(t); missed(t); ringFrame(P, u); if (ch.kick.late && t < ch.kick.at) ch.kick.v = 0;
    if (A && usaOn && !ZZ()) {      // (the lens: while a finger rests on the big map, or as two have opened it)
      if (BX.goes(t, T2.count() > 0)) box(false); if (P === 'show' || (P === 'gold' && BX.on)) { const w = P === 'show' && A.wide(run, t, BX.on); if (w !== BX.on) box(w); } boxFrame(t); if (way_ && T2.aim) aimed();
      const inBox = zoomed(t), k = P === 'find' && (!way_ || inBox) ? T2.want(t, calm) : 1; if ((!way_ || inBox) && (k !== LK || LK > 1)) {
        if (LK < 1.01) { const c = T2.open || T2.pinch ? T2 : T2.aim; if (c) { LX = c.x; LY = c.y; } } LK = calm ? k : LK + (k - LK) * Math.min(1, dt * (T2.pinch ? 24 : 13)); if (Math.abs(LK - k) < 0.004) LK = k; T2.near = LK;
        const base = inBox ? A.L.open : A.L; A.live = LK > 1 ? lens(base, LX, LY, LK) : base; if (!inBox) A.close = smooth((LK - 1) / 0.35); if (P === 'find' || P === 'fheld' || P === 'show') pose = { ...A.live.pose }; aimed(); if (!inBox) hud.over(LK < 1.02 && ['fask', 'find', 'fheld', 'show', 'gold'].includes(P));
      }
      A.eight = P === 'find' ? A.open : Math.max(0, Math.min(A.eight, A.open) - dt * 4); if (P === 'fly' && u > 0.88) hud.over(true);      // (its frame arrives with it)
    }
    soft += ((['fask', 'find', 'fheld', 'show', 'gold'].includes(P) || (P === 'fly' && u > 0.88) ? 0 : 1) - soft) * Math.min(1, dt * 9);
    const dlon = Math.abs(Math.atan2(Math.sin(pose.lon - was.lon), Math.cos(pose.lon - was.lon))), moving = P === 'spin' && T && !calm;
    show.spin = moving ? Math.max(dlon * Math.cos(pose.lat), Math.abs(pose.lat - was.lat)) / 6.2832 * Math.min(2, 0.0167 / Math.max(dt, 0.004)) * 0.4 : 0; { const d = Math.atan2(Math.sin(pose.lon - was.lon), Math.cos(pose.lon - was.lon)); if (Math.abs(d) > 1e-4) show.spinSign = Math.sign(d); } show.casino = !!casino; show.slam = P === 'look' && !calm && !(SY() && !SY().first()) ? (1 - smooth(u / 0.6)) * (bulky ? 0.5 : 1) : 0; if (T && T.axis) show.axis = T.axis;
    if (P === 'end') hud.last.tick(t); if (E && !ZZ() && (P === 'home' || P === 'end')) endLights(t, dt); else if (!usaOn) turnLights(t, dt); show.study = study ? study.frame(t, dt) : 0; if (o.study50 && study) o.study50.frame(t, dt); show.won = study ? (SY() || study).won : null; if (P === 'drop' && u > 0.4 && !golden && SY() && S().only) setGold(true); show.told = E && told ? told.id : 0; show.low = E && (P === 'home' || P === 'end') ? [over_() - 2, over_() - 92] : null;
    const s = G.stop(), r = s ? s.head.r : 0.1; if (s) { const fd = Math.max(poseFor(s).dist, closeFor(s).dist) * 1.25; near = clamp(1 - (Math.log(pose.dist) - Math.log(fd)) / Math.max(0.25, Math.min(1.4, Math.log((T && T.land ? T.up : space).dist * 0.93 / fd)))); near = (P === 'fly' ? near * clamp(1 - u * 4) : smooth(near)) * ch.nk.v; } else near = 0;
    show.time = calm ? 0 : (t - t0) / 1000; show.near = near;
    for (const k of ['wave', 'crest', 'mood', 'lime', 'lift', 'fill', 'burst', 'race', 'kick', 'flat', 'pale', 'half']) show[k] = ch[k].v; if (calm && usaOn) show.flat = ch.flat.b; show.waveW = usaOn ? 0.02 + show.wave * 0.16 : 0.004 + r * 0.05 + show.wave * 0.13 + (P === 'look' ? 0.035 : 0); show.limeK = t < limeOn ? 0 : ch.limeK.v; if (t < waveOn && (P === 'turn' || P === 'gold')) show.wave = -1;
    show.sky = ch.mood.v * (usaOn ? smooth(show.wave / Math.max(0.1, A ? A.edge * 0.8 : 1)) : 1);
    if (P === 'turn' && !golden && t > waveOn && !ZZ()) { const g = ground(pose, view.w * 0.5, view.bottom + 30, view.w, view.h); if (!g || between(g, M().head.c) < show.wave) setGold(true); } if (P === 'gold' && !golden && show.wave > 0.42) setGold(true);
    show.glowing = Math.max(ch.fill.v, ch.burst.v) * clamp(ch.lift.v); show.hollow = ch.fill.v > 0.02 || ch.burst.v > 0 ? 0 : 1; show.slide = P === 'open' ? 0 : 0.1 * smooth(near);
    const Q = P !== 'open' && ZZ(); for (const k in sees) sees[k] = Q ? Q.sees[k] : ch[`see_${k}`].v; if (A && ((usaOn && (P !== 'end' || Q)) || show.flat > 0)) { A.frame(run, t, show); show.usa = { ...A.look, flat: show.flat, ne: ch.ne.v, close: A.close, open: A.open, eight: A.eight, sees, pane: Q ? (Q.pane() ? paneOf(Q.pane()) : null) : ['fask', 'find', 'fheld', 'show', 'gold'].includes(P) && (way_ || LK === 1) ? paneOf(A.pane || A.L.frame) : null, burst: ch.burst.v, race: ch.race.v, kick: ch.kick.v, soft: Q ? Q.soft : soft, glass: Q ? Q.sees.ne : 1 }; } else show.usa = null; if (!show.usa) show.flat = 0;
    snd.frame(run, t, show); if (names && names.job && !usaOn && ['ask', 'q', 'held', 'tell'].includes(P)) think(P === 'tell' ? 1e9 : 2); hud.nearBy(ch.names.v);
    if (mute) return; G.frame(pose, show); if ((['q', 'ask', 'find', 'fask'].includes(P) && !run.free) || (live && !run.told && (P === 'held' || P === 'fheld'))) hud.clock(run, t); if (live) hud.runs(!run.told && ((P === 'held' && !run.late && run.pick >= 0) || (P === 'fheld' && !run.find.late)));
    labels();
  }
  /** the box's frame as the picture's own window (−1 … 1), half a line inside it */
  const paneOf = F_ => [(F_.x + 0.7) / view.w * 2 - 1, 1 - (F_.y + F_.h - 0.7) / view.h * 2, (F_.x + F_.w - 0.7) / view.w * 2 - 1, 1 - (F_.y + 0.7) / view.h * 2];
  function labels() {
    const tg = hud.tags; if (run.phase === 'end') return; if (ZZ() && run.phase !== 'open') { ZZ().labels(); return; } if (flatOn()) { if (A && run.phase !== 'home') A.labels(run, G, view); return; } const s = G.stop(); if (!s) return; const inView = p => p && p[0] > 6 && p[0] < view.w - 6 && p[1] > view.top + 24 && p[1] < view.bottom - 8 ? p : null;
    if (names && names.out) { const P = names.out, k = run.pick >= 0 && !run.q ? names.wrong.indexOf(askOf(run).choices[run.pick]) : -1; if (tg.name.on) hud.place('name', [P.name.x, P.name.y], view.w); if (tg.pick.on) hud.place('pick', P.picks[k] ? [P.picks[k].x, P.picks[k].y] : null, view.w); }
    if (SY()) SY().labels();
    if (tg.city.on) { const a = G.at(placeOfCity(S().capital), 1), w = tg.wrong.on ? inView(G.at(placeOfCity(askOf(run).choices[run.pick]), world.city(askOf(run).choices[run.pick]).code === world.city(S().capital).code ? 1 : 0)) : null, q = apart(a, w), P = toldNames(a, q, tg.city, tg.wrong, !run.ok, view.bottom, view.w); hud.place('city', a, view.w, !P.up, P.city); if (tg.wrong.on) hud.place('wrong', q, view.w, P.up, P.wrong); }
  }

  // ---- the loop
  const tiers = createTiers({ apply: t => { if (G) G.tier(t); }, stutter: true, quiet: () => run && !['spin', 'look', 'drop', 'fly', 'turn', 'gold', 'hop'].includes(run.phase) }), M_ = { on: false, a: new Float32Array(20000), n: 0 };
  let meter = null, prev = 0;
  function loop(ts) {
    raf = requestAnimationFrame(loop); if (hold) { last = 0; return; } const real = last ? ts - last : 16.7; last = ts; if (M_.on && M_.n < M_.a.length) M_.a[M_.n++] = real; if (meter) meter(real);
    const c0 = performance.now(), t = now(), dt = Math.min(0.1, prev ? (t - prev) / 1000 : 0.0167); prev = t;
    if (o.tier == null && real < 1000) { tiers.sample(ts, work); if (++frames % 10 === 0) tiers.tick(ts); }      // (before the picture is drawn: another quality is another size of canvas, and that empties it)
    frame(t, dt); work = performance.now() - c0;
  }
  function fpsBox() {
    const box = h('div.bl-fps', { role: 'status' }, '… FPS'), R = new Float32Array(600); let n = 0, i = 0, at = 0; el.append(box);
    return ms => { R[i] = ms; i = (i + 1) % 600; if (n < 600) n++; const p = performance.now(); if (p - at < 500 || n < 30) return; at = p; const a = [...R.subarray(0, n)], sum = a.reduce((x, y) => x + y, 0), I = G.info(); box.textContent = `${Math.round(1000 * n / sum)} FPS\np95 ${quantile(a, 0.95).toFixed(1)} ms\n>20 ms ${(100 * a.filter(x => x > 20).length / n).toFixed(1)} %\ntier ${I.tier}  ${I.dpr}x`; };
  }
  const ro = new ResizeObserver(() => { if (G) fit(); });
  const lostGl = e => { e.preventDefault(); el.classList.add('is-lost'); }, backGl = () => { el.classList.remove('is-lost'); }, seen = () => { if (!document.hidden && el.classList.contains('is-ready')) el.classList.add('is-seen'); }, hid = () => { seen(); if (document.hidden) { snd.quiet(); away_(); } }, away_ = () => { unlens(); if (hand) hand.end(now(), true); if (finding()) { pose = { ...A.L.pose }; hud.over(true); } };
  canvas.addEventListener('webglcontextlost', lostGl); canvas.addEventListener('webglcontextrestored', backGl); document.addEventListener('visibilitychange', hid); addEventListener('pagehide', away_); addEventListener('blur', away_);

  // (A FINISHED RUN: its end screen alone — no questions, no country's own map, nothing of America. The score and the boxes stand at once, the globe comes behind them)
  if (o.ended) { E = o.ended; run = farRun(now()); run.leg = 1; run.phase = 'end'; hud.end(E, o.endLine ? o.endLine(E) : ''); if (el.clientWidth) hud.last.fit(el.clientWidth, el.clientHeight); hud.mode('end'); }
  const readyP = (async () => {
    for (const w of [700, 800]) document.fonts.load(`${w} 25px 'Saira Condensed'`).catch(() => {});      // (the question's own letters: here long before the first question)
    world = await sure(loadWorld); if (dead) return; try { G = createGlobe(canvas, world, look); } catch (e) { if (!o.ended) el.append(h('p.bl-wait', 'This phone can’t draw the globe (no WebGL).')); throw e; }
    if (o.tier != null) G.tier(o.tier);
    if (o.ended) { E.list.forEach(homeAt); setGold(false); fit(); frame(now(), 0.016); el.classList.add('is-ready'); seen(); ro.observe(el); if (o.fps) meter = fpsBox(); raf = requestAnimationFrame(loop); return; }
    if (o.study) study = o.study.attach({ hud, snd, to, calm, GL, maps, now, gold: setGold, close: closeFor, look: () => look, run: () => run, world: () => world, view: () => view, pose: () => pose, globe: () => G, palette: () => G.palette, stop: () => M(), fetch: key => { const mine = run; sure(() => fetchStop(key), () => run === mine); }, walk: (b, ms) => { if (b) walkTo(b, ms); else walk = null; } });
    if (Z) Z.attach({ hud, snd, to, ch, calm, now, live, gold: setGold, goldWave: goldRoll, goldDone, toldCity, fade, flight, run: () => run, view: () => view, looking: () => looking(), keep: () => (o.keep ? o.keep() : []), edge: () => ({ edge: edge(), top: over_() }), pose: p => (p ? pose = p : pose), waveOn: v => { waveOn = v; }, had: key => had('c', key), look: () => look,
      flat: () => { if (G.stop()) G.use(null); T = walk = null; near = 0; for (const k of ['flat', 'ne']) ch[k].v = ch[k].a = ch[k].b = 1; }, ended: e => { E = e; T = null; if (o.podium) { hud.mode('podium'); return; } hud.end(e, o.endLine ? o.endLine(e) : '', counts()); hud.mode('end'); } });
    aimGlobe(); fresh(); fit(); ro.observe(el); hud.mode('open'); hud.marks(run);
    frame(now(), 0.016); el.classList.add('is-ready'); seen(); performance.mark('bl-globe'); if (o.fps) meter = fpsBox(); raf = requestAnimationFrame(loop); snd.load();
    // (the first stop: here before anybody can ask; its picture drawn once, unseen, so the first spin is no hitch)
    if (ZZ()) await readyUsa(); else if (run.stops.length) { const first = J && !live ? 'newzealand' : run.stops[0].key;      // (a run judged elsewhere: nobody here knows its first country; the lightest map makes everything ready)
      await sure(() => fetchStop(first)); if (dead) return; warmBlock(first); }
    if (nStates && !ZZ()) { if (run.stops.length) readyUsa(); else await readyUsa(); }
    if (wider) world.at(0, 0); if (!calm) rehearse(); warmed = true; deck(!stale); stale = false; if (J && want) hud.mode('run'); if (o.autoplay || live || o.goesOn) go(0);      // (goesOn: the daily, a run that was begun before)
  })();
  return {
    el, ready: readyP, run: () => run, globe: () => G, pose: () => pose, usa: () => A, usaInfo: () => usa.info, world: () => world, view: () => view, show, channels: ch, go, put, lens: () => LK, names: () => names, fingers: T2, hand: () => hand, now, limits: () => (hand && run && !run.leg && !ZZ() && M() ? limOf(M()) : null), fifty: () => ZZ(), start: () => ({ ...poseFor(M()) }), aim: () => aim, box: () => ({ on: BX.on, ready: BX.ready(now()), open: A ? A.open : 0 }), openBox: on => box(on), name: i => { const ok = choose(run, i, now()); hud.found(run); return ok; }, lock: () => { if (lockIn(run, now())) { began('fheld'); return true; } return false; }, state: () => ({ phase: run && run.phase, i: run && run.i, q: run && run.q, j: run && run.j, leg: run && run.leg, ok: run && run.ok, marks: run && run.marks, left: run && leftOf(run, now()), ...(G ? G.info() : {}) }),
    /** the checks': the clock stops here and goes on by hand, `ms` at a time (every step taken, only the last one drawn) */
    play(ms) { if (fixed == null) { fixed = now(); hold = true; } const n = Math.max(1, Math.round(ms / 16.667)); for (let i = 0; i < n; i++) { fixed += ms / n; mute = i < n - 1; frame(fixed, ms / n / 1000); } return run.phase; }, draw() { G.frame(pose, show); },
    /** … on to a step (question `q`), drawing nothing on the way but its last moment */
    until(phase, q = null, most = 200000) { const ok = () => run.phase === phase && (q == null || (run.leg ? 1 : run.q) === q); if (fixed == null) { fixed = now(); hold = true; } mute = true; for (let i = 0; i < most / 16.667 && !ok(); i++) { fixed += 16.667; frame(fixed, 0.016667); } mute = false; frame(fixed + 0.01, 0.00001); return ok(); }, ask: () => askOf(run), /** another country leads, from the opener: no page load in between */ async visit(country) { o.country = country; T = walk = null; pose = { ...opener }; hud.mode('open'); ch.lift.v = ch.lift.b = ch.mood.v = ch.mood.b = ch.limeK.v = ch.limeK.b = 0; G.use(null); deck(); while (!GL.has(country)) await new Promise(r => setTimeout(r, 10)); }, live() { fixed = null; hold = false; last = 0; },
    end: () => ({ E, told: told && { name: told.name, tiny: told.tiny, done: told.done, box: told.B }, sailing: !!sailing, face, ...hud.last.at, radius: radiusOf(view.w, edge()), line: hud.last.el.querySelector('.bl-pts').textContent }), hud: () => hud,
    clock: () => now(), study: () => SY() || study, here: () => warmed && (ZZ() ? !!A && drawn : here_().every(s => GL.has(s.key)) && (!nStates || !!A)), anew, waits: () => slow, loaded: () => (ZZ() ? !!A && drawn : here_().every(s => GL.has(s.key)) && (!nStates || !!A)), hold(v = true) { hold = v; if (!v) last = 0; }, answer: i => say(i), skip: skipNow, space: () => space, lonLat, look: () => look, wear, change, toStart: homeward, again: () => { const s = o.sure; o.sure = null; deck(); go(0); o.sure = s; }, facing: () => facing,
    meter: { start() { M_.n = 0; M_.on = true; }, stop() { M_.on = false; const a = [...M_.a.subarray(0, M_.n)], s = a.reduce((x, y) => x + y, 0); return { frames: M_.n, fps: 1000 * M_.n / s, p50: quantile(a, 0.5), p95: quantile(a, 0.95), over20: 100 * a.filter(x => x > 20).length / Math.max(1, a.length), max: Math.max(0, ...a), tier: G.info().tier }; } },
    dispose() { dead = true; if (study) study.off(); snd.quiet(); cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('keydown', key); document.removeEventListener('visibilitychange', hid); removeEventListener('pagehide', away_); removeEventListener('blur', away_); for (const n of NO) document.removeEventListener(n, never); for (const n of ['touchstart', 'touchmove']) document.removeEventListener(n, two); hud.last.off(); canvas.removeEventListener('webglcontextlost', lostGl); if (G) G.dispose(); el.remove(); },
  };
}
