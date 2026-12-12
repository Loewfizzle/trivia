// DAILY FIX (Nov 18 — docs/games/plan.md "DAILY FIX — approved Nov 18"): the ticket + share polish from DAILY B's OPEN FOR BEN. PURE — no browser
// (the screens: e2e-daily.mjs's SAVE YOUR KEY case + e2e-jaywalk-daily-run.mjs's FIT checks with the widest "LAST TRY · 888 LANES").
//   LAST TRY      JAYWALK between tries: the big line "LAST TRY · 143 LANES" (today's score is the BEST try, never the last)
//   SAVE YOUR KEY never over THE DAILIES screen (keypop.js#KEYPOP_COVERED names every .dy-overlay still up)
//   THE INKS      every PLAY / RESUME / TRY AGAIN in its ticket's TICKET_INK — its letters ≥ 4.5:1 on its tube in both looks
//   THE SERIAL    "Nº 1108" ≥ 4.5:1 on its paper in both looks · THE PASSWORD's day stamp ≥ 4.5:1 on the cream (a deeper ink than its ticket's)
//   THE 360 FLOOR no name / stat line under SMALL_MIN card px (≈ 10 px at a 360-px-wide downscale), whatever a section's scale
import '../api/_lib/catalog.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ticketState, LAST_TRY } from '../js/daily/today-logic.js';
import { TICKET_INK, stampInkOf, inkOf, nameInkOf, NAME_GROUND, TEXT_NAVY } from '../js/daily/ticket-art.js';
import { SMALL_MIN, floorPx, RHYTHM } from '../js/daily/share.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const DAY = 'd20261118', OLD = 'd20261110';
const lanes = (l, k = 4000) => l * 1e5 + (99999 - k);
const lineOf = (id, s) => (id === 'jaywalk' ? `${Math.floor(s / 1e5)} LANES` : String(s));
const JW = { id: 'jaywalk', name: 'JAYWALK', tries: 3, hook: 'Three tries.' };
const tr = (i, l) => ({ i, l, k: 4000, w: 'car' });

// ---- colour maths (WCAG 2): hex / rgb → luminance; `mix` = CSS color-mix(in srgb, a p%, b); `over` = an rgba over its ground
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = c => { const [r, g, b] = c.map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (a, p, b) => a.map((v, i) => v * p + b[i] * (1 - p));
const over = (c, a, ground) => c.map((v, i) => v * a + ground[i] * (1 - a));
const CREAM = rgb('#f4ecda'), NIGHT_PAPER = rgb('#1b1331');

test('DAILY FIX — LAST TRY: the between-tries big line names it ("LAST TRY · 143 LANES"), DAILY BEST under it, TRY AGAIN + its tries left', () => {
  const one = { day: DAY, mine: { jaywalk: lanes(143) }, tries: { jaywalk: { used: 1, left: 2, tries: [tr(0, 143)] } }, best: { jaywalk: { best: { s: lanes(231), day: OLD } } } };
  const s = ticketState(one, JW, { lineOf });
  assert.deepEqual({ st: s.st, result: s.result, line: s.line.text, act: s.act, under: s.under }, { st: 'between', result: 'LAST TRY · 143 LANES', line: 'DAILY BEST · 231 LANES', act: 'TRY AGAIN', under: '2 TRIES LEFT' });
  assert.equal(LAST_TRY, 'LAST TRY');
  // the widest value (3 digits) + one lane
  assert.equal(ticketState({ ...one, tries: { jaywalk: { used: 1, left: 2, tries: [tr(0, 888)] } } }, JW, { lineOf }).result, 'LAST TRY · 888 LANES');
  assert.equal(ticketState({ ...one, tries: { jaywalk: { used: 1, left: 2, tries: [tr(0, 1)] } } }, JW, { lineOf }).result, 'LAST TRY · 1 LANE');
  // the LAST try — a worse second try is what the big line shows (the best stays in DAILY BEST)
  assert.equal(ticketState({ ...one, tries: { jaywalk: { used: 2, left: 1, tries: [tr(0, 143), tr(1, 98)] } } }, JW, { lineOf }).result, 'LAST TRY · 98 LANES');
  // ADMITTED keeps the BEST try as its result (no LAST TRY there)
  const done = ticketState({ ...one, tries: { jaywalk: { used: 3, left: 0, tries: [tr(0, 143), tr(1, 98), tr(2, 120)] } } }, JW, { lineOf });
  assert.equal(done.st, 'done'); assert.equal(done.result, '143 LANES');
  // the view draws it as ONE line: the label + the lanes (css .dy-result.is-last nowrap)
  assert.match(read('js/screens/daily.js'), /span\.dy-result\.is-last/);
  assert.match(read('css/daily.css'), /\.dy-result\.is-last \{ white-space: nowrap;/);
});

test('DAILY FIX — SAVE YOUR KEY waits while THE DAILIES screen is up (every .dy-overlay not leaving), a running daily too', () => {
  const m = /export const KEYPOP_COVERED = '([^']+)'/.exec(read('js/profile/keypop.js'));
  assert.ok(m, 'KEYPOP_COVERED found');
  const sel = m[1].split(',').map(s => s.trim());
  assert.ok(sel.includes('.dy-overlay:not(.screen-out)'), 'THE DAILIES screen (any daily overlay still up)');
  assert.ok(sel.includes('.dy-run'), 'a running daily (CITY G) kept');
  // the screen IS a .dy-overlay (screens/daily.js#overlay) and leaves through .screen-out
  assert.match(read('js/screens/daily.js'), /section\.screen\.screen-in\.dy-overlay\./);
  assert.match(read('js/screens/daily.js'), /classList\.add\('screen-out'\)/);
});

test('DAILY FIX — PLAY IN ITS TICKET\'s INK: every PLAY / RESUME / TRY AGAIN a tube of --tk; its letters ≥ 4.5:1 in both looks', () => {
  const css = read('css/daily.css');
  assert.match(css, /\.dy-ticket \.btn\.dy-play \{ --tc: var\(--tk\);/);
  assert.match(css, /body\[data-look="day"\] \.dy-overlay \.dy-ticket \.btn\.dy-play \{ --tc: var\(--tk\);[^}]*color: color-mix\(in srgb, var\(--tk\) 55%, #0b1630\)/);
  // night: white letters on the dark tube (--tube-in rgba(9, 7, 20, 0.94) over the night paper)
  const tubeNight = over([9, 7, 20], 0.94, NIGHT_PAPER);
  assert.ok(ratio([255, 255, 255], tubeNight) >= 4.5);
  // day: the ink deepened 55 % toward #0b1630 on the light tube (rgba(255,255,255,0.9) over the cream) — every ticket's day ink
  const tubeDay = over([255, 255, 255], 0.9, CREAM);
  for (const key of [...Object.keys(TICKET_INK), 'house']) {
    const text = mix(rgb(inkOf(key, 'day')), 0.55, rgb('#0b1630'));
    const r = ratio(text, tubeDay);
    assert.ok(r >= 4.5, `${key}'s day PLAY letters ${r.toFixed(2)}:1`);
  }
  // the screen never paints a ticket's PLAY as the house pink MAIN any more (the tube reads --tk; the class may stay btn-primary)
  assert.doesNotMatch(css, /\.dy-play[^{]*\{[^}]*--tube-pink/);
});

test('THE TICKET NAME IN ITS OWN COLOUR (Dec 12): every ticket ink as NAME text ≥ 4.5:1 — the ticket (night ink · day darkened), the pop-up, SHARE TODAY', () => {
  const css = read('css/daily.css');
  // the ticket: night = the bright ink itself (--tk); day = --tkn (nameInkOf(…, 'day', 'ticket') — set by screens/daily.js#inkVars), its
  // fallback a 65 % mix toward TEXT_NAVY (≥ 4.5 for every ink too)
  assert.match(css, /\.dy-name \{[^}]*color: var\(--tk, var\(--dy-ink\)\);/);
  const dayMix = /body\[data-look="day"\] \.dy-name \{ color: var\(--tkn, color-mix\(in srgb, var\(--tk\) (\d+)%, (#[0-9a-f]{6})\)\); \}/.exec(css);
  assert.ok(dayMix, 'the day name rule');
  assert.equal(dayMix[2], TEXT_NAVY);
  assert.match(read('js/screens/daily.js'), /'--tkn': nameInkOf\(inkKey\(id\), 'day', 'ticket'\)/);
  assert.equal(NAME_GROUND.ticket.bg, '#f4ecda'); assert.ok(NAME_GROUND.ticket.min >= 4.5 && NAME_GROUND.share.min >= 4.5);
  // the pop-up (THE SHEET — dark in both looks): its title in the bright ink, set by end-sheet.js
  assert.match(css, /\.dy-end-sheet \.sh-t b \{ color: var\(--tk,/);
  assert.match(read('js/daily/end-sheet.js'), /s\.el\.style\.setProperty\('--tk', nameInkOf\(.*, 'night'\)\);/);
  const SHEET = rgb('#1c1932'), SKY_TOP = rgb('#9fcdff'), SKY_BOT = rgb('#f2f8ff'), CARD_NIGHT = [rgb('#05040c'), rgb('#140a24')];
  for (const key of [...Object.keys(TICKET_INK), 'house']) {
    const night = rgb(inkOf(key, 'night')), day = rgb(nameInkOf(key, 'day', 'ticket')), fallback = mix(rgb(inkOf(key, 'day')), +dayMix[1] / 100, rgb(TEXT_NAVY));
    const checks = {
      'night ticket': ratio(night, NIGHT_PAPER), 'day ticket': ratio(day, CREAM), 'day ticket (the CSS fallback)': ratio(fallback, CREAM), 'pop-up': ratio(rgb(nameInkOf(key, 'night', 'ticket')), SHEET),
      // SHARE TODAY by day: the sky's darkest stop (its top) and its lightest; by night both stops of the dark card
      'share day (sky top)': ratio(rgb(nameInkOf(key, 'day', 'share')), SKY_TOP), 'share day (sky foot)': ratio(rgb(nameInkOf(key, 'day', 'share')), SKY_BOT),
      'share night': Math.min(...CARD_NIGHT.map(bg => ratio(rgb(nameInkOf(key, 'night', 'share')), bg))),
    };
    for (const [where, r] of Object.entries(checks)) assert.ok(r >= 4.5, `${key} — ${where} ${r.toFixed(2)}:1`);
    // by night the name IS the ticket ink (the bright one, never lifted or dimmed); by day darkened ONLY as far as its ground needs — one 1 %
    // step lighter would read under the bar (or it is the ink itself, already dark enough)
    assert.equal(nameInkOf(key, 'night'), inkOf(key, 'night'));
    for (const [where, G] of Object.entries(NAME_GROUND)) {
      const c = nameInkOf(key, 'day', where), ink = rgb(inkOf(key, 'day')), navy = rgb(TEXT_NAVY);
      if (c === inkOf(key, 'day')) continue;
      const p = [0, 1, 2].map(i => (rgb(c)[i] - navy[i]) / ((ink[i] - navy[i]) || 1)).find((v, i) => Math.abs(ink[i] - navy[i]) > 40);
      const lighter = mix(ink, Math.min(1, p + 0.015), navy);
      assert.ok(ratio(lighter, rgb(G.bg)) < G.min + 0.02, `${key} ${where}: darkened more than it needs (${p.toFixed(2)})`);
    }
  }
  // the names are their own (no two dailies' day names one colour unless their tickets share an ink — the pairs: GLOW = COAST CLEAR, SIDEWAYS = THE DROP)
  const days = new Set(Object.values(TICKET_INK).map(k => k.day));
  assert.equal(new Set(Object.keys(TICKET_INK).map(k => nameInkOf(k, 'day', 'share'))).size, days.size);
  // SHARE TODAY's normal sections hand every painter its name ink (THE BIG FIVE keeps its own, unchanged)
  const st = read('js/daily/share-today.js');
  assert.match(st, /const ink = nameInkOf\(\(dailyRow\(sec\.id\) \|\| \{\}\)\.ticket \|\| sec\.id, look, 'share'\);/);
  assert.match(st, /M\.S\.paintSection\(c, \{ \.\.\.M\.input\(share\[sec\.id\]\), look, W: W \/ s, H: box \/ s, k: s, ink \}\)/);
  for (const f of ['games/coastclear/share.js', 'games/drop/share.js', 'games/password/share.js', 'games/freefall/daily-share.js', 'games/glow/daily-share.js', 'games/highrise/daily-share.js', 'games/jaywalk/daily-share.js', 'games/sideways/daily-share.js']) {
    const src = read(`js/${f}`), sec = src.slice(src.indexOf('export function paintSection'));
    assert.match(sec.slice(0, 200), /ink = null \} = \{\}\)/, `${f}: paintSection takes the ink`);
    assert.match(sec.slice(0, 900), /paintName\(c, look, NAME, [^;]*, ink\);/, `${f}: its section's name in it`);
  }
});

test('THE TICKET NAMES\' LAST TWO (Dec 12): THE BIG FIVE + a daily\'s OWN card — the name in its ticket\'s ink, by day ≥ 4.5:1 on the darkest part of its sky, by night the bright ink', () => {
  // the grounds: SHARE TODAY's sky (THE BIG FIVE + the own cards on the shared sky) · THE PASSWORD's + COAST CLEAR's own cards (a deeper blue top)
  const SKY = { share: rgb('#9fcdff'), own: rgb('#8ec6ff') }, FOOT = rgb('#f2f8ff'), NIGHT_CARDS = ['#0b0820', '#05040e', '#0d0a1c', '#061226', '#0a0a22', '#0d0722'].map(rgb);
  const before = {}, after = {};
  for (const key of Object.keys(TICKET_INK)) {
    const five = nameInkOf(key, 'day', 'share'), own = nameInkOf(key, 'day', 'own');
    before[key] = ratio(rgb(inkOf(key, 'day')), SKY.share); after[key] = ratio(rgb(five), SKY.share);
    assert.ok(after[key] >= 4.5 && ratio(rgb(five), FOOT) >= 4.5, `${key} — THE BIG FIVE / own card by day ${after[key].toFixed(2)}:1`);
    assert.ok(ratio(rgb(own), SKY.own) >= 4.5 && ratio(rgb(own), FOOT) >= 4.5, `${key} — own card on the deeper sky ${ratio(rgb(own), SKY.own).toFixed(2)}:1`);
    const n = Math.min(...NIGHT_CARDS.map(bg => ratio(rgb(nameInkOf(key, 'night')), bg)));
    assert.ok(n >= 4.5, `${key} — night ${n.toFixed(2)}:1`);
    assert.equal(nameInkOf(key, 'night'), inkOf(key, 'night'), `${key}: night = the bright ink, unchanged`);
  }
  // the four the owner named read 2.1 · 2.2 · 2.3 · 2.8 before; every one ≥ 4.5 now
  for (const [k, was] of [['password', 2.1], ['coastclear', 2.2], ['freefall', 2.3], ['highrise', 2.8]]) {
    assert.ok(Math.abs(before[k] - was) < 0.06, `${k} before ${before[k].toFixed(2)}`); assert.ok(after[k] >= 4.5, `${k} now ${after[k].toFixed(2)}`);
  }
  // wired: THE BIG FIVE's name + each daily's OWN card (its game's SHARE + the pop-up's picture draw the same renderShare)
  assert.match(read('js/daily/share-today.js'), /F\.namePx, w - 2 \* F\.COL, null, nameInkOf\(row\.ticket \|\| sec\.id, look, 'share'\)\)/);
  const OWN_CARDS = { password: ['games/password/share.js', 'own'], coastclear: ['games/coastclear/share.js', 'own'], drop: ['games/drop/share.js', 'share'], freefall: ['games/freefall/daily-share.js', 'share'], glow: ['games/glow/daily-share.js', 'share'], highrise: ['games/highrise/daily-share.js', 'share'], jaywalk: ['games/jaywalk/daily-share.js', 'share'], sideways: ['games/sideways/daily-share.js', 'share'] };
  for (const [key, [f, g]] of Object.entries(OWN_CARDS)) {
    const src = read(`js/${f}`);
    assert.match(src, new RegExp(`paintName\\(c, look, NAME, [^;]*OWN\\.nameY[^;]*nameInkOf\\('${key}', look, '${g}'\\)\\);`), `${f}: its own card's name in its ticket's ink`);
    assert.ok(src.includes(`'${NAME_GROUND[g].bg}'`), `${f}: its own card's day sky top IS the ground its name ink was measured on (${NAME_GROUND[g].bg})`);
  }
});

test('DAILY FIX — THE SERIAL + THE PASSWORD\'s DAY STAMP read at real size', () => {
  const css = read('css/daily.css');
  const night = /\.dy-overlay \{[^}]*--dy-serial: rgba\((\d+), (\d+), (\d+), ([\d.]+)\)/.exec(css);
  const day = /body\[data-look="day"\] \.dy-overlay \{[^}]*--dy-serial: (#[0-9a-f]{6})/.exec(css);
  assert.ok(night && day, 'both looks set the serial ink');
  const nr = ratio(over([+night[1], +night[2], +night[3]], +night[4], NIGHT_PAPER), NIGHT_PAPER), dr = ratio(rgb(day[1]), CREAM);
  assert.ok(nr >= 4.5, `night serial ${nr.toFixed(2)}:1`); assert.ok(dr >= 4.5, `day serial ${dr.toFixed(2)}:1`);
  assert.match(css, /\.dy-serial \{ font: 700 10px\/1/, 'the serial stays a small quiet line (10 px)');
  // THE PASSWORD's day stamp: its own deeper ink (TICKET_INK.password.stampDay), ≥ 4.5:1 on the cream, darker than the ticket's day ink
  const st = stampInkOf('password', 'day');
  assert.equal(st, TICKET_INK.password.stampDay);
  assert.ok(ratio(rgb(st), CREAM) >= 4.5, `the day stamp ${ratio(rgb(st), CREAM).toFixed(2)}:1`);
  assert.ok(lum(rgb(st)) < lum(rgb(TICKET_INK.password.day)));
  // night unchanged: the stamp = the ticket's own night ink (THE DROP keeps its own stamp ink)
  assert.equal(stampInkOf('password', 'night'), TICKET_INK.password.night);
  assert.equal(stampInkOf('drop', 'night'), TICKET_INK.drop.night);   // (HIGH RISE DAILY B: THE DROP's own pale stamp ink went with its white)
  assert.equal(stampInkOf('coastclear', 'day'), TICKET_INK.coastclear.day);
  assert.match(css, /body\[data-look="day"\] \.dy-stamp \{ color: var\(--tksd,/);
});

test('DAILY FIX — THE 360 FLOOR: a name / stat line lands ≥ 10 px at a 360-px-wide downscale, whatever a section\'s scale', () => {
  assert.ok(SMALL_MIN * 360 / 1080 >= 10, `SMALL_MIN ${SMALL_MIN} = ${(SMALL_MIN / 3).toFixed(1)} px at 360`);
  const ctx = k => ({ getTransform: () => ({ a: k, b: 0 }) });
  // 4 sections (×0.63): the 32-px stat line lifted to land ≥ SMALL_MIN on the card
  assert.ok(floorPx(ctx(0.63), RHYTHM.statPx) * 0.63 >= SMALL_MIN - 1e-9);
  assert.ok(floorPx(ctx(0.63), RHYTHM.namePx) * 0.63 >= SMALL_MIN - 1e-9);
  // a big enough scale (1 or 2 sections, a daily's own card) keeps the RHYTHM size exactly — nothing else shifts
  assert.equal(floorPx(ctx(1.2), RHYTHM.statPx), RHYTHM.statPx);
  assert.equal(floorPx(ctx(1), 46), 46);
  // a context without getTransform = scale 1
  assert.equal(floorPx({}, RHYTHM.statPx), RHYTHM.statPx);
  // the section rules: 4 px in a firmer ink (they were 2 px at 12 % — gone at 360)
  const st = read('js/daily/share-today.js');
  assert.match(st, /c\.strokeStyle = L\.rule; c\.lineWidth = 4;/);
  assert.match(st, /rule: 'rgba\(226,222,246,0\.34\)'/);
});
