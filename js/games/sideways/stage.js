// SIDEWAYS — THE STAGE (P4A — docs/sideways.md "THE GAME"): THE RUN ON A PAGE — the input, the loop, the view, the sounds, the HUD, the
// title, the crash — ONE copy for the three places a run is driven (FREEFALL's stage.js is the pattern): THE LAB (/sideways-lab — lab.js
// adds its panel), THE TEST PAGE (/sideways-play — play.js) and THE CARTRIDGE (view.js — the proof, the end screen). P1 – P3B's lab.js
// loop, moved here whole; what each place adds comes in through `o`:
//   o.q        the switches (URLSearchParams — the lab's every one; the test page's A/B; the cartridge none)
//   o.lab      the lab's own (the tuning switches, the bot, the paint, the pins, its own OUT card + DRIVE AGAIN)
//   o.hook     a window name for the tests ('__sw' the lab · '__swPlay' the test page · '__swStage' the cartridge on a local emulator page)
//   o.best     { read() → { corners, metres }, write(corners, metres) } — YOUR BEST + its gold line
//   o.go       () → Promise<{ seed, t0, note }> — THE CARTRIDGE's GO: the run's seed is picked AFTER the tap, tick 0 = `t0` (this page's
//              clock) — THE RUN RUNS ON THE CLOCK from then on (the proof's speed check); none = the lab's way (a frame's time, a stall dropped)
//   o.holds    the pauses a run may take (THE HOLD: the page hidden holds a SOLO run — 3 · 2 · 1 back) + o.resume(i) → Promise<this page's
//              clock at the server's stamp | 0 (none) | −1 (no way back)> · o.onHide(held) · o.onUnstamped() → the run's note
//   o.onRun(R) · o.onFrame() · o.onOut(result, log, holds) · o.onEnd(result) (after THE CRASH — none: the lab's own OUT card)
//   o.music    'own' (the page plays the mood decks itself: the lab, the test page) · 'console' (the cartridge: the console's station)
//   o.look     () → 'day' | 'night' (the cartridge: THE GAME LOOK, read live) · none = the page's own (`?look=`, the sun)
//   o.note     the page's quiet line on the start screen (the test page: TEST PAGE — NOTHING COUNTS YET)
// THE HITCH HUNT (P4A — GROUP 0): `?fps=1` the hitches · `?fps=2` THE BREAKDOWN (each hitch: ours = update · build · submit / busy / wait)
// + THE UPLOAD METER (the bytes + calls handed to the GPU a frame) · the A/B switches, each turning ONE moving system off, named at the
// head of the line: `?road=static` · `?skid=0` · `?trails=0` · `?fx=0` (the sprites) · `?fire=0` (THE FIRE whole — P3A's old `?fx=0`) ·
// `?chase=0` · `?clouds=0` · `?water=0` · `?hud=0` (no HTML over the canvas in a run) · `?gear=shift|shift-b|blowoff|none` (the sound).
// P4D — `?streak=hot|fire|nuclear` (the lab + the test page — never a clocked run): HOT STREAK's look held at that level the whole run.
import { h } from '../../ui/dom.js';
import { createRun, resetRun, tick, step, copyCar, createCar, replay, resultOf, logOf, tuneOf, inputOf, ST_RUN, ST_OUT } from './engine.js';
// (THE HOLD + THE CAP — B3: the ghost bots (bot.js) are NEVER in a live page's module graph — loaded on demand only by the lab or a LOCAL test
//  ghost's page (`o.testBot`): `botMod()` below; tests/sideways-no-bot.test.mjs fails if the cartridge's preload graph ever holds bot.js again)
let BOTS = null;
const botMod = () => (BOTS ? Promise.resolve(BOTS) : lazyImport(import('./bot.js'), './bot.js').then(B => (BOTS = B)));
const isSkill = name => !!(BOTS && name && Object.prototype.hasOwnProperty.call(BOTS.SKILLS, name));
const BOT_NAME = /^[a-z]{2,12}$/;
import { createView, DRAWN, LOGO } from './view.js';
import { loadCar, boxCar } from './car.js';
import { loadProps, boxProps } from './props.js';
import { loadTraffic, boxTraffic } from './cars.js';
import { carPose } from './traffic.js';
import { FP, A16, DS, TICK_HZ, START_AT, PER_M, IN_NONE, IN_LEFT, IN_RIGHT, RULE_SETS, MATCH_CAP_TICKS, STREAK, JUMP, CHASE } from './tuning.js';
import { DISTRICTS, districtFrom, enters, BEATS } from './districts.js';
import { createGhost, resetGhost, feedGhost, stepGhost, stepWatch, stopWatch, paintOf, GHOST_A, GHOST_NEAR_A, NEAR_M, WATCH_DELAY } from './ghosts.js';
import { MARK_TOP, MARK_FOOT } from './hudgl.js';
import { MASK, JUMP_RAMP } from './course.js';
/** 7A — THE JUMP on the drawn record: K's flight (0 … 1 — the part of the next tick `a` already passed; −1 on the ground) · up the ramp (0 … 1 at
 *  the lip — while the car rides it; −1 off it) — the view lifts the car by them (the engine flies it flat along the road) */
const juOf = (K, a) => (K.jf > 0 ? Math.min(1, (JUMP.air - K.jf + a) / JUMP.air) : -1);
function jrOf(K, C) {
  if (!K.jr || K.jf > 0) return -1;
  const g = C.pg[K.idx & MASK], j = g & 3;
  if (C.jK[j] !== g) return -1;
  const r0 = (C.jL[j] - JUMP_RAMP) * DS, u = (K.al - r0) / (JUMP_RAMP * DS);
  return u < 0 ? 0 : u > 1 ? 1 : u;
}
/** … the drawn record's jump fields from a car (the run's, a watched rival's, the share card's) */
function jumpD(D, K, C, a) { D[DRAWN.ju] = juOf(K, a); D[DRAWN.jr] = jrOf(K, C); D[DRAWN.jn] = K.jn; D[DRAWN.jt] = K.jt; D[DRAWN.jl] = K.jl; D[DRAWN.why] = K.why; chaseD(D, K); }
/** 7B — THE COP CHASE in the drawn record (the view's chaser, the fire's events, the sound's siren, the HUD's glow) */
function chaseD(D, K) { D[DRAWN.ch] = K.ch; D[DRAWN.cg] = K.cg; D[DRAWN.cid] = K.cid; D[DRAWN.ct0] = K.ct0; D[DRAWN.cte] = K.cte; D[DRAWN.ces] = K.ces; D[DRAWN.chn] = K.chn; D[DRAWN.cwn] = K.cwn; D[DRAWN.cwid] = K.cwid; D[DRAWN.cwt] = K.cwt; D[DRAWN.gm] = K.gm; D[DRAWN.gg] = K.gg; }
import { CRASH, crashScale } from './fx.js';
import { musicFor, HEARD, gearTake, gearVol } from './sounds.js';
import { uploadMeter, uploadLine } from './ranges.js';
import { endWords, causeOf } from './logic.js';
import { playOf } from './runlink.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { currentLook, resolveLook, sunUpNow, LOOK_EVENT } from '../kit/look.js';
import { createTiers } from '../kit/tiers.js';
import { createHud, HUD, RIV, RIVALS_MAX, FADE } from './hudgl.js';
import { createDriveMusic, musicSet } from './drive-music.js';

const TICK_MS = 1000 / TICK_HZ, RAD_A = Math.PI * 2 / A16;
/** THE CROSSFADE: a GEAR UP fades the sky into the next stage over this many ticks (2 s — the rest of the bridge) */
const FADE_TICKS = 2 * TICK_HZ;
/** 7B — THE CLOSING GLOW is whole when THE GAP is down to 0 and a fifth from this far (the gap's whole points: a fresh chase sits at 700 – 1450) */
const CHASE_GLOW = 1000;
/** THE QUALITY TIERS: the canvas's pixel ratio (never more than the phone's own) — 2 = FULL SHARPNESS; it steps down only if the phone can't hold 60 */
const TIER_DPR = [1.5, 2, 3];
/** THE HOLD's way back: 3 · 2 · 1, this long each — the run goes on exactly 3 × COUNT_MS after its stamp (proof.js#RESUME_LEAD_MS) */
export const COUNT_MS = 800;
/** THE WAKE WITHOUT FRAMES (docs/sideways.md): no frame for NOFRAME_MS on a page ON SCREEN → the timer (every WAKE_EVERY_MS) runs the run's step */
export const NOFRAME_MS = 250, WAKE_EVERY_MS = 125;
/** a hold's way back is asked again this many times when it got no stamp (the line) — then the run goes on, NOT COUNTED PAST THE PAUSE */
const RESUME_TRIES = 3;
/** THE DIP (the cartridge's start): the screen darkens this fast at the tap — the run's own road (its seed picked by the server AFTER the
 *  tap) is laid behind it — and comes back this fast once it is */
const DIP_IN_MS = 130, DIP_OUT_MS = 220;
/** YOUR BEST's line is drawn for a best run of at least this many metres (never on the opening straight) */
const BEST_MIN = 90;

/** WHAT'S NEW's memory on this device (the kit's key — storage that fails = SEEN: never a card at every visit) */
const WN_KEY = 'ns:wn:sideways', WN_ID = 'cards-dec18';
const wnStore = () => ({ seen: () => { try { return localStorage.getItem(WN_KEY) === WN_ID; } catch { return true; } }, mark: () => { try { localStorage.setItem(WN_KEY, WN_ID); } catch { /* fine */ } } });
export function createStage(root, o = {}) {
  const q = o.q || new URLSearchParams(''), LAB = !!o.lab, CLOCKED = typeof o.go === 'function', HOLDS = CLOCKED ? Math.max(0, o.holds | 0) : 0;
  const int = (k, d) => { const v = q.get(k); return v != null && /^\d{1,6}$/.test(v) ? Number(v) : d; };
  const off = k => q.get(k) === '0';
  // ---- the switches (the lab's tuning ones only on the lab: a counted run is the table's)
  const over = {};
  if (LAB) for (const [k, key] of [['turn', 'turn'], ['grip', 'grip'], ['assist', 'assist'], ['speed', 'speedPct'], ['from', 'from'], ['lead', 'paceLag'], ['line', 'line'], ['anchor', 'anchor']]) { const v = int(k, -1); if (v >= 0) over[key] = v; }
  // P4C — `?traffic=0` (the lab + the test page — never a clocked run: a counted run is the table's): the same road with no cars (the owner's A/B)
  if (!CLOCKED && q.get('traffic') === '0') over.traffic = 0;
  // 7A — `?from=` on the TEST PAGE too (never a clocked run — nothing counts there): straight to the jumps (`?from=3` = stage 4, its first stage a jump stage)
  if (!CLOCKED && !LAB) { const f = int('from', -1); if (f >= 0 && f <= 40) over.from = f; }
  // THE DISTRICTS — `?district=clear|fog|snow|storm|tunnel` (+ the old words docks · desert; the lab + the test page — never a clocked run): the run STARTS
  // inside that district (its first stage); `&look=day|night` picks the look · `?rain=b` · `?thunder=b` = the storm's backup takes
  if (!CLOCKED) { const f = districtFrom(q.get('district') || ''); if (f > 0) over.from = f; }
  const RAIN_B = !CLOCKED && q.get('rain') === 'b', THUNDER_B = !CLOCKED && q.get('thunder') === 'b';
  const T = tuneOf(over);
  /** v12 — KEEP CRASHED RUNS: THE PLAYBACK (THE LAB only — /admin's REPLAY links): a kept run's own seed (`?sd=`), rule set (`?rs=`) + input log
   *  (`?rlog=` — runlink.js) drive the car, exactly as the judge replayed it; `?at=` = the tick the picture starts at (the engine runs there
   *  first, unseen — 5 s before the crash) */
  const PLAY = LAB ? playOf(q, RULE_SETS) : null;
  const fixedSeed = !!PLAY || (!CLOCKED && q.get('seed') != null && /^\d{1,9}$/.test(q.get('seed')));
  let seed = PLAY ? PLAY.sd : fixedSeed ? Number(q.get('seed')) : 1 + Math.floor(Math.random() * 99999);   // (the page picks a road — never the engine; the cartridge's comes from its GO)
  const forcedLook = q.get('look') === 'day' || q.get('look') === 'night' ? q.get('look') : '';
  // THE CARDS PASS — WHAT'S NEW (whatsnew.js): ONE card a device on a SOLO stage's title — the cartridge asks (`o.whatsNew`), a match + the daily
  //  never do · `?whatsnew=1` (the test page) = a device that never saw it
  const WN = q.get('whatsnew') === '1' ? { seen: () => false, mark() {} } : o.whatsNew ? wnStore() : null;
  let wnDue = !!WN;
  // (a ghost drives: the lab's `?bot=` · the cartridge's checks on a LOCAL emulator page only — screen.js#testBot; never the live site)
  const BOT_DICE = 1 + Math.floor(Math.random() * 999983);
  const botName = LAB && BOT_NAME.test(q.get('bot') || '') ? q.get('bot') : o.testBot && BOT_NAME.test(o.testBot) ? o.testBot : '';   // (checked against bot.js#SKILLS once it is loaded — api.ready)
  const paint = LAB && /^[0-9a-f]{6}$/i.test(q.get('paint') || '') ? `#${q.get('paint')}` : '#ff2fa0';
  const pinStage = LAB && /^[1-4]$/.test(q.get('stage') || '') ? Number(q.get('stage')) - 1 : -1;
  const pinTier = /^[0-2]$/.test(q.get('tier') || '') ? Number(q.get('tier')) : -1, pinDpr = int('dpr', 0), LIVE = LAB && q.get('live') === '1';
  const pinSoft = LAB && /^[0-2]$/.test(q.get('soft') || '') ? Number(q.get('soft')) : -1, GPU_OLD = LAB && q.get('gpu') === 'p3a', ROAD = q.get('road') === 'whole' || q.get('road') === 'static' ? q.get('road') : '';
  const GEAR = gearTake(q.get('gear')), CRASH_B = LAB && q.get('crash') === 'b', LAND_B = !CLOCKED && q.get('landing') === 'b';
  // (7B — THE COP CHASE's takes, the lab + the test page: `?whoop=b` the whoop's backup · `?sirenfade=1` the siren's fade at the bridge — the owner by ear)
  const WHOOP_B = !CLOCKED && q.get('whoop') === 'b', SIREN_FADE = !CLOCKED && q.get('sirenfade') === '1', WRECK_B = !CLOCKED && q.get('wreck') === 'b', GEM_B = !CLOCKED && q.get('gem') === 'b';   // (v13 — `?gem=b`: THE GEM's backup chime)   // (v12 — `?wreck=b`: THE WRECK's backup take)   // (7A — `?landing=b`: the touchdown's backup take — the lab + the test page)
  // P4B — `?gearvol=` (the lab + the test page): GEAR UP's level by ear, a dB offset (−12 … +12) on the whole moment
  const GEAR_DB = q.get('gearvol') != null && Number.isFinite(Number(q.get('gearvol'))) ? Math.max(-12, Math.min(12, Number(q.get('gearvol')))) : 0, GEAR_GAIN = gearVol(GEAR_DB);
  const FPS = q.get('fps') === '2' ? 2 : q.get('fps') === '1' ? 1 : 0, BRK = FPS === 2, HUD0 = off('hud');
  // P4D — `?streak=hot|fire|nuclear` (the lab + the test page, never the cartridge's clocked run): HOT STREAK's LOOK held at a level (the count stays the run's)
  /** 7B — `?chaseon=1` (THE LAB only — the speed + the look's shots): a cop chase PINNED on (started off every bridge, THE GAP held over 300 —
   *  never BUSTED by it; ESCAPED at each bridge as ever). The run is no longer its log's (the replay line says so) */
  const CHASE_ON = LAB && q.get('chaseon') === '1';
  const PIN_SK = !CLOCKED ? Math.max(0, ['', 'hot', 'fire', 'nuclear'].indexOf(q.get('streak') || '-')) : 0;
  // P4B — THE HUD IN THE 3D VIEW (hudgl.js — the hitch hunt's one help): drawn in the picture by default; `?hud=dom` = P4A's HTML HUD (the A/B) · `?hud=0` = none
  const HUD_DOM = q.get('hud') === 'dom', HUD_GL = !HUD0 && !HUD_DOM;
  // THE A/B SWITCHES (P4A — THE HITCH HUNT): each ONE moving system off; named at the head of the `?fps=` line (a screenshot says which were on)
  const AB = Object.freeze({ road: ROAD, skid: !off('skid'), trails: !off('trails'), parts: !off('fx'), fire: !off('fire'), chase: !off('chase'), clouds: !off('clouds'), water: !off('water'), hud: !HUD0, hudMode: HUD0 ? 'off' : HUD_DOM ? 'dom' : 'gl' });
  const AB_LINE = (() => { const s = [AB.road ? `road ${AB.road}` : '', AB.skid ? '' : 'skid 0', AB.trails ? '' : 'trails 0', AB.parts ? '' : 'fx 0', AB.fire ? '' : 'fire 0', AB.chase ? '' : 'chase 0', AB.clouds ? '' : 'clouds 0', AB.water ? '' : 'water 0', AB.hud ? (HUD_DOM ? 'hud dom' : '') : 'hud 0', GEAR !== 'shift' ? `gear ${GEAR}` : '', GEAR_DB ? `gearvol ${GEAR_DB > 0 ? '+' : ''}${GEAR_DB}` : '', PIN_SK ? `streak ${['', 'hot', 'fire', 'nuclear'][PIN_SK]}` : '', q.get('bridge') === 'old' ? 'bridge old' : '', pinDpr ? `dpr ${pinDpr}` : '', pinTier >= 0 ? `tier ${pinTier}` : ''].filter(Boolean); return s.length ? `AB ${s.join(' · ')} — ` : 'AB all on — '; })();
  const CALM = LAB && q.get('cam') === 'calm';
  /** `?gear=soft` (the lab) — the GEAR UP wave's front as soft as P2C had it (P3A: the bridge's flash is bright by default) */
  const SOFT = LAB && q.get('gear') === 'soft';
  /** everything respects the phone's "reduce motion": no slow motion, no shake, no camera drop; the pods are simply up */
  const REDUCED = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** `?neon=1..N` (the lab) — THE NEON PALETTES: one pair pinned for the whole run (−1: the seed's own progression) */
  const pinNeon = LAB && /^[1-9]$/.test(q.get('neon') || '') ? Number(q.get('neon')) - 1 : -1;
  const sig = new AbortController(), ev = { signal: sig.signal };

  // ---- the page
  let canvas = h('canvas.sw-canvas');   // (P5B — THE LOST CONTEXT: a rebuild puts a fresh canvas in its place)
  const numEl = h('b.sw-num', '0'), bestEl = h('span.sw-best', ''), capEl = h('span.sw-cap', 'CORNERS');
  // PERFECT (P3A): the word flashes under the score for under a second; a small tally stays under it
  const pfEl = h('b.sw-pf', { 'aria-hidden': 'true' }, 'PERFECT'), tallyEl = h('span.sw-tally', { 'aria-live': 'off' }, HUD_GL ? '0 PERFECT' : '');
  // P4B — GEAR UP's word (it flashes under the tally at a GEAR UP) + THE MATCH's pieces: the clock of the last 30 s, a rival's name tag, an
  // edge marker's gap. With the HUD in the 3D view these are only the SOURCES of its look (hidden — css .sw-gl): never written in a run
  const gearEl = h('b.sw-gearw', { 'aria-hidden': 'true' }, 'GEAR UP');
  // P4D — HOT STREAK: "STREAK n" under the tally (while ≥ 3) + the callout as a level is REACHED (HOT · ON FIRE smaller · NUCLEAR) in GEAR UP's place
  const streakEl = h('span.sw-streak', { 'aria-hidden': 'true' }, HUD_GL ? 'STREAK 0' : '');
  const callEls = [h('b.sw-skc.is-1', { 'aria-hidden': 'true' }, 'HOT'), h('b.sw-skc.is-2', { 'aria-hidden': 'true' }, 'ON FIRE'), h('b.sw-skc.is-3', { 'aria-hidden': 'true' }, 'NUCLEAR')];
  // 7B — THE LANE CALL's JUMP marker (the screen's top edge, over the ramp's lane) + THE COP CHASE's ESCAPED! (in the callouts' place) — GL HUD sources
  const jumpEl = h('b.sw-jumpm', { 'aria-hidden': 'true' }, h('i', '▲'), 'JUMP'), escEl = h('b.sw-esc', { 'aria-hidden': 'true' }, 'ESCAPED!');
  const clockEl = h('span.sw-clock', { 'aria-hidden': 'true' }, '0:00'), tagEl = h('span.sw-tag', { hidden: true, 'aria-hidden': 'true' }, 'NAME'), markEl = h('span.sw-mark', { 'aria-hidden': 'true' }, '+0');
  // (P6 — THE SCORE IN THE CORNER: the score's block top-right; the flashes big + centred in their own block)
  // THE DISTRICTS — THE MOMENT: the district's NAME, big, in GEAR UP's place on the bridge that enters it (GEAR UP's style; a long name on two lines)
  const distEls = DISTRICTS.slice(1).map(d => { const w = d.name.split(' '), cut = w.length > 2 ? 2 : w.length; return h('b.sw-dist', { 'aria-hidden': 'true' }, h('i', w.slice(0, cut).join(' ')), cut < w.length ? h('i', w.slice(cut).join(' ')) : null); });
  const hud = h('div.sw-hud', h('div.sw-corners', numEl, capEl, tallyEl, streakEl), h('div.sw-mid', pfEl, h('div.sw-flash', gearEl, ...callEls, escEl, ...distEls)), clockEl, tagEl, markEl, jumpEl);
  // THE TITLE SCREEN (P2C; laid out again in P3A): THE LOGO up top (the view draws it over its dark band — this is its place on the
  // page + its name for a reader), the car parked on the start line, clear in the middle, and BELOW THE CAR: how to play (two lines), ONE
  // bar in SIDEWAYS's ELECTRIC VIOLET (the shell's end-screen bar — a rounded rectangle, never a pill; a tap anywhere drives too), the
  // best. NOTHING lies over the car (the E2E measures it at 390 / 402 / 430).
  const logoEl = h('h1.sw-logo', { 'aria-label': 'SIDEWAYS' });
  const drive = h('button.final-bar.sw-drive', { type: 'button' }, h('span.final-bar-t', 'TAP TO DRIVE'));
  const noteEl = h('p.sw-note', { hidden: !o.note }, o.note || '');
  const hint = h('div.sw-hint', { hidden: true }, h('b', 'HOLD TO DRIFT'), h('span', 'HOLD THE SIDE YOU TURN TO'), drive, bestEl, noteEl);
  // the guide: a faint centre line + the two arrows at the bottom — gone after the run's first few presses
  const splitEl = h('div.sw-split', { 'aria-hidden': 'true' }, h('i.sw-split-line'), h('span.sw-split-a.is-l', h('small', 'HOLD'), h('span', h('b', '◀'), 'LEFT')), h('span.sw-split-a.is-r', h('small', 'HOLD'), h('span', 'RIGHT', h('b', '▶'))));
  const outNum = h('b.sw-out-num', '0'), outSub = h('span.sw-out-sub', ''), outCap = h('span.sw-out-cap', h('span', '0 CORNERS · 0 PERFECTS'), h('span'));   // (two lines: the counts · BEST STREAK n — ONE line ran off both edges of the card at 390)
  // (NO PILLS: the shell's end-screen BAR — css/components.css .final-bar: a rounded rectangle, the page's ONE main, in SIDEWAYS's ELECTRIC VIOLET)
  const again = h('button.final-bar.sw-again', { type: 'button' }, h('span.final-bar-t', 'DRIVE AGAIN'));
  const outCard = h('div.sw-out', { hidden: true }, h('h2.sw-out-h', 'OUT'), outNum, outCap, outSub, again);
  // THE HOLD (the cartridge): PAUSED · 3 · 2 · 1 · how many pauses are left
  const holdN = h('b.sw-hold-n', ''), holdL = h('span.sw-hold-l', '');
  const holdEl = h('div.sw-hold', { hidden: true, role: 'status' }, h('span.sw-hold-h', 'PAUSED'), holdN, holdL);
  const runNote = h('p.sw-runnote', { hidden: true }, '');
  const dip = h('div.sw-dip', { 'aria-hidden': 'true' });
  const fpsA = document.createTextNode(''), fpsEl = FPS ? h('div.sw-fps', fpsA) : null;
  // P4B — THE MATCH's page pieces (all BEFORE the GO or AFTER my OUT — never written while I drive): 3 · 2 · 1 · GO + the names (the GO itself
  // shows by its own CSS timeline: nothing written at tick 0) · the OUT card (OUT / TIME'S UP · the words · N CORNERS) · the watch line ·
  // the host of Call the Winner's sheet
  const countN = h('b.sw-count-n', ''), countGo = h('b.sw-count-go', 'GO'), countNames = h('div.sw-count-names');
  const countEl = h('div.sw-count', { hidden: true, 'aria-live': 'polite' }, countN, countGo, countNames);
  const moutK = h('span.sw-mout-k', 'OUT'), moutW = h('b.sw-mout-w', ''), moutC = h('span.sw-mout-c', '');
  const moutEl = h('div.sw-mout', { hidden: true, role: 'status' }, moutK, moutW, moutC);
  const watchEl = h('div.sw-watch', { hidden: true, 'aria-live': 'polite' }), overEl = h('div.sw-over');
  const stage = h('div.sw-stage', canvas);
  const el = root;
  el.classList.add('sw-app');
  if (HUD0) el.classList.add('sw-nohud');
  if (HUD_GL) el.classList.add('sw-gl');
  el.replaceChildren(stage, logoEl, hud, splitEl, hint, outCard, holdEl, runNote, dip, countEl, moutEl, watchEl, overEl, ...(fpsEl ? [fpsEl] : []));
  // (7A — THE GHOST THUMB: every state that is not a driven run lets every thumb go — the OUT card, the crash, the end, a pause, the count, a
  //  cover; `inputOn` = the input's arrays exist — setState runs once before they are made)
  let inputOn = false;
  let ilog = null;   // (`?inputlog=1` — THE QUICK-TAPS HOTFIX: recorded through the run, shown on the OUT card / the end screen only)
  // (THE SCORE'S DARK BLOB: the corner score hides under an end card — the lab's OUT card, a host's END — never while a match is watched)
  const scoreOff = () => state === 'out' || (state === 'end' && watchI < 0 && !spectate);
  const setState = s => { state = s; el.dataset.state = s; if (s !== 'run' && inputOn) letGo(); if (ilog) ilog.show(s === 'out' || s === 'end'); el.classList.toggle('sw-noscore', scoreOff()); };

  // ---- the run
  const R = createRun(), K = R.car, S = createCar(), HP = { x: 0, y: 0, h: 0, k: 0, lat: 0 };
  const D = new Float64Array(DRAWN.n), X = DRAWN.x, Y = DRAWN.y, H = DRAWN.h, V = DRAWN.v;   // the drawn car (the view's input — ONE typed record, for ever)
  D[DRAWN.ju] = -1; D[DRAWN.jr] = -1; D[DRAWN.jt] = -1; D[DRAWN.jl] = -1;   // (7A — no jump on the record before a run)
  D[DRAWN.idx] = START_AT; D[DRAWN.fade] = 1; D[DRAWN.stage] = pinStage >= 0 ? pinStage : T.from;
  let state = 'load', armed = false, frameNo = 0, shown = -1, shownPf = 0, splitN = 0, progs = 0, gone = false;
  // (ZERO GARBAGE IN PLAY: the clocks are floats that change every frame — in a typed array, never a variable a closure holds)
  //  N: [0] the tick time owed (the lab's way) · [1] the last frame's time · [2] the picture's clock, s · [3] when the car was out ·
  //  [4] the panel's last paint · [5] this frame's own work, ms · [6] the last write to the page · [7] the last tier step · [8] the last look
  //  change · [9] how much of THE TITLE's logo shows · [10] the picture's clock when the car was out · [11] when the OUT card came up ·
  //  [12] the phone's own cadence · [13] THE SOFT RULE's last step · [14] THE CLOCK: this page's time of the segment's first tick ·
  //  [15] the count's end (a hold's way back; 0 none) · [16] the fps line's last paint · [17] this frame's update ms · [18] its build ms ·
  //  [19] its submit ms
  const N = new Float64Array(21), MUS_AT = 20, ACC = 0, LAST = 1, CLOCK = 2, OUT_AT = 3, PANEL_AT = 4, WORK = 5, DOM_AT = 6, TIER_AT = 7, LOOK_AT = 8, TITLE_A = 9, CLOCK_OUT = 10, CARD_AT = 11, CAD = 12, SOFT_AT = 13, T0 = 14, COUNT_END = 15, FPS_AT = 16, F_UPD = 17, F_BUILD = 18, F_SUB = 19;
  N[TIER_AT] = -1e9; N[LOOK_AT] = -1e9; N[DOM_AT] = -1e9; N[CAD] = TICK_MS; N[SOFT_AT] = -1e9;
  // THE CLOCK's integers: [0] the segment's first tick · [1] the holds used · [2] the pause's tick (the run stands there) · [3] the count's
  // number shown · [4] its tries · [5] stamped (1) · [6] the count's generation · [7] past a hold with no stamp (1)
  const CK = new Int32Array(8), HT = new Int32Array(Math.max(1, HOLDS));
  // P4B — THE GL HUD's record (hudgl.js#HUD) + the rivals' (RIV a rival) + its moments (the picture's clock, s: PERFECT's flash · GEAR UP's ·
  // the guide's fade) — ONE typed array each, for ever
  const SA = new Float64Array([1, 0, -1]);   // (THE SCORE OUT OF THE WAY: [0] the block's alpha · [1] the last frame's clock · [2] the last covered clock, −1 never)
  const HR = new Float64Array(HUD.n), RV = new Float64Array(RIV.n * RIVALS_MAX), HM = new Float64Array(5).fill(-1), PF_AT = 0, GEAR_AT = 1, SPLIT_AT = 2, SK_AT = 3, DIST_AT = 4;
  let ghud = null, hudOff = false, hudDirty = false, nRiv = 0, shownGear = 0, distI = 0;   // (distI: the district whose name shows — 1 … 4)
  // P4D — HOT STREAK as shown: the count (0 = none: under HOT) · its level (the pin's at least) · the callout's level · the DOM HUD's flash turn
  let shownSk = 0, shownSkL = 0, callL = 0, callK = 0;
  // P4B — THE MATCH: on/off · this page's clock at tick 0 (0 = not adopted) · a spectator (no run of my own) · the rule set's table ·
  // the rivals (ghosts.js — their cars on MY shared road) + their names / seats / paints · whom I watch (−1 none) · THE CAP reached
  let MATCH = false, matchT0 = 0, spectate = false, T_RUN = PLAY ? PLAY.T : null, capped = false, watchI = -1, watchCar = null;
  /** WHAT'S NEW — once, on the title (a run started, a match, a stage gone: never) */
  function wnNow() {
    wnDue = false;
    if (WN.seen() || MATCH || gone || state !== 'ready') return;
    lazyImport(import('./whatsnew.js'), './whatsnew.js').then(W => { if (!gone && state === 'ready' && !MATCH) { WN.mark(); W.openWhatsNew(); } }).catch(() => {});
  }
  const RIVALS = [], SC = new Float64Array(3), MS3 = new Float64Array(2);
  // THE HERO FRAME's moment (P4A — the share card): [0] the tick of the run's DEEPEST DRIFT so far · [1] how deep (the nose against the way it moves, A16)
  // (the hero frame's moment: [0] its tick · [1] its slide · [2] its sample — FIX B — S11: kept only while its road is still in the course's ring)
  const SH = new Int32Array(3);
  /** FIX B — S11: the hero frame draws from the LIVE course ring (RING samples): its window (HERO_BACK behind … the view's front ahead) must
   *  still be there — the oldest sample the ring holds is course.n − RING */
  const HERO_BACK = 160, heroIn = k => k - HERO_BACK >= R.course.n - (MASK + 1);
  let bot = null, view = null, raf = 0, best = 0, bestM = 0, stageW = 1, stageH = 1, settled = false, result = null, wentOut = null;
  // the models (loaded once — a LOST CONTEXT's rebuild hands the same ones to the new view) · the rivals' tags as last asked (the new HUD bakes them)
  let car = null, props = null, traffic = null, rivalList = [];
  // P5B — THE LOST CONTEXT (FREEFALL's stage.js + JAYWALK's lesson; the owner's iPhone: after a few REMATCHES the score went BLANK — iOS took
  // the context, three.js gave it back by itself and re-uploaded the GL HUD's EMPTIED canvases): `lost` = no picture is drawn until the new
  // view is up (the run itself ticks on — the clock's) · a loss → a WHOLE rebuild a moment later (or at once when the context comes back):
  // a fresh canvas, the view, its pictures, THE GL HUD RE-BAKED from the page's sources, the sounds re-hung on its bus · a few tries, the
  // no-GL line between them. `rebuilds` + `losses` = the tests' eyes.
  let lost = false, lostT = 0, rebuilding = false, glTries = 0, glDown = null, rebuilds = 0, losses = 0;
  // THE SOUND (P3B — sfx.js on the site's shared audio engine; sound is POLISH: every one of these may stay null and the page drives)
  let snd = null, AE = null, SF = null, MU = null, MO = null, SS = null, ST = null, moodsIn = false;
  // P5B — THE MUSIC (drive-music.js): the game's OWN driving tracks by THE GAME LOOK — `?music=0` the old shared music (P6: the backups gone)
  const MSET = musicSet(q), DRIVE = MSET !== 'old';
  let DM = null;
  /** the site's music OFF / muted = nothing of the music runs (fetched, decoded or played) */
  const musicRest = () => { try { const s = ST && ST.settings; return !!(s && (s.muted || s.musicOff || !(s.music > 0))); } catch { return false; } };
  // FIX B — Group 3 YOUR BEST FROM THE ACCOUNT: a host's best that says `by: 'corners'` (the cartridge: THE BOARD's own best for this account —
  // the same on any phone) puts the gold line at the CORNER COUNT: the first laid sample whose corner count BEATS it — crossing the line IS
  // a new best. Without it (no account, offline, the lab + the test page) the line stays at this phone's best DISTANCE, as before.
  let bestByC = 0, bestK = -1, bestScan = 0, bestOwed = false;
  const readBest = () => { try { const b = o.best ? o.best.read() : null; best = Math.max(0, Math.floor((b && b.corners) || 0)); bestM = Math.max(0, Math.floor((b && b.metres) || 0)); bestByC = b && b.by === 'corners' ? best : 0; } catch { best = 0; bestM = 0; bestByC = 0; } };
  /** the gold line for this run: by corners → found by bestFind() as the road is laid · by distance → at once */
  function bestLine(v) {
    if (!v) return;
    bestK = -1; bestScan = 0;
    v.best(bestByC > 0 ? -1 : bestM >= BEST_MIN ? START_AT + bestM * PER_M : -1);
  }
  /** a frame: the first laid sample whose corner count beats the account's best (integers on the ring — nothing allocated) */
  function bestFind() {
    if (bestByC <= 0 || bestK >= 0 || !view) return;
    const C = R.course, n = C.n, lo = n - (MASK + 1);
    let i = bestScan > lo ? bestScan : lo > 0 ? lo : 0;
    for (; i < n; i++) if (C.pk[i & MASK] > bestByC) { bestK = i; view.best(i); break; }
    bestScan = i;
  }
  readBest();

  // ---- THE FEEL METER (buffers made once)
  const FR = 600, ft = new Float32Array(FR), sorted = new Float32Array(FR), PR = 64, prMs = new Float32Array(PR), prEv = new Float32Array(PR), prFr = new Float32Array(PR), prSort = new Float32Array(PR);
  const meter = { n: 0, spikes: 0, runSpikes: 0, pn: 0, pressAt: 0, pressEv: 0, pressFrame: 0, pending: false, fps: 0, p95: 0, p99: 0, pressP50: 0, pressP95: 0, evP50: 0, evP95: 0, frP50: 0, frP95: 0 };
  function pctOf(src, n, into, p) { if (!n) return 0; for (let i = 0; i < n; i++) into[i] = src[i]; const a = into.subarray(0, n); a.sort(); return a[Math.min(n - 1, Math.floor(n * p))]; }
  function readMeter() {
    const n = Math.min(meter.n, FR);
    let sum = 0; for (let i = 0; i < n; i++) sum += ft[i];
    meter.fps = sum ? 1000 * n / sum : 0; meter.p95 = pctOf(ft, n, sorted, 0.95); meter.p99 = pctOf(ft, n, sorted, 0.99);
    const pn = Math.min(meter.pn, PR);
    meter.pressP50 = pctOf(prMs, pn, prSort, 0.5); meter.pressP95 = pctOf(prMs, pn, prSort, 0.95); meter.evP50 = pctOf(prEv, pn, prSort, 0.5); meter.evP95 = pctOf(prEv, pn, prSort, 0.95); meter.frP50 = pctOf(prFr, pn, prSort, 0.5); meter.frP95 = pctOf(prFr, pn, prSort, 0.95);
    return meter;
  }

  // ---- THE STUTTER METER (FREEFALL's hitch log): every frame of a run over 20 ms is NAMED by the one-off work that landed just before it
  //   road    the road's window was rebuilt (every 4 m)          pic     a picture was uploaded to the GPU
  //   shader  a program was compiled                              dom     the page was written (the HUD's number, a class, the panel)
  //   gear    a GEAR UP's first frames (the crossfade starts)     tier    a quality step (the canvas is re-made)
  //   look    the look turned (day ↔ night)                       frame   none of those — the browser's own (a collection, the compositor)
  const WHY = ['frame', 'road', 'pic', 'shader', 'dom', 'gear', 'tier', 'look'], W_FRAME = 0, W_ROAD = 1, W_PIC = 2, W_SHADER = 3, W_DOM = 4, W_GEAR = 5, W_TIER = 6, W_LOOK = 7;
  const HLOG = 32, hMs = new Float32Array(HLOG), hJs = new Float32Array(HLOG), hTick = new Int32Array(HLOG), hWhy = new Uint8Array(HLOG), cN = new Uint16Array(WHY.length);
  const stut = { n: 0, worst: 0, worstWhy: 0, worstTick: 0, js: 0, frames: 0 };
  /** a long frame is the ROAD's when a window was built whole just before it — or the road's own slice / swap took this long (ms) */
  const ROAD_MS = 1.5;
  // THE SOFT RULE (P3B): a long frame — against the phone's OWN cadence — whose frame before held little of OUR work is the GPU's. SOFT_N
  // of them within SOFT_SPAN ms → THE SOFT LEVEL steps down (a texture swap, nothing allocated — so it is made AT ONCE, in the run).
  const SOFT_N = 4, SOFT_SPAN = 5000, SOFT_HOLD = 5000, GPU_JS = 5, gAt = new Float64Array(SOFT_N), softI = new Int32Array(2);
  const softAuto = pinSoft < 0 && !GPU_OLD;
  function gpuLate(dt, now, prevWork) {
    if (dt <= 20 || dt <= N[CAD] * 1.5 || prevWork >= GPU_JS) return;
    gAt[softI[0] % SOFT_N] = now; softI[0]++;
    if (softAuto && softI[0] >= SOFT_N && now - gAt[softI[0] % SOFT_N] <= SOFT_SPAN && now - N[SOFT_AT] > SOFT_HOLD && view.soft() > 0) { view.soft(view.soft() - 1); N[SOFT_AT] = now; softI[1]++; }
  }
  function stutterNow(dt, now, prevWork) {
    const from = now - dt - 3, vw = view.work, p = view.programs();
    const why = now - N[TIER_AT] < 600 ? W_TIER : now - N[LOOK_AT] < 600 ? W_LOOK : vw[1] >= from ? W_PIC : p !== progs ? W_SHADER : vw[0] >= from || vw[3] >= ROAD_MS ? W_ROAD : N[DOM_AT] >= from ? W_DOM : K.gearTick >= 0 && K.t - K.gearTick < 12 ? W_GEAR : W_FRAME;
    const i = stut.n % HLOG;
    hMs[i] = dt; hJs[i] = prevWork; hTick[i] = K.t; hWhy[i] = why; cN[why]++; stut.n++; stut.js += prevWork;
    if (dt > stut.worst) { stut.worst = dt; stut.worstWhy = why; stut.worstTick = K.t; }
    if (BRK) breakdownNow(dt, i);
  }
  function stutterLine() {
    let by = '';
    for (let k = 1; k < WHY.length; k++) if (cN[k]) by += ` · ${WHY[k]} ${cN[k]}`;
    if (cN[0]) by += ` · frame ${cN[0]}`;
    let last = '';
    for (let k = 1; k <= Math.min(3, stut.n); k++) { const i = (stut.n - k) % HLOG; last += `${k > 1 ? ', ' : ''}${WHY[hWhy[i]]} ${hMs[i].toFixed(0)} ms @t${hTick[i]} (ours ${hJs[i].toFixed(1)})`; }
    const vw = view ? view.work : null;
    return `STUTTERS (frames over 20 ms, named) ${stut.n} of ${stut.frames.toLocaleString('en-US')} this run${by}${stut.n ? ` · worst ${stut.worst.toFixed(0)} ms (${WHY[stut.worstWhy]} @t${stut.worstTick}) · last: ${last}` : ''}${vw ? ` · the road’s own work, its worst frame: ${vw[4].toFixed(1)} ms${ROAD === 'whole' ? ' (?road=whole)' : ''}${vw[5] ? ` · ${vw[5]} window${vw[5] === 1 ? '' : 's'} built whole` : ''}` : ''}`;
  }
  // ---- `?fps=2` — THE BREAKDOWN (FREEFALL FIX B's): each hitch split into OURS (the update · the build · the submit of the frame before the
  // gap), BUSY (the main thread held by other work in the gap — a 4 ms ping that could not run: a collection, Safari's own work) and the
  // rest, WAIT with the thread free (the GPU, the compositor, the display) — put in the biggest of the three. Records made once.
  const KIND = ['ours', 'busy', 'gpu'], bOurs = new Float32Array(HLOG), bBusy = new Float32Array(HLOG), bWait = new Float32Array(HLOG), bKind = new Uint8Array(HLOG);
  const kN = new Uint16Array(3), kSum = new Float32Array(3), kMax = new Float32Array(3), pSum = new Float64Array(5), PG = new Float64Array(4);   // PG: [0] the ping's last · [1] its biggest gap since the frame · [2] the frame before's work · [3] its gap
  let pingT = 0;
  if (BRK) { PG[0] = performance.now(); pingT = setInterval(() => { const t = performance.now(), g = t - PG[0]; if (g > PG[1]) PG[1] = g; PG[0] = t; }, 4); }
  function breakdownNow(dt, i) {
    const ours = N[F_UPD] + N[F_BUILD] + N[F_SUB], busy = Math.max(0, PG[1] - 4), wait = Math.max(0, dt - ours - busy);
    const k = ours >= busy && ours >= wait - TICK_MS ? 0 : busy >= wait - TICK_MS ? 1 : 2;
    bOurs[i] = ours; bBusy[i] = busy; bWait[i] = wait; bKind[i] = k;
    kN[k]++; kSum[k] += dt; if (dt > kMax[k]) kMax[k] = dt;
    pSum[0] += N[F_UPD]; pSum[1] += N[F_BUILD]; pSum[2] += N[F_SUB]; pSum[3] += busy; pSum[4] += wait;
  }
  function breakdownLine() {
    const n = kN[0] + kN[1] + kN[2] || 1, f = v => (v / n).toFixed(1);
    const order = [0, 1, 2].filter(k => kN[k]).sort((a, b) => kN[b] - kN[a]);
    return `WHY${order.map(k => ` · ${KIND[k]} ${kN[k]}× (avg ${(kSum[k] / kN[k]).toFixed(0)}, ${kMax[k].toFixed(0)} ms)`).join('') || ' · no hitch'} · ON A HITCH ours ${f(pSum[0] + pSum[1] + pSum[2])} ms (update ${f(pSum[0])} · build ${f(pSum[1])} · submit ${f(pSum[2])}) · busy ${f(pSum[3])} · wait ${f(pSum[4])}`;
  }
  let UP = null;   // (THE UPLOAD METER — `?fps=2`, or a test that asks: ranges.js#uploadMeter on the view's own context)
  const lastBrk = () => { if (!stut.n) return ''; const i = (stut.n - 1) % HLOG; return BRK ? ` (${KIND[bKind[i]]}: ours ${bOurs[i].toFixed(1)} · busy ${bBusy[i].toFixed(0)} · wait ${bWait[i].toFixed(0)})` : ''; };
  /** the `?fps=` line: the A/B head, the frame rate, the hitches (+ the last one broken down) + THE UPLOADS a frame */
  function fpsLine() {
    const m = readMeter(), i = view ? view.info() : null;
    const head = `${AB_LINE}${m.fps.toFixed(0)} fps · HITCH ${stut.n} of ${stut.frames}${stut.n ? ` · worst ${stut.worst.toFixed(0)} ms · last ${hMs[(stut.n - 1) % HLOG].toFixed(0)} ms ${WHY[hWhy[(stut.n - 1) % HLOG]]}${lastBrk()}` : ''}${i ? ` · @${i.dpr} soft ${i.soft} · ${i.calls} calls` : ''}`;
    const t = `${head}${BRK ? `\n${breakdownLine()}${UP ? `\n${uploadLine(UP.read())}` : ''}` : ''}`;
    if (fpsA.data !== t) fpsA.data = t;
  }
  /** THE SOUND LINE (the lab's panel): on / off (the site's own setting), what is decoded, GEAR UP's take, each event's last play */
  function soundLine() {
    if (!snd) return 'SOUND: none (the sounds did not load — the game drives silent)';
    const st = snd.state(), row = SS && ST ? SS.soundRow(ST.settings).name : '?', np = MU ? MU.nowPlaying() : null;
    let evs = '';
    for (let i = 0; i < HEARD.length; i++) { const n = HEARD[i]; evs += `${i ? ' · ' : ''}${n} ${st.last[n] < 0 ? '—' : `${st.last[n].toFixed(1)} s`} (${st.heard[n]})`; }
    return `SOUND: ${st.unlocked ? 'ON' : AE && AE.audioHushed() ? 'OFF (the site’s sound is off)' : 'waiting for the first tap'} · the site’s setting: ${row} · ${st.decoded} of ${st.of} sounds decoded · GEAR UP: ${GEAR}${GEAR === 'shift' ? ' (the upshift + the blow-off + THE BIG BANG — the default)' : ''} ${GEAR_DB > 0 ? '+' : ''}${GEAR_DB} dB (?gearvol=) · the crash’s glass: ${CRASH_B ? 'sfx-crash (?crash=b)' : 'FREEFALL’s shatter'} · music: ${DM ? (() => { const m = DM.state(); return `${m.name}${MSET === 'b' ? ' (?music=b)' : ''} — ${m.playing ? `playing (${m.mode})` : m.decoded ? 'decoded' : m.fetched ? 'fetched' : 'loading'}`; })() : `${np ? np.id : 'none sounding'} (${musicFor(lookNow || 'night')[0]})`} · each event’s last play (the picture’s clock · times): ${evs}`;
  }

  /** v12 — THE PLAYBACK's driver: the kept log's input at each tick, exactly as engine.js#replay reads it */
  function playDriver(ev) {
    let i = 0, cur = IN_NONE;
    return { held(Rr) { if (i < ev.length && (ev[i] >> 2) === Rr.car.t + 1) cur = ev[i++] & 3; return cur; } };
  }
  function begin() {
    letGo();   // (7A — a run starts with nothing held)
    resetRun(R, seed, T_RUN || T);
    capped = false; watchI = -1; watchCar = null;
    for (let i = 0; i < RIVALS.length; i++) { resetGhost(RIVALS[i].G, seed, T_RUN || T); stopWatch(RIVALS[i].G); }   // (each ghost on its OWN ring, laid from the match's seed)
    bot = PLAY ? playDriver(PLAY.ev) : isSkill(botName) ? BOTS.createBot(botName, typeof seed === 'number' ? seed : BOT_DICE, { lite: true }) : null;   // (P4C: a page's ghost plans LITE — the full plan is the sim's)   // (P4B: a string seed — the cartridge's, a match's — takes this page's own dice: two phones' test ghosts never drive alike)
    N[ACC] = 0; shown = -1; meter.runSpikes = 0; meter.pending = false; result = null; wentOut = null;
    stut.n = 0; stut.worst = 0; stut.js = 0; stut.frames = 0; cN.fill(0); kN.fill(0); kSum.fill(0); kMax.fill(0); pSum.fill(0);
    CK.fill(0); HT.fill(0); SH.fill(0); N[COUNT_END] = 0;
    if (UP) UP.reset();
    if (bestOwed) { bestOwed = false; readBest(); }   // (FIX B — Group 3: the account's answer that landed during the last run)
    if (view) { view.reset(R.course); view.settle(K.idx, settled ? 2 : 60); settled = true; bestLine(view); }
    D[DRAWN.out] = 0; D[DRAWN.fade] = 1; D[DRAWN.stage] = pinStage >= 0 ? pinStage : T.from;
    D[DRAWN.run] = 0; D[DRAWN.held] = 0; D[DRAWN.pf] = 0; D[DRAWN.gears] = 0; D[DRAWN.ot] = 0; D[DRAWN.tick] = 0; D[DRAWN.ft] = 0; D[DRAWN.hid] = -1; D[DRAWN.otick] = 0; D[DRAWN.nm] = 0; D[DRAWN.lat] = 0; D[DRAWN.hw] = R.course.pw[K.idx & MASK] / FP;
    D[DRAWN.sk] = 0; D[DRAWN.skl] = 0; D[DRAWN.skw] = 0; shownSk = 0; shownSkL = 0; callL = 0;
    D[X] = K.x / FP; D[Y] = K.y / FP; D[H] = K.h * RAD_A; D[V] = K.v * RAD_A; D[DRAWN.idx] = K.idx;
    jumpD(D, K, R.course, 0);   // (7A — on the ground, no jump yet: −1s)
  }
  /** the run goes: its first tick now (the lab) or at `t0` (the cartridge's clock) */
  function go(t0) {
    letGo(); setState('run'); armed = false; N[LAST] = 0; meter.n = 0;      // (the meter's frames are THIS run's: never the page's first second)
    IQS.press = 0; IQS.cancel = 0; IQS.tcancel = 0; IQS.wait = 0; IQS.longest = 0; iqW = 0; IQS.merged = 0; IQS.deep = 0; if (ilog) ilog.run();   // (THE PRESS QUEUE's counts + the input log: THIS run's)
    if (DM) DM.go();   // (P5B — THE MUSIC starts at GO — or comes back up from the end screen's level)
    if (view) view.feel(!REDUCED && !CALM && !(ST && ST.settings && ST.settings.reducedFx));   // (P5B — CAMERA FEEL: off under reduced motion / the site's Reduced effects / the calm camera)
    // P5B — THE BLANK SCORE's own cause (the owner's iPhone, found by e2e-sideways-rematch): the podium turns the GL HUD off (screen.js#showFinal
    // → hudOff(true)) and nothing turned it back on — the console's PLAY AGAIN keeps the WARM stage, so every run after the first drew no
    // score. A run ALWAYS shows its HUD.
    hudOff = false;
    hint.hidden = true; outCard.hidden = true;
    shownSk = 0; shownSkL = 0; callL = 0;   // (P4D — HOT STREAK as shown)
    splitN = 0; shownPf = 0; shownGear = 0; HM.fill(-1);
    if (!HUD_GL) { splitEl.classList.remove('is-gone'); tallyEl.textContent = ''; delete pfEl.dataset.k; streakEl.textContent = ''; for (const c of callEls) delete c.dataset.k; }
    N[T0] = t0 > 0 ? t0 : performance.now(); CK[0] = 0;
    // (v12 — THE PLAYBACK: the kept run is driven to `at` unseen, then the picture takes it from there — the fire + the sound adopt what was)
    if (PLAY && PLAY.at > 0 && bot) { while (K.t < PLAY.at && K.st === ST_RUN) tick(R, bot.held(R)); CK[0] = K.t; if (view && view.fx && view.fx.adopt) view.fx.adopt(); }
    if (view) progs = view.programs();
    if (o.onRun) { try { o.onRun(R); } catch { /* the host's own business */ } }
    if (pinTier < 0 && !pinDpr) tiers.flush(performance.now());   // (a quality step that was waiting: made at the start line, never in the run)
  }
  /** THE SIDEWAYS DAILY A — A HELD TRY PICKED UP (a fresh page, or the server's log differs from this page's): the run REBUILT from the server's
   *  events (`A.ev` — engine.js#replay's input, the v12 PLAYBACK's driver) to the hold's tick `A.at` unseen, its holds (`A.holds`) kept for the
   *  writer, then PAUSED · 3 · 2 · 1 to `t0` (this page's clock at the leg's tick 0 — the server's stamp + 2.4 s): EXACT RESUME */
  function adopt(A, t0) {
    begin(); go(t0);
    const d = playDriver(A.ev || []);
    while (K.t < A.at && K.st === ST_RUN) tick(R, d.held(R));
    const n = Math.min(HT.length, (A.holds || []).length);
    for (let i = 0; i < n; i++) HT[i] = A.holds[i];
    CK[0] = K.t; CK[1] = n; CK[2] = K.t; CK[6]++;
    if (view && view.fx && view.fx.adopt) view.fx.adopt();
    setState('held'); holdEl.hidden = false; holdN.textContent = ''; holdL.textContent = o.leftLine ? o.leftLine() : '';
    N[COUNT_END] = t0; CK[3] = 0; CK[4] = 0; CK[5] = 1;
  }
  let goN = 0;
  let blockTxt = '';
  function start() {
    if (blockTxt && CLOCKED) return;   // (FIX A — S6 · S16: a blocked title starts no run — the cartridge says why: block())
    if (state === 'out' || state === 'crash' || state === 'end') { if (!fixedSeed && !CLOCKED) seed++; begin(); }
    if (!CLOCKED) { go(0); return; }
    // THE CARTRIDGE's START: the tap writes GO (o.go) — the run's road is the SERVER's pick, laid behind THE DIP; tick 0 at its `t0`
    setState('go'); hint.hidden = true; dip.classList.add('is-on'); runNote.hidden = true;
    const n = ++goN, tapAt = performance.now();
    Promise.resolve().then(() => o.go()).then(G => {
      if (gone || n !== goN) return;
      const wait = Math.max(0, tapAt + DIP_IN_MS - performance.now());
      setTimeout(() => {
        if (gone || n !== goN) return;
        if (G && G.seed != null && G.seed !== seed) { seed = G.seed; begin(); }
        if (G && G.note) { runNote.textContent = G.note; runNote.hidden = false; }
        dip.classList.remove('is-on');
        if (G && G.adopt) { adopt(G.adopt, G.t0); return; }   // (THE SIDEWAYS DAILY A: a held try picked up — driven to its hold, then its 3 · 2 · 1)
        go(G && G.t0 > 0 ? G.t0 : performance.now() + DIP_OUT_MS);
      }, wait);
    }, () => { if (!gone && n === goN) { dip.classList.remove('is-on'); go(performance.now()); } });
  }
  /** THE OUT CARD (the lab) — or the host's END (the test page, the cartridge): after THE CRASH (1.5 s) or at once, when a tap skips it */
  function showCard() {
    if (state !== 'crash') return;
    N[CARD_AT] = performance.now(); N[DOM_AT] = N[CARD_AT];
    if (o.onEnd) { setState('end'); try { o.onEnd(result); } catch { /* the host's own business */ } if (FPS) fpsLine(); return; }
    setState('out'); outCard.hidden = false;
    if (o.onPaint) o.onPaint();
  }
  function onOut() {
    // THE CRASH (P3A): the engine has stopped; the picture carries on for a second and a half — through the barrier, a breath of slow
    // motion as the car tips over the edge, the drop through the clouds, the splash — then the card (a tap skips to it)
    setState('crash'); N[OUT_AT] = performance.now(); N[CLOCK_OUT] = N[CLOCK];
    if (DM) DM.out();   // (P5B — THE MUSIC drops quieter and plays on under the end)
    const r = resultOf(R), log = logOf(R), v = replay(seed, log, T_RUN || T, undefined, capped ? MATCH_CAP_TICKS : 0);
    const same = v.ok && v.corners === r.corners && v.outTick === r.outTick && v.hash === r.hash && v.distance === r.distance && v.stage === r.stage && v.perfects === r.perfects;
    const isNew = r.corners > best;
    const cause = K.st === ST_OUT ? causeOf(K.why) : 'cap';
    result = { ...r, from: T.from, seed, log, same, replay: v, holds: Array.from(HT.subarray(0, CK[1])), cause, end: capped ? MATCH_CAP_TICKS : r.outTick, words: endWords(cause), best: Math.max(best, r.corners), was: best, isNew, look: lookNow, neon: view ? view.info().neon : 0 };
    if (r.corners > best) best = r.corners;
    // YOUR BEST (per device / the server's): the furthest a run has come, metres — the next run's gold line
    if (r.distance > bestM) bestM = r.distance;
    if (o.best && o.best.write) { try { o.best.write(best, bestM); } catch { /* fine */ } }
    outNum.textContent = String(r.corners);
    outCap.firstChild.textContent = `${r.corners} CORNER${r.corners === 1 ? '' : 'S'} · ${r.perfects} PERFECT${r.perfects === 1 ? '' : 'S'}`; outCap.lastChild.textContent = r.streak >= STREAK.at[0] ? `BEST STREAK ${r.streak}` : '';
    outSub.textContent = `${(r.outTick / TICK_HZ).toFixed(1)} s · ${r.distance} m · best ${best}`;
    // (P4B — THE CAP: no crash — the car stands where 4:00 found it; THE BELL · TIME'S UP)
    if (capped) { D[DRAWN.out] = 0; D[DRAWN.run] = 0; D[DRAWN.held] = 0; if (snd && snd.bell) snd.bell(); }
    else { D[DRAWN.side] = K.outSide; D[DRAWN.out] = 1; D[DRAWN.run] = 2; D[DRAWN.ot] = 0; D[DRAWN.held] = 0; }
    // P4C — HIT A CAR: which car (it jolts) + where the two met (THE CRASH's impact burst)
    D[DRAWN.otick] = K.outTick; D[DRAWN.hid] = K.why === 1 ? K.hitId : -1; D[DRAWN.why] = K.why; D[DRAWN.ju] = -1; D[DRAWN.jr] = -1; chaseD(D, K);   // (7A — MISSED THE JUMP's own fall · 7B — BUSTED: the chaser rams)
    if (K.why === 1 && carPose(R.course, K.hitId, K.outTick, HP)) { D[DRAWN.hx] = (K.x + HP.x) / 2 / FP; D[DRAWN.hy] = (K.y + HP.y) / 2 / FP; D[DRAWN.nmk] = HP.k; }
    wentOut = { seed, ...r, log, same, stutters: stut.n, why: Object.fromEntries(WHY.map((n, i) => [n, cN[i]])) };
    if (hook) hook.last = wentOut;
    if (o.onOut) { try { o.onOut(result); } catch { /* the host's own business */ } }
    if (o.onPaint) o.onPaint(result);
    if (FPS) fpsLine();
  }

  // ---- THE INPUT: TWO THUMBS. Every thumb on the glass is remembered with its HALF of the screen: the newest thumb speaks. Four slots, made once.
  // 7A — THE GHOST THUMB (two players, live: "my car was automatically steering hard right"): a thumb was removed ONLY by its pointerup /
  // pointercancel — when iOS never delivered that lift, a stale RIGHT thumb spoke for ever, nothing cleared it between runs, and a 5th thumb
  // overwrote slot 0.
  // THE STEERING HOTFIX (Dec 10 — the owner, Justin, Bill on iPhones: "steering is 100% broken — literally nothing"): 7A's two removers
  // DROPPED FINGERS THAT WERE REALLY ON THE GLASS whenever iOS's delivery differed from a desktop engine's — `lostpointercapture` taken as a
  // lift (iOS's implicit touch capture), and THE TRUTH FROM THE GLASS pairing a touch with a thumb BY POSITION (< 48 px) on touchstart and
  // dropping every touch thumb it could not match / count (iOS's own order of touchstart vs pointerdown, its coordinates, its touch list).
  // Now ONE rule each, nothing by position, nothing on a touchstart: a thumb goes at ITS OWN pointerup / pointercancel · when the glass is
  // EMPTY (a touchend / touchcancel with `e.touches.length === 0` — every touch thumb goes: the ghost's cure) · a lost capture lifts only a
  // mouse / pen (never a touch) · letGo() at every run's start + whenever the run is not driven (setState) · all 4 taken → the OLDEST.
  const PID = new Int32Array(4).fill(-1), PSIDE = new Uint8Array(4), PAGE = new Int32Array(4), PTOUCH = new Uint8Array(4);
  let newest = -1, age = 0, keyInp = IN_NONE, padInp = IN_NONE;
  const IQ = new Uint8Array(64);   // (THE PRESS QUEUE — below)
  let iqH = 0, iqN = 0, iqLast = IN_NONE;
  const IQS = { press: 0, cancel: 0, tcancel: 0, wait: 0, longest: 0, merged: 0, deep: 0 };
  let iqW = 0;   // (ticks the head has waited on the cap so far)   // (the input log's counts — `?inputlog=1`)
  inputOn = true;
  const pickNewest = () => { newest = -1; let a = -1; for (let i = 0; i < 4; i++) if (PID[i] >= 0 && PAGE[i] > a) { a = PAGE[i]; newest = i; } };
  function thumbDown(e) {
    let s = -1;
    for (let i = 0; i < 4; i++) if (PID[i] === e.pointerId) s = i;
    if (s < 0) for (let i = 0; i < 4 && s < 0; i++) if (PID[i] < 0) s = i;
    if (s < 0) { let a = 2147483647; for (let i = 0; i < 4; i++) if (PAGE[i] < a) { a = PAGE[i]; s = i; } }   // (all 4 taken: the OLDEST thumb, never slot 0 silently)
    PID[s] = e.pointerId; PSIDE[s] = e.clientX < stageW / 2 ? IN_LEFT : IN_RIGHT; PAGE[s] = ++age; newest = s;
    PTOUCH[s] = e.pointerType === 'touch' ? 1 : 0;
  }
  function thumbUp(e) {
    for (let i = 0; i < 4; i++) if (PID[i] === e.pointerId) PID[i] = -1;
    pickNewest();
  }
  /** THE EMPTY GLASS (the hotfix): a touchend / touchcancel with NO finger left on the glass → every touch thumb goes (a lift iOS never sent
   *  can't outlive the hand). Never by position, never on a touchstart, never while any finger is down. */
  function glass(e) {
    if (!e.touches || e.touches.length !== 0) return;
    for (let i = 0; i < 4; i++) if (PTOUCH[i]) { PID[i] = -1; PTOUCH[i] = 0; }
    pickNewest();
    if (newest < 0 && state === 'run') armed = true;
    noteIn();
  }
  function letGo() { PID.fill(-1); PTOUCH.fill(0); newest = -1; keyInp = IN_NONE; padInp = IN_NONE; iqH = 0; iqN = 0; iqLast = IN_NONE; }
  /** THE INPUT now: 0 · a side (2 left · 3 right — a thumb's half; P4B: else THE CONTROLLER's hold; else an arrow key) */
  const inputNow = () => (!armed ? IN_NONE : newest >= 0 ? PSIDE[newest] : padInp !== IN_NONE ? padInp : keyInp);
  // ---- THE PRESS QUEUE (THE QUICK-TAPS HOTFIX, Dec 11 — Bill: "it doesn't register, especially with a lot of immediate lefts and rights").
  // The ticks used to READ THE THUMBS ONCE A FRAME: a tap whose press + lift both landed between two frames (a quick tap in a slow frame, a
  // tap under one tick) never reached the engine; and THE THUMB cap (20 changes a second — the rule set's) skipped a change "until the next
  // tick" — but the next tick read the glass again: a short tap held back by the cap was GONE. Now EVERY change of the input is queued IN
  // ORDER the moment its event arrives (noteIn — every input handler calls it); each tick takes the queue's HEAD and lets it go only once the
  // engine TOOK it (the cap waits, never drops). THE RULE: EVERY PRESS THE PLAYER MAKES TURNS THE CAR — at least one tick, in order. A lift
  // still in the queue between two DIFFERENT sides goes (L → R straight: the lift is no press, and the cap keeps its room); a re-press of
  // the same side keeps its lift (L · 0 · L — two presses). The engine + the judge are untouched (every replay identical).
  function noteIn() {
    if (state !== 'run') return;
    const v = inputOf(inputNow());
    if (v === iqLast) return;
    if (v !== IN_NONE && iqN > 0 && IQ[(iqH + iqN - 1) & 63] === IN_NONE) {
      const before = iqN > 1 ? IQ[(iqH + iqN - 2) & 63] : K.inp;
      if (before !== v && before !== IN_NONE) { iqN--; IQS.merged++; }
    }
    if (iqN < 64) { IQ[(iqH + iqN) & 63] = v; iqN++; } else IQ[(iqH + 63) & 63] = v;   // (64 changes waiting: never met — the newest state stands)
    if (iqN > IQS.deep) IQS.deep = iqN;
    iqLast = v;
  }
  /** the input for the next tick: the queue's head · nothing queued = the glass now (what every handler already queued) */
  const nextIn = () => (iqN ? IQ[iqH] : (iqLast = inputOf(inputNow())));
  /** after the tick: the head goes once the engine took it (a change the cap held back stays for the next tick) */
  function tookIn(v) { if (!iqN) return; if (K.inp === v || K.st !== ST_RUN) { iqH = (iqH + 1) & 63; iqN--; iqW = 0; } else { IQS.wait++; if (++iqW > IQS.longest) IQS.longest = iqW; } }
  const held = () => inputOf(inputNow()) !== IN_NONE;
  /** a tap on the OUT card's side of things: DRIVE AGAIN — but not in the card's first 450 ms (a thumb still on the glass) */
  const again0 = () => { if (state === 'out' && performance.now() - N[CARD_AT] > 450) start(); };
  function press(e) {
    // (P4B — THE MATCH: no tap starts it (3 · 2 · 1 does); while I WATCH a tap = the next car)
    if (MATCH && (watchI >= 0 || spectate) && (state === 'end' || state === 'ready')) { if (o.onWatchTap) { try { o.onWatchTap(); } catch { /* the host's */ } } return; }
    if (state === 'load' || state === 'go' || state === 'end' || state === 'held') return;
    if (state === 'ready') { if (!MATCH) start(); return; }
    if (state === 'crash') { if (performance.now() - N[OUT_AT] > 250) showCard(); return; }     // (a tap skips THE CRASH: the card, now)
    if (state === 'out') { again0(); return; }
    if (!armed) armed = true;
    if (splitN < 4 && ++splitN === 4) { if (HUD_GL) HM[SPLIT_AT] = N[CLOCK]; else { splitEl.classList.add('is-gone'); N[DOM_AT] = performance.now(); } }
    if (!meter.pending && !bot) {
      const now = performance.now(), ts = e && e.timeStamp > 0 && e.timeStamp <= now && now - e.timeStamp < 250 ? e.timeStamp : now;
      meter.pending = true; meter.pressAt = now; meter.pressEv = ts; meter.pressFrame = frameNo;
    }
  }
  stage.addEventListener('pointerdown', e => { e.preventDefault(); if (state === 'run') IQS.press++; thumbDown(e); press(e); noteIn(); try { stage.setPointerCapture(e.pointerId); } catch { /* an old pointer */ } }, { passive: false, signal: sig.signal });
  const lift = e => { e.preventDefault(); if (e.type === 'pointercancel' && state === 'run') IQS.cancel++; thumbUp(e); if (newest < 0 && state === 'run') armed = true; noteIn(); };
  stage.addEventListener('pointerup', lift, { passive: false, signal: sig.signal });
  stage.addEventListener('pointercancel', lift, { passive: false, signal: sig.signal });
  // (THE STEERING HOTFIX: a lost capture lifts a MOUSE / PEN only — iOS's implicit touch capture makes it no lift signal for a finger; a
  //  touch thumb goes at its own pointerup / pointercancel or when the glass is empty)
  stage.addEventListener('lostpointercapture', e => { if (e.pointerType === 'touch') return; thumbUp(e); if (newest < 0 && state === 'run') armed = true; noteIn(); }, { signal: sig.signal });
  // iOS: no long-press callout, no magnifier, no scroll, no double-tap zoom — the touch is the game's (the CSS says the same)
  // THE EMPTY GLASS: a touchend / touchcancel with no finger left lets every touch thumb go (a touchstart only says "the game's touch")
  stage.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false, signal: sig.signal });
  for (const n of ['touchend', 'touchcancel']) stage.addEventListener(n, e => { if (e.cancelable) e.preventDefault(); glass(e); }, { passive: false, signal: sig.signal });   // (a touchcancel is never cancelable)
  // `?inputlog=1` (THE STEERING HOTFIX; THE QUICK-TAPS HOTFIX, Dec 11 — OFF THE ROAD): any page (the lab, /sideways-play, the cartridge, the
  // daily). The page's own order of pointer / touch / capture events is RECORDED QUIETLY through the run (nothing drawn, nothing written to
  // the page while you drive) and shows ONLY once the run is over — the lab's OUT card, the end screen (the test page's, the cartridge's, the
  // daily's): the last 40 events + the thumb table + ONE count line (presses seen · changes the engine took · cancels · the cap's waits) —
  // one phone screenshot right after a miss. Each event line: seconds since the GO · the event (PD / PU / PC! pointer down / up / cancel ·
  // TS / TE / TC! touch start / end / cancel · lc / gc capture lost / got · pm / tm moves ×n) · its pointer + side or its touches · after
  // it: the thumbs (pointer id + side, * = the newest) · the input · q = presses waiting · k = the engine's tick. Off = nothing listens.
  if (/[?&]inputlog=1\b/.test(typeof location === 'object' ? location.search : '')) {
    const box = h('pre.sw-inputlog', { 'aria-hidden': 'true', hidden: true, style: { position: 'fixed', left: '4px', right: '4px', top: 'calc(env(safe-area-inset-top, 0px) + 4px)', margin: '0', zIndex: '2147483000', pointerEvents: 'none', font: '10px/1.22 ui-monospace, Menlo, monospace', color: '#fff', background: 'rgba(6, 3, 18, 0.9)', padding: '4px 6px', whiteSpace: 'pre', overflow: 'hidden', maxHeight: 'calc(100dvh - 8px)' } });
    document.body.append(box);
    sig.signal.addEventListener('abort', () => box.remove());
    const EV = { pointerdown: 'PD', pointerup: 'PU', pointercancel: 'PC!', gotpointercapture: 'gc', lostpointercapture: 'lc', pointermove: 'pm', touchstart: 'TS', touchmove: 'tm', touchend: 'TE', touchcancel: 'TC!' };
    const lines = [];   // ({ at, c, ex, n, after })
    let t00 = performance.now();
    const sd = v => (v === IN_LEFT ? 'L' : v === IN_RIGHT ? 'R' : '0');
    const thumbsNow = () => { let t = ''; for (let i = 0; i < 4; i++) t += PID[i] < 0 ? ' -' : ` ${PID[i] % 1000}${sd(PSIDE[i])}${i === newest ? '*' : ''}`; return t; };
    const rec = (n, e) => {
      const c = EV[n], last = lines[lines.length - 1];
      if (c === 'TC!' && state === 'run') IQS.tcancel++;
      if ((c === 'pm' || c === 'tm') && last && last.c === c) { last.n++; return; }   // (a finger's moves: one line, counted)
      const L = { at: ((performance.now() - t00) / 1000).toFixed(2), c, n: 1, after: '',
        ex: n.startsWith('touch') ? `t${e.touches.length} c${Array.from(e.changedTouches, t => t.identifier % 100).join('/')}` : `${e.pointerId % 1000}${e.pointerType === 'touch' ? '' : e.pointerType[0]} ${e.clientX < stageW / 2 ? 'L' : 'R'}` };
      lines.push(L);
      while (lines.length > 40) lines.shift();
      setTimeout(() => { L.after = `|${thumbsNow()} in${sd(inputNow())} q${iqN} k${K.t}`; }, 0);   // (after the stage's own handlers: what the event DID)
    };
    for (const n of Object.keys(EV)) window.addEventListener(n, e => rec(n, e), { capture: true, passive: true, signal: sig.signal });
    ilog = {
      run() { lines.length = 0; t00 = performance.now(); box.hidden = true; },
      show(on) {
        if (!on) { box.hidden = true; return; }
        setTimeout(() => {   // (the last events' lines land first)
          const head = [`SIDEWAYS INPUT LOG · ${K.t} ticks · ${K.st === ST_RUN ? 'still on' : 'the run over'}`,
            `PRESSES ${IQS.press} · CHANGES ${R.n} · CAP WAITS ${IQS.wait} (longest ${IQS.longest})`,
            `CANCELS ${IQS.cancel} pointer · ${IQS.tcancel} touch · MERGED ${IQS.merged} · QUEUE ${IQS.deep}`,
            `THUMBS${thumbsNow()} · INPUT ${sd(inputNow())} · THE CAR'S ${sd(K.inp)}`, '— the last 40: s since GO · event · after it —'];
          box.textContent = head.concat(lines.map(l => `${l.at} ${l.c}${l.n > 1 ? `×${l.n}` : ''} ${l.ex} ${l.after}`)).join('\n');
          box.hidden = false;
        }, 0);
      },
    };
  }
  for (const n of ['touchmove', 'contextmenu', 'selectstart', 'dblclick', 'gesturestart']) stage.addEventListener(n, e => e.preventDefault(), { passive: false, signal: sig.signal });
  window.addEventListener('blur', () => { letGo(); }, ev);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { wakeOn(false); letGo(); N[LAST] = 0; hide(); } else { show(); wakeOn(warmDone); wake(); } }, ev);   // (THE WAKE: the clock's run at once, before any frame)
  // a keyboard too (desktop comes free): the left + right arrows (A + D) hold their side; space / enter start a run
  const KEYS = new Map([[' ', IN_NONE], ['Enter', IN_NONE], ['ArrowLeft', IN_LEFT], ['ArrowRight', IN_RIGHT], ['a', IN_LEFT], ['d', IN_RIGHT]]);
  window.addEventListener('keydown', e => { if (!KEYS.has(e.key) || e.repeat || !el.isConnected || state === 'end') return; e.preventDefault(); const was = keyInp; keyInp = KEYS.get(e.key); if (was === IN_NONE) { if (state === 'run' && keyInp !== IN_NONE) IQS.press++; press(e); } noteIn(); }, ev);
  window.addEventListener('keyup', e => { if (!KEYS.has(e.key)) return; keyInp = IN_NONE; if (state === 'run') armed = true; noteIn(); }, ev);
  // P4B — THE CONTROLLER (kit/gamepad.js's HOLD channel — lazy: fetched on the first pad this page sees): LT · LB · D-pad left · the stick left
  // = the LEFT half, the right ones = the RIGHT half — the SAME input a thumb gives (the same tick, the same log: the judge can't tell them
  // apart); both held = two thumbs (the newest speaks); unplugged mid-hold = a release. A = the screen's main button (TAP TO DRIVE · DRIVE
  // AGAIN · WATCH's next car; the podium's own data-pad marks first), B = the kit's own (back). Its quiet line never while a car is driven.
  let offPad = null;
  function padOn() {
    if (offPad || gone) return;
    offPad = () => {};
    lazyImport(import('../kit/gamepad.js'), '../kit/gamepad.js').then(P => {
      if (gone) return;
      offPad = P.wirePad({
        hold: s => api.pad(s === 'l' ? IN_LEFT : s === 'r' ? IN_RIGHT : IN_NONE),
        a: () => { if (state === 'ready' && !MATCH) start(); else if (state === 'out') again0(); else if (state === 'crash') showCard(); else if (MATCH && (watchI >= 0 || spectate) && o.onWatchTap) o.onWatchTap(); },
        say: t => { if (state === 'run' || state === 'held') return; runNote.textContent = t; runNote.hidden = false; clearTimeout(padT); padT = setTimeout(() => { if (runNote.textContent === t) runNote.hidden = true; }, P.SAY_MS); },
      });
    }).catch(() => { offPad = null; });
  }
  let padT = 0;
  window.addEventListener('gamepadconnected', padOn, ev);
  try { if (navigator.getGamepads && Array.prototype.some.call(navigator.getGamepads(), Boolean)) padOn(); } catch { /* no pads here */ }
  // the out card's bar + THE TITLE's bar act on their own press + lift (the stage under them never hears it)
  again.addEventListener('pointerdown', e => { e.stopPropagation(); }, ev);
  again.addEventListener('pointerup', e => { e.stopPropagation(); again0(); }, ev);
  again.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); again0(); } }, ev);
  drive.addEventListener('pointerdown', e => { e.stopPropagation(); }, ev);
  drive.addEventListener('pointerup', e => { e.stopPropagation(); if (state === 'ready') start(); }, ev);
  drive.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); if (state === 'ready') start(); } }, ev);

  // ---- THE HOLD (the cartridge's SOLO run — FREEFALL's + HIGH RISE's): the page hidden holds the run at its tick; back = PAUSED · 3 · 2 · 1,
  // then on. The run's clock stops at the pause (the time away + the count never were run time). No pause left: the run goes on unseen.
  const runTickNow = now => CK[0] + Math.floor((now - N[T0]) / TICK_MS);
  function catchUp(now) {
    const w0 = runTickNow(now), want = MATCH && w0 > MATCH_CAP_TICKS ? MATCH_CAP_TICKS : w0;   // (P4B — THE CAP: a match's run is never stepped past 4:00)
    let n = 0;
    while (K.t < want && K.st === ST_RUN && n < 36000) { const v = bot ? bot.held(R) : nextIn(); tick(R, v); if (!bot) tookIn(v); n++; }   // (THE PRESS QUEUE: a press each tick, in order)
    return n;
  }
  function hide() {
    // (THE SIDEWAYS DAILY A — o.recount: hidden BEFORE tick 0 (nothing played) = back to the start line, the try's next START begins it again; hidden
    //  in a way back's 3 · 2 · 1 = that way back asked for again on the return (the server stamps it anew — its leg was empty))
    if (o.recount && (state === 'go' || (state === 'run' && K.t === 0 && performance.now() < N[T0]))) { goN++; dip.classList.remove('is-on'); begin(); setState('ready'); hint.hidden = false; if (o.onHide) { try { o.onHide(null); } catch { /* fine */ } } return; }
    if (o.recount && state === 'held' && N[COUNT_END]) { N[COUNT_END] = 0; CK[5] = 0; CK[6]++; if (o.onHide) { try { o.onHide(true); } catch { /* fine */ } } return; }
    // (FIX A — the review's S3: a MATCH never holds — but what was played goes up NOW (a locked / closed phone's node is complete to its last
    //  word, so the host can end it at its own replayed out — match.js#endedFor); the run goes on unseen)
    if (!HOLDS && state === 'run' && o.onHide) { catchUp(performance.now()); try { o.onHide(false); } catch { /* the host's own business */ } return; }
    if (!HOLDS || state !== 'run') return;
    catchUp(performance.now());
    if (K.st !== ST_RUN) return;   // (the frame shows the out when it comes back)
    if (CK[1] >= HOLDS || (o.canHold && !o.canHold())) { if (o.onHide) { try { o.onHide(false); } catch { /* fine */ } } return; }   // (THE SIDEWAYS DAILY A: o.canHold — the server's pauses left)
    HT[CK[1]] = K.t; CK[1]++; CK[2] = K.t;
    setState('held'); N[COUNT_END] = 0; CK[3] = 0; CK[4] = 0;
    holdEl.hidden = false; holdN.textContent = '';
    const left = HOLDS - CK[1];
    holdL.textContent = o.leftLine ? o.leftLine() : left === 1 ? '1 PAUSE LEFT' : left > 1 ? `${left} PAUSES LEFT` : 'NO PAUSE LEFT';
    if (snd) snd.frame(D, K, R.course, lost ? null : view.district);
    if (o.onHide) { try { o.onHide(true); } catch { /* the host's own business */ } }
  }
  function show() {
    N[LAST] = 0; tiers.reset && tiers.reset();
    // (FIX A — the review's S17 = FREEFALL FIX B — S15 THE CLOCK AFTER A LOCK: a MATCH's tick 0 is the SERVER's — re-read on the way back; a page
    //  clock that stood still while locked (iOS) would otherwise keep the car alive where it was — a free pause in a match. A real jump only)
    if (MATCH && matchT0 > 0 && o.matchT0) { const T0m = o.matchT0(); if (T0m != null && Number.isFinite(T0m) && Math.abs(T0m - matchT0) > 250) { const d = T0m - matchT0; matchT0 = T0m; if (!spectate && state === 'run') N[T0] += d; } }
    if (state === 'held' && !N[COUNT_END]) startCount();
  }
  function startCount() {
    N[COUNT_END] = performance.now() + 3 * COUNT_MS; CK[3] = 0; CK[5] = 0; CK[4]++;
    if (!o.resume) return;
    const n = ++CK[6];
    Promise.resolve().then(() => o.resume(CK[1] - 1)).then(at => {
      if (gone || n !== CK[6] || state !== 'held' || !N[COUNT_END]) return;
      if (at < 0) { CK[4] = RESUME_TRIES; if (o.recount) { N[COUNT_END] = 0; holdEl.hidden = true; } return; }   // (PHONE BEHAVIOUR: the daily's try is over — its end card stands: the car never drives on behind it)
      if (!(at > 0)) return;
      const end = at + 3 * COUNT_MS;
      const late = end - performance.now() < 200;   // (the stamp's answer came too late for this count: the next one writes it again)
      if (late && !(o.recount && CK[4] >= RESUME_TRIES)) { if (o.recount) startCount(); return; }
      // (PHONE BEHAVIOUR — a DAILY on a very slow line: three stamps too late, then it goes on behind the server's clock, a count of its own first — ≤ 5 s: THE
      //  SPEED CHECK takes 8)
      const now = performance.now();
      N[COUNT_END] = late ? Math.max(now, Math.min(now + 3 * COUNT_MS, end + 5000)) : end; CK[5] = 1;
    }, () => {});
  }
  function countFrame(now) {
    if (!N[COUNT_END]) return;
    const left = N[COUNT_END] - now;
    if (left <= 0 && o.recount && o.resume && !CK[5]) { if (CK[3]) { CK[3] = 0; holdN.textContent = ''; } return; }   // (PHONE BEHAVIOUR: a DAILY goes on only at the server's stamp — PAUSED stands until it is there)
    if (left <= 0 && o.resume && !CK[5] && CK[4] < RESUME_TRIES) { startCount(); return; }   // (the way back was not stamped — the line: the count runs again)
    if (left <= 0) {
      // … then on: the clock picks up at the pause's tick (the time away + the 3 · 2 · 1 never were run time)
      if (o.resume && !CK[5] && o.onUnstamped) { CK[7] = 1; try { const t = o.onUnstamped(); if (t) { runNote.textContent = t; runNote.hidden = false; } } catch { /* fine */ } }
      CK[6]++; CK[0] = CK[2]; N[T0] = CK[5] ? N[COUNT_END] : now; N[COUNT_END] = 0;   // (the pause's tick stands at the count's end — the judge's own clock: the stamp + 2.4 s)
      holdEl.hidden = true; setState('run'); N[LAST] = 0;
      return;
    }
    const c = Math.min(3, Math.ceil(left / COUNT_MS));
    if (c !== CK[3] && (c < CK[3] || !CK[3])) { CK[3] = c; holdN.textContent = String(c); }
  }

  // ---- THE QUALITY TIERS (the match kit's rule — kit/tiers.js: a step only at a quiet moment, never in a run; a capped phone is not a slow one)
  // THE LOGO's place: the page lays its box out (CSS: under the corner tab, in the sky), the view draws the picture there — never wider than
  // the picture's own pixels on this screen (its own size: never upscaled). Read here, at a resize — never in a frame.
  const fit = () => {
    if (!view) return;
    view.size(stageW, stageH, pinDpr || TIER_DPR[tiers.get()]);
    logoEl.style.setProperty('--sw-logo-w', `${Math.floor(Math.min(LOGO.most, LOGO.w / view.info().dpr))}px`);
    view.titleBox(logoEl.offsetLeft + logoEl.offsetWidth / 2, logoEl.offsetTop, logoEl.offsetWidth);
  };
  const tiers = createTiers({ apply: () => { N[TIER_AT] = performance.now(); fit(); }, initial: pinTier >= 0 ? pinTier : 2, max: 2, stutter: true, quiet: () => state !== 'run' });

  // ---- THE LOOK: the phone's GAME LOOK, live (`?look=` forces one; the cartridge: THE GAME LOOK the console sets). A look's pictures are
  // asked for + uploaded BEFORE it is shown.
  let sunUp = true, lookNow = '';
  const OWN_LOOK = typeof o.look !== 'function';
  const wantLook = () => forcedLook || (OWN_LOOK ? resolveLook(currentLook(), sunUp) : (o.look() === 'day' ? 'day' : 'night'));
  let lookOwed = false;
  function paintLook() {
    // (P4B: never mid-run — a look's turn rebuilds pictures: it waits for the run's end, THE GAME LOOK's own rule)
    if (lost || (!LAB && (state === 'run' || state === 'held' || state === 'go'))) { lookOwed = true; return; }   // (the lab turns at once: the owner's A/B · P5B: a lost context's rebuild first)
    lookOwed = false;
    const l = wantLook();
    if (l === lookNow || !view || gone) return;
    lookNow = l;
    view.warm(l).then(() => { if (lookNow !== l || gone) return; if (OWN_LOOK) document.body.dataset.look = l; N[LOOK_AT] = performance.now(); view.setLook(l); el.dataset.look = l; hudDirty = true; });   // (7A: the GL HUD bakes the look's own score — THE DAY GLOW)
    if (MU && moodsIn) MU.playMusic(musicFor(l)[0]);
    if (DM) DM.want(l);   // (P5B: the new look's song, fetched now — a look turns only off the run)
  }
  async function readSun() { if (!forcedLook && OWN_LOOK) { try { sunUp = await sunUpNow(Date.now()); } catch { /* the phone's own clock decides */ } paintLook(); } }
  window.addEventListener(LOOK_EVENT, paintLook, ev);
  window.addEventListener('storage', paintLook, ev);
  const sunT = setInterval(readSun, 60000);

  // ---- P4B — THE GL HUD's frame: the record from the run as it is drawn (no page read, no page written, nothing allocated)
  function hudFrame() {
    const st = state;
    HR[HUD.on] = !hudOff && st !== 'ready' && st !== 'load' ? 1 : 0;
    HR[HUD.num] = shown < 0 ? 0 : shown;
    HR[HUD.pf] = shownPf;
    HR[HUD.pfT] = HM[PF_AT] >= 0 ? N[CLOCK] - HM[PF_AT] : -1;
    HR[HUD.gearT] = HM[GEAR_AT] >= 0 ? N[CLOCK] - HM[GEAR_AT] : -1;
    HR[HUD.dT] = HM[DIST_AT] >= 0 ? N[CLOCK] - HM[DIST_AT] : -1; HR[HUD.dI] = distI;   // (THE DISTRICTS — THE MOMENT)
    HR[HUD.sk] = shownSk; HR[HUD.skL] = callL; HR[HUD.skT] = HM[SK_AT] >= 0 ? N[CLOCK] - HM[SK_AT] : -1;   // (P4D — HOT STREAK)
    // 7B — THE LANE CALL's JUMP marker (the view's own record: alpha, x) · the page's clock (THE CLOSING GLOW's flashes)
    const lc = view.laneCall; HR[HUD.jA] = st === 'run' && lc ? lc[4] : 0; HR[HUD.jX] = lc ? lc[5] : 0; HR[HUD.clk] = N[CLOCK];
    chaseHud(st);
    // (the guide: whole in a run until the fourth press, then a 0.6 s ease out — the page's own transition)
    if (st !== 'run') HR[HUD.split] = 0;
    else if (HM[SPLIT_AT] < 0) HR[HUD.split] = 1;
    else { const u = Math.min(1, (N[CLOCK] - HM[SPLIT_AT]) / 0.6); HR[HUD.split] = 1 - u * u * (3 - 2 * u); }
    HR[HUD.clock] = -1;
    if (MATCH && matchT0 > 0) matchHud();
    // THE SCORE OUT OF THE WAY (Dec 18 — the owner: "it sits over the road ahead"): the road / a car behind the score's box (the view's COVER,
    // this frame's camera) → the block eases to FADE.lo in FADE.down s, back to whole in FADE.up s once clear for FADE.hold s (linear, the clock's dt)
    { const ck = N[CLOCK], dt = Math.max(0, Math.min(0.1, ck - SA[1])); SA[1] = ck;
      if (view.scoreCover > 0.5 && st === 'run') SA[2] = ck;
      const lo = SA[2] >= 0 && ck - SA[2] < FADE.hold, k = 1 - FADE.lo;
      SA[0] = lo ? Math.max(FADE.lo, SA[0] - dt * k / FADE.down) : Math.min(1, SA[0] + dt * k / FADE.up);
      HR[HUD.sa] = scoreOff() ? -1 : SA[0]; }
    if (o.hudFill) o.hudFill(HR, RV);
    ghud.frame(HR, RV, nRiv, stageW, stageH);
  }
  /** 7B — THE COP CHASE's HUD (THE CLOSING GLOW + ESCAPED!) — filled from the run's own car (G2) */
  const CHH = new Float64Array([0, -1, 0]);   // [0] the escapes seen · [1] the latest ESCAPED's clock (−1) · [2] the glow eased
  function chaseHud(st) {
    const mine = watchI < 0 && !spectate;
    if (!mine || st === 'ready' || st === 'load') { CHH[0] = K.ces; CHH[1] = -1; CHH[2] = 0; HR[HUD.cg] = 0; HR[HUD.escT] = -1; return; }
    if (K.ces > CHH[0]) { CHH[0] = K.ces; CHH[1] = N[CLOCK]; } else if (K.ces < CHH[0]) CHH[0] = K.ces;
    // THE CLOSING GLOW: on from the light-up (a fifth), whole as he reaches your bumper; BUSTED — whole, then it fades with the crash
    const busted = K.st === ST_OUT && K.why === 3, want = K.ch === 1 && K.st === ST_RUN ? 0.2 + 0.8 * (1 - Math.min(1, Math.max(0, K.cg) / CHASE_GLOW)) : busted && st === 'crash' ? 1 : 0;
    CHH[2] += (want - CHH[2]) * (want > CHH[2] ? 0.25 : 0.08);
    if (CHH[2] < 0.004) CHH[2] = 0;
    HR[HUD.cg] = CHH[2];
    HR[HUD.escT] = CHH[1] >= 0 ? N[CLOCK] - CHH[1] : -1;
  }
  /** a BAKE of the GL HUD (a quiet moment: the warm-up, a size; a font that landed late → once more) */
  /** P5 — CARS UNDER THE SCORE: the score's block (the number, its caption, the tally, the STREAK line — the GL HUD's own sources, laid
   *  out where the picture draws them) → the view (CSS px from the canvas's top-left). A quiet moment only (a bake, a size) — never a frame */
  function scoreBoxNow() {
    if (!view) return;
    const c = canvas.getBoundingClientRect();
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (const el of [numEl, capEl, tallyEl, streakEl]) { const q = el.getBoundingClientRect(); if (q.width < 1 || q.height < 1) continue; if (q.left < l) l = q.left; if (q.top < t) t = q.top; if (q.right > r) r = q.right; if (q.bottom > b) b = q.bottom; }
    if (r > l) view.scoreBox(l - c.left, t - c.top, r - c.left, b - c.top);
  }
  function hudBake() {
    if (!ghud || gone) return;
    hudDirty = false;
    let late = [];
    try { late = ghud.bake(); } catch { /* the page could not be measured: the next size tries again */ hudDirty = true; return; }
    scoreBoxNow();
    if (late.length && document.fonts && document.fonts.load) Promise.all(late.map(f => document.fonts.load(f))).then(() => { hudDirty = true; }, () => {});
  }


  // ---- P4B — THE MATCH (docs/sideways.md "THE MATCH"): the rivals' ghosts on MY road, a frame at a time — ZERO GARBAGE, no page
  /** the world's tick now (the match's clock: tick 0 = matchT0 on this page's clock), a fraction in */
  const worldTau = now => (now - matchT0) / TICK_MS;
  function matchFrame(now) {
    const tau = worldTau(now);
    if (tau < 0) { for (let i = 0; i < RIVALS.length; i++) view.ghost(i, RIVALS[i].G.x, RIVALS[i].G.y, 0, GHOST_A); return; }
    // WATCH THE LEADER: the watched rival's EXACT playback WATCH_DELAY ticks behind — the drawn car IS theirs (their paint, their road)
    if (watchI >= 0) {
      const W = stepWatch(RIVALS[watchI].G, Math.floor(tau) - WATCH_DELAY);
      D[X] = W.x / FP; D[Y] = W.y / FP; D[H] = W.h * RAD_A; D[V] = W.v * RAD_A; D[DRAWN.idx] = W.idx; D[DRAWN.spd] = W.spd / FP * TICK_HZ;
      D[DRAWN.out] = 0; D[DRAWN.run] = W.st === ST_RUN ? 1 : 0; D[DRAWN.held] = W.inp ? 1 : 0; D[DRAWN.lat] = W.lat / FP; D[DRAWN.hw] = R.course.pw[W.idx & MASK] / FP;
      D[DRAWN.tick] = W.t; D[DRAWN.pf] = W.pf; D[DRAWN.gears] = W.stage; D[DRAWN.ot] = 0; D[DRAWN.ft] = W.t; D[DRAWN.sk] = 0; D[DRAWN.skl] = 0; D[DRAWN.nm] = 0; D[DRAWN.nms] = 0;   // (FIX B — S4: never MY last near miss on their car)
      jumpD(D, W, RIVALS[watchI].G.C, 0);   // (7A — their flight on their road)
      if (pinStage < 0) { D[DRAWN.stage] = W.stage + T.from; D[DRAWN.fade] = W.gearTick < 0 ? 1 : Math.min(1, (W.t - W.gearTick) / FADE_TICKS); }
    }
    const cx = D[X], cy = D[Y], mine = watchI < 0 && !spectate && (state === 'run' || state === 'held');
    for (let i = 0; i < RIVALS.length; i++) {
      const G = stepGhost(RIVALS[i].G, tau, now);
      const dx = G.x - cx, dy = G.y - cy, near = (mine || watchI >= 0) && dx * dx + dy * dy < NEAR_M * NEAR_M;
      RIVALS[i].near = near;
      view.ghost(i, G.x, G.y, G.h, i === watchI ? 0 : G.a * (near ? GHOST_NEAR_A : GHOST_A), G.ju, G.cop);   // (7A — a ghost flies the jumps too · 7B — its cop, faint)
    }
  }
  /** THE MATCH's HUD record: the clock of the cap's last 30 s · a tag over each rival (none near the car on screen) · an EDGE MARKER for one
   *  off the screen ahead / behind ("ALICE +3": the corner gap to the car on screen) — the GL HUD lays them (hudgl.js) */
  function matchHud() {
    const tau = worldTau(performance.now()), left = (MATCH_CAP_TICKS - tau) / TICK_HZ, ref = watchI >= 0 ? watchCar : K;
    const driving = watchI >= 0 || (!spectate && (state === 'run' || state === 'held'));
    HR[HUD.clock] = driving && tau >= 0 && left <= 30 && left > 0 ? left : -1;
    if (watchI >= 0) { const W = RIVALS[watchI].G.watch; HR[HUD.num] = W.corners; HR[HUD.pf] = W.pf; HR[HUD.sk] = 0; HR[HUD.skT] = -1; }   // (P4D: a ghost's run has no streak — only YOURS burns)
    const refC = watchI >= 0 ? RIVALS[watchI].G.watch.corners : K.corners;
    for (let i = 0; i < RIVALS.length; i++) {
      const o2 = i * RIV.n, G = RIVALS[i].G;
      view.ghostScreen(i, SC);
      const alive = !G.over && !G.lost && G.a > 0.05 && i !== watchI && tau >= 0;
      const off = SC[1] < 0 ? -1 : SC[1] > stageH ? 1 : 0;
      RV[o2 + RIV.side] = alive && off !== 0 ? off : 0;
      RV[o2 + RIV.mx] = SC[0]; RV[o2 + RIV.gap] = G.corners - refC;
      RV[o2 + RIV.x] = SC[0]; RV[o2 + RIV.y] = SC[1];
      RV[o2 + RIV.a] = alive && off === 0 && !RIVALS[i].near && SC[2] > 0 && SC[1] > (ghud ? ghud.markTop : MARK_TOP) + 12 && SC[1] < stageH - MARK_FOOT * 0.5 ? 1 : 0;   // (never over the score's block: under it the tag, the marker's lane above)
    }
    void ref; void MS3;
  }
  /** the match's start (THE FIRST GO): its seed + rule set + this page's clock at tick 0 — my run (a player) or none (a spectator) */
  // (THE MATCH E2E's finds: a match adopted BEFORE the stage is warm — a late joiner's mount, a slow phone's car / sounds — waits for the
  //  warm-up's end (the view did not exist: SOMETHING BROKE; the warm-up's own begin + 'ready' then wiped the adopted run). The count gives
  //  the warm-up its time — tick 0 is THE FIRST GO + 2 s; a later adopt plays the ticks owed at once, as any phone back on screen)
  let pendingA = null, pendingW = '', warmDone = false;
  function adoptMatch(A) {
    if (!warmDone) { pendingA = A; return; }
    T_RUN = RULE_SETS[A.rs] || T; seed = A.seed; spectate = !!A.spectate;
    begin();
    matchT0 = A.t0;
    view.paint('#ff2fa0');
    if (spectate) { setState('end'); hint.hidden = true; return; }
    go(A.t0);
  }
  const rowsOut = [];

  // ---- P5B — THE LOST CONTEXT + THE LEAKS (FREEFALL's stage.js: lost → preventDefault → a rebuild a moment later; restored → at once)
  /** the view's switches — ONE place: the first build and a rebuild make the same view */
  const viewOpts = () => ({ canvas, car, props, traffic, antialias: q.get('aa') == null || !LAB ? null : q.get('aa') === '1', glow: LAB && (q.get('glow') === 'p2a' || q.get('glow') === 'flat') ? q.get('glow') : '', calm: CALM, world: !(LAB && q.get('world') === '0'), neon: pinNeon, flash: SOFT ? 0.35 : 0.9, fx: AB.fire, chase: AB.chase, reduced: REDUCED, road: ROAD, gpu: GPU_OLD ? 'p3a' : '', soft: pinSoft, parts: AB.parts, skid: AB.skid, trails: AB.trails, clouds: AB.clouds, water: AB.water, cardBurst: q.get('cardburst') !== '0', bridgeAhead: q.get('bridge') !== 'old' });
  /** THE GL HUD's sources: the page's own (hidden) elements — a rebuilt HUD bakes from them again, never from a canvas it emptied */
  const hudSrc = () => ({ root: stage, num: numEl, cap: capEl, pf: pfEl, tally: tallyEl, gear: gearEl, split: splitEl, clock: clockEl, tag: tagEl, mark: markEl, streak: streakEl, calls: callEls, jump: jumpEl, esc: escEl, dist: distEls });
  /** the car's sounds on the view's EVENT BUS (a rebuilt view has a new bus: the sounds are hung on it again) */
  const makeSound = () => SF.createSound({ fx: view.fx, D: DRAWN, gear: GEAR, crashB: CRASH_B, landB: LAND_B, whoopB: WHOOP_B, wreckB: WRECK_B, gemB: GEM_B, sirenFade: SIREN_FADE, rainB: RAIN_B, thunderB: THUNDER_B, gearGain: GEAR_GAIN, music: DM ? DM.hands : { duck: MU.duckMusic, level: MU.musicDuckLevel, tone: MU.filterMusic } });   // (P5B: the game's own music has its own hands)
  const onLost = e => { e.preventDefault(); if (!lost) losses++; lost = true; if (!lostT && !rebuilding) lostT = setTimeout(rebuild, 1500); };
  const onBack = () => { clearTimeout(lostT); lostT = 0; rebuild(); };
  const watchGL = c => { c.addEventListener('webglcontextlost', onLost); c.addEventListener('webglcontextrestored', onBack); };
  const offGL = c => { c.removeEventListener('webglcontextlost', onLost); c.removeEventListener('webglcontextrestored', onBack); };
  /** a view + its GL HUD let go WHOLE: the HUD's quads + atlases, the view's targets + renderer, then the CONTEXT ITSELF (forceContextLoss —
   *  never left for a collection: iOS counts every live context, and a page over its budget loses the one it is drawing with) */
  function dropView(v, hd) {
    try { if (hd) hd.dispose(); } catch { /* fine */ }
    if (!v) return;
    try { v.dispose(); } catch { /* fine */ }
    try { v.renderer.forceContextLoss(); } catch { /* lost already */ }
  }
  async function rebuild() {
    clearTimeout(lostT); lostT = 0;
    if (gone || rebuilding || !car) return;
    rebuilding = true; lost = true;
    const old = view, soft = old ? old.soft() : -1;
    offGL(canvas);
    dropView(old, ghud); ghud = null; api.hud = null;
    const c2 = h('canvas.sw-canvas'); canvas.replaceWith(c2); canvas = c2;
    let nv = null;
    try { nv = createView(viewOpts()); }
    catch {
      if (!glDown) { glDown = h('p.sw-nogl', 'This browser can’t draw the game (no WebGL).'); stage.append(glDown); }
      rebuilding = false;
      if (++glTries <= 8 && !gone) lostT = setTimeout(rebuild, 1500);
      return;
    }
    if (glDown) { glDown.remove(); glDown = null; }
    glTries = 0;
    view = nv; api.view = nv; api.fx = nv.fx;
    nv.setPaint(paint);
    watchGL(canvas);
    fit();
    try { await nv.warm(lookNow || wantLook()); } catch { /* a picture that will not load: its plain stand-in */ }
    if (gone || view !== nv) { rebuilding = false; return; }
    if (soft >= 0) nv.soft(soft);
    nv.setLook(lookNow || wantLook());
    nv.reset(R.course); nv.settle(K.idx, 2); bestLine(nv);
    // (FIX B — N4: a rebuild mid-run / mid-watch is not a new run — the new fire adopts what the record shows, quietly; the watched rival's cars back)
    if (state === 'run' || state === 'held' || watchI >= 0) nv.fx.adopt();
    if (watchI >= 0) nv.trafficFrom(RIVALS[watchI].G.C);
    nv.title(N[TITLE_A]);
    nv.feel(!REDUCED && !CALM && !(ST && ST.settings && ST.settings.reducedFx));
    if (RIVALS.length) nv.ghosts(RIVALS.map(r => r.hex));
    if (watchI >= 0) nv.paint(RIVALS[watchI].hex);
    if (UP) { try { UP = uploadMeter(nv.gl()); } catch { UP = null; } }
    if (HUD_GL) { try { ghud = createHud({ renderer: nv.renderer, src: hudSrc(), reduced: REDUCED }); api.hud = ghud; if (rivalList.length) ghud.rivals(rivalList); hudBake(); } catch { ghud = null; } }
    if (snd && SF) { try { snd.end(); } catch { /* fine */ } try { snd = makeSound(); api.snd = snd; } catch { snd = null; } }
    progs = nv.programs();
    lost = false; rebuilding = false; rebuilds++;
    el.dataset.gl = String(rebuilds);
    if (lookOwed && state !== 'run' && state !== 'held' && state !== 'go') paintLook();
  }


  // ---- THE LOOP
  /** what a turn's ticks left: the numbers shown, the chunks (o.onFrame), the cap, the OUT — the frame's and the wake timer's, one place */
  function ran() {
    // (P4B: with the HUD in the 3D view NOTHING here writes the page — the GL HUD reads the numbers; `?hud=dom` = P4A's writes, the A/B)
    if (K.corners !== shown) { shown = K.corners; if (HUD_DOM) { numEl.textContent = String(shown); N[DOM_AT] = performance.now(); } }
    // PERFECT: the word flashes under the score (its animation alone — the two names take turns, so a new one always starts), the tally counts
    if (K.pf !== shownPf) { shownPf = K.pf; HM[PF_AT] = N[CLOCK]; if (HUD_DOM) { tallyEl.textContent = String(shownPf) + ' PERFECT'; pfEl.dataset.k = shownPf & 1 ? 'a' : 'b'; N[DOM_AT] = performance.now(); } }
    // GEAR UP (P4B): its word flashes under the tally
    // (THE DISTRICTS — THE MOMENT: a GEAR UP that enters a district shows its NAME — the drawn record's stage, never a rule)
    if (K.stage !== shownGear) { shownGear = K.stage; if (K.stage > 0) { HM[GEAR_AT] = N[CLOCK]; const e = enters(K.stage + T.from); if (e) { distI = e; HM[DIST_AT] = N[CLOCK]; } } }
    // P4D — HOT STREAK (streak.js — stepped with every tick: R.sk): its level (the `?streak=` pin's at least) + the count shown while ≥ HOT
    {
      const sk = R.sk, l = PIN_SK > sk.lvl ? PIN_SK : sk.lvl, show = l > 0 ? (PIN_SK && sk.n < STREAK.at[PIN_SK - 1] ? STREAK.at[PIN_SK - 1] : sk.n) : 0;
      if (l > shownSkL) { HM[SK_AT] = N[CLOCK]; callL = l; if (HUD_DOM) { callK++; for (let i = 0; i < 3; i++) { if (i === l - 1) callEls[i].dataset.k = callK & 1 ? 'a' : 'b'; else delete callEls[i].dataset.k; } N[DOM_AT] = performance.now(); } }
      shownSkL = l;
      if (show !== shownSk) { shownSk = show; if (HUD_DOM) { streakEl.textContent = show ? 'STREAK ' + String(show) : ''; N[DOM_AT] = performance.now(); } }
    }
    { const sl = K.h - K.v < 0 ? K.v - K.h : K.h - K.v; if (SH[0] > 0 && !heroIn(SH[2])) { SH[0] = 0; SH[1] = 0; } if (K.st === ST_RUN && sl > SH[1] && K.t > 90) { SH[1] = sl; SH[0] = K.t; SH[2] = K.idx; } }   // (the hero frame's moment: numbers, no record — FIX B S11: one whose road has left the ring gives way to the latest deep drift)
    if (o.onFrame) o.onFrame();
    if (MATCH && K.st === ST_RUN && K.t >= MATCH_CAP_TICKS) capped = true;
    if (K.st !== ST_RUN || capped) onOut();
  }
  // THE WAKE WITHOUT FRAMES (docs/sideways.md; FREEFALL's, HIGH RISE's, JAYWALK's): a page ON SCREEN that gets no animation frame (a Chromebook after
  // its lid, an iPhone on an unlock) — TWO timer turns with no frame between them → the timer runs what the clock owes: the ticks (catchUp — the one
  // place that steps a clocked run, so no tick has two drivers), the 3 · 2 · 1 of a hold, the end, its card. While frames come it only counts.
  let frameAt = 0, blank = 0, wakeT = 0, wakes = 0;
  function wake() {
    if (gone || !warmDone || !CLOCKED || document.visibilityState === 'hidden') return;
    const now = performance.now();
    wakes++; N[LAST] = 0;   // (the first frame after it is not a stutter)
    if (state === 'held') countFrame(now);
    if (state === 'run') { if (now >= N[T0]) catchUp(now); ran(); if (snd) snd.frame(D, K, R.course, lost ? null : view.district); }
    if (state === 'crash') cardDue(now);
  }
  const wakeNow = () => { if (performance.now() - frameAt >= NOFRAME_MS) wake(); };
  const wakeTick = () => { if (++blank >= 2) wakeNow(); };
  const wakeOn = on => { clearInterval(wakeT); blank = 0; wakeT = on && !gone ? setInterval(wakeTick, WAKE_EVERY_MS) : 0; };
  // (a thumb with no frame: what the clock owes is stepped FIRST, so the press lands on its own tick — heard before the stage's own handlers)
  for (const n of ['pointerdown', 'pointerup', 'pointercancel', 'touchend', 'touchcancel', 'keydown', 'keyup']) window.addEventListener(n, () => { if (blank >= 2) wakeNow(); }, { capture: true, passive: true, signal: sig.signal });
  window.addEventListener('pageshow', wakeNow, ev); window.addEventListener('focus', wakeNow, ev);
  /** THE CRASH has been on screen long enough → the card */
  const cardDue = now => { if (now - N[OUT_AT] >= (REDUCED || capped ? 600 : CRASH.card * 1000)) showCard(); };
  function frame(now) {
    if (gone) return;
    bestFind();   // (FIX B — Group 3: the gold line at the account's corner count, found as the road is laid)
    raf = requestAnimationFrame(frame);
    const w0 = performance.now(), prevWork = N[WORK];
    frameAt = w0; blank = 0;
    const dt = N[LAST] ? Math.min(100, now - N[LAST]) : TICK_MS; N[LAST] = now; frameNo++;
    ft[meter.n % FR] = dt; meter.n++;
    if (state === 'run' && K.t > 20) {
      stut.frames++;
      if (dt > 20) { meter.spikes++; meter.runSpikes++; stutterNow(dt, now, prevWork); }
      gpuLate(dt, now, prevWork);
      if (dt < 60) N[CAD] += (dt - N[CAD]) * 0.04;
    }
    if (BRK) PG[1] = 0;
    progs = view.programs();
    // the picture's clock (THE CRASH: a breath of slow motion as the car tips over the edge — the whole picture's, its fire + its smoke too)
    N[CLOCK] += dt / 1000 * (state === 'crash' && !REDUCED ? crashScale((now - N[OUT_AT]) / 1000) : 1);
    let turned = false, a = 0;
    if (state === 'held') countFrame(now);
    if (state === 'run') {
      if (CLOCKED) {
        // THE CLOCK (the cartridge — the proof's speed check): the ticks the clock says are due, all of them; never ahead, never dropped
        if (now >= N[T0]) { const n = catchUp(now); if (n && K.held) turned = true; }
        a = (now - N[T0]) / TICK_MS + CK[0] - K.t; a = a < 0 ? 0 : a > 1 ? 1 : a;
      } else {
        N[ACC] += dt;
        let n = 0;
        while (N[ACC] >= TICK_MS && n < 4 && K.st === ST_RUN) {
          const hNow = bot ? bot.held(R) : nextIn();
          tick(R, hNow); if (!bot) tookIn(hNow); N[ACC] -= TICK_MS; n++;
          if (K.held) turned = true;
          if (CHASE_ON && K.st === ST_RUN) { if (!K.ch && !K.bridge && K.stage !== K.cst) { K.ch = 1; K.cg = 900; K.cst = K.stage; K.cid = -1; K.ct0 = K.t; K.cpf = K.pf; K.cnm = K.nm; K.chn++; } else if (K.ch && K.cg < 300) K.cg = 300; }
        }
        if (N[ACC] >= TICK_MS) N[ACC] = 0;                       // (a long stall: the time is dropped — never a burst of ticks)
        a = N[ACC] / TICK_MS;
      }
      ran();
    }
    const w1 = performance.now();
    if (state === 'run' || state === 'held') {
      // THE DRAWN CAR = the latest tick + the part of the next tick already passed, with the thumb as it is NOW (held: the tick itself)
      const hNow = state === 'held' ? IN_NONE : bot ? K.inp : iqN ? IQ[iqH] : inputOf(inputNow());
      if (state === 'held') a = 0;
      copyCar(S, K); step(S, R.course, hNow);
      D[X] = (K.x + (S.x - K.x) * a) / FP; D[Y] = (K.y + (S.y - K.y) * a) / FP; D[H] = (K.h + (S.h - K.h) * a) * RAD_A; D[V] = (K.v + (S.v - K.v) * a) * RAD_A;
      D[DRAWN.idx] = K.idx; D[DRAWN.spd] = K.spd / FP * TICK_HZ; D[DRAWN.out] = 0;
      D[DRAWN.run] = 1; D[DRAWN.held] = hNow ? 1 : 0; D[DRAWN.lat] = (K.lat + (S.lat - K.lat) * a) / FP; D[DRAWN.hw] = R.course.pw[K.idx & MASK] / FP; D[DRAWN.tick] = K.t; D[DRAWN.pf] = K.pf; D[DRAWN.gears] = K.stage;
      D[DRAWN.ft] = K.t + a; D[DRAWN.nm] = K.nm; D[DRAWN.nms] = K.nmSide; D[DRAWN.nmk] = K.nmKind;   // (P4C — TRAFFIC's clock + THE NEAR MISS)
      D[DRAWN.sk] = shownSk; D[DRAWN.skl] = shownSkL; D[DRAWN.skw] = R.sk.why;   // (P4D — HOT STREAK: the look's level)
      jumpD(D, K, R.course, a);   // (7A — THE JUMP: the flight, the ramp, the touchdowns)
      if (pinStage < 0) { D[DRAWN.stage] = K.stage + T.from; D[DRAWN.fade] = K.gearTick < 0 ? 1 : Math.min(1, (K.t - K.gearTick + a) / FADE_TICKS); }
      if (hNow && a > 0.02) turned = true;
    } else if (state === 'out' || state === 'crash' || state === 'end') {
      // THE CRASH: the drawn car stays where it was out — the view's crash pose carries it on (D.ot: THE CRASH's own clock, slow motion and all)
      D[DRAWN.ot] = N[CLOCK] - N[CLOCK_OUT];
      D[DRAWN.ft] = K.outTick + D[DRAWN.ot] * TICK_HZ;   // (P4C: the traffic drives on — through THE CRASH's slow motion too)
      if (state === 'crash') cardDue(now);
    } else {
      D[X] = K.x / FP; D[Y] = K.y / FP; D[H] = K.h * RAD_A; D[V] = K.v * RAD_A; D[DRAWN.idx] = K.idx; D[DRAWN.spd] = 0; D[DRAWN.out] = 0; D[DRAWN.run] = 0;
    }
    if (MATCH && matchT0 > 0) matchFrame(now);
    D[DRAWN.t] = N[CLOCK]; D[DRAWN.dt] = dt / 1000;
    // THE TITLE's logo: whole on the start line, gone a quarter of a second into the run (and on the OUT card)
    if (state === 'ready' && !MATCH) { if (N[TITLE_A] !== 1) { N[TITLE_A] = 1; view.title(1); } if (wnDue) wnNow(); }
    else if (N[TITLE_A] > 0) { N[TITLE_A] = Math.max(0, N[TITLE_A] - dt / 250); view.title(N[TITLE_A]); }
    // THE WAVE: at every GEAR UP the new neon pair runs up the bridge while the sky crossfades (the same two seconds) — view.bridgeFlash
    view.bridgeFlash(state === 'run' && K.gearTick >= 0 ? (K.t - K.gearTick) / FADE_TICKS : -1);
    if (!lost) { if (DM) { const b = DM.beat(); view.beat(b >= 0 ? (b / BEATS[lookNow === 'day' ? 'day' : 'night']) % 1 : -1); } view.frame(D); if (ghud) hudFrame(); }   // (P5B — THE LOST CONTEXT: nothing drawn until the rebuilt view is up)
    const w2 = performance.now();
    if (snd) snd.frame(D, K, R.course, lost ? null : view.district);
    // P5B — THE MUSIC: decoded only at a quiet moment (never while the car drives) + the site's setting checked twice a second
    if (DM) { if (state !== 'run' && state !== 'held' && state !== 'go') DM.warm(); if (now - N[MUS_AT] > 500) { N[MUS_AT] = now; DM.tick(); } }
    if (meter.pending && turned) {
      // the frame that DREW the turn has been handed to the GPU: stop the stopwatch
      const i = meter.pn % PR, end = performance.now(); prMs[i] = end - meter.pressAt; prEv[i] = end - meter.pressEv; prFr[i] = frameNo - meter.pressFrame; meter.pn++; meter.pending = false;
    } else if (meter.pending && state !== 'run') meter.pending = false;
    if (o.onTick && now - N[PANEL_AT] > 500 && (LIVE || state !== 'run')) { N[PANEL_AT] = now; o.onTick(); }
    if (UP) UP.frame(state === 'run');
    if (FPS && now - N[FPS_AT] > 500 && state !== 'run' && state !== 'held') { N[FPS_AT] = now; fpsLine(); }
    else if (FPS === 1 && now - N[FPS_AT] > 500) { N[FPS_AT] = now; fpsLine(); }
    N[WORK] = performance.now() - w0;
    if (BRK) { const sa = view.work[6]; N[F_UPD] = w1 - w0; N[F_BUILD] = sa > w1 && sa < w2 ? sa - w1 : w2 - w1; N[F_SUB] = sa > w1 && sa < w2 ? w2 - sa : 0; }
    // (THE SOFT LEVEL FIRST: the canvas's own sharpness is judged only once the soft pass + the glow are at their lowest — or pinned)
    if (pinTier < 0 && !pinDpr) { tiers.sample(now, N[WORK]); if (!softAuto || view.soft() === 0) tiers.tick(now); }
    if (hudDirty && state !== 'run' && !lost) hudBake();
    if (lookOwed && state !== 'run' && state !== 'held' && state !== 'go' && !lost) paintLook();
  }

  // ---- the stage's face for its host + the tests
  const api = {
    el, R, T, D, meter, readMeter, held, input: inputNow, start, showCard, tiers, calm: CALM, reduced: REDUCED, gear: GEAR, ab: AB,
    state: () => state, wakes: () => wakes, seed: () => seed, result: () => result, run: () => R, holdTicks: () => Array.from(HT.subarray(0, CK[1])), unstamped: () => CK[7] === 1,
    view: null, fx: null, snd: null, sfx: null, warmed: false, last: null,
    /** SIDEWAYS — THE RED CLOUD: true once this page proved it can NOT draw the game (no WebGL — the view would not build): it can never drive a
     *  run, so its host (screen.js) never asks a GO for it and never holds the room's move with one (THE RUN HOLD) */
    noGl: false,
    best: () => ({ corners: best, metres: bestM, by: bestByC > 0 ? 'corners' : 'metres', line: bestByC > 0 ? bestK : bestM >= BEST_MIN ? START_AT + bestM * PER_M : -1 }),
    /** FIX B — Group 3: the host's best changed (the account's answer landed) — read again; off a run the line moves at once (in a run: the next run) */
    refreshBest() { bestOwed = true; if (state !== 'run' && state !== 'held' && state !== 'go') { bestOwed = false; readBest(); bestLine(view); bestEl.textContent = best ? `best ${best}` : ''; } },
    /** P4D — HOT STREAK, the tests' eyes: the run's count (streak.js) + what the look + the HUD show */
    streak: () => ({ n: R.sk.n, lvl: R.sk.lvl, best: R.sk.best, ups: R.sk.ups, downs: R.sk.downs, resets: R.sk.resets, shown: shownSk, level: shownSkL, call: callL, pin: PIN_SK }),
    soft: () => ({ level: view ? view.soft() : -1, auto: softAuto, late: softI[0], steps: softI[1], cadence: N[CAD] }), gpuLate,
    stutterLine, soundLine, fpsLine: () => fpsA.data,
    uploads: () => (UP ? UP.read() : null), uploadsReset: () => { if (UP) UP.reset(); },
    breakdown: () => ({ kinds: Array.from(kN), sum: Array.from(pSum), line: breakdownLine() }),
    stutters: () => ({ n: stut.n, frames: stut.frames, road: view ? { worst: view.work[4], whole: view.work[5] } : null, worst: stut.worst, why: Object.fromEntries(WHY.map((n, i) => [n, cN[i]])), list: Array.from({ length: Math.min(stut.n, HLOG) }, (_, k) => { const i = (stut.n - 1 - k) % HLOG; return { ms: hMs[i], js: hJs[i], tick: hTick[i], why: WHY[hWhy[i]], kind: BRK ? KIND[bKind[i]] : '' }; }) }),
    /**
     * THE SHARE CARD's HERO FRAME (P4A — staged, FREEFALL F5A's way): the run REPLAYED to its deepest drift (or a second and a half before
     * the out), the car drawn there once more for the card alone (view.shot) → a canvas of `w` × `h` | null. At the END only (never a run).
     */
    shot(w, hgt) {
      if (!view || !result) return null;
      try {
        const tk = SH[0] > 0 && heroIn(SH[2]) ? SH[0] : Math.max(1, result.outTick - 90), R2 = createRun();
        replay(seed, result.log, T, R2, tk);
        const C2 = R2.car, Dz = new Float64Array(DRAWN.n);
        Dz.set(D);
        Dz[X] = C2.x / FP; Dz[Y] = C2.y / FP; Dz[H] = C2.h * RAD_A; Dz[V] = C2.v * RAD_A; Dz[DRAWN.idx] = C2.idx; Dz[DRAWN.spd] = C2.spd / FP * TICK_HZ;
        Dz[DRAWN.out] = 0; Dz[DRAWN.run] = 1; Dz[DRAWN.held] = C2.inp ? 1 : 0; Dz[DRAWN.ot] = 0; Dz[DRAWN.dt] = 1;
        Dz[DRAWN.stage] = C2.stage + T.from; Dz[DRAWN.fade] = 1; Dz[DRAWN.lat] = C2.lat / FP; Dz[DRAWN.tick] = C2.t; Dz[DRAWN.ft] = C2.t; Dz[DRAWN.hid] = -1;
        jumpD(Dz, C2, R2.course, 0);   // (7A — a hero frame in the air flies on the card too)
        const cv = document.createElement('canvas'); cv.width = w; cv.height = hgt;
        view.shot(Dz, cv);
        return cv;
      } catch { return null; }
    },
    /** the run's end is on screen → back to THE START LINE (a new road; the cartridge's next run asks its own GO) */
    toTitle() { if (state === 'load') return; hudOff = false; begin(); setState('ready'); hint.hidden = false; outCard.hidden = true; holdEl.hidden = true; runNote.hidden = true; readBest(); bestEl.textContent = best ? `best ${best}` : ''; fit(); },
    /** a host's hooks for the NEXT run (the cartridge's PLAY AGAIN keeps the warm stage: a new match's hooks) */
    hooks(o2) { Object.assign(o, o2); },
    /** THE SIDEWAYS DAILY A: the server's run adopted on this page (its log differs) — PAUSED · 3 · 2 · 1 to t0 · the run HELD now (THE ROOM WINS, a leave) */
    adopt(A, t0) { if (state !== 'load') adopt(A, t0); },
    hold() { hide(); },
    /** the small line on the PAUSED cover (the daily's: its pauses left · CHECK YOUR SIGNAL) */
    pauseLine(t) { if (state === 'held') holdL.textContent = t || ''; },
    tapGo() { if (state === 'ready' && !MATCH) start(); },   // (SIDEWAYS DAILY B: THE HOW-TO's OK = the tap that starts the try)

    // ---- P4B — THE MATCH's hands (screen.js + the test page's bot room drive the stage with them — FREEFALL F4B's)
    /** a match on this stage: no title, no TAP TO DRIVE (3 · 2 · 1 starts it), no hold (a hidden phone's run goes on) */
    setMatch(on) { MATCH = !!on; el.classList.toggle('is-match', MATCH); if (MATCH) { hint.hidden = true; view && view.title(0); N[TITLE_A] = 0; } },
    /** 3 · 2 · 1 + the names (BEFORE the GO): `txt` '3' | '2' | '1' — at '1' the GO is handed to the page's own timeline (it shows at
     *  `goIn` ms with nothing written then) · '' = gone. names = [{ name, hex, me }] (built again only when they change) */
    count(txt, names, goIn = 1000) {
      const t = String(txt || '');
      if (t === countEl.dataset.t && names === countEl._n) return;
      if (!t && MATCH && (state === 'run' || state === 'held')) return;
      countEl.dataset.t = t;
      // (gone: hidden — but NEVER written while I drive: the GO's own timeline has hidden it already)
      if (!t) { if (MATCH && (state === 'run' || state === 'held')) return; countEl.hidden = true; countEl._n = names; return; }
      countEl.hidden = false;
      if (t === 'GO') { countN.textContent = ''; countEl.style.setProperty('--go-in', '0ms'); countEl.classList.add('is-go'); }
      else { countN.textContent = t; countEl.classList.remove('is-go'); if (t === '1') { countEl.style.setProperty('--go-in', `${Math.max(0, Math.round(goIn))}ms`); countEl.classList.add('is-last'); } else countEl.classList.remove('is-last'); }
      if (names !== countEl._n) { countEl._n = names; countNames.replaceChildren(...(names || []).map(x => h('span', { class: x.me ? 'is-me' : null, style: { '--c': x.hex } }, x.name))); }
    },
    adopt: A => adoptMatch(A),
    /** the rivals ([{ uid, name, seat }] — every participant but me, in seat order): their ghosts (on MY road), paints + tags */
    setGhosts(list) {
      RIVALS.length = 0;
      for (const r of (list || []).slice(0, 7)) RIVALS.push({ uid: r.uid, name: String(r.name || 'GHOST').toUpperCase(), hex: paintOf(r.seat | 0), G: createGhost(seed, T_RUN || T), near: false });
      if (view) view.ghosts(RIVALS.map(r => r.hex));
      api.hudRivals(RIVALS.map(r => ({ name: r.name, hex: r.hex })));
    },
    feedGhost(uid, node) { for (let i = 0; i < RIVALS.length; i++) if (RIVALS[i].uid === uid) return feedGhost(RIVALS[i].G, node); return 0; },
    /** rows for the host: [{ uid, name, hex, corners, over, lost, gone, me }] (made at its call — never in a frame) */
    ghostRows() {
      // (the rows are KEPT records, refilled in place — the pump asks ten times a second)
      let n = 0;
      const row = () => rowsOut[n] || (rowsOut[n] = { uid: '', name: '', hex: '', corners: 0, over: false, lost: false, gone: false, me: false });
      for (let i = 0; i < RIVALS.length; i++) { const r = RIVALS[i], x = row(); x.uid = r.uid; x.name = r.name; x.hex = r.hex; x.corners = r.G.corners; x.over = r.G.over || (r.G.done && r.G.run.st !== ST_RUN); x.lost = r.G.lost; x.gone = r.G.lost && r.G.done; x.me = false; n++; }
      if (!spectate) { const x = row(); x.uid = 'me'; x.name = 'YOU'; x.hex = ''; x.corners = K.corners; x.over = K.st !== ST_RUN || capped; x.lost = false; x.gone = false; x.me = true; n++; }
      rowsOut.length = n;
      return rowsOut;
    },
    /** WATCH THE LEADER: follow `uid` (its exact playback 1.5 s behind; its paint on the car) · '' = none */
    watch(uid) {
      if (!warmDone) { pendingW = uid; return; }   // (THE MATCH E2E: a spectator's first watch comes at its mount — the view is not made yet)
      const i = RIVALS.findIndex(r => r.uid === uid);
      if (i === watchI) return;
      if (watchI >= 0) stopWatch(RIVALS[watchI].G);
      watchI = i; watchCar = i >= 0 ? RIVALS[i].G.watch : null; el.classList.toggle('sw-noscore', scoreOff());
      // (FIX B — S4: the fire ADOPTS the watched car's totals on its next frame — no GEAR UP bang, PERFECT burst, pop-ups or near miss at a switch)
      if (i >= 0) { view.paint(RIVALS[i].hex); view.fx.reset(R.course, true); }
      view.trafficFrom(i >= 0 ? RIVALS[i].G.C : null);   // (P6B — THE SEE LINE: the watched rival's cars — the ones THEIR run met)
    },
    watching: () => (watchI >= 0 ? RIVALS[watchI].uid : ''),
    watchCorners: () => (watchI >= 0 && RIVALS[watchI].G.watchOn ? RIVALS[watchI].G.watch.corners : -1),
    /** the OUT card (after my out — never while I drive): { kicker: 'OUT' | 'TIME’S UP', words, corners, ms } · null = gone */
    outCard(c) {
      clearTimeout(moutEl._t);
      if (!c) { moutEl.hidden = true; return; }
      moutK.textContent = c.kicker; moutW.textContent = c.words || ''; moutC.textContent = `${c.corners} CORNER${c.corners === 1 ? '' : 'S'}`;
      moutEl.hidden = false; moutEl._t = setTimeout(() => { moutEl.hidden = true; }, c.ms || 2300);
    },
    watchLine(t) { const s = String(t || ''); if (watchEl.textContent === s) return; watchEl.textContent = s; watchEl.hidden = !s; },
    over: overEl,
    me(rec) { rec.corners = K.corners; rec.over = K.st !== ST_RUN || capped; rec.cause = capped ? 'cap' : K.st === ST_OUT ? causeOf(K.why) : ''; return rec; },
    matchState: () => ({ match: MATCH, t0: matchT0, spectate, tick: matchT0 ? Math.floor(worldTau(performance.now())) : -1, capped, watching: watchI >= 0 ? RIVALS[watchI].uid : '', rivals: RIVALS.map(r => ({ uid: r.uid, name: r.name, hex: r.hex, corners: r.G.corners, x: r.G.x, y: r.G.y, a: r.G.a, near: r.near, over: r.G.over, lost: r.G.lost, held: r.G.held, events: r.G.lt.length })), me: { corners: K.corners, t: K.t, x: K.x / FP, y: K.y / FP, st: K.st } }),
    /** P4B — THE CONTROLLER (kit/gamepad.js's HOLD channel): the pad's side now (0 · 2 left · 3 right) — the same input as a thumb */
    /** 7A — THE GHOST THUMB's proof (the lab's): the thumbs remembered now (pointer ids, −1 free), the newest slot, THE INPUT as the engine gets it */
    thumbs: () => ({ ids: Array.from(PID), touch: Array.from(PTOUCH), newest, input: inputNow() }),
    /** THE QUICK-TAPS HOTFIX — THE PRESS QUEUE's counts this run (presses seen · cancels · ticks the cap held a press · lifts merged · the deepest queue · waiting now) */
    inputStats: () => ({ ...IQS, q: iqN }),
    /** 7A — the LAB's hands: a ghost takes the wheel (`name` — a skill) or lets go of it (null) mid-run (the jump tests: the ace to the ramp, then a thumb) */
    // (THE LOCKDOWN CHECK: a TEST ghost's page too — `o.testBot`, a local emulator page only (screen.js / daily-run.js#TEST): the E2Es end a
    //  run on purpose (the wheel let go → the next bend) instead of waiting out a seed's long tail)
    driver(name) {
      if (!LAB && !o.testBot) return;
      if (!name) { bot = null; return; }
      botMod().then(() => { bot = isSkill(name) ? BOTS.createBot(name, typeof seed === 'number' ? seed : BOT_DICE, { lite: true }) : null; }).catch(() => {});
    },
    pad(inp) { const was = padInp; padInp = inp === IN_LEFT || inp === IN_RIGHT ? inp : IN_NONE; if (padInp !== IN_NONE && was === IN_NONE) { if (state === 'run') IQS.press++; press(null); } else if (padInp === IN_NONE && state === 'run') armed = true; noteIn(); },
    /** P4B — the GL HUD off (the end screen over the picture) / on */
    hudOff(v) { hudOff = !!v; },
    /** the GL HUD's record + its moments (the tests' eyes: HM [0] PERFECT's flash · [1] GEAR UP's · [2] the guide's fade, the picture's clock; −1 none) */
    hudRec: HR, hudMoments: HM,
    /** P4B — THE MATCH's rivals ([{ name, hex }]: their tags baked — at the match's start, never in a run) + how many are drawn */
    hudRivals(list) { rivalList = list || []; nRiv = Math.min(RIVALS_MAX, rivalList.length); if (ghud) ghud.rivals(rivalList); },   // (before the HUD's bake: its names kept for it — + here, for a rebuilt HUD)
    setNote(t) { noteEl.textContent = t || ''; noteEl.hidden = !t; },
    /** FIX B — S13: a line ON the run's own screen (the run note — visible over the crashed car; the title's note lives in the hidden hint) · '' = gone */
    runLine(t) { clearTimeout(padT); runNote.textContent = t || ''; runNote.hidden = !t; },
    /** FIX A — S6 · S16 (FREEFALL FIX B — S8's block): the title holds NO run — `text` says why (a phone not in this room's solo run · a run
     *  that ended when the page closed); '' = the title as it was */
    block(text) { const t = String(text || ''); if (t === blockTxt) return; blockTxt = t; el.classList.toggle('is-blocked', !!t); drive.hidden = !!t; noteEl.textContent = t || o.note || ''; noteEl.hidden = !(t || o.note); },
    moveTo(host) { host.append(el); },
    /** P4A — THE LAB's SOUND SWITCH: the game's sound ON ↔ OFF (the site's own setting underneath — it stays the default on a fresh visit):
     *  OFF = ALL OFF, ON = the sound + the music on. → 'ON' | 'OFF' now ('' = no sound engine) */
    sound(flip = true) {
      if (!SS || !ST) return '';
      const off = SS.soundState(ST.settings) === 'all';
      if (!flip) return off ? 'OFF' : 'ON';
      ST.updateSettings(off ? { musicOff: false, sfxOff: false, muted: false } : { musicOff: true, sfxOff: true, muted: false });
      return off ? 'ON' : 'OFF';
    },
    destroy() {
      if (gone) return;
      gone = true; cancelAnimationFrame(raf); wakeOn(false); clearInterval(sunT); clearInterval(pingT); sig.abort(); if (offPad) { try { offPad(); } catch { /* fine */ } }
      try { if (snd) snd.end(); } catch { /* fine */ }
      try { if (DM) DM.end(); } catch { /* fine */ }
      // P5B — THE LEAKS: the GL HUD's quads + atlases, the view, and THE CONTEXT ITSELF given back now (a REMATCH mounts a new stage: the old
      // context never waits for a collection — iOS counts every live one)
      clearTimeout(lostT); offGL(canvas);
      dropView(view, ghud); ghud = null; api.hud = null;
      el.replaceChildren();
    },
    /** P5B — THE LOST CONTEXT, the tests' eyes: the losses seen, the rebuilds made, drawing now, the rebuild's tries */
    gl: () => ({ lost, losses, rebuilds, rebuilding, tries: glTries, down: !!glDown }),
  };
  const hook = o.hook ? (window[o.hook] = api) : null;
  // THE RED CLOUD JOB FIX (Dec 8): the warm-up's frame waits each ask whether the stage was destroyed meanwhile — a game ended in the
  // count (the host's END, a slow phone still warming) drew a warm frame on the disposed view: three.js compiled a program on the LOST
  // context (getProgramInfoLog = null → 'reading trim') and `ready` rejected unhandled. A destroyed stage draws nothing more.
  const nextFrame = () => new Promise(r => requestAnimationFrame(() => r(gone)));
  api.ready = (async () => {
    // THE SOUND (P3B): the shared engine, the game's sounds (+ the music on a page of its own) are asked for AT ONCE (beside the pictures);
    // the bytes are fetched + DECODED behind the opening — nothing is fetched, decoded or loaded in a run. Any of it failing = a silent game.
    const OWN_MUSIC = o.music !== 'console';
    const mods = [lazyImport(import('../../audio/engine.js'), '../../audio/engine.js'), lazyImport(import('./sfx.js'), './sfx.js'), lazyImport(import('../../audio/music.js'), '../../audio/music.js'), OWN_MUSIC && !DRIVE ? lazyImport(import('../../audio/mood.js'), '../../audio/mood.js') : null, lazyImport(import('../../audio/sound-state.js'), '../../audio/sound-state.js'), lazyImport(import('../../audio/settings.js'), '../../audio/settings.js')];
    const sounds = Promise.all(mods).then(m => { [AE, SF, MU, MO, SS, ST] = m; if (OWN_MUSIC) AE.installAudio(); SF.fetchSounds(); return true; }, () => false);
    // (THE HOLD + THE CAP — B3: a ghost's page only — the lab's `?bot=` / a local test ghost — loads the bots before its first run; never a live page)
    if (botName) { try { await botMod(); } catch { /* no ghost: the page drives by thumb */ } }
    try { car = LAB && q.get('car') === 'box' ? boxCar() : await loadCar(); } catch { car = boxCar(); el.dataset.car = 'box'; }
    // THE ROADSIDE's models (the lamp, the sign's frame): plain stand-ins if they will not load — never a dead page
    try { props = await loadProps(); } catch { props = boxProps(); el.dataset.props = 'box'; }
    // P4C — TRAFFIC's models (JAYWALK's Kenney cars + its truck): boxes if they will not load — the cars are a RULE, they always show
    try { traffic = LAB && q.get('car') === 'box' ? boxTraffic() : await loadTraffic(); } catch { traffic = boxTraffic(); }
    if (!traffic.real) el.dataset.traffic = 'box';
    if (gone) return false;
    try { view = createView(viewOpts()); }
    catch { api.noGl = true; el.replaceChildren(h('p.sw-nogl', 'This browser can’t draw the game (no WebGL).')); return false; }
    view.setPaint(paint);
    api.view = view; api.fx = view.fx;
    watchGL(canvas);
    if (BRK || o.uploads) { try { UP = uploadMeter(view.gl()); } catch { UP = null; } }
    // P4B — THE GL HUD (the run's HUD drawn in the picture — hudgl.js): its sources are the page's own elements (hidden: css .sw-gl)
    if (HUD_GL) { try { ghud = createHud({ renderer: view.renderer, src: hudSrc(), reduced: REDUCED }); api.hud = ghud; } catch { ghud = null; } }
    const ro = new ResizeObserver(() => { const w0 = stageW, h0 = stageH; stageW = stage.clientWidth; stageH = stage.clientHeight; fit(); if (ghud && ghud.baked && (w0 !== stageW || h0 !== stageH)) hudBake(); else if (!ghud) scoreBoxNow(); });
    ro.observe(stage); sig.signal.addEventListener('abort', () => ro.disconnect());
    stageW = stage.clientWidth; stageH = stage.clientHeight; fit();
    // the look first (the sun's answer, a moment at most), then ITS pictures
    if (!forcedLook && OWN_LOOK) { try { sunUp = await Promise.race([sunUpNow(Date.now()), new Promise(r => setTimeout(() => r(sunUp), 1500))]); } catch { /* the phone's own clock */ } }
    lookNow = wantLook(); if (OWN_LOOK) document.body.dataset.look = lookNow; el.dataset.look = lookNow;
    api.warmed = await view.warm(lookNow);
    if (gone) return false;
    view.setLook(lookNow);
    begin();
    // THE WARM FRAMES: every pass drawn twice before the first drive (the programs compile + link in the first, the GPU has them by the second)
    D[DRAWN.t] = 0; D[DRAWN.dt] = 1 / 60;
    fit(); view.title(1); N[TITLE_A] = 1; view.prime(true, K.idx);
    view.frame(D);
    if (await nextFrame()) return false;
    view.frame(D);
    if (await nextFrame()) return false;
    view.prime(false, K.idx);
    // P3B — THE ROAD's OTHER SET of buffers + EVERY SOFT LEVEL's targets are drawn into here, behind the opening
    view.frame(D);
    if (await nextFrame()) return false;
    view.flip(); view.frame(D);
    if (await nextFrame()) return false;
    for (let l = 0; l < 3; l++) { view.warmSoft(D, l); if (await nextFrame()) return false; }
    // P4B — THE GHOSTS' program + buffers drawn once behind the opening (a match's stage — `o.match`): nothing compiled in the count
    if (o.match) { view.ghosts(['#ffffff']); view.ghost(0, D[X], D[Y] + 8, 0, 0.01); view.frame(D); if (await nextFrame()) return false; view.ghosts(RIVALS.map(r => r.hex)); }   // (the rivals set before the warm-up kept)
    // P4B — THE GL HUD's BAKE: its fonts first (a moment at most), every piece from its source; then its program drawn once
    if (ghud) {
      if (document.fonts && document.fonts.ready) { try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]); } catch { /* the fallback font, then once more */ } }
      if (gone) return false;
      hudBake();
      // (P4D: the warm frame shows the STREAK line + a callout too — every piece's quads + pictures drawn once behind the opening)
      if (ghud.baked) { HR[HUD.on] = 1; HR[HUD.sk] = STREAK.at[2]; HR[HUD.skL] = 3; HR[HUD.skT] = 0.3; HR[HUD.pf] = 1; HR[HUD.pfT] = 0.3; HR[HUD.cg] = 0.5; HR[HUD.jA] = 1; HR[HUD.jX] = stageW / 2; ghud.frame(HR, RV, 0, stageW, stageH); HR.fill(0); HR[HUD.skT] = -1; HR[HUD.pfT] = -1; HR[HUD.gearT] = -1; HR[HUD.escT] = -1; if (await nextFrame()) return false; view.frame(D); }
    }
    if (await nextFrame()) return false;
    if (gone) return false;
    progs = view.programs();
    if (await sounds) {
      try {
        await SF.whenReady(1500);
        // P5B — THE MUSIC: the game's own song (the look's), fetched in the background now the title is up — the game never waits for it
        if (DRIVE) { try { DM = createDriveMusic({ eng: AE, mu: MU, set: MSET, rest: musicRest }); api.drive = DM; DM.want(lookNow || wantLook()); } catch { DM = null; } }
        snd = makeSound();
        api.snd = snd; api.sfx = SF; api.audio = AE; api.music = MU;
        // THE MUSIC by THE GAME LOOK (a page of its own — the lab, the test page: the shared music system's mood decks; the cartridge: the
        // console's station, by its MUSIC row) — it starts with the first tap (the shared unlock), under the car's sounds
        if (OWN_MUSIC && !DRIVE && MO) MO.loadMoodMusic().then(d => {
          if (!d || gone) return;
          MU.registerTracks(Object.fromEntries(Object.keys(d.songs).map(id => [`m:${id}`, id])));
          for (const md of ['day', 'late']) MU.setListProvider(`mood:${md}`, prev => { const id = MO.nextForDevice(md, prev && prev.replace(/^m:/, '')); return id ? `m:${id}` : null; });
          moodsIn = true; const l = lookNow || 'night'; MU.playMusic(musicFor(l)[0]);
        }, () => { /* silent: music is polish */ });
      } catch { snd = null; }
    }
    if (gone) return false;
    if (best) bestEl.textContent = `best ${best}`;
    warmDone = true;
    if (pendingA) { const A = pendingA; pendingA = null; adoptMatch(A); }
    if (pendingW) { const w = pendingW; pendingW = ''; api.watch(w); }
    else if (!matchT0) { setState('ready'); hint.hidden = false; }
    fit();
    if ((botName || PLAY) && !MATCH) start();   // (a test ghost starts a SOLO run on its own; a match's run is the adopt's)
    raf = requestAnimationFrame(frame); frameAt = performance.now(); wakeOn(document.visibilityState !== 'hidden');
    return true;
  })();
  return api;
}
