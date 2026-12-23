// LIGHTS OUT — THE LAB (P1, THE NETWORK SPIKE — docs/lightsout.md "THE LAB"): /lightsout-lab — noindex, linked from nowhere. NO ART: a
// plain top-down canvas over the real engine + the real lockstep net, to FEEL the input delay and MEASURE the net on real phones.
//   HOST A ROOM / JOIN by code (real phones) · ADD A BOT / ?bots=N (1 … 3; 4 with &watch=1): each bot = its own anonymous Firebase
//   connection in a Web Worker (lab-bot.worker.js) — real round trips through the database, never a local shortcut.
//   ?delay=N (2 … 8) the input delay · ?desync=1 bends THIS phone's world 10 s in (the alarm must fire) · ?drop=N seat N's bot vanishes
//   10 s in (IDLE must follow; &back=8 → it returns 8 s later and is woken) · ?drop=me this phone goes silent (&back=8 the same way) ·
//   ?auto=1 this phone's player is the bot brain · ?watch=1 this phone takes no seat · ?seed=N · ?skill=-1|0|1|2 the bots' (−1 = they give up) ·
//   ?mins=M a measured session: runs follow each other until M minutes were played; the totals land in window.__lo.result.
// P2, NET FEEL (docs/lightsout.md "THE FEEL RULE"): the picture is THE PICTURE's world (the lockstep's predicted one), the player's own
//   trooper answers the thumb in the next frame (feel.js#ownAhead), a correction eases. Its switches:
//   ?predict=0 the instant own trooper OFF (the A/B) · ?rollback=0 plain lockstep (P1) / ?rollback=N another window (ticks, ≤ 40) ·
//   ?delay=1 … 8 — a delay in the address is THIS phone's own (and its bots'); the room's `meta.d` holds what the rules take (2 … 8) ·
//   ?spike=N injects hangs: N in 1,000 chunk writes of this phone (and of its bots) wait 150 … 600 ms, seeded.
//   THE NET PANEL: freezes · rollbacks (a minute, the deepest, p95) · what a re-run costs here · the drawn fixes · every wait by its
//   class (OWN ACK · REMOTE · THROTTLED) · how fast the own trooper answers the thumb (measured on this device) · every other seat's line.
//   A REAL SECOND DEVICE: the room shows its JOIN LINK — a laptop, a PC, a friend's phone; each device's panel shows its own numbers and
//   what it sees of every other seat.
// P4, CORE RULES (docs/lightsout.md "THE RULES" · "THE LAB"): the lab plays THE REAL RUN on the gray box — the starting gun on the start
//   screen (RAILGUN / LASER, one tap, kept on this phone; it travels in the input log, so a refresh keeps it), THE PICK between waves
//   (3 cards, 10 s; solo no timer), THE OVERLORD's health bar, CALL IT A NIGHT in OVERTIME, a rough end card (the wave reached, the awards).
//   PRACTICE = a LOCAL run (lab-local.js: the same net + engine over a tree in this page's memory — nothing leaves the phone), with bots
//   (they move, revive and pick like a player) and THE LAB's own switches: ?wave=N (jump to a wave, with the cards a run would hold by then) ·
//   ?god=1 (nothing hurts) · ?local=1 · ?bots=N · ?gun=0|1. A run with a switch on is local by force: it can never reach THE BOARD.
// P8, THE SOUND (docs/lightsout.md "THE SOUND"): cues.js reads the picture right after it is drawn and says which sound; sfx.js plays it on the
//   site's own engine (the first touch unlocks it; the Effects slider + the mute rule above it). The SOUND button (the lobby + a run) turns it
//   off on this phone, `?sound=0|1` for one visit. The run never waits for a sound, and plays silently without any.
// NOTHING COUNTS: no profile, no XP, no board. The only server call is the replay's verdict (/api/report { lo }) at the end of a run.
import { installWsMeter, FRAME_OVERHEAD } from './wsmeter.js';
import { h } from '../../ui/dom.js';
import { initFirebase, isConfigured, want, goOffline, goOnline } from '../../firebase.js';
import { useEmulator } from '../../identity.js';
import { api } from '../../profile/api.js';
import { reportError } from '../../errlog.js';
import { pageDb } from './lab-db-page.js';
import { createNet, createHist, hostMatch, takeSeat, startMatch, roomDelay, MATCH_RE, loRoot } from './net.js';
import { replayTree } from './replay.js';
import { botInput, botMemory } from './bot.js';
import { lockHalves, gunHalf, pickHalf, labOf, awardsOf, causeName, bossWave, speedOf, LOCK_RELEASE, STOP_BYTE, UP, DOWNED, VOTE_ON, VOTE_OFF, PH_OPEN, PH_WAVE, PH_PICK, PH_REST, A_DROP, offerOf } from './engine.js';
import { IDLE, WAKING, PLAYING } from './lockstep.js';
import { createView, SEAT_COLORS, SEAT_NAMES } from './lab-view.js';
import { ownAhead, ownNow, createThumb } from './feel.js';
import { benchResim } from './lab-bench.js';
import { FP, ALIEN, NET, TICK_MS, TICK_HZ, GUNS, CARDS, CATS, RARE_NAMES, PICK, EVENTS, STICK } from './tuning.js';
import { createLocalDb, localBot } from './lab-local.js';
import { inputStats } from './hold.js';
import { seedFor, skyOf, skyRow } from './look.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { createCues } from './cues.js';

const meter = installWsMeter();   // (before initFirebase() loads the SDK: the socket it opens is the counted one)
// THE iPHONE FIX PASS (Dec 16) — LIGHTS OUT IS PAUSED (the owner, Dec 15) and `lo/` is CLOSED (THE LOCKDOWN PASS — `.read` / `.write` false, kept so):
//  the owner's taps on PLAY SOLO / HOST were ~8 "RULES REFUSED set lo/<code>/meta" rows. While PAUSED the lab never opens the database: PLAY SOLO
//  = THE PRACTICE path (this phone's local db — lab-local.js), HOST / JOIN say ONLINE_OFF and write nothing (a `?join=` / `?bots=` / `?run=1`
//  link too). The day LIGHTS OUT plays again: PAUSED false + its `lo/` rules reopened (docs/lightsout.md "THE PAUSED LAB")
//  (`?emu&online=1` — on the EMULATORS only, never the live site — keeps the lab's own online suite runnable: tests/integration/lightsout-lab.mjs)
export const PAUSED = !(useEmulator && new URLSearchParams(location.search).get('online') === '1');
export const ONLINE_OFF = 'ONLINE PLAY IS OFF WHILE LIGHTS OUT IS PAUSED';
const P = new URLSearchParams(location.search);
const num = (k, d) => (P.has(k) && Number.isFinite(Number(P.get(k))) ? Number(P.get(k)) : d);
const OPT = {
  bots: Math.max(0, Math.min(4, Math.floor(num('bots', 0)))), delay: Math.max(1, Math.min(NET.delayMax, Math.floor(num('delay', NET.delay)))), ownDelay: P.has('delay'), watch: P.get('watch') === '1', auto: P.get('auto') === '1',
  predict: P.get('predict') !== '0', rollback: Math.max(0, Math.min(NET.rollbackMax, Math.floor(num('rollback', NET.rollback)))), spike: Math.max(0, Math.min(1000, Math.floor(num('spike', 0)))),
  desync: P.get('desync') === '1', drop: P.get('drop'), back: Math.max(0, num('back', 0)) * 1000, mins: Math.max(0, num('mins', 0)), skill: Math.max(-1, Math.min(2, Math.floor(num('skill', 2)))),
  seed: P.has('seed') ? num('seed', 1) >>> 0 : -1, run: P.get('run') === '1' || P.has('mins'),
  // P4 — THE LAB's switches: a jump to a wave / GOD = a LOCAL run by force (the real database refuses them; the server would never count one)
  // P5 — the bots play like PEOPLE by default (`?botp=sharp|decent|first` — bot.js#PROFILES)
  botp: ['sharp', 'decent', 'first'].includes(P.get('botp')) ? P.get('botp') : 'decent',
  wave: Math.max(0, Math.min(60, Math.floor(num('wave', 0)))), god: P.get('god') === '1', local: P.get('local') === '1' || P.has('wave') || P.get('god') === '1',
  // P6 — `?cut=N`: N seconds into the run THE LINE IS CUT (the socket goes offline; the page keeps playing) — `&back=M` brings it back M s later.
  // SOLO NEVER WAITS ON THE NETWORK: a solo run plays on with 0 freezes and its log lands when the line is back
  cut: Math.max(0, num('cut', 0)),
  // P6 — THE WORLD: `?view=2d` = the gray box · `?look=day|night|auto` (a HOST's pick for its matches — it rides in the seed) · `?sky=0|1` (the
  // variant, a host's) · `?tier=0|1|2` (pinned) · `?bg=full` (the background at the canvas's own resolution — the A/B) · `?fps=1` (the meter's
  // line, always on) · `?hud=0` (nothing over the canvas in a wave — the A/B for the page's own words)
  view2d: P.get('view') === '2d', look: ['day', 'night', 'auto'].includes(P.get('look')) ? P.get('look') : '', sky: P.has('sky') ? (num('sky', 0) ? 1 : 0) : -1,
  tier: P.has('tier') ? Math.max(0, Math.min(2, Math.floor(num('tier', 2)))) : null, bg: P.get('bg') === 'full' ? 'full' : 'half', fps: P.get('fps') === '1', hud: P.get('hud') !== '0',
  // P7 — FEEL: `?stick=s|m|l|p6` (the throw: 30 · 45 · 60 pt; p6 = P6's stick as it was) · `?dirs=16` (the old 16 directions, on / off) ·
  // `?accel=eased` (P6's own trooper: the thumb's direction NOW + an ease, never the thumb's integral) · `?face=aim` (P6's facing: the whole
  // body turns to the target) · `?cam=roof` (P6's whole-roof camera) · `?tall=N` (the trooper's height on an upright phone, pt) · `?juice=0`
  stick: ['s', 'm', 'l', 'p6'].includes(P.get('stick')) ? P.get('stick') : 's', dirs16: P.get('dirs') === '16', eased: P.get('accel') === 'eased',
  face: P.get('face') === 'aim' ? 'aim' : 'thumb', cam: P.get('cam') === 'roof' ? 'roof' : 'follow', tall: Math.max(42, Math.min(120, Math.floor(num('tall', 0)))) , juice: P.get('juice') !== '0',
};
if (!P.has('tall')) OPT.tall = 0;   // (0 = the view's own number — view3d.js#CAM.tall)
OPT.instant = OPT.dirs16 || OPT.eased;
const stored = k => { try { return localStorage.getItem(k); } catch { return null; } };
const store = (k, v) => { try { localStorage.setItem(k, v); } catch { /* fine */ } };
/** THE STARTING GUN: the one tapped on the start screen (kept on this phone); `?gun=0|1` picks it for a test */
let gun = P.has('gun') ? (num('gun', 0) === 1 ? 1 : 0) : stored('lo:gun') === '1' ? 1 : 0;
/** THE LOOK (the match kit's AUTO · DAY · NIGHT): the HOST's pick, resolved once when it hosts and written into the seed — locked for the match, the same on every phone */
let lookPick = OPT.look || (['day', 'night'].includes(stored('lo:look')) ? stored('lo:look') : 'auto'), V3 = null, V3P = Promise.resolve(null);
async function nightNow() {
  if (lookPick === 'day' || lookPick === 'night') return lookPick === 'night';
  try { const K = await lazyImport(import('../kit/look.js'), '../kit/look.js'); return !(await K.sunUpNow(Date.now())); } catch { const hr = new Date().getHours(); return hr < 7 || hr >= 19; }
}
let buildOn = false, buildSeen = '', pickWant = -1, voteWant = false, pickUi = null, waveSeen = 0, waveNote = '', waveNoteAt = 0, local = null;
if (!OPT.watch) OPT.bots = Math.min(3, OPT.bots);
const app = document.getElementById('app');
const fmtClock = ticks => { const s = Math.floor(ticks / TICK_HZ); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const code = () => 'bcdfghjklmnpqrstvwxz'.split('').sort(() => Math.random() - 0.5).slice(0, 5).join('');   // (the lab's room code — the view's own dice, never the rules')

// ---- P8 — THE SOUND: loaded BEHIND the start screen; a phone without it (a missing file, no Web Audio) plays on silently
let snd = null, cues = null, soundOn = P.has('sound') ? P.get('sound') !== '0' : stored('lo:sound') !== '0';
Promise.all([lazyImport(import('../../audio/engine.js'), '../../audio/engine.js'), lazyImport(import('./sfx.js'), './sfx.js'), lazyImport(import('./sounds.js'), './sounds.js')]).then(([E, X, T]) => {
  E.installAudio();   // (the engine's own first-touch unlock, mute + leave rules — the console's, on this page)
  snd = X.createSfx(); snd.on = soundOn; cues = createCues(snd, { impact: T.CRASH_IMPACT });
  if (soundOn) snd.load();
}).catch(() => { snd = cues = null; });
/** the SOUND button: one a screen (made with it), its words set in place */
function soundBtn(cls) {
  const b = h(`button.${cls}`, { type: 'button', onclick: () => {
    soundOn = !soundOn; store('lo:sound', soundOn ? '1' : '0'); paint();
    if (!snd) return;
    if (!soundOn) { cues.rest(); snd.quiet(); }
    snd.on = soundOn;
    if (soundOn) snd.load();
  } });
  const paint = () => { b.textContent = soundOn ? 'SOUND ON' : 'SOUND OFF'; b.setAttribute('aria-pressed', String(soundOn)); };
  paint();
  return b;
}
/** the frames stop / the world changes: nothing sounds on (`all`), or only what lasts is let go (a run's end keeps its last word) */
function hushRun(all) { if (snd) { cues.rest(); if (all) snd.quiet(); } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') hushRun(true); });

let db = null, uid = '', net = null, view = null, match = '', isHost = false, seats = {}, raf = 0, beat = 0, panelOn = P.get('net') === '1', lastFrame = 0, dropped = false, silent = false;
const bots = [];   // { w, id, uid, seat, stats, over, ready }
const mem = botMemory(), lockQ = [];
let cutDone = false;
// P7 — THE THUMB: its vector (a direction × how far it is dragged) added up frame by frame — feel.js#createThumb
const thumb = createThumb(), SK = STICK[OPT.stick];
// (YOUR THUMB: how long from a thumb that starts to move until the DRAWN own trooper moves — measured on this device, in the frame loop)
//  `ahead` = how many of those answers came while the WORLD's own trooper had not moved yet: the picture answered, not the network)
const feel = { at: 0, frames: 0, lx: 0, ly: 0, still: 0, n: 0, last: 0, lastFrames: 0, ahead: 0, wx: 0, wy: 0, wlx: 0, wly: 0, hist: createHist(1, 600) };
/** is the own trooper drawn from the thumb's integral now? (it stands, its seat plays, the run is on — and the lab did not ask for P6's way) */
const liveThumb = (L, W, me) => OPT.predict && !OPT.instant && !OPT.auto && me >= 0 && W.tst[me] === UP && L.mode[me] === PLAYING && !W.over;
/** the thumb's vector from now on: (x, y) = a direction × 0 … 1 (0, 0 = lifted) */
function setThumb(x, y) {
  // (`?dirs=16`: the old stick — one of 16 directions, on / off)
  if (OPT.dirs16 && (x || y)) { const a = Math.round(Math.atan2(y, x) / (Math.PI / 8)) * (Math.PI / 8); x = Math.cos(a); y = Math.sin(a); }
  const L = net && net.L, me = net ? net.stats.me : -1, now = performance.now(), was = thumb.on;
  thumb.set(x, y, now, L && liveThumb(L, L.P, me) ? speedOf(L.P, me) : 0);
  if (!was && thumb.on && feel.still >= 2 && !feel.at && L && me >= 0) { feel.at = now; feel.frames = 0; feel.wx = L.P.tx[me]; feel.wy = L.P.ty[me]; }
}
const out2 = [0, 0], DRAW = { me: -1, now: 0, a: 1, stick: null, countdown: 0, stalled: false, own: false, mvx: 0, mvy: 0, thumb: false };
let bench = null;
const stick = { on: false, id: -1, x0: 0, y0: 0, x: 0, y: 0, at: 0, moved: false, r: SK.throw, dot: OPT.stick === 'p6' ? 20 : 8 };
const keys = new Set();
// (a measured session: the runs + every client's totals)
const session = { started: 0, runs: [], clients: {}, rtt: createHist(), ack: createHist(), verifyDown: 0, verifyUp: 0, done: false, gaveUp: false, hangs: [] };
/** a HANG (a wait of ≥ 250 ms of someone's confirmed world): when (this device's clock), who saw it, on which seat, how long, which class */
const noteHang = (who, d) => { if (session.hangs.length < 600) session.hangs.push({ at: Date.now(), who, seat: d.seat, ms: d.ms, cls: d.cls, all: !!d.all }); };
void skyRow;
window.__lo = { session, get snd() { return snd; }, get cues() { return cues; }, get soundOn() { return soundOn; }, get v3() { return !!V3; }, get net() { return net; }, get match() { return match; }, get view() { return view; }, get bench() { return bench; }, bots, meter, feel, thumb, stick, result: null, opt: OPT,
  /** the measure tool's last step: the host removes the session's last match (a finished run — the rules let its host) so nothing is left in the database */
  clean: () => (isHost && match && db ? db.remove(loRoot(match)).then(() => true, () => false) : Promise.resolve(false)) };

// ---- the input: the floating stick (lower half) + a tap on an alien (the top two-thirds) + the keys
function input(tick) {
  const L = net && net.L, me = net ? net.stats.me : -1;
  if (!L || me < 0) return STOP_BYTE;
  if (OPT.auto) return botInput(L.P, me, mem, OPT.skill);   // (a bot looks at THE PICTURE's world, like a thumb does)
  const W = L.P;
  let half = 0;
  // (THE OPENING: the starting gun rides on the byte until the world holds it · THE PICK: the tapped card — then, in OVERTIME, the vote)
  if (W.ph === PH_OPEN) { lockQ.length = 0; if (W.tgun[me] !== gun) half = gunHalf(gun); }
  else if (W.ph === PH_PICK) {
    lockQ.length = 0;
    if (pickWant >= 0 && W.tpk[me] < 0) half = pickHalf(pickWant);
    else if (W.won && (W.tvt[me] === 1) !== voteWant) half = voteWant ? VOTE_ON : VOTE_OFF;
  } else if (lockQ.length) half = lockQ.shift();
  // P7 — THE TICK's BYTE = what the thumb WALKED since the last one (64 directions × 3 speeds; the rest is carried) — a trooper that is
  // not drawn from the integral (downed: its crawl; P6's way) = the thumb as it is now
  // (`tick` plays `delay` ticks after the clock tick it is sampled for: how long ago THAT tick began = what the thumb walked since is the next byte's)
  return liveThumb(L, W, me) ? thumb.take(performance.now(), speedOf(W, me), half, (net.clock() - (tick - net.stats.delay)) * TICK_MS) : thumb.plain(half);
}
function tapAt(px, py) {
  const L = net && net.L, me = net ? net.stats.me : -1;
  if (!L || me < 0 || L.P.tst[me] !== UP || L.P.ph !== PH_WAVE) return;
  const [wx, wy] = view.toWorld(px, py), S = L.P, reach = (60 / view.scale()) * FP;   // (the alien that is DRAWN there: the picture's world)
  let best = -1, bd = reach * reach;
  for (let a = 0; a < ALIEN.max; a++) { if (!S.aon[a] || S.ast[a] === A_DROP) continue; const dx = S.ax[a] - wx, dy = S.ay[a] - wy, d2 = dx * dx + dy * dy; if (d2 <= bd) { bd = d2; best = a; } }
  lockQ.length = 0;
  lockQ.push(...lockHalves(best >= 0 ? best : LOCK_RELEASE));
}
function wireInput(canvas) {
  const pos = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r.height]; };
  canvas.addEventListener('pointerdown', e => {
    const [x, y, hh] = pos(e);
    // P7 — THE STICK IS FLOATING: it appears where the thumb lands, anywhere in the lower two thirds (the page's own buttons sit over the
    // canvas: a touch on one never gets here). Above that — or a second finger while the stick is held — = a TAP (the lock-on)
    if (!stick.on && y > hh * (100 - STICK.zone) / 100) { stick.on = true; stick.id = e.pointerId; stick.x0 = stick.x = x; stick.y0 = stick.y = y; stick.at = performance.now(); stick.moved = false; try { canvas.setPointerCapture(e.pointerId); } catch { /* fine */ } paintStick(); }
    else tapAt(x, y);
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', e => {
    if (!stick.on || e.pointerId !== stick.id) return;
    const [x, y] = pos(e);
    let dx = x - stick.x0, dy = y - stick.y0, d = Math.hypot(dx, dy);
    // IT FOLLOWS THE THUMB: dragged past its edge the base slides along — the thumb is never further than the throw from it, so a
    // reversal is a flick of one throw, never a swipe back across the screen
    if (SK.follow && d > SK.throw) { stick.x0 = x - dx / d * SK.throw; stick.y0 = y - dy / d * SK.throw; dx = x - stick.x0; dy = y - stick.y0; d = SK.throw; }
    stick.x = d > SK.throw ? stick.x0 + dx / d * SK.throw : x; stick.y = d > SK.throw ? stick.y0 + dy / d * SK.throw : y;
    // A SHORT THROW: the speed grows with the drag past a tiny dead zone, full at the edge (p6: on / off)
    if (d > SK.dead) { const m = SK.follow ? Math.min(1, (d - SK.dead) / (SK.throw - SK.dead)) : 1; stick.moved = true; setThumb(dx / d * m, dy / d * m); } else setThumb(0, 0);
    paintStick();
  });
  const up = e => {
    if (!stick.on || e.pointerId !== stick.id) return;
    const [x, y] = pos(e);
    // (a quick touch that never left the dead zone = a tap, wherever it was)
    if (!stick.moved && performance.now() - stick.at < STICK.tapMs) tapAt(x, y);
    stick.on = false; keyMove(); paintStick();
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
}
/** THE 3D VIEW's STICK: a ring + a knob in the page, moved by transform on a touch — nothing over the canvas changes in a frame (the gray box draws its own) */
function paintStick() {
  if (!hud || !hud.stick) return;
  hud.stick.hidden = hud.knob.hidden = !stick.on;
  if (!stick.on) return;
  hud.stick.style.transform = `translate3d(${stick.x0 - stick.r}px, ${stick.y0 - stick.r}px, 0)`; hud.knob.style.transform = `translate3d(${stick.x - stick.dot}px, ${stick.y - stick.dot}px, 0)`;
}
/** the keys → the thumb's vector (WASD / the arrows: eight ways, full speed) */
function keyMove() {
  const x = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0), y = (keys.has('ArrowDown') || keys.has('s') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('w') ? 1 : 0);
  const k = x && y ? Math.SQRT1_2 : 1;
  setThumb(x * k, y * k);
}
addEventListener('keydown', e => { keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key); if (!stick.on) keyMove(); });
addEventListener('keyup', e => { keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); if (!stick.on) keyMove(); });

// ---- the bots
function addBot() {
  if (bots.length >= (OPT.watch ? 4 : 3)) return null;
  if (local) {
    // (a LOCAL run's bot: its own net client on the page's own tree — lab-local.js; the same messages a worker bot sends)
    const lb = localBot(local, bots.length + 1, { skill: OPT.skill, rollback: OPT.rollback, profile: OPT.botp, onMessage: e => botSays(lb, e) });
    bots.push(lb);
    if (match) lb.w.postMessage({ cmd: 'play', match });
    return lb;
  }
  const b = { w: new Worker(new URL('./lab-bot.worker.js', import.meta.url), { type: 'module' }), id: bots.length + 1, uid: '', seat: -1, stats: null, over: null, ready: false };
  b.w.onmessage = e => botSays(b, e);
  b.w.postMessage({ cmd: 'boot', id: b.id, emu: useEmulator, skill: OPT.skill, rollback: OPT.rollback, spike: OPT.spike, profile: OPT.botp });
  bots.push(b);
  return b;
}
function botSays(b, e) {
  {
    const m = e.data || {};
    if (m.ev === 'ready') { b.ready = true; b.uid = m.uid; if (match) b.w.postMessage({ cmd: 'play', match, delay: OPT.ownDelay ? OPT.delay : 0 }); }
    else if (m.ev === 'seat') { b.seat = m.seat; renderRoom(); maybeStart(); }
    else if (m.ev === 'stats') b.stats = m.stats;
    else if (m.ev === 'event') {
      if (m.name === 'over') { b.over = m.data; b.stats = m.data.stats; } else if (m.name === 'desync') alarm(m.data, `bot ${b.id}`);
      else if (m.name === 'late' && net) net.noteLate(m.data.seat, m.data.from, m.data.to);   // (THROTTLED: that bot's own timer drifted — it says so itself)
      else if (m.name === 'hang') noteHang(`bot ${b.id}`, m.data);
    }
    else if (m.ev === 'error') console.warn('[lightsout-lab] bot', b.id, m.message);
  }
}
const botsSeated = () => bots.every(b => b.seat >= 0);
function maybeStart() { if (OPT.run && isHost && bots.length >= OPT.bots && botsSeated() && net && net.stats.state === 'wait') startMatch(db, match); }

// ---- the screens
const say = (cls, ...kids) => h(`div.${cls}`, ...kids);
/** THE STARTING GUN: two big buttons, one tap (the picked one lit) — on the start screen and in the room */
function gunPick() {
  const row = h('div.lo-guns', { role: 'group', 'aria-label': 'Your starting gun' });
  const paint = () => { for (const el of row.children) { const on = Number(el.dataset.gun) === gun; el.classList.toggle('lo-on', on); el.setAttribute('aria-pressed', String(on)); } };
  GUNS.forEach((g, i) => g.start && row.append(h('button.lo-gun', { type: 'button', dataset: { gun: String(i) }, onclick: () => { gun = i; store('lo:gun', String(i)); paint(); } }, h('span.lo-gun-n', g.name), h('span.lo-gun-t', g.text))));
  paint();
  return h('div.lo-gunbox', say('lo-k', 'YOUR GUN'), row);
}
/** THE LOOK: three plain choices (the host's — a joiner gets the room's) */
function lookRow() {
  const row = h('div.lo-guns.lo-looks', { role: 'group', 'aria-label': 'The look of the matches you host' });
  const paint = () => { for (const el of row.children) { const on = el.dataset.look === lookPick; el.classList.toggle('lo-on', on); el.setAttribute('aria-pressed', String(on)); } };
  for (const [k, name, text] of [['auto', 'AUTO', 'The real sun'], ['day', 'DAY', 'Sunlight'], ['night', 'NIGHT', 'Neon']]) row.append(h('button.lo-look', { type: 'button', dataset: { look: k }, onclick: () => { lookPick = k; store('lo:look', k); paint(); } }, h('span.lo-gun-n', name), h('span.lo-gun-t', text)));
  paint();
  return h('div.lo-gunbox', say('lo-k', 'THE LOOK — WHEN YOU HOST'), row);
}
const practice = { bots: Math.min(3, OPT.bots), wave: OPT.wave || 1, god: OPT.god };
function lobby(note = '') {
  cancelAnimationFrame(raf); clearInterval(beat);
  const inp = h('input.lo-code-in', { type: 'text', maxlength: 5, placeholder: 'CODE', autocapitalize: 'characters', autocomplete: 'off', spellcheck: false, 'aria-label': 'Room code' });
  // (PRACTICE: a local run — its three little switches are set in place, never re-rendered under a finger)
  const bBots = h('button.lo-btn.lo-sm', { type: 'button', onclick: () => { practice.bots = (practice.bots + 1) % 4; paint(); } }), bWave = h('button.lo-btn.lo-sm', { type: 'button', onclick: () => { practice.wave = practice.wave % 12 + 1; paint(); } });
  const bGod = h('button.lo-btn.lo-sm', { type: 'button', onclick: () => { practice.god = !practice.god; paint(); } });
  const paint = () => { bBots.textContent = `BOTS ${practice.bots}`; bWave.textContent = `WAVE ${practice.wave}`; bGod.textContent = practice.god ? 'GOD ON' : 'GOD OFF'; };
  paint();
  app.replaceChildren(h('section.lo-lobby',
    say('lo-k', 'LIGHTS OUT · P6'), h('h1.lo-h', 'THE ROOFTOP'),
    h('p.lo-p', OPT.view2d ? 'The real game on the gray box (?view=2d). Ten waves, THE OVERLORD on wave 10, then OVERTIME.' : 'The real game on its rooftop, by day or by night. Ten waves, THE OVERLORD on wave 10, then OVERTIME.'),
    note ? h('p.lo-note', note) : null,
    gunPick(),
    lookRow(),
    PAUSED || (isConfigured && !OPT.local) ? h('button.lo-btn.lo-main', { type: 'button', dataset: { lo: 'solo' }, onclick: () => (PAUSED ? startLocal({ bots: 0, wave: 1, god: false }) : (OPT.run = true, host())) }, 'PLAY SOLO') : null,
    PAUSED || (isConfigured && !OPT.local) ? h('button.lo-btn', { type: 'button', dataset: { lo: 'host' }, onclick: () => (PAUSED ? lobby(ONLINE_OFF) : host()) }, 'HOST A ROOM') : null,
    PAUSED || (isConfigured && !OPT.local) ? h('div.lo-join', inp, h('button.lo-btn', { type: 'button', dataset: { lo: 'join' }, onclick: () => (PAUSED ? lobby(ONLINE_OFF) : join(inp.value)) }, 'JOIN')) : null,
    say('lo-k', 'PRACTICE — THIS PHONE ONLY'),
    h('div.lo-prac', bBots, bWave, bGod),
    soundBtn('lo-btn.lo-sm.lo-snd'),
    h('button.lo-btn', { type: 'button', class: OPT.local && !PAUSED ? 'lo-main' : '', onclick: () => startLocal(practice) }, 'START PRACTICE'),
    h('p.lo-p.lo-dim', 'Move: drag your thumb on the lower half. You aim and fire by yourself; tap an alien to lock on, the floor to let go. Red on the floor = step out of it. Keys: WASD / arrows.'),
    h('p.lo-p.lo-dim', `Input delay ${OPT.delay} ticks (${OPT.delay * TICK_MS} ms) · rollback ${OPT.rollback ? `${OPT.rollback} ticks` : 'OFF'} · your own trooper ${OPT.predict ? 'INSTANT' : 'WAITS (predict off)'}.`)));
}
function renderRoom() {
  if (!net || net.stats.state !== 'wait') return;
  const rows = [0, 1, 2, 3].map(i => {
    const u = Object.keys(seats).find(k => seats[k] === String(i));
    return h('div.lo-seat', { style: { '--c': SEAT_COLORS[i] } }, h('span.lo-dot'), h('span.lo-seat-n', SEAT_NAMES[i]),
      h('span.lo-seat-w', !u ? 'open' : u === uid ? 'YOU' : bots.some(b => b.uid === u) ? 'BOT' : 'PLAYER'));
  });
  const n = Object.keys(seats).length;
  app.replaceChildren(h('section.lo-room',
    say('lo-k', 'ROOM CODE'), h('div.lo-code', match.toUpperCase()),
    h('div.lo-seats', ...rows),
    OPT.watch ? null : gunPick(),
    h('p.lo-p.lo-dim', `Input delay ${net.info().delay} ticks (${net.info().delay * TICK_MS} ms)${OPT.watch ? ' · this phone only watches' : ''}`),
    // (A REAL SECOND DEVICE: a laptop, a PC, a friend's phone opens this — the same delay rides along when this phone set its own)
    isHost && !local ? h('p.lo-p.lo-dim', 'Another device (a laptop, another phone) joins at:') : null,
    isHost && !local ? h('p.lo-link', `${location.host}/lightsout-lab?join=${match.toUpperCase()}${OPT.ownDelay ? `&delay=${OPT.delay}` : ''}`) : null,
    isHost && bots.length < (OPT.watch ? 4 : 3) && n < 4 ? h('button.lo-btn', { type: 'button', onclick: () => { addBot(); renderRoom(); } }, 'ADD A BOT') : null,
    n ? h('button.lo-btn.lo-main', { type: 'button', onclick: () => startMatch(db, match) }, 'START') : null,
    h('button.lo-btn.lo-quiet', { type: 'button', onclick: () => leave() }, 'BACK')));
}
let hud = null;
function runScreen() {
  const canvas = h('canvas.lo-canvas'), top = say('lo-top'), banner = say('lo-banner'), alarmEl = say('lo-alarm'), panel = h('pre.lo-panel');
  // (P4: THE OVERLORD's health bar — on every phone — the wave's own line, THE PICK's sheet: made once, set in place)
  const bossFill = say('lo-boss-fill'), boss = h('div.lo-boss', { hidden: true }, say('lo-boss-n', 'THE OVERLORD'), h('div.lo-boss-bar', bossFill)), note = say('lo-wave'), pick = h('div.lo-pick', { hidden: true });
  note.hidden = true; pickUi = null; pickWant = -1; voteWant = false; waveSeen = 0; waveNote = '';
  const btn = h('button.lo-net-btn', { type: 'button', onclick: () => { panelOn = !panelOn; panel.hidden = !panelOn; } }, 'NET');
  // (P5 — YOUR BUILD: a small strip of your cards as short tags — its button shows only BETWEEN waves (the pick, the breather): it never covers the play)
  const build = h('div.lo-build', { hidden: true }), buildBtn = h('button.lo-build-btn', { type: 'button', hidden: true, onclick: () => { buildOn = !buildOn; buildSeen = ''; } }, 'BUILD');
  panel.hidden = !panelOn; alarmEl.hidden = true; banner.hidden = true;
  // (P6 — the 3D view's own page pieces: the stick's ring + knob, the countdown's digit, the meter's line — none of them changes in a wave's frame)
  const stickEl = h('div.lo-stick', { hidden: true }), knob = h('div.lo-knob', { hidden: true }), count = h('div.lo-count', { hidden: true }), fpsEl = h('div.lo-fps', { hidden: !OPT.fps });
  app.replaceChildren(h('section.lo-run', { class: OPT.hud ? '' : 'lo-nohud' }, canvas, top, btn, soundBtn('lo-snd-btn'), buildBtn, build, boss, note, banner, pick, alarmEl, stickEl, knob, count, fpsEl, panel));
  const seed = (net.info().meta && net.info().meta.seed) >>> 0;
  if (view) { try { view.close(); } catch { /* already gone */ } view = null; }
  view = V3 ? V3.createView3D(canvas, { seed, tier: OPT.tier, bg: OPT.bg, reduce: typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches, cam: OPT.cam, tall: OPT.tall, face: OPT.face, juice: OPT.juice }) : createView(canvas);
  wireInput(canvas);
  // (P7 — the stick's ring = its throw; a thin ring + a dot — p6: the old ring + knob)
  stickEl.style.width = stickEl.style.height = `${SK.throw * 2}px`; knob.style.width = knob.style.height = `${stick.dot * 2}px`;
  if (OPT.stick === 'p6') { stickEl.classList.add('lo-stick-p6'); knob.classList.add('lo-knob-p6'); }
  thumb.reset(); stick.on = false;
  if (cues) { snd.quiet(); cues.reset(); }   // (P8 — a new run: nothing of the last one sounds on or is remembered)
  hud = { top, banner, alarmEl, panel, boss, bossFill, note, pick, build, buildBtn, at: 0, wRate: null, stick: V3 ? stickEl : null, knob, count: V3 ? count : null, fps: fpsEl, cd: -1, seed };
  if (net.L) net.L.view = true;   // (the lockstep keeps each rollback's correction for this view to ease)
  // (what the DEEPEST rollback costs on this device — once, in the countdown: the window's ticks with the alien pool full)
  if (!bench && OPT.rollback) bench = benchResim({ window: OPT.rollback, reps: 200 });
  cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  clearInterval(beat);
  // (a frame loop sleeps in a hidden tab — the net must not: this beat pumps it whenever no frame did)
  //  A HIDDEN page on a phone pumps nothing — a tab the browser lets run once a second would hold the whole room to its beat; silent, it is
  //  marked idle after 3 s and woken when the player looks again (a measured session keeps going: its page is the meter)
  beat = setInterval(() => { if (document.hidden && !OPT.mins) return; if (performance.now() - lastFrame > 80) step(performance.now(), false); }, 50);
}
function alarm(d, who = 'this phone') {
  if (!hud) return;
  hud.alarmEl.hidden = false;
  hud.alarmEl.textContent = `DESYNC at tick ${d.tick} (${who}): ${d.mine} ≠ ${d.theirs} (${SEAT_NAMES[d.seat] || 'seat ' + d.seat})`;
  if (!alarm.sent) { alarm.sent = true; reportError(new Error(`LIGHTS OUT DESYNC — tick ${d.tick}: ${d.mine} ≠ ${d.theirs} (seat ${d.seat}, ${who}, delay ${net ? net.info().delay : '?'})`), 'lightsout'); }
}

// ---- the loop
function step(now, draw) {
  if (!net || !net.L || !view) return;
  const L = net.L, S = L.S;
  // (?drop: 10 s in, a seat vanishes — the IDLE proof)
  if (OPT.drop && !dropped && S.tick >= 200) {
    dropped = true;
    if (OPT.drop === 'me') { silent = true; goOffline(); if (OPT.back) setTimeout(() => { silent = false; goOnline(); }, OPT.back); }
    else { const b = bots.find(x => x.seat === Number(OPT.drop)); if (b) b.w.postMessage({ cmd: 'drop', back: OPT.back }); }
  }
  if (OPT.cut && !cutDone && S.tick >= OPT.cut * TICK_HZ && !local) { cutDone = true; goOffline(); if (OPT.back) setTimeout(goOnline, OPT.back); }
  // (a measured session's time is up: every bot GIVES UP — walks into the aliens — so the run ends within seconds and is verified like any other.
  //  P1's bots stood still: a kiting run whose aliens were stuck behind a box then lasted to THE CEILING)
  if (OPT.mins && !session.gaveUp && playedMs() >= OPT.mins * 60000) { session.gaveUp = true; OPT.skill = -1; for (const b of bots) b.w.postMessage({ cmd: 'skill', skill: -1 }); }
  // (W = THE PICTURE's world: the predicted one with rollback on, else the confirmed one — S stays the confirmed world: the counts, the end)
  const W = L.P, me = net.stats.me;
  if (!silent) { view.hold(W); net.pump(); for (let i = 0; i < bots.length; i++) if (bots[i].local) bots[i].pump(); view.stepped(W, now, L, me); }
  if (draw) {
    const c = net.clock(), wall = Math.floor(c), phase = c - wall;
    DRAW.me = me; DRAW.now = now; DRAW.a = W.tick > wall ? phase : 1; DRAW.stick = stick.on ? stick : null; DRAW.countdown = net.countdown(); DRAW.stalled = net.stats.frozen; DRAW.own = me >= 0;
    // (the thumb's vector now: the own trooper's body faces it AT ONCE — view3d.js; a bot brain has none: the view reads the world's own move)
    DRAW.mvx = OPT.auto ? 0 : thumb.vx; DRAW.mvy = OPT.auto ? 0 : thumb.vy; DRAW.thumb = !OPT.auto;
    if (me >= 0) {
      // THE OWN TROOPER = THE THUMB'S WHOLE WALK up to this frame (P7 — feel.js#ownNow): the picture's own trooper + every sampled tick it
      // has not run + what the thumb walked since. P6's way (`?accel=eased` / `?dirs=16`, a bot brain): the pending inputs + the thumb's
      // direction now for the part of the tick that is on. Else the world's, as blended
      if (liveThumb(L, W, me)) { thumb.feed(now, speedOf(W, me)); ownNow(W, me, net.mine, net.prod(), thumb, out2); }
      else if (OPT.predict && W.tst[me] === UP && L.mode[me] === PLAYING && !W.over) {
        const to = net.prod();
        ownAhead(W, me, net.mine, to, OPT.auto ? -1 : thumb.peek(), phase, out2);   // (the bot brain has no thumb to read ahead: its last sampled tick is blended in)
      } else view.at(W, me, DRAW.a, out2);
      view.own.aim(out2[0], out2[1], now);
      const dx = view.own.x - feel.lx, dy = view.own.y - feel.ly, moved = dx * dx + dy * dy > 256;
      if (feel.at) {
        feel.frames++;
        if (moved) { feel.last = now - feel.at; feel.lastFrames = feel.frames; feel.hist.add(feel.last); feel.n++; if (W.tx[me] === feel.wx && W.ty[me] === feel.wy) feel.ahead++; feel.at = 0; } else if (now - feel.at > 1500) feel.at = 0;
      }
      // (P7: "still" = the drawn trooper AND the world's own — the drawn one stops dead while the world walks its last tick or two to it)
      const wm = W.tx[me] !== feel.wlx || W.ty[me] !== feel.wly;
      feel.still = moved || wm ? 0 : feel.still + 1; feel.lx = view.own.x; feel.ly = view.own.y; feel.wlx = W.tx[me]; feel.wly = W.ty[me];
    }
    view.draw(W, DRAW);
    // (P8 — THE CUES: what this very picture shows is what sounds; a run's end on the CONFIRMED world's word alone)
    if (cues && snd.on) cues.frame(W, me, now, undefined, S.over > 0);
    // (the 3D view's countdown: one digit in the page, set only when it changes — before tick 0, never in a wave)
    if (hud.count) { const d = DRAW.countdown > 0 ? Math.ceil(DRAW.countdown / 1000) : 0; if (d !== hud.cd) { hud.cd = d; hud.count.hidden = !d; if (d) hud.count.textContent = String(Math.min(9, d)); } }
  }
  if (now - hud.at > 250) { hud.at = now; renderHud(now); }
}
/** a measured session's played time: the finished runs + the one that is on */
const playedMs = () => session.runs.reduce((a, r) => a + r.tick * TICK_MS, 0) + (net && net.L && !net.L.S.over ? net.L.S.tick * TICK_MS : 0);
function frame(t) { raf = requestAnimationFrame(frame); lastFrame = performance.now(); step(lastFrame, true); void t; }

/** the tick depth under which `p` of the rollbacks fall (depth[d] = how many went d ticks back) */
function depthPct(depth, p) {
  let n = 0;
  for (let i = 0; i < depth.length; i++) n += depth[i];
  if (!n) return 0;
  const want = Math.ceil(n * p);
  for (let i = 0, c = 0; i < depth.length; i++) { c += depth[i]; if (c >= want) return i; }
  return depth.length - 1;
}
const perMin = (n, ms) => (n / Math.max(1 / 600, ms / 60000)).toFixed(2);
function panelText(now) {
  const s = net.stats, L = net.L, live = s.liveMs(), rb = s.rb || { n: 0, deepest: 0, depth: [] }, e = view.ease, own = view.own;
  const all = [{ name: 'this phone', stalls: s.stalls, lates: s.lates, longest: s.longest, liveMs: live, writes: s.writes, up: meter.up + meter.upN * FRAME_OVERHEAD, down: meter.down + meter.downN * FRAME_OVERHEAD }];
  for (const b of bots) if (b.stats) all.push({ name: `bot ${b.id}`, stalls: b.stats.stalls, lates: b.stats.lates, longest: b.stats.longest, liveMs: b.stats.liveMs, writes: b.stats.writes, up: b.stats.meter.up + b.stats.meter.upN * FRAME_OVERHEAD, down: b.stats.meter.down + b.stats.meter.downN * FRAME_OVERHEAD, st: b.stats });
  const room = all.reduce((a, c) => ({ writes: a.writes + c.writes, up: a.up + c.up, down: a.down + c.down }), { writes: 0, up: 0, down: 0 });
  const rate = (hud.wRate && now - hud.wRate.at > 900) ? { w: (room.writes - hud.wRate.w) * 1000 / (now - hud.wRate.at), d: (room.down - hud.wRate.d) * 60000 / (now - hud.wRate.at), u: (room.up - hud.wRate.u) * 60000 / (now - hud.wRate.at), own: (s.writes - hud.wRate.own) * 1000 / (now - hud.wRate.at) } : (hud.rate || { w: 0, d: 0, u: 0, own: 0 });
  if (!hud.wRate || now - hud.wRate.at > 900) hud.wRate = { at: now, w: room.writes, d: room.down, u: room.up, own: s.writes };
  hud.rate = rate;
  const who = i => { const u = net.info().roster[i]; return bots.find(b => b.uid === u) || null; };
  // (every line fits a 390 pt phone: ≤ 52 characters)
  const lines = [
    `ROOM ${match.toUpperCase()} · ${s.seats} seats · you ${s.me < 0 ? 'watch' : SEAT_NAMES[s.me]}${OPT.spike ? ` · hangs ${s.spikes}` : ''}`,
    `DELAY ${s.delay} (${s.delay * TICK_MS} ms) · ROLLBACK ${s.rollback || 'OFF'} · PREDICT ${OPT.predict ? 'ON' : 'OFF'}${OPT.spike ? ` · SPIKE ${OPT.spike}‰` : ''}`,
    `TICK      ${s.ptick} · confirmed ${s.tick} · clock ${s.wall} · ${s.frozen ? 'FROZEN' : s.live ? 'LIVE' : 'BEHIND'}`,
    `FREEZES   ${s.stalls} (${perMin(s.stalls, live)}/min) · longest ${Math.round(s.longest)} ms`,
    `ROLLBACKS ${rb.n} (${perMin(rb.n, live)}/min) · deepest ${rb.deepest} · p95 ${depthPct(rb.depth, 0.95)}`,
    `RE-RUN    avg ${rb.n ? (s.resimMs / rb.n).toFixed(2) : '0.00'} · worst ${s.resimMax.toFixed(1)} ms${bench ? ` · window ${bench.ms.toFixed(2)} ms` : ''}`,
    `FIXES     eased ${e.eased} · snapped ${e.snapped} · own ${own.fixes}`,
    `WAITS     own ack ${s.waitOwn} · remote ${s.waitRemote} · throttled ${s.waitThrottled}`,
    `  longest ${Math.round(s.waitLongest)} · 250+ ms ${s.hangs} · all late ${s.waitAll} · ${s.waitBySeat.slice(0, s.seats).map((n, i) => `${SEAT_NAMES[i][0]}${n}`).join(' ')}`,
    `THUMB     ${feel.n ? `p50 ${feel.hist.pct(0.5)} · p95 ${feel.hist.pct(0.95)} ms (${feel.n}) · last ${feel.lastFrames} fr` : 'move the stick: measured here'}`,
    // (the round trip times OTHER seats' chunks: a solo run has none — it says so instead of a row of zeros)
    s.seats === 1 ? 'ROUND TRIP —  (solo: no other seat to time)' : `ROUND TRIP p50 ${s.rtt.pct(0.5)} · p95 ${s.rtt.pct(0.95)} ms (${s.rtt.count()})${s.over2s ? ` · >2 s ${s.over2s}` : ''}`,
    `OWN ACK   p50 ${s.ack.pct(0.5)} · p95 ${s.ack.pct(0.95)} ms · timer late ${s.throttles}×`,
    // (P6 — SOLO NEVER WAITS ON THE NETWORK: the run plays on this phone; its log leaves behind it, one write a second)
    ...(s.solo ? [`SOLO      runs HERE · log: ${s.sends} sends · ${s.pending} waiting`] : []),
    `HASHES    ${s.hashBad ? `MISMATCH ${s.hashBad}` : 'OK'} (${s.hashOk})`,
    ...(view.meter ? [`VIEW      ${view.sky.night ? 'NIGHT' : 'DAY'} · ${view.sky.name} · tier ${view.meter.tier} · bg ${view.meter.bg}`, `  ${view.meter.fps.toFixed(0)} fps · low ${view.meter.low.toFixed(0)} · calls ${view.meter.calls} (max ${view.meter.callsMax}) · ${(view.meter.tris / 1000).toFixed(0)}k tris`] : []),
    // (a RATE over the last second — 0 once the run is over; the run's total beside it)
    `WRITES/S  you ${rate.own.toFixed(1)}${bots.length ? ` · room ${rate.w.toFixed(1)}` : ` now · all ${s.writes}`} · refused ${s.refused}`,
    `DOWN      ${bots.length ? 'room' : 'you'} ${(rate.d / 1024).toFixed(0)} KB/min = ${(rate.d * 60 / 1048576).toFixed(1)} MB/h · up ${(rate.u / 1024).toFixed(0)}`,
    `IDLE      ${Array.from(L.idleFrom).slice(0, s.seats).map((t, i) => (L.mode[i] === IDLE ? `${SEAT_NAMES[i]} from ${t}` : L.mode[i] === WAKING ? `${SEAT_NAMES[i]} wakes at ${L.wakeAt[i]}` : '')).filter(Boolean).join(' · ') || 'nobody'}`,
    `REPLAY    ${hud.verdict || 'at the end of the run'}`,
  ];
  // (EVERY OTHER SEAT as this phone sees it — a real device or a bot: its chunks' round trip p50 / p95 + how often the confirmed world
  //  waited on it; a bot is a whole client in its worker and adds its OWN freezes + rollbacks (n / the deepest) + late timers)
  for (let i = 0; i < s.seats; i++) {
    if (i === s.me) continue;
    const b = who(i), st = b && b.stats;
    lines.push(`${SEAT_NAMES[i]} ${b ? 'bot' : 'player'} rt ${s.rttSeat[i].pct(0.5)}/${s.rttSeat[i].pct(0.95)} · held ${s.waitBySeat[i]}×${st ? ` · frz ${st.stalls} · rb ${st.rb.n}/${st.rb.deepest}` : ''}`);
  }
  return lines.join('\n');
}
const WAVE_NOTES = { [EVENTS.walkway]: 'THE WALKWAY OPENS', [EVENTS.crash]: 'THE CRASH', [EVENTS.blackout]: 'THE BLACKOUT', [EVENTS.boss]: 'THE OVERLORD' };
/** a category's placeholder icon (P5 — a simple line drawing; the real card art is a later job): an SVG built once per card, never in a frame */
const ICON = Object.freeze({
  'STATS': 'M5 19V13M12 19V8M19 19V4',                                   // (three rising bars)
  'SUSTAIN': 'M12 5v14M5 12h14',                                         // (a plus)
  'GUN MOD': 'M12 3v5M12 16v5M3 12h5M16 12h5M12 8a4 4 0 1 0 .01 0',      // (a crosshair)
  'GUN': 'M3 9h14l3 2v2H9l-1 5H5l1-5H3z',                               // (a gun)
  'GADGET': 'M12 8a4 4 0 1 0 .01 0M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',   // (a gear)
  'TEAM': 'M8 11a3 3 0 1 0 .01 0M16 11a3 3 0 1 0 .01 0M3 20c1-4 9-4 10 0M11 20c1-4 9-4 10 0',            // (two people)
  'WILD': 'M13 2L5 14h6l-1 8 8-12h-6z',                                 // (a bolt)
});
function catIcon(cat) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'lo-card-i'); svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('d', ICON[CATS[cat]] || ICON.STATS); svg.append(path);
  return svg;
}
/** YOUR BUILD as short tags: the gun, then every card held (a stack ×n, a gadget its level; a gun mod that rests while another gun is held: dimmed) */
function buildTags(W, me) {
  const g = W.tgun[me] >= 0 ? W.tgun[me] : 0, tags = [[GUNS[g].name, 'gun']];
  for (let c = 0; c < CARDS.length; c++) {
    const n = W.tcn[me * CARDS.length + c], C = CARDS[c];
    if (!n || C.gun) continue;
    tags.push([C.gad ? `${C.tag} ${n}` : n > 1 ? `${C.tag} ×${n}` : C.tag, C.need && C.need !== g + 1 ? 'rest' : RARE_NAMES[C.rare].toLowerCase()]);
  }
  return tags;
}
const tagRow = tags => h('div.lo-tags', ...tags.map(([t, k]) => h(`span.lo-tag.lo-tag-${k}`, t)));
/** THE PICK's sheet: built ONCE a pick (never re-rendered under a finger), then only its marks + its timer are set */
function showPick(W, me) {
  const key = W.wave;
  if (!pickUi || pickUi.key !== key) {
    pickWant = -1; voteWant = false;
    const cards = [0, 1, 2].map(k => {
      const o = offerOf(W, me, k);
      if (!o) return h('button.lo-card', { type: 'button', disabled: true }, h('span.lo-card-t', '—'));
      const C = CARDS[o.card], rare = RARE_NAMES[o.rare];
      // (THE CARD: the category's icon · the NAME big (a gadget's next level after it) · ONE line in plain words · the rarity as its colour AND its word)
      return h(`button.lo-card.lo-r${o.rare}`, { type: 'button', dataset: { card: C.id }, onclick: () => { if (pickWant < 0) { pickWant = k; paintPick(); } } },
        catIcon(C.cat), h('span.lo-card-n', o.level > 1 ? `${C.name} ${o.level}` : C.name), h('span.lo-card-t', C.text), h('span.lo-card-r', rare));
    });
    const timer = say('lo-pick-t'), vote = h('button.lo-btn.lo-quiet.lo-vote', { type: 'button', hidden: !W.won, onclick: () => { voteWant = !voteWant; paintPick(); } });
    const tags = buildTags(W, me);
    hud.pick.replaceChildren(say('lo-k', W.won && W.wave === EVENTS.boss ? 'LIGHTS ON — PICK A CARD' : 'PICK A CARD'), timer, h('div.lo-cards', ...cards),
      h('div.lo-pick-build', say('lo-build-k', 'YOUR BUILD'), tagRow(tags)), vote);
    pickUi = { key, cards, timer, vote };
  }
  hud.pick.hidden = false;
  paintPick(W, me);
}
function paintPick(W = net && net.L && net.L.P, me = net ? net.stats.me : -1) {
  if (!pickUi || !W || me < 0) return;
  const got = W.tpk[me], mine = got >= 0 ? [0, 1, 2].findIndex(k => W.tdl[me * PICK.n + k] === got) : pickWant;
  pickUi.cards.forEach((el, k) => { el.classList.toggle('lo-on', k === mine); if (el.dataset.card) el.disabled = mine >= 0 && k !== mine; });
  // (co-op: each phone picks its own — the timer, then who is still picking by name; solo: no timer)
  const left = []; for (let i = 0; i < W.n; i++) if (i !== me && W.tst[i] !== 2 && !W.taw[i] && W.tpk[i] < 0) left.push(SEAT_NAMES[i]);
  const secs = `${Math.max(0, Math.ceil(W.cd / TICK_HZ))} s`;
  pickUi.timer.textContent = W.n > 1 ? (mine >= 0 ? (left.length ? `WAITING FOR ${left.join(' · ')} — ${secs}` : 'EVERYONE PICKED') : secs) : mine >= 0 ? '' : 'TAKE YOUR TIME';
  if (W.won) { let v = 0, n = 0; for (let i = 0; i < W.n; i++) if (W.tst[i] === UP && !W.taw[i]) { n++; if (W.tvt[i]) v++; } pickUi.vote.textContent = voteWant ? `CALLING IT A NIGHT… ${v} / ${n} (tap to stay)` : `CALL IT A NIGHT (${v} / ${n})`; pickUi.vote.classList.toggle('lo-on', voteWant); }
}
/** YOUR BUILD's strip: its button only between waves; the strip only when opened (rebuilt only when the build changed) */
function paintBuild(W, me) {
  const between = me >= 0 && !W.over && (W.ph === PH_REST || W.ph === PH_OPEN) && W.tst[me] !== 2;
  hud.buildBtn.hidden = !between; hud.buildBtn.classList.toggle('lo-on', buildOn);
  const show = between && buildOn;
  hud.build.hidden = !show;
  if (!show) return;
  const tags = buildTags(W, me), key = tags.map(t => t.join(':')).join('|');
  if (key !== buildSeen) { buildSeen = key; hud.build.replaceChildren(say('lo-build-k', 'YOUR BUILD'), tagRow(tags)); }
}
function renderHud(now) {
  const s = net.stats, L = net.L, S = L.S, me = s.me, W = L.P;
  hud.top.textContent = `WAVE ${W.wave}${W.won ? ' · OVERTIME' : ''}   ${fmtClock(S.tick)}   ${local ? 'LOCAL' : match.toUpperCase()}${W.lab ? ' · LAB' : ''}`;
  const late = (s.wall - s.tick) * TICK_MS;
  let b = '';
  if (me >= 0 && L.mode[me] === IDLE) b = 'YOU WERE AWAY — ASKING TO COME BACK…';
  else if (me >= 0 && L.mode[me] === WAKING) b = 'BACK IN A MOMENT…';
  else if (!S.over && late > 250 && L.stall >= 0 && s.frozen) b = `WAITING FOR ${L.stall === me ? 'YOUR OWN LINE' : SEAT_NAMES[L.stall]} — ${(late / 1000).toFixed(1)} s`;   // (only a FREEZE says so: a wait rollback covers is never shown)
  else if (me >= 0 && W.tst[me] === DOWNED) b = W.n > 1 ? 'DOWN — CRAWL TO A TEAMMATE' : 'DOWN';
  else { for (let i = 0; i < W.n; i++) if (i !== me && W.taw[i]) { b = `${SEAT_NAMES[i]} DROPPED OUT — PLAYING ON`; break; } }
  hud.banner.hidden = !b; if (b) hud.banner.textContent = b;
  // THE OVERLORD's health bar (every phone)
  const bs = W.boss - 1;
  hud.boss.hidden = bs < 0;
  if (bs >= 0) hud.bossFill.style.transform = `scaleX(${Math.max(0, Math.min(1, W.ahp[bs] / Math.max(1, W.bmax)))})`;
  // the wave's own line (a few seconds as it begins)
  if (W.wave !== waveSeen && W.ph === PH_WAVE) { waveSeen = W.wave; waveNote = `WAVE ${W.wave}${WAVE_NOTES[W.wave] ? ` — ${WAVE_NOTES[W.wave]}` : W.wave > EVENTS.boss && bossWave(W.wave) ? ' — THE OVERLORD' : W.dark ? ' — THE BLACKOUT' : ''}`; waveNoteAt = now; }
  const show = waveNote && now - waveNoteAt < 2600;
  hud.note.hidden = !show; if (show) hud.note.textContent = waveNote;
  // THE PICK
  if (me >= 0 && W.ph === PH_PICK && !W.over && W.tst[me] !== 2 && !OPT.auto) showPick(W, me); else { hud.pick.hidden = true; if (W.ph !== PH_PICK) pickUi = null; }
  paintBuild(W, me);
  if (panelOn) hud.panel.textContent = panelText(now);
  // (`?fps=1` — the lab's meter for a real phone: the frame rate, the 1 % low, the busiest frame's draw calls, the tier, the sky — twice a second)
  if (OPT.fps && view.meter && now - (hud.fpsAt || 0) > 480) { hud.fpsAt = now; const m = view.meter; hud.fps.textContent = `${m.fps.toFixed(0)} fps · low ${m.low.toFixed(0)} · ${m.calls} calls (max ${m.callsMax}) · tier ${m.tier} · ${view.sky.night ? 'NIGHT' : 'DAY'} ${view.sky.name}`; }
}

// ---- a run's end: the bots' totals, the replay on this phone, the server's verdict
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function finish() {
  const L = net.L, mine = { tick: L.S.tick, hash: L.hash(), wave: L.S.wave }, m = match;
  for (let t = 0; t < 60 && bots.some(b => b.seat >= 0 && !b.over); t++) await sleep(100);
  // (P6 — SOLO: the run played on this phone; what is left of its log is sent now — a cut line: it waits here, up to a minute, never in the run)
  if (net.stats.solo && net.stats.pending) { if (hud) { hud.banner.hidden = false; hud.banner.textContent = 'SENDING THE RUN…'; } await Promise.race([net.settled(), sleep(60000)]); if (hud) hud.banner.hidden = true; }
  await sleep(600);   // (every phone's own end has landed)
  const d0 = meter.down, u0 = meter.up, dn0 = meter.downN, un0 = meter.upN;
  let localSay = 'unread', server = 'not asked';
  try {
    const v = replayTree(await db.get(loRoot(m)));
    localSay = v.ok && v.over && v.tick === mine.tick && v.hash === mine.hash && v.wave === mine.wave ? 'same' : `differs (${v.ok ? `${v.tick} · ${v.hash} · wave ${v.wave}` : v.why})`;
    if (v.ok && v.hashes.bad) localSay += ` · ${v.hashes.bad} hashes differ from tick ${v.hashes.first}`;
  } catch (e) { localSay = `unread (${e && e.message || e})`; }
  let judged = null;
  if (local) server = 'not asked (a local run: nothing left this phone)';
  else try {
    const r = await api('report', { lo: m }, { timeout: 14000 });
    judged = r && r.ok ? r.run : null;
    server = r && r.ok ? (r.over && r.tick === mine.tick && r.hash === mine.hash && r.wave === mine.wave ? `same (wave ${r.wave}, ${r.ms} ms${r.same ? ', every phone agrees' : ', A PHONE DISAGREES'})` : `differs (${r.tick} · ${r.hash} · wave ${r.wave})`) : `not answered (${r && r.code})`;
  } catch (e) { server = `not reachable (${e && (e.code || e.message) || e})`; }
  session.verifyDown += (meter.down - d0) + (meter.downN - dn0) * FRAME_OVERHEAD; session.verifyUp += (meter.up - u0) + (meter.upN - un0) * FRAME_OVERHEAD;
  // (P4 — the run as the rules scored it: LIGHTS ON, the awards, each seat's own numbers, this phone's own turns a second — the hold's measure)
  const S = L.S, me0 = net.stats.me;
  const run = { match: m, seats: net.stats.seats, delay: net.stats.delay, ...mine, local: localSay, server, ok: localSay.startsWith('same'), clients: [],
    won: S.won > 0, cause: causeName(S.cause), kills: S.kills, awards: awardsOf(S), troopers: Array.from({ length: S.n }, (_, i) => ({ gun: S.tgun[i], kills: S.tkl[i], revives: S.trvs[i], hurt: S.tdt[i] })),
    turns: me0 >= 0 ? inputStats(L.byteAt, me0, S.tick).perSec : 0, judged, lab: S.lab };
  const take = (name, s, hash, liveMs, rtt, ack) => {
    const rb = s.rb || { n: 0, ticks: 0, deepest: 0, depth: [] };
    run.clients.push({ name, stalls: s.stalls, lates: s.lates, longest: Math.round(s.longest), liveMs: Math.round(liveMs), hashOk: s.hashOk, hashBad: s.hashBad, desync: s.desync, writes: s.writes, refused: s.refused, idleMarks: s.idleMarks, over2s: s.over2s, hash,
      rollbacks: rb.n, deepest: rb.deepest, waitOwn: s.waitOwn, waitRemote: s.waitRemote, waitThrottled: s.waitThrottled, throttles: s.throttles, spikes: s.spikes });
    const c = session.clients[name] || (session.clients[name] = { stalls: 0, lates: 0, longest: 0, liveMs: 0, hashOk: 0, hashBad: 0, desyncs: 0, writes: 0, over2s: 0,
      rollbacks: 0, rbTicks: 0, deepest: 0, depth: new Array(NET.rollbackMax + 2).fill(0), resimMs: 0, resimMax: 0, waitOwn: 0, waitRemote: 0, waitThrottled: 0, waitShort: 0, waitMs: 0, waitLongest: 0, waitAll: 0, hangCount: 0, throttles: 0, spikes: 0 });
    c.stalls += s.stalls; c.lates += s.lates; c.longest = Math.max(c.longest, s.longest); c.liveMs += liveMs; c.hashOk += s.hashOk; c.hashBad += s.hashBad; c.desyncs += s.desync ? 1 : 0; c.writes += s.writes; c.over2s += s.over2s;
    c.rollbacks += rb.n; c.rbTicks += rb.ticks; c.deepest = Math.max(c.deepest, rb.deepest); for (let i = 0; i < rb.depth.length; i++) c.depth[i] += rb.depth[i];
    c.resimMs += s.resimMs; c.resimMax = Math.max(c.resimMax, s.resimMax); c.waitOwn += s.waitOwn; c.waitRemote += s.waitRemote; c.waitThrottled += s.waitThrottled; c.waitShort += s.waitShort; c.waitMs += s.waitMs;
    c.waitLongest = Math.max(c.waitLongest, s.waitLongest); c.waitAll += s.waitAll; c.hangCount += s.hangs; c.throttles += s.throttles; c.spikes += s.spikes;
    const hr = createHist(), ha = createHist(); hr.load(rtt); ha.load(ack); session.rtt.merge(hr); session.ack.merge(ha);
  };
  if (net.stats.me >= 0) take('this phone', net.stats, mine.hash, net.stats.liveMs(), net.stats.rtt.raw(), net.stats.ack.raw());
  for (const b of bots) if (b.stats && b.seat >= 0) take(`bot ${b.id}`, b.stats, b.stats.hash, b.stats.liveMs, b.stats.rtt, b.stats.ack);
  run.agree = run.clients.every(c => c.hash === mine.hash);
  session.runs.push(run);
  hud.verdict = `this phone ${localSay} · the server ${server}`;
  return run;
}
function result() {
  const names = Object.keys(session.clients), cs = names.map(n => session.clients[n]), secs = Math.max(1, cs.reduce((a, c) => Math.max(a, c.liveMs), 0) / 1000);
  const perMin = cs.map(c => c.stalls / Math.max(1 / 600, c.liveMs / 60000)), rbMin = cs.map(c => c.rollbacks / Math.max(1 / 600, c.liveMs / 60000));
  const sum = k => cs.reduce((a, c) => a + c[k], 0), depth = new Array(NET.rollbackMax + 2).fill(0), mean = a => +(a.reduce((x, y) => x + y, 0) / Math.max(1, a.length)).toFixed(2);
  for (const c of cs) for (let i = 0; i < depth.length; i++) depth[i] += c.depth[i];
  let up = 0, down = 0;
  for (const b of bots) if (b.stats) { up += b.stats.meter.up + b.stats.meter.upN * FRAME_OVERHEAD; down += b.stats.meter.down + b.stats.meter.downN * FRAME_OVERHEAD; }
  const pageUp = meter.up + meter.upN * FRAME_OVERHEAD - session.verifyUp, pageDown = meter.down + meter.downN * FRAME_OVERHEAD - session.verifyDown;
  if (!OPT.watch) { up += pageUp; down += pageDown; }
  const elapsed = (performance.now() - session.started) / 1000;
  return {
    players: names.length, delay: OPT.delay, rollback: OPT.rollback, predict: OPT.predict, spike: OPT.spike, emu: useEmulator, runs: session.runs.length, playedSec: Math.round(secs), elapsedSec: Math.round(elapsed),
    // (a FREEZE = the picture's world a whole tick or more behind the clock — `stallsPerMin` is the same number under P1's name: without rollback every wait is one)
    stallsPerMin: { mean: mean(perMin), worst: +Math.max(0, ...perMin).toFixed(2) }, freezesPerMin: { mean: mean(perMin), worst: +Math.max(0, ...perMin).toFixed(2) },
    rollbacks: { perMin: mean(rbMin), worstPerMin: +Math.max(0, ...rbMin).toFixed(2), n: sum('rollbacks'), deepest: Math.max(0, ...cs.map(c => c.deepest)), p50: depthPct(depth, 0.5), p95: depthPct(depth, 0.95), depth: depth.slice(0, OPT.rollback + 2),
      resimAvgMs: sum('rollbacks') ? +(sum('resimMs') / sum('rollbacks')).toFixed(3) : 0, resimWorstMs: +Math.max(0, ...cs.map(c => c.resimMax)).toFixed(2) },
    // (every wait of the CONFIRMED world a whole tick or more long, by its class — rollback covers them until the window runs out)
    waits: { own: sum('waitOwn'), remote: sum('waitRemote'), throttled: sum('waitThrottled'), short: sum('waitShort'), all: sum('waitAll'), hangs: sum('hangCount'), longestMs: Math.round(Math.max(0, ...cs.map(c => c.waitLongest))), ms: Math.round(sum('waitMs')) },
    throttles: sum('throttles'), spikes: sum('spikes'), hangs: session.hangs, bench, thumb: feel.n ? { p50: feel.hist.pct(0.5), p95: feel.hist.pct(0.95), n: feel.n, ahead: feel.ahead } : null,
    stalls: cs.map(c => c.stalls), lates: cs.map(c => c.lates), longestMs: Math.round(Math.max(0, ...cs.map(c => c.longest))),
    rtt: { p50: session.rtt.pct(0.5), p95: session.rtt.pct(0.95), n: session.rtt.count(), over2s: cs.reduce((a, c) => a + c.over2s, 0) }, ack: { p50: session.ack.pct(0.5), p95: session.ack.pct(0.95) },
    desyncs: cs.reduce((a, c) => a + c.desyncs, 0), hashOk: cs.reduce((a, c) => a + c.hashOk, 0), hashBad: cs.reduce((a, c) => a + c.hashBad, 0),
    replaySame: session.runs.filter(r => r.ok).length, serverSame: session.runs.filter(r => String(r.server).startsWith('same')).length, allAgree: session.runs.every(r => r.agree),
    writesPerSec: +(cs.reduce((a, c) => a + c.writes, 0) / secs).toFixed(1), upBytes: Math.round(up), downBytes: Math.round(down),
    downMBperHour: +(down / 1048576 / (elapsed / 3600)).toFixed(1), upMBperHour: +(up / 1048576 / (elapsed / 3600)).toFixed(1), watcher: OPT.watch ? { up: Math.round(pageUp), down: Math.round(pageDown) } : null,
    runList: session.runs.map(r => ({ match: r.match, tick: r.tick, wave: r.wave, local: r.local, server: r.server, agree: r.agree })),
  };
}
async function over() {
  cancelAnimationFrame(raf);
  hushRun(false);
  const run = await finish();
  if (OPT.mins && !session.gaveUp && playedMs() < OPT.mins * 60000 && isHost) {
    // (a measured session goes on: the old match is removed, a new one hosted, the same bots seated again)
    const old = match;
    net.close(); net = null;
    db.remove(loRoot(old)).then(null, () => {});
    await host(true);
    return;
  }
  session.done = true;
  window.__lo.result = result();
  clearInterval(beat);
  const res = window.__lo.result, c0 = run.clients[0] || {};
  const A = run.awards, name = i => (i >= 0 ? SEAT_NAMES[i] : '—'), j = run.judged;
  const how = run.cause === 'call' ? 'CALLED IT A NIGHT' : run.cause === 'cap' ? 'THE CEILING' : run.seats === 1 ? 'DOWN' : 'EVERYONE DOWN';
  app.replaceChildren(h('section.lo-end',
    say('lo-k', run.won ? 'LIGHTS ON' : 'RUN OVER'), h('h1.lo-h', `WAVE ${run.wave}`),
    h('p.lo-p', `${fmtClock(run.tick)} · ${run.seats} ${run.seats === 1 ? 'player' : 'players'} · ${run.kills} aliens · ${how}${run.won ? ' · THE OVERLORD BEATEN' : ''}`),
    // (the podium's fun awards — a team score, no ranking; solo shows its own numbers)
    run.seats > 1 ? h('div.lo-awards',
      h('p.lo-award', h('span.lo-award-k', 'MOST KILLS'), h('span.lo-award-v', A.kills >= 0 ? `${name(A.kills)} · ${run.troopers[A.kills].kills}` : '—')),
      h('p.lo-award', h('span.lo-award-k', 'MOST REVIVES'), h('span.lo-award-v', A.revives >= 0 ? `${name(A.revives)} · ${run.troopers[A.revives].revives}` : '—')),
      h('p.lo-award', h('span.lo-award-k', 'LAST STANDING'), h('span.lo-award-v', name(A.last)))) : null,
    h('p.lo-p.lo-dim', run.troopers.map((t, i) => `${SEAT_NAMES[i]} ${GUNS[t.gun >= 0 ? t.gun : 0].name} ${t.kills}`).join(' · ')),
    h('p.lo-line', { class: run.ok ? 'lo-ok' : 'lo-bad' }, `REPLAY ON THIS PHONE = LIVE ${run.ok ? '✓' : '✗'}  (${run.local})`),
    h('p.lo-line', { class: String(run.server).startsWith('same') ? 'lo-ok' : 'lo-dim' }, `THE SERVER'S REPLAY: ${run.server}`),
    j ? h('p.lo-line.lo-dim', j.board ? `THE BOARD (not switched on yet): it would write ${j.board} = wave ${j.value}${j.held ? ` — HELD (${j.held.text})` : ''}` : `THE BOARD: no row (${j.why})`) : run.lab ? h('p.lo-line.lo-dim', 'A LAB RUN (a switch was on): never on THE BOARD') : null,
    h('p.lo-line', { class: res.desyncs || res.hashBad ? 'lo-bad' : 'lo-ok' }, res.desyncs || res.hashBad ? `DESYNC: ${res.hashBad} hashes differed` : `HASHES OK (${res.hashOk} compared)`),
    h('p.lo-p.lo-dim', `Freezes: ${c0.stalls ?? 0} (longest ${c0.longest ?? 0} ms) · rollbacks: ${c0.rollbacks ?? 0} (deepest ${c0.deepest ?? 0}) · your stick: ${run.turns} turns a second`),
    session.runs.length > 1 || OPT.mins ? h('pre.lo-panel.lo-result', JSON.stringify(res, null, 1)) : null,
    h('button.lo-btn.lo-main', { type: 'button', onclick: () => leave(true) }, 'BACK TO THE LAB')));
}

// ---- host / join / leave
function onEvent(name, data) {
  if (name === 'seats') { seats = data || {}; renderRoom(); maybeStart(); }
  else if (name === 'start') runScreen();
  else if (name === 'desync') alarm(data);
  else if (name === 'hang') noteHang('this phone', data);
  else if (name === 'over') over();
  else if (name === 'gone') lobby('That room is not there (any more).');
}
async function open(m) {
  match = m; dropped = false; silent = false; cutDone = false;
  await Promise.race([V3P, sleep(4000)]);   // (the 3D view: in by now, or the gray box)
  if (!OPT.watch) await takeSeat(db, m, uid);
  net = createNet({ db, match: m, uid, input, watch: OPT.watch, onEvent, bendAt: OPT.desync ? 200 : -1, rollback: OPT.rollback, ownDelay: OPT.ownDelay ? OPT.delay : 0, spike: OPT.spike, spikeSeed: 9001 });
  await net.start();
  for (const b of bots) { b.seat = -1; b.over = null; if (b.ready) b.w.postMessage({ cmd: 'play', match: m, delay: OPT.ownDelay ? OPT.delay : 0 }); }
  renderRoom();
}
/** PRACTICE: a LOCAL run (this phone only) — { bots, wave, god }; starts at once */
async function startLocal({ bots: nb = 0, wave = 1, god = false } = {}) {
  local = createLocalDb(); db = local.client(); uid = 'you';
  OPT.bots = Math.max(0, Math.min(3, nb)); OPT.run = true; OPT.lab = labOf(wave > 1 ? wave : 0, god);
  await host();
}
async function host(again = false) {
  if (PAUSED && !local) { lobby(ONLINE_OFF); return; }   // (the last door: nothing online while paused — the buttons above never get here)
  const m = code();
  isHost = true;
  if (!session.started) session.started = performance.now();
  // (THE LOOK RIDES IN THE SEED — look.js: bit 0 = night, bit 1 = the sky variant; a `?seed=` is taken as it is unless `?look=` / `?sky=` say otherwise)
  const given = OPT.seed >= 0 && !again, raw = given ? OPT.seed : (Math.random() * 0x100000000) >>> 0;
  const seed = given && !OPT.look && OPT.sky < 0 ? raw : seedFor(raw, given && !OPT.look ? skyOf(raw).night : await nightNow(), OPT.sky);
  try { await hostMatch(db, m, uid, { seed, delay: roomDelay(OPT.delay), lab: local ? OPT.lab || 0 : 0 }); } catch (e) { lobby(`The room could not be opened (${e && e.message || e}). Are the database rules published?`); return; }
  await open(m);
  while (bots.length < OPT.bots) addBot();
  renderRoom();
}
async function join(raw) {
  if (PAUSED) { lobby(ONLINE_OFF); return; }
  const m = String(raw || '').trim().toLowerCase();
  if (!MATCH_RE.test(m)) { lobby('A room code is 5 letters.'); return; }
  isHost = false;
  if (!session.started) session.started = performance.now();
  await open(m);
}
function leave(clean = false) {
  hushRun(true);
  if (net) { net.close(); net = null; }
  if (clean && isHost && match) db.remove(loRoot(match)).then(null, () => {});
  for (const b of bots) b.w.terminate();
  bots.length = 0; match = ''; seats = {};
  if (view) { view.close(); view = null; }
  if (local) { local = null; db = isConfigured && uid0 ? pageDb() : null; uid = uid0; OPT.run = false; }
  lobby();
}

let uid0 = '';
(async () => {
  // (a LOCAL run needs no database at all: the switches in the address start one at once)
  // (THE 3D VIEW comes in by itself, BEHIND THE START SCREEN — three.js from its CDN: the lobby never waits for it; a room waits at most 4 s
  //  (`open`); without it, or without WebGL 2, the lab keeps the gray box and still plays)
  if (!OPT.view2d) V3P = lazyImport(import('./view3d.js'), './view3d.js').then(m => (m.can3D() ? m : null), () => null).then(m => (V3 = m));
  if (OPT.local || !isConfigured || PAUSED) {
    // (PAUSED: a `?bots=` / `?run=1` link plays its run LOCALLY; a `?join=` link says the line — the database is never opened)
    if ((OPT.local || PAUSED) && (P.has('wave') || P.has('god') || P.has('bots') || P.get('run') === '1' || P.has('mins'))) { await startLocal({ bots: OPT.bots, wave: OPT.wave, god: OPT.god }); return; }
    OPT.local = true; lobby(PAUSED ? (P.get('join') ? ONLINE_OFF : '') : isConfigured ? '' : 'Firebase is not configured: PRACTICE only.');
    return;
  }
  try {
    uid = uid0 = await initFirebase();
    want('lightsout-lab');
    db = pageDb();
    if (P.get('join')) await join(P.get('join')); else if (OPT.bots || OPT.run) await host(); else lobby();
  } catch (e) { OPT.local = true; lobby(`The database could not be reached (${e && e.message || e}): PRACTICE only.`); }
})();
