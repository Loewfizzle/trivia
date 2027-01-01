// THE ALIEN RUNNER — THE LAB (/alien-lab; docs/alienrun.md "THE LAB"): one question, is the running fun? OPEN, unlisted, NEVER COUNTS, ZERO SERVER CALLS:
// the runs live in this browser's localStorage only. SWITCHES: ?seed=word · ?stage=moon|flight|farm|ny|ts · ?trip=2 … · ?auto=1 (the bot plays; auto=bold: every big cell) · ?fps=1 · ?real=0 (the old test colors) · ?sound=0 · ?crashshield=0 (R6: the crash gives no shield back; such a run = practice)
import { h } from '../../ui/dom.js';
import { createView } from './view.js';
import { wireControls } from './controls.js';
import { createBot } from './bot.js';
import { createRun, step, swipe, metersOf, scoreOf, tripsOf, EV } from './engine.js';
import { STAGES, KINDS, HZ, MOON, FLIGHT, CRASH, BEAM, SHIELDS, CELL_PTS, TRIP_PTS, TS, BIG, J, D, X, KIND } from './tuning.js';
import { COLOR } from './colors.js';
import { installAudio, audioHushed } from '../../audio/engine.js';
import { createSfx } from './sfx.js';
import { nearLine } from './card.js';
import { createEars } from './ears.js';
import { beamTime, LIFT } from './places.js';
import { layAhead } from './course.js';

const q = new URLSearchParams(location.search), app = document.getElementById('app');
// THE DOOR (the other labs'): a shared module may ask the server for something: on THIS page every request to /api/ stops here
const toApi = u => { try { return new URL(String((u && u.url) || u), location.href).pathname.startsWith('/api/'); } catch { return false; } };
const pageFetch = window.fetch.bind(window), pageBeacon = navigator.sendBeacon ? navigator.sendBeacon.bind(navigator) : null;
window.fetch = (u, o) => (toApi(u) ? Promise.reject(new TypeError('this page never calls the server')) : pageFetch(u, o));
if (pageBeacon) navigator.sendBeacon = (u, d) => (toApi(u) ? true : pageBeacon(u, d));

const kept = { get(k, d) { try { const v = localStorage.getItem(`ar:${k}`); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(`ar:${k}`, JSON.stringify(v)); } catch { /* private mode: this visit */ } }, del(k) { try { localStorage.removeItem(`ar:${k}`); } catch { /* fine */ } } };
const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const stageOf = id => STAGES.findIndex(s => s.id === id && !s.join);
const opt = { seed: /^[a-z0-9-]{1,24}$/i.test(q.get('seed') || '') ? q.get('seed') : null, stage: Math.max(0, stageOf(q.get('stage'))), trip: Math.max(0, Math.min(30, (Number(q.get('trip')) || 1) - 1)), auto: q.get('auto') || '', real: q.get('real') !== '0', noShield: q.get('crashshield') === '0', fps: q.get('fps') === '1', same: false };
const word36 = () => { const a = new Uint32Array(1); try { crypto.getRandomValues(a); } catch { a[0] = Date.now() * 7919; } return a[0].toString(36); };

function boot() {
  app.textContent = '';
  const stage = h('div.ar-stage'), flash = h('div.ar-flash'); app.append(stage, flash);
  let view; try { view = createView(stage, { calm }); } catch { app.textContent = ''; app.append(h('p.ar-nogl', 'This browser has no WebGL: the lab needs it.')); document.body.dataset.ready = '1'; return; }

  // ---- THE SOUND: the site's own engine (the first tap wakes it), this game's player on it, the ears on the run. Polish: whatever fails here, the game plays the same, silent
  let sfx = null, ears = null, soundOn = q.has('sound') ? q.get('sound') !== '0' : kept.get('sound', 1) !== 0; try { installAudio(); sfx = createSfx(); sfx.on = soundOn; ears = createEars(sfx); view.state.onStep = m => { if (mode === 'run' && freeze <= 0) ears.step(m); }; } catch { sfx = ears = null; }
  const heard = sfx ? sfx.load().catch(() => 0) : Promise.resolve(0);

  // ---- the numbers
  const NS = 'http://www.w3.org/2000/svg', shieldArt = () => { const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 26 30'); p.setAttribute('d', 'M13 1 L25 5 V15 C25 22 20 27 13 29 C6 27 1 22 1 15 V5 Z'); p.setAttribute('fill', 'currentColor'); s.append(p); return s; };
  const shields = Array.from({ length: SHIELDS }, () => h('span.ar-shield', shieldArt())), mText = document.createTextNode('0'), plus = h('b.ar-plus', `+${BIG.worth * CELL_PTS}`), cText = document.createTextNode('0'), cEl = h('div.ar-c', h('i'), cText);
  const hud = h('div.ar-hud', h('div.ar-shields', ...shields), h('div.ar-m', mText, plus), cEl), word = h('div.ar-word'), sayEl = h('div.ar-say'), count = h('div.ar-count', { hidden: true }), fpsEl = h('div.ar-fps', { hidden: !opt.fps });
  app.append(hud, word, sayEl, count, fpsEl);
  const sw = hex => h('i', { style: { background: `#${hex.toString(16).padStart(6, '0')}` } }), line = (hex, a, b) => h('li', sw(hex), a, h('small', b));
  // THE START CARD: the four moves, an arrow each, a little picture each: the white edge says which (R2). The old color key only with the test colors on.
  const draw = (box, ...paths) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', box); s.setAttribute('aria-hidden', 'true'); for (const [d, fill, line] of paths) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', fill || 'none'); if (line) { p.setAttribute('stroke', line); p.setAttribute('stroke-width', '4'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); } s.append(p); } return s; };
  const UP = 'M16 28 V5 M7 14 L16 5 L25 14', DOWN = 'M16 4 V27 M7 18 L16 27 L25 18', SIDE = 'M3 16 H29 M10 8 L2.5 16 L10 24 M22 8 L29.5 16 L22 24', G1 = '#7f8a99', G2 = '#565f6d', ROAD = 'M2 43 H62 V45 H2 Z';
  const move = (arrow, a, b, ...pic) => h('li', draw('0 0 32 32', [arrow, '', '#fff']), h('span', a, h('small', b)), draw('0 0 64 46', [ROAD, G2], ...pic));
  const moves = h('ul.ar-moves', move(UP, 'JUMP', 'white edge on top', ['M10 24 H54 V43 H10 Z', G1], ['M10 20 H54 V26 H10 Z', '#fff']), move(DOWN, 'DUCK', 'white edge underneath', ['M10 1 H54 V24 H10 Z', G1], ['M10 22 H54 V28 H10 Z', '#fff']), move(SIDE, 'GO AROUND', 'no white edge', ['M18 2 H46 V43 H18 Z', G1]),
    move(UP, 'BOUNCE', 'land on a cow', ['M14 14 H46 V31 H42 V43 H37 V31 H23 V43 H18 V31 H14 Z M46 9 H57 V20 H46 Z', '#eef0ee'], ['M20 14 H29 V24 H20 Z M35 20 H42 V31 H35 Z M50 9 H57 V15 H50 Z', '#17171b']));
  const tap = h('p.ar-tap', 'LOADING'), open = h('div.ar-card', tap, moves, h('ul.ar-key', line(COLOR.jump, 'JUMP', 'swipe up'), line(COLOR.duck, 'DUCK', 'swipe down'), line(COLOR.lane, 'CHANGE LANE', 'swipe sideways'), line(COLOR.bounce, 'BOUNCE', 'jump on her'), line(COLOR.cell, 'FUEL CELL', `+${CELL_PTS}`)));
  const by = h('p.ar-by'), where = h('p.ar-where'), score = h('p.ar-score'), sum = h('p.ar-sum'), best = h('p.ar-best'), close = h('p.ar-near', { hidden: true }), again = h('button.ar-again', { type: 'button' }, 'PLAY AGAIN'), end = h('div.ar-end', { hidden: true }, by, where, score, sum, best, close, again);
  app.append(open, end);

  // ---- the state of the page: open → run (→ held → count) → end
  let loaded = false, mode = 'open', run = createRun('first', { stage: MOON }), bot = null, acc = 0, freeze = 0, lastAt = 0, endAt = 0, seed = 'first', shown = { s: -1, c: -1 }, fl = 0, flV = 5, sayT = 0, wordT = 0, countT = 0;
  const prev = { d: run.d, x: 0, y: 0 }, keep = () => { prev.d = run.d; prev.x = run.x; prev.y = run.y; };
  const taught = kept.get('taught', {});
  /** real colors on / off: the props, the start card, the bar + the cells of the page */
  const colors = () => { view.look(opt.real); app.classList.toggle('is-real', opt.real); };
  colors();
  // (a run that never got its end: the page was closed in it)
  { const l = kept.get('live', null); if (l) { l.quit = 1; pushRun(l); kept.del('live'); } }
  function pushRun(r) { const a = kept.get('runs', []); a.push(r); kept.set('runs', a.slice(-50)); }
  const rowOf = quit => ({ at: new Date().toISOString().slice(0, 16), seed, trip: run.trip + 1, from: `${STAGES[run.stage0].id}${run.trip0 ? run.trip0 + 1 : ''}`, m: metersOf(run), c: run.cells, s: scoreOf(run), t: Math.round(run.t / HZ), end: run.over ? `${STAGES[run.stage].id}/${KINDS[run.cause].id}` : STAGES[run.stage].id, hits: run.hits.map(x => `${KINDS[x[0]].id}@${Math.round(x[1] / HZ)}`), big: run.big, miss: run.missed, stage: `${STAGES[run.stage].id}${run.trip ? run.trip + 1 : ''}`, col: opt.real ? 'real' : 'test', cs: run.crashShield ? 1 : 0, v: 'R9', quit: quit ? 1 : 0, next: null, pr: practice() ? 1 : 0, ms: Date.now() });
  const practice = () => run.stage0 !== MOON || run.trip0 > 0 || !run.crashShield || !!bot;

  function start() {
    if (!loaded) return;
    if (mode === 'run' && run.t > HZ && !run.over) pushRun(rowOf(true));
    const a = kept.get('runs', []), l = a[a.length - 1]; if (l && l.next == null && l.ms) { l.next = Math.round((Date.now() - l.ms) / 1000); kept.set('runs', a); }
    seed = opt.same && seed !== 'first' ? seed : opt.seed || word36(); run = createRun(seed, { stage: opt.stage, trip: opt.trip, crashShield: !opt.noShield }); bot = opt.auto ? createBot({ seed, cow: true, bold: opt.auto === 'bold' }) : null;
    mode = 'run'; acc = 0; freeze = 0; keep(); view.reset(); view.best(kept.get('best9', 0)); fadeHud(1); open.hidden = end.hidden = true; panel.hidden = true; count.hidden = true; labBtn.hidden = true; hud.classList.add('is-on'); shown = { s: -1, c: -1 }; flV = 5; fl = 0; flash.style.opacity = '0'; sayEl.classList.remove('is-on'); word.classList.remove('is-on'); paintShields(-1); kept.del('live'); if (ears) { sfx.rest(false); sfx.quiet(); ears.reset(); }
  }
  function finish() {
    mode = 'end'; endAt = performance.now(); if (sayT > 0) sayT = 1; wordT = 0; word.classList.remove('is-on'); kept.del('live'); pushRun(rowOf(false));
    const s = scoreOf(run), m = metersOf(run), trips = tripsOf(run), pr = practice(), was = kept.get('best9', 0); if (!pr && s > was) kept.set('best9', s);   // (best9: R9's track + the 500 a trip; a next change of the rules or the track = a new one)
    by.textContent = KINDS[run.cause].name; where.textContent = `${STAGES[run.stage].name}${run.trip ? ` · TRIP ${run.trip + 1}` : ''}`; score.textContent = s.toLocaleString('en-US');
    sum.textContent = `${m.toLocaleString('en-US')} m + ${run.cells} × ${CELL_PTS}${trips ? ` + ${trips > 1 ? `${trips} × ` : ''}${TRIP_PTS}` : ''} · ${Math.floor(run.t / 3600)}:${String(Math.floor(run.t / HZ) % 60).padStart(2, '0')}`;
    best.textContent = pr ? 'PRACTICE' : s > was ? 'NEW BEST' : `YOUR BEST ${was.toLocaleString('en-US')}`; best.classList.toggle('is-new', !pr && s > was); const n = pr ? '' : nearLine(run.d, s, was); close.textContent = n; close.hidden = !n; end.classList.toggle('is-near', !!n);
    view.knock(run); const it = run; setTimeout(() => { if (mode === 'end' && run === it) { end.hidden = false; labBtn.hidden = false; hud.classList.remove('is-on'); if (ears) ears.card(!pr && s > was); } }, 1000);   // (he falls first: 0.8 s; the run was saved at the hit)
  }
  function paintShields(broke) { shields.forEach((el, i) => { const gone = i >= run.shields; el.classList.toggle('is-gone', gone); el.classList.toggle('is-break', i === broke); }); }
  const say = (t, ms = 1600) => { sayEl.textContent = t; sayEl.classList.add('is-on'); sayT = ms; }, pop = (v, decay) => { fl = Math.max(fl, calm ? v * 0.4 : v); flV = decay; };

  /** the counter's little bump */
  let bp = null; const bump = big => { try { if (bp) bp.cancel(); bp = cEl.animate([{ transform: `scale(${big ? 1.4 : 1.16})` }, { transform: 'none' }], { duration: big ? 260 : 140, easing: 'ease-out' }); } catch { /* polish */ } };
  /** the short +50 beside the score */
  let pl = null;
  const fifty = () => { try { if (pl) pl.cancel(); pl = plus.animate(calm ? [{ opacity: 1 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }] : [{ opacity: 0, transform: 'translateY(8px) scale(0.7)' }, { opacity: 1, transform: 'translateY(0) scale(1.15)', offset: 0.18 }, { opacity: 1, transform: 'none', offset: 0.65 }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 700, easing: 'ease-out' }); } catch { /* polish */ } };
  function hear(ev) {
    for (const [w, a, b] of ev) {
      if (w === EV.CELL) { view.cell(!!b); if (!calm) bump(!!b); if (b) fifty(); } else if (w === EV.JUMP) taught.JUMP = 1; else if (w === EV.DUCK) taught.DUCK = 1; else if (w === EV.LAND) view.dust(a === 1);
      else if (w === EV.BOUNCE) { view.cow(run.course.obs.findIndex((o, i) => o.k === KIND.c && run.done[i] && Math.abs(o.d - run.d) < 60000 * 6)); }
      else if (w === EV.HIT) { view.hit(run, a, run.over); paintShields(run.shields); pop(0.75, 5); freeze = 0.05; }
      else if (w === EV.NEAR) view.sparks(b);
      else if (w === EV.SHIELD) { paintShields(-1); say('SHIELD +1', 1400); } else if (w === EV.STAGE) { flash.style.background = a === FLIGHT ? '#7dffa8' : '#fff'; if (a === FLIGHT) { pop(0.4, 4); view.board(); } if (a === CRASH) pop(1, 3.4); if (a === MOON) pop(1, 2.2); }
    }
  }
  /** the one word, the first time only: the row ahead asks for a move he never made on this phone */
  function teach() {
    if (bot || run.stage === FLIGHT || run.stage === CRASH) { if (wordT > 0) { wordT = 0; word.classList.remove('is-on'); } return; }
    const R = run.course.rows; let r = null; for (let i = run.r0; i < R.length; i++) if (R[i].end > run.d) { r = R[i]; break; }
    const near = r && r.d - run.d < 1.5 * run.v * HZ && r.d > run.d, ch = near ? r.l[run.lane] : '.', rule = ch === '.' ? 0 : KINDS[KIND[ch]].rule, w = rule === J ? 'JUMP' : rule === D ? 'DUCK' : rule === X ? 'SWIPE' : '';
    if (w && !taught[w] && run.st === 0) { if (word.textContent !== w || !wordT) { word.textContent = w; word.style.color = opt.real ? '#fff' : `#${(rule === J ? COLOR.jump : rule === D ? COLOR.duck : 0xff6a62).toString(16).padStart(6, '0')}`; word.classList.add('is-on'); } wordT = 1; }
    else if (wordT) { wordT = 0; word.classList.remove('is-on'); kept.set('taught', taught); }
  }

  let hudA = 1; const fadeHud = v => { if (v === hudA) return; hudA = v; hud.style.opacity = v === 1 ? '' : v.toFixed(3); };

  // ---- one frame
  const times = []; let fpsT = 0, frames = 0;
  function frame(now) {
    requestAnimationFrame(frame); const raw = lastAt ? (now - lastAt) / 1000 : 0; lastAt = now; const dt = Math.min(0.1, raw);
    if (opt.fps) { times.push(raw * 1000); if (times.length > 120) times.shift(); if (now - fpsT > 500) { fpsT = now; const s = [...times].sort((a, b) => a - b), I = view.renderer.info.render; fpsEl.textContent = `${Math.round(1000 * s.length / s.reduce((a, b) => a + b, 0))} fps · slowest ${s[s.length - 1].toFixed(0)} ms · ${I.calls} draws · ${Math.round(I.triangles / 1000)}k`; } }
    if (mode === 'count') { countT -= dt; const n = Math.ceil(countT / 0.7); if (countT <= 0) { mode = 'run'; count.hidden = true; } else if (count.textContent !== String(n)) { count.textContent = String(n); } }
    if (mode === 'end' && freeze > 0) freeze -= dt;
    if (mode === 'run') {
      if (freeze > 0) freeze -= dt; else {
        acc = Math.min(acc + dt * HZ, 7);
        while (acc >= 1 && mode === 'run') { acc -= 1; keep(); if (bot) bot.act(run); step(run); if (ears) ears.tick(run); if (run.ev.length) hear(run.ev); if (run.over) finish(); if (freeze > 0) { acc = 0; break; } }
      }
      // the beam (by the way, never by a clock): the numbers fade out as it begins, back on the moon; its flash hides the cut
      const tb = run.stage === BEAM ? beamTime(view.part(run.d)) : 0; if (tb > LIFT.in) pop(Math.min(1, (tb - LIFT.in) / (LIFT.flash - LIFT.in)), 2.2); fadeHud(tb > 0 ? Math.max(0, 1 - tb / LIFT.light) : 1);
      if (run.stage === TS && view.part(run.d) > 0.72) layAhead(run.seed, run.trip + 1);   // (the next trip's track, a piece a picture)
      if (mode === 'run') teach(); frames++;
      if (frames % 4 === 0 || run.over || run.cells !== shown.c) { const s = scoreOf(run); if (s !== shown.s) { shown.s = s; mText.data = String(s); } } if (run.cells !== shown.c) { shown.c = run.cells; cText.data = String(run.cells); }
    }
    if (fl > 0) { fl = Math.max(0, fl - dt * flV * Math.max(0.25, fl)); if (fl < 0.02) fl = 0; flash.style.opacity = fl.toFixed(3); }
    if (sayT > 0) { sayT -= dt * 1000; if (sayT <= 0) sayEl.classList.remove('is-on'); }
    if (mode !== 'held') view.draw(run, prev, mode === 'run' && freeze <= 0 ? Math.min(1, acc) : 1, freeze > 0 || mode === 'count' ? 0 : dt);
  }

  // ---- away = held; back = 3 2 1
  function away() { if (sfx) sfx.rest(true); if (mode === 'run' || mode === 'count') { mode = 'held'; if (run.t > HZ) kept.set('live', rowOf(true)); } }
  function back() { if (sfx) { sfx.rest(false); ears.again(); } if (mode !== 'held') return; kept.del('live'); mode = 'count'; countT = 2.1; count.textContent = ''; count.hidden = false; lastAt = 0; }
  document.addEventListener('visibilitychange', () => (document.hidden ? away() : back())); window.addEventListener('pagehide', away); window.addEventListener('pageshow', () => { if (!document.hidden) back(); });
  window.addEventListener('blur', () => { if (!document.hasFocus || !document.hasFocus()) away(); }); window.addEventListener('focus', () => { if (!document.hidden) back(); });

  // ---- the thumb
  wireControls(stage, { live: () => mode === 'run' || mode === 'count', onSwipe: d => { if (mode === 'run') { if (!bot && swipe(run, d)) { if (d === 'l' || d === 'r') taught.SWIPE = 1; } } }, onTap: () => { if (mode === 'open') { if (panel.hidden) start(); else panel.hidden = true; } else if (mode === 'held') back(); else if (mode === 'end' && !end.hidden) start(); } });
  // (the start card + the end card lie over the stage: a tap anywhere on the first starts, the big button of the second does)
  open.addEventListener('pointerup', () => { if (mode === 'open' && panel.hidden) start(); }); again.addEventListener('pointerdown', e => { e.preventDefault(); if (mode === 'end' && performance.now() - endAt > 500) start(); }); again.addEventListener('click', () => { if (mode === 'end') start(); });

  // ---- the LAB panel
  const labBtn = h('button.ar-lab', { type: 'button', onclick: () => { panel.hidden = !panel.hidden; paintPanel(); } }, 'LAB'), out = h('textarea', { hidden: true, readonly: true }), note = h('p'), hush = h('p', { hidden: true }, 'The site’s own sound is off on this phone: turn it on with the button at the top right of the city.');
  const toggle = (label, get, set) => { const b = h('button', { type: 'button', onclick: () => { set(!get()); paintPanel(); } }, label); b.paint = () => b.setAttribute('aria-pressed', String(!!get())); return b; };
  const stageBtns = STAGES.map((s, i) => (s.join ? null : h('button', { type: 'button', onclick: () => { opt.stage = i; start(); } }, s.name))).filter(Boolean), sws = [toggle('REAL COLORS', () => opt.real, v => { opt.real = v; colors(); }), toggle('TRIP 2 SPEED', () => opt.trip > 0, v => { opt.trip = v ? 1 : 0; }), toggle('SAME TRACK', () => opt.same, v => { opt.same = v; }), toggle('NO CRASH SHIELD', () => opt.noShield, v => { opt.noShield = v; }), toggle('SOUND', () => soundOn, v => { soundOn = v; kept.set('sound', v ? 1 : 0); if (sfx) sfx.on = v; }), toggle('SHOW FPS', () => opt.fps, v => { opt.fps = v; fpsEl.hidden = !v; })];
  const runsText = () => ['date, seed, trip, from, meters, cells, score, seconds, ended by, hits (prop@second), quit early, seconds until the next run, practice, big cells taken, big cells passed, stage reached, colors, crash shield, rules', ...kept.get('runs', []).map(r => [r.at, r.seed, r.trip, r.from, r.m, r.c, r.s, r.t, r.end, r.hits.join(' ') || '-', r.quit ? 'quit' : '-', r.next == null ? '-' : r.next, r.pr ? 'practice' : '-', r.big ?? '-', r.miss ?? '-', r.stage || String(r.end).split('/')[0], r.col || 'test', r.cs === 0 ? 'off' : 'on', r.v || 'R1'].join(', '))].join('\n');
  const copy = h('button', { type: 'button', onclick: () => { const t = runsText(), n = t.split('\n').length - 1, no = () => { out.hidden = false; out.value = t; out.focus(); out.select(); note.textContent = 'Copy it from the box.'; }; try { navigator.clipboard.writeText(t).then(() => { note.textContent = `${n} runs copied.`; }, no); } catch { no(); } } }, 'COPY MY RUNS');
  const panel = h('div.ar-panel', { hidden: true }, h('h3', 'START AT (PRACTICE)'), h('div.ar-row', ...stageBtns), h('h3', 'SWITCHES'), h('div.ar-row', ...sws), hush, copy, note, out,
    h('p.ar-credits', 'The alien, his ship, the astronaut, the combine, the burning rocks, the taxi, the bus and the drone: made with Meshy. The Earth: NASA Earth Observatory (Blue Marble). The moon over the farm: NASA’s Scientific Visualization Studio (CGI Moon Kit). The moon buggy: Quaternius (CC0). The sounds: generated with ElevenLabs. Everything else is made in code.'));
  const paintPanel = () => { sws.forEach(b => b.paint()); hush.hidden = !(soundOn && sfx && audioHushed()); if (!panel.hidden && !note.textContent) note.textContent = `${kept.get('runs', []).length} runs on this phone.`; };
  app.append(labBtn, panel); paintPanel();

  new ResizeObserver(() => view.resize()).observe(stage); window.addEventListener('orientationchange', () => view.resize());
  run.v = 15000; requestAnimationFrame(frame);
  // (tests: the run, the view, the page's mode)
  window.__ar = { sfx, ears, run: () => run, mode: () => mode, view, start, opt, runsText, colors, hear, hold: on => { mode = on ? 'held' : 'run'; }, frames: () => frames };
  document.body.dataset.ready = '1'; view.idle(true);
  /** the page's own little moves once, unseen, before the first tap: the first one of a session costs the picture two frames, whichever it is */
  const rehearse = async () => {
    const dim = [{ opacity: 0.0019 }, { opacity: 0.0021 }], grow = [{ opacity: 0.0019, transform: 'scale(0.7)' }, { opacity: 0.0021, transform: 'scale(1.4) rotate(8deg)' }], o = { duration: 320 }; word.textContent = sayEl.textContent = 'GO';
    try { await Promise.race([Promise.all([hud.animate(dim, o), flash.animate(dim, o), word.animate(grow, o), sayEl.animate(dim, o), plus.animate(grow, o), cEl.animate(grow.map(k => ({ transform: k.transform })), o), shields[0].animate(grow, o)].map(a => a.finished)), new Promise(r => setTimeout(r, 700))]); } catch { /* polish */ } word.textContent = sayEl.textContent = '';
  };
  view.ready.then(rehearse).then(() => Promise.race([heard, new Promise(r => setTimeout(r, 2500))])).then(() => { loaded = true; document.body.dataset.loaded = '1'; tap.textContent = 'TAP TO RUN'; if (opt.auto) start(); });
  // (the phone took the picture away: the run waits, then 3 2 1)
  view.renderer.domElement.addEventListener('webglcontextlost', away); view.renderer.domElement.addEventListener('webglcontextrestored', () => { if (!document.hidden) back(); });
}
boot();
