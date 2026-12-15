// THE BOUNCER — THE LAB (B1 — /bouncer-lab; docs/bouncer.md "THE LAB"): OPEN, unlisted (noindex, linked from nowhere), ZERO SERVER CALLS —
// no Firebase, no /api: a run lives on this phone and is gone with the tab (this browser keeps: the best score, "don't show again").
// At the REAL layout of an upright phone, NIGHT ONLY. Is working the door FUN? — or nothing else gets built.
//   THE GUESTS  (B2a) are RENDERED sprites: the pack (sprites.js — /assets/bouncer/, static files) loads before the first card
//               ("LOADING THE GUESTS…"); HANDS NIGHT (two atlases a guest) + JACKET NIGHT (the outfits) fetch their own when they
//               come up. A load that fails says so
//               and the grey boxes play instead. `?grey` = B1's grey-box view as it was · `?read` = THE READABILITY TEST (lab-read.js).
//   THE INPUT   (THE PACKAGE, PART 1) a TAP on the LEFT half = TURN AWAY · the RIGHT half = LET IN — or a SWIPE: LEFT = TURN AWAY,
//               RIGHT = LET IN (the same sides): the guest follows the finger a little and leans; past a quarter of the width (or on
//               a fast flick) the call commits, short of it the guest springs back. Pointer events, never click; ← / → on a keyboard.
//               A call is on the party AT THE ROPE (B2a-FIX 2): one made while they walk up in plain view WAITS for the rope; one
//               made while the line still clears (a double tap), in a rule's beat or a miss is dropped; a swipe that STARTS in a beat
//               / a pause does nothing. One gesture = at most ONE call.
//   THE SCREEN  the HUD (score · STREAK ×n + its meter · THE SHIFT CLOCK top centre + its +1 / +2 / −5 · three strike marks · the
//               level) · the RULE SIGN · the line · the rope · the two halves · BANNED TONIGHT (THE TROUBLEMAKER'S CARD: up until
//               the player taps GOT HIM — at least 1.5 s; the clock and the line start only after the tap) · A RULE'S BEAT (the new rule
//               big in the middle, 1.5 s) · THE MISS (1.5 s) · the cards: HOW TO PLAY (once) · TONIGHT · the end.
//   THE PANEL   (the LAB tab, top-left — closed by default) THE FEEL METER: fps, frame p95 / p99, frames over 20 ms, PRESS → DRAWN
//               (the page's own stopwatch + from the touch's own stamp) · tonight · the switches · THE REPLAY LINE (a run as ONE string:
//               checked against the live run after every run; paste one to watch it played back).
//   SWITCHES    ?seed=N · ?house=plain|pairs|double|same|dark|flip|vip|decoy · ?family=head|hands|jacket|wrist · ?layer=1…5 (jump up
//               the line) · ?speed=<percent> · ?clock=1 (B4's match clock) · ?bot=ace|sharp|decent|casual|rookie (a bot works the door —
//               the tests' + the speed check's player) · ?auto=1 (no cards: straight in, again after every end) · ?how=1 · ?panel=1 · ?dpr=N
//               · ?grey (the grey boxes) · ?read (THE READABILITY TEST; its own ?ms=)
import { h } from '../../ui/dom.js';
import { createRun, resetRun, tick, replay, resultOf, logOf, isOver, canCall, tuneOf, packLog, unpackLog, multOf, clearOf,
  MODE_CLOCK, MODE_COUNT, PH_WALK, PH_WAIT, EV_RIGHT, EV_WRONG, EV_TIME, EV_NEXT, EV_BEAT, EV_RULE, EV_OVER, EV_START, END_CLOCK } from './engine.js';
import { createNight, resetNight, ensureSched, ruleWords, ruleB, ruleBW, ruleSame, traitOf, mainItem, explain, LM, F_PAIR, F_BAN_M, F_BAN_SH, FAMILIES, HOUSES, WEATHERS, WHY_VIP, WHY_BANNED } from './night.js';
import { TUNE, TICK_HZ, TRAITS, PROPS, IN_NONE, IN_AWAY, IN_LET, P_CAP, P_VIP } from './tuning.js';
import { createBot, resetBot, botInput, SKILLS } from './bot.js';
import { createView } from './view.js';
import { createGreyView, drawFigure, ICON } from './view-grey.js';
import { createPack, loadPack, packReady, packInfo, NEED_HANDS, NEED_JACKET } from './sprites.js';
import { startRead } from './lab-read.js';
import { BOUNCER_CREDITS } from './credits.js';
// THE SOUND (THE PACKAGE, PART 1): the SITE's audio engine (the unlock at the first touch, THE SOUND TABLE, the one mute) + the game's
// own player on it (sfx.js) + what a tick makes sound (sound.js — pure). Plain imports (a lazy one would ask /api/time: THE SKEW WRAPPER).
import * as AE from '../../audio/engine.js';
import { wireSoundButton } from '../../audio/sound-state.js';
import { createSound } from './sfx.js';
import { createCues, resetCues, cueTick, createAmbience, resetAmbience, ambienceTick, SHOTS, M_OFF, M_CARD, M_RUN, M_END } from './sound.js';

const TICK_MS = 1000 / TICK_HZ;
const q = new URLSearchParams(location.search);
// THE DOOR STAYS SHUT (SIDEWAYS's + HIGH RISE's test pages' rule): ZERO SERVER CALLS. The page now runs the site's shared audio engine,
// and that module may call the server from wherever it runs (it COUNTS a leave once, site-wide — one anonymous beacon to the log; it
// reports a cut on a link that says &debug=1): on THIS page every request to the server stops here, before it leaves the phone — and
// the debug flag is dropped from the address before the engine is ever asked for anything.
if (q.has('debug')) { try { q.delete('debug'); history.replaceState(null, '', `${location.pathname}${q.toString() ? `?${q}` : ''}`); } catch { /* fine */ } }
const toServer = u => { try { return new URL(String((u && u.url) || u), location.href).pathname.startsWith('/api/'); } catch { return false; } };
const pageFetch = window.fetch.bind(window), pageBeacon = navigator.sendBeacon ? navigator.sendBeacon.bind(navigator) : null;
window.fetch = (u, o) => (toServer(u) ? Promise.reject(new TypeError('this page never calls the server')) : pageFetch(u, o));
if (pageBeacon) navigator.sendBeacon = (u, d) => (toServer(u) ? true : pageBeacon(u, d));
const int = (k, d) => { const v = q.get(k); return v != null && /^\d{1,9}$/.test(v) ? Number(v) : d; };
const app = document.getElementById('app');

// ---- the switches
const fixedSeed = q.get('seed') != null && /^\d{1,9}$/.test(q.get('seed'));
let seed = fixedSeed ? Number(q.get('seed')) : 1 + Math.floor(Math.random() * 999999);   // (the lab picks a night — never the engine)
const house = HOUSES.findIndex(x => x.id === q.get('house')), family = FAMILIES.findIndex(x => x.id === q.get('family'));
const layer = Math.min(5, Math.max(1, int('layer', 1))), speedPct = Math.min(400, Math.max(25, int('speed', 100)));
const mode = q.get('clock') === '1' ? MODE_CLOCK : MODE_COUNT;
const botName = SKILLS[q.get('bot')] ? q.get('bot') : '', auto = q.get('auto') === '1';
const GREY = q.has('grey'), READ = q.has('read');
const HOW_KEY = 'bn:how:off', BEST_KEY = 'bn:lab:best';
let best = 0, howOff = false;
try { best = Number(localStorage.getItem(BEST_KEY)) || 0; howOff = localStorage.getItem(HOW_KEY) === '1'; } catch { /* private mode */ }

/** THE LAB's JUMP: where a layer starts on THIS night's schedule (1 the start · 2 the first FLIPPED sign · 3 the first combined sign · 4 pairs · 5 late) */
const scratch = createNight();
function fromOf(s) {
  if (layer === 1) return 0;
  resetNight(scratch, s, TUNE, { family, house }); ensureSched(scratch, 200);
  if (layer === 2) { let f = 1; while (f < scratch.sn - 1 && !scratch.sFlip[f]) f++; return Math.max(0, scratch.sAt[f] - 2); }
  let c = 0; while (c < scratch.sn - 1 && (ruleSame(scratch.sRule[c]) || ruleB(scratch.sRule[c]) < 0)) c++;
  if (layer === 3) return Math.max(0, scratch.sAt[c] - 2);
  if (layer === 4) return Math.max(TUNE.pairsFrom, scratch.sAt[c] + 3);
  return 130;
}
let T = TUNE, conf = {};
function confOf(s) { T = tuneOf({ from: fromOf(s), speedPct }); conf = { T, mode, family, house }; }

// ---- the page
const signC = h('canvas.bn-sign-c'), signW = h('b.bn-sign-w', ''), signW2 = h('span.bn-sign-w2', ''), signM = h('span.bn-sign-m', '');
const sign = h('div.bn-sign', h('span.bn-sign-h', 'TONIGHT AT THE DOOR'), signM, signC, signW, signW2, h('span.bn-sign-d', h('b', 'THE SIGN IS DARK'), h('span', 'the last rule still counts')));
const halfA = h('div.bn-half.bn-away', h('span.bn-ghost'), h('span.bn-lab', 'TURN AWAY')), halfL = h('div.bn-half.bn-let', h('span.bn-ghost'), h('span.bn-lab', 'LET IN'));
// (THE PACKAGE, PART 1: a troublemaker LET IN — the miss card shows THEIR PICTURE, as the start did, beside BANNED TONIGHT)
const buzzT = h('b.bn-buzz-t', ''), buzzW = h('span.bn-buzz-w', ''), buzzPic = h('canvas.bn-buzz-pic', { width: 168, height: 168, hidden: true }), buzz = h('div.bn-buzz', h('div.bn-buzz-box', buzzPic, h('div.bn-buzz-words', buzzT, buzzW)));
const banW = h('div.bn-banned-ws'), banBar = h('i'), pairEl = h('span.bn-pair', { hidden: true }, 'A PAIR: BOTH MUST PASS');
// THE TROUBLEMAKER'S CARD (THE PACKAGE, PART 1 — the owner: "the troublemaker disappears too quick at the start"): BANNED TONIGHT with
// their picture BIG, until the player taps GOT HIM — the button comes after GOT_MS (a thin bar counts it in: look first); the clock and
// the line start only after the tap. Still a pure memory test after that: no reminder during the night.
const GOT_MS = 1500;
// (the button's SLOT is there from the first frame — the bar counts the 1.5 s in INSIDE it, then the button takes its place: the card
//  never jumps, and the bar reads as "the button is coming", not "this card is about to leave" — the review's round 1)
const banGo = h('button.final-bar.bn-got', { type: 'button', hidden: true }, h('span.final-bar-t', 'GOT HIM')), banWait = h('span.bn-got-wait', 'LOOK AT THEM…');
const banned = h('div.bn-banned', { hidden: true }, h('b.bn-banned-t', 'BANNED TONIGHT'), h('div.bn-banned-foot', banW, h('span.bn-banned-s', 'REMEMBER — ALWAYS TURN THEM AWAY'), h('div.bn-got-slot', h('div.bn-banned-bar', banWait, banBar), banGo)));
// A RULE'S BEAT (B2a-FIX 2): the line empty, the sign dark, THE NEW RULE big in the middle of the screen (its icons + its words; FLIPPED
// when it turns the last one round), 1.5 s, no tap counts; then the sign lights with it and the next guest walks up
const beatC = h('canvas.bn-beat-c'), beatH = h('span.bn-beat-h', 'NEW RULE'), beatW = h('b.bn-beat-w', ''), beatW2 = h('span.bn-beat-w2', ''), beatF = h('b.bn-beat-f', { hidden: true }, 'FLIPPED');
const beatWas = h('span.bn-beat-was', { hidden: true }, '');
const beatEl = h('div.bn-beat', { hidden: true, role: 'status' }, h('div.bn-beat-box', beatH, beatF, beatWas, beatC, beatW, beatW2));
const stage = h('div.bn-stage', h('div.bn-foot'), halfA, halfL, pairEl, sign, banned, beatEl, buzz);
const scoreEl = h('b.bn-score', '0'), multEl = h('span.bn-mult', '×1'), meterI = h('i'), strikeEls = [h('span.bn-strike'), h('span.bn-strike'), h('span.bn-strike')], speedT = h('span', 'LEVEL 1');
const strikesEl = h('div.bn-strikes', { role: 'img', 'aria-label': '0 of 3 strikes used' }, strikeEls);
// THE SHIFT CLOCK (B2a-FIX 2): a big number top centre (whole seconds — it runs only while a guest stands at the rope); under 10 s it
// pulses red; a right call flashes +1 / +2 green, a wrong call −5 red beside it (the SIGN says it, never the colour alone). No pill.
const clockN = h('b.bn-clock-n', '60'), clockD = h('span.bn-clock-d', ''), clockEl = h('div.bn-clock', { role: 'timer', 'aria-label': '60 seconds left' }, clockN, clockD, h('span.bn-clock-k', 'SECS'));
const hud = h('div.bn-hud',
  h('div.bn-hud-l', scoreEl, h('div.bn-streak', h('span', 'STREAK'), multEl, h('div.bn-meter', meterI))),
  clockEl,
  h('div.bn-hud-r', strikesEl, h('div.bn-speed', speedT)));
const bar = label => h('button.final-bar', { type: 'button' }, h('span.final-bar-t', label));
// HOW TO PLAY (before the first-ever run; OK + "Don't show again", kept on this device)
const pic = () => h('canvas.bn-how-pic', { width: 128, height: 128 });
const picSign = pic(), picVip = pic(), picBan = pic();
const howBox = h('input', { type: 'checkbox', id: 'bn-how-off' }), howOk = bar('OK');
const howRow = (p, b, s) => h('div.bn-how-row', p, h('div', h('b', b), h('span.bn-how-s', s)));
const howCard = h('div.bn-card.bn-how', { hidden: true }, h('h2.bn-card-h', 'HOW TO PLAY'),
  howRow(h('div.bn-how-pic.bn-how-halves', h('span', '✕'), h('span', '✓')), 'TAP A HALF — OR SWIPE', 'Left = TURN AWAY. Right = LET IN.'),
  howRow(picSign, 'THE SIGN IS THE RULE', 'It keeps changing. Read it first.'),
  howRow(picVip, 'THE GOLD STAR', 'A VIP always gets in, whatever the sign says.'),
  howRow(picBan, 'REMEMBER THE TROUBLEMAKER', 'Shown once, at the start. Always turn them away.'),
  h('p.bn-how-foot', 'THE CLOCK: 60 s. It runs while a guest waits at the rope. Right call +1 s (a pair +2 s). Wrong call: a STRIKE and −5 s.'),
  h('p.bn-how-foot', '3 STRIKES, or the clock at 0, end the night.'),
  h('p.bn-how-foot.bn-how-pair', 'Two at the rope together? BOTH must pass.'),
  h('label.bn-how-skip', { for: 'bn-how-off' }, howBox, 'Don’t show again'), howOk);
// TONIGHT (before every run: the weather, the props the rules read, THE HOUSE RULE)
const nWeather = h('span.bn-night-v', ''), nFamily = h('span.bn-night-v', ''), nProps = h('span.bn-night-s', ''), nHouse = h('span.bn-night-v', ''), nLine = h('span.bn-night-s', ''), nMark = h('span.bn-night-mark', ''), nGo = bar('OPEN THE DOOR');
const nNote = h('p.bn-night-note', { hidden: true }, '✕ The guests did not load — the grey boxes play tonight.');
// (WRISTBAND NIGHT: where to look — the reviewer, round 3: a lowered wrist behind a post "I can't confirm there's no band")
const nWrist = h('p.bn-night-s.bn-night-wrist', { hidden: true }, 'Every guest shows you the RAISED wrist — a band is always worn there.');
const nightCard = h('div.bn-card.bn-night', { hidden: true }, h('h2.bn-card-h', 'TONIGHT'),
  h('div.bn-night-row', h('span.bn-night-k', 'THE WEATHER'), nWeather),
  h('div.bn-night-row', h('span.bn-night-k', 'TONIGHT’S RULES ARE ABOUT'), nFamily, nProps, nWrist),
  h('div.bn-night-house', h('span.bn-night-k', 'THE HOUSE RULE'), h('span.bn-night-v', nMark, nHouse), nLine), nNote, nGo);
// LOADING THE GUESTS (before the first card; again when HANDS NIGHT needs its own atlases): a line + a thin bar
const loadI = h('i'), loadS = h('span.bn-load-s', ''), loadEl = h('div.bn-load', { hidden: true, role: 'status' }, h('b.bn-load-t', 'LOADING THE GUESTS…'), h('div.bn-load-bar', loadI), loadS);
// the end
const eNum = h('b.bn-end-num', '0'), eIn = h('b', '0'), eOut = h('b', '0'), eBest = h('b', '0'), eTime = h('b', '0'), eTop = h('b', '0'), eCause = h('p.bn-end-cause', ''), eWhy = h('p.bn-end-cause.bn-end-why', ''), eGo = bar('PLAY AGAIN');
const eHead = h('h2.bn-card-h', 'THREE STRIKES');
const endCard = h('div.bn-card.bn-end', { hidden: true }, eHead, eNum, h('span.bn-end-cap', 'SCORE'),
  h('div.bn-end-rows', 'Guests let in', eIn, 'Turned away', eOut, 'Best streak', eBest, 'The night lasted', eTime, 'Your best score', eTop), eCause, eWhy, eGo);
const shade = h('div.bn-shade', { hidden: true });
// THE LAB tab + THE PANEL
const tab = h('button.bn-tab', { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'bn-panel' }, h('span', 'LAB'));
// THE SOUND BUTTON, top right (the site's own three-way one — sound on → the music off → all off: THE ONE MUTE, kept on this device)
const sndBtn = h('button.music-btn.bn-snd', { type: 'button' }), sndTap = wireSoundButton(sndBtn), mSound = h('p.bn-line-p.bn-sound');
const mFps = h('p.bn-line-p'), mPress = h('p.bn-line-p'), mNight = h('p.bn-line-p'), mPack = h('p.bn-line-p.bn-pack'), mReplay = h('p.bn-line-p.bn-replay', 'THE REPLAY LINE: after a run'), lineOut = h('p.bn-line-p', '');
const lineIn = h('textarea.bn-line-in', { rows: 2, placeholder: 'paste a replay line (bn1.…)', spellcheck: false, autocapitalize: 'off', autocomplete: 'off' }), lineGo = h('button.bn-go', { type: 'button' }, 'PLAY THIS LINE BACK');
const link = (label, params) => {
  const u = new URLSearchParams(location.search);
  let on = true;
  for (const [k, v] of Object.entries(params)) { if ((q.get(k) ?? null) !== (v == null ? null : String(v))) on = false; if (v == null) u.delete(k); else u.set(k, v); }
  u.set('panel', '1');
  return h(`a.bn-sw${on ? '.is-on' : ''}`, { href: `?${u}`, 'aria-current': on ? 'true' : null }, on ? `● ${label}` : label);   // (ON = a mark + its frame, never the colour alone)
};
const switches = h('div.bn-sws',
  h('span.bn-sw-h', 'SEED'), link('a new night each run', { seed: null }), link('keep this night', { seed: String(seed) }),
  h('span.bn-sw-h', 'FORCE A HOUSE RULE'), link('the night’s own', { house: null }), ...HOUSES.map(x => link(x.id === 'plain' ? 'none' : x.name.toLowerCase(), { house: x.id })),
  h('span.bn-sw-h', 'FORCE A PROP FAMILY'), link('the night’s own', { family: null }), ...FAMILIES.map(x => link(x.id, { family: x.id })),
  h('span.bn-sw-h', 'JUMP TO A RULE LAYER'), link('1 simple', { layer: null }), link('2 flips', { layer: 2 }), link('3 combined', { layer: 3 }), link('4 pairs', { layer: 4 }), link('5 late', { layer: 5 }),
  h('span.bn-sw-h', `SPEED × (${speedPct} %)`), link('75', { speed: 75 }), link('100', { speed: null }), link('125', { speed: 125 }), link('150', { speed: 150 }),
  h('span.bn-sw-h', 'THE CLOCK'), link('the guests judged (the daily)', { clock: null }), link('the match clock (B4)', { clock: 1 }),
  h('span.bn-sw-h', 'A BOT AT THE DOOR'), link('off', { bot: null }), ...Object.keys(SKILLS).map(k => link(k, { bot: k })),
  h('span.bn-sw-h', 'HOW TO PLAY'), link('show the card', { how: 1 }),
  h('span.bn-sw-h', 'THE GUESTS'), link('the rendered guests', { grey: null }), link('the grey boxes (B1)', { grey: 1 }), link('THE READABILITY TEST', { read: 1 }),
);
// THE ART'S CREDITS (CC BY: the credit is ON the page — the lab has no ☰; the same lines as ☰ → CREDITS, credits.js). Plain text: the
// page links to nothing but its own switches.
const credits = h('div.bn-credits', h('h3.bn-panel-h', 'THE ART + THE SOUND — CREDITS'), BOUNCER_CREDITS.map(c => h('p.bn-line-p', `${c.title} — ${c.by} — ${c.licence} — ${c.link}`)));
const panel = h('div.bn-panel', { id: 'bn-panel', hidden: true }, h('h3.bn-panel-h', 'THE FEEL METER'), mFps, mPress, mNight, mPack, mSound, h('h3.bn-panel-h', 'THE REPLAY LINE'), mReplay, lineOut, lineIn, lineGo, switches, credits);

// ---- the run. THE VIEW: the rendered guests (their pack loads first) — or B1's grey boxes (`?grey`, or a pack that did not load)
const R = createRun(), pack = createPack();
let view = null, packFail = '';
// THE SOUND: the player (null = no audio here: the game plays the same silent) · the run's cues · the street's own clock
let snd = null;
const CU = createCues(), AM = createAmbience();
const MODE_OF = { how: M_CARD, night: M_CARD, load: M_CARD, ban: M_CARD, run: M_RUN, ghost: M_RUN, end: M_END };
let state = 'boot', bot = null, raf = 0, frameNo = 0, pairUp = false, held = -1, lastDark = -1, lastWhy = '', lastStrike = '', missRule = -1, ghost = null, gAt = 0, paused = false, clockShown = -1, clockLow = false, multShown = 0, banAt = 0, banReady = false, swipes = 0;
// (ZERO GARBAGE IN PLAY: the clocks are floats that change every frame — in a typed array, never a variable a closure holds)
const NUM = new Float64Array(5), ACC = 0, LAST = 1, PANEL_AT = 2, HELD = 3;   // (HELD = the ms the picture has stood still under a hold: the view's clock leaves them out)
// THE PRESS QUEUE: every tap queued in order as its event lands; a tick takes the head once the door takes calls
const Q = new Int8Array(8); let qH = 0, qN = 0;
// THE FEEL METER (buffers made once)
const FR = 600, ft = new Float32Array(FR), sorted = new Float32Array(FR), PR = 64, prMs = new Float32Array(PR), prEv = new Float32Array(PR), prFr = new Float32Array(PR), prSort = new Float32Array(PR);
const meter = { n: 0, spikes: 0, pn: 0, fps: 0, p95: 0, p99: 0, pressP50: 0, pressP95: 0, evP50: 0, evP95: 0, frP50: 0, frP95: 0 };
const PRESS = new Float64Array(4), P_AT = 0, P_EV = 1, P_FRAME = 2; let pPending = 0, pTook = 0;
function pctOf(src, n, into, p) { if (!n) return 0; for (let i = 0; i < n; i++) into[i] = src[i]; const a = into.subarray(0, n); a.sort(); return a[Math.min(n - 1, Math.floor(n * p))]; }
function readMeter() {
  const n = Math.min(meter.n, FR);
  let sum = 0; for (let i = 0; i < n; i++) sum += ft[i];
  meter.fps = sum ? 1000 * n / sum : 0; meter.p95 = pctOf(ft, n, sorted, 0.95); meter.p99 = pctOf(ft, n, sorted, 0.99);
  const pn = Math.min(meter.pn, PR);
  meter.pressP50 = pctOf(prMs, pn, prSort, 0.5); meter.pressP95 = pctOf(prMs, pn, prSort, 0.95); meter.evP50 = pctOf(prEv, pn, prSort, 0.5); meter.evP95 = pctOf(prEv, pn, prSort, 0.95); meter.frP50 = pctOf(prFr, pn, prSort, 0.5); meter.frP95 = pctOf(prFr, pn, prSort, 0.95);
  return meter;
}
const traitWords = t => [0, 1, 2].filter(a => traitOf(t, a)).map(a => TRAITS[a][traitOf(t, a) - 1]).join(' + ');
function paintPanel() {
  const m = readMeter(), i = view.info(), N = R.N;
  mFps.textContent = `fps ${m.fps.toFixed(1)} · frame p95 ${m.p95.toFixed(1)} · p99 ${m.p99.toFixed(1)} ms · over 20 ms: ${m.spikes} this run · ${i.w} × ${i.h} @${i.dpr}`;
  mPress.textContent = m.pn ? `PRESS → DRAWN  p50 ${m.frP50} fr / ${m.pressP50.toFixed(0)} ms · p95 ${m.frP95} fr / ${m.pressP95.toFixed(0)} ms (${Math.min(m.pn, PR)} taps) · from the touch's own stamp: p50 ${m.evP50.toFixed(0)} · p95 ${m.evP95.toFixed(0)} ms` : 'PRESS → DRAWN  (tap a half in a run: it is timed)';
  mNight.textContent = `seed ${seed}${fixedSeed ? ' (?seed=)' : ''} · ${WEATHERS[N.weather]} · ${FAMILIES[N.family].name} · ${HOUSES[N.house].name}${N.clash ? ' (a CLASH — the lab only: the table never makes this night)' : ''} · banned: ${[...N.banT].slice(0, N.nban).map(traitWords).join(' / ')} at guest ${[...N.banAt].filter(x => x >= 0).join(', ')} · speed ${T.speedPct} %${T.from ? ` · from guest ${T.from}` : ''}${mode ? ' · THE MATCH CLOCK' : ''}${botName ? ` · bot: ${botName}` : ''}`;
  mPack.textContent = packWords();
  mSound.textContent = soundWords();
}
/** THE SOUND in words: can it sound, what is decoded, the door (the music's streak level) */
function soundWords() {
  if (!snd) return 'SOUND: none (no audio here — the game plays the same silent)';
  const st = snd.state(), on = st.loops.filter(l => l.on).map(l => l.id), mu = st.loops[4];
  return `SOUND: ${st.unlocked ? 'ON' : st.hushed ? 'OFF (the site’s sound is off)' : 'waiting for the first tap'} · ${AE.soundNow().name} · ${st.decoded} sounds decoded (${st.decodedMb} MB)${st.fails ? ` · ${st.fails} failed` : ''} · beds: ${on.length ? on.join(' ') : 'none'} · the door: ×${st.level + 1}${mu.on ? ` (${mu.hz} Hz × ${mu.to.toFixed(2)})` : ' (no music)'} · ${st.played} played, ${CU.total} asked`;
}
/** THE GUESTS' PACK in words: how many are in, the first load's size + time, what is in now */
function packWords() {
  if (GREY) return 'THE GUESTS: the grey boxes (?grey) — no pack loaded';
  if (packFail) return `THE GUESTS: ✕ the pack did not load (${packFail}) — the grey boxes play instead`;
  const p = packInfo(pack), mb = v => (v / 1048576).toFixed(2);
  if (p.state !== 'ready') return `THE GUESTS: loading — ${p.files} files · ${mb(p.bytes)} MB`;
  return `THE GUESTS: ${p.guests.length} of 7 in the pack${p.missing.length ? ` (not in it: ${p.missing.join(', ')} — played by the next one who is)` : ''} · the first load: ${p.firstFiles} files · ${mb(p.firstBytes)} MB · ${p.firstMs} ms · in now: ${p.files} files · ${mb(p.bytes)} MB (≈ ${p.decodedMB} MB decoded)${p.hands ? ' · with HANDS NIGHT’s atlases' : ''}${p.jacket ? ` · with JACKET NIGHT’s outfits (${p.outfits.length ? p.outfits.join(', ') : 'none packed yet'})` : ''}${p.tints.length ? ` · tinted copies: ${p.tints.join(', ')}` : ''} · the front: ${p.front.street ? 'the street' : 'drawn street'} · ${p.front.door ? 'the doorway' : 'no doorway'} · ${p.front.rope ? `the rope (${p.front.rope} frames)` : 'drawn rope'}`;
}

// ---- the sign
/** the main prop of the guest before the one at the front (SAME AS LAST's sign shows it) */
const lastProp = () => (R.i > 0 ? mainItem(R.N, R.N.gP0[(R.i - 1) & LM]) : -1);
function paintSign() {
  const rule = R.rule, words = ruleWords(rule), two = / GET IN$/.test(words) && !ruleSame(rule);
  const main = two ? words.replace(/ GET IN$/, '') : words;
  // (a NO rule's second line says what it means for everybody else — the reviewer: NO BALL CAPS "silently flips the call for everyone
  //  without a hat"; ONLY …'s says GET IN)
  signW.textContent = main; signW2.textContent = two ? 'GET IN' : ruleSame(rule) ? '' : 'EVERYONE ELSE GETS IN';
  signW.classList.toggle('is-long', main.length > 19 && main.length <= 25); signW.classList.toggle('is-longer', main.length > 25);
  view.sign(rule, lastProp());
}
function hudAll() {
  scoreEl.textContent = String(R.score);
  const m = multOf(T, R.streak), lo = m === 1 ? 0 : m === 2 ? T.streak2 : m === 3 ? T.streak3 : T.streak4, hi = m === 1 ? T.streak2 : m === 2 ? T.streak3 : T.streak4;
  multEl.textContent = `×${m}`;
  // THE STREAK YOU FEEL: the HUD's ×n takes the rope's colour for its level, and jumps as a level is reached
  if (m !== multShown) { hud.dataset.lv = String(m); if (m > multShown && multShown > 0) flip(multEl); multShown = m; }
  meterI.style.transform = `scaleX(${m >= 4 ? 1 : Math.min(1, (R.streak - lo) / (hi - lo))})`;
  for (let k = 0; k < 3; k++) strikeEls[k].classList.toggle('is-on', k < R.strikes);
  strikesEl.setAttribute('aria-label', `${R.strikes} of 3 strikes used`);
  hudSpeed(); hudClock();
}
/** the level (THE SPEED TIER: it raises the points — B2a-FIX 2, never the time a guest gets) */
function hudSpeed() { speedT.textContent = `LEVEL ${R.tier}`; }
/** THE SHIFT CLOCK: whole seconds (up), written only when the number changes; under 10 s it pulses red */
function hudClock() {
  const sec = Math.ceil(R.clk / TICK_HZ);
  if (sec === clockShown) return;
  clockShown = sec; clockN.textContent = String(sec); clockEl.setAttribute('aria-label', `${sec} seconds left`);
  const low = sec < 10; if (low !== clockLow) { clockLow = low; clockEl.classList.toggle('is-low', low); }
}
/** +1 / +2 (green) · −5 (red) beside the clock — the animation restarts on every call */
function flashClock(d) {
  if (!d) return;
  clockD.textContent = d > 0 ? `+${Math.round(d / TICK_HZ)}` : `−${Math.round(-d / TICK_HZ)}`;
  clockD.classList.toggle('is-bad', d < 0); flip(clockD);
}
const flip = el => { el.dataset.k = el.dataset.k === 'a' ? 'b' : 'a'; };

function begin() {
  confOf(seed);
  resetRun(R, seed, conf);
  bot = botName ? createBot(botName, seed) : null; if (bot) resetBot(bot, seed);
  NUM[ACC] = 0; NUM[LAST] = 0; NUM[HELD] = 0; qN = 0; qH = 0; held = -1; lastDark = -1; lastWhy = ''; lastStrike = ''; pPending = 0; meter.n = 0; meter.spikes = 0; clockShown = -1; multShown = 0;
  resetCues(CU); if (snd) snd.night(R.N.weather);
  view.night(R.N);
  signM.textContent = R.N.house ? HOUSES[R.N.house].mark : ''; signM.title = HOUSES[R.N.house].name;
  sign.classList.remove('is-beat', 'is-lit', 'is-dark', 'is-wait'); beatEl.hidden = true; clockD.textContent = '';
  paintSign(); hudAll();
}
// ---- THE GUESTS are in before a night shows
/** tonight's night, before it shows (its prop family says what the pack must hold) */
function peek() { confOf(seed); resetRun(R, seed, conf); }
/** run `then` once the pack holds what R's night needs — at once when it does; else LOADING THE GUESTS…, then `then` (a failed load: the grey boxes) */
function withPack(then) {
  // (HANDS NIGHT: the both-arms frames + the hand things · JACKET NIGHT: the outfits — a night's own atlases load when it comes up)
  const fam = FAMILIES[R.N.family].id, need = fam === 'hands' ? NEED_HANDS : fam === 'jacket' ? NEED_JACKET : 0;
  if (view.kind !== 'sprite' || packReady(pack, need)) { then(); return; }
  setState('load'); paintLoad();
  loadPack(pack, need).then(() => { relayout(); view.night(R.N); then(); }, () => { greyNow(); then(); });
}
function paintLoad() {
  loadI.style.transform = `scaleX(${pack.files ? Math.min(1, pack.done / pack.files) : 0})`;
  loadS.textContent = pack.files ? `${pack.done} of ${pack.files} files · ${(pack.bytes / 1048576).toFixed(1)} MB` : '';
}
/** the pack did not load: say so (TONIGHT's card + the panel) and play with B1's grey boxes */
function greyNow() {
  packFail = pack.error || 'no answer';
  view.destroy(); view = createGreyView(stage, signC, { dpr: int('dpr', 2) });
  view.night(R.N); relayout();
  nNote.hidden = false;
}
function showNight() { peek(); withPack(showNightNow); }
function showNightNow() {
  begin();
  const N = R.N, F = FAMILIES[N.family];
  nWeather.textContent = WEATHERS[N.weather]; nFamily.textContent = F.name;
  nProps.textContent = [...F.main, ...F.side].map(p => PROPS[p].many.toLowerCase()).join(' · ');
  nHouse.textContent = HOUSES[N.house].name; nLine.textContent = HOUSES[N.house].line; nMark.textContent = HOUSES[N.house].mark;
  nWrist.hidden = F.id !== 'wrist';
  setState('night');
}
function start() {
  // the troublemaker's two traits, under THEIR figure (two of them: a column each, a trait a line)
  const two = R.N.nban === 2;
  banW.classList.toggle('is-two', two);
  banW.replaceChildren(...[...R.N.banT].slice(0, R.N.nban).map(t => { const w = traitWords(t).split(' + '); return two ? h('span.bn-banned-w', w[0], ' +', h('br'), w[1]) : h('span.bn-banned-w', w.join(' + ')); }));
  sign.classList.add('is-wait');   // (the sign waits, dimmed, while the troublemaker is up: one thing to look at)
  resetCues(CU);
  if (R.N.nban === 0) { go(); return; }
  // THE TROUBLEMAKER'S CARD: up until GOT HIM (the button after GOT_MS — a bot, a played-back line and ?auto tap it themselves then)
  banGo.firstChild.textContent = two ? 'GOT THEM' : 'GOT HIM'; banGo.hidden = true; banReady = false; banAt = performance.now();
  banned.style.setProperty('--bn-intro', `${(GOT_MS / 1000).toFixed(2)}s`);
  banBar.parentNode.hidden = false; banBar.style.animation = 'none'; void banBar.offsetWidth; banBar.style.animation = '';
  banned.hidden = false;
  setState('ban');
}
/** GOT HIM: the card goes, the run starts — the clock and the line only now (the engine's first tick) */
function gotHim() {
  if (state !== 'ban' || !banReady) return;
  go();
}
function go() {
  banned.hidden = true;
  resetAmbience(AM, seed, R.N.weather, performance.now());
  NUM[ACC] = 0; NUM[LAST] = 0;
  setState(ghost ? 'ghost' : 'run');
}
function setState(s) {
  state = s; app.dataset.state = s;
  if (snd) snd.mode(MODE_OF[s] || M_OFF);
  howCard.hidden = s !== 'how'; nightCard.hidden = s !== 'night'; endCard.hidden = s !== 'end'; loadEl.hidden = s !== 'load'; shade.hidden = !(s === 'how' || s === 'night' || s === 'end' || s === 'load');
  if (s !== 'run' && s !== 'ghost') { arm(0); if (s !== 'ban') banned.hidden = true; beatEl.hidden = true; qN = 0; buzz.classList.remove('is-on'); pairEl.hidden = true; pairUp = false; }
}
function end() {
  const r = resultOf(R), log = logOf(R), v = replay(seed, log, conf);
  const same = v.ok && v.score === r.score && v.hash === r.hash && v.endTick === r.endTick && v.guests === r.guests;
  const line = `bn1.${seed.toString(36)}.f${family < 0 ? 'x' : family}h${house < 0 ? 'x' : house}m${mode}r${T.from.toString(36)}s${T.speedPct.toString(36)}.${packLog(log)}`;
  // (COLOUR-BLIND: the words + the mark say it, the colour only agrees)
  mReplay.textContent = same
    ? `✓ REPLAY = LIVE — seed ${seed}: ${r.score} points · ${r.guests} guests · ended at tick ${r.endTick} · ${log.length / 3} calls · hash ${r.hash.toString(16)}`
    : `✕ REPLAY ≠ LIVE — seed ${seed}: live ${r.score} / ${r.endTick} / ${r.hash.toString(16)} · replay ${v.ok ? `${v.score} / ${v.endTick} / ${v.hash.toString(16)}` : `refused (${v.why})`}`;
  mReplay.classList.toggle('is-same', same); mReplay.classList.toggle('is-diff', !same);
  lineOut.textContent = line;
  if (!same) toggle(true);
  if (!ghost && !bot && r.score > best) { best = r.score; try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* private mode */ } }
  eHead.textContent = r.cause === END_CLOCK ? 'TIME’S UP' : r.cause === 1 ? 'THREE STRIKES' : 'CLOSING TIME';
  eNum.textContent = String(r.score); eIn.textContent = String(r.lets); eOut.textContent = String(r.aways); eBest.textContent = String(r.best);
  const secs = Math.floor(r.endTick / TICK_HZ); eTime.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`; eTop.textContent = ghost || bot ? '—' : String(best);   // (a bot's / a played-back run is not yours)
  eCause.textContent = `${r.wrongs} wrong call${r.wrongs === 1 ? '' : 's'}${r.cause === END_CLOCK ? ' · the clock ran out' : ''}`; eWhy.textContent = lastStrike ? `The last strike: ${lastStrike} — ${lastWhy} (the sign said ${missRule >= 0 ? ruleWords(missRule) : '…'})` : '';
  window.__bn.last = { seed, ...r, log, same, line, ghost: !!ghost };
  window.__bn.runs++;
  ghost = null;
  setState('end');
  if (auto) { if (!fixedSeed) seed++; peek(); withPack(autoGo); }
}
function autoGo() { begin(); start(); }

// ---- what a tick did → the screen (a DOM write only when something happened)
/**
 * THE MISS CARD's words (B2a-FIX 1): what the guest HAS / HAS NOT → THE RIGHT CALL — "NO COWBOY HAT → TURN AWAY", "GREEN WRISTBAND →
 * LET IN", a pair: which guest. Never "they don't match the sign". `x` = night.js#explain's answer for the party, under the rule
 * the miss was judged by; the words are made ONCE, at the miss.
 */
function callWords(x, rule) {
  const call = x.call ? 'LET IN' : 'TURN AWAY', one = (p, has) => `${has ? '' : 'NO '}${PROPS[p].one}`;
  if (x.why === WHY_BANNED) return `BANNED TONIGHT → ${call}`;
  const who = x.g < 0 ? 'BOTH: ' : (R.N.gF[R.evG & LM] & F_PAIR) ? `${x.g ? 'RIGHT' : 'LEFT'} GUEST: ` : '';
  if (x.why === WHY_VIP && x.prop === P_VIP) return `${who === 'BOTH: ' ? '' : who}VIP STAR → ${call}`;
  if (ruleSame(rule)) return `${who}${x.call ? `SAME ${x.prop >= 0 ? PROPS[x.prop].one : 'THING'} AS LAST` : 'NOT THE SAME AS LAST'} → ${call}`;
  return `${who}${one(x.prop, x.has)}${x.prop2 >= 0 ? ` + ${one(x.prop2, x.has2)}` : ''} → ${call}`;
}
/** … and THE RING(s) on the guest: round the deciding prop — dashed where a missing one would be (the sprite view's; the grey boxes have none) */
/** A RULE'S BEAT: the new rule BIG in the middle (the sign goes dark meanwhile) — its icons, its words, FLIPPED when it turns the last one round */
function showBeat(first) {
  const rule = R.rule, words = ruleWords(rule), two = / GET IN$/.test(words) && !ruleSame(rule);
  // (a rule that was up before tonight says so — the reviewer: "NEW RULE" over the first rule coming back)
  let back = false; for (let c = 0; c < R.ci; c++) if (R.N.sRule[c] === rule) back = true;
  // (a FLIPPED sign is always a NEW RULE — "THIS RULE AGAIN" over FLIPPED read as a contradiction, the reviewer's round 2)
  beatH.textContent = first ? 'TONIGHT’S FIRST RULE' : back && !R.flip ? 'BACK AGAIN' : 'NEW RULE';
  // (every change says what it replaces — FLIPPED or not: "skateboard, no skateboard — you can't even tell"; the reviewer's round 3: do
  //  the rules stack?)
  beatWas.textContent = !first && R.ci > 0 ? `WAS: ${ruleWords(R.N.sRule[R.ci - 1])}` : ''; beatWas.hidden = !beatWas.textContent;
  beatW.textContent = two ? words.replace(/ GET IN$/, '') : words; beatW2.textContent = two ? 'GET IN' : ruleSame(rule) ? '' : 'EVERYONE ELSE GETS IN';
  clockD.textContent = '';   // (no +1 left frozen beside the clock through a beat)
  beatW.classList.toggle('is-long', beatW.textContent.length > 17);
  beatF.hidden = !R.flip;
  beatEl.hidden = false;
  if (view.signTo) view.signTo(beatC, rule, lastProp());
}
/** the pair's line — under a COMBINED rule it says what "+" means for two (B2a-FIX 2's review, round 4: a pair split one prop each read
 * as "between them they have both") */
function pairWords() { pairEl.textContent = !ruleSame(R.rule) && ruleB(R.rule) >= 0 ? 'A PAIR: EACH ONE NEEDS BOTH' : 'A PAIR: BOTH MUST PASS'; }
function ringIt(i, x) {
  if (!view.ring) return false;
  view.ring(0);
  const pair = (R.N.gF[i & LM] & F_PAIR) !== 0, who = x.g < 0 ? [0, 1] : [x.g];
  for (const g of who) {
    if (g === 1 && !pair) continue;
    if (x.why === WHY_BANNED) { view.where(i, g, -1, 0); view.ring(1, false); } else if (x.prop >= 0) { view.where(i, g, x.prop, x.has); view.ring(1, !x.has); }
  }
  // (does this party reach up to the sign — an umbrella, a balloon, a tall hat: then the card goes down over the rope, never over a prop)
  return view.top(i) < view.G.signB + 60;
}
function onTick(g, now) {
  const ev = R.ev;
  if (R.dark !== lastDark) { lastDark = R.dark; sign.classList.toggle('is-dark', R.dark === 1); }
  if (!ev) { if (R.ph === PH_WAIT) hudClock(); return; }
  if (ev & EV_START) { banned.hidden = true; sign.classList.remove('is-wait'); }
  if (ev & EV_RIGHT) { view.call(g, R.evSide, 1, now); hudAll(); flashClock(R.evClk); }
  if (ev & EV_WRONG) {
    flashClock(R.evClk);
    held = g;
    // (THE MISS CARD: its words + its ring are made HERE, once, from the rule the miss was judged by — R.rule can not change under
    //  it: the engine takes no rule change while the buzzer holds the line; a change that is due starts as the next party steps up)
    const x = explain(R.N, g, R.rule);
    lastStrike = 'WRONG CALL'; lastWhy = callWords(x, R.rule); missRule = R.rule;
    buzz.classList.toggle('is-low', ringIt(g, x));
    // (a troublemaker let in: THEIR PICTURE from the start, beside BANNED TONIGHT — "who was that?" is answered on the card)
    const isBan = x.why === WHY_BANNED && !!view.banPic;
    buzzPic.hidden = !isBan; buzz.classList.toggle('is-ban', isBan);
    if (isBan) view.banPic(buzzPic, ((R.N.gF[g & LM] & F_BAN_M) >> F_BAN_SH) - 1);
    if (view.release) view.release(now);   // (a wrong call by a swipe: the guest stays — and springs back)
    buzzT.textContent = lastStrike; buzzW.textContent = lastWhy; buzz.classList.add('is-on');   // (up for as long as the line stands: the engine's own half second)
    hudAll();
  }
  if (ev & EV_NEXT) {
    if (held >= 0) { view.gone(held, now); held = -1; buzz.classList.remove('is-on'); }
    hudSpeed(); if (ruleSame(R.rule)) view.sign(R.rule, lastProp());
    const pr = (R.N.gF[R.i & LM] & F_PAIR) !== 0 && !(ev & EV_BEAT); if (pr !== pairUp) { pairUp = pr; pairEl.hidden = !pr; if (pr) pairWords(); }
  }
  if (ev & EV_BEAT) {
    // (the line empties: the guest the buzzer held goes too — then the sign goes dark and the new rule stands BIG in the middle)
    if (held >= 0) { view.gone(held, now); held = -1; buzz.classList.remove('is-on'); }
    sign.classList.remove('is-dark', 'is-lit'); lastDark = 0; sign.classList.add('is-beat'); paintSign(); showBeat((ev & EV_START) !== 0);
    if (pairUp) { pairUp = false; pairEl.hidden = true; }
  }
  if (ev & EV_RULE) {
    beatEl.hidden = true; sign.classList.remove('is-beat'); flip(sign); sign.classList.add('is-lit'); hudSpeed();
    const pr = (R.N.gF[R.i & LM] & F_PAIR) !== 0; if (pr !== pairUp) { pairUp = pr; pairEl.hidden = !pr; if (pr) pairWords(); }
  }
  if (R.ph === PH_WAIT) hudClock();
  if (ev & (EV_OVER | EV_TIME)) { hudClock(); if (ev & EV_OVER) end(); }
}
function oneTick(now) {
  let inp = IN_NONE, mine = false;
  if (bot) inp = botInput(bot, R);
  else if (ghost) { if (gAt < ghost.length && ghost[gAt + 2] === R.t + 1) { inp = ghost[gAt + 1]; gAt += 3; } }
  else if (qN) {
    if (canCall(R)) { inp = Q[qH]; mine = true; }                                                      // (AT THE ROPE: the call)
    else if (R.ph === PH_WALK && R.walk - R.wk >= clearOf(T) + T.lock) { /* the party is walking up in plain view: the tap waits for the rope */ }
    else { qN = 0; pPending = 0; if (view.release) view.release(now); }                                // (a beat, a miss, the line still clearing: dropped — a swiped guest springs back)
  }
  const g = R.i, took = tick(R, inp);
  if (mine) { qH = (qH + 1) & 7; qN--; if (took) pTook = 1; else pPending = 0; }
  // THE SOUND of this tick (sound.js: what its events ask for — each exactly once) + the street's own odd car / thunder
  cueTick(CU, R); ambienceTick(AM, now, CU);
  if (snd) snd.take(CU);
  onTick(g, now);
  if (window.__bn.hold && window.__bn.hold(R)) paused = true;   // (the tests' + the shots' freeze: a moment held still)
}
function loop(now) {
  raf = requestAnimationFrame(loop);
  frameNo++;
  const playing = state === 'run' || state === 'ghost';
  // THE VIEW's CLOCK STANDS STILL UNDER A HOLD (the tests' + the shots' freeze): a leaver's 0.25 s, the rope's swing, a flare are the
  // wall clock's — held, the picture really is one moment (the review's round 1: a "swipe committed" shot showed an empty rope)
  if (paused && NUM[LAST] > 0) NUM[HELD] += now - NUM[LAST];
  const vnow = now - NUM[HELD];
  if (NUM[LAST] > 0 && playing) {
    const dt = now - NUM[LAST];
    ft[meter.n % FR] = dt; meter.n++; if (dt > 20) meter.spikes++;
    NUM[ACC] += dt;
    if (NUM[ACC] > TICK_MS * 6) NUM[ACC] = TICK_MS;   // (a long stall drops its time — never a burst of ticks)
    let ran = 0;
    while (!paused && NUM[ACC] >= TICK_MS && (state === 'run' || state === 'ghost')) { NUM[ACC] -= TICK_MS; oneTick(vnow); ran++; }
    // A PRESS IS DRAWN IN THE NEXT FRAME: a frame that owes no tick but holds a tap runs its tick a little early (at most half a tick
    // borrowed — the clock pays it back on the next frame; the run's own time is its ticks, never the wall's)
    if (!ran && qN && !paused && state === 'run' && NUM[ACC] > -TICK_MS / 2) { NUM[ACC] -= TICK_MS; oneTick(vnow); }
  }
  NUM[LAST] = now;
  if (snd) snd.frame(now);
  // THE TROUBLEMAKER'S CARD: GOT HIM comes after GOT_MS; a bot / a played-back line / ?auto taps it then
  if (state === 'ban' && !banReady && now - banAt >= GOT_MS) { banReady = true; banBar.parentNode.hidden = true; banGo.hidden = false; if (bot || ghost || auto) gotHim(); }
  view.frame(R, playing && !paused && NUM[ACC] > 0 ? NUM[ACC] / TICK_MS : 0, vnow, playing, state === 'ban');
  if (pPending && pTook) {   // PRESS → DRAWN: the tap's call is in this frame's picture
    const t = performance.now(), k = meter.pn % PR;
    prMs[k] = t - PRESS[P_AT]; prEv[k] = t - PRESS[P_EV]; prFr[k] = frameNo - PRESS[P_FRAME]; meter.pn++; pPending = 0; pTook = 0;
  }
  if (!panel.hidden && now - NUM[PANEL_AT] > 500) { NUM[PANEL_AT] = now; paintPanel(); }
}

// ---- THE INPUT (THE PACKAGE, PART 1): a TAP on a half, or a SWIPE — pointer events (iOS sends no click to a plain area)
function press(side, e) {
  if (state !== 'run' || bot) return;
  flip(side === IN_AWAY ? halfA : halfL);
  if (qN < 8) { Q[(qH + qN) & 7] = side; qN++; }
  if (!pPending) { PRESS[P_AT] = performance.now(); PRESS[P_EV] = e && e.timeStamp ? e.timeStamp : PRESS[P_AT]; PRESS[P_FRAME] = frameNo; pPending = 1; pTook = 0; }
}
/**
 * THE GESTURE: one finger at a time. A TAP = little movement (under `slop` px) + a quick release (within `tapMs`): the call of the half
 * it went DOWN on. A SWIPE = a horizontal drag — the party at the front follows + leans (view.drag); past `commit` of the width the
 * call COMMITS at once, in the drag's direction (RIGHT = LET IN · LEFT = TURN AWAY); a release short of it that was a fast FLICK
 * (`flickV` px a ms over the last ~40 ms, at least `flickMin` px travelled) commits too; anything else SNAPS BACK (view.release) with
 * no call. One gesture = at most ONE call (`pDone`). A gesture that STARTS while the door takes none — a rule's beat, a miss's pause,
 * the troublemaker's card, off a run — is DEAD: nothing follows, nothing is called, whatever the door does before the finger lifts.
 */
const SWIPE = Object.freeze({ slop: 10, commit: 0.25, flickV: 0.5, flickMin: 28, tapMs: 500 });
const PT = new Float64Array(7), P_X0 = 0, P_T0 = 1, P_XL = 2, P_TL = 3, P_XP = 4, P_TP = 5;   // (the finger's numbers: a handler makes nothing)
let pId = -1, pDead = false, pDrag = false, pDone = false, pI = -1, armed = 0;
/** the half a drag is heading for (IN_AWAY · IN_LET · 0 = none): its ✕ / ✓ lights while the finger holds the guest that way — written only when it changes */
function arm(side) { if (side === armed) return; armed = side; halfA.classList.toggle('is-arm', side === IN_AWAY); halfL.classList.toggle('is-arm', side === IN_LET); }
function ptDown(e) {
  e.preventDefault();
  if (pId !== -1) return;   // (a second finger: the first one's gesture goes on)
  const now = performance.now();
  pId = e.pointerId; PT[P_X0] = PT[P_XL] = PT[P_XP] = e.clientX; PT[P_T0] = PT[P_TL] = PT[P_TP] = now;
  pDrag = false; pDone = false; pI = R.i;
  pDead = state !== 'run' || !!bot || !(R.ph === PH_WAIT || R.ph === PH_WALK);
  try { stage.setPointerCapture(e.pointerId); } catch { /* an old browser: the moves still come while the finger is on the stage */ }
}
function ptMove(e) {
  if (e.pointerId !== pId || pDead || pDone) return;
  const now = performance.now(), dx = e.clientX - PT[P_X0];
  if (now - PT[P_TL] > 40) { PT[P_XP] = PT[P_XL]; PT[P_TP] = PT[P_TL]; PT[P_XL] = e.clientX; PT[P_TL] = now; }
  if (!pDrag && (dx > SWIPE.slop || dx < -SWIPE.slop)) pDrag = true;
  if (!pDrag) return;
  if (R.i !== pI || state !== 'run') { pDead = true; arm(0); if (view.release) view.release(now - NUM[HELD]); return; }   // (the guest went: the finger holds nobody)
  if (view.drag) view.drag(pI, dx);
  arm(dx > 0 ? IN_LET : IN_AWAY);   // (the half the drag is heading for lights up: which call is arming)
  if (dx >= SWIPE.commit * view.G.W || dx <= -SWIPE.commit * view.G.W) { pDone = true; swipes++; arm(0); press(dx > 0 ? IN_LET : IN_AWAY, e); }
}
function ptUp(e) {
  if (e.pointerId !== pId) return;
  pId = -1; arm(0);
  if (pDead || pDone) return;   // (dead from its start — or the swipe committed on its way: the call is already made)
  const now = performance.now(), dx = e.clientX - PT[P_X0];
  if (pDrag) {
    const v = (e.clientX - PT[P_XP]) / (now - PT[P_TP] > 1 ? now - PT[P_TP] : 1);
    if ((dx >= SWIPE.flickMin && v >= SWIPE.flickV) || (dx <= -SWIPE.flickMin && v <= -SWIPE.flickV)) { pDone = true; swipes++; press(dx > 0 ? IN_LET : IN_AWAY, e); return; }
    if (view.release) view.release(now - NUM[HELD]);   // (short of it: the guest snaps back — no call)
    return;
  }
  if (now - PT[P_T0] <= SWIPE.tapMs) press(PT[P_X0] < view.G.W / 2 ? IN_AWAY : IN_LET, e);
}
function ptCancel(e) { if (e.pointerId !== pId) return; pId = -1; arm(0); if (!pDead && pDrag && !pDone && view.release) view.release(performance.now() - NUM[HELD]); }
stage.addEventListener('pointerdown', ptDown, { passive: false });
stage.addEventListener('pointermove', ptMove, { passive: true });
stage.addEventListener('pointerup', ptUp, { passive: true });
stage.addEventListener('pointercancel', ptCancel, { passive: true });
for (const n of ['touchstart', 'touchmove', 'touchend', 'contextmenu', 'selectstart', 'dblclick', 'gesturestart']) stage.addEventListener(n, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
window.addEventListener('keydown', e => {
  if (e.repeat || e.target === lineIn) return;
  if (e.key === 'ArrowLeft') press(IN_AWAY, e); else if (e.key === 'ArrowRight') press(IN_LET, e);
  else if (e.key === 'Enter' || e.key === ' ') { if (state === 'how') howOk.click(); else if (state === 'night') nGo.click(); else if (state === 'ban') gotHim(); else if (state === 'end') eGo.click(); }
});
window.addEventListener('blur', () => { qN = 0; });
// GOT HIM sits INSIDE the stage (over the figure), where every touch is prevented (no zoom, no scroll, no synthesized click): the
// button acts on its own press + lift — and on a click (a keyboard's Enter, a mouse); a second ask is a no-op (the card is gone).
banGo.addEventListener('pointerdown', e => { e.stopPropagation(); });
banGo.addEventListener('pointerup', e => { e.stopPropagation(); gotHim(); });
banGo.addEventListener('click', gotHim);
howOk.addEventListener('click', () => { if (howBox.checked) { howOff = true; try { localStorage.setItem(HOW_KEY, '1'); } catch { /* private mode */ } } showNight(); });
nGo.addEventListener('click', () => { if (state === 'night') start(); });
eGo.addEventListener('click', () => { if (state !== 'end') return; if (!fixedSeed) seed++; showNight(); });
function toggle(open) { panel.hidden = !open; tab.setAttribute('aria-expanded', String(open)); if (open) paintPanel(); }
tab.addEventListener('click', () => toggle(panel.hidden));
sndBtn.addEventListener('click', () => { sndTap(); if (!panel.hidden) paintPanel(); });
// THE REPLAY LINE, played back: bn1.<seed>.f<family>h<house>m<mode>r<from>s<speed>.<the packed calls>
function parseLine(s) {
  const m = /^bn1\.([0-9a-z]{1,7})\.f([x0-9])h([x0-9])m([01])r([0-9a-z]{1,4})s([0-9a-z]{1,3})\.((?:[LR][0-9a-z]{1,5})*)$/.exec(String(s).trim());
  if (!m) return null;
  const calls = unpackLog(m[7]);
  return calls && { seed: parseInt(m[1], 36), family: m[2] === 'x' ? -1 : Number(m[2]), house: m[3] === 'x' ? -1 : Number(m[3]), mode: Number(m[4]), from: parseInt(m[5], 36), speedPct: parseInt(m[6], 36), calls };
}
lineGo.addEventListener('click', () => {
  const p = parseLine(lineIn.value);
  if (!p) { mReplay.textContent = '✕ not a replay line (bn1.…)'; mReplay.classList.add('is-diff'); mReplay.classList.remove('is-same'); return; }
  seed = p.seed; T = tuneOf({ from: p.from, speedPct: p.speedPct }); conf = { T, mode: p.mode, family: p.family, house: p.house };
  resetRun(R, seed, conf); bot = null; ghost = p.calls; gAt = 0;
  toggle(false);
  withPack(() => {
    resetRun(R, seed, conf);
    NUM[ACC] = 0; NUM[LAST] = 0; qN = 0; held = -1; lastDark = -1; meter.n = 0; meter.spikes = 0; clockShown = -1;
    view.night(R.N); signM.textContent = R.N.house ? HOUSES[R.N.house].mark : ''; sign.classList.remove('is-beat', 'is-lit', 'is-dark'); beatEl.hidden = true; paintSign(); hudAll();
    start();
  });
});

// ---- the first screen
function relayout() { view.layout(sign.getBoundingClientRect().bottom); view.sign(R.rule, lastProp()); }
function howPics() {
  const draw = (cv, p, t, only, v) => { const c = cv.getContext('2d'), k = 128 / v[2]; c.setTransform(k, 0, 0, k, 64 - v[0] * k, 64 - v[1] * k); drawFigure(c, p, t, 0, only, false); };
  draw(picSign, 1 << P_CAP, 0, P_CAP, ICON[P_CAP]); draw(picVip, 1 << P_VIP, 0, P_VIP, ICON[P_VIP]); draw(picBan, 0, 1 | (1 << 2), -1, [0, 6, 30]);
}
window.__bn = { R, meter, readMeter, get clock() { return { text: clockN.textContent, low: clockEl.classList.contains('is-low'), flash: clockD.textContent, bad: clockD.classList.contains('is-bad') }; }, get beat() { return { on: !beatEl.hidden, head: beatH.textContent, words: beatW.textContent + (beatW2.textContent ? ` ${beatW2.textContent}` : ''), flipped: !beatF.hidden, dark: sign.classList.contains('is-beat') }; }, get miss() { return { on: buzz.classList.contains('is-on'), low: buzz.classList.contains('is-low'), title: buzzT.textContent, words: buzzW.textContent, rule: missRule, sign: signW.textContent + (signW2.textContent ? ` ${signW2.textContent}` : '') }; }, sprites: pack, packInfo: () => packInfo(pack), get snd() { return snd; }, cues: CU, audio: AE, shots: SHOTS, last: null, runs: 0, hold: null, resume() { paused = false; this.hold = null; }, skip(ms) { NUM[HELD] -= ms; }, get view() { return view; }, get paused() { return paused; }, get state() { return state; }, get seed() { return seed; }, get conf() { return conf; }, press: side => press(side, null), parseLine, queue: () => qN, gotHim, get ban() { return { on: state === 'ban', ready: banReady, label: banGo.textContent, hidden: banGo.hidden }; }, get swipes() { return swipes; }, get gesture() { return { down: pId !== -1, dead: pDead, drag: pDrag, done: pDone }; }, SWIPE, GOT_MS };
/** the first screen — once the guests are in (the cards wait for them) */
function first() {
  if (snd) snd.loadRest();   // (the street + the music: lazily, once the guests are in)
  if (auto) autoGo(); else if (!howOff || q.get('how') === '1') setState('how'); else showNight();
}
function boot() {
  app.replaceChildren(stage, hud, shade, loadEl, howCard, nightCard, endCard, tab, sndBtn, panel);
  // THE SOUND: the site's engine (the first touch unlocks it — iOS), the calls' sounds fetched + decoded now. Sound is polish: any of
  // this may fail and the door still opens.
  try { AE.installAudio(); snd = createSound({ eng: AE }); snd.load(); } catch { snd = null; }
  view = GREY ? createGreyView(stage, signC, { dpr: int('dpr', 2) }) : createView(stage, signC, pack, { dpr: int('dpr', 2), old: q.get('layout') === 'old', next: q.get('next') === 'colour', line: q.get('line') });
  pack.onprogress = paintLoad;
  peek(); view.night(R.N);
  relayout(); howPics();
  new ResizeObserver(relayout).observe(stage);
  if (q.get('panel') === '1') toggle(true);
  raf = requestAnimationFrame(loop);
  withPack(first);
}
// THE READABILITY TEST is its own page on this address (`?read`): no run, no engine clock — the lab's own screen never starts.
// (A plain import, not a lazy one: a module fetched later would have to go through THE SKEW WRAPPER, whose check asks /api/time —
//  and this page asks a server NOTHING.)
if (READ) startRead(app, q);
else boot();
void raf;
