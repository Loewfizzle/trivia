// PINBALL — THE LAB (/pinball-lab; docs/pinball.md "THE LAB"): one question, does it feel like a real pinball machine, and can you aim? OPEN, unlisted, NEVER COUNTS, ZERO SERVER CALLS:
// the games live in this browser's localStorage only. SWITCHES: ?seed=word · ?fps=1 · ?sound=0 · ?auto=masher|aimer (a bot plays) · ?practice=1 · ?bounce=calm|calmest · ?show=clamps|beam|two|jackpot|super|escape (practice, right at that moment) · ?talk=0
import { h } from '../../ui/dom.js';
import { installAudio, audioHushed } from '../../audio/engine.js';
import * as REAL from './view.js';
import { dotLine } from './dots.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { createGame, step, press, plunge, powerOf, EV, READY, PULLING, BOUNCE, SHOWS, CLAMPS, BEAM, LIFT, JACKS, SUPER, ESCAPE, needs } from './engine.js';
import { HZ, BALLS, RULES } from './tuning.js';
import { keep, add as addGame, textOf } from './record.js';
import { createHands, wireControls } from './controls.js';
import { createSfx } from './sfx.js';
import { createEars } from './ears.js';
import { createMasher, createAimer } from './bot.js';

const q = new URLSearchParams(location.search), app = document.getElementById('app');
// THE DOOR (the other labs'): a shared module may ask the server for something: on THIS page every request to /api/ stops here
const toApi = u => { try { return new URL(String((u && u.url) || u), location.href).pathname.startsWith('/api/'); } catch { return false; } };
const pageFetch = window.fetch.bind(window), pageBeacon = navigator.sendBeacon ? navigator.sendBeacon.bind(navigator) : null;
window.fetch = (u, o) => (toApi(u) ? Promise.reject(new TypeError('this page never calls the server')) : pageFetch(u, o));
if (pageBeacon) navigator.sendBeacon = (u, d) => (toApi(u) ? true : pageBeacon(u, d));

const kept = { get(k, d) { try { const v = localStorage.getItem(`pn:${k}`); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(`pn:${k}`, JSON.stringify(v)); } catch { /* private mode: this visit */ } } };
const calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches), word36 = () => { const a = new Uint32Array(1); try { crypto.getRandomValues(a); } catch { a[0] = Date.now() * 7919; } return a[0].toString(36); };
const MS = 1000 / HZ, LATE = 250, HOLD = 10, BEST = 'best4', KEEP = 20;   // (ms a step · the most one picture makes up for · a tap lasts at least this many steps · BEST + tuning.js#RULES: a change of the rules or the table = new ones; each bounce has its own best)
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, num = n => n.toLocaleString('en-US');
/** where the three top lanes lie on the plunger's bar (parts of it): measured by the proof, the widest piece of each */
export const ZONES = [[0.7, 0.83], [0.42, 0.585], [0.12, 0.32]];

/** the one line under the score: what he has to do now */
export const GOALS = Object.freeze({ [CLAMPS]: 'HIT THE WHITE ARROWS', [BEAM]: 'SHOOT THE BEAM', [LIFT]: 'TWO BALLS COMING', [JACKS]: 'JACKPOT: RAMPS + LOOPS', [SUPER]: 'SUPER JACKPOT: THE BEAM', [ESCAPE]: 'NEXT SHIP COMING' });
/** the goal line: with one arrow left it says so */
export const goalOf = g => { const n = needs(g); return g.mode === CLAMPS && !(n & (n - 1)) ? 'HIT THE WHITE ARROW' : GOALS[g.mode]; };
/** a button acts on its own press + lift (after play a browser may send no click at all); a click counts only from the keyboard */
function onPress(b, f) {
  let id = null; b.addEventListener('pointerdown', e => { id = e.pointerId; }); b.addEventListener('pointercancel', () => { id = null; });
  b.addEventListener('pointerup', e => { if (id !== e.pointerId) return; id = null; const r = b.getBoundingClientRect(); if (e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 12 && e.clientY < r.bottom + 12) f(); }); b.addEventListener('click', e => { if (e.detail === 0 && !e.pointerType) f(); }); return b;
}

/** THE LOOK: the real table, or ?look=gray = P2's picture. ?step=0..3 = a slow phone's steps, forced */
const GRAY = q.get('look') === 'gray', STEP = /^[0-3]$/.test(q.get('step') || '') ? Number(q.get('step')) : null;

async function boot() {
  if (!GRAY) document.body.classList.add('pn-real');
  app.textContent = ''; const stage = h('div.pn-stage'), notch = h('div.pn-notch'); app.append(stage, notch);
  let view; try { const { createView } = GRAY ? await lazyImport(import('./gray.js'), './gray.js') : REAL; view = createView(stage, { calm, step: STEP }); } catch (e) { console.warn('no picture:', e && e.message); app.textContent = ''; app.append(h('p.pn-nogl', 'This browser has no WebGL: the lab needs it.')); document.body.dataset.ready = '1'; return; }
  // ---- THE SOUND: the site's own engine (the first lift of a finger wakes it), this game's player on it. Polish: whatever fails here, the game plays the same, silent
  let talk = q.has('talk') ? q.get('talk') !== '0' : kept.get('talk', 1) !== 0, sfx = null, ears = null, soundOn = q.has('sound') ? q.get('sound') !== '0' : kept.get('sound', 1) !== 0; try { installAudio(); sfx = createSfx(); sfx.on = soundOn; sfx.talk = talk; ears = createEars(sfx); } catch { sfx = ears = null; }
  const heard = sfx ? sfx.load().catch(() => 0) : Promise.resolve(0), sound = (n, f) => { if (sfx) sfx.play(n, f); };

  // ---- the page
  const scoreText = document.createTextNode('0'), dots = Array.from({ length: BALLS }, () => h('i')), balls = h('div.pn-balls', ...dots), goalText = document.createTextNode(''), scoreDots = GRAY ? null : dotLine('is-score', 1.42, { full: 276, big: true }), goalDots = GRAY ? null : dotLine('is-goal', 1.85, { full: 276 }), hud = h('div.pn-hud', h('div.pn-line', h('div.pn-score', scoreText), scoreDots && scoreDots.el, balls), h('div.pn-goal', goalText), goalDots && goalDots.el), stop = h('button.pn-stop', { type: 'button', hidden: true }, 'STOP');
  const say = h('div.pn-say'), pullLine = h('p'), fill = h('div.pn-fill'), zone = h('div.pn-zone'), pull = h('div.pn-pull', { hidden: true }, pullLine, h('div.pn-bar', zone, fill)), count = h('div.pn-count', { hidden: true }), fpsEl = h('div.pn-fps', { hidden: q.get('fps') !== '1' });
  // ---- THE BOUNCE: two settings, chosen before a game, kept on this phone, the same row on both cards
  let bounce = BOUNCE.includes(q.get('bounce')) ? q.get('bounce') : kept.get('bounce', BOUNCE[0]); if (!BOUNCE.includes(bounce)) bounce = BOUNCE[0]; const bestKey = () => `${BEST}-${bounce}`, rows = [];
  const pick = (label, list, get, set) => { const B = list.map(([v, t]) => onPress(h('button', { type: 'button' }, t), () => { set(v); rows.forEach(f => f()); })), f = () => B.forEach((b, i) => b.setAttribute('aria-pressed', String(list[i][0] === get()))); rows.push(f); f(); return h('div.pn-pick', h('span', label), ...B); };
  const bounceRow = () => pick('BOUNCE', BOUNCE.map(n => [n, n.toUpperCase()]), () => bounce, n => { bounce = n; kept.set('bounce', n); });
  /** the announcer: on at first, kept on this phone */
  const setTalk = v => { talk = v; kept.set('talk', v ? 1 : 0); if (sfx) sfx.talk = v; }, talkRow = () => pick('ANNOUNCER', [[true, 'ON'], [false, 'OFF']], () => talk, setTalk);
  /** a headline: its words, and the same words in lit dots (the gray table: the words alone) */
  const headline = (sel, step, t, color) => { const d = GRAY ? null : dotLine('is-head', step / 2, { align: 'center', color, big: true }), s = h('span', ''), el = h(sel, s, d && d.el); return { el, set(v, c) { if (s.textContent !== v) s.textContent = v; if (d) d.set(v, c); } }; };
  const tap = headline('p.pn-tap', 4, 'LOADING'), prac = h('button.pn-second', { type: 'button' }, 'PRACTICE'), open = h('div.pn-card', tap.el, bounceRow(), talkRow(), prac);
  tap.set('LOADING'); const over = headline('p.pn-over', 3.4), sum = headline('p.pn-sum', 6), best = h('p.pn-best'), ships = h('p.pn-ships'), time = h('p.pn-time'), again = h('button.pn-main', { type: 'button' }, 'PLAY AGAIN'), prac2 = h('button.pn-second', { type: 'button' }, 'PRACTICE'), mine2 = h('button.pn-second', { type: 'button' }, 'COPY FOR CLAUDE'), end = h('div.pn-card.is-end', { hidden: true }, over.el, sum.el, best, ships, time, again, bounceRow(), h('div.pn-two', prac2, mine2));
  app.append(hud, stop, say, pull, count, fpsEl, open, end);

  // ---- the state of the page: open → run (→ held → count) → end
  let loaded = false, mode = 'open', g = createGame('first'), bot = null, simT = 0, lastAt = 0, countT = 0, sayT = 0, endAt = 0, away1 = false, paceN = 0, paceT = 0, paceMost = 0, wantSize = false, seed = 'first', shown0 = '', shown = -1, shownBall = '', shownGoal = '', hint = 0, fps = q.get('fps') === '1';
  const Q = [], since = [0, 0];   // (the presses still to come into the game, in order: [code, its own time])

  // ---- THE FINGERS: every press goes into the queue with its own touch time; the flipper's sound is asked for right here, in the touch's own event
  const hands = createHands({ plunger: () => mode === 'run' && !bot && (g.phase === READY) && !Q.some(e => e[0] === 'P'), put(code, t) {
    if (mode !== 'run' || bot || g.over) { if (code === 'l' || code === 'r') Q.push([code, t]); return; } Q.push([code, t]); if (code === 'L' || code === 'R') { sound('flip-up'); if (hint === 1) hint = 9; } else if (code === 'l' || code === 'r') sound('flip-down');
  } });
  wireControls(stage, { hands, live: () => mode === 'run' || mode === 'count' || mode === 'held', onTap: () => { if (mode === 'open' && panel.hidden) start(false); } });

  /** the presses whose time has come (`to` ms): in order, one change a side a step, and a tap always lasts HOLD steps: none is ever lost */
  function feed(to) {
    let was = 0; for (let i = 0; i < Q.length && Q[i][1] < to;) {
      const c = Q[i][0], k = c === 'L' || c === 'l' ? 0 : c === 'R' || c === 'r' ? 1 : 2, bit = 1 << k; if (was & bit) { i++; continue; }
      if ((c === 'l' || c === 'r') && g.flip[k].on && g.t - since[k] < HOLD) { was |= bit; i++; continue; }
      was |= bit; Q.splice(i, 1); if (k < 2) { if (press(g, k, c === 'L' || c === 'R' ? 1 : 0) && g.flip[k].on) since[k] = g.t; } else plunge(g, c === 'P' ? 1 : c === 'p' ? 0 : null);
    }
  }
  const one = () => { simT += MS; feed(simT); if (bot) bot.act(g); step(g); if (g.ev.length) { view.hear(g.ev); hear(g.ev); } if (ears) ears.step(g); };
  function hear(ev) { for (const [w] of ev) { if (w === EV.LAUNCH && hint === 0) hint = 1; else if (w === EV.BALL) hint = 9; else if (w === EV.FLIP && bot) sound('flip-up'); else if (w === EV.DROP && bot) sound('flip-down'); } }
  const line = (t, s) => { if (say.textContent !== t) say.textContent = t; say.classList.add('is-on'); sayT = s; };

  function start(practice, show = practice ? '' : q.get('show') || '') {
    if (!loaded) return; seed = q.get('seed') || word36(); shown0 = show; g = createGame(seed, { practice: practice || !!show || q.get('practice') === '1', bounce, show }); const who = q.get('auto'); bot = who === 'masher' ? createMasher(seed) : who === 'aimer' ? createAimer(seed) : null;
    Q.length = 0; paceN = paceT = paceMost = 0; mode = 'run'; simT = performance.now(); hint = g.practice ? 9 : 0; sayT = 0; say.classList.remove('is-on'); open.hidden = end.hidden = panel.hidden = labBtn.hidden = true; stop.hidden = !g.practice; balls.hidden = g.practice; shown = -1; shownBall = shownGoal = ''; if (ears) { sfx.rest(false); sfx.quiet(); ears.reset(); } paint();
  }
  const lostOf = r => { const n = { left: 0, right: 0, middle: 0 }; for (const k of r.lost) n[k]++; return Object.entries(n).filter(e => e[1]).map(([k, v]) => (v > 1 ? `${v} ${k}` : k)).join(', ') || '-'; };
  function finish() {
    mode = 'end'; keepGame(); endAt = performance.now(); hands.empty(endAt); Q.length = 0; const was = kept.get(bestKey(), 0), s = g.score, secs = g.t / HZ, auto = !!bot, rec = { at: new Date().toISOString().slice(0, 16), seed, s, t: Math.round(secs), lost: g.lost.map(l => l[0]), tried: g.tried, lit: g.litMade, made: g.made, b: BOUNCE[g.bounce], fps: paceT > 1000 ? Math.round(1000 * paceN / paceT) : null, slow: Math.round(paceMost), step: view.step ?? '-', cuts: g.cuts, beams: g.beams, jacks: g.jackpots, freed: g.freed, v: RULES };
    if (!auto) { kept.set('runs', [...kept.get('runs', []), rec].slice(-KEEP)); if (s > was) kept.set(bestKey(), s); } over.set('GAME OVER'); sum.set(num(s)); best.textContent = s > was && !auto ? 'NEW BEST' : `BEST ${num(was)}`; best.classList.toggle('is-new', s > was && !auto); ships.textContent = `SHIPS FREED ${g.freed}`; time.textContent = `TIME ${clock(secs)}`;
    const it = g; setTimeout(() => { if (mode === 'end' && g === it) { end.hidden = false; labBtn.hidden = false; pull.hidden = true; say.classList.remove('is-on'); if (ears && s > was && !auto) ears.best(); } }, 900);
  }
  /** every game (never a bot's) is kept with all its presses: the last 10, a practice game goes first (record.js) */
  function keepGame() { if (bot || !g.log.length) return; try { const r = keep(g, { at: new Date().toISOString().slice(0, 16), show: shown0 }); if (r.log.length < 60000) kept.set('games', addGame(kept.get('games', []), r)); } catch (e) { console.warn('this game is not kept:', e && e.message); } }
  /** practice stops: back to the start */
  function leave() { keepGame(); mode = 'open'; hands.empty(performance.now()); Q.length = 0; g = createGame('first'); bot = null; stop.hidden = true; balls.hidden = false; open.hidden = labBtn.hidden = false; pull.hidden = true; say.classList.remove('is-on'); if (sfx) sfx.quiet(); shown = -1; shownBall = ''; paint(); }

  /** the numbers + the plunger's bar: written only when they changed */
  function paint() {
    if (g.score !== shown) { shown = g.score; scoreText.data = g.practice ? 'PRACTICE' : num(g.score); if (scoreDots) scoreDots.set(scoreText.data); } const left = g.over ? 0 : BALLS - g.ball + 1, key = `${left}`; if (key !== shownBall) { shownBall = key; dots.forEach((d, i) => d.classList.toggle('is-gone', i >= left)); }
    if (!GRAY && (g.mode === ESCAPE) !== away1) { away1 = g.mode === ESCAPE; hud.classList.toggle('is-open', away1); }   // (he flies off in front of the display's dark strip, under its letters)
    const goal = mode === 'open' || g.over ? '' : goalOf(g); if (goal !== shownGoal) { shownGoal = goal; goalText.data = goal; if (goalDots) goalDots.set(goal, /BEAM|JACKPOT|BALLS/.test(goal) ? '#5fe8ff' : '#eafcff'); }
    const wait = mode !== 'open' && mode !== 'end' && (g.phase === READY || g.phase === PULLING) && !bot; if (pull.hidden === wait) { pull.hidden = !wait; if (wait) { const z = ZONES[g.skill]; zone.style.left = `${z[0] * 100}%`; zone.style.width = `${(z[1] - z[0]) * 100}%`; zone.hidden = !g.skillOn; pullLine.textContent = g.ball === 1 && !g.practice ? 'HOLD, THEN LET GO' : ''; } } if (wait) fill.style.transform = `scaleX(${powerOf(g) / 1000})`;
  }
  const size = () => { wantSize = false; const L = view.resize(notch.offsetHeight || 0); hud.style.top = `${GRAY ? L.hud : Math.max(3, L.hud - 5)}px`; stop.style.top = `${Math.max(0, L.hud - 9)}px`; say.style.bottom = view.S.h >= 760 ? '18px' : '5px'; };

  // ---- one picture
  const times = []; let fpsT = 0, frames = 0, soft = 0;
  function frame(now) {
    requestAnimationFrame(frame); const raw = lastAt ? now - lastAt : 0, dt = Math.min(0.1, raw / 1000); lastAt = now;
    if (mode === 'run' && raw > 0 && raw < 1000) { paceN++; paceT += raw; if (raw > paceMost) paceMost = raw; }
    if (fps) { times.push(raw); if (times.length > 120) times.shift(); if (now - fpsT > 500) { fpsT = now; const s = [...times].sort((a, b) => a - b), I = view.renderer.info.render; fpsEl.textContent = `${Math.round(1000 * s.length / s.reduce((a, b) => a + b, 0))} fps · slowest ${s[s.length - 1].toFixed(0)} ms · ${view.draws ?? I.calls} draws · ${Math.round((view.tris ?? I.triangles) / 1000)}k · step ${view.step ?? '-'}`; } }
    if (mode === 'count') { countT -= dt; const n = Math.ceil(countT / 0.7); if (countT <= 0) { mode = 'run'; count.hidden = true; simT = performance.now(); if (sfx) sfx.rest(false); } else if (count.textContent !== String(n)) count.textContent = String(n); }
    if (mode === 'run') {
      let to = now; if (Q.length) to = Math.max(to, Math.min(performance.now(), Q[Q.length - 1][1] + MS)); if (to - simT > LATE) simT = to - LATE;   // (a picture that took far too long: the clock waits for the game, no step is skipped)
      if (raw > 60 && !soft) soft = 6; if (soft) to = simT + (to - simT) / soft--;   // (after one long picture the browser draws BEFORE it hands over the touches that waited: caught up over six pictures, each still finds its own time)
      while (simT + MS <= to && mode === 'run') { one(); if (g.over) finish(); } frames++; if (ears) ears.roll(g, mode === 'run');
      if (mode === 'run' && !g.practice && g.ball === 1 && !bot) { if (hint === 1 && g.phase !== READY && g.phase !== PULLING) line('TAP LEFT OR RIGHT', 0.3); }
    }
    if (sayT > 0) { sayT -= dt; if (sayT <= 0) say.classList.remove('is-on'); }
    if (wantSize && (mode !== 'run' || g.phase !== 2)) size();   // (never while a ball moves)
    paint(); view.attract = mode === 'open'; view.draw(g, mode === 'held' || mode === 'count' ? 0 : dt, mode === 'run' ? now : 0);
  }

  // ---- away = held; back = 3 2 1, not one step lost
  function away() { if (sfx) sfx.rest(true); if (mode === 'run' || mode === 'count') { hands.empty(performance.now(), true); for (const e of Q) { const c = e[0]; if (c === 'P' || c === 'p' || c === 'x') plunge(g, c === 'P' ? 1 : c === 'p' ? 0 : null); else press(g, c.toLowerCase(), c < 'a' ? 1 : 0); } Q.length = 0; mode = 'held'; } }
  function back() { if (mode !== 'held') { if (sfx) sfx.rest(false); return; } mode = 'count'; countT = 2.1; count.textContent = ''; count.hidden = false; lastAt = 0; }
  document.addEventListener('visibilitychange', () => (document.hidden ? away() : back())); window.addEventListener('pagehide', away); window.addEventListener('pageshow', () => { if (!document.hidden) back(); });
  window.addEventListener('blur', () => { if (!document.hasFocus || !document.hasFocus()) away(); }); window.addEventListener('focus', () => { if (!document.hidden) back(); });

  // ---- the buttons (a finger's lift on the start card starts: an iPhone unlocks the sound at the lift)
  open.addEventListener('pointerup', e => { if (!e.target.closest('.pn-pick, button') && mode === 'open' && panel.hidden) start(false); }); onPress(prac, () => { if (mode === 'open') start(true); });
  onPress(again, () => { if (mode === 'end' && performance.now() - endAt > 1200) start(false); }); onPress(prac2, () => { if (mode === 'end') start(true); }); onPress(stop, leave);

  // ---- the LAB panel (never during play)
  const labBtn = onPress(h('button.pn-lab', { type: 'button' }, 'LAB'), () => { panel.hidden = !panel.hidden; note.textContent = ''; paintPanel(); }), out = h('textarea', { hidden: true, readonly: true }), note = h('p'), list = h('div'), hush = h('p', { hidden: true }, 'The site’s own sound is off on this phone: turn it on with the button at the top right of the city.');
  const toggle = (label, get, set) => { const b = onPress(h('button', { type: 'button' }, label), () => { set(!get()); paintPanel(); }); b.paint = () => b.setAttribute('aria-pressed', String(!!get())); return b; };
  const sws = [toggle('SOUND', () => soundOn, v => { soundOn = v; kept.set('sound', v ? 1 : 0); if (sfx) sfx.on = v; }), toggle('ANNOUNCER', () => talk, v => { setTalk(v); rows.forEach(f => f()); }), toggle('SHOW FPS', () => fps, v => { fps = v; fpsEl.hidden = !v; })];
  const runsText = () => ['date, seed, bounce, score, seconds, balls lost (left / right outlane, middle), lit shots tried, lit shots made, made (left ramp, right loop, left loop, right ramp), clamps hit, beams, jackpots, ships freed, rules, pictures a second, slowest picture (ms), step', ...kept.get('runs', []).map(r => [r.at, r.seed, r.b || '-', r.s, r.t, r.lost.join(' '), r.tried, r.lit, r.made.join(' '), r.cuts ?? '-', r.beams ?? '-', r.jacks ?? '-', r.freed ?? '-', r.v, r.fps ?? '-', r.slow ?? '-', r.step ?? '-'].join(', '))].join('\n');
  const copyOut = (t, n, done) => { const no = () => { panel.hidden = false; paintPanel(); out.hidden = false; out.value = t; out.focus(); out.select(); note.textContent = 'Copy it from the box.'; }; try { navigator.clipboard.writeText(t).then(() => done(`${n} ${n === 1 ? 'GAME' : 'GAMES'} COPIED`), no); } catch { no(); } };
  const copy = onPress(h('button', { type: 'button' }, 'COPY MY RUNS'), () => { const t = runsText(); copyOut(t, t.split('\n').length - 1, s => { note.textContent = s; }); });
  // COPY FOR CLAUDE: his last three real games with every press; the button itself says what happened
  const mineText = () => textOf(kept.get('games', [])), copyMine = b => { const { text, games } = mineText(); const say1 = s => { b.textContent = s; clearTimeout(b.back); b.back = setTimeout(() => { b.textContent = 'COPY FOR CLAUDE'; }, 2500); }; if (!games) say1('NO GAMES YET'); else copyOut(text, games, say1); };
  const mine = onPress(h('button', { type: 'button' }, 'COPY FOR CLAUDE'), () => copyMine(mine)); onPress(mine2, () => { if (mode === 'end') copyMine(mine2); });
  const shows = SHOWS.map(n => onPress(h('button', { type: 'button' }, n === 'two' ? 'TWO BALLS' : n.toUpperCase()), () => start(true, n)));
  const panel = h('div.pn-panel', { hidden: true }, h('h3', 'PRACTICE, RIGHT AT'), h('div.pn-row.is-three', ...shows), h('h3', 'THE LAST 20 GAMES'), list, h('div.pn-row', mine, copy), note, out, h('h3', 'SWITCHES'), h('div.pn-row', ...sws), hush, h('p.pn-credits', 'Ship model: Meshy. Concept art created with Grok. Letters: Orbitron and Chakra Petch (SIL Open Font License). The sounds and the announcer: generated with ElevenLabs.'));
  const paintPanel = () => {
    sws.forEach(b => b.paint()); hush.hidden = !(soundOn && sfx && audioHushed()); const R = [...kept.get('runs', [])].reverse(); list.textContent = '';
    list.append(R.length ? h('table.pn-runs', h('tr', h('th', 'Score'), h('th', 'Time'), h('th', 'Arrows hit'), h('th', 'Freed'), h('th', 'Balls lost')), ...R.map(r => h('tr', h('td', num(r.s)), h('td', clock(r.t)), h('td', `${r.lit} of ${r.tried}`), h('td', String(r.freed ?? '-')), h('td', lostOf(r))))) : h('p', 'No games on this phone yet.'));
  };
  app.append(labBtn, panel); paintPanel();

  new ResizeObserver(() => { const w = stage.clientWidth; if (mode === 'run' && g.phase === 2 && Math.abs(w - view.S.w) > 40) { away(); size(); back(); } else wantSize = true; }).observe(stage); size();
  // (tests: the game, the view, the page's mode)
  window.__pn = { sfx, ears, view, game: () => g, mode: () => mode, start, runsText, mineText, queue: Q, hands, hold: on => { mode = on ? 'held' : 'run'; simT = performance.now(); }, set: x => { g = x; }, drive: b => { bot = b; }, frames: () => frames, step, EV };
  view.warm(g); requestAnimationFrame(frame); document.body.dataset.ready = '1';
  // (the phone took the picture away: the game waits, then 3 2 1)
  view.renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); away(); }); view.renderer.domElement.addEventListener('webglcontextrestored', () => { if (!document.hidden) back(); });
  // (the words on the floor are drawn with the page's own letters, as soon as they are here)
  const letters = Promise.resolve().then(() => document.fonts.load('900 40px Orbitron', 'BALL')).then(() => { if (mode === 'open' || mode === 'end') view.letters(); }).catch(() => 0);
  Promise.all([Promise.race([Promise.all([heard, letters]), new Promise(r => setTimeout(r, 3000))]), view.ready || 0]).then(() => { if (view.ready) view.warm(g); loaded = true; window.__ready = performance.now(); document.body.dataset.loaded = '1'; tap.set('TAP TO START'); if (q.get('auto') || q.get('show')) start(false); });
}
boot();
