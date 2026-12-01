// HOLD'EM HE11 — THE FIX PASS (Ben, Dec 1 2026 — docs/games/passes/holdem-he11b.md): the board's real cards, THE DIM, the deep green club, ONE EXIT
// BUTTON, NO PILLS, THE LATE WALK BACK (the red e2e-rematch).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { faceSvg, suitColor } from '../js/games/holdem/card-art.js';
import { PIP, GLYPH, COURT } from '../js/games/holdem/card-data.js';
import { exitOf, heirOf } from '../js/games/holdem/logic.js';
import { tableLayout, blocks, EXIT, overlaps } from '../js/games/holdem/layout.js';
import { nextHost } from '../js/core/room-logic.js';

const ROOT = new URL('../', import.meta.url);
const read = f => readFileSync(new URL(f, ROOT), 'utf8');
const css = read('css/holdem.css');
const pips = svg => [...svg.matchAll(/<svg x="([\d.-]+)" y="([\d.-]+)" width="([\d.-]+)" height="([\d.-]+)" viewBox="[^"]*" preserveAspectRatio="none" overflow="visible">/g)].map(m => m.slice(1).map(Number));

test('THE BOARD: the classic pips (a 10 = ten) + the index in both corners, the corner number no smaller than HE10\'s (cap 17)', () => {
  for (const s of 'shdc') for (const r of '23456789T') {
    const svg = faceSvg(r + s, 'four', 'board'), n = r === 'T' ? 10 : +r;
    assert.equal(svg.split(PIP[s].d).length - 1, n + 2, `${r}${s}: ${n} pips + the two corners'`);
  }
  for (const r of 'JQK') assert.match(faceSvg(`${r}s`, 'four', 'board'), /courts-four\.webp/);
  assert.match(faceSvg('As', 'four', 'board'), /<circle/, 'the ace of spades stays ours');
  for (const r of 'A23456789TJQK') {
    const m = faceSvg(`${r}s`, 'four', 'board').match(/scale\(([\d.]+) ([\d.]+)\)/);
    assert.ok(+m[2] * 100 >= ('JQ'.includes(r) ? 15.4 : 18) - 0.01, `${r}: the index ${+m[2] * 100} units tall (HE10: 17; J + Q × 0.86)`);
  }
});

test('THE BOARD: every pip whole, inside the card, never on an index (nor the court figure\'s frame)', () => {
  const O = { cx: 8.6, top: 4.4, cap: 18, gap: 1.8 };
  for (const s of 'shdc') for (const r of '23456789T') {
    const list = pips(faceSvg(r + s, 'four', 'board'));
    const corner = list[0], body = list.slice(2);
    const [cw] = [list[0][2]];
    const chars = r === 'T' ? ['1', '0'] : [r];
    const raw = (chars.reduce((n, c) => n + GLYPH[c].x1 - GLYPH[c].x0, 0) + (r === 'T' ? -4 : 0)) * O.cap / 100;
    const wide = Math.min(14, raw * (r === 'T' ? 0.8 : 1)) + 0.5;   // (+ the ink spread)
    const idx = { x0: O.cx - Math.max(wide, cw) / 2, y0: O.top, x1: O.cx + Math.max(wide, cw) / 2, y1: corner[1] + corner[3] };
    assert.ok(idx.x0 >= 0.8, `${r}${s}: the index inside the card (${idx.x0.toFixed(2)})`);
    for (const [x, y, w, h] of body) {
      const b = { x0: x, y0: y, x1: x + w, y1: y + h };
      assert.ok(b.x0 > 1 && b.y0 > 1 && b.x1 < 69 && b.y1 < 97, `${r}${s}: a pip inside the card`);
      assert.ok(!overlaps(b, idx, 0.5), `${r}${s}: a pip (${b.x0.toFixed(1)}, ${b.y0.toFixed(1)}) off the index`);
      assert.ok(!overlaps(b, { x0: 70 - idx.x1, y0: 98 - idx.y1, x1: 70 - idx.x0, y1: 98 - idx.y0 }, 0.5), `${r}${s}: … and off its twin`);
    }
  }
  const fig = faceSvg('Ks', 'four', 'board').match(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="none" stroke="#1a1814"/);
  assert.ok(+fig[1] > O.cx + 14 / 2 + 0.4, `the figure's frame (x ${fig[1]}) clears the widest index`);
  assert.ok(COURT.frame[0] > 0);
});

test('THE CLUB: a deeper green — darker than HE6\'s, the courts recoloured with it, apart from the diamonds\' blue + the spades\' black', () => {
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const c = suitColor('c');
  assert.ok(lum(c) < lum('#14864a') * 0.6, 'darker than it was');
  assert.ok((1.05) / (lum(c) + 0.05) >= 7, '≥ 7 : 1 on the paper');
  assert.ok(parseInt(c.slice(3, 5), 16) > 2 * parseInt(c.slice(5, 7), 16) && parseInt(c.slice(3, 5), 16) > 60, 'green, not black, not blue');
  assert.match(read('scripts/build-holdem-cards.mjs'), new RegExp(`c: '${c}'`), 'the sprite\'s own club');
});

test('THE DIM: a card is never see-through — no opacity on a slot, a shown hand, a back or your hand; a shade on its own face instead', () => {
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sel = m[1], body = m[2];
    if (!/opacity:\s*0\.\d/.test(body) || /::after|::before|@keyframes|from|to\s*$/.test(sel)) continue;
    assert.doesNotMatch(sel, /\.he-slot|\.he-shown|\.he-backs|\.he-hand|\.he-card|\.he-hc/, `a see-through card: ${sel.trim().slice(0, 120)}`);
  }
  assert.match(css, /\.he\.is-showdown \.he-slot\.is-dim \.he-card::after/);
});

test('NO PILLS: no label on the table wears a rounded box (buttons, plates, sheets + cards aside)', () => {
  const rule = sel => { const i = css.indexOf(`${sel} {`); assert.ok(i >= 0, sel); return css.slice(i, css.indexOf('}', i)); };
  for (const sel of ['.he-tag', '.he-swon', '.he-ytag', '.he-bet > span', '.he-pot b', '.he-pot small', '.he-status', '.he-awardbox .he-award', '.he-awardbox .he-winline', '.he-toast'])
    assert.doesNotMatch(rule(sel), /border-radius/, `${sel}: no rounded box`);
  assert.doesNotMatch(css, /\.he-y?tag\[data-kind='\w+'\] \{[^}]*background/, 'a tag = words only');
  assert.doesNotMatch(css, /\.he-hero\.is-winner \.he-label \{[^}]*(background|border-radius)/);
});

const seat = (id, o = {}) => ({ id, status: 'in', stack: 900, away: false, ...o });
const pub = (o = {}) => ({ ended: false, ending: false, mode: 'cash', players: { a: {}, b: {}, c: {} }, ...o, table: { street: 'flop', seats: [seat('a'), seat('b'), seat('c')], ...(o.table || {}) } });

test('ONE EXIT BUTTON — CASH: now · after · queued for a player; the host also ends the session; a watcher has nothing (the host ends only)', () => {
  assert.deepEqual(exitOf({ pub: pub(), me: 'a', host: false }), { kind: 'after', host: false, leave: 'after', end: '', inHand: true });
  assert.equal(exitOf({ pub: pub({ table: { street: 'done', seats: [seat('a')] } }), me: 'a', host: false }).kind, 'now');
  assert.equal(exitOf({ pub: pub({ table: { seats: [seat('a', { status: 'folded' })] } }), me: 'a', host: false }).kind, 'now', 'folded = at once, as ever');
  assert.equal(exitOf({ pub: pub({ players: { a: { after: true } } }), me: 'a', host: false }).kind, 'queued');
  assert.equal(exitOf({ pub: pub({ players: { a: { left: true } }, table: { seats: [seat('b')] } }), me: 'a', host: false }).kind, '', 'left: hidden');
  assert.deepEqual(exitOf({ pub: pub(), me: 'a', host: true }), { kind: 'after', host: true, leave: 'after', end: 'endSession', inHand: true });
  assert.equal(exitOf({ pub: pub({ players: { a: { left: true } }, table: { seats: [seat('b')] } }), me: 'a', host: true }).kind, 'endSession');
  const e = exitOf({ pub: pub({ ending: true }), me: 'a', host: true });
  assert.deepEqual([e.kind, e.end, e.leave], ['ending', '', 'after']);
  assert.equal(exitOf({ pub: pub({ ended: true }), me: 'a', host: true }).kind, ''); assert.equal(exitOf({ pub: null, me: 'a', host: true }).kind, '');
});

test('ONE EXIT BUTTON — TOURNAMENT: a seat → back to the room; a BUSTED player has nothing (hidden), a busted host END GAME', () => {
  const T = (o = {}) => pub({ mode: 'tournament', ...o });
  assert.deepEqual(exitOf({ pub: T(), me: 'a', host: false }), { kind: 'room', host: false, leave: 'room', end: '', inHand: true });
  assert.deepEqual(exitOf({ pub: T(), me: 'a', host: true }), { kind: 'room', host: true, leave: 'room', end: 'endGame', inHand: true });
  const bust = { table: { seats: [seat('a', { status: 'out', stack: 0 }), seat('b')] } };
  assert.equal(exitOf({ pub: T(bust), me: 'a', host: false }).kind, '');
  assert.equal(exitOf({ pub: T(bust), me: 'a', host: true }).kind, 'endGame');
});

test('THE HEIR: the host leaves the table → an online player still SEATED; CASH with none = the host stays; a TOURNAMENT falls back to anyone online', () => {
  const players = { a: { joinedAt: 1 }, b: { joinedAt: 2 }, c: { joinedAt: 3 } }, on = { online: true, lastSeen: 0 }, presence = { a: on, b: on, c: on };
  const h = (p, pres = presence) => heirOf({ pub: p, me: 'a', players, presence: pres, nextHost });
  assert.equal(h(pub()), 'b');
  assert.equal(h(pub({ players: { b: { left: true } } })), 'c');
  assert.equal(h(pub(), { a: on, c: on }), 'c', 'offline b is no heir');
  assert.equal(h(pub({ table: { seats: [seat('a'), seat('b', { away: true }), seat('c', { status: 'out' })] } })), null, 'CASH: nobody at the table');
  assert.equal(h(pub({ mode: 'tournament', table: { seats: [seat('a'), seat('b', { status: 'out' }), seat('c', { status: 'out' })] } })), 'b');
});

test('THE EXIT\'s PLACE: the same 64 × 36 under the ☰ for everyone; off every seat, the board + your cards at 2–8 players on every phone', () => {
  assert.match(css, /\.he-exit \{[^}]*left: calc\(var\(--safe-l\) \+ 12px\); top: calc\(var\(--safe-t\) \+ 49px\); width: 64px; height: 36px;/s);
  assert.deepEqual([EXIT.x, EXIT.y, EXIT.w, EXIT.h], [12, 49, 64, 36]);
  for (const [w, h, top, bottom] of [[390, 844, 47, 34], [375, 667, 20, 0], [375, 812, 47, 34], [393, 852, 59, 34], [402, 874, 62, 34], [430, 932, 59, 34], [375, 667, 0, 0]]) for (let k = 1; k <= 7; k++) {
    const L = tableLayout({ w, h, top, bottom, k }), B = blocks(L);
    for (const q of B.seats) for (const n of ['main', 'cards', 'bet']) assert.ok(!overlaps(q[n], B.exit), `${w}×${h} k=${k}: the exit off a seat's ${n}`);
    for (const n of ['board', 'hand', 'pot']) assert.ok(!overlaps(B[n], B.exit), `${w}×${h} k=${k}: … off the ${n}`);
  }
  const v = read('js/games/holdem/view.js');
  assert.doesNotMatch(v, /he-hostbar|he-leave'/, 'the END SESSION bar + the LEAVE by your cards are gone');
  assert.match(v, /confirm: 'TAP AGAIN TO END'/);
});

test('THE LATE WALK BACK (the red e2e-rematch): a walk back asked on one match never wipes the next one', () => {
  const s = read('js/host.js'), f = s.slice(s.indexOf('export async function backToLobby()'));
  assert.ok(f.indexOf('await settleFinal();') < f.indexOf('state.game.matchId !== was))) return;'), 'checked after the settle');
  assert.ok(f.indexOf('const was =') < f.indexOf('await settleFinal();'), 'remembered before it');
});

test('SIDEWAYS: the D button never behind the exit button (the SE on its side, 8 players)', async () => {
  const { wideLayout } = await import('../js/games/holdem/layout-wide.js');
  for (const [w, h, side, bottom] of [[667, 375, 0, 0], [667, 320, 0, 0], [844, 390, 47, 21], [844, 340, 47, 0], [932, 430, 59, 21]]) for (let k = 1; k <= 7; k++) {
    const L = wideLayout({ w, h, left: side, right: side, bottom, k }), X = L.cbs[2];
    for (const q of L.seats) { const x = q.x + q.wbox.dealer[0] * L.ss, y = q.y + q.wbox.dealer[1] * L.ss, r = 9 * L.ss; assert.ok(!overlaps({ x0: x - r, y0: y - r, x1: x + r, y1: y + r }, X), `${w}×${h} k=${k}`); }
  }
});
