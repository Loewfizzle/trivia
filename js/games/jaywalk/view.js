// JAYWALK — THE GAME's SCREEN (H3 solo · H4 match · DAILY B: THE DAILY — `state.jwDaily`, js/games/jaywalk/daily-run.js): the scene (night.js), the kid, the controls + the sounds in the console's frame;
// The long notes: docs/games/jaywalk-notes.md
import { h } from '../../ui/dom.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { dbRef, set as dbSet, get as dbGet, serverTimestamp, serverNow, expectRefusal } from '../../firebase.js';
import { createProofWriter, goBehind, roomLeftOf } from '../kit/proof-writer.js';
import { proofIo, stampT0, writeMatchGo } from '../kit/proof-io.js';
import { firstGo, onTime, goOf } from '../../core/proof.js';
import { colorHex } from '../../config.js';
import { liveKeyFor } from '../registry.js';
import { createFinal } from '../../ui/final.js';
import { backToLobby } from '../../host.js';
import { createTiers } from '../kit/tiers.js';
import { showCall } from '../kit/call.js';
import { TICK_HZ, CLOCK, FP, MODES, shipTick, DAILY_CHUNKS, DAILY_CHUNK_MAX } from './tuning.js';
const SHIP_SEEN = 252;
const SHIP_WARN = 600;
const SHIP_FLY = 300;
import { createCourse, laneHit, logUnder } from './course.js';
import { createArrival } from './arrival.js';
import { LOOKS as AREA_LOOKS } from './areas.js';
import { createRun, step, isOver, kidAt } from './engine.js';
import { packLog, unpackLog, logFromChunks, replay } from './replay.js';
import { seedOf, startOf, matchVersion, nodeVersion } from './logic.js';
import { versionAt, runVersion } from './versions.js';
import { liveOf, rescoredNow } from './director.js';
import { createRouterPing, createLiveWait, END_OWED_MS } from '../kit/run-hold.js';
import { createGhost, resetGhost, feedGhost, stepGhost, tagGroups, lostFor } from './ghosts.js';
import { wireControls, createTapQueue } from './controls.js';
import { createNight, START_HOLD_MS, START_HOLD_MAX } from './night.js';
import { resolveTod, sunAt, sunOfStamp, lookChoice } from './daylook.js';
import { seasonWindow, dayKeyIn } from './season-gate.js';
import { turnDay } from '../../core/week.js';
/** J4 — WET NEON STREETS ships OFF in the live game (the owner's call — a later one-line add-on flips it; THE SEASONAL PACK carries it) */
const WET_LIVE = false;
import { getPref, setPref, isOld } from './lab-prefs.js';
import { createFrameClock, tickAt, partAt } from './frame-clock.js';
/** DAY SMOOTH — the owner's phone A/B, read off the page's address: &jwclock=old · &daygpu=old · &sky=old (a look + a clock, never a rule) */
const JW_CLOCK_OLD = isOld('jwclock'), OLD = { daygpu: isOld('daygpu') ? 'old' : '', sky: isOld('sky') ? 'old' : '' };
import { ZOOM, ANGLE } from './camera.js';
import * as SFX from './sfx.js';
import { createCues, cuesAt } from './cues.js';
import { duckMusic, musicDuckLevel } from '../../audio/music.js';
import { runLine } from './causes.js';
import { buildEnd, finalRows } from './victory.js';
import { keepOwnSplits } from './splits-card.js';
import { createMomentsView } from './moments-view.js';
import { keepShot, shotMs } from './shot.js';
import { createCount, prepNums } from './numerals.js';
import { BOARD, TABLE_KEEP_MS, parseTable, linesFor, isRecord, crossedFriends } from './lines.js';
import { fillStage } from './tall.js';

/** how long the hit is seen before the end screen / the spectator's view covers it (ms) */
export const END_HOLD_MS = 850;
/** a yielded duplicate tab's solo run · S9: the podium's plain list … */
export const NOT_HERE_DUP = 'NOT COUNTED — OPEN IN ANOTHER TAB', PLAIN_AFTER_MS = 3000;
/** GO's answer is waited this long from the tap (the stamp in it), then a SOLO run goes on UNPROVEN: 9 s, as the other three (Ben, Dec 23; it was 4) · CONNECTING… after this long */
export const GO_WAIT_MS = 9000, CONN_AFTER_MS = 500;
let connSeen = -1e9;
/** a MATCH: this phone writes its GO this long before the count's end (the rules open the window 2 s before it) */
export const GO_EARLY_MS = 1800;
/** the most ticks one frame catches up (a long stall is spread over a few frames; the rules never skip one) */
const CATCH_UP = 900;
/** THE WAKE WITHOUT FRAMES (docs/jaywalk.md): no frame for NOFRAME_MS on screen → a timer steps the run (WAKE_UP ticks at once) … */
export const NOFRAME_MS = 250, WAKE_EVERY_MS = 125, WAKE_UP = 1800;
const VEIL_WARM = 3000;
const GL_TRIES = 4, GL_AGAIN_MS = 600;   // (SMOOTH 4 …)
const ZERO = Object.freeze([0, 0, 0, 0, 0, 0, 0, 0, 0]);
/** THE START (before the course is known): plain calm ground — what lanes 0–3 are on EVERY course */
const START = Object.freeze({ seed: 'start', lane: i => ({ i, type: 'grass', heat: 0, mark: null, ufo: null, obs: ZERO }) });

// THE SCENE STAYS WARM over PLAY AGAIN (INSTANT AGAIN remounts the view): parked a moment, the next mount takes it back
let parked = null;
const unpark = () => { if (!parked) return null; clearTimeout(parked.t); const p = parked; parked = null; return p; };
// (a parked scene has no view's listener — its destroy() is never heard as a lost context)
const park = (play, night) => { if (parked) { clearTimeout(parked.t); parked.night.destroy(); } parked = { play, night, t: setTimeout(() => { if (parked && parked.night === night) { parked = null; night.destroy(); play.remove(); } }, 2500) }; };

// (the pass's own checks — tests/integration/e2e-jaywalk.mjs — on a LOCAL emulator page only: never on the live site)
const TEST = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu(?:&|=|$)/.test(location.search || '');
let scenesMade = 0, popN = 0;
// (the leave check, a LOCAL emulator page only — wk-jaywalk-mem.mjs: the views still alive + the scenes made)
const VIEWS = TEST ? [] : null;
// (J4 — TESTS ONLY: `?emu&jwday=YYYY-MM-DD` plays the emulator's runs on that season's day — localhost + ?emu only, like `jwcv`)
const TEST_DAY = TEST && (() => { const m = /[?&]jwday=(\d{4}-\d{2}-\d{2})/.exec(location.search || ''); return m ? dayKeyIn(m[1]) || null : null; })();
/** the run's DAY (JT1: a day key — THE SEASONAL PACK turns it into the season; the start bundle knows only season-gate.js) */
const dayOfRun = at => (TEST_DAY || turnDay(at));
if (TEST) { globalThis.__jwViews = () => VIEWS.filter(r => r.deref()).length; globalThis.__jwViewIds = () => VIEWS.map((r, i) => (r.deref() ? i : -1)).filter(i => i >= 0); globalThis.__jwScenes = () => scenesMade; }

// THE LINES' DATA (lines.js): the SERVER-counted bests (yours + friends'), asked ONCE at a run's start, kept a short while; …
let table = null;
function loadTable(uid) {
  if (table && table.uid === uid && performance.now() - table.at < TABLE_KEEP_MS) return table.p;
  const p = lazyImport(import('../../profile/api.js'), '../../profile/api.js').then(A => A.api('profile', { action: 'table', b: BOARD })).then(d => parseTable(d && d.rows)).catch(() => null);
  table = { uid, at: performance.now(), p };
  return p;
}

/** H4B — the quality tier this phone last settled at (the city's rule — `na:tier`: remembered 14 days; the kit steps back up by itself after 8 good seconds) */
export const TIER_MEM_DAYS = 14;
const tierMem = () => { const m = /^([012]):(\d+)$/.exec(getPref('tier', '')); return m && serverNow() - Number(m[2]) < TIER_MEM_DAYS * 864e5 ? Number(m[1]) : 2; };
// THE CAMERA IS PINNED: ZOOM 8 · STRAIGHT (camera.js) — the lab's switches are never read here (jw:lab: keys = this screen's own memory)
/** HOW A RUN ENDED, in the game's words (causes.js#runLine — the vehicle named is the one the scene drew) */
/** H5B — THE LOOK on this phone now: the console's GAME LOOK (AUTO · DAY · NIGHT, per phone, live) — VARIETY A: through THE TIME OF DAY */
const lookNow = () => (TODV ? TODV.look : document.body.dataset.look === 'day' ? 'day' : 'night');
// VARIETY A — THE TIMES OF DAY (daylook.js)
let TODV = null, SUNV = null, sunT = -1e9, sunAsk = false, todDirty = true;
function phoneSun() {
  if (!sunAsk && performance.now() - sunT > 55000) { sunAsk = true; sunAt(serverNow()).then(s => { if (s) { SUNV = s; todDirty = true; } }).finally(() => { sunAsk = false; sunT = performance.now(); }); }
  return SUNV;
}
function todFor(stamp, day) {
  let choice = lookChoice();
  const sun = stamp ? sunOfStamp(stamp) : phoneSun();
  if (choice === 'auto' && !sun) choice = document.body.dataset.look === 'day' ? 'day' : 'night';
  return resolveTod(choice, sun, day);
}
try { window.addEventListener('ns-look', () => { todDirty = true; }); } catch { /* not a browser */ }
const lineOf = (r, course) => runLine(course, { cause: r.cause, y: r.y, x: r.x, end: r.end, lanes: r.best, taken: r.st === 'taken' }, lookNow());
const hexNum = c => parseInt(String(colorHex(c) || '#00f0ff').slice(1), 16) || 0x00f0ff;

export function createView() {
  let root = null, play = null, night = null, tiers = null, offControls = null, offGL = null, raf = 0, st = null, gone = false;
  let lanesEl = null, markEl = null, hintEl = null, finalWrap = null, final = null, localEnd = null, arriveEl = null;
  let orderEl = null, tagsEl = null, countEl = null, watchEl = null, overEl = null, outCard = null;
  // the run
  let code = '', uid = '', matchId = '', mode = 'wait', D = null;
  let run = null, course = START, log = [], go = 0, proven = false, asked = false, goTries = 0, haveGo = false, cvAsked = false, cvMine = 0;
  const queue = createTapQueue();
  const CALM = 3;
  let calm = 0, held = 0, count = null;
  let wroteE = false, overAt = 0, goTimer = 0, shotAt = 0, lastPump = 0, lateGo = false;
  let todAt = -1e9, todKey = '';
  let t0srv = 0, t0perf = 0, last = 0, markUntil = 0, lanesShown = -1, sndOn = false, bot = null, pinned = false, revealed = false;
  // the match
  const ghosts = new Map();
  let look = 'night';
  let rosterEl = null, rosterKey = '';
  let cues = createCues(), ducked = null, duckT = 0, trainOn = false, momK = 1;
  let lines = { best: 0, friends: [] }, record = false, lineKey = '', tableN = 0;
  let mom = null, momAt = 0, stageW = 390, stageH = 844, offSize = null, offTall = null;
  let isMatch = false, watching = false, followUid = '', followPick = '', callEl = null, callLine = '', callDone = false, liveRuns = null, orderKey = '', countKey = '', watchKey = '';
  let glTries = 0, waitTap = false, startEl = null, firstHop = '', veilAt = 0, veilFrom = 0, offPad = null, tapAt = 0, heldMs = -1;
  let quietNow = true;
  let mergedSeen = '';
  const dup = () => !!(st && st.dupTab);
  let connEl = null, connT = 0, fresh = false, wasDup = false, soloHeld = false, whyNot = '', outSrv = 0, finalRes = '', plainT = 0, leftSent = false;
  const frames = [], cost = [], stamps = [], places = [], adopts = [], watch = { n: 0, car: 0, water: 0, logs: 0, held: 0, air: 0, late: 0, undead: 0 };
  if (VIEWS) VIEWS.push(new WeakRef(frames));
  /** how long a run's end is seen first (H6A) */
  const hold = () => Math.max(END_HOLD_MS, night ? night.holdMs(run) : 0);
  const pingRouter = createRouterPing(), liveWait = createLiveWait(liveOf);
  let everProven = false;
  const runLive = () => isMatch && proven && !D && mode === 'run' && !!run && !isOver(run);
  function holdsRun() {
    if (gone || !isMatch || !proven || D) return false;
    if (runLive()) return true;
    if (mode !== 'over' || !wroteE) return false;
    const since = performance.now() - overAt;
    return since < hold() || (since < END_OWED_MS && !!W && W.owes());
  }
  /** the podium after a wait: scored from the nodes now */
  const scoredNow = g => rescoredNow(g, runsNow(), srvNow(), code);
  /** S1 — the podium a phone shows (the notes) */
  const lateMine = g => !!outSrv && mine(g) && g.endAt > 0 && outSrv > g.endAt;
  const podiumGame = g => (liveWait.waited() || lateMine(g) ? scoredNow(g) : g);
  const resKey = g => String((g && g.rescored) || 0);   // (a podium is built again only when the HOST re-scored)
  let awakeAt = 0;
  const awake = on => { const f = globalThis.__nsHoldAwake; if (f) { try { f(on, 'jaywalk'); } catch { /* audio is polish */ } } };
  const syncs = TEST ? [] : null;
  const srvNow = () => t0srv + (performance.now() - t0perf);
  const FC = createFrameClock();   // (DAY SMOOTH — ONE CLOCK PER FRAME)
  const anchor = () => { t0srv = serverNow(); t0perf = performance.now(); FC.reset(); };
  const soloGame = g => !!g && g.mode === 'solo' && Object.keys(g.participants || {}).length === 1;
  const mine = g => !!(g && g.participants && g.participants[uid]);
  const treePath = () => `rooms/${code}/jw/${matchId}`, nodePath = () => (D ? D.path : `${treePath()}/${uid}`);
  const runsNow = () => (st && st.game && st.liveKey === liveKeyFor(st.game) && st.live && st.live.runs) || null;
  const seenP = new Map();
  const playerOf = u => { const p = st.players && st.players[u]; if (p && p.name) seenP.set(u, p); return p || seenP.get(u) || {}; };
  const nameOf = u => String(playerOf(u).name || 'GHOST').toUpperCase();

  function build(el) {
    lanesEl = h('div.jw-lanes'); count = createCount(lanesEl); count.set(0); prepNums(lanesEl); markEl = h('div.jw-mark', '');
    hintEl = getPref('hint', '') ? null : h('div.jw-hint', 'TAP TO HOP · SWIPE TO STEP');
    orderEl = h('ol.jw-order', { 'aria-label': 'The order' }); tagsEl = h('div.jw-tags', { 'aria-hidden': 'true' });
    countEl = h('div.jw-count', { 'aria-live': 'polite' }); watchEl = h('div.jw-watch'); overEl = h('div.jw-over.mk-theme');
    rosterEl = h('div.jw-roster', { 'aria-label': 'Who is playing' }); rosterKey = '';
    const had = unpark();
    play = had ? had.play : h('div.jw-play', { role: 'application', 'aria-label': 'Jaywalk — tap to hop, swipe to move' });
    root = h('div.jw-stage.jw-game', play, h('div.jw-blackout'), tagsEl, h('div.jw-hud', lanesEl, markEl), orderEl, rosterEl, countEl, watchEl, hintEl, overEl);
    el.replaceChildren(root); document.body.classList.add('jw-on');   // (SMOOTH 3: the app's animated background stops behind a full-screen stage)
    if (offTall) offTall(); offTall = fillStage(root);
    arriveEl = createArrival(root, AREA_LOOKS);
    if (isMatch) {
      mom = createMomentsView(root, { nameOf, colorOf: u => colorHex(playerOf(u).color), sound: id => { if (sndOn) { try { SFX.play(id); } catch { /* silent */ } } } });
      try { const ro = new ResizeObserver(es => { const r = es[0] && es[0].contentRect; if (r && r.width) { stageW = r.width; stageH = r.height; } }); ro.observe(root); offSize = () => ro.disconnect(); } catch { /* the defaults */ }
    }
    const me = (st.players && st.players[uid]) || {};
    try {
      if (!had) scenesMade++;
      if (TEST && !had && globalThis.__jwGlFail > 0) { globalThis.__jwGlFail--; throw new Error('test: the context did not start'); }   // (SMOOTH 4's E2E: a refused context)
      night = had ? had.night : createNight(play, { kidColor: colorHex(me.color), zoom: ZOOM, angle: ANGLE, tier: tierMem(), ...OLD, look: lookNow() });
      if (had) { night.setKidColor(colorHex(me.color)); night.resize(); }
      look = lookNow(); night.setLook(look); root.dataset.look = look;
    } catch {   // (A CONTEXT THAT DID NOT START: mount() asks again, GL_TRIES in all …)
      night = null; console.warn(`game view: jaywalk — the WebGL context did not start (try ${glTries + 1} of ${GL_TRIES})`);
      if (glTries + 1 >= GL_TRIES) root.append(h('p.jw-nogl', 'This browser can’t draw the game here (it has no WebGL).'));
      return;
    }
    night.setReveal(0, true); watchGL();
    try { night.prepSeason(dayOfRun(serverNow())); night.onSeasonSound(seasonSound); } catch { /* polish */ }
    if (!had && !isMatch) coverUntilLook();   // (JAYWALK FINAL — THE LOAD SNAP: a fresh scene shows once, in its final look)
    // (H4B — THE TIER IS REMEMBERED: a phone that stepped down starts there next time)
    tiers = createTiers({ apply: t => { if (night) night.setTier(t); if (!pinned) setPref('tier', `${t}:${Math.round(serverNow())}`); }, initial: night.tier(), stutter: true, quiet: () => quietNow });
    offControls = wireControls(play, { live: () => mode === 'run' && !!run && !isOver(run) && !watching && !waitTap, onHop: hop, onAny: nextFollow, onPress: on => { if (night) night.press(on && !watching && (waitTap || (mode === 'run' && !!run && !isOver(run)))); } });
    // the sounds: the SHARED SFX bus; silent if anything fails — audio is polish …
    try { SFX.fetchSounds(); if (isMatch) SFX.fetchSounds(SFX.MATCH_SOUNDS); seasonSounds(dayOfRun(serverNow())); sndOn = true; Promise.resolve(SFX.decode()).catch(() => {}); } catch { sndOn = false; }
  }

// THE LOST CONTEXT: iOS can take the WebGL context away — the run goes on (the server's clock), so the scene is REBUILT the moment …
  function watchGL() {
    if (offGL) offGL();
    const cv = play && play.querySelector('canvas.jw-canvas'), mine = night;
    if (!cv) return;
    let t = 0, told = false;
    const remake = () => {
      clearTimeout(t);
      if (gone || !night || night !== mine || !play || !cv.isConnected) return;
      const me = (st.players && st.players[followUid || uid]) || {}, o = { kidColor: colorHex(me.color), zoom: night.zoom(), angle: night.angle(), tier: night.tier(), ...OLD, look: lookNow() }, rest = night.resting();
      if (offGL) offGL();
      try { night.destroy(); } catch { /* its context is gone */ }
      try { scenesMade++; night = createNight(play, o); night.setReveal(revealed ? 1 : 0, true); lineKey = ''; todKey = ''; todDirty = true; if (rest) night.rest(true); watchGL(); reSeason(); }
      catch { night = null; if (root) root.append(h('p.jw-nogl', 'This browser can’t draw the game here (it has no WebGL).')); }
    };
    const lost = e => {
      e.preventDefault();
      if (gone || night !== mine) return;   // (our own teardown — never a report, never a rebuild)
      if (!told) { told = true; lazyImport(import('../../errlog.js'), '../../errlog.js').then(m => m.reportError(new Error('JAYWALK: the WebGL context was lost — the scene is rebuilt'), 'jaywalk')).catch(() => {}); }
      clearTimeout(t); t = setTimeout(remake, 1500);
    };
    cv.addEventListener('webglcontextlost', lost);
    cv.addEventListener('webglcontextrestored', remake);
    offGL = () => { offGL = null; clearTimeout(t); cv.removeEventListener('webglcontextlost', lost); cv.removeEventListener('webglcontextrestored', remake); };
  }

  const LOOK_WAIT_MS = 2000;
  function coverUntilLook() {
    const n = night, t0 = performance.now(), day = dayOfRun(serverNow());
    if (!n || !n.cover) return;
    n.cover(true);
    let models = false, season = !seasonWindow(day), shown = false;
    const onStart = () => !gone && night === n && mode === 'wait' && course === START;
    Promise.resolve(n.ready).then(() => { models = true; }, () => { models = true; });
    if (!season) Promise.resolve(n.prepSeason(day)).then(ok => {
      season = true;
      if (!ok || !onStart()) return;
      const put = () => { try { seasonRun = n.setSeason(day, { wet: WET_LIVE, now: srvNow }); } catch { /* polish */ } };
      if (shown) n.fadeLook(put); else put();
    }, () => { season = true; });
    const chk = () => {
      if (gone || night !== n) return;
      const sun = lookChoice() !== 'auto' || !!SUNV;
      if ((models && season && sun && !todDirty) || performance.now() - t0 >= LOOK_WAIT_MS) { shown = true; n.cover(false); return; }
      setTimeout(chk, 50);
    };
    chk();
  }
  let seasonRun = null;
  function seasonFor(at) { const d = at > 0 ? dayOfRun(at) : ''; seasonRun = null; if (night) { try { seasonRun = night.setSeason(d, { wet: WET_LIVE, now: srvNow }); seasonSounds(d); } catch { /* polish */ } } }
  /** JT1 — THE SEASON's sounds, fetched on their day only */
  function seasonSounds(d) { if (!seasonWindow(d)) return; try { SFX.fetchSounds(SFX.seasonSoundsOf(d)); if (sndOn) Promise.resolve(SFX.decode()).catch(() => {}); } catch { /* audio is polish */ } }
  /** JT1 — a sound THE SEASONAL PACK asks for (a burst pile, a firework opening) — through the game's own sfx: muted / locked = silent */
  function seasonSound(id) { if (sndOn && !gone) { try { SFX.play(id); } catch { /* silent */ } } }
  /** a rebuilt scene keeps its run's season */
  function reSeason() {
    const s = seasonRun, n = night; if (!n) return;
    try {
      n.onSeasonSound(seasonSound);
      n.prepSeason(dayOfRun(serverNow()));
      if (!s || !s.any) return;
      n.setSeason(s.day, { wet: WET_LIVE, now: srvNow });
      Promise.resolve(n.prepSeason(s.day)).then(() => { if (night === n && seasonRun === s) n.setSeason(s.day, { wet: WET_LIVE, now: srvNow }); }, () => {});
    } catch { /* polish */ }
  }

  // ---- THE RUN
  function reset() {
    mode = 'wait'; course = START; run = createRun({ seed: 'start', mode: 'solo' }); log = []; queue.clear(); go = 0; proven = false; asked = false; goTries = 0; haveGo = false; cvAsked = false; cvMine = 0;
    newWriter(); wroteE = false; lateGo = false; overAt = 0; outSrv = 0; whyNot = ''; leftSent = false; fresh = false; soloHeld = false; clearTimeout(plainT); connOff(); lanesShown = -1; markUntil = 0; shotAt = 0; revealed = false;
    watching = false; followUid = ''; followPick = ''; callLine = ''; callDone = false; liveRuns = null; orderKey = ''; countKey = ''; watchKey = ''; liveWait.reset(); everProven = false;
    cues = createCues(); quiet(); if (night) night.rest(false); if (night) night.press(false);
    if (tiers && !pinned) tiers.flush(performance.now());   // (LAST MILE: a new run's start line is a quiet moment)
    for (const G of ghosts.values()) if (G.tagEl) G.tagEl.remove();
    ghosts.clear();
    lines = { best: Math.floor(Number(getPref('best', '0')) || 0), friends: [] }; record = false; lineKey = '';
    if (lanesEl) lanesEl.classList.remove('is-record', 'is-flash');
    if (night) night.setLines(null);
    const tn = ++tableN;
    loadTable(uid).then(T => {
      if (!T || gone || tn !== tableN) return;
      lines = { best: Math.max(T.best, lines.best), friends: T.friends };
      if (T.best > 0 && T.best >= lines.best) setPref('best', T.best);
    });
    if (markEl) markEl.textContent = '';
    if (arriveEl) arriveEl.hide();
    if (night) night.setReveal(0, true);
    anchor();
  }
  const refused = () => lazyImport(import('../../errlog.js'), '../../errlog.js').then(m => m.reportError(new Error('JAYWALK: the proof node was refused — the run plays UNPROVEN (re-publish database.rules.json: rooms/{CODE}/jw)'), 'rules')).catch(() => {});
  /** GO (a SOLO run): the proof node's first write — the SERVER's time, read back → the course */
  function askGo() {
    if (asked) return;
    asked = true;
    const m = matchId, path = `${nodePath()}/go`, runs = runsNow(), node = runs ? runs[uid] : null;
    // (FIX B — a yielded tab: its run plays, never proven — the GO stays unspent for the tab that plays)
    if (dup() && !D) { whyNot = 'dup'; adopt(serverNow(), null, false); return; }
    if (node && node.go > 0) { rejoin(node); return; }
    clearTimeout(goTimer);
    goTimer = setTimeout(() => { if (!gone && m === matchId && mode === 'wait') unproven('no answer'); }, GO_WAIT_MS);
    connecting();
    expectRefusal(path, 'jaywalk GO: already written (a rejoin) or the rules are not published yet', GO_WAIT_MS + 6000);
    goBehind({ stamp: () => stampT0(treePath(), 'jaywalk'), gate: startGate, waiting: () => !gone && m === matchId && mode === 'wait',
      write: () => dbSet(dbRef(path), serverTimestamp()), read: () => dbGet(dbRef(path)) }).then(snap => {
      if (!snap || gone || m !== matchId || mode !== 'wait') return;
      const v = snap.val();
      if (typeof v === 'number' && v > 0) { clearTimeout(goTimer); writeCv(v, versionAt(v)).then(cv => { if (!gone && m === matchId && mode === 'wait') adopt(v, null, true, null, cv); }); }
      else unproven('no go');
    }).catch(() => {
      // refused: this run's GO is already there (a rejoin) — take the node; nothing there = unproven
      dbGet(dbRef(nodePath())).then(snap => {
        if (gone || m !== matchId || mode !== 'wait') return;
        const n = snap.val();
        if (n && n.go > 0) rejoin(n); else unproven('refused');
      }).catch(() => { if (!gone && m === matchId && mode === 'wait') unproven('refused'); });
    });
  }
  /** J2 — COURSE RULES v2: a solo run's version = the one in force at its own GO (versions.js), written beside it (`cv`) — the rules take it … */
  function writeCv(goAt, E) {
    const path = `${nodePath()}/cv`;
    expectRefusal(path, 'jaywalk cv: the rules are not re-published yet (J2) — the run plays v1');
    return dbSet(dbRef(path), E).then(() => E, () => runVersion(null, E, goAt) || E);
  }
  /** a node read back from the SERVER (a rejoin): the version it replays on (an unknown one: the version in force — it will not count) */
  const cvOfNode = n => nodeVersion(n, versionAt(n.go)) || versionAt(n.go);
  /** a SOLO rejoin: a node with its GO but no cv and NO hop yet (a refresh between the GO and the cv) writes it now; one with hops keeps … */
  function rejoin(n) {
    const m = matchId;
    if (n.cv == null && n.c == null) writeCv(n.go, versionAt(n.go)).then(cv => { if (!gone && m === matchId && mode === 'wait') adopt(n.go, null, true, null, cv); });
    else adopt(n.go, n.c, true, null, cvOfNode(n));
  }
  /** GO (a MATCH): this phone's own `go` — its proof of being there; the FIRST one to land is the match's (logic.js#firstGo). A refusal … */
  function askGoMatch() {
    if (asked || dup()) return;   // (FIX B: a yielded tab never GOes — it watches)
    asked = true;
    const m = matchId, runs = runsNow(), node = runs ? runs[uid] : null;
    if (node && node.go > 0) { haveGo = true; return; }
    const again = () => { if (gone || m !== matchId) return; if (goTries++ < 7) setTimeout(() => { asked = false; }, 420); else refused(); };
    writeMatchGo(treePath(), uid, 'jaywalk', runs).then(ok => { if (gone || m !== matchId) return; if (ok) haveGo = true; else again(); }, again);
  }
  /** the engine caught up to the clock from a node's hop log (a refresh / a rejoin mid-run) */
  function catchUp() {
    if (!log.length) return;
    let i = 0;
    const target = Math.max(tickNow().t, log[log.length - 1].t + 1);
    while (!isOver(run) && run.t < target) { let d = ''; if (i < log.length && log[i].t === run.t) d = log[i++].d; step(run, course, d); }
  }
  /** a SOLO course lands: tick 0 = GO */
  function adopt(goAt, chunks, isProof, ds, cv) {
    clearTimeout(goTimer); connOff();
    go = goAt; proven = !!isProof;
    const seed = ds || isProof ? ds || seedOf(code, matchId, go) : `u${Math.floor(go).toString(36)}${Math.floor(Math.random() * 1e9).toString(36)}`;
    course = createCourse(seed, { cv: cv === 3 || cv === 2 || cv === 1 ? cv : versionAt(go) }); run = createRun({ seed, mode: ds ? 'daily' : 'solo', cv: course.cv });
    seasonFor(go);
    const old = chunks ? logFromChunks(chunks) : null;
    log = old || []; W.reset({ sent: log.length, next: chunks ? Object.keys(chunks).length : 0, verify: !!chunks });
    anchor();
    catchUp();
    mode = 'run';
    if (firstHop) { queue.ask(run, firstHop, Math.max(run.t, tickNow().t)); firstHop = ''; }
    revealed = true; if (night) night.setReveal(1);
  }
  /** CONNECTING… while the GO is owed (HIGH RISE's: a quick one never flashes it) — after GETTING READY…, gone with the start */
  function connecting() {
    let t = performance.now();
    const chk = () => {
      if (gone || mode !== 'wait' || !root) return;
      const now = performance.now();
      if (root.querySelector('.jw-start.is-ready')) t = now;
      else if (now - t >= CONN_AFTER_MS || now - connSeen < 1500) { connEl = h('div.jw-start', { role: 'status' }, h('div.jw-start-l', 'CONNECTING…')); root.append(connEl); return; }
      connT = setTimeout(chk, 50);
    };
    connOff(); chk();
  }
  function connOff() { clearTimeout(connT); if (connEl) { connEl.remove(); connEl = null; } }
  /** no proof here (no signal, the rules not published): a SOLO run still plays — on its own seed + clock, never counted */
  function unproven(why) {
    if (why === 'refused') refused();
    adopt(serverNow(), null, false);
  }
  /** a MATCH's course lands (THE FIRST GO → the seed + tick 0; in `play` the game's own): the kid stands on it, the engine waits for … */
  function adoptMatch(S, runs, cv) {
    go = S.playAt; course = createCourse(S.seed, { cv }); run = createRun({ seed: S.seed, mode: 'match', cv: course.cv });
    seasonFor(S.playAt);
    const node = runs && mine(st.game) ? runs[uid] : null, old = node && node.c ? logFromChunks(node.c) : null;
    log = old || []; W.reset({ sent: log.length, next: node && node.c ? Object.keys(node.c).length : 0, verify: !!(node && node.c) }); queue.clear();   // (CITY I)
    if (node && node.go > 0) haveGo = true;
    if (node && node.e) wroteE = true;
    for (const G of ghosts.values()) resetGhost(G, S.seed, 'match', course.cv);
    anchor();
    catchUp();
    revealed = false; lanesShown = -1;
    if (!mine(st.game) || dup()) { mode = 'over'; overAt = -1e9; watching = true; callDone = true; }   // (FIX B: a yielded tab only WATCHES its own match)
    else if (isOver(run)) { mode = 'over'; overAt = -1e9; callDone = true; }
    else mode = 'run';
  }
  const tickNow = () => { const x = (srvNow() - go) * TICK_HZ / 1000, t = Math.floor(x); return { t, a: x - t }; };

  function hop(d) {
    if (waitTap) { begin(d); return; }
    if (blank >= 2) wakeNow();   // (the tap lands on its own tick)
    if (mode !== 'run' || (run && isOver(run))) return;
    const c = tickNow();
    calm = 0;
    if (c.t < 0 || !queue.ask(run, d, c.t + c.a)) return;
    if (hintEl) { hintEl.remove(); hintEl = null; setPref('hint', '1'); }
  }
  /** JT2 — TAP TO START: the words on the start line (+ the daily's veil: the course behind dimmed + blurred, the try not spent) */
  function showStart() {
    waitTap = true;
    const sub = h('div.jw-start-l', 'TAP TO HOP · SWIPE TO STEP');
    startEl = h('div.jw-start', { 'aria-live': 'polite' }, h('div.jw-start-go', 'TAP TO START'), sub, D ? h('div.jw-start-l', 'YOUR TRY STARTS AT THE TAP') : null);
    root.append(startEl); root.classList.add('is-waiting');
    if (D) { root.classList.add('is-veiled'); veilAt = 0; veilFrom = performance.now(); }
  }
  function hideStart() { if (startEl) { startEl.remove(); startEl = null; } if (root) root.classList.remove('is-waiting', 'is-veiled'); }
  /** JAYWALK FINAL — THE FIRST-TAP HOLD: resolves once the scene owes no warm-up (night.js#startBusy) — the loaders' last steps only inside … */
  function startGate() {
    const t0 = tapAt || performance.now();
    let note = null;
    return new Promise(res => {
      const chk = () => {
        const el = performance.now() - t0;
        if (gone || !night || !night.startBusy || !night.startBusy(el < START_HOLD_MS) || el >= START_HOLD_MAX || document.visibilityState === 'hidden') { heldMs = Math.round(el); if (note) note.remove(); res(); return; }
        if (!note && el >= START_HOLD_MS && root) { note = h('div.jw-start.is-ready', { 'aria-live': 'polite' }, h('div.jw-start-l', 'GETTING READY…')); root.append(note); }
        setTimeout(chk, 16);
      };
      chk();
    });
  }
  /** the FIRST hop / tap / A: the run starts NOW — a solo run asks its GO (the stamp first), the daily opens its try; a hop is carried to tick 0 */
  function begin(d) {
    if (!waitTap || gone) return;
    waitTap = false; hideStart(); tapAt = performance.now(); heldMs = -1;   // (JAYWALK FINAL: the words go at the tap; a warm-up still owed holds the GO ≤ START_HOLD_MS — askGo)
    if (d && !D) firstHop = d;
    if (hintEl) { hintEl.remove(); hintEl = null; setPref('hint', '1'); }
    sync();
  }
  /** THE CONTROLLER (kit/gamepad.js — lazy) */
  function padOn() {
    if (offPad || gone) return;
    offPad = () => {};
    lazyImport(import('../kit/gamepad.js'), '../kit/gamepad.js').then(P => {
      if (gone) return;
      offPad = P.wirePad({ dir: d => hop(d), a: () => { if (watching) nextFollow(); else hop('u'); }, say: t => padSay(t, P.SAY_MS) });
    }).catch(() => { offPad = null; });
  }
  const onPad = () => padOn();
  /** the pad's quiet line */
  let padEl = null, padT = 0;
  function padSay(t, ms) {
    if (!root) return;
    if (!padEl) { padEl = h('div.jw-pad', { role: 'status' }); root.append(padEl); }
    padEl.textContent = t; padEl.classList.add('is-on'); clearTimeout(padT);
    padT = setTimeout(() => { if (padEl) padEl.classList.remove('is-on'); }, ms);
  }
  /** THE ARRIVAL BANNER may show now: a run on, nothing bigger on the top of the screen … */
  const shipWarn = () => { const s = run ? shipTick(run.mode, run.cv) : 0; return !!s && run.t >= s - SHIP_WARN && (run.cv < 3 || run.t < s + SHIP_FLY); };
  const arriveNow = () => !!arriveEl && mode === 'run' && !watching && !outCard && !final && !localEnd && !shipWarn() && !isOver(run);
  function tick() {
    if (bot && !queue.length) { const b = bot(run, course); if (b) queue.ask(run, b, run.t); }
    const d = queue.take(run, log);
    if (d) log.push({ t: run.t, d });
    const ev = [];
    step(run, course, d, ev);
    for (const e of ev) {
      if (e.e === 'hop' || e.e === 'land') calm = 0;
      if (e.e === 'best') onBest(e.lane);
      if (e.e === 'landmark') {
        if (arriveNow()) arriveEl.show(e.lane, look);
        if (sndOn) { try { SFX.play('area-arrive'); } catch { /* silent */ } }
      }
      if (sndOn) { try { SFX.onEvent(e); } catch { /* silent */ } }
      if (syncs && (e.e === 'hop' || (e.e === 'land' && e.on === 'wood'))) { if (syncs.length >= 400) syncs.shift(); syncs.push({ e: e.e, at: performance.now() }); }
    }
    // THE WORLD's SOUNDS (cues.js, PURE): this phone's own kid only, while he is in
    if (sndOn && !isOver(run)) { try { for (const q of cuesAt(cues, run, course)) { SFX.onCue(q); duck(q.cue); } } catch { /* silent */ } }
  }
  /** THE MUSIC DUCKS (flyers.js#DUCK) */
  function applyDuck(sec) {
    const k = Math.min(trainOn ? SFX.TRAIN_DUCK.level : 1, momK);
    if (k < 1) { if (ducked == null) ducked = musicDuckLevel(); duckMusic(Math.min(ducked, k), sec); } else if (ducked != null) { duckMusic(ducked, sec); ducked = null; }
  }
  function duck(cue) {
    if (cue !== 'bell-on' && cue !== 'bell-off' && cue !== 'train-pass') return;
    clearTimeout(duckT);
    const D = SFX.TRAIN_DUCK, up = () => { trainOn = false; applyDuck(D.outS); };
    if (cue === 'bell-off') { duckT = setTimeout(up, 250); return; }
    trainOn = true; applyDuck(D.inS);
    if (cue === 'train-pass') duckT = setTimeout(up, D.holdMs);
  }
  function duckMoment() { const k = night && sndOn ? night.duck() : 1; if (k !== momK) { const down = k < momK; momK = k; applyDuck(down ? 0.3 : 1.1); } }
  function unduck() { clearTimeout(duckT); trainOn = false; momK = 1; applyDuck(SFX.TRAIN_DUCK.outS); }
  /** the world goes quiet (the run ended, a new run, the view left): the bell stops, the music comes back up */
  function quiet() { try { SFX.onCue({ cue: 'bell-off' }); SFX.onCue({ cue: 'tick-off' }); if (night) night.quiet(); } catch { /* silent */ } unduck(); }
  /** a lane farther than ever: a NEW RECORD · a friend's */
  function onBest(lane) {
    if (!record && isRecord(lines.best, lane)) {
      record = true;
      night.flashLine('best', lines.best);
      lanesEl.classList.add('is-record');
      lanesEl.classList.remove('is-pop', 'is-pop2'); lanesEl.classList.add('is-flash');   // (TAP: no forced layout in the landing's frame — another animation's name starts by itself)
      setTimeout(() => { if (lanesEl) lanesEl.classList.remove('is-flash'); }, 720);
      if (sndOn) { try { SFX.play('new-best'); } catch { /* silent */ } }
    }
    if (!isMatch) for (const f of crossedFriends(lines.friends, lane - 1, lane)) {
      night.flashLine('friend', f.v);
      if (sndOn) { try { SFX.play('area-arrive', { vol: 0.4, rate: 1.3 }); } catch { /* silent */ } }
    }
  }
  /** what the scene draws of them now (set only when it changes): your own lines on your own run — never over a player you watch */
  function drawLines(own) {
    if (own && !record && isRecord(lines.best, run.best)) { record = true; lanesEl.classList.add('is-record'); }
    const want = own ? linesFor({ best: lines.best, friends: lines.friends, reached: run.best, solo: !isMatch }) : { best: null, friend: null };
    const key = `${want.best ? want.best.lane : 0}|${want.friend ? want.friend.text : ''}`;
    if (key === lineKey) return;
    lineKey = key; night.setLines(want);
  }
  /** THE PROOF: the new hops go up in chunks, each server-stamped on ARRIVAL; offline they queue + land together (THE DROPPED SIGNAL) */
  const countQuietLate = () => lazyImport(import('../../errlog.js'), '../../errlog.js').then(m => { if (typeof m.countQuiet === 'function') m.countQuiet('late-proof'); }).catch(() => {});
  const matchLeft = () => !D && !!matchId && (!st.game || st.game.matchId !== matchId || (st.game.phase !== 'play' && st.game.phase !== 'count'));
  let lateSeen = '';
  function lateProof(why) {
    if (D || lateSeen === matchId || !proven) return;
    lateSeen = matchId;
    expectRefusal(`${nodePath()}/c`, `jaywalk: a proof chunk after the match ended (${why})`, 90_000, 'late-proof');
    expectRefusal(`${nodePath()}/e`, `jaywalk: the end after the match ended (${why})`, 90_000, 'late-proof');
  }
  let W = null;
  function newWriter() {
    if (W) W.close();
    W = createProofWriter({
      count: () => (dup() && W ? Math.min(log.length, W.state().sent) : log.length), pack: (a, b) => packLog(log.slice(0, b), a), entriesOf: c => { const l = logFromChunks(c); return l ? l.length : -1; },
      chunkMax: D ? DAILY_CHUNK_MAX : CLOCK.chunkMax, chunks: D ? DAILY_CHUNKS : CLOCK.chunks, flushMs: () => (isMatch ? CLOCK.flushMatchMs : CLOCK.flushMs), left: matchLeft, gone: roomLeftOf(() => (D ? '' : code)),
      onLate: why => { lateProof(why); if (why === 'dropped') countQuietLate(); },
      onDead: why => lazyImport(import('../../errlog.js'), '../../errlog.js').then(m => m.reportError(new Error(`JAYWALK: the proof log could not be completed (${why}) — the run can not count`), 'rules')).catch(() => {}),
      io: proofIo(nodePath), pipe: !!D,
    });
  }
  function flush(force) { if (proven && W && !dup()) W.flush(force); }
  /** the run is over: the last chunk, then `e` — the host's step ends the match on it (a signal: never read as a score) */
  function onOver() {
    mode = 'over'; overAt = performance.now(); shotAt = overAt + shotMs(run, course); queue.clear();
    if (isMatch && !outSrv) outSrv = srvNow();   // (S1: the moment MY end was written — the host's podium before it is a late one)
    keepOwnSplits(matchId, run.sp);
    awakeAt = 0; awake(false);
    quiet();
    flush(true);
    sendEnd();
  }
  /** `e` — behind the last chunk's acknowledgement (the writer); once (THE DAILY: daily-run.js writes its own `e`) */
  function sendEnd() {
    if (!proven || wroteE || D || !W || dup()) return;
    wroteE = true;
    W.end({ l: run.best, t: run.bestT, w: String(run.cause || '').slice(0, 12) });
  }
  /** S6 (a) — A DELIBERATE LEAVE mid-run */
  const roomGone = roomLeftOf(() => (D ? '' : code));
  function leaveEnd() {
    if (leftSent || !isMatch || !runLive() || wroteE || dup() || !W || !roomGone()) return;
    leftSent = true; wroteE = true;
    const r = replay({ seed: course.seed, mode: 'match', log: log.slice(0, W.state().sent), cv: course.cv });
    expectRefusal(`${nodePath()}/e`, 'jaywalk: a leaver’s end — already written', 20_000, 'late-proof');
    proofIo(nodePath).end({ l: r.lanes, t: r.tick, w: 'left' }).catch(() => {});
  }
  /** THE SHARE IMAGE's frame (shot.js#shotMs) … */
  function takeShot() {
    shotAt = 0;
    const m = matchId, r = run, c = course;
    night.snap(cv => {
      if (!cv || gone || m !== matchId) return;
      keepShot({ matchId: m, canvas: cv, lanes: r.best, line: lineOf(r, c), kidY: (night.kidScreenY() * cv.full - cv.top) / cv.height, kidX: night.kidScreenX() });
    }, 1080, 1080);
  }

  // ---- THE MATCH: the ghosts, the order, the count, out → Call the Winner → watching
  /** the others' hop logs → their ghosts */
  function feedGhosts(g, runs) {
    for (const u of Object.keys(g.participants || {})) {
      if (u === uid) continue;
      let G = ghosts.get(u);
      if (!G) {
        const p = (st.players && st.players[u]) || {};
        G = { ...createGhost(course.seed, 'match', course.cv), uid: u, n: 0, lastT: 0, hex: hexNum(p.color), name: nameOf(u), tagEl: h('div.jw-tag', { style: { '--c': colorHex(p.color) } }, nameOf(u)), tagKey: '', dir: 'u', outAt: 0, tag: null };
        tagsEl.append(G.tagEl); ghosts.set(u, G);
      }
      const node = runs && runs[u], c = node && node.c;
      if (c) for (let v = c[G.n]; v && typeof v.s === 'string'; v = c[G.n]) {
        const hops = unpackLog(v.s, G.lastT);
        if (!hops) break;
        feedGhost(G, hops, false);
        if (hops.length) G.lastT = hops[hops.length - 1].t;
        G.n++;
      }
      if (node && node.e) feedGhost(G, null, true);
    }
  }
  /** every ghost to THE WORLD's tick (ghosts.js: no new hop assumed · a late hop catches up · a death only once confirmed) */
  function stepGhosts(target) {
    const now = performance.now();
    for (const G of ghosts.values()) stepGhost(G, course, target, now);
  }
  /** (tests) every DRAWN ghost = the engine's state */
  function probe(list, F, wt) {
    for (const G of F ? [...list, F] : list) {
      const r = G.run;
      if (isOver(r)) { G.wasOut = true; continue; }
      if (G.wasOut) watch.undead++;
      watch.n++;
      if (G.held) { watch.held++; continue; }
      if (G.vis) { watch.air++; continue; }
      if (r.t !== wt) { watch.late++; continue; }
      const L = course.lane(r.st === 'hop' && r.k * 2 < 8 ? r.fy : r.st === 'hop' ? r.ty : r.y), x = Math.floor(kidAt(r).x * 1000);
      if (L.type !== 'water' && laneHit(L, wt, x)) watch.car++;
      if (r.st === 'idle' && L.type === 'water') { if (logUnder(L, wt, r.x) < 0) watch.water++; else watch.logs++; }
    }
  }
  /** who is still in, as far as this phone can tell: a ghost whose run goes on and whose own end has not been signalled */
  function inPlay(G, runs) { return !isOver(G.run) && !(runs && runs[G.uid] && runs[G.uid].e); }
  /** THE LIVE ORDER (the top corner), best first */
  function drawOrder(g, runs) {
    const rows = Object.keys(g.participants || {}).map(u => {
      const G = ghosts.get(u), me = u === uid, e = runs && runs[u] && runs[u].e;
      const lanes = me ? run.best : Math.max(G ? G.run.best : 0, e ? Number(e.l) || 0 : 0);
      const left = !me && !!e && e.w === 'left';
      return { u, me, lanes, left, out: !left && (me ? isOver(run) : !!e || (!!G && isOver(G.run))), name: nameOf(u), c: colorHex(playerOf(u).color) };
    }).sort((a, b) => b.lanes - a.lanes || (a.u < b.u ? -1 : 1));
    const key = rows.map(r => `${r.u}:${r.lanes}:${r.out ? 1 : r.left ? 2 : 0}:${r.u === followUid && watching ? 1 : 0}`).join('|');
    if (key === orderKey) return;
    orderKey = key;
    orderEl.replaceChildren(...rows.map(r => h('li', { class: [r.me ? 'is-me' : '', r.out ? 'is-out' : '', r.left ? 'is-left' : '', watching && r.u === followUid ? 'is-watched' : ''].filter(Boolean).join(' ') || null, style: { '--c': r.c } },
      h('i.jw-order-dot', { 'aria-hidden': 'true' }), h('span.jw-order-n', r.name), h('b', String(r.lanes)), r.out ? h('span.jw-order-out', 'OUT') : r.left ? h('span.jw-order-out', 'LEFT') : null)));
  }
  /** 3 · 2 · 1 · GO — from the match's own tick 0 once the first GO has landed (till then the count the host set) */
  function drawCount(g) {
    if (waitTap) { if (countKey) { countKey = ''; countEl.textContent = ''; rosterEl.classList.remove('is-on'); } return; }
    const t0 = course !== START ? go : g.playAt, left = t0 - srvNow();
    const txt = g.phase === 'final' || left < -700 ? '' : left <= 0 ? 'GO' : left > 3000 ? '' : String(Math.ceil(left / 1000));
    const key = course === START && left <= 0 ? 'GET READY' : txt;
    if (key === countKey) return;
    // THE NAMES AT THE START: through the 3 · 2 · 1 every name shows ONCE, lined up; gone at GO
    const counting = /^[123]$/.test(key) || key === 'GET READY';
    if (counting) {
      const us = Object.keys(g.participants || {}).sort((a, b) => (a === uid ? -1 : b === uid ? 1 : a < b ? -1 : 1)), rk = us.join('|');
      if (rk !== rosterKey) { rosterKey = rk; rosterEl.replaceChildren(...us.map(u => h('span', { class: u === uid ? 'is-me' : null, style: { '--c': colorHex(((st.players && st.players[u]) || {}).color) } }, nameOf(u)))); }
    }
    rosterEl.classList.toggle('is-on', counting);
    countKey = key; countEl.textContent = key; countEl.className = `jw-count${key === 'GO' ? ' is-go' : key.length > 2 ? ' is-wait' : ''}`;
    if (key && key.length <= 2) { countEl.classList.remove('is-pop'); void countEl.offsetWidth; countEl.classList.add('is-pop'); }
  }
  /** whom the camera follows: your pick, else THE LEADER */
  function chooseFollow(runs) {
    const all = [...ghosts.values()].filter(G => !G.behind), live = all.filter(G => inPlay(G, runs));
    if (followPick && live.some(G => G.uid === followPick)) return followPick;
    followPick = '';
    const pool = live.length ? live : all;
    let best = null;
    for (const G of pool) if (!best || G.run.best > best.run.best || (G.run.best === best.run.best && G.uid === followUid)) best = G;
    return best ? best.uid : '';
  }
  /** a tap while watching: the next player still in */
  function nextFollow() {
    if (!watching || final || callEl) return;
    const runs = runsNow(), live = [...ghosts.values()].filter(G => !G.behind && inPlay(G, runs)).sort((a, b) => b.run.best - a.run.best || (a.uid < b.uid ? -1 : 1));
    if (live.length < 2) return;
    const i = live.findIndex(G => G.uid === followUid);
    followPick = live[(i + 1) % live.length].uid;
  }
  /** the line over the watcher's view: who they watch · their call · what the room waits for */
  function drawWatch(g, runs) {
    let txt = '';
    if (watching && !final) {
      const live = [...ghosts.values()].filter(G => !G.behind && inPlay(G, runs)), F = ghosts.get(followUid);   // (S7: a lost phone is no one to watch)
      if (live.length && F) txt = `WATCHING ${F.name}${live.length > 1 ? ' · TAP FOR THE NEXT' : ''}`;
      else {
        // (everyone seen is out: the room waits for an end not yet arrived — a dropped signal gets its time)
        const wait = Object.keys(g.participants || {}).filter(u => !(runs && runs[u] && runs[u].e) && !(u === uid && wroteE));
        txt = g.unproven ? 'WAITING FOR THE END' : wait.length ? `WAITING FOR ${nameOf(wait[0])}${wait.length > 1 ? ` + ${wait.length - 1}` : ''} · NO SIGNAL` : 'THE END';
      }
      if (dup()) txt = `PLAYING IN YOUR OTHER TAB${txt ? ` · ${txt}` : ''}`;   // (FIX B: a yielded tab watches its own match)
      if (callLine) txt += ` · ${callLine}`;
    }
    if (txt === watchKey) return;
    watchKey = txt; watchEl.textContent = txt;
  }
  /** OUT in a match: the cause, then Call the Winner, then watching */
  function afterOut(g, runs) {
    liveRuns = runs;
    const since = performance.now() - overAt;
    const ship = run.st === 'taken';
    if (!outCard && mine(g) && since < 60000 && overAt > 0 && (!ship || since > 1500)) {
      outCard = h(`div.jw-outcard${ship ? '.is-ship' : ''}`, h('div.jw-outcard-k', ship ? 'THE FINISH LINE' : 'OUT'), h('div.jw-fin-cause', `${ship ? 'YOU ' : ''}${lineOf(run, course)}`), h('div.jw-outcard-n', `${run.best} ${run.best === 1 ? 'LANE' : 'LANES'}`));
      overEl.append(outCard);
      setTimeout(() => { if (outCard) outCard.classList.add('is-gone'); }, ship ? 3600 : 2300);
    }
    if (!watching) { watching = true; night.resetKid(); }
    root.classList.add('is-watching');
    if (!callDone && mine(g) && run.st === 'out' && since > 1500 && g.phase === 'play' && !g.unproven && wroteE) {
      callDone = true;
      const cands = [...ghosts.values()].filter(G => inPlay(G, runs)).map(G => G.uid), made = runs && runs[uid] && runs[uid].k;
      const path = `${nodePath()}/k`;
      // (THE POLISH PASS — THE LATE k WRITE: docs/jaywalk.md)
      callEl = showCall({ canPick: u => !(liveRuns && liveRuns[u] && liveRuns[u].e != null), expect: 'jaywalk call: the match moved on before the pick landed', overlay: overEl, game: g, st: { live: { calls: made ? { [uid]: made } : {} } }, me: uid, player: u => st.players[u] || { name: 'GHOST', color: 'cyan', avatar: 'ghost' }, candidates: cands, path,
        line: u => { const G = ghosts.get(u), n = G ? G.run.best : 0; return `${n} ${n === 1 ? 'LANE' : 'LANES'}`; }, intro: n => `${n} still hopping — who goes the farthest? A right call earns game-night points.`,
        ended: () => !st.game || st.game.phase !== 'play' || st.game.matchId !== matchId, onState: msg => { callLine = msg === 'NO CALL' ? '' : msg; callEl = null; }, isDestroyed: () => gone });
    }
  }

  function pumpMoments(g, runs) {
    const g0 = firstGo(runs), ids = Object.keys(g.participants || {}).filter(u => u === uid ? mine(g) && (!runs[u] || onTime(runs[u], g0) || !goOf(runs[u])) : onTime(runs[u], g0)), ends = {}, lanes = {};
    let live = null;
    try { live = new Set(liveOf({ code, matchId, tree: runs, now: srvNow(), online: null }).uids); } catch { live = null; }
    for (const u of ids) {
      const e = runs[u] && runs[u].e, G = ghosts.get(u);
      ends[u] = e || (u !== uid && ((live && !live.has(u)) || lostFor(G, performance.now())) ? { w: 'quiet', l: G ? G.run.best : 0 } : null);   // (S7: a ghost held 8 s — a lost phone — is out of the count, never an OUT)
      lanes[u] = u === uid ? run.best : Math.max(G ? G.run.best : 0, e ? Number(e.l) || 0 : 0);
    }
    const own = mine(g) && run && isOver(run) ? { w: run.st === 'taken' ? 'taken' : run.cause, l: run.best } : null;
    mom.pump({ ids, me: uid, ends, mine: own, lanes, quiet: !!outCard && !outCard.classList.contains('is-gone') });
  }
  /** where a fallen ghost lies on the stage now: [x, y, a cell's width] (px) — null when it is not over, taken, or off the screen */
  function ghostAt(u) {
    const G = ghosts.get(u);
    if (!G || !isOver(G.run) || G.run.st === 'taken' || !night) return null;
    const x = G.run.x / FP, y = G.run.y + 0.5, p = night.project(x, y), sx = p[0], sy = p[1], q = night.project(x + 1, y)[0];
    if (!(sx > 0.03 && sx < 0.97 && sy > 0.12 && sy < 0.96)) return null;
    return [sx * stageW, sy * stageH, Math.abs(q - sx) * stageW];
  }

  /** THE GRAVESTONES: the kid on screen now (px), or null */
  function kidOnScreen(r) {
    if (!r || isOver(r) || !night) return null;
    const x = r.x / FP, y = r.y + 0.5, p = night.project(x, y), q = night.project(x + 1, y)[0];
    return [p[0] * stageW, p[1] * stageH, Math.abs(q - p[0]) * stageW];
  }

  // ---- THE RUN's STEP — the frame's, and with no frame the timer's … → the clock's tick
  let frameAt = 0, blank = 0, wakeT = 0, wakes = 0;
  function advance(now, framed) {
    if (isMatch && now - lastPump > 100) { lastPump = now; syncMatch(st.game); }
    if (mode === 'wait') return null;
    const c = JW_CLOCK_OLD ? tickNow() : tickAt(framed ? FC.at(now, t0srv, t0perf) : FC.saw(srvNow()), go, TICK_HZ);
    if (mode === 'run') {
      let n = 0;
      const most = framed ? CATCH_UP : WAKE_UP;
      while (run.t < c.t && !isOver(run) && n++ < most) tick();
      if (!framed || calm >= (isMatch ? 2 : CALM) || ++held > (isMatch ? 2 : 6)) { held = 0; flush(false); }
      if (isOver(run)) onOver();
      else if (sndOn && now - awakeAt > 1000) { awakeAt = now; awake(true); }
    }
    return c;
  }
  function afterStep() {
    if (mode === 'over' || (isMatch && st.game && st.game.phase === 'final')) endScreen();
    { const RH = globalThis.__nsRunHold; if (RH && (RH.on || RH.wait) && !holdsRun()) pingRouter(); }
  }
  /** the run NOW — never on a hidden page */
  function wake() {
    if (gone || !night || document.visibilityState === 'hidden') return;
    wakes++; advance(performance.now(), false);
    if (blank >= 2 && performance.now() >= shotAt) shotAt = 0;   // (missed)
    afterStep();
  }
  const wakeNow = () => { if (performance.now() - frameAt >= NOFRAME_MS) wake(); };
  /** `blank` = the timer's turns since the last frame: TWO = no frames; ONE = a busy moment, its frame comes next */
  const wakeTick = () => { if (++blank >= 2) wakeNow(); };
  const wakeOn = on => { clearInterval(wakeT); blank = 0; wakeT = on && !gone ? setInterval(wakeTick, WAKE_EVERY_MS) : 0; };

  // ---- the frame
  function frame(now) {
    if (gone) return;
    raf = requestAnimationFrame(frame); frameAt = performance.now(); blank = 0;
    // (H5B — the GAME LOOK is read LIVE: it re-themes this screen at once)
    if (night && root && (todDirty || now - todAt > 1000)) {
      todDirty = false; todAt = now;
      const g0 = st.game, r = todFor(isMatch && g0 && g0.lk, (seasonRun && seasonRun.day) || dayOfRun(serverNow())), k = `${r.tod}|${r.overcast ? 1 : 0}|${Math.round(r.el * 2)}`;
      if (k !== todKey) { todKey = k; TODV = r; night.setTod(r); look = r.look; root.dataset.look = r.look; root.dataset.tod = r.tod; }
    }
    const dt = last ? Math.min(250, now - last) : 16.7;
    last = now;
    if (!night || document.visibilityState === 'hidden') return;
    if (waitTap && D) { if (now - veilAt < 500 && performance.now() - veilFrom > VEIL_WARM && !(night.startBusy && night.startBusy())) return; veilAt = now; }   // (SMOOTH 4 · Grok's P0-4 …)
    const t0 = performance.now(), g = st.game;
    const c = advance(now, true);
    let a = mode !== 'run' ? 0 : JW_CLOCK_OLD ? (run.t < c.t || c.t < 0 ? 0 : c.a) : partAt(run.t, c);
    let drawRun = run, extra = null;
    if (isMatch && c) {
      const runs = runsNow();
      if (!revealed && srvNow() >= go - 260) { revealed = true; night.setReveal(1); }
      const alive = mode === 'run' && !isOver(run), wt = alive ? run.t : Math.max(0, c.t), wa = alive ? a : c.t < 0 ? 0 : c.a;
      stepGhosts(wt);
      if (mode === 'over') afterOut(g, runs);
      const held = performance.now() - overAt > hold();
      if (watching && held) {
        const f = chooseFollow(runs);
        if (f !== followUid) { followUid = f; const F = ghosts.get(f); if (F) { night.setKidColor(colorHex(((st.players && st.players[f]) || {}).color)); night.resetKid(); } }
      }
      const F = watching && held ? ghosts.get(followUid) : null;
      if (F) { drawRun = F.run; a = isOver(F.run) || F.held || F.run.t < wt ? 0 : wa; }
      const list = [];
      for (const G of ghosts.values()) if (G !== F && !G.behind) list.push(G);
      extra = { ghosts: list, t: wt + wa, a: wa, off: F ? F.vis : null, own: drawRun === run };
      if (TEST) probe(list, F, wt);
      drawOrder(g, runs); drawWatch(g, runs);
      if (mom && runs && course !== START && c && c.t >= 0 && !root.classList.contains('is-over')) {
        if (now - momAt > 100) { momAt = now; pumpMoments(g, runs); }
        mom.frame(now, ghostAt, () => kidOnScreen(drawRun));
      }
    }
    if (isMatch || D) drawCount(g);
    drawLines(mine(g) && drawRun === run);
    night.draw(drawRun, course, a, dt, extra); duckMoment();
    if (shotAt && performance.now() >= shotAt) takeShot();
    const placed = [], counting = !!rosterEl && rosterEl.classList.contains('is-on');
    if (extra) {
      const shown = counting ? [] : extra.ghosts.filter(G => G.tag), lead = new Map();
      for (const q of tagGroups(shown.map(G => ({ id: G.uid, x: G.run.x / FP, y: G.run.y, best: G.run.best, name: G.name })))) lead.set(q.lead, q.text);
      for (const G of ghosts.values()) {
        const text = lead.get(G.uid), tg = text ? G.tag : null;
        if (tg) { while (placed.some(q => Math.abs(q[0] - tg[0]) < 84 && Math.abs(q[1] - tg[1]) < 19)) tg[1] -= 20; placed.push(tg); if (text !== G.tagText) { G.tagText = text; G.tagEl.textContent = text; if (TEST && /\+\d$/.test(text)) mergedSeen = text; } }
        const key = tg ? `${Math.round(tg[0])},${Math.round(tg[1])}` : '';
        if (key !== G.tagKey) { G.tagKey = key; if (tg) { G.tagEl.style.transform = `translate3d(${Math.round(tg[0])}px,${Math.round(tg[1])}px,0) translate(-50%,-100%)`; G.tagEl.style.opacity = '1'; } else G.tagEl.style.opacity = '0'; }
      }
    }
    quietNow = mode !== 'run' || isOver(run) || !c || c.t < 0 || !!final || !!localEnd;
    if (!final && !localEnd) tiers.sample(now, performance.now() - t0);
    if (!pinned) tiers.tick(now);
    if (TEST && frames.length < 20000) { frames.push(dt); cost.push(performance.now() - t0); stamps.push(now); places.push(c ? c.t + c.a : 0); }
    const shownBest = watching && drawRun !== run ? drawRun.best : run.best;
    if (shownBest !== lanesShown) {
      lanesShown = shownBest; count.set(shownBest);
      if (shownBest > 0) { popN ^= 1; lanesEl.classList.remove('is-pop', 'is-pop2'); lanesEl.classList.add(popN ? 'is-pop2' : 'is-pop'); }
    }
    if (++calm > CALM) { if (calm === CALM + 1) count.bake(); else if (sndOn) SFX.armNext(); }
    if (markUntil && now > markUntil) { markEl.textContent = ''; markUntil = 0; }
    if (arriveEl && arriveEl.on() && !arriveNow()) arriveEl.hide();
    afterStep();
  }

  // ---- the end
  function endScreen() {
    const g = st.game;
    if (isMatch) {
      // (the match is over — the host's step: the podium for everyone) … …
      if (final && g && g.phase === 'final' && resKey(g) !== finalRes) { final.destroy(); final = null; if (finalWrap) { finalWrap.remove(); finalWrap = null; } showFinal(podiumGame(g)); return; }
      if (!g || g.phase !== 'final' || final || runLive()) return;
      { const RH = globalThis.__nsRunHold; if (RH && RH.on) return; }
      const ship = mode === 'over' && Object.values(g.results || {}).some(r => r && r.x) && tickNow().t < MODES.match.cap + SHIP_SEEN;
      if (ship || (mode === 'over' && performance.now() - overAt < hold())) return;
      if (!g.unproven && liveWait.wait({ code, matchId, runs: runsNow(), presence: st.presence, now: srvNow(), skip: uid }).length) return;
      showFinal(podiumGame(g));
      return;
    }
    if (performance.now() - overAt < hold()) return;
    if (D) { if (!localEnd) { localEnd = D.end(isOver(run), lineOf(run, course), run.sp.slice(), run.ms === 1, run.best); root.classList.add('is-over'); root.append(localEnd); night.rest(true); } return; }
    if (proven) {
      if (g && g.phase === 'final') { if (!final) { hideLocalEnd(); showFinal(g); } }
      else if (!final && !localEnd && performance.now() - overAt > 6000) showLocalEnd(true);
      return;
    }
    if (!localEnd) showLocalEnd(false);
  }
  /** the console's podium frame; its body = this game's end screen (victory.js#finalScene) */
  function showFinal(g) {
    const solo = soloGame(g);
    if (callEl) { callEl.remove(); callEl = null; }
    if (outCard) { outCard.remove(); outCard = null; }
    final = createFinal({ game: g, rows: finalRows(g, code), players: st.players, me: uid, presence: st.presence, kicker: solo ? 'JAYWALK · SOLO' : 'JAYWALK · MATCH', mode: solo ? 'SOLO' : 'MATCH', winnerLine: nm => `${nm} WENT THE FARTHEST` });
    finalWrap = h('div.jw-final', final.el);
    root.classList.add('is-over'); root.append(finalWrap); night.rest(true);
    finalRes = resKey(st.game || g);
    clearTimeout(plainT);
    if (!solo) { const rows = finalRows(g, code).slice(0, 3), F = final; plainT = setTimeout(() => plainList(F, rows), PLAIN_AFTER_MS); }
  }
  function plainList(F, rows) {
    if (gone || F !== final || !F.el.isConnected || F.el.querySelector('.eb.has-rows') || F.el.querySelector('.jw-fin-plain')) return;
    const body = F.el.querySelector('.final-body') || F.el, n = r => Math.max(0, Math.floor(Number(r.lanes) || 0));
    const P = h('div.jw-fin-plain', h('ol', ...rows.map(r => h('li', { class: r.uid === uid ? 'is-me' : null }, h('b', String(r.rank)), h('span', nameOf(r.uid)), h('i', `${n(r)} ${n(r) === 1 ? 'LANE' : 'LANES'}`)))));
    body.append(P);
    // (the block that comes LATE — a slow line — takes over: the plain list goes)
    const iv = setInterval(() => { if (!P.isConnected || gone) { clearInterval(iv); return; } if (F.el.querySelector('.eb.has-rows')) { P.remove(); clearInterval(iv); } }, 500);
    setTimeout(() => clearInterval(iv), 30000);
  }
  /** a SOLO run's own end: UNPROVEN (no proof → the match can't reach the console's podium) — or proven but the signal is gone (`waiting`: … */
  function showLocalEnd(waiting) {
    const body = h('div.final-body.jw-fin-local');
    buildEnd(body, { line: lineOf(run, course), lanes: run.best, note: waiting ? 'NO SIGNAL — YOUR RUN COUNTS WHEN IT IS BACK' : whyNot === 'dup' ? NOT_HERE_DUP : 'NOT COUNTED — NO LINE TO THE BOARD' });
    const again = waiting ? null : h('button.btn.btn-primary.btn-block', { type: 'button', 'data-pad': 'a', onclick: () => { if (fresh) return; fresh = true; again.classList.add('is-busy'); setTimeout(() => { if (fresh && localEnd) { again.firstChild.textContent = 'CONNECTING…'; connSeen = performance.now(); } }, CONN_AFTER_MS); freshRun().then(ok => { if (ok) return; fresh = false; if (gone || !localEnd) return; hideLocalEnd(); reset(); asked = true; unproven('again'); }); } }, h('span', 'PLAY AGAIN'));
    const PN = globalThis.__nsPlayNow, soloRoom = !!(PN && PN.isSolo && PN.isSolo());
    const leave = h(`button.btn.${waiting ? 'btn-primary' : 'btn-ghost'}.btn-block`, { type: 'button', 'data-pad': waiting ? 'a' : 'b', onclick: () => { leave.classList.add('is-busy'); Promise.resolve(soloRoom ? PN.leave() : backToLobby()).catch(() => leave.classList.remove('is-busy')); } }, h('span', soloRoom ? 'BACK HOME' : 'BACK TO THE ROOM'));
    localEnd = h('div.jw-final.jw-local', h('div.jw-local-in', body, h('div.jw-local-foot', again, leave)));
    root.classList.add('is-over'); root.append(localEnd); night.rest(true);
  }
  /** PLAY AGAIN after an UNPROVEN run: a match of its own (fresh.js) */
  const freshRun = () => (dup() ? Promise.resolve(false) : lazyImport(import('./fresh.js'), './fresh.js').then(F => F.freshRun({ matchId, uid, gone: () => gone })).catch(() => false));
  function hideLocalEnd() { if (localEnd) { localEnd.remove(); localEnd = null; root.classList.remove('is-over'); } }

  /** THE MATCH, from the room's state (+ a light pump from the frame: the count's own moments are not state changes) */
  function syncMatch(g) {
    if (!g || !night) return;
    if (!leftSent) leaveEnd();   // (S6 (a): the room is being left — the end goes up now)
    const runs = runsNow();
    if (mine(g) && !asked && !haveGo && (g.phase === 'play' || (g.phase === 'count' && srvNow() >= g.playAt - GO_EARLY_MS))) askGoMatch();
    const S = startOf(g, runs, code);
    const myN = runs && mine(g) ? runs[uid] : null, E = S ? matchVersion(S) : 1;
    if (S && runs && myN && myN.go > 0 && myN.cv == null && !cvAsked && mine(g) && !dup()) {
      cvAsked = true; const m = matchId, p = `${nodePath()}/cv`;
      expectRefusal(p, 'jaywalk cv: the rules are not re-published yet (J2) — the match plays v1');
      dbSet(dbRef(p), E).then(() => { if (!gone && m === matchId) { cvMine = E; sync(); } }, () => { if (!gone && m === matchId) { cvMine = runVersion(null, E, myN.go) || E; sync(); } });
    }
    const late = !!myN && goOf(myN) > 0 && S && !onTime(myN, S.g0);
    const V = !mine(g) || g.unproven || late ? E : cvAsked ? cvMine || (S && srvNow() >= S.playAt ? E : 0) : myN && myN.cv != null ? nodeVersion(myN, E) || E : S && srvNow() >= S.playAt ? E : 0;
    if (S && V && (course.seed !== S.seed || go !== S.playAt || course.cv !== V) && (runs || g.unproven)) { if (TEST) adopts.push({ at: Math.round(srvNow() - S.playAt), seed: S.seed, t: run.t, hops: log.length, cv: V }); adoptMatch(S, runs, V); }
    const myNode = runs ? runs[uid] : null;
    lateGo = !!myNode && goOf(myNode) > 0 && !onTime(myNode, firstGo(runs));
    proven = !lateGo && ((haveGo && !g.unproven && mine(g)) || everProven);
    if (dup()) proven = false;   // (FIX B: a yielded duplicate tab is never proven — it writes nothing)
    if (proven) everProven = true;
    if (proven && mode === 'over' && !wroteE && run && isOver(run)) sendEnd();
    if (course !== START && runs) feedGhosts(g, runs);
  }
  function sync() {
    const g = st.game;
    if (!g || !night) return;
    const d = dup() && !D;
    if (d !== wasDup) {
      if (isMatch && course !== START) { go = 0; if (!d) { watching = false; followUid = ''; followPick = ''; callDone = false; if (root) root.classList.remove('is-watching'); } }
      if (!isMatch && d && proven) { soloHeld = true; proven = false; } else if (!isMatch && !d && soloHeld) { soloHeld = false; proven = true; }
      wasDup = d;
    }
    if (isMatch) { syncMatch(g); if (final) final.refresh(); return; }
    if (D) { if (!asked && !waitTap) { asked = true; D.start().then(r => { if (!gone && r) adopt(r.go, null, true, r.seed, r.cv === 2 || r.cv === 3 ? r.cv : 1); }, () => {}); } return; }
    if (g.phase === 'play' && mine(g) && soloGame(g)) {
      const runs = runsNow(), n = runs ? runs[uid] : null;
      if (waitTap && n && n.go > 0) { waitTap = false; hideStart(); }
      if (!waitTap) askGo();
    }
    // (a refresh on the podium: the run in the node, replayed to its end, stands behind the frame)
    if (g.phase === 'final' && mode === 'wait' && mine(g) && soloGame(g) && st.liveKey === liveKeyFor(g)) {
      const node = st.live && st.live.runs ? st.live.runs[uid] : null;
      asked = true; clearTimeout(goTimer);
      if (node && node.go > 0) { adopt(node.go, node.c, true, null, cvOfNode(node)); wroteE = true; mode = 'over'; overAt = -1e9; } else { proven = true; mode = 'over'; overAt = -1e9; }
    }
    if (final) final.refresh();
  }
  /** back on screen: the clock re-read, the run at once … */
  const onVis = () => { last = 0; if (document.visibilityState !== 'hidden') { anchor(); wakeOn(true); wake(); } else { wakeOn(false); awakeAt = 0; awake(false); } };

  return {
    mount(el, state) {
      st = state; code = state.code; uid = state.uid; matchId = state.game ? state.game.matchId : '';
      const g = state.game;
      D = state.jwDaily || null; isMatch = !D && !!g && !soloGame(g);
      if (D) D.stop = () => { if (mode === 'run' && !isOver(run)) onOver(); return W ? W.settled() : null; };   // (→ the last chunk answered …)
      build(el);
      if (!night) {
        if (++glTries < GL_TRIES) setTimeout(() => { if (gone || night) return; if (arriveEl) { arriveEl.destroy(); arriveEl = null; } if (mom) { mom.destroy(); mom = null; } if (offSize) { offSize(); offSize = null; } this.mount(el, st); }, GL_AGAIN_MS);
        else lazyImport(import('../../errlog.js'), '../../errlog.js').then(m => m.reportError(new Error('JAYWALK: no WebGL context after every try'), 'jaywalk')).catch(() => {});
        return;
      }
      reset();
      if (isMatch) root.classList.add('is-match');
      else if (!(performance.now() - (globalThis.__nsAgainAt || -1e9) < 3000)) showStart();
      addEventListener('gamepadconnected', onPad);
      try { if (navigator.getGamepads && [...navigator.getGamepads()].some(Boolean)) padOn(); } catch { /* no pads */ }
      if (TEST) globalThis.__jwGame = {
        state: () => ({ mode, waiting: waitTap, heldMs, wakes, veiled: !!root && root.classList.contains('is-veiled'), pad: !!offPad, proven, haveGo, matchId, holds: holdsRun(), liveWaited: liveWait.waited(), go, seed: course.seed, cv: course.cv || 0, t: run.t, st: run.st, x: run.x, y: run.y, wall: run.wall / FP, best: run.best, cause: run.cause, over: isOver(run), hops: log.length, sent: W ? W.state().sent : 0, chunks: W ? W.state().chunks : 0, acked: W ? W.state().acked : 0, lateGo, final: !!final, localEnd: !!localEnd, scenes: scenesMade,
          lines: { best: lines.best, friends: lines.friends.map(f => `${f.n} ${f.v}`), record, shown: lineKey, flash: lanesEl.classList.contains('is-flash'), gold: lanesEl.classList.contains('is-record') },
          isMatch, merged: mergedSeen, watching, follow: followUid, dup: dup(), whyNot, outSrv, finalRes, leftSent, plain: !!(root && root.querySelector('.jw-fin-plain')), moments: mom ? mom.info() : null, call: !!callEl, callLine, count: countKey, watch: watchKey, order: [...orderEl.children].map(li => li.textContent), outs: [...orderEl.querySelectorAll('.is-out')].length, lefts: [...orderEl.querySelectorAll('.is-left')].length,
          ghosts: [...ghosts.values()].map(G => ({ uid: G.uid, t: G.run.t, y: G.run.y, best: G.run.best, st: G.run.st, hops: G.log.length, tag: !!G.tag, held: G.held, done: G.done, behind: G.behind, fade: +(G.fade || 0).toFixed(2), x: G.run.x / FP, name: G.name, shown: !!G.tagKey, text: G.tagEl.textContent })),
          roster: rosterEl && rosterEl.classList.contains('is-on') ? [...rosterEl.children].map(e => e.textContent) : [],
          adopts: adopts.slice(), seen: { ...watch }, g0: st.game ? st.game.g0 || 0 : 0,
          snd: { cues: SFX.cues(), wanted: SFX.wanted().map(q => q.id), by: SFX.totals().by, ducked: ducked != null },
          arrive: arriveEl ? arriveEl.text() : '', tier: night ? night.tier() : -1, info: night ? night.info() : null, season: night ? night.season() : null, kidPx: night ? night.kidHeightPx() : 0, lk: st.game ? st.game.lk || null : null, tod: night && night.tod ? night.tod() : null }),
        hop, syncs: () => syncs.slice(), frames: () => frames.slice(), cost: () => cost.slice(), clearMerged() { mergedSeen = ''; }, clearFrames() { frames.length = 0; cost.length = 0; stamps.length = 0; places.length = 0; },
        /** (DAY SMOOTH's check) every frame: [its timestamp, where the movers stood — the clock's tick + its part] · the switches this page asked for */
        even: () => stamps.map((t, i) => [t, places[i]]), sw: () => ({ clock: JW_CLOCK_OLD ? 'old' : 'frame', ...OLD }),
        /** every frame so far: [ms after tick 0, the frame's length, its own work] — THE START's measure */
        timeline: () => { const z = t0perf + (go - t0srv); return frames.map((d, i) => [Math.round(stamps[i] - z), +d.toFixed(1), +cost[i].toFixed(1)]); },
        setTier(t) { pinned = t != null; if (t != null) tiers.set(t); },
        /** (LAST MILE's proof) a tier step the way the rule makes one: queued in play, made at the next quiet moment · what waits (-1 = nothing) */
        askTier(t) { tiers.ask(t); }, tierPending: () => tiers.pending(), quiet: () => quietNow,
        bot(on, o) { if (!on) { bot = null; return; } lazyImport(import('./bot.js'), './bot.js').then(B => { const q = { seed: `${course.seed}${uid}`, ...(o || {}) }; bot = q.steady ? B.steadyBot(q) : B.greedyBot(q); }); },
        follow: nextFollow,
      };
      document.addEventListener('visibilitychange', onVis); addEventListener('pageshow', wakeNow); addEventListener('focus', wakeNow);
      sync();
      raf = requestAnimationFrame(frame);
      frameAt = performance.now(); wakeOn(document.visibilityState !== 'hidden');
    },
    holdsRun,
    update(state) { st = state; if (matchLeft()) lateProof('seen');
      if (night) sync(); },
    unmount() {
      gone = true; cancelAnimationFrame(raf); wakeOn(false); clearTimeout(goTimer);
      if (offGL) offGL();
      document.removeEventListener('visibilitychange', onVis); removeEventListener('pageshow', wakeNow); removeEventListener('focus', wakeNow); document.body.classList.remove('jw-on');
      awake(false);
      if (mode === 'run' && run && !isOver(run)) flush(true);
      leaveEnd();   // (S6 (a) — a LEAVE whose frames never saw it: the end goes up now, straight)
      if (W) W.close();
      if (offControls) offControls();
      removeEventListener('gamepadconnected', onPad); if (offPad) { offPad(); offPad = null; } clearTimeout(padT); padEl = null;
      if (final) final.destroy();
      quiet();
      try { SFX.stopAll(); } catch { /* silent */ }
      if (night) {
        // (PLAY AGAIN's remount (INSTANT AGAIN): the scene kept warm; anything else frees it at once)
        if (performance.now() - (globalThis.__nsAgainAt || -1e9) < 3000) park(play, night); else { night.destroy(); keepShot(null); try { SFX.release(); } catch { /* silent */ } }
      }
      if (arriveEl) { arriveEl.destroy(); arriveEl = null; }
      if (mom) { mom.destroy(); mom = null; } if (offSize) { offSize(); offSize = null; } if (offTall) { offTall(); offTall = null; }
      if (root) root.remove();
      root = null; night = null;
    },
  };
}
