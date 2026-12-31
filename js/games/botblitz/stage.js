// BOT BLITZ — THE STAGE (docs/botblitz.md "THE STAGE"): the loop between the rules (engine.js: whole ticks, integers) and the picture (view.js: this frame,
// this phone). The thumb asks, ~80 ms of damping smooths it, the smoothed + rounded place is what the RULES get and what the run's log keeps — so what you
// see is what decides. Everything the lab page switches comes in as an option; the cartridge will run this same file.
import { h, reducedMotion } from '../../ui/dom.js';
import { createTiers, quantile } from '../kit/tiers.js';
import { LEAD, SAVE, FIRST_RED, SHIELD, ROGUES, BLOB_D, BS, UF, RANGE, TICK_HZ, FP, LANE_HALF, START, GUN, ROCKETS, ARC, COUNT_MAX, MINIGUN, DOCK, ZONES_N, ADD, SUB, MUL, DIV, STEEL, RG, ROCK_AT, ROCK_LANES, ROCK_W, ROCK_D, OP_SIGN, BY, BOSS, UFO, BRUTE, ROCK, BLOB, BAR, LASER, WALL, CX_MAX, POD, MEGA } from './tuning.js';
import { STRESS_SEED, COMBAT_SEED, STORM, ONLY, DECKS, deckAhead, drawAhead, planAt } from './course.js';
import { toRound, FIGHT } from './giant.js';
import { toCore, cwarnOf, isOpen, lastOpening, CORE, LEAVING, GONE } from './fight.js';
import { COME } from './bossview.js';
import { createRun, steer, press, canPress, raging, step, isOver, reachAt, resultOf, speedAt, scoreOf, floodOn, roomAt, packAt } from './engine.js';
import { autopilot, createPress } from './bot.js';
import { halfWidth } from './army.js';
import { CUES, cue, music, quietly } from './cues.js';
import { createEars } from './ears.js';
import { createView } from './view.js';
import { GATE } from './gates.js';
import { ease, ZONES } from './look.js';
import { SWAP_S, SLOW_S, slowAt, FINISH_S, FINISHED_S, FINISH, finishAt } from './pose.js';
import { burning, wallComes } from './ambush.js';
import { createDrag, createSide } from './controls.js';
import { createRage, ROOM, KEEP_TICKS, READY, ABOVE, BIG, FIRST_BIG, FIRST_LOW, LOW, walled, coreOpen } from './rage.js';
import { SLOW, LEAST, HANG, FLY } from './entrance.js';
import { createTeach, LABELS, SHOW_TICKS } from './teach.js';
import { tubeButton } from '../../ui/components.js';
import { createChase, endLine } from './lines.js';
import { endCard, num as nice } from './endscreen.js';
import { header } from './title.js';
import { feed, startFiles, TRIES as ASKS } from './feed.js';
import { createArrivals } from './arrive.js';
import { bossAway } from './near.js';
import { picture as decoded } from './model.js';

const DT = 1 / TICK_HZ, SMOOTH_S = 0.08, PUSH_MAX = 1.6, END_AFTER_S = 1.15, FELL_AFTER_S = 1.6, STOP_S = 0.07, MARCH = 60, COUNT_IN_MS = 750, SLAM_S = 0.05, SLAIN_S = 0.5, CRACK_S = 0.15, HEAD = 1.75;
/** the best SCORE on this phone (P3E, the owner: a harder game starts fresh — what stood under 'bb:score10' and before is not looked at) */
const BEST_KEY = 'bb:score-p3e';
/** the lab's ?show=: the zone it starts from when none is asked for */
const SHOWN = Object.freeze({ stop: 5, mega: 2, avalanche: 4, slam: 4, door: 5, missiles: 5, boss: 6, core: 6, overtime: 6, wall: 4, saved: 4, column: 2, pods: 2, danger: 5, claw: 6, megalaser: 6, lastchance: 6, strike: 5, giant: 5, rampage: 3, first: 3, gate: 1, crowd: 2, spikes: 4, labels: 2, target: 2, flood: 4, horde: 4, stream: 2, ambush: 3, missing: 4, barrier: 3 }), PARADE = Object.freeze(['missing', 'column', 'pods', 'danger', 'strike', 'rampage', 'first', 'crowd', 'spikes', 'labels', 'target']), BOSS_BOTS = 40, COLUMN = Object.freeze([150, 300, 500]);
/** THE LAB's ?show=ends: every end card there is, one after the other */
const ENDS = Object.freeze([
  { zone: 1, by: SUB, score: 860, ticks: 2520, peak: 41, isNew: true, was: 0 }, { zone: 2, by: BY + UFO, score: 14310, ticks: 6840, peak: 138, isNew: true, was: 12120 }, { zone: 3, by: BY + ROCK, score: 21450, ticks: 9420, peak: 212, best: 22690 },
  { zone: 4, by: BY + BLOB, score: 8120, ticks: 8700, peak: 96, best: 22690 }, { zone: 5, by: BY + BRUTE, score: 19600, ticks: 11160, peak: 301, best: 22690 }, { zone: 6, by: BY + LASER, score: 24980, ticks: 13980, peak: 488, best: 61200 },
  // (HOW CLOSE THE BOSS WAS, P4E: alone + with a new record, the shortest + the longest line)
  { zone: 6, by: BY + ROCK, score: 25110, ticks: 12180, peak: 377, best: 61200, away: 38 }, { zone: 6, by: BY + BRUTE, score: 27340, ticks: 14400, peak: 402, isNew: true, was: 21450, away: 1 }, { zone: 5, by: BY + UFO, score: 22870, ticks: 10870, peak: 298, isNew: true, was: 0, away: 60 },
  { zone: 6, by: BY + BOSS, score: 31240, ticks: 15720, peak: 266, best: 61200, boss: 1, fight: { claws: 2, core: 100 } }, { zone: 6, by: BY + BOSS, score: 33870, ticks: 16440, peak: 340, best: 61200, boss: 1, fight: { claws: 1, core: 100 } },
  { zone: 6, by: BY + BOSS, score: 36420, ticks: 17220, peak: 415, best: 61200, boss: 1, fight: { claws: 0, core: 38 } }, { zone: 7, by: DIV, score: 44900, ticks: 19080, peak: 415, best: 61200, boss: 1, fight: { away: true } },
  { zone: 7, by: BY + STEEL, score: 67350, ticks: 20940, peak: 566, best: 88100, boss: 2, overtime: 2820 }, { zone: 7, by: BY + ROCK, score: 1204880, ticks: 33900, peak: 1999, isNew: true, was: 988120, boss: 2, overtime: 15720 },
  // (THE RECORD LINE's own cards, P4A: `line` = what lines.js#endLine is asked)
  ...[{ state: 'net' }, { state: 'held' }, { record: true, best: 21100, people: { n: 'BILL', v: 22400 } }, { record: true, best: 0 }, { record: true, best: 21404 }, { best: 26404, people: { n: 'BILL', v: 27090, near: 1 } }, { best: 26404, people: { n: 'MAXIMILIANNA', v: 27090, near: 1 } }, { record: true, best: 21100, people: { n: 'MAXIMILIANNA', v: 22400 } },
    { best: 26404, people: { alone: false } }, { best: 26404, people: { alone: true } }, { best: 64100 }, { state: 'wait', best: 0 }].map(line => ({ zone: 3, by: BY + ROCK, score: line.people && line.people.near ? 26450 : 23140, ticks: 9420, peak: 212, line })),
].map(Object.freeze));
/** the lab's people of one card: one name (or nobody) at the table */
const peopleOne = q => (q ? { best: 0, friends: q.n ? [{ n: q.n, v: q.v }] : [], world: [], alone: !!q.alone } : null);
/** a new course every run */
export const newSeed = () => { const a = new Uint32Array(2); crypto.getRandomValues(a); return `r${a[0].toString(36)}${a[1].toString(36)}`.slice(0, 13); };

/** createStage(app, { zone (1 … 7: the run starts at that zone's minute), seed (none = a new course every run), count, gun, special, slow, stress (a number of bots | 'combat'), show ('stop' | 'ride' | 'storm' | 'ufo' | 'brute' | 'door' | 'avalanche' | 'rampage' | 'mega' | 'slam' | 'missiles' | 'armor' | 'wall': the run starts just before one), weapon (MEGA BOT's, 0 – 2: the lab's),
 *  counts (may be a best), auto, tier, dpr, fps, bloom, jump, onEnd, people (the lab's ?rival=1: whose names the run + the card may say),
 *  load (THE LOADING PICTURE that stands there already — loading.js; none = nothing is shown while it waits), sfx (the player: its files come in the order the run needs them), first (what the first seconds are:
 *  { run: { seed, log, t } } a refresh · { end: { zone, boss } } an end card), bound (a promise: the site's half is there), wait (() → a new LOADING PICTURE: PLAY AGAIN on a line that got too slow), then (async: what comes before the picture goes: that run, that card),
 *  game (THE SITE, P4A — screen.js): { go() → { seed } once the server stamped the run (null = the page goes), over(run, R), card(d) → { text, isNew }, people(), again(), city(), snap(run) } }) */
export function createStage(app, o = {}) {
  const combat = o.stress === 'combat', stress = combat ? COUNT_MAX : o.stress || 0, seed = o.seed || (combat ? COMBAT_SEED : stress ? STRESS_SEED : null), start = o.count || stress || 0, counts = !!o.counts, zone0 = o.zone || SHOWN[o.show] || 1;
  // (THE COMBAT PROOF: the widest army, the minigun, rockets AND the arc)
  const born = combat ? { count: start, gun: MINIGUN, special: o.special || ROCKETS, also: ARC, weapon: o.weapon || 0 } : { count: start, gun: o.gun || 0, special: o.special || 0, zone: stress ? 1 : zone0, weapon: o.weapon || 0 };
  if (o.show === 'giant') born.zone = SHOWN.giant;   // (THE LAB: he stands in one sector only; ?zone= is just the world he is seen in)
  let G = o.game || null, labSide = 1;
  const sheetOf = () => h('canvas.bb-canvas', { 'aria-label': 'Bot Blitz' }); let canvas = sheetOf(); const num = h('div.bb-count', { 'aria-hidden': 'true' }, '0');
  const title = h('div.bb-open', h('div.bb-title', header('')), h('div.bb-hint', h('i.bb-hint-a', { 'aria-hidden': 'true' }), 'DRAG LEFT OR RIGHT', h('i.bb-hint-b', { 'aria-hidden': 'true' }))), shout = h('div.bb-shout', { 'aria-hidden': 'true' }, 'MEGA BOT!'), big = { rage: h('div.bb-shout.is-gold.is-rage', { 'aria-hidden': 'true' }, 'RAMPAGE!'), boss: h('div.bb-shout.is-boss', { 'aria-hidden': 'true' }, 'BOSS!'), thru: h('div.bb-shout.is-thru', { 'aria-hidden': 'true' }, 'SHOOT THROUGH!'), flood: h('div.bb-shout.is-flood', { 'aria-hidden': 'true' }, 'FLOOD!'), ambush: h('div.bb-shout.is-ambush', { 'aria-hidden': 'true' }, 'AMBUSH!'), giant: h('div.bb-shout.is-flood.is-giant', { 'aria-hidden': 'true' }, 'GIANT!'), freeze: h('div.bb-shout.is-flood.is-freeze', { 'aria-hidden': 'true' }, 'FREEZE!'), saved: h('div.bb-shout.is-saved', { 'aria-hidden': 'true' }, 'BOTS SAVED YOU!'), chance: h('div.bb-shout.is-chance', { 'aria-hidden': 'true' }, 'HE’S GETTING', h('br'), 'AWAY!'), noway: h('div.bb-shout.is-ambush.is-noway', { 'aria-hidden': 'true' }, 'NO WAY BACK!') }, place = h('div.bb-shout.bb-place', { 'aria-hidden': 'true' }), mendW = h('div.bb-shout.bb-mend', { 'aria-hidden': 'true' }, 'ARMOR REPAIRED'), lastW = h('div.bb-shout.bb-mend', { 'aria-hidden': 'true' }), sumA = h('b'), sumB = h('b.bb-sum-n'), sum = h('div.bb-sum', { 'aria-hidden': 'true' }, sumA, sumB), leftN = h('b'), leftIn = h('div.bb-left-in', leftN), leftBox = h('div.bb-left', { 'aria-hidden': 'true' }, leftIn), score = h('div.bb-score', { 'aria-hidden': 'true' }, 'SCORE'), over10 = on => { score.textContent = on ? 'OVERTIME' : 'SCORE'; score.classList.toggle('is-over', on); };
  const holdN = h('b', 'PAUSED'), holdEl = h('div.bb-hold', { 'aria-hidden': 'true' }, holdN);
  const hand = o.show === 'rampage' || (o.show === 'first' && o.side) ? { begin() {}, from() {}, judge: () => (o.side ? o.side === 'right' ? 1 : -1 : (labSide = -labSide)) } : createSide(), rage = createRage(hand, { store: o.show === 'first' ? { getItem: () => null, setItem() {} } : o.show ? { getItem: () => '{"n":0,"p":1}', setItem() {} } : null, still: reducedMotion() }), moveW = h('div.bb-move', { 'aria-hidden': 'true' }, 'MOVE!'), teach = createTeach({ always: o.show === 'labels' || o.show === 'rampage' || o.show === 'target' || o.show === 'first' }), tips = LABELS.map(([, t, c]) => h(`div.bb-shout.is-thru.is-tip.${c}`, { 'aria-hidden': 'true' }, t));
  const say = h('p.bb-sr', { role: 'status', 'aria-live': 'polite' }), el = h('div.bb-stage', { dataset: { zone: String(zone0) } }, canvas, num, title, score, shout, big.rage, big.boss, big.thru, big.flood, big.giant, big.freeze, big.saved, big.chance, big.ambush, big.noway, ...tips, moveW, place, mendW, lastW, sum, leftBox, rage.el, holdEl, say);
  /** AMBUSH! (P4I-2): so many ticks (1.6 s) · it keeps its place so long, also when he presses at once */
  const AMBUSH_T = 96, AMBUSH_LEAST = 60, NOWAY_T = 96, NOWAY_AT = 38000, calm = reducedMotion();
  app.append(el);
  let view, lost = 0; const picture = () => createView({ canvas, src: num, reduced: reducedMotion(), strikes: o.show === 'strike' ? 2 : 0, onTick: (n, up) => cue(CUES.TICK, { shown: n, up }), onLost: () => { lost++; }, onMended: () => mended() });
  try { view = picture(); } catch (e) { el.append(h('p.bb-wait', 'This phone can’t draw the game (no WebGL).')); throw e; }
  let walked = null, kept = null, run = null, zone = 0, state = 'open', shown = false, filled = false, endI = 0, want = 0, px = 0, py = 0, push = 0, slowdown = 1, extra = 0, endT = 0, acc = 0, last = 0, raf = 0, hold = false, dead = false, shoutAt = 0, prevWork = 0, frames = 0, quiet = false, fell = null, stopT = 0, saveT = 9, slainT = 9, finT = 9, stopAt = -99, shoutT = 72, lastToo = false, bossAt = 0, hintAt = 0, wait0 = null, told = false, chase = null, chance = 0, word = '', paused = false, countT = 0, rung = false, posed = true, tapT = 0, barred = 0, thumb = null, hands = true, skyB = 110, W0 = 390, H0 = 844;
  /** the end card stands ready from the start, unseen */
  const card = endCard({ onAgain: () => { if (o.show === 'ends') ends(); else if (G) G.again(); else { if (A.failed().length) A.again(); reset(false); begin(); } }, onCity: G ? () => G.city() : null, onBoard: G ? () => G.board() : null });
  if (o.show === 'ends') card.el.addEventListener('pointerup', e => { if (!e.target.closest('button, a')) ends(); }); el.append(card.el);
  const ears = createEars(cue), was = { count: 0, shots: 0 }; view.watch(ears.danger);
  const X = new Float64Array(2), ev = [], F = { y: 0, x: 0, ask: 0, dt: 0, real: 0, run: 0, a: 0, skip: false, said: false, room: 0, side: -1 };

  const tiers = createTiers({ apply: t => view.tier(t), stutter: true });
  const dress = () => { if (o.dpr) view.dprCap(o.dpr); if (o.tier != null) view.tier(o.tier); if (o.bloom === false) view.noBloom = true; }; dress();

  function fit() { const w = el.clientWidth, H = el.clientHeight; if (w && H) { const c = getComputedStyle(num); view.foot(parseFloat(c.paddingBottom) || 0, parseFloat(c.paddingTop) || 0); view.resize(w, H, window.devicePixelRatio || 1); skyB = tips[0].offsetTop + tips[0].offsetHeight + 4; rage.fit(w); W0 = w; H0 = H; } }
  const ro = new ResizeObserver(fit); ro.observe(el); fit();
  if (document.fonts && document.fonts.load) document.fonts.load('700 60px "Chakra Petch"', '0123456789,').then(() => { if (!dead) fit(); }, () => {});

  function setZone(z) { if (z === zone) return Promise.resolve(); zone = z; el.dataset.zone = String(z); music(z); return view.zone(z).then(() => { if (!dead && zone === z && skies) view.next(after(z)); }); }
  const after = z => (z < ZONES_N ? z + 1 : 0);
  // THE REST ARRIVES (P4E, arrive.js): what the first frame did not wait for, in the order this run needs it. `skies` = the next zone's painting had its turn: from then on each follows by itself
  let skies = false;
  const A = createArrivals({
    feed, sky: () => { const z = after(zone); return z ? { id: `sky/${ZONES[z].sky}`, go: async () => { skies = true; if (!(await view.next(z))) throw new Error('no sky'); } } : null; }, sounds: o.sfx ? names => (o.sfx.on ? o.sfx.load(names, 4) : null) : null, has: n => !o.sfx || !o.sfx.on || o.sfx.has(n),
    land: async name => { const v = view, g = await feed.model(name, 2); if (!g || dead) return false; const pics = await Promise.all(g.images.map((m, i) => decoded(m, name !== 'megabot' || !i))); return !dead && v === view && v.land(name, g, pics); },
    test: globalThis.__bbJobs ? (id, t0) => { if (id) globalThis.__bbJobs.push([id, t0, performance.now()]); return performance.now(); } : null,
  });
  /** what a run's first seconds show, in the lab too: the models it can't be without */
  const NEED = { ambush: ['mothership'], giant: ['giant'], missing: ['ufo'], target: ['ufo'], stop: ['mothership'], ride: ['mothership'], armor: ['mothership'], ufo: ['ufo'], brute: ['brute'], door: ['brute'], mega: ['megabot'], slam: ['megabot'], missiles: ['megabot'], boss: ['boss'], core: ['boss'], overtime: ['boss', 'mothership'], claw: ['boss'], megalaser: ['boss'], lastchance: ['boss'], ends: ['boss'], both: ['ufo', 'brute'] };
  function beginOf() {
    if (walked) return { zone: walked.zone, t: walked.t / TICK_HZ, need: walked.boss ? ['boss'] : [] }; if (o.first && o.first.end) return { zone: o.first.end.zone, t: 0, need: o.first.end.boss === 2 ? ['boss'] : [] };
    if (stress) return { zone: zone0, t: 60, need: ['megabot', 'mothership'] }; const one = String(o.seed || '').startsWith(ONLY) ? o.seed.slice(ONLY.length) : '', need = [...(NEED[o.show] || NEED[one] || (['ufo', 'brute'].includes(one) ? [one] : [])), ...(born.special === MEGA ? ['megabot'] : [])];
    return { zone: zone0, t: zone0 > 1 ? 60 : 0, need: zone0 > 1 && !need.length ? ['megabot', 'ufo', 'brute', 'mothership', ...(zone0 > 5 ? ['boss'] : [])] : need };
  }
  /** its turn came: was its model there? (the run's note says which were late) · every ship asks again for what failed */
  function watchModels() {
    for (const e of ev) if (e.k === 'dock') { A.missed('mothership'); A.again(); } else if (e.k === 'mega') A.missed('megabot'); else if (e.k === 'giant') A.missed('giant'); else if (e.k === 'boss') A.missed('boss');
    if (run.t % 20 === 0) for (const T of run.things) if (T.k === UFO && T.y - run.y < 24000) A.missed('ufo'); else if (T.k === BRUTE && T.y - run.y < 24000) A.missed('brute');
  }
  /** a word that shows for a moment, then goes (one write each way) */
  const flash = (n, ms) => { clearTimeout(n.bbT); n.classList.add('is-on'); n.bbT = setTimeout(() => n.classList.remove('is-on'), ms); }, hush = n => { clearTimeout(n.bbT); n.classList.remove('is-on'); };
  /** a word at the top, under the score, for `ticks` of the run (one at a time): MEGA BOT! · AVALANCHE! (a white word, a red edge) · RAMPAGE! (gold, P4F: an element of its own like the other big ones, it cost two frames as it came) */
  /** the two BIG words (P3G) have an element each, painted ahead of time (css: they stand there unseen): a word that size cost the frame it came in */
  const hushed = () => { for (const w of [shout, big.rage, big.boss, big.thru, big.flood, big.giant, big.freeze, big.saved, big.chance, big.ambush, big.noway, ...tips]) w.classList.remove('is-on'); };
  function call(text, kind, ticks, low = false) { if (kind !== 'saved' && big.saved.classList.contains('is-on') && run.t - shoutAt < 40) return; hushed(); if (big[kind]) { shoutAt = run.t; shoutT = ticks; big[kind].classList.add('is-on'); return; } shout.textContent = text; shout.classList.toggle('is-low', low); shout.classList.toggle('is-red', kind === 'red'); shout.classList.toggle('is-gold', kind === 'gold'); shout.classList.toggle('is-dark', kind === 'dark'); shoutAt = run.t; shoutT = ticks; shout.classList.add('is-on'); }
  /** ARMOR REPAIRED (P3E, the owner): as the last plate snaps on — on a ride in the middle, under the bots she counts; else up in the sky, clear of the score + the road */
  function mended() { if (quiet || state !== 'run') return; hushed(); const ride = run.dk > 0 && run.dl === DOCK.ride; mendW.classList.toggle('is-sky', !ride); flash(mendW, 1200); if (lastToo) { lastToo = false; lastWord('LAST REPAIR', !ride, true); } }
  /** IS THE MIDDLE FREE for the big gold gun (P4H)? Its place over the leader's head, or null: a press would not work now, THE BOSS is there, a red target or gray steel is in reach, an avalanche, THE FLOOD (he may be saving it: no pulse, no TAP! in there, P4K), or it would lie on a lit pair before it has left */
  function middle(first) {
    if (quiet || !canPress(run) || floodOn(run) || (run.boss && run.boss.ph !== GONE) || run.things.some(T => T.st < 9 && ((T.k === STEEL && T.y > run.y && T.y - run.y <= RANGE + 3000) || (T.k === UFO && T.st === 1 && T.tm)))) return null;
    const S = first ? (H0 < LOW ? FIRST_LOW : FIRST_BIG) : null, len = S ? S.len : BIG, x = view.at(px, HEAD, 0), y = x[1] - (S ? S.up : ABOVE), far = speedAt(run.y) * TICK_HZ * (rage.flying() ? FLY : S ? SLOW * LEAST + FLY : HANG + FLY);
    if (run.rows.some(r => r.l && r.y > run.y && r.y - run.y - far < RANGE && view.at(0, 0, Math.max(0, r.y - run.y - far) / FP)[1] > y - len * 0.36)) return null;
    return { x: Math.max(len / 2 + 8, Math.min(W0 - len / 2 - 8, x[0])), y, hy: x[1], len, tap: S ? S.tap : 0 };
  }
  /** MOVE! (P4G; P4H: until he has got away from three of them): on the road right above the red target, as long as it stands. One write as it comes + goes, then only its place */
  let moveOn = false;
  function aimed() {
    const T = state === 'run' && teach.move() && !run.dk ? run.things.find(q => q.k === UFO && q.st === 1 && q.tm > 0) : null; if (!!T !== moveOn) { moveOn = !!T; moveW.classList.toggle('is-on', moveOn); }
    if (T) { const q = view.at(T.ax / FP, 0, UF.blast / FP * 1.35); moveW.style.transform = `translate(${Math.max(58, Math.min(el.clientWidth - 58, q[0])).toFixed(1)}px, ${(q[1] - 8).toFixed(1)}px)`; }
  }
  /** THE LABELS (P4F, teach.js): at SHOOT THROUGH!'s place, the first time a kind comes into reach — only when nothing else is said there + no lit pair's numbers lie under it */
  const said = n => n.classList.contains('is-on'), free = () => !shoutAt && !run.dk && !run.mk && !chance && !said(place) && !(said(mendW) && mendW.classList.contains('is-sky')) && !(said(lastW) && lastW.classList.contains('is-sky')) && !run.rows.some(r => r.l && r.y > run.y && view.at(0, 3.05, (r.y - run.y) / FP)[1] < skyB);
  function label() { if (wallComes(run) || floodOn(run)) return; const i = teach.due(run, free); if (i < 0) return; hushed(); shoutAt = run.t; shoutT = SHOW_TICKS; tips[i].classList.add('is-on'); say.textContent = LABELS[i][1].toLowerCase(); }
  function lastWord(text, sky, under) { lastW.textContent = text; lastW.classList.toggle('is-none', text[0] === 'N'); lastW.classList.toggle('is-sky', sky); lastW.classList.toggle('is-under', under); flash(lastW, 1250); }
  /** a run stands at the line (`as` = one that is on already · `z` = the zone it is seen in) */
  function reset(pose = true, as = null, z = 0) {
    posed = pose;
    if (shown) { shown = false; card.hide(); view.card(false); } filled = false; bossAt = hintAt = chance = tapT = 0; barred = 0; over10(false); rage.off(); thumb = hands && o.auto && o.auto !== 'still' ? createPress('crowd') : null;
    run = as || createRun({ ...born, seed: seed || newSeed() }); wait0 = null; told = rung = false; teach.off(); A.fresh(); chase = G || o.people ? createChase(G ? () => G.people() : o.people) : null; word = ''; if (G && !as) { run.rows = []; run.things = []; } if (o.show) { near(); if (PARADE.includes(o.show)) parade(true); } setZone(z || (stress || (o.show === 'giant' && o.zone) ? zone0 : run.zone)); ears.reset(); lastToo = false; for (const n of [place, mendW, lastW, score, sum, leftBox]) hush(n); fell = null; stopT = 0; saveT = slainT = finT = 9; stopAt = -99; X[0] = want = run.cx / FP; X[1] = push = 0; px = run.cx / FP; py = run.y / FP; acc = 0; slowdown = 1; extra = 0; endT = 0; state = 'open'; shoutAt = 0; hushed();
    view.reset(run, run.cx / FP, pose); title.classList.toggle('is-off', !pose);
  }
  /** (THE LAB's scenes) the careful bot plays to just before one, in the rules alone; it falls on the way → another course. ?count = the army from there on */
  function near() {
    const plan = r => (r.i > 11 && !r.stop ? planAt(run.seed, r.i).plan : ''), row = f => run.rows.find(f), his = wp => (run.ms === 1 && run.mp.wp === wp && run.mp.y - 21000 <= run.y ? row(r => r.i === run.mp.i) : null), dock = r => r.stop && !r.done;
    const SOON = {
      storm: () => row(r => plan(r) === 'W' && r.y - STORM.from - ROCK_AT - 4000 <= run.y), ufo: () => row(r => r.i > 11 && !r.stop && planAt(run.seed, r.i).danger === 'U' && r.y - 27000 <= run.y),
      brute: () => row(r => plan(r) === 'm' && r.y - 24000 <= run.y), door: () => row(r => plan(r) === 'o' && r.y - 24000 <= run.y), wall: () => row(r => plan(r) === 'H' && r.y - WALL.back - 31000 <= run.y), mega: () => his(0), slam: () => his(1), missiles: () => his(2),
      // (P4H: the pair before the first red gate that asks for more than he has)
      gate: () => { const L = run.rows.filter(r => r.l && r.y > run.y), k = L.findIndex(r => r.i >= FIRST_RED.from && r.i <= FIRST_RED.to && [r.l, r.r].some(g => g.op === SUB && (g.n * 100 > (o.count || 10) * FIRST_RED.most || o.count > 100))); return k > 0 && L[k - 1].y - run.y > 9000 ? L[k - 1] : null; },
      // (P4I: ?n=1, 2, 3 = the first, the second, a later one)
      avalanche: () => (run.av && !run.ac && run.av - run.y < 5000 && (!o.n || run.rows.some(r => { const q = r.i > 11 && planAt(run.seed, r.i).av; return q && q.call === run.av && Math.min(2, q.nth) === o.n - 1; })) ? run.rows[0] : null),
      stream: () => (run.sg.length && run.sg[0].y - run.y < 23000 && run.sg[0].n > 7 && run.rows.some(r => r.l && r.y > run.y + 9000) ? run.rows[0] : null), ambush: () => (dockSoon() && brings() ? run.rows[0] : null),
      // (P4J: ?n=2 = a later one: close math)
      barrier: () => (run.nb && !run.nb.n0 && run.nb.y - run.y < 41500 && run.nb.y - run.y > 30000 ? row(r => r.i === run.nb.i) : null),
      flood: () => (run.fl && !run.fl.ph && run.fl.y - run.y < 4000 ? { i: run.fl.i } : null),
      stop: () => row(r => dock(r) && r.stop === 1 && r.y - run.y < DOCK.lead + 9000), ride: () => row(r => dock(r) && r.stop > 1 && r.y - run.y < DOCK.lead + 9000), saved: () => row(r => r.l && !r.stop && r.y - run.y > 25000), armor: () => row(r => dock(r) && r.y - run.y > DOCK.lead + 17500 && r.y - run.y < DOCK.lead + 21000),
      // (P3F: one beat before the SHIELD pod · both claws gone, the MEGA LASER next · he has one hit left)
      boss: () => (run.bd && !run.boss && run.bd.y - run.y < 24000 ? {} : null), core: () => (run.boss ? {} : null), overtime: () => (run.boss ? {} : null), claw: () => (run.boss ? {} : null), megalaser: () => (run.boss ? {} : null), lastchance: () => (run.boss ? {} : null),
    }, soon = SOON[o.show === 'horde' ? 'flood' : o.show === 'giant' ? 'flood' : o.show];   // (THE HORDE's old links show THE FLOOD, P4K)
    /** (THE AMBUSH: would the next ship bring the gun + the wall? A copy of the run is played on to see it) */
    const dockSoon = () => run.rows.some(r => dock(r) && r.stop === 1 && r.y - run.y < DOCK.lead + 9000 && r.y - run.y > DOCK.lead + 8000);
    function brings() { run.rg = RG.need; run.rn = 0; run.am = 1; run.wl = null; run.kp = run.rw = run.rt = 0; run.x2 = 1; run.count = run.peak = o.count || 200; const r = structuredClone(run); for (let i = 0; i < 900 && !(r.wl && r.wl.t >= 0) && !isOver(r); i++) { r.sf = 9; step(r); } return !!r.wl && r.wl.t >= 0; }
    for (let n = 0; soon && n < 60; n++) {
      if (n) run = createRun({ ...born, seed: newSeed() }); const ev = [];
      for (let i = 0; i < 9000 && !isOver(run); i++) {
        const at = soon();
        if (at && at.i == null) return boss1();
        if (at) { if (!['stop', 'ride', 'armor', 'saved', 'avalanche', 'stream', 'ambush'].includes(o.show)) { run.rows = run.rows.filter(r => r.i >= at.i); run.things = run.things.filter(T => T.id >= at.i * 16); } if (o.count) run.count = o.count; if (o.show === 'gate') { run.count = run.peak = o.count || 10; run.cr = run.sf = run.mini = run.sp = run.spT = run.sp2 = 0; } if (o.show === 'wall') { run.count = run.peak = o.count || planAt(run.seed, at.i).e; run.cr = run.sf = run.mini = run.sp = run.spT = run.sp2 = 0; } if (o.show === 'armor') wall(at); if (o.show === 'saved') { wall(at); run.cr = 1; run.saves = 0; run.count = run.peak = o.count || 320; run.sp = run.spT = run.sp2 = run.mini = 0; } if (o.show === 'ambush') { run.cr = run.sf = run.sp = run.spT = run.sp2 = 0; run.count = run.peak = o.count || 200; return; } run.rg = run.rt = run.x2 = run.am = 0; if (o.show === 'barrier') { run.nw = o.n > 1 ? 1 : 0; run.sg = []; run.wl = null; if (o.at === 'gold') { run.rg = RG.need; run.x2 = 1; } run.count = run.peak = o.count || 200; run.cr = run.sf = run.mini = run.sp = run.spT = run.sp2 = 0; const R = at; if (run.count > BAR.red[run.nw ? 1 : 0]) for (const g of [R.l, R.r]) if (g.op === ADD || g.op === MUL) g.op = SUB; } if (o.show === 'flood' || o.show === 'horde' || o.show === 'giant') { run.sg = []; run.av = 0; run.nf = 0; run.cr = run.sf = run.mini = run.sp = run.spT = run.sp2 = 0; if (o.at === 'gold') { run.rg = RG.need; run.x2 = 1; } } if (o.show === 'giant' && o.round) { while (!run.gi || run.gi.ph < FIGHT) { run.sf = 9; step(run); } toRound(run.gi, o.round); run.sf = 0; run.count = run.peak = o.count || 200; } return; }
        ev.length = 0; steer(run, autopilot(run, { from: run.cx, rate: 90 })); step(run, ev); drawAhead(run.seed, run.next);
      }
    }
  }
  /** (THE LAB: THE BOSS's scenes, P3F) a typical army of about 40, whole, with nothing special — then to the core, or to his last second */
  function boss1() {
    run.count = run.peak = o.count || BOSS_BOTS; run.cr = run.sf = 0; run.rg = run.rt = run.x2 = run.mini = run.sp = run.spT = run.sp2 = 0; if (o.show === 'boss') return; const n = run.count;
    while (run.boss.ph === 0) step(run); 
    // (P4C) straight into the warning: ?show=claw · ?show=megalaser · ?show=lastchance = a second before the core opens for the last time
    if (o.show === 'claw') { while (!run.boss.lz) step(run); run.count = n; return; }
    run.boss.L = run.boss.R = 0; toCore(run, null); run.count = n; if (o.show === 'core') return; if (o.show === 'megalaser') { step(run); run.count = n; return; }
    if (o.show === 'lastchance') { const lit = cwarnOf(0) + BS.cbeam; run.boss.t = BS.away - BS.open - 20 - lit; run.boss.C = BS.core * 0.4 | 0; for (let i = 0; i < lit - 60; i++) { run.sf = 9; step(run); } run.count = n; run.cr = run.sf = 0; return; }
    run.boss.pt = cwarnOf(run.boss.rd) + BS.cbeam + 2; run.boss.C = 1; run.fa = 3000; for (let i = 0; i < 90 && run.met < 2; i++) step(run);
  }
  /** (THE LAB'S ARMOUR SCENE) gray steel right across the causeway, a few seconds ahead + before the mothership: whatever you do, it hits him; she mends him */
  function wall(at) { run.cr = run.sf = 0; run.rows = run.rows.filter(r => r.i >= at.i); run.things = ROCK_LANES.map((x, i) => ({ id: at.i * 16 + 13 + i, k: STEEL, y: run.y + 19000, x, w: ROCK_W, d: ROCK_D, hp: 0, m: 0, n0: 0, st: 0, tm: 0, ax: x, got: 0, acc: 0, turn: 0, v: 0, dir: 1, r: 0, g: 0, dr: 0, sw: 0 })); }
  /** (THE LAB, P4B) nothing on the road but what is shown: ?show=column = 150, 300, 500 bots, five seconds each, round and round · ?show=pods = the four pods one after the other, each beside gray steel
   *  · ?show=rampage (P4F) = THE BUTTON: ready, dim, something in its reach, round and round (?at=ready | dim | pink | green: it stays so) · ?show=crowd = green + pink shot away by 60, 200, 500 bots (?count= · ?at=)
   *  · ?show=spikes = gray drums, one, two, three, beside a numbered rock · ?show=labels = the three kinds one after the other, with their words
   *  · ?show=danger (P4C) = THE WARNING: he cracks with 120 bots (red), then 230 (blue), then the same 230 with no save left (red), seven seconds each · ?show=strike = STORM WORLD's lightning, one every two seconds */
  let paradeN = 0, was2 = 0; const WARNED = 420, SHOT = Object.freeze([[60, 70, 60], [200, 200, 150], [500, 340, 300]]);
  /** (the lab) one thing on the road, `f` ahead */
  const thing = (k, x, more = {}, f = 34000) => { const T = { id: 1e6 + ++paradeN * 16 + k, k, y: run.y + f, x, w: ROCK_W, d: ROCK_D, hp: 0, m: 0, n0: 0, st: 0, tm: 0, ax: x, got: 0, acc: 0, turn: 0, v: 0, dir: 1, r: 0, g: 7, dr: 0, sw: 0, c1: 0, c2: 0, ...more }; run.things.push(T); return T; };
  const crowd = (k, n, f = 24000, x = 0) => (k === ROGUES ? thing(k, x, { hp: n, m: n, w: halfWidth(n), d: halfWidth(n) }, f) : thing(k, x, { hp: n, m: n, w: 2600, d: BLOB_D }, f));
  function newer(first) {
    const t = run.t; run.av = run.mini = 0; run.things = run.things.filter(T => T.g === 7 && T.y > run.y - 6000);
    if (o.show === 'spikes') { run.sf = 9; run.ac = run.ae = 0; if (first || t % 230 === 0) { const i = paradeN % 5, L = ROCK_LANES; if (first) paradeN = 0; if (i % 2) { thing(STEEL, L[0]); thing(STEEL, L[1]); thing(STEEL, L[3], {}, 41000); } else { thing(STEEL, L[2]); thing(ROCK, L[0], { hp: 60, m: 60, n0: 60 }); } } return; }
    if (o.show === 'missing') { // (P4I: THE UFO is shot down while pink takes bots: the army must stand there whole afterwards)
      run.sf = run.cr ? 9 : 0; if (first || t % 420 === 0) { run.things = []; run.count = run.peak = o.count || 120; if (!first) view.reset(run, px, false); crowd(ROGUES, 60, 11000); thing(UFO, 0, { st: 3, tm: 0, hp: 11, m: 400, n0: 400, got: 70 }, 9000); } return;
    }
    if (o.show === 'target') { // (THE UFO's TARGET: it follows, locks, lands — every second one is dodged)
      const c = t % 200; let T = run.things[0]; if (first || !T) { run.aims = 1; run.things = []; T = thing(UFO, 0, { st: 1, turn: 0, hp: 400, n0: 400 }, UF.hi); } T.turn = Math.min(T.turn, 1); run.sf = run.cr || o.at === 'cracked' ? 9 : 0; if (o.at === 'cracked') run.cr = 1; if (c === 1 && !first) { run.count = run.peak = o.count || 120; view.reset(run, px, false); T.st = 1; T.tm = 0; T.y = run.y + UF.hi; }
      if (c === 90) { T.st = 1; T.turn = 1; T.tm = 1; T.ax = run.cx; ev.push({ k: 'lock', id: T.id, x: T.ax, n: 1 }); } if (!o.auto) { if (c === 96 && (o.at === 'miss' || (o.at !== 'hit' && Math.floor(t / 200) & 1))) want = run.cx > 0 ? -2.6 : 2.6; } return;
    }
    const kind = o.at === 'green' ? BLOB : o.at === 'pink' ? ROGUES : 0, any = run.things.some(T => T.st < 9 && T.y > run.y - 1500);
    if (o.show === 'crowd') { if (first || (!any && t - was2 > 90)) { const i = was2 ? Math.floor(paradeN / 2) % 3 : 0, S = o.count ? SHOT.find(q => q[0] >= o.count) || SHOT[2] : SHOT[i]; was2 = t + 1; run.count = run.peak = o.count || S[0]; view.reset(run, px, false); const k = kind || (paradeN % 2 ? BLOB : ROGUES); crowd(k, k === ROGUES ? S[1] : S[2]); } else if (any) was2 = t; return; }
    if (o.show === 'labels') { if (first || (t && t % 300 === 0)) { const i = Math.floor(t / 300) % 3; if (!i) teach.begin(); run.count = run.peak = o.count || 90; if (i === 2) thing(STEEL, ROCK_LANES[2]); else crowd(i ? ROGUES : BLOB, 60, 26000, i ? 0 : -1500); } run.sf = 9; return; }
    // (the button: full again a second after each RAMPAGE)
    const p = o.at || (o.show === 'first' ? 'pink' : ['ready', 'dim', 'pink'][Math.floor(t / 260) % 3]); if (p === 'press' && t - was2 > 190) tapT = KEEP_TICKS; run.ac = p === 'dim' ? 1 : 0; run.ae = p === 'dim' ? run.y + 4000 : 0; if (raging(run) || run.rt > 0) was2 = t; const full = run.rg < RG.need && !run.rt && t - was2 > 60 && (o.show !== 'first' || t > 100); if ((first && o.show !== 'first') || full) { run.rg = RG.need; run.rn = 0; run.x2 = 1; }
    if (p === 'blocked') { run.sf = 9; run.things = run.things.filter(T => T.st < 9); if (first || full) { run.things = []; thing(STEEL, ROCK_LANES[3], {}, 16000); thing(STEEL, ROCK_LANES[0], {}, 21000); run.count = run.peak = o.count || 200; crowd(ROGUES, 340, 50000); } return; }   // (P4H: gray steel in the way as it fills; past it the big gun leaps out of its plate)
    if (p === 'ready' || p === 'press') { run.things = []; return; }
    if (p === 'dim') { run.things = run.things.filter(T => T.k === STEEL); run.sf = 9; if (first || t % 66 === 0) { const L = ROCK_LANES, i = Math.floor(t / 66) % 2 * 2; for (const f of first ? [9000, 17500, 26000] : [26000]) for (const q of [0, 1]) thing(STEEL, L[(i + (f === 17500 ? 2 : 0)) % 4 + q], {}, f); } return; }   // (what it waits for is on the road)
    if (!any) { run.count = run.peak = o.count || 200; crowd(kind || ROGUES, 340, first ? 15500 : 24000); }
  }
  function parade(first = false) {
    run.fl = null;   // (P4K: a scene of its own: no flood runs into it)
    if (['rampage', 'first', 'crowd', 'spikes', 'labels', 'target', 'missing'].includes(o.show)) { run.rows = []; if (first) { run.things = []; paradeN = was2 = 0; run.count = run.peak = o.count || 200; run.sp = run.spT = 0; } newer(first); return; }
    run.rows = []; if (first) { run.things = []; paradeN = 0; run.count = run.peak = o.show === 'pods' ? o.count || 60 : o.show === 'danger' ? 120 : o.show === 'strike' ? o.count || 120 : COLUMN[0]; run.av = 0; return; }
    if (o.show === 'strike') { run.things = []; run.av = run.ae = run.mini = 0; ev.length = 0; return; }
    if (o.show === 'danger') {
      run.things = []; run.av = run.ae = 0; const t = run.t % (3 * WARNED), k = Math.floor(run.t / WARNED) % 3; if (t === 1) { run.count = run.peak = 120; run.cr = run.sf = run.saves = 0; view.reset(run, px, false); } if (t === 40) { run.cr = 1; run.sf = 180; ev.push({ k: 'crack', by: BY + STEEL, x: run.cx + 900 }); }
      if (k && run.count < 230) { ev.push({ k: 'stray', from: run.count, to: 230, n: 230 - run.count, x: run.cx, f: 0 }); run.count = run.peak = 230; } if (k === 2) run.saves = SAVE.most; return;
    }
    if (o.show === 'column') { run.things = []; const n = COLUMN[Math.floor(run.t / 300) % 3], was = run.count; if (n === was) return; run.count = n; run.peak = Math.max(run.peak, n); if (n > was) view.event({ k: 'stray', from: was, to: n, n: n - was, x: run.cx, f: 0 }, run); else view.reset(run, px, false); return; }
    run.things = run.things.filter(T => T.g === 7); if (run.t % 260 !== 60) return; const i = paradeN++ % 4, side = i & 1 ? 1 : -1, one = (k, x, more) => ({ id: 1e6 + paradeN * 16 + (k === POD ? 1 : 2), k, y: run.y + 34000, x, w: ROCK_W, d: ROCK_D, hp: 0, m: 0, n0: 0, st: 0, tm: 0, ax: x, got: 0, acc: 0, turn: 0, v: 0, dir: 1, r: 0, g: 7, dr: 0, sw: 0, ...more });
    run.things.push(one(POD, side * 1900, { hp: 40, n0: 40, v: i + 1, w: 700 }), one(STEEL, side * -1900, {}));
  }
  /** DEATH ON A GATE (P3B, the owner): the sum that ended it, and on the other gate what it would have left — both as the rules had them; nothing there when that one kills too */
  function showFell() {
    const e = fell; sumA.textContent = nice(e.from); sumB.textContent = ` ${OP_SIGN[e.op]} ${nice(e.n)}`; flash(sum, 9000);
    say.textContent = `${nice(e.from)} ${e.op === SUB ? 'minus' : 'divided by'} ${nice(e.n)}${e.miss ? `. The other gate: ${nice(e.miss)} left` : ''}`;
    if (e.miss > 0) { leftN.textContent = `= ${nice(e.miss)}`; flash(leftBox, 9000); }
  }
  /** (THE LAB) the next end card: its zone, him broken on the road, its words */
  async function ends() {
    await stand(ENDS[endI++ % ENDS.length]);
  }
  /** an end card with the picture behind it, without a run (the lab's · a page that was loaded again on its end card) */
  async function stand(d) {
    reset(false, null, d.zone); await setZone(d.zone); for (let i = 0; i < 60 && !view.ready(); i++) await wait(50); if (dead) return;
    run.cr = d.by === SUB ? 0 : 1; view.reset(run, 0, false); state = 'over'; filled = true; slowdown = 0; view.out({ left: 0 }); for (let i = 0; i < 60; i++) advance(DT, true); told = true; const q = d.line; card.fill({ counts: true, ...d, place: ZONES[d.zone].name, line: q ? q.text != null ? q : endLine({ score: d.score, ...q, people: peopleOne(q.people) }) : null }); kept = { R: d.R || resultOf(run), was: 0, isNew: false, fight: d.fight || null, claw: d.boss === 2 }; endT = 99;
  }
  function begin() { if (state !== 'open' || !run) return; state = 'run'; teach.begin(); hand.begin(); FT.fill(0); worst = 0; score.classList.add('is-on'); view.go(); title.classList.add('is-off'); cue(CUES.START); if (G) ask(); }
  /**
   * THE SEED IS THE SERVER'S (P4A): it comes a breath after the touch. Until then the army marches on the empty road (the first pair is 3.2 s away: nothing there can touch
   * the run), every tick's ask is kept; then the real course is laid + the very same steps are walked again on it, in the rules alone. No answer for a second = the world
   * holds its breath, never a gate the phone made up.
   */
  function ask() {
    const mine = wait0 = { asks: [] };
    Promise.resolve(G.go()).then(a => {
      if (dead || wait0 !== mine || !a) return;
      const r = createRun({ ...born, seed: a.seed || newSeed() }); for (const x of mine.asks) { steer(r, x); step(r); }
      run = r; wait0 = null; view.swap(run); ears.reset(); if (a.old) say.textContent = a.old;
    });
  }
  function march() {
    px = run.cx / FP; py = run.y / FP; if (wait0.asks.length >= MARCH) return;
    if (drag.key()) move(drag.key() * 0.16); ease(X, 0, want, SMOOTH_S, DT); wait0.asks.push(X[0] * FP); steer(run, X[0] * FP); const c = reachAt(run);
    run.t++; run.cx += Math.max(-CX_MAX, Math.min(CX_MAX, Math.max(-c, Math.min(c, run.x)) - run.cx)); run.y += speedAt(run.y);
  }
  /** THE NEXT RIVAL (P4A): in the place of the word SCORE, ten times a second at most, nothing else on the screen moves */
  function rival() {
    const B = run.boss, c = chase(scoreOf(run), run.t, !!(B && B.ph !== GONE) || !!run.ot); if (c.text === word) return;
    word = c.text; score.textContent = word || (run.ot ? 'OVERTIME' : 'SCORE'); score.classList.toggle('is-rival', !!word); score.classList.toggle('is-passed', !!word && c.passed);
  }
  // THE PAUSE (P4A — the other solo games' way): the page is hidden → the world stands still · back → PAUSED · 3 · 2 · 1 → on. The rules have their own ticks: nothing is lost
  function pause() { clearTimeout(countT); if (state !== 'run') return; hold = paused = true; cue(CUES.STILL); ears.danger.still(); holdN.textContent = 'PAUSED'; holdEl.classList.add('is-on'); }
  function goOn() {
    if (!paused || GL.down) return; clearTimeout(countT); const L = ['PAUSED', '3', '2', '1']; let i = 0;
    const next = () => { if (dead || !paused) return; if (i < L.length) { holdN.textContent = L[i++]; countT = setTimeout(next, COUNT_IN_MS); return; } paused = hold = false; last = 0; holdEl.classList.remove('is-on'); };
    next();
  }
  /** A REFRESH in the middle of a run (P4A): the kept steps are walked again in the rules, then PAUSED · 3 · 2 · 1 + it goes on */
  /** … its steps, in the rules alone (once) */
  function walk({ seed: sd, log, presses = [], t }) {
    if (walked && walked.of === log) return walked.run; const r = createRun({ ...born, seed: sd }); let i = 0, j = 0;
    while (r.t < t && !isOver(r)) { while (i < log.length && log[i][0] <= r.t) steer(r, log[i++][1]); if (presses[j] === r.t) { j++; press(r); } step(r); }
    walked = { of: log, run: r, zone: r.zone, t: r.t, boss: !!r.boss }; return r;
  }
  async function resume(kept0) {
    const r = walk(kept0); walked = null; if (isOver(r)) return false;
    reset(false, r); await setZone(run.zone); for (let k = 0; k < 60 && !view.ready(); k++) await wait(50); if (dead) return false;
    X[0] = want = px = run.cx / FP; py = run.y / FP; view.reset(run, px, false); ears.reset(); state = 'run'; over10(!!run.ot); score.classList.add('is-on'); view.go(); title.classList.add('is-off');
    teach.again(run); hand.begin(); rage.tick(run); hold = paused = true; advance(0); if (!document.hidden) goOn(); return true;
  }
  // LOST GRAPHICS (P4D — FREEFALL's way, freefall/stage.js): the phone takes the picture away (webglcontextlost: iOS does it in the background and when memory is short). The run holds where it is ·
  // a new canvas, a new view, the warning's picture + sound hooked up again · PAUSED · 3 · 2 · 1 · on at the same tick, with the same count, warning and special: the rules never noticed.
  // Eight times in vain: a clear line + the way back to the card; that run is LEFT, it costs no points
  const RETRY_MS = 1500, TRIES = 8, GL = { down: false, busy: false, again: false, tries: 0, t: 0, lost: 0, back: 0 };
  const watchGL = on => { for (const [k, f] of [['webglcontextlost', onDrop], ['webglcontextrestored', rebuild]]) canvas[on ? 'addEventListener' : 'removeEventListener'](k, f); };
  function onDrop(e) { e.preventDefault(); if (dead || GL.tries >= TRIES) return; GL.lost++; if (GL.busy) { GL.again = true; return; } GL.down = true; gone(); pause(); clearTimeout(countT); hold = true; clearTimeout(GL.t); GL.t = setTimeout(rebuild, RETRY_MS); }
  async function rebuild() {
    clearTimeout(GL.t); if (dead || !GL.down || GL.busy || document.hidden) return; GL.busy = true; GL.again = false; let ok = false;
    try {
      watchGL(false); try { view.dispose(); } catch { /* it is gone already */ }
      const next = sheetOf(); canvas.replaceWith(next); canvas = next; view = picture(); watchGL(true); view.watch(ears.danger); dress(); if (o.tier == null) view.tier(tiers.get()); fit();
      const z = zone || zone0; zone = 0; const lit = view.compile(); await setZone(z); await leader(); await A.renew(); await lit; for (let i = 0; i < 60 && !view.ready(); i++) await wait(50); if (dead) return;
      if (!GL.again) { await view.warm(); if (dead) return; view.live(); restand(); ok = !GL.again; }
    } catch (e) { console.info('[botblitz] no picture yet:', (e && e.message) || e); }
    GL.busy = false;
    if (!ok) { if (++GL.tries >= TRIES) broke(); else GL.t = setTimeout(rebuild, RETRY_MS); return; }
    GL.tries = 0; GL.back++; GL.down = false; last = 0; if (paused) { if (!document.hidden) goOn(); } else hold = false;
  }
  /** the new picture stands where the run is */
  function restand() {
    if (!run) return; saveT = slainT = finT = 9; stopT = 0; view.reset(run, px, state === 'open' && posed); ears.reset();
    if (state === 'over') { view.out({ left: run.count }); for (let i = 0; i < 60; i++) advance(DT, true); if (shown) view.card(true, kept.claw || kept.R.boss === 2); } else if (state === 'run') view.go();
    advance(0);
  }
  function broke() {
    holdEl.classList.remove('is-on'); say.textContent = 'Your phone stopped drawing the game';
    el.append(h('div.bb-broke', h('b', 'YOUR PHONE STOPPED DRAWING'), h('p', state === 'over' ? 'YOUR RUN IS SAFE.' : 'THIS RUN CAN’T GO ON. IT IS NOT COUNTED.'), tubeButton('BACK', { kind: 'main', block: true, onClick: () => (G && G.broke ? G.broke() : location.reload()) })));
  }
  /** the picture taken away on purpose (?show=lost + the tests) */
  function drop() { const g = canvas.getContext('webgl2') || canvas.getContext('webgl'), x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return !!x; }
  watchGL(true);
  /** THE PHONE's NOTE beside a kept run (P4D): the quality level, the typical + the worst frame, how long the first start took (once), the graphics lost + brought back. Never a judgement */
  const FT = new Uint32Array(240); let worst = 0, startMs = 0;
  function note() { let n = 0, k = 0; for (const v of FT) n += v; for (let s = 0; k < 239 && (s += FT[k]) < n / 2;) k++; const s = startMs; startMs = 0; return { q: view.info().tier, f: n ? (k + 0.5) / 2 : 0, m: worst, ...(s ? { s } : {}), lo: GL.lost, ba: GL.back, ...(A.late().length ? { lt: A.late().join(' ') } : {}) }; }
  const lane = LANE_HALF * 2 / FP;
  /** the thumb went `d` units: the ask moves with it, inside the rails; what the rails keep back presses the army against them */
  function move(d) {
    if (state !== 'run') return;
    const [lo, hi] = roomAt(run).map(q => q / FP); let v = want + d;
    if (push && Math.sign(d) !== Math.sign(push)) push = 0;
    if (v > hi) { push = Math.min(PUSH_MAX, push + v - hi); v = hi; } else if (v < lo) { push = Math.max(-PUSH_MAX, push + v - lo); v = lo; }
    want = v;
  }
  const drag = createDrag(app, { width: () => el.clientWidth, lane, onDown: x => { begin(); hand.from(x, el.clientWidth); }, onMove: move, onUp() {}, busy: () => shown || hold, button: rage, onTap() { if (state === 'run') tapT = KEEP_TICKS; } });

  // (THE STRESS RUN swings from rail to rail: the army never stands still while it is measured) · (?auto=1: the better gate, as a thumb would)
  function auto() { const P = o.pick && run.nb && !run.nb.sd && run.rows.find(r => r.i === run.nb.i && r.set); if (P) { const v = [P.l, P.r].map(g => (g.op === MUL ? run.count * 2 : g.op === DIV ? run.count / 2 : run.count + (g.op === ADD ? g.n : -g.n))); want += (((v[1] > v[0]) === (o.pick === 'right') ? 2.2 : -2.2) - want) * 0.08; } else if (stress) want += ((run.gate & 1 ? 2.2 : -2.2) - want) * 0.06; else if (o.auto === 'still') want = 0; else want = autopilot(run, { worst: o.auto === 'worst', from: want * FP, rate: 150 }) / FP; }
  /** ONE TICK of the rules: the thumb's ask, smoothed → the log → the step → what happened */
  function tick() {
    if (wait0) { march(); return; }
    px = run.cx / FP; py = run.y / FP;
    if (o.auto || stress || (o.pick && run.nb && !run.nb.sd)) auto(); else if (drag.key()) move(drag.key() * 0.16);
    if (!drag.held() && !drag.key()) push *= 0.86;
    ease(X, 0, want, SMOOTH_S, DT); steer(run, X[0] * FP);
    if (combat && run.count < COUNT_MAX) run.count = COUNT_MAX;   // (the proof never dies out: the widest army is topped up)
    ev.length = 0; if (thumb && thumb(run)) tapT = 1;
    // (THE PRESS, P4F: steer, press, step — the rules say if it can be; what they don't accept is never written down. A tap a breath too early is kept for that breath)
    if (tapT > 0) { if (press(run, ev)) { tapT = 0; rage.go(); teach.pressed(); } else tapT--; }
    const row = run.rows.find(r => r.l) || null, bar0 = run.nb ? run.nb.y - run.y : 0; was.count = run.count; was.shots = run.shots; step(run, ev); if (PARADE.includes(o.show)) parade(); watchModels(); ears.hear(run, ev, was);
    // (a pair that ends the run is told before its end is: the picture must know)
    // (NO WAY BACK!, P4J: the barrier's big block comes into sight; P4K: at both of a run)
    if (run.nb && !run.nb.sd && barred !== run.nb.i && run.nb.y - run.y <= NOWAY_AT && (bar0 > NOWAY_AT || o.show === 'barrier') && !quiet) { barred = run.nb.i; say.textContent = 'No way back. Pick your side'; call('NO WAY BACK!', 'noway', NOWAY_T); }
    const last = ev.find(e => e.k === 'out'); if (last && (last.by === SUB || last.by === DIV)) { const g = ev.find(q => q.k === 'gate'); if (g) { fell = g; g.end = true; } }
    for (const e of ev) {
      if (e.k === 'out') { state = 'over'; if (!quiet) stopT = CRACK_S; view.out(e); hush(score); continue; }
      if (e.k === 'crack') { say.textContent = 'Armor cracked'; if (!quiet) stopT = CRACK_S; }   // (THE CRACK: the world stands still for a breath)
      if (e.k === 'repair') say.textContent = 'Armor repaired';
      // (THE ARMY SAVES YOU, P4B: this word goes before any other; with THE BOSS there it stands under him)
      if (e.k === 'save') { say.textContent = `Your bots saved you. ${nice(e.n)} lost, ${nice(e.to)} left`; if (!quiet) { saveT = stopT = 0; for (const n of [place, mendW, lastW]) hush(n); big.saved.classList.toggle('is-under', !!run.boss && run.boss.ph !== GONE); call('BOTS SAVED YOU!', 'saved', 62); } }
      if (e.k === 'crush' && e.kind === STEEL && !e.cut && run.t - stopAt > 20 && !quiet) { stopAt = run.t; stopT = STOP_S; }   if (e.k === 'wave' && e.wp === 1 && !quiet) stopT = SLAM_S;   // (gray steel under him: the world holds its breath for four frames)
      if (e.k === 'bank') {
        say.textContent = `${nice(e.n)} bots times ${e.x}. Score ${nice(e.to)}${e.last ? e.last === 1 ? '. Last repair' : '. No repairs' : ''}`;
        // (LAST REPAIR: with ARMOR REPAIRED when he was cracked — under it, at the same moment · NO REPAIRS: only when he needs one)
        if (e.last && !quiet) { if (e.last === 1 && ev.some(q => q.k === 'repair')) lastToo = true; else lastWord(e.last === 1 ? 'LAST REPAIR' : 'NO REPAIRS', false, false); }
      }
      if (e.k === 'avalanche') { say.textContent = 'Avalanche'; call('AVALANCHE!', 'red', 96); }
      // (THE WALL, P3G: the first one of a run says what to do, over the empty road before it)
      if (e.k === 'wall') { say.textContent = 'A wall. Shoot through the weakest rock'; if (e.n === 1) call('SHOOT THROUGH!', 'thru', 40); }
      // (THE FLOOD, P4K: the first one of a run says its name)
      if (e.k === 'flood') { say.textContent = 'A flood of pink. Mow them down'; if (e.n === 1) call('FLOOD!', 'flood', 96); } if (e.k === 'floodover') say.textContent = `The flood is over. ${nice(e.n)} bots freed`;
      // (THE GIANT, P4L: his name as he rises · what the blue plate does, as it drops)
      if (e.k === 'giant') { say.textContent = 'A giant. Dodge his feet, take the blue plate'; call('GIANT!', 'giant', 84); } if (e.k === 'plate') { say.textContent = `Blue plate ${e.x > 0 ? 'right' : 'left'}: freeze him`; call('FREEZE!', 'freeze', 66); } if (e.k === 'giantdown') { say.textContent = `The giant is down. ${nice(e.n)} bots freed`; if (!quiet && !calm) slainT = 0; }
      if (e.k === 'ambush') { say.textContent = `Ambush. A wall of ${nice(e.n)}. Tap rampage`; call('AMBUSH!', 'ambush', AMBUSH_T); } if (e.k === 'smite') say.textContent = `${nice(e.n)} lost, ${nice(e.to)} left`; if (e.k === 'melted') say.textContent = `The wall is down. ${nice(e.n)} bots freed`;
      if (e.k === 'blast' && !quiet && Math.abs(e.ax - run.cx) > LEAD.blast && !run.sf) teach.dodged();   // (P4I: HE got away, whatever his bots lost; not in the peace after a crack)
      if (e.k === 'rampage') { say.textContent = 'Rampage'; if (big.ambush.classList.contains('is-on') && run.t - shoutAt < AMBUSH_LEAST) shoutT = AMBUSH_LEAST - 1; else call('RAMPAGE!', 'rage', 84); }   // (P4I-2: AMBUSH! stands a second at least, then this)
      if (e.k === 'gate') {
        e.row = row; say.textContent = e.full ? (run.am === 1 ? 'Rampage is full. The next ship brings the gun' : 'Rampage is ready. The next ship pays double') : e.op === GUN ? (e.n === MINIGUN ? 'Minigun' : 'Rifle') : `${run.count}`;
      }
      // THE BOSS (P3F): his word as the claws snap open · he flies off · OVERTIME, gold + big, in the ride (then it stands in the place of the word SCORE)
      if (e.k === 'boss') bossAt = run.t;
      if (e.k === 'away') { say.textContent = 'He got away'; call('HE GOT AWAY', 'dark', 110, true); }
      if (e.k === 'bossdown') say.textContent = `Boss destroyed. Plus ${nice(e.to - e.from)}`;
      if (e.k === 'open' && !chance && lastOpening(run.boss)) chance = 1; if (e.k === 'core') say.textContent = 'The core'; if (e.k === 'warn') say.textContent = e.mega ? 'Mega laser. Into the gap' : `Laser ${e.x > 0 ? 'right' : 'left'}`;
      if (e.k === 'mega') { say.textContent = 'Mega bot'; call('MEGA BOT!', '', 72); }
      view.event(e, run);
    }
    if (state === 'run') { rage.tick(run, middle); rage.tip(rage.shows() >= READY && !floodOn(run) && (walled(run) || (packAt(run) !== null && run.nb.n0 > run.count) || (teach.tap() && (!run.kp || coreOpen(run))))); if (!quiet) label(); } else rage.off();
    if (shoutAt && (run.t < shoutAt || run.t - shoutAt > shoutT)) { const next = shoutT === AMBUSH_LEAST - 1 && run.rt > 0 && big.ambush.classList.contains('is-on'); shoutAt = 0; hushed(); if (next) call('RAMPAGE!', 'rage', 84); }
    // (HE'S GETTING AWAY!, P4C + P4D: his core opens for the last time — once a fight; it waits behind BOTS SAVED YOU!)
    if (chance === 1 && !big.saved.classList.contains('is-on') && !(big.rage.classList.contains('is-on') && run.t - shoutAt < 45)) { chance = 2; if (run.boss && isOpen(run.boss)) { say.textContent = 'He’s getting away'; call('HE’S GETTING AWAY!', 'chance', 80); cue(CUES.CHANCE); view.pull(); } }
    // (the army's reach moves with its count: the thumb's ask stays inside it)
    if (run.count > 0) { const [lo, hi] = roomAt(run); if (want > hi / FP) want = hi / FP; else if (want < lo / FP) want = lo / FP; }
    // (a ride: the look changes behind the full warp, its name shows once)
    if (run.zone !== zone && run.dl === DOCK.ride && (run.dk > SWAP_S * TICK_HZ || !run.dk)) { setZone(run.zone); place.textContent = ZONES[zone].name; say.textContent = ZONES[zone].name.toLowerCase(); }
    // (a ride: the zone's name when the warp has cleared)
    if (!quiet && run.dk === 124 && run.dl === DOCK.ride && !run.ot) { hushed(); flash(place, 1350); }
    if (bossAt && run.boss && run.t - bossAt === COME.snap) { bossAt = 0; say.textContent = 'The boss'; call('BOSS!', 'boss', 52); view.jolt(1.5); }
    if (run.ot && run.dk === 100 && run.t - run.ott < 400) { say.textContent = 'Overtime. Everything pays double'; call('OVERTIME', 'gold', 118, true); cue(CUES.OVERTIME); over10(true); }
    // (THE HINT: he glides once across the bright ring, a breath after the ride into the Black Hole)
    if (run.zone === 6 && !run.boss && run.dk === DOCK.ride - 1 && run.dl === DOCK.ride) hintAt = run.t + 130; if (hintAt && run.t >= hintAt) { hintAt = 0; view.hint(); }
    if (chase && state === 'run' && run.t % 6 === 0) rival();
    if (isOver(run) && state === 'run') state = 'over'; if (o.show === 'lost' && run.t === 180) drop();
  }
  /** what the card says, written while he still falls apart (P3F: nothing is built in that moment) */
  function fill() {
    filled = true; const R = resultOf(run), B = run.boss; let was = 0;
    if (G) tell(); else try { was = Number(localStorage.getItem(BEST_KEY)) || 0; } catch { /* private mode */ }
    const isNew = counts && !G && R.score > was; if (isNew) { try { localStorage.setItem(BEST_KEY, String(R.score)); } catch { /* fine */ } }
    const fight = R.boss === 1 ? (B && B.ph < LEAVING ? { away: false, claws: B.ph === CORE ? 0 : (B.L > 0 ? 1 : 0) + (B.R > 0 ? 1 : 0), core: Math.max(1, Math.ceil(B.C * 100 / BS.core)) } : { away: true }) : null; kept = { R, was, isNew, fight };
    view.next(zone0 === zone ? Math.min(ZONES_N, zone + 1) : zone0);   // (PLAY AGAIN starts there)
    card.fill({ score: R.score, ticks: R.ticks, peak: R.peak, place: ZONES[R.zone].name, by: R.by, best: Math.max(was, counts ? R.score : was), isNew, was, counts, boss: R.boss, fight, overtime: R.overtime, away: bossAway(run), line: lineOf() });
  }
  /** THE RECORD LINE's words on the site + in ?rival=1 (null = the lab's own line) */
  function lineOf() { const { R, fight } = kept, d = { score: R.score, boss: R.boss, fight, overtime: R.overtime }, P = !G && o.people && o.people(); return G ? G.card(d) : P ? endLine({ ...d, best: P.best, record: R.score > P.best, people: P }) : null; }
  /** the server's answer is there: the line changes ONCE, in its place */
  function relabel() { if (!filled || !kept || !kept.R || dead) return; const L = lineOf(); if (!L) return; card.say(L, shown); ring(L); }
  function ring(L) { if (L && L.isNew && L.was > 0 && shown && !rung) { rung = true; cue(CUES.RECORD, { score: kept.R.score, was: L.was }); } }
  /** the run is over: its log goes to the site, once */
  function tell() { if (G && !told && run && isOver(run)) { told = true; G.over(run, resultOf(run)); } }
  function end() {
    if (!filled) fill(); hush(sum); hush(leftBox); shown = true; view.card(true, kept.claw || kept.R.boss === 2); card.show(); const { R, was, isNew } = kept;
    if (isNew && was > 0) cue(CUES.RECORD, { score: R.score, was }); if (G) ring(lineOf()); if (o.onEnd) o.onEnd(R, run);
  }
  /** `dt` seconds of the page (already slowed) → whole ticks + the picture between them */
  function advance(dt, skip = false) {
    quietly(skip); quiet = skip; const real = dt;
    // (THE ARMY SAVES YOU, P4B: one slow half second for the rules AND the picture — pose.js#slowAt; the wall itself is built on the page's own clock)
    // (THE GOLD GUN's entrance + the slow motion of its first times, P4H: entrance.js, the same clock)
    if (state === 'run' && !skip) dt *= rage.step(real);
    // (THE AMBUSH's FINISH, P4I-2: the wall's last rows burst in slow motion right in front of him. Slower ticks, no rule)
    if (state === 'run' && !skip && !calm) { const n = burning(run, speedAt(run.y)); if (n < 0) finT = run.wl && run.wl.k === 2 ? finT : 9; else if (finT > FINISH_S && n <= FINISH_S * 0.6 * FINISH * TICK_HZ) finT = 0; if (finT < FINISHED_S) { const k = finishAt(finT); finT += real; dt *= k; } }
    if (slainT < SLAIN_S && !skip) { slainT += real; dt *= 0.25; }   // (THE GIANT bursts, P4L: half a second on the page's own clock, no rule)
    if (saveT < SLOW_S && !skip) { const k = slowAt(saveT); saveT += dt; dt *= k; } else if (stopT > 0 && !skip) { stopT -= dt; dt *= 0.12; }
    if (state === 'run') { acc += dt; let n = 0; while (acc >= DT && n < 8 && state === 'run') { acc -= DT; tick(); n++; } if (n === 8) acc = 0; if (!wait0) drawAhead(run.seed, run.next); }
    if (state === 'over') { if (G && !told && endT > 0.2) tell(); slowdown = Math.max(0, slowdown - dt / (fell ? 0.12 : 0.22)); extra += speedAt(run.y) * TICK_HZ / FP * slowdown * dt; endT += dt; if (fell && !fell.told && endT > 0.14) { fell.told = true; showFell(); } if (endT > (fell ? FELL_AFTER_S : END_AFTER_S) && !shown && !skip) end(); else if (endT > 0.5 && !filled && !skip) fill(); }
    const a = state === 'run' ? acc / DT : 1;
    F.y = state === 'open' ? run.y / FP : py + (run.y / FP - py) * a + extra; F.x = px + (run.cx / FP - px) * a; F.ask = F.x + push; F.dt = dt; F.real = real; F.a = a; F.run = state === 'run' ? 1 : 0; F.skip = skip; F.said = shoutAt > 0; F.room = rage.on() ? ROOM : 0; F.side = rage.at();
    view.frame(F); aimed();
    if (fell && fell.told && fell.miss > 0 && !shown) { const at = view.at((fell.side ? -1 : 1) * GATE.mid, 1.0, Math.max(0, fell.row.y / FP - F.y)); leftBox.style.transform = `translate(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px)`; }   // (the words ride on that gate)
    if (lost) { cue(CUES.LOST, { left: run.count }); lost = 0; }
    quietly(false);
  }

  // ---- the frame: one loop, one meter
  const M = { on: false, a: new Float32Array(20000), n: 0 };
  let meter = null;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (hold) { last = 0; return; }
    const real = last ? now - last : 16.7; if (last && state === 'run') { FT[Math.min(239, real * 2 | 0)]++; if (real > worst) worst = real; } last = now;
    if (M.on && M.n < M.a.length) M.a[M.n++] = real;
    if (meter) meter(real);
    const t0 = performance.now();
    advance(Math.min(0.1, real / 1000) * (o.slow ? 0.35 : 1));
    if (o.tier == null && !o.dpr && real < 1000) { tiers.sample(now, prevWork); if (++frames % 10 === 0) tiers.tick(now); }
    prevWork = performance.now() - t0;
  }
  if (o.fps) meter = fpsBox();
  function fpsBox() {
    const box = h('div.bb-fps', { role: 'status' }, '… FPS'), R = new Float32Array(600); let n = 0, i = 0, at = 0; el.append(box);
    return ms => {
      R[i] = ms; i = (i + 1) % 600; if (n < 600) n++;
      const now = performance.now(); if (now - at < 500 || n < 30) return; at = now;
      const a = [...R.subarray(0, n)], sum = a.reduce((x, y) => x + y, 0), over = a.filter(x => x > 20).length, I = view.info();
      box.textContent = `${Math.round(1000 * n / sum)} FPS\np50 ${quantile(a, 0.5).toFixed(1)}  p95 ${quantile(a, 0.95).toFixed(1)}\n>20 ms ${(100 * over / n).toFixed(1)} %\ntier ${I.tier}  bots ${I.bodies}\ndraws ${I.calls}  tris ${Math.round(I.tris / 1000)}k`;
    };
  }
  const onVis = () => { if (G) { if (document.hidden) { gone(); pause(); } else goOn(); } if (!document.hidden) { last = 0; if (GL.down) rebuild(); } };
  /** the page may never come back from here: what the run is so far (or its end) is kept now */
  const gone = () => { if (!G || !run) return; if (state === 'over') tell(); else if (state === 'run' && !wait0) G.snap(run); };
  document.addEventListener('visibilitychange', onVis); window.addEventListener('pagehide', gone);

  // ---- THE START (P4E — docs/botblitz.md "THE FIRST START"): the first zone's sky, the leader, the shaders → the first frame. Everything else comes after it (A), the run never waits for a file
  const wait = ms => new Promise(r => setTimeout(r, ms));
  /** his file to the picture (his bytes stay on the page: a new picture gets them at once) */
  async function leader() { const b = await feed.get('glb/hero-bot'); if (b && !dead) await view.hero(b); }
  /** the files of the start; one that does not come is asked for three times, then THE LOADING PICTURE says so: TRY AGAIN · BACK */
  async function files(z) {
    const ids = startFiles(ZONES[z].sky);
    for (;;) {
      await Promise.all(ids.map(id => feed.get(id, ASKS))); if (dead || !L.p || ids.every(id => feed.here(id))) return;
      await L.p.fail(() => Promise.resolve(o.bound).then(() => (G && G.broke ? G.broke() : location.reload()))); if (dead) return;
    }
  }
  const L = { p: o.load || null };
  /** THE DEADLINES: the picture stays until every enemy will be there by the time it comes, at the speed measured so far — never the run */
  async function inTime(from) {
    const s0 = A.short(from); if (!s0 || !L.p) return; let most = s0; L.p.hold(() => { const s = A.short(from); most = Math.max(most, s); return 1 - s / most; });
    while (!dead && A.short(from) > 0) { await wait(100); L.p.tick(); }
  }
  /** THE RULES ONCE, UNSEEN: a few seconds of a course nobody plays, in small bites while the shaders compile. The touch then finds them warm (cold they cost it a frame) */
  async function rehearse() { for (let n = 0; n < DECKS && !dead; n++) { await wait(0); deckAhead(n); } const r = createRun({ ...born, seed: 'rehearsal' }); for (let k = 0; k < 6 && !dead; k++) { await wait(0); for (let i = 0; i < 40; i++) { steer(r, 0); step(r); } } }
  const ready = (async () => {
    if (o.first && o.first.run) walk(o.first.run);
    const F0 = beginOf(), P0 = L.p, off = P0 ? feed.on(() => { P0.set('files', feed.share(startFiles(ZONES[F0.zone].sky))); P0.news(); }) : null; if (P0) P0.set('files', feed.share(startFiles(ZONES[F0.zone].sky)));
    if (P0) P0.set('code', 1);
    const lit = view.compile(k => { if (P0) P0.set('shaders', k * 0.85); });
    const dry = rehearse(); await files(F0.zone); if (dead) return; if (off) off(); A.go(F0);
    await Promise.all([setZone(F0.zone), leader(), lit, dry]); for (let i = 0; i < 60 && !view.ready(); i++) await wait(50);
    if (dead) return;
    for (const w of [big.boss, big.chance, big.ambush, big.noway]) { w.classList.add('is-dry'); setTimeout(() => w.classList.remove('is-dry'), 900); }   // (P4D: their entrance once, unseen: css)
    await view.warm(); if (dead) return; await card.warm(); if (dead) return; if (P0) P0.set('shaders', 1);
    if (o.bound) await o.bound; if (dead) return; if (P0) P0.set('match', 1);
    await inTime(F0.t); if (dead) return;
    if (!o.first) reset(!stress && !o.jump); if (o.then) { await o.then(); if (!run) reset(); } else if (o.show === 'ends') { title.classList.add('is-off'); await ends(); } else if (!G && (stress || o.auto || o.jump)) begin();
    if (dead) return;
    if (combat) for (let i = 0; i < 300; i++) advance(DT + 1e-9, true);   // (full from its first frame)
    advance(0); view.live(); el.classList.add('is-ready'); if (P0) P0.ready(); L.p = null;
    raf = requestAnimationFrame(loop); if (o.tapped) requestAnimationFrame(() => { startMs = Math.round(performance.now() - o.tapped); });   // (THE FIRST START, for the kept run's note)
  })();

  return {
    /** THE SITE (screen.js): the next match on the same stage · a refresh goes on · an end card after a refresh · the server answered */
    bind(game) { G = game; }, async again() {
      clearTimeout(countT); if (A.failed().length) A.again(); paused = false; hold = GL.down; holdEl.classList.remove('is-on'); last = 0;
      if (o.wait && !GL.down && A.short(0) > 0) { hold = true; view.live(false); L.p = o.wait(); await inTime(0); if (dead) return; view.live(!GL.down); hold = GL.down; L.p.ready(); L.p = null; }   // (a line that got slower)
      reset(false); begin();
    }, resume, stand, relabel, shown: () => shown, paused: () => paused, waiting: () => !!wait0, note, drop, keep: gone, gl: () => ({ ...GL }), arrivals: A,
    el, get view() { return view; }, ready, setZone, begin, reset, run: () => run, state: () => state, info: () => ({ ...view.info(), state, count: run && run.count, gate: run && run.gate, gun: run && run.gun, special: run && run.sp, zone, score: run && scoreOf(run), t: run && run.t, x: run && run.cx / FP }),
    /** the lab's: stop / go on · `n` ticks at once (nothing drawn but the last) · the thumb asks for `x` units, pressed `p` past the rail */
    rage, tap() { tapT = KEEP_TICKS; }, hands(v, way = o.auto) { hands = v; if (!v) thumb = null; o.auto = way; },   // (the tests': does the one who steers press too · how he steers)
    hold(v = true) { hold = v; if (v) { cue(CUES.STILL); ears.danger.still(); } else last = 0; }, ask(x) { want = x; }, press(p) { push = p; },
    skip(n) { for (let i = 0; i < n; i++) advance(DT + 1e-9, i < n - 1); }, draw(ms = 0) { advance(ms / 1000); },
    meter: { start() { M.n = 0; M.on = true; }, stop() { M.on = false; const a = [...M.a.subarray(0, M.n)], s = a.reduce((x, y) => x + y, 0); return { frames: M.n, fps: 1000 * M.n / s, p50: quantile(a, 0.5), p95: quantile(a, 0.95), over20: 100 * a.filter(x => x > 20).length / Math.max(1, a.length), max: Math.max(0, ...a), tier: view.info().tier }; } },
    dispose() { dead = true; clearTimeout(countT); clearTimeout(GL.t); watchGL(false); window.removeEventListener('pagehide', gone); for (const n of [place, mendW, lastW, sum, leftBox]) hush(n); cancelAnimationFrame(raf); ro.disconnect(); drag.dispose(); document.removeEventListener('visibilitychange', onVis); music(null); A.dispose(); for (const p of [o.load, L.p]) if (p) p.off(); card.dispose(); view.dispose(); el.remove(); },
  };
}
