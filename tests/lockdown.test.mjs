// THE LOCKDOWN PASS (Dec 12 — THE SERVER REVIEW's FIX NOW list: Downloads\NEON\reviews\review-dec12.md) — the pure halves.
//   A1 THE /admin HIJACK: a room's game id / phase leave the server only as short plain strings (insights · radio · whos-on); the page
//      writes them as TEXT; h() takes markup ONLY through the code-only [HTML] key and an on… key only as a FUNCTION; /admin + /lab carry a
//      Content-Security-Policy; THE RESET runs only ARMED (RESET_ARMED). The browser proof: tests/integration/e2e-lockdown.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { shortId } from '../js/core/room-logic.js';
import { liveRooms } from '../js/core/insights.js';
import { whosOn } from '../js/core/whos-on.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const PAY = { html: '<img src=x onerror="window.__pwned=1">' };
const live = { online: true, lastSeen: 1, v: 2, c: { c1: true } };

test('A1 — shortId: a short plain string or null (an object, a long / odd string never passes)', () => {
  for (const ok of ['prism', 'overclock', 'holdem', 'r1-reveal', 'play', 'x']) assert.equal(shortId(ok), ok);
  for (const bad of [PAY, ['prism'], 5, true, null, undefined, '', 'Prism', 'a b', '<img>', 'x'.repeat(17), '__proto__']) assert.equal(shortId(bad), null, JSON.stringify(bad));
});

test('A1 — liveRooms (/admin LIVE NOW + STATS): an object game id / phase never leaves the server', () => {
  const rooms = {
    MXSS: { meta: { status: 'playing', createdAt: 1 }, players: { v: { name: 'X' } }, presence: { v: live }, game: { id: PAY, phase: PAY } },
    GOOD: { meta: { status: 'playing', createdAt: 1 }, players: { a: { name: 'A' } }, presence: { a: live }, game: { id: 'prism', phase: { html: 'x' } } },
  };
  const L = liveRooms(rooms, 10);
  for (const r of L.list) {
    assert.ok(r.game === null || typeof r.game === 'string', `game is text or nothing (${JSON.stringify(r.game)})`);
    assert.ok(r.phase === null || typeof r.phase === 'string', `phase is text or nothing (${JSON.stringify(r.phase)})`);
  }
  assert.deepEqual(L.list.map(r => [r.game, r.phase]).sort(), [[null, null], ['prism', null]]);
  assert.deepEqual(L.playing, { prism: 1 });
});

test('A1 — WHO\'S ON: an object game id (or a solo room\'s g) is never handed to the owner\'s list', () => {
  const rooms = {
    MXSS: { meta: { status: 'playing', activeAt: 9 }, players: { v: { pid: 'pV' } }, presence: { v: live }, game: { id: PAY } },
    SOLO: { meta: { status: 'playing', activeAt: 9, settings: { solo: { on: true, g: PAY } } }, players: { s: { pid: 'pS' } }, presence: { s: live } },
  };
  const { rows } = whosOn({ here: {}, rooms, now: 10 });
  for (const r of rows) assert.ok(r.where.g == null || typeof r.where.g === 'string', JSON.stringify(r.where));
});

test('A1 — the radio\'s ROOMS list + the page side: only short strings out, String() in', () => {
  assert.match(read('api/_lib/radio.js'), /game: r\.game \? shortId\(r\.game\.id\) : null/);
  assert.match(read('js/admin/admin.js'), /const gameName = id => String\(/);
  assert.match(read('js/admin/admin.js'), /String\(PHASE\[r\.phase\] \|\| r\.phase \|\| ''\)/);
  assert.match(read('js/admin/stats-view.js'), /const gameName = id => String\(/);
  assert.match(read('js/screens/harbor/radio.js'), /String\(r\.game \|\| 'a game'\)\.toUpperCase\(\)/);
});

// ---- h() (js/ui/dom.js) on a tiny DOM
class El {
  constructor(tag) { this.tagName = tag; this.attrs = {}; this.kids = []; this.dataset = {}; this.className = ''; this.listeners = {}; this.style = { setProperty() {} }; this._html = null; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  addEventListener(k, f) { this.listeners[k] = f; }
  append(...c) { this.kids.push(...c); }
  set innerHTML(v) { this._html = String(v); } get innerHTML() { return this._html; }
}
globalThis.Node = globalThis.Node || El;
globalThis.document = globalThis.document || { createElement: t => new El(t), createTextNode: t => ({ text: t }) };
globalThis.window = globalThis.window || globalThis;
try { globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {} }; } catch { /* node's own */ }

test('A1 / B17 — h(): a DATABASE object in second place is never markup or script', async () => {
  const { h, HTML } = await import('../js/ui/dom.js');
  assert.equal(HTML, Symbol.for('ns.html'), 'the key is the shared Symbol (lazy chunks use Symbol.for themselves)');
  const a = h('b', PAY);
  assert.equal(a.innerHTML, null, 'a plain html key is ignored');
  const b = h('b', { onclick: 'window.__pwned=1', onerror: 'x', ONMOUSEOVER: 'y', innerHTML: '<i>', outerHTML: '<i>', srcdoc: '<i>' });
  assert.deepEqual(b.attrs, {}, `no inline handler, no markup attribute (${JSON.stringify(b.attrs)})`);
  assert.deepEqual(b.listeners, {});
  const c = h('i', { [HTML]: '<svg></svg>', 'aria-hidden': 'true' });
  assert.equal(c.innerHTML, '<svg></svg>', 'the code-only key still draws');
  assert.equal(c.attrs['aria-hidden'], 'true');
  const f = () => {}; const d = h('button', { onclick: f });
  assert.equal(d.listeners.click, f, 'a function handler still works');
  const parsed = JSON.parse(JSON.stringify({ [HTML]: '<img>', html: '<img>' }));
  assert.equal(h('b', parsed).innerHTML, null, 'nothing JSON can carry reaches the markup key');
});

test('A1 / B17 — THE SINK GUARD: no h() call in the shipped code passes a plain `html:` key (only [HTML])', () => {
  const bad = [];
  const walk = dir => { for (const n of readdirSync(dir)) { const p = join(dir, n); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.js')) {
    read(p.replace(/\\/g, '/')).split('\n').forEach((l, i) => { if (!/^\s*\/\//.test(l) && /[{,]\s*html\s*:/.test(l)) bad.push(`${p}:${i + 1}`); });
  } } };
  walk('js');
  assert.deepEqual(bad, [], `plain html keys:\n  ${bad.join('\n  ')}`);
});

test('A1 / B17 — /admin + /lab carry a Content-Security-Policy before any script, no inline script, no inline handler', () => {
  for (const f of ['admin.html', 'lab.html']) {
    const s = read(f);
    const m = s.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
    assert.ok(m, `${f}: the CSP meta`);
    assert.ok(s.indexOf(m[0]) < s.indexOf('<script'), `${f}: the CSP comes before the first script`);
    const csp = m[1];
    assert.match(csp, /script-src 'self' [^;]*;/);
    assert.ok(!/script-src[^;]*'unsafe-inline'/.test(csp) && !/'unsafe-eval'/.test(csp), `${f}: no unsafe-inline / unsafe-eval for scripts`);
    assert.match(csp, /object-src 'none'/); assert.match(csp, /base-uri 'none'/);
    assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(s), `${f}: no inline <script>`);
    assert.ok(!/\son[a-z]+="/.test(s), `${f}: no inline handler attribute`);
  }
});

test('A1 fix 4 — THE RESET runs only ARMED (RESET_ARMED=1 on the deployment)', async () => {
  const src = read('api/_lib/reset.js');
  assert.match(src, /export const resetArmed = \(\) => process\.env\.RESET_ARMED === '1';/);
  assert.match(src, /if \(!resetArmed\(\)\) throw new ApiError\(403, 'reset_disarmed'/);
  assert.ok(src.indexOf("if (!resetArmed())") < src.indexOf('// 1. THE BACKUP'), 'refused before the backup is written');
});

test('A1 — rules: game/id + game/phase take a short string only', () => {
  const R = JSON.parse(read('database.rules.json')).rules.rooms.$code.game;
  for (const k of ['id', 'phase']) assert.equal(R[k]['.validate'], "newData.isString() && newData.val().matches(/^[a-z0-9-]{1,16}$/)");
});

test('A3 GHOST SEATS — the paid count = the DISTINCT PROFILES among the real names (a seat with no profile never counts; one profile once)', async () => {
  const { countReal, realPlayers } = await import('../api/_lib/report-pure.js');
  const names = ['me', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7'];
  const seated = Object.fromEntries(names.map(u => [u, { name: u }]));
  assert.equal(realPlayers(names, seated, {}).length, 8, 'seated: 8 (the old count)');
  assert.equal(countReal(names, seated, {}, { me: 'pME' }), 1, 'one profile + 7 ghost seats = ONE real player (a solo run, never an 8-player win)');
  assert.equal(countReal(names, seated, {}, { me: 'pME', g1: 'pME', g2: 'pME' }), 1, 'one profile on three devices counts once');
  assert.equal(countReal(['me', 'you', 'left'], { me: 1, you: 1 }, { left: true }, { me: 'pA', you: 'pB', left: 'pC' }), 3, 'a leaver the server knows still counts');
  assert.equal(countReal(['me', 'you'], { me: 1 }, {}, { me: 'pA', you: 'pB' }), 1, 'a profile with no seat and no proof does not');
  const rep = read('api/report.js');
  assert.match(rep, /const real = countReal\(named\.filter\(countsIt\), players, known, namedPids\);/);
  assert.match(rep, /const playedIt = u => !proven \|\| proven\.has\(u\), countsIt = u => \(there \? there\.has\(u\) : playedIt\(u\)\);/, 'who counts = who played; only a match with its own list differs …');
  assert.equal(rep.split('gaveOne = ').length - 1, 3, '… and that is BORDERLINE (one real answer: null until its judge says who gave one) + a proof game whose own judge says it: GLOW WORDS ANY TIME (one good word)'); assert.match(rep, /if \(M\.gave\) gaveOne = new Set\(M\.gave\);/); assert.equal((read('api/_lib/glowany.js').match(/\bgave\b/g) || []).length > 0, true); for (const f of ['ccsolo', 'jaywalk', 'highrise']) assert.doesNotMatch(read(`api/_lib/${f}.js`), /\bgave:/, f); assert.match(rep, /matchPlayed = J\.played; gaveOne = J\.gave;/); assert.match(rep, /if \(gaveOne\) there = new Set\(\[\.\.\.proven\]\.filter\(u => gaveOne\.has\(u\)\)\);/);
  const st = read('api/_lib/holdem-store.js');
  assert.match(st, /const realN = new Set\(Object\.keys\(ex\.rows\)\.map\(u => pids\[u\]\)\.filter\(Boolean\)\)\.size;\n  if \(realN < 2\) return 'skipped';/, "the dealer's count: profiles dealt in");
});

test('A2 (b) — a SELF-claim of the host: only a seat ≥ 2 min old, or one taken before the current game started (the phone asks the rules\' question)', async () => {
  const { shouldClaimHost, claimSeasoned, HOST_SEASON_MS } = await import('../js/core/room-logic.js');
  const now = 10_000_000, off = { online: false, lastSeen: now - 60_000 };
  const meta = { hostId: 'host', status: 'lobby' };
  const presence = { host: off, kid: { online: true }, stranger: { online: true } };
  const players = { host: { joinedAt: now - 600_000 }, kid: { joinedAt: now - 600_000 + 1 }, stranger: { joinedAt: now - 11_000 } };
  assert.equal(HOST_SEASON_MS, 120_000);
  assert.equal(shouldClaimHost({ meta, players, presence, now, me: 'kid' }), true, 'the long-seated kid takes over');
  assert.equal(shouldClaimHost({ meta, players: { host: players.host, stranger: players.stranger }, presence, now, me: 'stranger' }), false, 'a stranger seated 11 s ago never claims (THE SERVER REVIEW v1b)');
  assert.equal(claimSeasoned({ meta: { ...meta, go: { at: now - 5000 } }, players: { s: { joinedAt: now - 9000 } }, now, me: 's' }), true, 'seated before the game started');
  assert.equal(claimSeasoned({ meta: { ...meta, go: { at: now - 9000 } }, players: { s: { joinedAt: now - 5000 } }, now, me: 's' }), false, 'sat down mid-game: not yet');
  assert.equal(claimSeasoned({ meta, players: { s: { joinedAt: now - HOST_SEASON_MS - 2001 } }, now, me: 's' }), true);
  assert.equal(claimSeasoned({ meta, players: { s: {} }, now, me: 's' }), false);
  const R = JSON.parse(read('database.rules.json')).rules;
  assert.match(R.rooms.$code.meta.hostId['.write'], /joinedAt'\)\.val\(\) <= now - 120000 \|\| \(root\.child\('rooms\/' \+ \$code \+ '\/meta\/go\/at'\)\.isNumber\(\)/);
});

test('A2 — the rules: a room is read only by its seats (or a grant / its host); a NEW seat needs the server\'s grant; the grant is server-only', () => {
  const R = JSON.parse(read('database.rules.json')).rules;
  const room = R.rooms.$code;
  assert.equal(room['.read'], "auth != null && (data.child('players/' + auth.uid).exists() || data.child('grant/' + auth.uid).exists() || data.child('meta/hostId').val() === auth.uid)");
  assert.match(room.players.$uid['.write'], /root\.child\('rooms\/' \+ \$code \+ '\/grant\/' \+ auth\.uid\)\.exists\(\) \|\| root\.child\('rooms\/' \+ \$code \+ '\/meta\/hostId'\)\.val\(\) === auth\.uid/);
  assert.equal(room.grant.$uid['.write'], undefined, 'no client writes a grant');
  assert.equal(room.grant['.write'], undefined);
  assert.match(R.profiles.$pid['.read'], /\/players\/' \+ auth\.uid\)\.exists\(\)/, 'the profile rule asks for a REAL seat (players/{auth.uid}), never the self-declared seats/ row alone');
  assert.equal(room.meta.createdAt['.validate'], "newData.isNumber() && (!data.exists() || newData.val() === data.val())", 'a claim is create-only: createdAt never changes');
});

test('A2 — THE JOIN on the server: the verdict + the attempt budget', async () => {
  const { joinVerdict, JOIN_LIMITS } = await import('../api/_lib/room-join-pure.js');
  const now = 5_000_000, meta = { hostId: 'h', status: 'lobby', createdAt: now - 1000, activeAt: now - 1000 };
  assert.deepEqual(joinVerdict({ meta: null }, 'u', now), { ok: false, code: 'no_room' });
  assert.deepEqual(joinVerdict({ meta: { ...meta, activeAt: now - 3 * 3600e3 } }, 'u', now), { ok: false, code: 'no_room' }, 'an idle room is no room');
  assert.deepEqual(joinVerdict({ meta, kicked: true }, 'u', now), { ok: false, code: 'kicked' });
  assert.deepEqual(joinVerdict({ meta: { ...meta, locked: true }, players: { h: {} } }, 'u', now), { ok: false, code: 'locked' });
  assert.equal(joinVerdict({ meta: { ...meta, locked: true }, players: { h: {}, u: {} } }, 'u', now).ok, true, 'a seated player walks back in through a locked door');
  assert.deepEqual(joinVerdict({ meta, players: Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`p${i}`, {}])) }, 'u', now), { ok: false, code: 'full' });
  assert.deepEqual(joinVerdict({ meta: { ...meta, status: 'playing' }, players: { h: {} } }, 'u', now), { ok: true, status: 'playing', locked: false, seated: false, n: 1 });
  assert.ok(798 / JOIN_LIMITS.missAddr.max * JOIN_LIMITS.missAddr.windowMs >= 3 * 3600e3, '798 words cost an address HOURS of misses');
  assert.match(read('api/profile.js'), /case 'roomJoin': return roomJoin\(uid, body, ip, now\);/, 'folded into /api/profile (the 8-function budget)');
});

test('B15 — a name is cut by WHOLE characters inside the rules\' UTF-16 budget; a lone surrogate never survives (client + server: ONE function)', async () => {
  const { sanitizeName, cutWhole, wellFormed } = await import('../js/core/room-logic.js');
  for (const [inp, want] of [['ABCDEFGHIJK\u{1F600}', 'ABCDEFGHIJK'], ['ABCDEFGHIJ\u{1F600}', 'ABCDEFGHIJ\u{1F600}'], ['ABCDEFGHIJK\uD83D', 'ABCDEFGHIJK'], ['\uDE00Bob', 'Bob'], ['  hi  there ', 'hi there']]) {
    const out = sanitizeName(inp, 12);
    assert.equal(out, want, JSON.stringify(inp));
    assert.ok(out.isWellFormed() && out.length <= 12);
  }
  assert.equal(cutWhole('A\u{1F1FA}\u{1F1F8}BCDEFGHIJKL', 12), 'A\u{1F1FA}\u{1F1F8}BCDEFGH', 'a flag is never split');
  assert.equal(wellFormed('a\uD83Db\uDE00c\u{1F600}'), 'abc\u{1F600}');
  assert.ok(!/\(\?<[=!]/.test(read('js/core/room-logic.js')), 'no regex lookbehind in a boot module (older iPhones can\'t parse one)');
  assert.match(read('api/_lib/profiles.js'), /if \(link\.committed\) await ref\(`uids\/\$\{uid\}`\)\.transaction\(cur => \(cur === fresh \? null : cur\)\)/, 'a failed profile write gives the uid link back');
});

test('B13 — the player page gives a stranger the sign-up MONTH only (api/_lib/player.js#sinceMonth — MEMBER Nº stays)', () => {
  const src = read('api/_lib/player.js');
  assert.match(src, /at: rel === 'self' \? p\.at \|\| 0 : sinceMonth\(p\.at\), mn: mn \|\| null/);
  assert.match(src, /Date\.UTC\(d\.getUTCFullYear\(\), d\.getUTCMonth\(\), 15, 12\)/);
});

test('A4 — /api/report: the small leaves first, an unnamed caller refused before the big read, every room path read once, a refused BIG read remembered a minute', () => {
  const src = read('api/report.js');
  const small = src.indexOf("const [night, gid0, gm0, mySeat, myPart, resetAt]"), named = src.indexOf("throw new ApiError(403, 'not_in_match');\n  }"), big = src.indexOf("const [game, players, meta] = await Promise.all([rd(`${R0}/game`)");
  assert.ok(small > 0 && named > small && big > named, 'small → named → big, in that order');
  assert.ok(!/val\(`rooms\/\$\{code\}\//.test(src.slice(src.indexOf('async function processRead('))), 'every room path in the report through rd (read once)');
  assert.match(src, /export const REFUSED_MS = 60_000, REFUSED_BIG = 32 \* 1024;/);
  const R = JSON.parse(read('database.rules.json')).rules;
  for (const g of ['jw', 'hr', 'ff', 'sw']) assert.match(R.rooms.$code[g].$match.$uid.c.$i['.write'], /\$i\.length === 1 \|\|/, `THE CHUNK CLOCK on ${g}`);
  assert.match(R.rooms.$code.game.$k1['.validate'], /newData\.val\(\)\.length <= 4000/, 'a game leaf ≤ 4,000');
  const ids = R.rooms.$code.meta.settings.$game['.validate'];
  // (COAST CLEAR ANY TIME — THE ONE NAMED EXCEPTION: `ccsolo` has a level but no entry (no rules change): host.js#startGameNow never writes meta/settings for a
  //  NO_ROOM_SETTINGS game — one refused path refuses the whole start — and the level rides in the game itself. GLOW WORDS ANY TIME: + `glowany`, the same way — it has no setting at all. Nothing else may use it)
  assert.match(read('js/host.js'), /\.\.\.\(mod\.NO_ROOM_SETTINGS \? \{\} : \{ \[`meta\/settings\/\$\{gameId\}`\]: settings \}\),/); assert.equal((read('js/host.js').match(/meta\/settings\//g) || []).length, 1, 'one writer');
  // (BOT BLITZ P4A: a game with NO settings writes an empty one — nothing, for the rules — and needs no entry; the day it gets its first option this goes red)
  return Promise.all([import('../js/config.js'), import('../js/games/metas.js')]).then(([{ GAMES }, { META }]) => { for (const g of GAMES) {
    const M = META[g.id], none = !!M && !(M.OPTIONS || []).length && !Object.keys(M.DEFAULT_SETTINGS || {}).length && !Object.keys(M.cleanSettings({ a: 1 }) || {}).length;
    assert.ok(ids.includes(g.id) || (g.id === 'botblitz' && none) || (['ccsolo', 'glowany'].includes(g.id) && M.NO_ROOM_SETTINGS === true), `meta/settings takes ${g.id} (a new game adds its id to the rule)`);
  } });
});

test('A2 (b) — the 2-minute rule guards a host still SEATED (a locked phone); a host who LEFT for good is replaced at once', async () => {
  const { shouldClaimHost } = await import('../js/core/room-logic.js');
  const now = 10_000_000, meta = { hostId: 'host', status: 'lobby' };
  const players = { laptop: { joinedAt: now - 5000 } }, presence = { laptop: { online: true } };
  assert.equal(shouldClaimHost({ meta, players, presence, now, me: 'laptop' }), true, 'the host left (no seat): the fresh laptop takes it');
  assert.equal(shouldClaimHost({ meta, players: { ...players, host: { joinedAt: now - 600_000 } }, presence: { ...presence, host: { online: false, lastSeen: now - 60_000 } }, now, me: 'laptop' }), false, 'the host still seated: not a 5-second seat');
});

test('THE PANEL\'s PARTY IN THE WINDOWS row jumps to the NEXT PARTY NIGHT (the cloud\'s holiday job went red on a Sunday) — fixed dates, never today', async () => {
  const { momentWhen } = await import('../js/core/harbor-remote.js');
  assert.equal(momentWhen('window-party', '2026-12-13'), '2026-12-18T22:30', 'a Sunday → the Friday');
  assert.equal(momentWhen('window-party', '2026-12-16'), '2026-12-18T22:30', 'a Wednesday → the Friday');
  assert.equal(momentWhen('window-party', '2026-12-18'), '2026-12-18T22:30', 'a Friday → that night');
  assert.equal(momentWhen('window-party', '2026-12-19'), '2026-12-19T22:30', 'a Saturday → that night');
});
