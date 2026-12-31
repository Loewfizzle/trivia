// THE PASSWORD — THE SCREEN (PW1 + PW2 — docs/password.md). Renders purely from the RUN the server hands back (judge.start → the record so
// far; every guess's answer folded in with logic.js#applyGuess): THE LOOK REDO (the owner, Dec 19 — docs/password.md): Grok's painted scene
// fills the screen (scene.js) and the game draws only the live pieces into it — the glass tiles in the painted 6 × 5 slots, THE DOOR TAG
// (tag.js), THE BRASS KEYPAD on the painted plate (keypad.js); where each sits = THE FIT (fit.js — from a ResizeObserver). Letters typed but not sent live only here — a tear-down (an app switch, the room
// starting a game) clears them and a re-mount resumes from the server's record on the same door / next guess (nothing lost, nothing counted).
// PW2: THE DOOR REVEAL between the doors (the row glows, the drawn door swings open, warm light floods the screen, the board clears, THE BACK
// ROOM's empty board slides in — skippable by a tap; the state is already advanced, so a suspend mid-reveal resumes on the right board),
// THE END SCREEN (the board + keyboard leave; the headline, ONE number, the mini grids, SHARE, the countdown to 4 am Eastern), THE DAY LOOK
// (css/password.css retokens under body[data-look] — the game draws no switch, it re-themes live), the sounds (sfx.js).
// THE JAPANESE MORNING (the owner, Dec 27 — docs/password.md): BY DAY word one = THE GARDEN, word two = THE SHRINE; one lacquer board + the key tray are
// the game's own (day.js), the moments are calm (the flights: fly(), the start's rise, LOCKED OUT's dusk) and none of the night's play (no peephole, no wheel).
// NORDHOUSE (the owner, Dec 30 — docs/password.md "NORDHOUSE"): a second day look; TH = the run's day's row (themes.js), chosen at the mount by the day the start will ask for (judge.expects). A start
// that answers with a day of the other look = one fresh mount with that answer, before its board shows. Its moments: melt() (a plain dissolve), never a flight.
// THE LOOK ON SCREEN = root.dataset.lk (the picture that is on, never the switch): it can change at any moment of a run: a moment in the middle goes
// straight to its end state (`still`), then the new look shows that state; the old look's layers are dropped a moment later.
//   createView() → { mount(el, state), update(state), unmount() }   state.game = the run shell (daily.create / start) · state.judge = a judge
//   (the preview's fake; default THE API JUDGE — judge.js) · window.__password = the test hook (the preview + the E2E)
import { h, clear, reducedMotion } from '../../ui/dom.js';
import { recordFinish, tickTurn, fitTitle, endShare, NOT_RECORDED, retryable } from '../../daily/end.js';
import { endKeys, tapGuard } from '../../daily/end-keys.js';   // (THE END KEYS: SHARE + BACK as parts of the machine; no accidental tap)
import { runDayKey as dayKeyOf } from '../../daily/clock.js';
import { keepFoot, footColour } from '../../daily/foot.js';   // (NOTHING CUT OFF: only the height the phone really shows + the strip's colour)
import { createKeypad, wideKey, dayKeyBoxes } from './keypad.js';
import { createScene } from './scene.js';
import { createLetters } from './letters.js';
import { createApiJudge } from './judge.js';
import { createTag } from './tag.js';
import { fitOf, tagOf, tagBoxOf, endFitOf, nhEndFitOf, endKeysOf, trayOf, PLATE_L, PLATE_TOP } from './fit.js';
import { PLATE, PX_PT } from './art.js';
import { THEMES, themeOf } from './themes.js';
import { pwSfx, pwSfxBytes, pwSfxStop, nhSfx, nhSfxBytes } from './sfx.js';
import { createMoments, MO } from './moments.js';
import { createDay } from './day.js';
import { FLIGHT, playFlight, canFly } from './flight.js';
import { MELT, MELT_STILL, meltFrames } from './dissolve.js';
import { createLife } from './life.js';
import { createNhLife } from './nh-life.js';
import { pwBed, nhBed } from './bed.js';
import { createRun, applyGuess, canGuess, keyStates, doorOf, shareLine, DOOR_NAMES, DOORS, GUESSES, WORD_LEN, HIT, NEAR } from './logic.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { pwEndResult } from './end-card.js';   // (FIXES R2: THE END SCREEN's result — ONE builder, shared with TAP A TICKET's sheet)

export const FLIP_STEP_MS = 250;      // the tiles flip one by one, this far apart (the owner: ~0.25 s)
export const FLIP_MS = 500;
// PW2 — THE DOOR REVEAL's beats (from the last tile's landing): the row's glow → the swing + the flood → the board clears → the next board in
export const REVEAL = Object.freeze({ glow: 320, swing: 950, clear: 380, slide: 420, floodHold: 520, out: 450, short: 0.7 });
// LOOK PASS 2 — the flood's beats from its start (it is up in 0.4 s): the board out under it, the swap at full light, then it fades (0.6 s)
export const FLOOD = Object.freeze({ swap: 380, off: 470 });   // (THE REVIEW, rounds 2 + 3: up in 0.28 s, HELD at its peak ~0.19 s — the CUT in its middle, neither scene readable — then it fades 0.55 s)
const SHOWN_MS = 480;   // (a painting's crossfade in — scene.js's 0.45 s — before THE FRONT DOOR's cover moves)
export const HELD_MS = 1100;          // a held door: the deadbolt (+ THE FRONT DOOR's cover slams), then the end screen
export const SUNSET_MS = 1700;        // (NORDHOUSE, LOCKED OUT at the beach: the sun is down in 1.6 s, then the end screen)
export const LEAVE_MS = 260;          // the board + keyboard animate out before the end screen comes in (THE REVIEW, round 3: 0.25 s — never a lingering ghost)

// THE JAPANESE MORNING — the day's beats: the cream wash up → held (THE CUT inside it) → out; the dusk of LOCKED OUT; the board after the scene at the start
export const DAWN = Object.freeze({ up: 600, hold: 120, out: 600, dusk: 900, rise: 350, short: 160 });
const DROP_MS = 700;                   // (a look change: the new picture's 0.45 s crossfade, then the old look's layers go)

export function createView() {
  let root = null, st = null, judge = null, gone = false, foot = null, guard = null, endFit = null;
  let run = null, typed = '', busy = false, startedAt = 0, doneScore = null, finished = null, revealing = false, ending = false, shut = false;   // (shut = the server's answer was a finished run: it comes as its end screen)
  let TH = THEMES.japan, PICS = TH.pics, bed = pwBed, own = false;   // (the day's look: its row, its pictures, its background sound; own = it has moments + sounds of its own)
  let day = null, offset = 0;   // (DFIX1: the run's OWN day — from its start; the server clock's offset for the countdown)
  let kb = null, doors = null, scene = null, lookMo = null, letters = null, timers = [], clockT = 0, skipReveal = null, ro = null, fit = null, pic = 'front-night';
  // LOOK PASS 2 — THE MOMENTS (moments.js) + TWO BOARDS: each door's own grid, placed in ITS painting's slots once (a resize / a look change) —
  // THE DOOR REVEAL only swaps which one is current (opacity), so the solve never lays the page out again (Layout 0 through every moment)
  let mo = null, gi = 0, moment = '', peepAsked = false, shownAt = 0;
  let dayUi = null, still = null, rising = false, unheard = false, flight = null;   // (flight = the flight on screen until its last light has gone: { open(), stop() })
  // (still = the moment playing now, ended where it stands: a tap by day, a look change)
  const lettersOf = [];
  const els = {};
  const later = (fn, ms) => { const t = setTimeout(() => { timers = timers.filter(x => x !== t); if (!gone) fn(); }, ms); timers.push(t); return t; };
  const wait = ms => new Promise(res => later(res, ms));
  let gen = 0;       // (THE FRESH MOUNT: how many times this screen was built: what an older one still waits for never acts on the new one)
  let life = null;   // (BY DAY the koi + the leaves — life.js; the background sound = bed.js)
  const onKeyDown = e => { if (life) life.touch(); if (!kb || busy || ending || !synced || e.metaKey || e.ctrlKey || e.altKey) return; kb.key(e); };
  const onTap = () => { if (life) life.touch(); if (rising) risen(); if (skipReveal) skipReveal(); };
  const onHide = () => { if (document.visibilityState === 'hidden' && flight) flight.stop(); };   // (an app switch in the middle: the end state stands)
  const wish = () => (document.body.dataset.look === 'day' ? 'day' : 'night');                  // the console's look
  const isDay = () => (root && root.dataset.lk ? root.dataset.lk : wish()) === 'day';           // the look ON SCREEN

  // THE LOOK REDO (the owner, Dec 19 — docs/password.md "THE LOOK REDO"): the screen = the owner's approved still. The painted scene (scene.js)
  // under TWO GROUPS placed by THE FIT (fit.js): the TOP GROUP (the tiles in the painted panel's slots; the end screen's result in the panel)
  // anchored up, the BOTTOM GROUP (THE BRASS KEYPAD on the painted plate; the end screen's buttons on it) anchored down; THE DOOR TAG between.
  // The tiles' places are the picture's own (art.js#PICS — each painting's slots differ a little): moved when the picture on screen changes.
  function build() {
    // (THE REVIEW, round 6: the first painting is on — instantly, under the cover — and the cover lifts on the NEXT frame: one picture fades up;
    //  a timer backs the frame up for a page whose frames don't run)
    // (NORDHOUSE, Dec 31: the cover is used once a mount and goes once it has faded — at opacity 0 it still lay over the whole screen, a suspect for Safari's peach strip behind its toolbar)
    const uncover = c => { const off = () => c.remove(); c.addEventListener('transitionend', off, { once: true }); later(off, 1500); };
    const unbare = () => { if (!root || !root.classList.contains('pw-bare')) return; const my = gen; let t = 0; const go = () => { clearTimeout(t); if (root && my === gen && root.classList.contains('pw-bare')) { root.classList.remove('pw-bare'); uncover(els.cover); } }; t = setTimeout(go, 80); requestAnimationFrame(() => requestAnimationFrame(go)); };
    { const o = (st && st.life) || {}; life = TH.life === 'nordhouse' ? createNhLife(o) : createLife(TH.life ? o : { off: true }); }   // (the preview + the tests: none at all, or a fixed clock)
    scene = createScene({ T: TH, live: life.dress ? life : null, onShown: name => {
      const lk = name.split('-')[1], was = root.dataset.lk;
      pic = name; shownAt = performance.now();
      if (was !== lk) { if (was && still) still(); if (was && flight) flight.stop(); root.dataset.lk = lk; placeKeys(); if (!was && lk === 'day') rise(); }
      if (mo) { mo.show(name); if (was && was !== lk) peepNow(); }
      doors.dress({ day: lk === 'day', names: lk === 'day' ? TH.names : DOOR_NAMES, back: tagBox().back, front: tagBox().front });
      place(); unbare();
      mood();
      if (was && was !== lk) later(() => { if (scene && root.dataset.lk === lk && wish() === lk) dropLook(lk === 'day' ? 'night' : 'day'); }, DROP_MS);
      if (lk === 'day' && run && run.done) headline();
      later(ahead, 1500);
    } });
    mo = createMoments(); dayUi = createDay(TH);
    // (each tile's letter is PAINTED on its own 3x canvas — typing + flipping never touch the layout; one painter a board: their tiles differ)
    lettersOf[0] = createLetters(); lettersOf[1] = createLetters(); letters = lettersOf[0];
    els.sign = h('h1.pw-sign', 'THE PASSWORD');   // (the painted name plate says it; this one is for a screen reader)
    doors = createTag(DOOR_NAMES);
    els.note = h('div.pw-note', { role: 'status', 'aria-live': 'assertive' });
    els.tagbox = h('div.pw-tagbox', doors.el, els.note);
    // a tile = its GLASS FACE (flips; the letter painted on it, the mark is its class) — placed in its painted slot (place())
    els.grids = [0, 1].map(i => h('div.pw-grid', { role: 'grid', 'aria-label': 'your guesses', dataset: { door: String(i) } }, Array.from({ length: GUESSES }, () => h('div.pw-row', { role: 'row' }, Array.from({ length: WORD_LEN }, () => h('div.pw-tile', { role: 'gridcell' }, h('span.pw-face', lettersOf[i].canvas())))))));
    els.grid = els.grids[0]; els.grid.classList.add('is-cur');
    els.board = h('div.pw-board', ...els.grids);
    kb = createKeypad({ go: 'ENTER', maxLen: WORD_LEN, onChange: v => { typed = v; paintTyped(); kb.el.classList.toggle('is-ready', v.length === WORD_LEN); }, onGo: () => submit(), onKey: (k, changed) => { if (changed) pwSfx(k === '⌫' ? 'back' : 'tap'); } });
    els.kb = h('div.pw-kb', kb.el);
    els.top = h('div.pw-grp.pw-grp-top', els.board);
    els.bot = h('div.pw-grp.pw-grp-bot', els.kb);
    els.flood = h('div.pw-flood', { 'aria-hidden': 'true' });
    // THE END SCREEN: the result in the panel (its dark backing), SHARE + BACK TO THE DAILIES = two wide keys on the plate, the countdown on the tag
    els.endPanel = h('div.pw-end-panel');
    els.endPlate = h('div.pw-end-plate');
    els.end = h('div.pw-endscr', { role: 'dialog', 'aria-label': 'the result', hidden: true }, h('div.pw-grp.pw-grp-top', els.endPanel), h('div.pw-grp.pw-grp-bot', els.endPlate));
    els.play = h('div.pw-play', els.top, els.bot);
    els.safe = h('i.pw-safe', { 'aria-hidden': 'true' });
    root.classList.add('pw-screen', 'pw-bare');   // (THE REVIEW, round 3: the pieces wait for the painting's first frame — scene.js onShown)
    els.cover = h('i.pw-cover', { 'aria-hidden': 'true' });   // (THE REVIEW, rounds 3 + 5: a fresh mount fades up as one picture — `pw-bare`)
    root.append(scene.el, dayUi.dusk, life.el, mo.el, mo.edge, dayUi.board, dayUi.tray, els.safe, els.sign, els.play, els.tagbox, els.end, els.flood, dayUi.light, dayUi.wash, els.cover);
    root.addEventListener('pointerdown', onTap);
    guard = tapGuard(els.end);   // (from the mount: a finger may be down as the run ends)
    els.grids.forEach((g, i) => lettersOf[i].watch(g.firstChild.firstChild));
    mo.peep('shut');   // (THE FRONT DOOR starts with its cover across the slot — it slides open once the run is in: peepStart)
    // THE FIT: the screen's size (a ResizeObserver — never a layout read in play) → the composition's place → every piece
    ro = new ResizeObserver(([e]) => layout(e.contentRect.width, e.contentRect.height));
    ro.observe(root);
    // the console's look (body[data-look]) → the scene's picture (a crossfade once decoded); the other look + THE BACK ROOM fetched early
    scene.set({ look: wish() });
    lookMo = new MutationObserver(() => {
      if (!scene) return;
      if (flight && wish() === 'night') flight.stop();
      if (still && root.dataset.lk && wish() !== root.dataset.lk) still();   // (a moment in the middle: straight to its end state, in the new look)
      scene.set({ look: wish() });
      if (mo && fit) mo.layout(fit, wish());
      if (wish() === 'day') { dayUi.load(scene.tier()); life.load(); }
      sounds();
    });
    lookMo.observe(document.body, { attributes: true, attributeFilter: ['data-look'] });
  }
  /** the sounds' bytes for the look on screen (a day look loads only its own) */
  function sounds() { const lk = wish(), mine = own && lk === 'day'; pwSfxBytes(lk, mine); if (mine) nhSfxBytes(); }
  /** a moment's sound: by day a look's own, where it has one (themes.js; a name it has not = silence) */
  // (the win by the look ASKED FOR, as pwSfx picks its own: a look change in the middle never plays the other look's)
  const snd = name => (own && (name === 'win' ? wish() === 'day' : isDay()) ? TH.sounds[name] && nhSfx(TH.sounds[name]) : pwSfx(name));
  /** the end's headline in the plate's lettering: early in play, at once on an end screen */
  function headline() { const my = gen; dayUi.heads().then(src => { if (src && root && my === gen) { root.style.setProperty('--pw-heads', `url("${src}")`); root.classList.add('has-heads'); } }); }
  /** THE BACK ROOM's painting of this look, fetched early + kept painted under THE FRONT DOOR's (the reveal decodes nothing) */
  function ahead() { if (!scene || root.dataset.lk !== wish()) return; scene.preload('back', wish()); if (stageOf(run) === 'front') scene.warm('back', wish()); if (!isDay()) return; headline(); hear(); if (life && life.ahead && !(run && run.done)) life.ahead(); }
  /** BY DAY the background sound's files, once the run is in (before it the player has no scene: nothing would be fetched): asked too early = asked again at the end of resync() */
  function hear() { unheard = !synced; if (unheard || !isDay() || (st && st.life && st.life.quiet)) return; bed.load(TH.bed[stageOf(run)]); }
  /** THE MEMORY: the look that left the screen gives its pictures back */
  function dropLook(lk) { scene.drop(lk); if (mo) mo.drop(lk); if (lk === 'day') { dayUi.drop(); if (life && life.free) life.free(); } }
  /** BY DAY what lives round the board: the background sound, the koi, the leaves (none of it by night, or before the server's run is in; no fish + no leaf on an end screen) */
  function mood(flying = '') { try { living(flying); } catch (e) { console.warn('[password] by day', e); } }   // (polish: whatever fails in it, the board + the keys go on)
  function living(flying) {   // (flying = the flight's kind: at its start the run already stands on the next word)
    if (!life) return;
    const at = isDay() && synced && run ? TH.bed[stageOf(run)] : null;
    if (own) {
      const melting = flight && flight.melt && !flying; if (melting && !ending) return;     // (melt() crosses them itself)
      bed.want(at, { low: ending, over: flying ? MELT.one.ms / 1000 : 0 });                 // (the dissolve: the two scenes' sounds cross with it)
      if (!melting) life.run(ending || shut ? null : at, { over: !!flying || !pic.startsWith(stageOf(run)) });                       // (both scenes move while it lasts, or until the other painting is really there: onShown asks again; word two: the camp lives on until the end screen comes in: melt()'s open)
      return;
    }
    pwBed.want(at && flying === 'one' ? 'flight' : at, { low: ending });
    if (flying) life.hold(); else life.run(ending ? null : at);
  }
  /** THE MORNING's start: the scene fades up, then the board (the keys lie on the tray + are free as soon as the run is in) */
  function rise() {
    rising = true; root.classList.add('is-rise');
    const at = performance.now(), my = gen;
    Promise.race([dayUi.ready(), wait(3000)]).then(() => { if (my === gen) later(risen, Math.max(0, DAWN.rise - (performance.now() - at))); });
  }
  function risen() { if (!rising) return; rising = false; if (root) root.classList.remove('is-rise'); }
  /** THE FIT (a resize only): the composition's scale + the two groups' places; the insets from a padded probe (the home-screen app's bars) */
  function layout(W, H) {
    if (!root || !W || !H) return;
    if (flight && flight.melt) flight.stop();   // (a turn in the middle of the dissolve: its end state)
    const cs = getComputedStyle(els.safe);
    fit = fitOf({ W, H, safeT: parseFloat(cs.paddingTop) || 0, safeB: parseFloat(cs.paddingBottom) || 0 });
    const s = fit.s, k = s / PX_PT;
    root.style.setProperty('--u', String(s));
    for (const g of root.querySelectorAll('.pw-grp-top')) g.style.transform = `translate3d(${fit.ox}px, ${fit.topOff}px, 0)`;
    for (const g of root.querySelectorAll('.pw-grp-bot')) g.style.transform = `translate3d(${fit.ox}px, ${fit.botOff}px, 0)`;
    const plate = { left: `${PLATE_L * s}px`, top: `${PLATE_TOP * s}px`, width: `${PLATE.w * k}px`, height: `${PLATE.h * k}px` };
    Object.assign(els.kb.style, plate); Object.assign(els.endPlate.style, plate);
    placeKeys();
    scene.layout(fit);
    if (mo) mo.layout(fit, wish());
    dayUi.layout(fit); if (wish() === 'day') { dayUi.load(scene.tier()); life.load(); }
    if (TH.life) life.layout(fit, tagOf(fit, 'front-day').y + tagBoxOf(fit, 'front-day').h / 2);
    place();
  }
  /** the keys: by day over the whole tray (keypad.js#dayKeyBoxes), by night on the painted plate — a resize or a look change only */
  function placeKeys() {
    if (!fit || !kb) return;
    const t = trayOf(fit);
    kb.place(isDay() ? dayKeyBoxes({ x: t.x, w: t.w, left: fit.ox + PLATE_L * fit.s, s: fit.s }) : null);
  }
  /** the picture on screen → the tiles in ITS painted slots, the end screen's result in its panel, THE DOOR TAG in its door */
  function place() {
    if (!fit || !els.grid) return;
    if (foot) foot.paint(isDay() ? TH.foot : footColour('password', pic, (fit.H - fit.botOff) / fit.s));   // (the strip under an iPhone's short page: this door's own colour)
    const look = (pic.split('-')[1]) || 'night', k = fit.s / PX_PT;
    // (each board in ITS door's painting of the look on screen — the board not in play is placed too, so the reveal moves nothing)
    els.grids.forEach((g, i) => {
      const q = PICS[`${i ? 'back' : 'front'}-${look}`], x0 = q.cols[0], w = (q.cols[4] + q.w - x0) * k;
      [...g.children].forEach((row, r) => {
        Object.assign(row.style, { left: `${x0 * k}px`, top: `${q.rows[r] * k}px`, width: `${w}px`, height: `${q.h * k}px` });
        [...row.children].forEach((t, c) => Object.assign(t.style, { left: `${(q.cols[c] - x0) * k}px`, width: `${q.w * k}px`, height: `${q.h * k}px` }));
      });
    });
    const p = PICS[pic] || PICS['front-night'], x0 = p.cols[0], w = (p.cols[4] + p.w - x0) * k;
    const pad = 4 * fit.s;
    Object.assign(els.endPanel.style, { left: `${x0 * k - pad}px`, top: `${p.rows[0] * k - pad}px`, width: `${w + 2 * pad}px`, height: `${(p.rows[5] + p.h - p.rows[0]) * k + 2 * pad}px` });
    placeEnd();
    placeTag();
  }
  /** THE END SCREEN at THE FIT: the result's sizes in this panel (fit.js#endFitOf), the two keys on the plate */
  function placeEnd() {
    if (!els.endKeys || !fit) return;
    const p = PICS[pic] || PICS['front-night'], k = fit.s / PX_PT, pad = 4 * fit.s;
    const nh = own && isDay(), e = endFit = (nh ? nhEndFitOf : endFitOf)({ w: (p.cols[4] + p.w - p.cols[0]) * k + 2 * pad, h: (p.rows[5] + p.h - p.rows[0]) * k + 2 * pad, s: fit.s, rows: run.doors.filter(d => d.guesses.length).map(d => d.guesses.length),
      crack: els.end.classList.contains('is-crack'), rec: !!els.rec.textContent });
    for (const n of ['title', 'num', 'line', 'word', 'cell', 'gap', 'door', 'under', 'pad', 'space']) els.endPanel.style.setProperty(`--e-${n}`, `${e[n].toFixed(2)}px`);
    if (nh) for (const [n, v] of [['label', e.label], ['hw', TH.heads.w * k], ['hh', TH.heads.h * k]]) els.endPanel.style.setProperty(`--e-${n}`, `${v.toFixed(2)}px`);   // (+ the carved headline's own size)
    els.endPanel.classList.toggle('is-stack', e.stack);
    const q = endKeysOf(fit, els.endKeys.length);
    els.endKeys.forEach((b, i) => Object.assign(b.style, { left: `${q.x}px`, top: `${q.y[i]}px`, width: `${q.w}px`, height: `${q.h}px` }));
  }
  /** THE DOOR TAG: its size (the still's, the text never under 13 pt) for the door it names + its place in the painted door */
  function placeTag() {
    if (!fit || !doors) return;
    // (ONE box — the front door's tag; THE BACK ROOM's, a hair narrower in its still, is that box scaled across: a transform, so the reveal
    //  never lays the page out — the text 2.5 % narrower, unseen)
    const B = tagBox(), tw = B.w, sx = doors.door() ? B.back : B.front || 1, T = tagOf(fit, pic, TH);
    els.tagbox.style.transform = `translate3d(${fit.ox + ((430 * fit.s) - tw) / 2 + (doors.door() && B.dx || 0)}px, ${T.y}px, 0) scale(${sx}, 1)`;
    if (els.tagbox.style.width !== `${tw}px` || els.tagbox.style.height !== `${B.h}px`) { Object.assign(els.tagbox.style, { width: `${tw}px`, height: `${B.h}px` }); doors.layout({ w: tw, h: B.h, font: B.font }); }
  }
  const tagBox = () => (fit ? tagBoxOf(fit, pic, { end: ending, T: TH }) : { back: 1, front: 1 });
  const setDoors = r => { const was = doors.door(); doors.set(r); if (doors.door() !== was) placeTag(); };
  /** the board in play: its door's grid current (the other hidden — both always placed) */
  function useGrid(i) {
    gi = i; els.grid = els.grids[i]; letters = lettersOf[i];
    els.grids.forEach((g, j) => { g.classList.toggle('is-cur', j === i); if (j !== i) g.classList.remove('is-out', 'is-in'); });
  }
  /** the stage the scene shows: THE BACK ROOM once THE FRONT DOOR is open */
  const stageOf = r => (r && r.doors[0] && r.doors[0].state === 'solved' ? 'back' : 'front');
  const setStage = st => { root.dataset.stage = st; if (scene) scene.set({ stage: st }); };
  const rows = () => [...els.grid.children];
  const tiles = r => [...rows()[r].children];
  const cv = t => t.firstChild.firstChild;   // (the tile's letter canvas, on its glass face)
  const restart = (el, k) => { el.dataset[k] = el.dataset[k] === 'a' ? 'b' : 'a'; };   // (an animation started again by switching between its two names — never a layout read)
  const markName = m => (m === HIT ? 'right' : m === NEAR ? 'close' : 'miss');

  /** THE FRONT DOOR's cover where the run has it (by night), with no motion */
  const peepNow = () => { if (mo && !moment && run) mo.peep(run.doors[0].state === 'failed' ? 'shut' : peepAsked || run.doors[0].state !== 'open' || run.done ? 'open' : 'shut'); };
  /** the whole board from the run (no motion — a mount, a resume, a re-render) */
  function render() {
    if (!run) return;
    const d = doorOf(run) || run.doors[DOORS - 1];
    const di = run.doors.indexOf(d);
    setDoors(run);
    setStage(stageOf(run)); mood();
    useGrid(di);
    peepNow();
    const dusk = run.doors.some(x => x.state === 'failed'); root.classList.toggle('is-dusk', dusk); if (life && life.dusk) life.dusk(dusk);   // (LOCKED OUT by day: the scene stays dimmed)
    rows().forEach((row, r) => {
      row.className = 'pw-row';
      const g = d.guesses[r], m = d.marks[r];
      tiles(r).forEach((t, c) => {
        t.className = 'pw-tile';
        letters.paint(cv(t), g ? g[c] : '', m ? m[c] : '');
        if (m) t.classList.add(`is-${m[c]}`);
        t.setAttribute('aria-label', g ? `${g[c]} ${markName(m[c])}` : 'empty');
      });
      if (g && m && m.every(x => x === HIT)) row.classList.add('is-won');
    });
    paintTyped();
    kb.setKeyStates(keyStates(run));
    // (DFIX1: no line under the grid on a lost door — the door row says LOCKED OUT, the end screen shows its word)
    kb.lock(busy || !!canGuess(run));
  }
  function paintTyped() {
    if (!run) return;
    const d = doorOf(run);
    if (!d || d.state !== 'open') return;
    const r = d.guesses.length;
    if (r >= GUESSES) return;
    tiles(r).forEach((t, c) => {
      const ch = typed[c] || '';
      const had = cv(t).__pw.ch;
      letters.paint(cv(t), ch, ch ? 'typed' : '');
      t.classList.toggle('is-typed', !!ch);
      if (ch && ch !== had) restart(t, 'pop');
    });
  }
  let noteT = 0;
  function note(text, bad = false) {
    els.note.textContent = text;
    els.note.classList.toggle('is-bad', bad);
    els.note.classList.add('is-on');
    clearTimeout(noteT);   // (a second message stays its whole time)
    noteT = later(() => els.note.classList.remove('is-on'), 2400);
  }
  function shake(text) {
    const d = doorOf(run);
    const row = d ? rows()[d.guesses.length] : null;
    if (row) restart(row, 'shake');
    pwSfx('refuse');
    note(text, true);
  }

  /** the tiles of row r flip one by one; the marks land at each flip's midpoint; resolves after the last */
  function flip(r, marks, word) {
    const ts = tiles(r);
    const land = (t, c) => { t.classList.remove('is-typed'); t.classList.add(`is-${marks[c]}`); letters.paint(cv(t), word[c], marks[c]); };
    if (reducedMotion()) { ts.forEach(land); return wait(120); }
    // (the sounds: each tile's flip as it turns — the four takes in turn; a green / gold one's landing as its mark lands; a ruled-out one lands silent)
    // BIGGER TILES — THE REVIEW: each glass turns on the Web Animations API in TWO HALVES and its mark lands when the FIRST half ends (edge-on) —
    // never on a timer beside a CSS animation (a late first frame showed the colour before the turn). A timer backs each landing up only for a
    // page whose animations never run (hidden: THE WAKE WITHOUT FRAMES — the run still steps on the clock). Transform only (the compositor).
    const SLACK = 400;
    if (life) life.hush(120);
    return Promise.all(ts.map((t, c) => new Promise(done => {
      const face = t.firstChild, d = c * FLIP_STEP_MS, H = FLIP_MS / 2;
      let landed = false, a2 = null;
      t.style.setProperty('--d', `${d}ms`); t.classList.add('is-flip');
      later(() => pwSfx('flip'), d);
      const fin = () => { if (a2) a2.cancel(); t.classList.remove('is-flip'); done(); };
      const touch = () => {
        if (landed || gone) return; landed = true;
        if (life) life.hush(); land(t, c); if (marks[c] === HIT) pwSfx('hit'); else if (marks[c] === NEAR) pwSfx('near');
        a2 = face.animate([{ transform: 'perspective(260px) rotateX(90deg)' }, { transform: 'perspective(260px) rotateX(0deg)' }], { duration: H, easing: 'ease-out', fill: 'forwards' });
        a1.cancel();
        a2.finished.then(fin, fin);
        later(fin, H + SLACK);
      };
      const a1 = face.animate([{ transform: 'perspective(260px) rotateX(0deg)' }, { transform: 'perspective(260px) rotateX(90deg)' }], { duration: H, delay: d, easing: 'ease-in', fill: 'both' });
      a1.finished.then(touch, () => {});
      later(touch, d + H + SLACK);
    })));
  }

  async function submit() {
    if (!run || busy || revealing) return;
    if (canGuess(run)) return;
    if (typed.length < WORD_LEN) { shake('NOT ENOUGH LETTERS'); return; }
    if (!judge.canType(typed)) { shake('NOT IN THE LIST'); return; }
    const my = gen;
    busy = true; if (life) life.hush(80); kb.lock(true);
    const word = typed;
    pwSfx('submit');
    // THE BACK ROOM: every guess sent tries the vault wheel — a few clicks round on the ratchet's sound, then it settles back (moments.js)
    if (doorOf(run) === run.doors[1] && mo && !isDay()) { pwSfx('wheel'); mo.wheelTry(); }
    try {
      // (DY2: the guess's place in the run goes with it — a retry of a lost answer gets the first answer back, never counted twice)
      const resp = await judge.guess(word, run.doors.reduce((n, d) => n + d.guesses.length, 0));
      if (gone) return;
      const r = doorOf(run).guesses.length;
      const was = run;
      run = applyGuess(run, resp, word);
      typed = ''; kb.clear(); kb.el.classList.remove('is-ready');
      await flip(r, resp.marks, word);
      if (gone) return;
      const row = rows()[r];
      if (life) life.hush(90);
      if (row && resp.solved) row.classList.add('is-won');
      if (life && isDay() && resp.marks.includes(HIT)) life.ring();   // (word one's pond: one soft ring)
      // (THE REVIEW: THE FRONT DOOR solved — its keys show ITS final marks (the solving word's too) until THE CUT under the wash, never blank /
      //  never a guess behind while the front door is up)
      kb.setKeyStates(resp.solved && resp.next != null ? keyStates(run, resp.door) : keyStates(run));
      if (resp.solved) await (own && isDay() ? melt(resp.next != null) : reveal(resp.door, resp.next != null));          // THE DOOR REVEAL (the next board slides in, or the end follows)
      else if (resp.failed) await held(resp.door);
      else render();
      void was;
      if (resp.done) end();
    } catch (e) {
      if (gone) return;
      const code = e && e.code;
      if (code === 'not_a_word') shake('NOT IN THE LIST');
      else if (code === 'out_of_step' || code === 'finished' || code === 'closed' || code === 'not_started' || code === 'bad_day') await resync();   // (bad_day: a page left open over two 4 am turns — the start opens today's)
      else note('NO SIGNAL · TRY AGAIN', true);
    } finally {
      if (my === gen) busy = false;
      if (my === gen && !gone && !ending) { kb.lock(!!canGuess(run)); paintTyped(); }
    }
  }

  /**
   * THE DOOR REVEAL (PW2): the solved row glows → the drawn door swings open + warm light floods the screen → the board clears → the next
   * door's empty board slides in (door `di` + 1 goes current). Shorter for THE BACK ROOM (the end screen follows). A tap skips to the end
   * state. The run is ALREADY advanced (applyGuess) — a suspend here resumes on the right board.
   */
  function reveal(di, next) {
    if (isDay()) return canFly() && scene.flies() ? fly(next) : dawn(next);
    if (!next) return vault();
    if (reducedMotion()) { pwSfx('open'); moment = 'edge'; return (mo ? mo.edgeLight() : wait(300)).then(() => { if (mo) mo.edgeOff(200); moment = ''; render(); }); }
    revealing = true; moment = 'edge';
    root.classList.add('is-reveal');
    const D = MO.edge.done;   // (LOOK PASS 2: THE DOOR'S EDGE first — the light opens down the seam on the take's latch — then LOOK PASS 1's beats)
    return new Promise(res => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true; revealing = false; skipReveal = still = null; moment = '';
        root.classList.remove('is-reveal', 'is-flood', 'is-cut');
        render();
        if (next) { els.grid.classList.add('is-in'); later(() => els.grid.classList.remove('is-in'), REVEAL.slide + 50); }
        res();
      };
      skipReveal = still = () => { if (mo) mo.stop(); finish(); };
      later(() => { if (done) return; pwSfx('open'); if (mo) mo.edgeLight(); }, REVEAL.glow);                          // the door's edge lights
      // (THE LOOK REDO: the beats + the total of LOOK PASS 1 — the board clears UNDER the flood, before THE BACK ROOM's painting comes in:
      //  the two paintings' slots differ, so the front door's tiles never stand over the back room's slots)
      // (LOOK PASS 2 — THE REVIEW: the flood is a WHOLE warm wash from the door's edge; the board clears, the painting swaps + the tag changes
      //  WHILE it is fully up — never a double exposure, never a tag that jumps or names the back room early — then it fades on THE BACK ROOM)
      later(() => { if (done) return; root.classList.add('is-flood'); if (mo) mo.edgeOff(); }, REVEAL.glow + D);              // the flood
      later(() => { if (done) return; root.classList.add('is-cut'); els.grid.classList.add('is-out'); setDoors(run); setStage('back'); if (kb) kb.setKeyStates(keyStates(run)); }, REVEAL.glow + D + FLOOD.swap);   // THE CUT at the peak: the board, the tag, THE BACK ROOM's painting
      later(() => { if (done) return; root.classList.remove('is-flood'); }, REVEAL.glow + D + FLOOD.off);                     // the light fades on THE BACK ROOM
      later(finish, REVEAL.glow + D + REVEAL.swing + REVEAL.clear);
    });
  }
  /** THE BACK ROOM solved (LOOK PASS 2): the vault wheel spins round once, warm light glows out round the panel (the take's clunk), then
   *  the win sting + the end screen (end()); a tap skips to the end */
  function vault() {
    revealing = true; moment = 'vault';
    return new Promise(res => {
      let done = false;
      const finish = () => { if (done) return; done = true; revealing = false; skipReveal = still = null; moment = ''; setDoors(run); res(); };
      skipReveal = still = () => { if (mo) mo.stop(); finish(); };   // (a tap: straight to the end — the light held up until the end screen otherwise)
      later(() => { if (done) return; pwSfx('vault'); if (mo) mo.wheelSpin(); }, REVEAL.glow * REVEAL.short);
      later(() => { if (done) return; setDoors(run); if (mo) mo.panelLight(); }, REVEAL.glow * REVEAL.short + MO.spin.light);
      later(finish, REVEAL.glow * REVEAL.short + MO.spin.sting);
    });
  }
  /**
   * BY DAY a word solved = A FLIGHT (flight.js — run B): the won row glows; board, tag, tray + keys go while the picture flies at the gate; the light closes over it; THE
   * CUT inside the light: word one = THE SHRINE with the next board (the keys are free as the light starts to go) · word two = the end screen (end() puts it in place,
   * then open()). A tap = the light at once. A look change, an app switch, or 6 s whatever failed = the end state, at once.
   */
  function fly(next) {
    revealing = true; moment = 'dawn';
    return new Promise(res => {
      const kind = next ? 'one' : 'two', F = FLIGHT[kind], mine = [];
      let at = 'glow', free = false, play = null, quick = false, t0 = 0;
      const t = (fn, ms) => mine.push(later(fn, ms)), noTimers = () => { for (const x of mine.splice(0)) clearTimeout(x); };
      const go = () => { if (free) return; free = true; revealing = false; if (still === me.stop) still = null; skipReveal = null; moment = ''; res(); };
      const launch = () => {
        if (at !== 'glow') return;
        const L = scene.flies();
        if (!L) return me.stop();
        at = 'fly'; t0 = performance.now(); root.classList.add('is-fly');
        play = playFlight(kind, { ...L, light: dayUi.light, at: dayUi.aim(fit, kind), wash: dayUi.wash, away: [dayUi.board, dayUi.tray, els.tagbox, els.play, life.el] });
        mood(kind);
        me.anims = () => play.anims;
        pwSfx(next ? 'gate' : 'bell');
        t(cut, F.cut);
      };
      const cut = () => {
        if (at !== 'fly') return;
        at = 'cut'; skipReveal = null; root.classList.add('is-cut');
        if (next) render(); else setDoors(run);                                          // THE CUT: the board, the tag, the keys, THE SHRINE
        play.cut();
        if (!next) return go();                                                          // (the light stays: end() works under it, then open())
        const wait4 = () => (pic === 'back-day' ? t(me.open, quick ? 60 : Math.max(0, F.open - (performance.now() - t0))) : t(wait4, 40));   // (NEVER REVEAL UNBAKED: a slow line holds the light)
        wait4();
      };
      const me = flight = {
        lit: () => at === 'cut', anims: () => [],
        open() {
          if (at !== 'cut' || flight !== me) return;
          at = 'open'; root.classList.remove('is-fly', 'is-cut'); go();
          play.open(quick ? FLIGHT.hurryOut : FLIGHT.out).then(() => { if (flight === me) { noTimers(); flight = null; } });
        },
        /** the end state, at once, from anywhere */
        stop() {
          if (flight !== me) return;
          flight = null; noTimers();
          try { if (at === 'glow' || at === 'fly') { if (next) render(); else setDoors(run); } } finally {
            if (play) play.stop();
            root.classList.remove('is-fly', 'is-cut'); go();
          }
        },
      };
      still = me.stop;
      skipReveal = () => { if (quick) return; quick = true; launch(); if (at !== 'fly') return; const ms = play.hurry(); t(cut, ms); };
      t(launch, REVEAL.glow);
      t(me.stop, FLIGHT.most);
    });
  }
  /**
   * BY DAY with Reduce Motion (or no Web Animations) a word solved = the plain wash: the won row glows, a warm cream wash comes up, THE CUT happens inside it, it goes out: word one = the
   * gate's sound, onto THE SHRINE · word two = the bell, onto the end screen (end() puts it in place under the wash + takes the wash away). A tap,
   * a look change = straight to the end state.
   */
  function dawn(next) {
    revealing = true; moment = 'dawn';
    const rm = reducedMotion(), up = rm ? DAWN.short : DAWN.up, out = rm ? DAWN.short : DAWN.out;
    return new Promise(res => {
      let done = false;
      const finish = (held = false) => {
        if (done) return;
        done = true; revealing = false; skipReveal = still = null; moment = '';
        root.classList.remove('is-cut'); if (!held) root.classList.remove('is-wash');
        if (next) render(); else setDoors(run);
        res();
      };
      skipReveal = still = () => finish();
      later(async () => {
        if (done) return;
        pwSfx(next ? 'gate' : 'bell'); root.classList.add('is-wash');
        await wait(up);
        if (done || gone) return;
        if (!next) return finish(true);                                                      // (the wash stays up: end() works under it)
        root.classList.add('is-cut'); render();                                              // THE CUT: the board, the tag, the keys, THE SHRINE
        const at = performance.now();
        while (!done && !gone && pic !== 'back-day' && performance.now() - at < 4000) await wait(40);   // (NEVER REVEAL UNBAKED: a slow line holds the wash, never an old scene)
        await wait(Math.max(0, DAWN.hold - (performance.now() - at)));
        if (done || gone) return;
        root.classList.remove('is-wash');
        await wait(out);
        finish();
      }, rm ? 0 : REVEAL.glow);
    });
  }
  /**
   * NORDHOUSE: a word solved = A PLAIN DISSOLVE (dissolve.js: its times; no zoom, no light). The won row glows · the board, the sign, the tag, the tray + the keys fade out · word one: the bonfire
   * fades in over the whole beach (scene.js#melt: never setStage's own crossfade), the sounds cross with it, word two's empty board fades in on it, the keys are free before the picture has quite
   * come in · word two: the camp alone a moment, then the end screen whole (end() has put it in place unseen). The flight object's rules: a tap (until the keys are free), a look change, a turn,
   * a hidden page, leaving, or 6 s whatever failed = the end state at once, the same as a fresh mount's.
   */
  function melt(next) {
    if (flight) flight.stop();   // (a very slow line: word two solved before the bonfire of word one ever came)
    revealing = true; moment = 'dawn';
    return new Promise(res => {
      const M = reducedMotion() ? MELT_STILL : MELT, mine = [], t0 = performance.now(), away = [dayUi.board, dayUi.tray, els.tagbox, els.play];
      let at = 'glow', S = null, ui = [], stung = false;
      const t = (fn, ms) => mine.push(later(fn, Math.max(0, ms - (performance.now() - t0)))), noTimers = () => { for (const x of mine.splice(0)) clearTimeout(x); };
      const fade = (list, from, to, ms) => list.map(e => e.animate([{ opacity: from }, { opacity: to }], { duration: ms, easing: to ? 'ease-out' : 'ease-in-out', fill: 'both' }));
      const drop = list => { for (const a of list) { try { a.cancel(); } catch { /* gone */ } } };
      const go = () => { if (!revealing) return; revealing = false; if (next) { if (still === me.stop) still = null; skipReveal = null; } moment = ''; res(); };
      const sting = () => { if (stung || !els.end.classList.contains('is-crack')) return; stung = true; if (document.visibilityState !== 'hidden') snd('win'); };
      const cut = () => {   // (nobody sees them: the board, the tag + the keys change)
        at = 'cut';
        if (next) { S = scene.melt('back', { ms: M.one.ms, frames: meltFrames(), wait: Math.max(0, M.one.melt - (performance.now() - t0)) }); S.over.then(() => { if (flight === me && at === 'free') { me.end(); mood(); } });   // (the beach is covered: it stops)
          render(); } else { root.classList.add('is-melt', 'is-whole'); setDoors(run); go(); }
      };
      const free = () => { if (at === 'free') return; at = 'free'; const was = ui; ui = []; drop(was); go(); if (S && !scene.melting()) { me.end(); mood(); } };   // (a slow line: the keys are free all the same, the bonfire comes when it is there)
      const me = flight = {
        melt: true, lit: () => !next && at === 'cut', anims: () => [...ui, ...(S ? S.anims() : [])],
        end() { if (flight !== me) return; flight = null; noTimers(); if (still === me.stop) still = null; if (skipReveal === me.stop) skipReveal = null; },
        /** word two: end() has built the end screen (unseen): it comes in whole, once the camp has been seen */
        open() {
          t(() => {
            if (flight !== me) return;
            at = 'open'; const was = ui, q = [dayUi.board, dayUi.tray, els.tagbox, els.end];
            ui = fade(q, 0, 1, M.two.in); root.classList.remove('is-melt'); drop(was); sting(); life.run(null);   // (the flames fade into the painting as the end screen comes in)
            Promise.all(ui.map(a => a.finished.catch(() => {}))).then(() => { if (flight === me) me.stop(); });
          }, M.two.end);
        },
        stop() {
          if (flight !== me) return;
          const early = at === 'glow' || at === 'away', built = at === 'cut' || at === 'open';
          if (next && at === 'glow' && !gone && wish() === 'day' && document.visibilityState !== 'hidden') snd('one');   // (a tap in the glow: word one is still heard)
          me.end();
          try {
            if (next) { if (!S) S = scene.melt('back', { ms: 1, frames: meltFrames(1) }); S.stop(); if (early) render(); } else if (early) setDoors(run);
          } finally {
            root.classList.remove('is-melt'); drop(ui); ui = [];
            if (!next && built && ending) { sting(); root.classList.remove('is-cut'); guard.arm(...els.endPlate.children); }
            go(); mood();
          }
        },
      };
      still = me.stop; skipReveal = me.stop;
      t(() => { if (flight !== me) return; at = 'away'; if (next) snd('one'); ui = fade(away, 1, 0, M.away); }, M.glow);
      t(() => { if (flight === me) cut(); }, M.cut);
      if (next) {
        t(() => { if (flight === me) mood('one'); }, M.one.melt);
        t(() => { if (flight !== me) return; const was = ui; ui = fade(away, 0, 1, M.in); drop(was); }, M.one.board);
        t(() => { if (flight === me) free(); }, M.one.keys);
      }
      t(() => me.stop(), M.most);
    });
  }
  /** BY DAY the winning end screen under the light: held a moment, then the light goes */
  async function washOut() {
    await new Promise(res => { let t = 0; const go = () => { clearTimeout(t); res(); }; t = setTimeout(go, 80); requestAnimationFrame(() => requestAnimationFrame(go)); });
    await wait(flight ? FLIGHT.two.open - FLIGHT.two.cut : DAWN.hold);
    if (gone) return;
    if (flight) flight.open();
    root.classList.remove('is-wash', 'is-cut');
    guard.arm(...els.endPlate.children, dayUi.wash);   // (the light's own way out has begun: the end's keys act once it is gone, never under it)
  }
  /** a wait a tap (by day) or a look change ends at once */
  const heldFor = ms => new Promise(res => { const go = () => { if (still === go) still = null; if (skipReveal === go) skipReveal = null; res(); }; still = go; if (isDay()) skipReveal = go; later(go, ms); });
  /** a HELD door: the deadbolt (LOOK PASS 2 — THE FRONT DOOR: its cover slams shut across the slot first), then the end screen */
  async function held(di) {
    if (isDay()) { setDoors(run); render(); snd('dusk'); return heldFor(reducedMotion() ? 300 : own && di === 0 ? SUNSET_MS : HELD_MS); }   // (no slam: the scene dims (is-dusk), the bell alone, low)
    if (di === 0 && mo) moment = 'slam';   // (before the re-render: the cover is the moment's — it slams from open, never jumps)
    setDoors(run);
    render();
    if (di === 0 && mo) {
      let cut = false;
      const off = new Promise(res => { still = () => { cut = true; still = null; if (mo) { mo.stop(); mo.peep('shut'); } res(); }; });
      later(() => { if (!cut) pwSfx('fail'); }, reducedMotion() ? 0 : MO.slam.sound);
      await Promise.race([mo.peepSlam(), off]);
      moment = '';
      if (cut) return undefined;
      return heldFor(reducedMotion() ? 120 : Math.max(0, HELD_MS - MO.slam.done));
    }
    pwSfx('fail');
    return heldFor(reducedMotion() ? 300 : HELD_MS);
  }
  /** THE FRONT DOOR starts (LOOK PASS 2): once its painting + the cover are on screen, the cover slides open (the keys wait for it) */
  async function peepStart() {
    if (peepAsked || !run || run.done || run.doors[0].state !== 'open' || !mo) return;
    peepAsked = true;
    if (isDay()) { peepNow(); return; }   // (BY DAY nothing opens: the keys are free as soon as the run is in)
    moment = 'peep';   // (from now the cover is the moment's — a re-render meanwhile leaves it shut; the keys wait)
    const was = busy; busy = true; kb.lock(true);
    let cut = false;
    const off = new Promise(res => { still = () => { cut = true; still = null; if (mo) mo.stop(); res(); }; });
    const upTo = p => Promise.race([p, off]);
    for (let i = 0; i < 60 && !gone && !cut && !(pic.startsWith('front') && mo.ready(pic)); i++) await upTo(wait(50));   // (NEVER REVEAL UNBAKED)
    if (gone) return;
    { const left = SHOWN_MS - (performance.now() - shownAt); if (left > 0 && !cut) await upTo(wait(left)); }   // (the painting fully in first — its 0.45 s crossfade)
    if (gone) return;
    if (cut) mo.peep('open');
    else if (pic.startsWith('front') && mo.ready(pic)) { pwSfx('peephole'); await upTo(mo.peepOpen()); if (cut && mo) mo.peep('open'); } else mo.peep('open');
    if (gone) return;
    still = null;
    moment = ''; busy = was;
    if (!ending) { kb.lock(busy || !!canGuess(run)); paintTyped(); }
  }


  // ---------------------------------------------------------------- THE END SCREEN (PW2)
  /** the board + keyboard leave (~0.4 s), one clean screen comes in; the server records the score */
  async function end() {
    if (!run || !run.done || ending) return;
    ending = true; mood();
    kb.lock(true);
    const under = root.classList.contains('is-wash') || !!(flight && flight.lit());   // (BY DAY word two: the end screen is put in place under the wash, whole)
    if (under) root.classList.add('is-cut');
    risen();
    const { el: result, title, crack } = pwEndResult(run);
    clear(els.endPanel); clear(els.endPlate);
    els.end.classList.toggle('is-crack', crack);
    els.end.classList.toggle('is-fail', !crack);
    // (the owner's ADD-ON: no status text on the end screen — the record's state lives in the hook + a quiet NO SIGNAL line only when it failed)
    const acts = endKeys('pw', { onShare: () => share(), onBack: st && st.onBack, make: (a, w) => wideKey(w === 'share' ? 'SHARE' : 'BACK TO THE DAILIES', a) });
    sharer().warm();   // (PFIX-3 — S11: the card is built NOW, as the end screen shows — the tap only sends it)
    const rec = acts.rec;
    els.endKeys = [acts.share, acts.back].filter(Boolean); els.rec = rec;
    els.endPanel.append(result, rec); els.endPlate.append(h('div.pw-kp.pw-end-kp', els.endKeys));
    placeEnd();
    // the board + the keys leave, the end screen comes in (the result in the panel, the buttons on the plate)
    els.play.classList.add('is-out');
    setDoors(run); if (!isDay()) placeTag();
    if (crack && !finished && !(under && own)) snd('win');   // (LOOK PASS 2: the sting as the board leaves — the vault's light still up; by day the koto, as the end screen comes in)
    // (THE REVIEW, round 5: the end's dark backing cross-fades WITH the leaving board + keys — dark into dark — then its contents come in. Shown
    //  on the NEXT frame: its first layout is the end screen's own entrance, after play's last frame (PERF: Layout 0 through play) — a timer
    //  backs the frame up for a page whose frames don't run)
    await new Promise(res => { let t = 0; const go = () => { clearTimeout(t); res(); }; t = setTimeout(go, 60); requestAnimationFrame(go); });
    if (gone) return;
    root.classList.add('is-ended'); if (isDay()) { if (own) doors.dress({ day: true, names: TH.names, back: tagBox().back, front: tagBox().front }); placeTag(); }   // (by day the slots go + the tag widens for the countdown: also after play's last frame)
    els.end.hidden = false;
    void els.end.offsetWidth;
    els.end.classList.add('is-on');
    if (!under) await wait(reducedMotion() ? 0 : LEAVE_MS);
    if (gone) return;
    els.play.hidden = true;
    els.end.classList.add('is-in');
    if (under && flight && flight.melt) flight.open(); else if (under && own) { root.classList.remove('is-cut'); guard.arm(...els.endPlate.children); } else if (under) washOut();
    if (mo) mo.panelOff();
    fitTitle(title);
    if (!under) guard.arm(...els.endPlate.children);   // (under the light: washOut)
    tickClock({ set textContent(t) { doors.say(t); } });   // (on the small tag between the panel + the plate, in the room's place)
    if (finished) return;
    record();
  }
  /** the score to the server (DFIX1 — like COAST CLEAR's): a lost signal is retried, backed off; a retry is free (the server keeps the first
   *  finish); nothing on screen while it waits — a quiet NOT RECORDED line only once every try failed */
  async function record() {
    const r = await recordFinish(() => judge.finish(), { wait, alive: () => !gone });   // (DM1 — THE DAILY KIT: retried, backed off)
    if (gone) return;
    if (r.ok) { const f = r.resp; doneScore = f && f.score != null ? f.score : doneScore; finished = 'RECORDED'; return; }
    if (finished !== 'RECORDED') { finished = 'FAILED'; if (els.rec) { els.rec.textContent = NOT_RECORDED; placeEnd(); } }
  }
  /** the run's own day (DFIX1) */
  const runDayKey = () => dayKeyOf(day, startedAt, Date.now() + offset);
  /** "NEXT PASSWORD IN 13:39:21" — to the next 4 am Eastern, ticking (the server's clock); a run that crossed the turn: today's is open */
  function tickClock(el) {
    clearInterval(clockT);
    clockT = tickTurn(el, { now: () => Date.now() + offset, day: runDayKey, open: 'TODAY’S PASSWORD IS OPEN', next: 'NEXT PASSWORD IN', alive: () => !gone });
  }
  /** SHARE (PW2 — share.js, lazy): the image + the one line; the plain line if the card can't be made. PFIX-3 — S11: the card + its file are
   *  made when the end screen shows (the kit's endShare), so the tap reaches the share sheet at once */
  let shareH = null;
  const sharer = () => (shareH ||= endShare(async () => {
    const S = await lazyImport(import('./share.js'), './share.js');
    return { cv: await S.renderShare({ run, look: wish(), theme: TH.id }), name: 'the-password.png', line: shareLine(run, runDayKey()) };
  }, () => shareLine(run, runDayKey()), wish));
  const share = () => sharer().send();

  /** the run from the server (a mount, a resume, a re-sync after an out-of-step answer) */
  // FR7 FIXES A — DY7: a resume in a dead spot showed the local EMPTY shell with the keys unlocked — the next word landed as guess n + 1 under
  // rows nobody saw. Now the keys stay locked until the server's run is in, and a lost answer is retried (RECONNECTING), as COAST CLEAR does.
  let synced = false, said = null;   // (said = the start's answer a fresh mount was given)
  /** a day → its look (the tests, the preview + the look page name their own) */
  const lookOf = d => (st && st.themeOf ? st.themeOf(d) : themeOf(d));
  async function resync() {
    let r;
    busy = true; if (kb) kb.lock(true);   // (the keys wait for the server's run — the hook says busy meanwhile)
    try { r = await (said || judge.start()); said = null; } catch (e) {
      busy = false;
      if (gone) return false;
      if (retryable(e)) { note('RECONNECTING', true); if (kb) kb.lock(true); busy = true; await wait(1500); busy = false; return gone ? false : resync(); }
      // (THE BUG HUNT, Dec 21: a REFUSED first start — the keys stay locked, so the line stays too)
      note(synced ? 'NO SIGNAL · TRY AGAIN' : 'COULDN’T OPEN · GO BACK', true); if (!synced) clearTimeout(noteT);
      kb.lock(!synced || !!canGuess(run)); return false;
    }
    busy = false;
    if (gone) return false;
    synced = true;
    if (r.day && lookOf(r.day) !== TH.id && root) { const e = root, s = st; api.unmount(); finished = doneScore = shareH = day = null; api.mount(e, s, r); return true; }   // (the run's own day wears the other look: one fresh mount with this answer)
    startedAt = r.startedAt || startedAt;
    day = r.day || day;
    if (Number.isFinite(r.now)) offset = r.now - Date.now();
    doneScore = r.done != null ? r.done : null;
    run = r.run ? { ...r.run, startedAt: r.run.startedAt || startedAt } : createRun({ day: r.day, uid: st && st.uid, startedAt });
    if (doneScore != null) finished = 'RECORDED';
    scene.sign(runDayKey());   // (THE WRITING on the shrine's post: the run's own day, once the server has said it)
    typed = ''; kb.clear(); kb.el.classList.remove('is-ready'); shut = !!run.done;
    render();
    if (run.done) end();
    else { peepStart(); if (unheard) later(hear, 300); }   // (a slow start's answer: the keys first, then the brook + the birds)
    return true;
  }

  const api = {
    mount(el, state, answer = null) {
      root = el; st = state; gone = false; gen++; said = answer; synced = false;
      judge = (state && state.judge) || createApiJudge();
      const g = state && state.game;
      TH = THEMES[lookOf((answer && answer.day) || (judge.expects && judge.expects()) || (g && g.day))] || THEMES.japan;
      PICS = TH.pics; own = TH.melt; bed = own ? nhBed : pwBed; if (own) root.dataset.th = TH.id;
      run = g && Array.isArray(g.doors) ? g : createRun({ day: g && g.day, uid: state && state.uid, startedAt: (g && g.startedAt) || 0 });
      startedAt = run.startedAt || 0;
      foot = keepFoot(root);   // (before the first fit)
      build();
      render();
      window.addEventListener('keydown', onKeyDown);
      document.addEventListener('visibilitychange', onHide);
      sounds();   // (the sounds' bytes now; they decode on first use — never a wait, never a throw)
      resync();
      window.__password = {
        run: () => run, typed: () => typed, busy: () => busy, finished: () => finished,
        type: w => { for (const ch of String(w).toUpperCase()) kb.key({ key: ch, preventDefault() {} }); },
        enter: () => submit(), back: () => kb.key({ key: 'Backspace', preventDefault() {} }),
        state: () => ({ door: run && run.door, done: !!(run && run.done), guesses: run ? run.doors.map(d => d.guesses.length) : [], typed, busy, reveal: revealing, handoff: revealing, moment: moment || (rising ? 'rise' : ''), look: root && root.dataset.lk, end: !els.end.hidden && els.end.classList.contains('is-in'), ending, doors: doors ? [doors.state(0), doors.state(1)] : [], tag: doors ? doors.text() : '', pic, fit: fit && { s: fit.s, ox: fit.ox, topOff: fit.topOff, botOff: fit.botOff, give: fit.give } }),
        skip: () => { if (skipReveal) skipReveal(); },
        life: () => life, bed: () => bed.log(), theme: () => TH.id,
        flight: () => (flight ? flight.anims() : []),
        resync, share,
      };
    },
    update(state) { st = state; },
    unmount() {
      gone = true; pwSfxStop(); bed.want(null);
      for (const t of timers) clearTimeout(t);
      timers = [];
      clearInterval(clockT);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onHide);
      if (flight) { for (const a of flight.anims()) a.cancel(); flight = null; }
      typed = '';   // (letters typed but not sent are gone with the screen)
      if (ro) ro.disconnect();
      if (foot) { foot.off(); foot = null; }
      if (guard) { guard.off(); guard = null; }
      if (kb) kb.destroy();
      if (doors) doors.destroy();
      if (lookMo) lookMo.disconnect();
      if (scene) scene.destroy();
      for (const L of lettersOf) if (L) L.destroy();
      if (mo) mo.destroy();
      if (life) { life.destroy(); life = null; }
      if (root) { root.removeEventListener('pointerdown', onTap); clear(root); root.classList.remove('pw-screen', 'pw-bare', 'is-reveal', 'is-flood', 'is-cut', 'is-wash', 'is-dusk', 'is-ended', 'is-rise', 'is-fly', 'is-melt', 'is-whole', 'has-heads'); delete root.dataset.th; delete root.dataset.stage; delete root.dataset.lk; root.style.removeProperty('--u'); }
      delete window.__password;
      root = null; kb = null; doors = null; scene = null; lookMo = null; letters = null; lettersOf.length = 0; mo = null; ro = null; fit = null; revealing = false; ending = shut = false; skipReveal = null; still = null; rising = false; unheard = false; dayUi = null; moment = ''; peepAsked = false; gi = 0;
    },
  };
  return api;
}
