// THE END-OF-ROUND MOMENT (PROGRESSION A — the owner's mockups: progression-end-of-round.png A · GILDED + progression-moments.png 1–2). It
// opens over the podium once THIS phone's result is back (every phone its own; /api down = it never opens — the podium is as before), and
// CONTINUE goes back to the podium (REMATCH / LOBBY as today). ~4–5 s, a tap anywhere skips to its end; reduced motion = the end, still:
//   the placement lands → the XP lines count up one by one (xp-tick) → the total punches in (xp-total) → THE LEVEL RING fills (what you had
//   the hot pink, what you just earned the bright segment — THE XP SCREEN A + B, Dec 1) → a LEVEL-UP completes the ring, the takeover (medal-flip + level-up) + a burst, its unlocks shown, then the number ROLLS →
//   the streak flame flickers on (flame-on) + today's dot lights → "NEXT UNLOCK AT LEVEL 25" (WHEN, never WHAT) → an achievement slides in
//   (achievement). Only transform + opacity move (60 fps).
import { h, vibrate } from '../ui/dom.js';
import { GAMES } from '../config.js';
import { levelInfo, bandOf, nextRewardLevel, BANDS, REWARD_LEVELS } from '../core/levels.js';
import { streakView, streakDay } from '../core/streak.js';
import { ACH } from '../core/achievements.js';
import { ITEM, TIER_NAMES, KINDS } from '../core/items.js';
import { pgSfx, pgPrefetch } from '../audio/progress-sfx.js';
import { pgSheet, medal, flameIcon, reduced, num, pctFor, pctLine, cardVars, glowClass } from './look.js';
import { lazyImport } from '../ui/lazy-import.js';

const PLACE = ['', '1ST PLACE', '2ND PLACE', '3RD PLACE'];
const WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const DOW = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const FLAME_PT = 54;   // (THE XP SCREEN's streak flame — the house flame, big)
const ordinal = n => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'TH' : ['TH', 'ST', 'ND', 'RD'][n % 10] || 'TH'}`;

/** What a placing reads as. */
export function placeLine(o) {
  // (OVERCLOCK CARDS' ADD-ON — the owner's iPhone, Nov 5 10:54 pm: a SOLO run read "DEADLOCK · One players · nobody blinked")
  // (THE XP SCREEN + THE RACE: never "Just you" — a solo run's line is its score alone, or nothing)
  if (o.solo || o.n === 1) return { place: 'SOLO RUN', sub: o.score != null ? `${num(o.score)} points` : '' };
  const n = o.n || 2, r = o.rank || n;
  const place = o.win ? '1ST PLACE' : r === 1 ? 'DEADLOCK' : PLACE[r] || `${ordinal(r)} PLACE`;
  const who = `${WORDS[n] || n} ${n === 1 ? 'player' : 'players'}`;
  const sub = o.win ? 'the room is yours' : r === 1 ? 'nobody blinked' : r === 2 ? 'one step off the top' : r === n ? 'there’s always the next round' : 'in the mix';
  return { place, sub: `${who} · ${sub}` };
}

/** A picture of an item — THE REAL THING (OVERCLOCK CARDS' ADD-ON, the owner: HOUSE WARMING's key "looks really bad" as a boxed glyph): one
 *  square tile for every kind — an emblem = the vault's own emblem (its shape + finish), a card = a mini of the card's real art (its material;
 *  approved art only — else its palette), a glow = letters of your name in it, a tube style = your shape in that tube, the flame. The vault's
 *  pieces load on demand (the tile shows at once; its picture lands a beat later). who = { avatar, color } for the shape a tube style shows. */
export function itemSwatch(id, name = 'YOU', who = {}) {
  const it = ITEM[id];
  if (!it) return h('span.pg-sw');
  const tile = h('span.pg-sw', { class: `is-${it.kind}`, dataset: { item: id } });
  const fill = (load, make, fallback) => { if (fallback) tile.append(fallback); load().then(m => { const el = make(m); if (el) tile.replaceChildren(el); }).catch(() => { /* the fallback stays */ }); };
  const sheet = () => lazyImport(import('../vault/sheet.js'), '../vault/sheet.js', import.meta.url).then(S => S.vaultSheet());
  const avatar = who.avatar || 'diamond', color = who.color || 'magenta';
  if (it.kind === 'card') {
    // (the palette first; the art once it's known to be approved — the same rule as every other place a card shows)
    fill(() => Promise.all([lazyImport(import('../vault/strip.js'), '../vault/strip.js', import.meta.url), lazyImport(import('../vault/approved.js'), '../vault/approved.js', import.meta.url).then(A => A.approvedIds()), sheet()]),
      ([S, ok]) => { const look = S.LOOKS[id]; return look && ok.has(id) ? h('span.pg-sw-card.is-art', { class: `vl-s-${look.mat} vl-fcm-${look.mat}` }, h('i.vl-mat')) : null; },
      h('span.pg-sw-card', { style: cardVars(id) }, h('i')));
  } else if (it.kind === 'emblem') {
    fill(() => Promise.all([lazyImport(import('../vault/emblem-art.js'), '../vault/emblem-art.js', import.meta.url), sheet()]), ([E]) => (E.hasArt(id) ? E.emblemEl({ id, avatar, color, mode: 'lead', size: 42 }) : null), h('b.pg-sw-glyph', it.glyph || '◆'));
  } else if (it.kind === 'glow') {
    const b = h('b', { class: glowClass(id) }, name.slice(0, 3));
    fill(() => Promise.all([lazyImport(import('../vault/glows.js'), '../vault/glows.js', import.meta.url), sheet()]), ([G]) => G.applyGlow(h('b', name.slice(0, 3)), id), b);
  } else if (it.kind === 'tube') {
    fill(() => Promise.all([lazyImport(import('../vault/emblem-art.js'), '../vault/emblem-art.js', import.meta.url), sheet()]), ([E]) => E.emblemEl({ avatar, color, tube: id, mode: 'lead', size: 42 }), h('i'));
  } else if (it.kind === 'flame') tile.append(flameIcon('lit', 30));
  else tile.append(h('b', '✦'));
  return tile;
}

let open = null;
/** Close (CONTINUE / the podium leaving). */
export function closeMoment() { if (open) open.close(); }
export const momentOpen = () => !!open;

/**
 * Opens the moment for one outcome (the server's answer for this player — core/progress.js via /api/report). ctx: { game (id), match
 * (tonight's match number), name (for a glow swatch), now } → { el, skip(), close() }
 */
export async function openMoment(o, ctx = {}) {
  if (!o || !o.xp || open) return null;
  await pgSheet();
  pgPrefetch(['xp-tick', 'xp-total', 'level-up', 'medal-flip', 'flame-on', 'achievement']);
  const now = ctx.now || Date.now();
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const R = reduced();
  const game = (GAMES.find(g => g.id === (ctx.game || o.gid)) || { name: '' }).name;
  const pl = placeLine(o);
  const L0 = levelInfo(o.xp.from), L1 = levelInfo(o.xp.to);
  const up = L1.lvl > L0.lvl;
  // (THE VAULT 1B: WHICH level gave an item comes with its display row from the server — `lv` — never a table in the site's code)
  const lvlItems = (o.items || []).filter(id => { const lv = ITEM[id] && ITEM[id].lv; return !!lv && lv > L0.lvl && lv <= L1.lvl; });
  const sv = o.st ? streakView(o.st, streakDay(now)) : null;
  // (CITY F — THE PODIUM's MOMENT (c): EVERY achievement a match earned — JAYWALK's match can earn four at once; the first shows, the rest
  //  fold into "+N MORE" — never cut at three)
  const ach = (o.ach || []).map(id => ACH[id]).filter(Boolean);
  // (THE SPEED PASS: the server's `nx` — the next level with a reward this player doesn't own yet (after THE PROGRESS RESET they re-climb
  //  levels whose rewards they keep); an old result without it: the level table's next)
  const tease = o.nx !== undefined ? o.nx : nextRewardLevel(L1.lvl);

  // ---- the panel
  const lines = (o.xp.parts || []).map(p => {
    // (CITY G — the reviewer's item (2): a still of the first beat read "MATCH PLAYED +0 · NEW GAME TONIGHT +0" — a crediting bug to the eye. Every
    //  row carries its REAL number from its first frame; the row's arrival + its tick are the beat, the number never counts up from 0)
    const v = h('b.pg-v', `+${num(p.v)}`);
    const row = h('div.pg-line', h('span', p.label), v);
    return { row, v, to: p.v };
  });
  // (THE XP SCREEN + THE RACE, Dec 1 — THE XP SCREEN = A + B (the owner; Downloads\NEON\xp-screen-ab-ref.png): FULL SCREEN, no gold box —
  //  the game's name big, the mode small in pink, THE LEVEL RING (pink: what you had + this run's bright segment, round the gold LEVEL number),
  //  +XP big (the breakdown small only when there is more than one line — one line IS the total, and its label would say SOLO RUN twice), the
  //  rank in gold + its tagline, THE STREAK (the house flame + N-NIGHT STREAK + the week's seven CIRCLES), THE NEXT UNLOCK, ONE pink CONTINUE.
  //  PINK for every game (the XP screen, not the game's). Every value the gilded sheet showed is kept; the same timeline, the same sounds)
  const total = h('b.pg-total-v', `+${num(o.xp.gain)} XP`);
  const ring = levelRing(), lvlNum = ring.num;
  lvlNum.set(L0.lvl, false);
  const lvlName = h('b.pg-lv-n', `LEVEL ${L0.lvl}`), lvlNeed = h('span.pg-lv-need', L0.max ? 'THE TOP' : `${num(L0.need)} XP to ${L0.lvl + 1}`);
  ring.mid.append(h('small.pg-lv-k', 'LEVEL'), lvlNum.el, lvlNeed, lvlName);
  const band = h('div.pg-band', h('b', bandOf(L0.lvl).name), h('em', bandOf(L0.lvl).line));
  const streakRow = sv && sv.n ? h('div.pg-streak', { class: sv.full ? 'is-full' : '' },
    flameIcon('waiting', FLAME_PT),
    h('div.pg-streak-t',
      h('b', `${sv.n}-NIGHT STREAK`),
      // (the line only when there's news — won back, a freeze used; otherwise the circles say it: today's lights up)
      h('span', o.sev && o.sev.restored ? 'Won back — the run is yours again' : o.sev && o.sev.frozen && o.sev.frozen.length ? 'A freeze covered the night you missed' : ''),
      h('span.pg-dots', ...sv.week.map(d => h('i', { class: `is-${d.s}`, title: d.day }, DOW[d.wd]))))) : null;
  // (LOBBY FIXES — the owner, Nov 4 2:31 pm: WHEN, never WHAT: an item's name — and its kind — reach only its owner (THE VAULT 1B's rule,
  //  tests/vault-names.test.mjs); the phone never knows the next level's reward, so the silhouette is a plain "?" and the line says only that
  //  something new waits)
  const away = tease ? Math.max(1, tease - L1.lvl) : 0;
  const teaseRow = tease ? h('div.pg-tease',
    h('span.pg-tease-card', { 'aria-hidden': 'true' }, '?'),
    h('div.pg-tease-t', h('b', `NEXT UNLOCK · LV ${tease}`), h('span', 'something new for your collection')),
    h('em.pg-tease-n', `${away} ${away === 1 ? 'level' : 'levels'}`)) : null;
  const achRows = ach.map(a => h('div.pg-box.pg-ach', { dataset: { id: a.id } },
    itemSwatch(a.item, ctx.name, ctx),
    h('div', h('small', 'ACHIEVEMENT'), h('b', a.name), h('span', a.line), h('em.pg-pct', { dataset: { a: a.id } }))));
  // what the match unlocked besides an achievement's own item (the level's rewards — also shown big in the level-up —, the streak's milestones)
  const unlockRows = (o.items || []).filter(id => !ach.some(a => a.item === id) && ITEM[id] && id !== 'card-gilded').slice(0, 2)
    .map(id => h('div.pg-box.pg-unl', itemSwatch(id, ctx.name, ctx), h('div', h('small', `UNLOCKED · ${TIER_NAMES[ITEM[id].tier]}`), h('b', ITEM[id].name), h('span', ITEM[id].line), h('em.pg-pct', { dataset: { i: id } }))));
  // (the owner's PROGRESSION A review: the whole moment FITS ONE SCREEN — the first unlock / achievement shows, the rest fold into
  //  "+N MORE" (a tap opens them in place); CONTINUE sits in the flow at the bottom, never pinned)
  const folded = [...unlockRows, ...achRows].slice(1);
  folded.forEach(r => r.classList.add('is-fold'));
  const moreRow = folded.length ? h('button.pg-box.pg-more', { type: 'button', onclick: e => { e.stopPropagation(); moreRow.remove(); folded.forEach(r => { r.classList.remove('is-fold'); r.classList.add('is-in'); }); } }, h('b', `+${folded.length} MORE`)) : null;
  const cont = h('button.btn.btn-primary.btn-block.pg-btn', { type: 'button', onclick: e => { e.stopPropagation(); if (upShown && !upAck) { ackUp(); return; } if (bigHeld()) { ackBig(); return; } close(); } }, 'CONTINUE');
  // (the flame's colours are baked into its picture (flame-art.js), so lighting it = the LIT flame in its place, never a class on the waiting one)
  const lightFlame = ignite => { const f = streakRow && streakRow.querySelector('.pg-flame'); if (!f || f.classList.contains('is-lit')) return; const n = flameIcon('lit', FLAME_PT); if (ignite) n.classList.add('is-ignite'); f.replaceWith(n); };
  // the mode line: SOLO RUN alone on a solo run (never a match number, never "Just you"); a match: MATCH N · the placing
  const solo = !!(o.solo || o.n === 1);
  const panel = h('div.pg-panel.pg-ab', { role: 'dialog', 'aria-label': `${solo ? 'Solo run' : pl.place} — your progress` },
    h('div.pg-head',
      h('div.pg-kick', game || 'MATCH COMPLETE'),
      h('h2.pg-place', solo ? null : (ctx.match ? h('span.pg-mno', `MATCH ${ctx.match} · `) : null), solo ? 'SOLO RUN' : pl.place),
      pl.sub ? h('p.pg-sub', pl.sub) : null),
    h('div.pg-ring-wrap', ring.el),
    h('div.pg-gain', total, lines.length > 1 ? h('div.pg-lines', ...lines.map(l => l.row)) : null),
    band,
    h('div.pg-extras', streakRow, teaseRow, ...unlockRows, ...achRows, moreRow),
    cont);
  const burst = h('div.pg-burst', { 'aria-hidden': 'true' }, ...Array.from({ length: 22 }, (_, i) => h('i', { style: { '--a': `${(360 / 22) * i + (i % 3) * 5}deg`, '--d': `${70 + (i % 4) * 26}px`, '--s': `${0.5 + (i % 3) * 0.3}` } })));
  // (a level whose reward they already own — re-climbed after THE PROGRESS RESET: no fake "unlocked", a quiet ALREADY YOURS)
  const owned = up && !lvlItems.length && REWARD_LEVELS.some(l => l > L0.lvl && l <= L1.lvl) && o.nx !== undefined;
  const lvUp = up ? levelUpCard(L1, L0, lvlItems, ctx.name, owned) : null;
  // THE LEVEL-UP HOLDS (the owner's review: "I couldn't even read it"): up until a TAP — taps in its first second are ignored (a skip-tap
  // can't throw it away unread), a soft TAP TO CONTINUE after a second; then the score screen finishes from there
  let upShown = false, upAck = !up, upAt = 0, phaseB = null;
  const UP_HOLD_MS = 1000;
  function showUp() {
    if (!lvUp || upShown) return;
    upShown = true; upAt = performance.now();
    lvUp.el.classList.add('is-on', 'is-held'); el.classList.add('is-up');
    setTimeout(() => { if (el.isConnected && !upAck) lvUp.el.classList.add('is-tap'); }, UP_HOLD_MS);
  }
  function ackUp() {
    if (!upShown || upAck) return false;
    if (performance.now() - upAt < UP_HOLD_MS) return true;
    upAck = true;
    lvUp.el.classList.remove('is-on', 'is-held', 'is-tap'); el.classList.remove('is-up');
    if (phaseB) { const f = phaseB; phaseB = null; f(); }
    else if (done) startBigs();   // (a skip landed on the level-up: the big cards come after it)
    return true;
  }
  // CITY F — THE PODIUM's MOMENT (c): an EPIC / LEGENDARY item this match earned (an achievement's card, an unlock — not the level-up's own,
  // shown big there) gets ITS OWN BEAT: a takeover like the level-up — its tier, the real tile, its name — held until a tap (taps in its
  // first second ignored), one after another, once the sheet has finished (or a skip landed)
  const BIG = new Set(['epic', 'legendary']);
  const bigIds = [...new Set([...ach.map(a => a.item), ...(o.items || [])])].filter(id => ITEM[id] && BIG.has(ITEM[id].tier) && !lvlItems.includes(id));
  const bigs = bigIds.map(id => bigCard(id, ctx.name, ctx, ach.find(a => a.item === id)));
  let bigAt = -1, bigShownAt = 0, bigsStarted = false;
  const bigHeld = () => bigAt >= 0;
  function showBig(i) {
    if (i >= bigs.length) { el.classList.remove('is-up'); return false; }
    bigAt = i; bigShownAt = performance.now();
    bigs[i].classList.add('is-on', 'is-held'); el.classList.add('is-up');
    if (!R) { pgSfx('achievement', { gain: 1 }); el.classList.remove('is-burst'); requestAnimationFrame(() => el.classList.add('is-burst')); vibrate([20, 40, 20]); }
    setTimeout(() => { if (el.isConnected && bigAt === i) bigs[i].classList.add('is-tap'); }, UP_HOLD_MS);
    return true;
  }
  function ackBig() {
    if (bigAt < 0) return false;
    if (performance.now() - bigShownAt < UP_HOLD_MS) return true;
    bigs[bigAt].classList.remove('is-on', 'is-held', 'is-tap');
    const n = bigAt + 1; bigAt = -1;
    showBig(n);
    return true;
  }
  function startBigs() { if (bigsStarted || !bigs.length) return; bigsStarted = true; showBig(0); }
  const el = h('div.pg-moment', { class: R ? 'is-still' : '', onpointerup: () => { if (upShown && !upAck) { ackUp(); return; } if (bigHeld()) { ackBig(); return; } skip(); } }, h('div.pg-veil'), panel, burst, lvUp ? lvUp.el : null, ...bigs);
  document.body.append(el);
  try { document.activeElement && document.activeElement.blur && document.activeElement.blur(); } catch { /* fine */ }

  // the X% lines — filled whenever the server answers
  pctFor().then(P => {
    if (!el.isConnected) return;
    el.querySelectorAll('.pg-pct').forEach(x => { const v = x.dataset.a ? P.a[x.dataset.a] : P.i[x.dataset.i]; x.textContent = pctLine(v); });
  });

  // ---- the end state (a skip, reduced motion)
  let done = false;
  function endState() {
    lines.forEach(l => { l.row.classList.add('is-in'); l.v.textContent = `+${num(l.to)}`; });
    el.classList.add('is-total', 'is-lv', 'is-extras', 'is-end');
    setBar(L1.frac, L1.lvl === L0.lvl ? L0.frac : 0, true);
    lvlNum.set(L1.lvl, false);
    lvlName.textContent = `LEVEL ${L1.lvl}`;
    lvlNeed.textContent = L1.max ? 'THE TOP' : `${num(L1.need)} XP to ${L1.lvl + 1}`;
    band.replaceChildren(h('b', bandOf(L1.lvl).name), h('em', bandOf(L1.lvl).line));
    if (streakRow) { lightFlame(false); streakRow.classList.add('is-on'); }
    el.querySelectorAll('.pg-extras > *').forEach(b => b.classList.add('is-in'));
    // (a skip lands on the level-up, held — it is never skipped unread; then the big cards, each held the same way)
    if (lvUp && !upAck) showUp();
    else startBigs();
  }
  // (the ring: what you had (the hot pink) + this run's bright segment over it — ring.set paints both arcs by transform alone)
  function setBar(frac, hadFrac, now = false) { ring.set(Math.max(0, Math.min(1, hadFrac)), Math.max(0, Math.min(1, frac)), now); }
  function skip() {
    if (done) return;
    done = true;
    phaseB = null;
    timers.forEach(clearTimeout);
    endState();
  }
  function close() {
    if (!open || open.el !== el) return;
    skip();
    open = null;
    el.classList.add('is-out');
    setTimeout(() => el.remove(), 320);
    if (ctx.onClose) ctx.onClose();
  }
  open = { el, close, skip, upHeld: () => (upShown && !upAck) || bigHeld() };
  setBar(L0.frac, L0.frac, true);
  if (R) { skip(); return open; }

  // ---- the timeline
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-on')));
  let t = 420;
  later(() => el.classList.add('is-place'), t);
  t += 520;
  lines.forEach((l, i) => {
    later(() => {
      l.row.classList.add('is-in');
      pgSfx('xp-tick', { rate: 1 + i * 0.04 });
    }, t + i * 280);
  });
  t += lines.length * 280 + 160;
  later(() => { el.classList.add('is-total'); pgSfx('xp-total'); }, t);
  t += 380;
  later(() => { el.classList.add('is-lv'); setBar(up ? 1 : L1.frac, L0.frac); }, t);
  later(() => { ring.flash(); }, t + 760);   // (the fill lands: a soft flash)
  t += 760;
  // THE REST (after the level-up's tap, or straight on): the medal flips, the extras come in
  const rest = (t1) => {
    let t = t1;
    if (up) {
      later(() => {
        lvlNum.set(L1.lvl, true);   // (the number ROLLS to the new level)
        lvlName.textContent = `LEVEL ${L1.lvl}`;
        lvlNeed.textContent = L1.max ? 'THE TOP' : `${num(L1.need)} XP to ${L1.lvl + 1}`;
        band.replaceChildren(h('b', bandOf(L1.lvl).name), h('em', bandOf(L1.lvl).line));
        setBar(0, 0, true);
        requestAnimationFrame(() => requestAnimationFrame(() => setBar(L1.frac, 0)));
      }, t);
      t += 520;
    }
    later(() => el.classList.add('is-extras'), t);
    if (streakRow) {
      later(() => { streakRow.classList.add('is-in'); }, t);
      later(() => { lightFlame(true); streakRow.classList.add('is-on'); pgSfx('flame-on'); }, t + 220);
      t += 560;
    }
    if (teaseRow) { later(() => teaseRow.classList.add('is-in'), t); t += 300; }
    const shown = [...unlockRows, ...achRows].filter(r => !r.classList.contains('is-fold'));
    shown.forEach(r => { later(() => { r.classList.add('is-in'); pgSfx(achRows.includes(r) ? 'achievement' : 'achievement', { gain: achRows.includes(r) ? 1 : 0.8 }); }, t); t += 450; });
    if (moreRow) { later(() => moreRow.classList.add('is-in'), t); t += 200; }
    later(() => { done = true; el.classList.add('is-end'); startBigs(); }, t + 100);
  };
  if (up) {
    later(() => {
      showUp();
      pgSfx('medal-flip');
      later(() => { pgSfx('level-up'); el.classList.add('is-burst'); vibrate([20, 50, 20, 120]); }, 240);
    }, t);
    // (the takeover waits for its tap; the rest runs from then — ackUp → phaseB)
    phaseB = () => rest(120);
    return open;
  }
  rest(t);
  return open;
}

/** CITY F — AN EPIC / LEGENDARY item's own beat: its tier + kind, the real tile big, its name, the achievement that gave it, its X%. */
function bigCard(id, name, who, a) {
  const it = ITEM[id];
  return h('div.pg-up.pg-big', { class: `is-${it.tier}`, 'aria-live': 'polite', dataset: { item: id } },
    h('span.pg-up-rays', { 'aria-hidden': 'true' }),
    h('small', `${TIER_NAMES[it.tier]} ${KINDS[it.kind] || ''}`.trim()),
    h('div.pg-big-sw', itemSwatch(id, name, who)),
    h('b.pg-up-n', it.name),
    a ? h('em', `for ${a.name}`) : null,
    h('em.pg-pct', { dataset: { i: id } }),
    h('div.pg-up-tap', { 'aria-hidden': 'true' }, 'TAP TO CONTINUE'));
}

/** THE LEVEL-UP (mockup 2): the big medal flips to the new number with a burst; its unlocks with their tier + X%. */
function levelUpCard(L1, L0, items, name, owned = false) {
  const b0 = bandOf(L0.lvl), b1 = bandOf(L1.lvl);
  const nb = BANDS[BANDS.indexOf(b1) + 1];
  const nextBand = b1 !== b0 ? `NEW BAND · ${b1.name}` : nb && nb.from - L1.lvl <= 3 ? `Still ${b1.name} · ${nb.name} is close` : `Still ${b1.name}`;
  const el = h('div.pg-up', { 'aria-live': 'polite' },
    h('span.pg-up-rays', { 'aria-hidden': 'true' }),
    h('small', 'LEVEL UP'),
    medal(L1.lvl, 148),
    h('b.pg-up-n', `LEVEL ${L1.lvl}`),
    h('em', nextBand),
    ...items.slice(0, 2).map(id => h('div.pg-box.pg-unl.is-in', itemSwatch(id, name), h('div', h('small', 'UNLOCKED'), h('b', ITEM[id].name), h('span', `${TIER_NAMES[ITEM[id].tier]} · ${KINDS[ITEM[id].kind]}`), h('em.pg-pct', { dataset: { i: id } })))),
    owned ? h('div.pg-box.pg-unl.pg-owned.is-in', h('div', h('small', 'THIS LEVEL’S REWARD'), h('b', 'Already yours'))) : null,
    h('div.pg-up-tap', { 'aria-hidden': 'true' }, 'TAP TO CONTINUE'));
  return { el };
}

/** THE XP SCREEN's LEVEL RING (A + B, Dec 1): a pink ring round the gold LEVEL number. Two arcs from 12 o'clock, clockwise — what you had (the
 *  hot pink) over this run's bright segment — each made of two half-rings that ROTATE into two half-clips: only `transform` moves (60 fps,
 *  CLAUDE.md), the right half first, then the left. → { el, mid, num: { el, set(n, roll) }, set(had, got, now), flash() } */
function levelRing() {
  const arc = cls => {
    const a = h('i.pg-half'), b = h('i.pg-half');
    return { el: h('span.pg-arc', { class: cls }, h('span.pg-clip.is-r', a), h('span.pg-clip.is-l', b)), a, b, f: 0 };
  };
  const got = arc('is-got'), had = arc('is-had');
  const mid = h('div.pg-ring-mid');
  const el = h('div.pg-ring', h('span.pg-ring-track'), got.el, had.el, h('span.pg-ring-flash', { 'aria-hidden': 'true' }), mid);
  const paint = (A, f, now) => {
    const c = A.f, r0 = Math.min(c, 0.5), r1 = Math.min(f, 0.5), l0 = Math.max(0, c - 0.5), l1 = Math.max(0, f - 0.5);
    const d = Math.abs(f - c), T = now || d < 1e-4 ? 0 : Math.max(0.35, d * 1.5), tr = d ? (Math.abs(r1 - r0) / d) * T : 0, tl = T - tr;
    const up = f >= c, first = up ? 'a' : 'b', fd = up ? tr : tl, sd = up ? tl : tr;
    // (a half at 0° sits exactly on its clip's edge — anti-aliasing leaves a hairline there, so a half at rest is hidden: it shows the moment
    //  its turn begins (the opacity flip delayed with it) and hides once a turn back to 0° has finished)
    const go = (H, ang, dur, del, ease) => {
      const on = ang > 0.01;
      H.style.transition = dur ? `transform ${dur.toFixed(3)}s ${ease} ${del.toFixed(3)}s, opacity 0s linear ${(on ? del : del + dur).toFixed(3)}s` : 'none';
      H.style.transform = `rotate(${ang.toFixed(2)}deg)`; H.style.opacity = on ? '1' : '0';
    };
    const second = first === 'a' ? 'b' : 'a', ang = { a: r1 * 360, b: l1 * 360 };
    go(A[first], ang[first], fd, 0, sd ? 'cubic-bezier(.45,.1,.9,.6)' : 'cubic-bezier(.3,.7,.2,1)');
    go(A[second], ang[second], sd, fd, 'cubic-bezier(.1,.5,.3,1)');
    A.f = f;
  };
  // the number: a level-up ROLLS it (the old one up + out, the new one up + in — transform + opacity)
  const numEl = h('span.pg-lv-num');
  const num = { el: numEl, set(n, roll) {
    const b = h('b', String(n));
    if (!roll || !numEl.firstChild) { numEl.replaceChildren(b); return; }
    const old = numEl.lastChild; old.classList.add('is-out'); b.classList.add('is-in'); numEl.append(b);
    setTimeout(() => { if (old.parentNode === numEl) old.remove(); }, 700);
  } };
  let ft = 0;
  return { el, mid, num,
    set(hf, gf, now) { paint(had, hf, now); paint(got, Math.max(hf, gf), now); },
    flash() { el.classList.remove('is-flash'); clearTimeout(ft); requestAnimationFrame(() => { el.classList.add('is-flash'); ft = setTimeout(() => el.classList.remove('is-flash'), 900); }); } };
}
