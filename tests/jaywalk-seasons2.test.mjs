// JAYWALK — SEASONS 2 (Nov 30 2026 — docs/jaywalk.md "SEASONS 2"): THE FIXES (the gold on the day's best try alone · a HELD run says so · the 9 s match
// grace · the wall drawn off the screen's foot) · ONE CALENDAR (Halloween = the city timetable's row) · HALLOWEEN · SPRING · THE FOURTH OF JULY: each on
// its dates alone, placed by the seed, fetched in its window alone, and THE GAMEPLAY LOCK. Fixed dates + clocks only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { seasonOf, seasonAt, packDay, packsOf, modelsDay, labSeason, HALLOWEEN, SEASON, PACKS } from '../js/games/jaywalk/season.js';
import { seasonWindow, dayKeyIn } from '../js/games/jaywalk/season-gate.js';
import { seasonSoundsOf } from '../js/games/jaywalk/sounds.js';
import { FW, finaleOf, paletteOf, createFireworks } from '../js/games/jaywalk/fireworks.js';
import { knob } from '../js/core/harbor-schedule.js';
import { HOLIDAY_TABLE, holidayAt } from '../js/core/harbor-holiday.js';
import { createCourse } from '../js/games/jaywalk/course.js';
import { createRun } from '../js/games/jaywalk/engine.js';
import { replay, judgeRun, packLog, unpackLog } from '../js/games/jaywalk/replay.js';
import { greedyBot, playBot } from '../js/games/jaywalk/bot.js';
import { MODES, TICK_HZ, CLOCK, WALL } from '../js/games/jaywalk/tuning.js';
import { capAt, END_GRACE_MS, scoreNode } from '../js/games/jaywalk/logic.js';
import { createGame, nextStep } from '../js/games/jaywalk/director.js';
import { wallSeen, WALL_SEEN } from '../js/games/jaywalk/camera.js';
import * as H from '../js/games/jaywalk/halloween-plan.js';
import { tryNote } from '../js/games/jaywalk/daily-note.js';
import { SHIP_RUN } from './fixtures/jaywalk-ship-run.mjs';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
const days = (from, n) => { const t0 = Date.UTC(...from.split('-').map((v, i) => (i === 1 ? v - 1 : +v))); return Array.from({ length: n }, (_, k) => new Date(t0 + k * 864e5).toISOString().slice(0, 10)); };
const hsh = (a, b) => { let x = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b | 0, 0x27d4eb2d); x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };

// ---- GROUP 0 — THE FIXES
test('THE GOLD: try 1 sets a new best → gold; try 2 is worse → its card is not gold (DAILY BEST · N LANES); a better try 3 is gold again', () => {
  const s = l => l * 1e5 + 99000, r = (score, best, extra = {}) => ({ day: 'd20261201', score: s(score), newBest: true, best: { s: s(best), day: 'd20261201' }, ...extra });
  assert.deepEqual(tryNote(r(84, 84), 84), { text: 'NEW DAILY BEST', gold: true, day: true });
  assert.deepEqual(tryNote(r(84, 84), 31), { text: 'DAILY BEST · 84 LANES', gold: false, day: true }, 'a worse later try');
  assert.deepEqual(tryNote(r(84, 84), 31, { done: true, place: '2ND OF 9 PLAYERS' }), { text: 'DAILY BEST · 84 LANES', gold: false, day: true }, 'the last try too');
  assert.equal(tryNote(r(120, 120), 120, { done: true, place: '1ST OF 9 PLAYERS' }).gold, true);
  // (no new best today: as it was)
  assert.deepEqual(tryNote({ day: 'd2', score: s(40), newBest: false, best: { s: s(84), day: 'd1' } }, 40), { text: 'DAILY BEST · 84 LANES', gold: false, day: false });
  assert.equal(tryNote({ day: 'd2', score: s(40), newBest: true, best: { s: s(84), day: 'd1' } }, 40).gold, false, 'another day\'s best is no gold');
  assert.equal(tryNote({ day: 'd2', score: s(40), newBest: false, best: null }, 40, { done: true, place: '3RD OF 9 PLAYERS' }).text, '3RD OF 9 PLAYERS');
  assert.equal(tryNote({ day: 'd2', score: s(1), newBest: false, best: null }, 1, { done: true }).text, 'BEST OF 3 · 1 LANE');
  assert.match(read('js/games/jaywalk/daily-run.js'), /const N = tryNote\(r, lanes, \{ done, place: done \? placeNow\(\) : '', tries: TRIES \}\);/);
});

test('THE LOAD ERROR: the daily sheet never says "resting"', () => {
  const s = read('js/daily/end-sheet.js');
  assert.match(s, /'Couldn’t load your run — try again in a minute\.'/); assert.doesNotMatch(strip(s), /resting/);
});

test('A HELD RUN SAYS SO: the held player\'s own outcome carries it (never another\'s), the end screen shows the daily card\'s words under YOUR BEST — solo + match', () => {
  const R = read('api/report.js'), V = read('js/games/jaywalk/victory.js');
  assert.match(R, /for \(const r of ex\.rejected\) if \(r && r\.v === 'held' && outcomes\[pids\[r\.uid\]\] && !outcomes\[pids\[r\.uid\]\]\.skip\) outcomes\[pids\[r\.uid\]\]\.hd = 1;/);
  assert.ok(R.indexOf('.hd = 1;') < R.indexOf('if (needsRetry(outcomes))') && R.indexOf('.hd = 1;') < R.indexOf("st: 'done', at: now, g: ex.gid, mode"), 'in the kept outcome: a second phone / a resend reads it too');
  assert.match(V, /checked\(\) \{ if \(!el\.querySelector\('\.jw-fin-chk'\)\) avg\.after\(h\('div\.jw-fin-chk', 'YOUR SCORE IS BEING CHECKED'\)\); \}/, 'under YOUR BEST + its AVG, once');
  assert.match(V, /if \(o\.hd\) B\.checked\(\);/, 'solo'); assert.match(V, /if \(o && o\.hd && el\.isConnected\) B\.checked\(\);/, 'a match — your own screen alone');
  assert.match(read('css/jaywalk.css'), /\.jw-fin-chk \{ font: 800 13px\/1\.3 var\(--font-ui\); letter-spacing: 0\.16em; color: color-mix\(in srgb, #ff4058 48%, #fff\); \}/, 'the daily card\'s style in JAYWALK\'s ink');
  // (the run-time proof with a real held run: tests/integration/server.test.mjs "JAYWALK — THE ANTI-CHEAT PASS" + e2e-jaywalk's end screen)
});

// ---- GROUP 1 — THE MATCH END GRACE
test('THE MATCH END GRACE 9 s: a match capped on a 5 s-late line scores the same lanes on the host\'s podium as on the server (4 s scored it short); still under the idle rule', () => {
  assert.equal(END_GRACE_MS, 9000); assert.ok(END_GRACE_MS > CLOCK.behind * 1000 / TICK_HZ, 'past the judge\'s own lateness (8 s)');
  // (a REAL run to THE MOTHERSHIP, still hopping when it comes — the go-live review's search: course rules v1, so the match is on a v1 day)
  const CODE = 'WALK', MID = 'mgrace', go = Date.UTC(2026, 10, 20, 9, 0, 0), MS = 1000 / TICK_HZ, cap = MODES.match.cap;
  const S = { playAt: go + 2000, seed: SHIP_RUN.seed }, log = unpackLog(SHIP_RUN.log), want = replay({ seed: S.seed, mode: 'match', log, cv: 1 });
  assert.ok(want.lanes === SHIP_RUN.lanes && log[log.length - 1].t > cap - 120, 'it hops to the end');
  const chunks = [];
  for (let from = 0, edge = 60; from < log.length; edge += 60) { let to = from; while (to < log.length && log[to].t < edge) to++; if (to > from) { chunks.push({ s: packLog(log.slice(0, to), from), at: Math.round(S.playAt + edge * MS + 5000) }); from = to; } }
  const node = upTo => ({ go, c: Object.fromEntries(chunks.map((c, i) => [i, c]).filter(([, c]) => c.at <= upTo)) });
  const game = { ...createGame({ matchId: MID, settings: {}, participants: { u1: true, u2: true }, now: go - 1000, seed: '' }), phase: 'play', playAt: S.playAt, seed: S.seed, g0: go };
  const end = capAt(game), other = { go: go + 9, e: { l: 0, t: 0, w: 'car' } };
  assert.ok(chunks[chunks.length - 1].at > end + 4000 && chunks[chunks.length - 1].at <= end + 8000, 'its last chunk lands 4–8 s after the cap');
  const at = t => scoreNode({ seed: S.seed, mode: 'match', node: node(t), t0: S.playAt, cv: 1 }).l;
  assert.ok(at(end + 4000) < want.lanes, `the old 4 s grace: ${at(end + 4000)} of ${want.lanes} lanes`);
  assert.equal(nextStep(game, { now: end + END_GRACE_MS - 1, live: { runs: { u1: node(end + END_GRACE_MS - 1), u2: other } }, code: CODE, online: { u1: true, u2: true } }), null, 'the room still waits');
  assert.equal(nextStep(game, { now: end + END_GRACE_MS, live: { runs: { u1: node(end + END_GRACE_MS), u2: other } }, code: CODE, online: { u1: true, u2: true } }).phase, 'final', 'the step ends it at 9 s');
  assert.equal(at(end + END_GRACE_MS), want.lanes, `scored in full (${want.lanes})`);
  assert.equal(at(Infinity), at(end + END_GRACE_MS), 'the host\'s podium = the server\'s own judge with every chunk (the same scoreNode: api/_lib/jaywalk.js)');
});

// ---- GROUP 3 — THE BOTTOM BAND
test('THE BOTTOM BAND: the wall is drawn just off the screen at its leash, EXACTLY the rules\' wall from 3.5 lanes behind the kid, never ahead of it, never jumping back', () => {
  const leash = 17, ky = 17.5, w = leash - WALL.behind;
  assert.equal(wallSeen(w, ky), w - WALL_SEEN.low, 'at the leash: 1.7 lanes lower');
  for (const d of [0.2, 1, 2, 2.5]) assert.equal(wallSeen(ky - d, ky), ky - d, `${d} lanes behind: exact`);
  let last = -Infinity;
  for (let x = ky - 9; x <= ky; x += 0.02) { const v = wallSeen(x, ky); assert.ok(v <= x + 1e-9, 'never drawn ahead of the rules\' wall'); assert.ok(v > last, 'it only comes closer'); last = v; }
  const css = read('css/jaywalk.css'), m = /\.jw-blackout \{ [^}]*height: (\d+)%/.exec(css);
  assert.ok(Number(m[1]) <= 6, `the near fade: the bottom ${m[1]} % alone`);
  assert.doesNotMatch(strip(read('js/games/jaywalk/engine.js')), /wallSeen/, 'the rules know nothing of it');
});

// ---- GROUP 4 — ONE CALENDAR
test('ONE CALENDAR: JAYWALK\'s Halloween IS the city timetable\'s row — the copy fails the moment the timetable moves; the end = this game\'s own 4 am line', () => {
  const row = knob('holidays').table.find(r => r.id === 'halloween');
  assert.deepEqual({ build: [...HALLOWEEN.build], day: [...HALLOWEEN.day], end: [...HALLOWEEN.end] }, { build: row.build, day: row.day, end: row.end }, 'season.js#HALLOWEEN = core/harbor-schedule.js holidays → halloween');
  assert.deepEqual(HOLIDAY_TABLE[0].day, row.day);
  // day by day: on in the game exactly while the city is dressed for it (noon of each day), for years
  for (const y of [2026, 2027, 2028]) for (const d of days(`${y}-09-20`, 60)) {
    const [yy, m, dd] = d.split('-').map(Number), H = holidayAt({ y: yy, m, d: dd, h: 12, mi: 0 });
    assert.equal(seasonOf(d).halloween > 0, H.id === 'halloween', `${d}: the city ${H.id}`);
    if (H.id === 'halloween') assert.equal(seasonOf(d).hat === 'pumpkin', H.phase !== 'build', `${d}: the day itself`);
  }
  // the end: 3:59 am Eastern on Nov 1 is still Halloween, 4:01 am is not
  assert.equal(seasonAt(Date.UTC(2026, 10, 1, 8, 59)).halloween, 1); assert.equal(seasonAt(Date.UTC(2026, 10, 1, 9, 1)).halloween, 0);
  for (const f of ['season.js', 'seasonal.js', 'halloween.js', 'halloween-plan.js', 'season-gate.js']) assert.doesNotMatch(strip(read(`js/games/jaywalk/${f}`)), /harbor-schedule|harbor-holiday/, `${f}: no city module`);
  // the city has no rows for these: JAYWALK-only
  assert.deepEqual(knob('holidays').table.map(r => r.id).filter(id => /spring|july|autumn|winter/.test(id)), []);
});

test('THE GATE agrees with the clock on EVERY day of four years; nothing at all outside the windows; the lab\'s &date= / &season=', () => {
  for (const y of [2026, 2027, 2028, 2029]) for (const d of days(`${y}-01-01`, 365)) { const k = dayKeyIn(d); assert.equal(seasonWindow(k), packDay(seasonOf(k)), d); }
  for (const d of ['2027-03-19', '2027-05-16', '2027-06-20', '2027-07-03', '2027-07-05', '2027-09-30']) assert.equal(seasonWindow(dayKeyIn(d)), false, d);
  const at = Date.UTC(2027, 1, 10, 16), L = q => labSeason(new URLSearchParams(q), at);
  assert.equal(L('date=2026-10-31').season.hat, 'pumpkin'); assert.equal(L('season=halloween').season.day, 'd20271031'); assert.equal(L('season=spring').season.blossom, 1); assert.equal(L('season=july4').season.fireworks, 'july4');
  assert.ok(L('season=july4').forced); assert.equal(L('season=nope').season.winter, 1, 'an unknown one = today'); assert.equal(L('date=2026-12-24&season=july4').season.christmas, 1, 'the date wins');
});

// ---- GROUP 5 — HALLOWEEN
test('HALLOWEEN: only in the city\'s window, each stage on its dates — a few pumpkins Oct 1 → more each week · jacks + the purple fog + gravestones from Oct 24 · the day', () => {
  for (const d of [...days('2026-09-01', 30), ...days('2026-11-01', 60)]) { const s = seasonOf(d); assert.deepEqual([s.halloween, s.pumpkins, s.jacks, s.bare, s.spooky, s.hat === 'pumpkin'], [0, 0, 0, 0, 0, false], d); }
  let p = 0, j = 0, b = 0;
  for (const d of days('2026-10-01', 31)) {
    const s = seasonOf(d), dd = Number(d.slice(8));
    assert.ok(s.pumpkins > p, `${d}: more pumpkins (${s.pumpkins})`); assert.ok(s.jacks >= j && s.bare >= b); p = s.pumpkins; j = s.jacks; b = s.bare;
    assert.equal(s.jacks > 0, dd >= 24, `${d}: jack-o'-lanterns in the last week`); assert.equal(s.spooky, dd >= 24 ? 1 : 0, `${d}: the fog + the gravestones`);
    assert.equal(s.hat, dd === 31 ? 'pumpkin' : '', d); assert.equal(s.autumn > 0, dd >= 20, `${d}: autumn beside it`);
    assert.equal(s.winter + s.christmas + s.blossom, 0);
    assert.deepEqual(packsOf(s), dd >= 20 ? ['halloween', 'autumn'] : ['halloween']); assert.equal(modelsDay(s), false, 'never a winter model');
  }
  const o1 = seasonOf('2026-10-01'), o30 = seasonOf('2026-10-30'), o31 = seasonOf('2026-10-31');
  assert.ok(o1.pumpkins > 0.1 && o1.pumpkins < 0.2, `a few on Oct 1 (${o1.pumpkins})`); assert.ok(o30.jacks < 1 && o30.pumpkins < 1); assert.deepEqual([o31.pumpkins, o31.jacks], [1, 1], 'everywhere');
});

test('HALLOWEEN\'s PLACEMENT is the course\'s seed + the lane alone: the same on every phone; a later day only ADDS; on the 31st every one is carved; a gravestone\'s kind = its cell', () => {
  const A = seasonOf('2026-10-05'), B = seasonOf('2026-10-26'), C = seasonOf('2026-10-31');
  let n = 0, nB = 0, nC = 0, jB = 0;
  for (let i = 1; i < 400; i++) for (const side of [-1, 1]) {
    const a = H.pumpkinsAt(hsh, 777, i, side, A), a2 = H.pumpkinsAt(hsh, 777, i, side, A), bb = H.pumpkinsAt(hsh, 777, i, side, B), c = H.pumpkinsAt(hsh, 777, i, side, C);
    assert.deepEqual(a, a2); n += a.length; nB += bb.length; nC += c.length; jB += bb.filter(q => q.jack).length;
    if (a.length) { const { jack: _1, ...x } = a[0], { jack: _2, ...y } = bb[0]; assert.deepEqual(x, y, 'the same spot, the same size, the same turn'); }
    assert.ok(a.every(q => !q.jack)); assert.ok(c.every(q => q.jack)); assert.ok(c.length >= 1, 'the 31st: every edge');
    for (const q of c) assert.ok(q.x >= 0.3 && q.x - 0.5 * 0.377 * H.SIZE.pumpkin * q.s > -0.16, 'outside the play area (a hand\'s width of overlap at most)');
    for (const q of c) assert.ok(0.377 * H.SIZE.pumpkin * q.s >= 0.5 && 0.321 * H.SIZE.pumpkin * q.s >= 0.36, 'at least a barrel\'s size (0.44 × 0.36)');
  }
  assert.ok(n > 120 && nB > 2 * n && nC > nB, `${n} → ${nB} → ${nC}`); assert.ok(jB > 0.2 * nB && jB < 0.8 * nB, 'mixed in the last week');
  const kinds = [0, 0, 0];
  for (let i = 0; i < 300; i++) for (let c = 0; c < 9; c++) { const k = H.stoneOf(hsh, 777, i, c); assert.equal(k, H.stoneOf(hsh, 777, i, c)); kinds[k]++; }
  assert.ok(kinds.every(k => k > 600), `all three (${kinds})`);
  const src = strip(read('js/games/jaywalk/halloween.js') + read('js/games/jaywalk/halloween-plan.js'));
  assert.doesNotMatch(src, /Math\.random|Date\.now|run\.\w+\s*=[^=]|course\.\w+\s*=[^=]/);
  assert.match(src, /if \(!G \|\| q\.edge \|\| q\.big \|\| q\.c < 0 \|\| q\.c >= COLS\) return false;/, 'a gravestone stands ONLY where a play cell\'s static prop stood — the same place');
  assert.match(src, /const gk = KM\[n === 0 \? 'h-a' : n === 1 \? 'h-b' : 'h-c'\];\s*gk\.put\(x, 0, zz,/);   // (DAY SHADOWS: the kind named first — its shadow's profile)
  assert.match(strip(read('js/games/jaywalk/night.js')), /if \(SE && SE\.stone\(q, x, zz, i, dim, lt\)\) continue;/);
  assert.doesNotMatch(src, /PointLight|SpotLight|DirectionalLight/, 'no light object: emissive + the glow billboards');
});

test('HALLOWEEN\'s FILES are fetched in its window ALONE: its code through lazyImport in seasonal.js only, its models in its own module only; the folder = the pack', () => {
  const S = strip(read('js/games/jaywalk/seasonal.js'));
  assert.match(S, /lazyImport\(import\('\.\/halloween\.js'\), '\.\/halloween\.js'(?:, import\.meta\.url)?\)/); assert.doesNotMatch(S, /from '\.\/halloween\.js'/);
  assert.equal((S.match(/loadHalloween\(\)/g) || []).length, 3, 'the loader + its two callers'); assert.match(S, /if \(s\.halloween > 0\) ps\.push\(loadHalloween\(\)\);/); assert.match(S, /if \(s\.halloween > 0\) loadHalloween\(\);/);
  assert.doesNotMatch(read('js/games/preload-graph.js'), /halloween/);
  assert.ok(PACKS.halloween.live && PACKS.halloween.models.length === 6);
  assert.match(read('js/ui/credits.js'), /Kenney \(www\.kenney\.nl\), Graveyard Kit, CC0/); assert.match(read('js/ui/credits.js'), /Dead Tree by Quaternius \(https:\/\/poly\.pizza\/m\/9dGXS7GrWc\), CC0/);
  assert.match(read('assets/jaywalk/models/CREDITS.md'), /Graveyard Kit, CC0/);
});

test('THE PURPLE FOG: its light is the plain fog\'s by day (a hazard reads against it as before), dark by night', () => {
  const lum = h => { const f = v => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(h >> 16 & 255) + 0.7152 * f(h >> 8 & 255) + 0.0722 * f(h & 255); };
  const m = /SPOOK = Object\.freeze\(\{ night: (0x\w+), day: (0x\w+), k: \[1, ([\d.]+)\] \}\)/.exec(read('js/games/jaywalk/night.js'));
  const night = Number(m[1]), day = Number(m[2]), k = Number(m[3]), mix = (a, b) => { const c = s => Math.round((a >> s & 255) + ((b >> s & 255) - (a >> s & 255)) * k); return c(16) << 16 | c(8) << 8 | c(0); };
  const cr = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  for (const plain of [0xc6e6f7, 0xeccde0, 0xf2dcb6, 0xc9d1d9]) {   // (noon · sunrise · golden · overcast)
    const fog = lum(mix(plain, day));
    for (const car of [0x202028, 0xd8402c, 0x7a3cff, 0x2a6a2a]) assert.ok(cr(fog, lum(car)) >= 0.72 * cr(lum(plain), lum(car)), `${plain.toString(16)} against ${car.toString(16)}: ${cr(fog, lum(car)).toFixed(2)} (plain ${cr(lum(plain), lum(car)).toFixed(2)})`);
  }
  assert.ok(lum(night) < 0.03, 'by night still dark: the lamps + the neon carry the hazards'); assert.ok(cr(0.8, lum(night)) > 10);
});

// ---- GROUP 6 — SPRING
test('SPRING: Mar 20 → May 15 alone — first blossoms, full bloom Apr 10–30, the petals falling off; nothing new fetched', () => {
  for (const d of [...days('2027-03-01', 19), ...days('2027-05-16', 120)]) { const s = seasonOf(d); assert.deepEqual([s.blossom, s.petals], [0, 0], d); }
  let last = 0;
  for (const d of days('2027-03-20', 22)) { const s = seasonOf(d); assert.ok(s.blossom >= last && s.blossom > 0 && s.petals > 0, d); last = s.blossom; }
  assert.equal(seasonOf('2027-03-20').blossom, SEASON.springStart);
  for (const d of days('2027-04-10', 21)) assert.equal(seasonOf(d).blossom, 1, d);
  for (const d of days('2027-05-01', 15)) { const s = seasonOf(d); assert.ok(s.blossom < last && s.blossom > 0 && s.petals > 0, d); last = s.blossom; }
  const s = seasonOf('2027-04-20'); assert.deepEqual(packsOf(s), ['spring']); assert.deepEqual([s.autumn, s.winter, s.snowfall, s.hat, s.fireworks, s.halloween], [0, 0, 'none', '', '', 0]);
  assert.deepEqual([PACKS.spring.models, PACKS.spring.code], [[], []], 'no file of its own'); assert.deepEqual(seasonSoundsOf('d20270420'), []);
  assert.equal(s.wet, SEASON.wetBase, 'no wet reflections, no rain');
  const P = strip(read('js/games/jaywalk/seasonal.js')), fx = strip(read('js/games/jaywalk/seasonal-fx.js'));
  assert.match(P, /U\.leaf\.value = shaders \? \(SZ\.blossom > 0 \? SZ\.blossom : SZ\.autumn\) : 0; U\.spr\.value = SZ\.blossom > 0 \? 1 : 0;/, 'the trees: the autumn turn\'s own path'); assert.match(P, /U\.aut\.value = shaders \? SZ\.autumn : 0;/, 'the ground\'s autumn never in spring');
  assert.match(fx, /sh\.uniforms\.uAutK = U\.leaf; sh\.uniforms\.uSprK = U\.spr;/); assert.match(P, /Uf\.uSpr\.value = petals \? 1 : 0;/, 'the petals: the leaves\' one draw');
  assert.match(P, /KF\.put\(x, 0, zz, 1, 1, 1,/, 'the planters\' flowers over the planter');
});

// ---- GROUP 7 — THE FOURTH OF JULY
test('THE FOURTH OF JULY: Jul 4 alone (the 4 am day), red · white · blue, the eve\'s night rate, the finale 10:00 → 10:05 pm, the sounds on the day; fetched on the day alone', () => {
  for (const y of [2026, 2027, 2028]) for (const d of days(`${y}-06-20`, 30)) { const s = seasonOf(d), on = d.endsWith('-07-04'); assert.equal(s.fireworks, on ? 'july4' : '', d); assert.equal(seasonWindow(dayKeyIn(d)), on, d); assert.equal(seasonSoundsOf(dayKeyIn(d)).length, on ? 3 : 0, d); }
  assert.equal(seasonAt(Date.UTC(2027, 6, 5, 7, 0)).fireworks, 'july4', '3 am on the 5th is still the 4th\'s night');
  assert.deepEqual(paletteOf('july4'), ['#ff3b4a', '#ffffff', '#3a7bff']); assert.equal(paletteOf('eve').length, 7); assert.ok(!paletteOf('eve').includes('#3a7bff'), 'New Year\'s keeps its own colours');
  for (const [min, on] of [[1319.9, 0], [1320, 1], [1324.9, 1], [1325, 0], [1439, 0]]) assert.equal(!!finaleOf('july4', min), !!on, String(min));
  assert.ok(finaleOf('eve', 1438) && !finaleOf('eve', 1321) && !finaleOf('day', 1321));
  assert.match(read('js/games/jaywalk/fireworks.js'), /kind === 'eve' \|\| kind === 'july4' \? FW\.rate\.eve : FW\.rate\.day/); assert.deepEqual(FW.rate.eve, [0.5, 0.17], 'by day a few');
  assert.deepEqual(packsOf(seasonOf('2027-07-04')), ['july4']); assert.equal(modelsDay(seasonOf('2027-07-04')), false); assert.equal(typeof createFireworks, 'function');
  assert.match(strip(read('js/games/jaywalk/seasonal.js')), /if \(s\.fireworks\) ps\.push\(loadFireworks\(\)\);/, 'fetched on a fireworks day alone');
});

// ---- THE GAMEPLAY LOCK
test('THE GAMEPLAY LOCK: the same seeds give the same courses, logs, replays + judgements on Oct 26, Oct 31, Apr 20, May 10, Jul 4 as on a plain day — solo, the daily, a match; v1 + v2', () => {
  const realNow = Date.now, at = [Date.UTC(2026, 5, 10, 16), Date.UTC(2026, 9, 26, 16), Date.UTC(2026, 9, 31, 16), Date.UTC(2027, 3, 20, 16), Date.UTC(2027, 4, 10, 16), Date.UTC(2027, 6, 4, 16)];
  try {
    for (const cv of [1, 2]) for (const mode of ['solo', 'daily', 'match']) for (const seed of ['look3', 'spooky31', 'july4']) {
      const out = at.map(ms => {
        Date.now = () => ms;
        const course = createCourse(seed, { cv }), run = createRun({ seed, mode }), log = playBot(run, course, greedyBot({ seed }), 60 * 90);
        return { s: seasonAt(ms), lanes: JSON.stringify(Array.from({ length: 120 }, (_, i) => course.lane(i))), log: JSON.stringify(log), r: JSON.stringify(replay({ seed, mode, log, cv })), j: JSON.stringify({ ...judgeRun({ seed, mode, log, cv }), at: undefined }) };
      });
      assert.ok(out[1].s.spooky && out[2].s.hat === 'pumpkin' && out[3].s.blossom === 1 && out[4].s.petals > 0 && out[5].s.fireworks === 'july4' && !packDay(out[0].s));
      for (const k of ['lanes', 'log', 'r', 'j']) for (let i = 1; i < out.length; i++) assert.equal(out[i][k], out[0][k], `${mode} v${cv} ${seed}: ${k} on ${out[i].s.day}`);
    }
  } finally { Date.now = realNow; }
  for (const f of ['course', 'engine', 'logic', 'tuning', 'replay', 'director', 'ghosts', 'versions', 'hold', 'copycat']) assert.doesNotMatch(strip(read(`js/games/jaywalk/${f}.js`)), /season|halloween|fireworks/i, `${f}.js knows no season`);
  for (const f of ['jaywalk', 'jaywalk-daily', 'jaywalk-tries', 'jaywalk-times']) assert.doesNotMatch(strip(read(`api/_lib/${f}.js`)), /season\.js|halloween/i);
});
