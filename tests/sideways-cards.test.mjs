// SIDEWAYS — THE CARDS (THE CARDS PASS, Dec 18 — docs/sideways.md "THE CARDS"; the owner's picks: docs/games/plan.md): GOLD RUSH (rare, 8 gems
// in one run) · SHAKEDOWN (epic, 2 cops wrecked in one run) · END OF THE LINE (legendary, THE TUNNEL CITY — stage 16 since U1). Earned ONLY from the
// feat words of the SERVER's replay of a v13 run (js/games/sideways/feats.js → the row's `ft` → core/match-report.js → the flags
// `sideways-<word>` → api/_lib/catalog.js's achievements → the cards) — solo, a match, a daily try; the client never writes a card. Their art =
// FREEFALL's pipeline (js/fx/sw-specs.js = css/vault.css; assets/vault/sw/*.webp baked by scripts/build-sideways-cards.mjs).
// The real runs: real bot runs on real SOLO seeds (the ACE: the wrecks + THE TUNNEL CITY · the SHAKER: the gems), cut at each line + where it
// just misses it (tests/fixtures/sideways-feats.json — scripts/sideways-feats-fixture.mjs), put through the server's own path (sidewaysSolo).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { FEATS, FEAT_WORDS, featsOf, featWords } from '../js/games/sideways/feats.js';
import { replay } from '../js/games/sideways/engine.js';
import { RULE_SETS, TICK_HZ } from '../js/games/sideways/tuning.js';
import { seedOf } from '../js/games/sideways/logic.js';
import { TUNNEL_FROM } from '../js/games/sideways/districts.js';
import { finalCount, packRange, START_LEAD_MS, judgeNode } from '../js/games/sideways/proof.js';
import { judgeTry } from '../js/games/sideways/daily.js';
import { sidewaysSolo, sidewaysMatch, serverRow, withFeats } from '../api/_lib/sideways.js';
import { extractMatch, dailyRun, SW_BOARD } from '../js/core/match-report.js';
import { matchStep, dailyRunStep } from '../js/core/progress.js';
// (api/report.js is never imported here: it reaches api/_lib/fb.js — THE UNIT JOB INSTALLS NOTHING; its two facts are read off its source)
import { SW_SPECS, SW_AW, SW_AH, SW_LIGHTS, END_LOOP, WAVE, REACH, ROAD_STEP, ringTime, ringAt, roadAt, endAt, BRAKES, brakeAt, tailAt, SHAKE_LOOP, copAt, fireAt, GOLD_LOOP, BURST, flashAt } from '../js/fx/sw-specs.js';
import { STILLS } from '../js/vault/stills.js';
import { cardLines, SW_CARDS } from '../js/games/sideways/endscreen.js';
import { withShow } from '../api/_lib/catalog.js';   // (the server-only catalog registers the names, the rewards + the achievements)
import { ACH, GAME_ACHIEVEMENTS } from '../js/core/achievements.js';
import { ITEM } from '../js/core/items.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const FX = JSON.parse(read('tests/fixtures/sideways-feats.json'));
const MS = 1000 / TICK_HZ;
const CARDS = [['card-goldrush', 'gold-rush', 'goldrush', 'rare'], ['card-shakedown', 'shakedown', 'shakedown', 'epic'], ['card-endofline', 'end-of-the-line', 'endofline', 'legendary']];

/** a run's events → a solo proof node: chunks of 6 events, each stamped ON THE CLOCK (its last event's tick + a little lag) — the phone's writer */
function nodeOf(log, go) {
  const R = { n: log.length, log: Int32Array.from(log) }, N = finalCount(R, []), c = {};
  for (let ev = 0, i = 0; ev < N; ev += 6, i++) { const to = Math.min(N, ev + 6); c[i] = { s: packRange(R, [], ev, to), at: Math.round(go + START_LEAD_MS + (log[to - 1] >> 2) * MS + 120) }; }
  return { go, c };
}
/** the fixture's run for a line (`gems-8` → the gems run · else the ace's) */
const runOf = k => (k.startsWith('gems') ? FX.runs.gems : FX.runs.ace);
/** … its events up to the line `k` */
const cutLog = k => runOf(k).log.slice(0, runOf(k).cuts[k]);
/** the fixture's run cut at `k` through the SERVER's own solo path → { row, v, game } */
function judged(k) {
  const node = nodeOf(cutLog(k), FX.go);
  const out = sidewaysSolo({ code: FX.code, matchId: runOf(k).matchId, uid: 'u1', node });
  return { row: out.game.results.u1, v: out.v, game: out.game };
}

test('THE FEATS (PURE): 8 gems · 2 wrecks · road stage 15 (THE TUNNEL CITY, shown 16) — on a v13 judge\'s answer only; the words read back only when known', () => {
  assert.deepEqual(FEATS, { goldrush: 8, shakedown: 2, endofline: 15 });
  assert.equal(FEATS.endofline, TUNNEL_FROM, 'a plain number (the server reads feats.js without an import) held to the zones\' ONE table');
  assert.deepEqual(FEAT_WORDS, ['goldrush', 'shakedown', 'endofline']);
  const v = (o = {}) => ({ ok: true, rules: 'v13', gems: 0, wrecks: 0, stage: 0, ...o });
  assert.equal(featsOf(v({ gems: 8, wrecks: 2, stage: 15 })), 'goldrush shakedown endofline');
  assert.equal(featsOf(v({ gems: 7, wrecks: 1, stage: 14 })), '', 'one short of every line = nothing');
  assert.equal(featsOf(v({ gems: 12 })), 'goldrush');
  assert.equal(featsOf(v({ wrecks: 3 })), 'shakedown');
  assert.equal(featsOf(v({ stage: 72 })), 'endofline');
  assert.equal(featsOf(v({ gems: 9, wrecks: 2, stage: 25, rules: 'v12' })), '', 'a v12 run earns nothing (GOLD GEMS are v13\'s — nothing retroactive)');
  assert.equal(featsOf(v({ gems: 9, rules: 'v14' })), 'goldrush', 'a later rule set keeps them');
  assert.equal(featsOf({ ok: false, gems: 9, rules: 'v13' }), '', 'a refused run earns nothing');
  assert.equal(featsOf(null), '');
  assert.deepEqual(featWords('goldrush constructor endofline toString'), ['goldrush', 'endofline']);
  assert.equal(String(RULE_SETS.v13.v), '13');
});

test('THE JUDGE carries the run\'s gems + cops wrecked (proof.js#judgeNode — the engine\'s own counts, outside the hash)', () => {
  const seed = seedOf(FX.code, FX.runs.gems.matchId, FX.go), log = cutLog('gems-8');
  const v = judgeNode({ seed, node: nodeOf(log, FX.go) });
  const e = replay(seed, log, RULE_SETS[FX.rules]);
  assert.ok(v.ok, v.why);
  assert.equal(v.rules, FX.rules);
  assert.equal(v.gems, e.gems); assert.equal(v.wrecks, e.wrecks); assert.equal(v.stage, e.stage);
  assert.equal(v.hash, e.hash, 'the judge = the engine');
  assert.ok(v.gems >= 8);
});

test('THE REAL RUNS (the fixture — real bot runs, real solo seeds): each card\'s line EARNS it on the SERVER\'s path, one short of it never does (7 gems · 1 cop · stage 15)', () => {
  const want = { 'gems-8': 'goldrush', 'wrecks-2': 'shakedown', 'stage-15': 'endofline' };
  for (const [k, word] of Object.entries(want)) {
    const { row, v } = judged(k);
    assert.ok(v.ok && !row.bad, `${k}: judged (${v.why || ''})`);
    assert.ok(featWords(row.ft).includes(word), `${k}: the row carries ${word} (ft "${row.ft || ''}" — gems ${v.gems} · wrecks ${v.wrecks} · stage ${v.stage})`);
  }
  const miss = { 'gems-7': ['goldrush', v => v.gems === 7], 'wrecks-1': ['shakedown', v => v.wrecks === 1], 'stage-14': ['endofline', v => v.stage === 14] };
  for (const [k, [word, exact]] of Object.entries(miss)) {
    const { row, v } = judged(k);
    assert.ok(v.ok && exact(v), `${k}: the run stops exactly one short (gems ${v.gems} · wrecks ${v.wrecks} · stage ${v.stage})`);
    assert.ok(!featWords(row.ft).includes(word), `${k}: no ${word} (ft "${row.ft || ''}")`);
  }
});

test('SOLO: the server\'s row → the flags → the cards (matchStep — the counted path); only what the replay earned; a HELD run keeps its feats for the RELEASE', () => {
  const { game } = judged('gems-8');
  const ex = extractMatch(game), f = ex.rows.u1.f || {};
  assert.ok(f.goldrush === 1, `the flag (${JSON.stringify(f)})`);
  const res = matchStep(null, { key: 'k1', gid: 'sideways', row: ex.rows.u1, n: 1, now: FX.go + 3_600_000, at: FX.go + 3_600_000, gap: 0 });
  assert.ok(!res.skip, res.skip);
  for (const w of featWords(game.results.u1.ft)) assert.equal(res.next.pa.gf[`sideways-${w}`], 1, `the flag sideways-${w}`);
  assert.ok(res.next.it['card-goldrush'] && res.next.ac['gold-rush'] && res.items.includes('card-goldrush'), 'GOLD RUSH awarded by the step (its id in the outcome\'s items)');
  // the ACE's run is a script (the bot): THE SIGNATURE holds it — its row's feats wait in the held row (`ff`) for the owner's RELEASE, never on a board
  const ace = judged('stage-15'), aex = extractMatch(ace.game), ah = aex.rejected.find(r => r.v === 'held');
  assert.ok(ace.row.sg === 1 && ah && ah.ff === ace.row.ft && ah.ff.split(' ').includes('endofline') && !(aex.rows.u1 && aex.rows.u1.f), `the held ace keeps END OF THE LINE for the RELEASE (${JSON.stringify(ah)})`);
  // the just-miss runs: none of their own card
  const g7 = judged('gems-7').game, r7 = matchStep(null, { key: 'k2', gid: 'sideways', row: extractMatch(g7).rows.u1, n: 1, now: FX.go + 3_600_000, at: FX.go + 3_600_000, gap: 0 });
  assert.ok(!r7.next.it['card-goldrush'], '7 gems: no GOLD RUSH');
  // an unknown word is nothing; a held row keeps its feats for a RELEASE (`ff`), never on the board
  assert.equal(extractMatch({ ...game, results: { u1: { c: 30, p: 4, t: 900, w: 'out', ft: 'constructor toString' } } }).rows.u1.f, undefined);
  const held = extractMatch({ ...game, results: { u1: { c: 640, p: 40, t: 90000, w: 'out', ft: 'goldrush endofline' } } });
  const hr = held.rejected.find(r => r.v === 'held');
  assert.ok(hr && hr.ff === 'goldrush endofline' && !(held.rows.u1 && held.rows.u1.f), `THE HOLD: the feats wait for the RELEASE (${JSON.stringify(hr)})`);
  // an OLD rule set's run (`old`) earns nothing
  assert.equal(extractMatch({ ...game, results: { u1: { c: 90, p: 4, t: 900, w: 'out', old: 'v12', ft: 'goldrush' } } }).rows.u1.f, undefined);
});

test('A MATCH: every player\'s feats from their OWN node (the host\'s rows never read) — withFeats on the server\'s judged row', () => {
  const seed = seedOf(FX.code, FX.runs.ace.matchId, FX.go);
  const v = { ok: true, rules: 'v13', gems: 9, wrecks: 0, stage: 4, corners: 60, perfects: 9, cornerTick: 5000, cause: 'out', end: 5100, distance: 900, moves: 80 };
  assert.equal(withFeats({ c: 60 }, v).ft, 'goldrush');
  assert.equal(withFeats({ c: 0, bad: 'copy' }, v).ft, undefined, 'a refused row carries none');
  assert.equal(withFeats({ c: 60 }, { ...v, gems: 3 }).ft, undefined);
  assert.match(read('api/_lib/sideways.js'), /results\[u\] = withFeats\(matchRow\(v\), v\);/, 'sidewaysMatch: the server\'s own replay of each node');
  assert.equal(serverRow({ ...v, outTick: 5100, gems: 8, wrecks: 2, stage: 21 }).ft, 'goldrush shakedown endofline', 'serverRow (solo) carries ft');
  assert.ok(typeof sidewaysMatch === 'function' && seed);
});

test('A DAILY TRY: judgeTry\'s row carries ft → dailyRun → dailyRunStep → the cards (once a try, never XP)', () => {
  const seed = seedOf(FX.code, FX.runs.ace.matchId, FX.go), log = cutLog('wrecks-2');
  const n = nodeOf(log, FX.go), tr = { go: FX.go, rs: FX.rules };
  const { r } = judgeTry({ seed, tr, node: { c: n.c } });
  assert.ok(!r.bad, r.bad);
  assert.ok(featWords(r.ft).includes('shakedown'), `the try's feats: "${r.ft}"`);
  const h = dailyRun('sideways', r, 'd20261221');
  assert.equal(h.b, SW_BOARD); assert.equal(h.ft, featWords(r.ft).join(' '));
  const res = dailyRunStep({}, { ...h, id: 'sideways_d20261221_0', gid: 'sideways', at: FX.go }, FX.go + 1000);
  assert.ok(res.next.it['card-shakedown'] && res.items.includes('card-shakedown'), `SHAKEDOWN from a daily try (${res.items})`);
  assert.equal(res.next.xp, undefined, 'never XP');
  assert.equal(dailyRun('sideways', { c: 30, p: 2, ft: 'constructor' }, 'd20261221').ft, '', 'an unknown word is nothing');
});

test('THE CATALOG: three cards (rare · epic · legendary) + three achievements on the flags only — SIDEWAYS\'s own; the would-line names them by their FEAT; the daily\'s credit is named for its owner', () => {
  assert.deepEqual(GAME_ACHIEVEMENTS.sideways, ['gold-rush', 'shakedown', 'end-of-the-line']);
  for (const [card, ach, word, tier] of CARDS) {
    assert.equal(ITEM[card].tier, tier, `${card}: ${tier}`);
    assert.equal(ACH[ach].item, card); assert.equal(ACH[ach].game, 'sideways');
    assert.equal(ACH[ach].check({}, { gf: { [`sideways-${word}`]: 1 } }), true);
    assert.equal(ACH[ach].check({ b: { [SW_BOARD]: { a: 900 } } }, { gf: { 'freefall-bottom': 1 } }), false, 'never from a number — its own flag only');
  }
  const rep = read('api/report.js');
  assert.match(rep, /sideways: Object\.freeze\(\{ counts: sidewaysCounts, board: SW_BOARD, cards: Object\.freeze\(\[\['gold-rush', 'goldrush'\], \['shakedown', 'shakedown'\], \['end-of-the-line', 'endofline'\]\]\) \}\)/, 'SWITCHED.sideways.cards: WOULD COUNT names a card by its FEAT — never its name (wouldAward maps the achievements through it)');
  const shown = withShow({ ok: true, credit: { items: ['card-goldrush'], ach: ['gold-rush'] } });
  assert.ok(shown.show && shown.show.items['card-goldrush'] && shown.show.items['card-goldrush'].name === 'GOLD RUSH', 'a daily try\'s credit is named for its owner (withShow takes `credit`)');
  assert.deepEqual(SW_CARDS, CARDS.map(c => c[0]));
  assert.deepEqual(cardLines(['card-goldrush', 'emb-x', 'card-endofline'], id => ITEM[id] && ITEM[id].name), ['NEW CARD · GOLD RUSH', 'NEW CARD · END OF THE LINE']);
  assert.deepEqual(cardLines(['card-shakedown']), ['NEW CARD · A SIDEWAYS CARD'], 'no name registered yet = a plain line, never an id');
  assert.deepEqual(cardLines(null), []);
});

/** a WebP's size from its header (VP8 · VP8L · VP8X) */
function webpSize(b) {
  const k = b.toString('ascii', 12, 16);
  if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (k === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  return [0, 0];
}

test('THE ART: three WebPs, 1280 × 720, small; the crops in ONE place (sw-specs.js = the CSS); the car to the RIGHT (0.75 – 0.85), WHOLE, CLEAR OF THE TIER GEM; shipped LIVE (out of the lab); raw masters never in git', async () => {
  assert.deepEqual(Object.keys(SW_SPECS), ['card-goldrush', 'card-shakedown', 'card-endofline']); assert.deepEqual([SW_AW, SW_AH], [1280, 720]);
  const css = read('css/vault.css'), lab = read('js/vault/catalog.js'), strip = read('js/vault/strip.js');
  const { HERO, heroMisses, GEM_BOX, overlaps } = await import('../js/vault/hero.js');
  assert.deepEqual(heroMisses(), []);
  for (const [id, S] of Object.entries(SW_SPECS)) {
    const k = id.slice(5), f = `assets/vault/sw/${S.art}.webp`, u = `url('../assets/vault/sw/${S.art}.webp')`;
    assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
    const buf = readFileSync(new URL(`../${f}`, import.meta.url));
    assert.ok(buf.length > 20_000 && buf.length < 120_000, `${f}: ${buf.length} bytes`);
    assert.deepEqual(webpSize(buf), [1280, 720], `${f}: 1280 × 720`);
    const fade = S.fade ? `linear-gradient(270deg, ${S.ground} 0%, ${S.ground} ${S.fade[0]}%, transparent ${S.fade[1]}%), ` : '';
    assert.ok(css.includes(`.vl-s-sw-${k} .vl-mat { background: ${fade}${S.ground} ${u} ${S.strip[0]}% ${S.strip[1]}% / ${Math.round(S.strip[2] * 100)}% auto no-repeat; }`), `${id}: the strip's CSS crop = the spec's`);
    assert.ok(css.includes(`.vl-fcm-sw-${k} .vl-mat`) && css.includes(`${S.ground} ${u} ${S.full[0]}% ${S.full[1]}% / ${Math.round(S.full[2] * 100)}% auto no-repeat; }`), `${id}: the full card's`);
    assert.ok(strip.includes(`'${id}': { mat: 'sw-${k}', fx: '`), `${id}: its material`);
    const b = HERO[id][0], cx = b[0] + b[2] / 2;
    assert.ok(cx >= 0.75 && cx <= 0.85, `${id}: its car ${cx.toFixed(3)} across the strip (THE SLIM-CARD LONG-NAME STANDARD)`);
    assert.ok(!overlaps(b, GEM_BOX) && b[1] >= 0 && b[1] + b[3] <= 1.001, `${id}: the car whole + clear of the tier gem (${b.map(x => x.toFixed(3))})`);
    for (const x of [id, `full-${id}`]) { assert.ok(!lab.includes(`{ id: '${x}',`), `${x}: never a lab row`); assert.ok(read('js/vault/approved.js').includes(`'${x}'`), `${x}: SHIPPED (approved.js)`); }
  }
  assert.match(lab, /'card-goldrush': 'rare', 'card-shakedown': 'epic', 'card-endofline': 'legendary'/, 'their tiers (SHIPPED_TIERS)');
  // RAW ART OFF GIT: the builder reads the masters outside the repo (NS_ART_SRC, then the delivery folder) — the owner's picks
  const bs = read('scripts/build-sideways-cards.mjs');
  assert.match(bs, /import \{ ART_SRC \} from '\.\/art-src\.mjs';/);
  assert.match(bs, /'gold-rush': 'card-gold-rush-b\.png', shakedown: 'card-shakedown-b\.png', 'end-of-line': 'card-end-of-line-v2\.png'/, 'the owner\'s picks (the -b takes + END OF THE LINE v2)');
  assert.match(bs, /RAW ART OFF GIT — the card master/, 'missing in both places = the build STOPS saying where it looked');
  assert.ok(!existsSync(new URL('../art/sideways-cards', import.meta.url)), 'no masters in the repo');
  // the vault reads the hero boxes (the slim strip + the full card) from the specs
  for (const f of ['js/vault/hero.js', 'js/vault/layout.js']) assert.match(read(f), /import \{ SW_SPECS \} from '\.\.\/fx\/sw-specs\.js';/, f);
  assert.doesNotMatch(read('js/fx/sw-specs.js'), /^import /m, 'pure data');
});

// ---- THE CARDS MOVE (Dec 21 — docs/vault.md "SIDEWAYS's THREE CARDS"): js/fx/sw-cards.js on the shared surface, its curves + anchors in sw-specs.js
const MOVES = { 'card-goldrush': ['swGold', 'rare', 'goldrush'], 'card-shakedown': ['swShake', 'epic', 'shakedown'], 'card-endofline': ['swEnd', 'legendary', 'endofline'] };

test('THE CARDS MOVE — wired: the three effects on the shared surface (index.js + strip.js), each at its card\'s tier; the light plates small, their parts inside the sheet + the picture', async () => {
  const cards = await import('../js/fx/sw-cards.js');
  const ix = read('js/fx/index.js'), strip = read('js/vault/strip.js'), src = read('js/fx/sw-cards.js');
  assert.match(ix, /import \{ swGold, swShake, swEnd \} from '\.\/sw-cards\.js';/);
  for (const [id, [fx, tier, k]] of Object.entries(MOVES)) {
    assert.ok(strip.includes(`'${id}': { mat: 'sw-${k}', fx: '${fx}' },`), `${id}: its material + its effect`);
    assert.match(ix.slice(ix.indexOf('sw-cards.js')), new RegExp(`\\b${fx}\\b[,\\s}]`), `${fx}: registered`);
    const F = cards[fx]; assert.equal(F.id, fx); assert.equal(F.tier, tier, `${fx}: the card's tier`); assert.equal(ITEM[id].tier, tier); assert.equal(typeof F.draw, 'function');
    const L = SW_LIGHTS[id], f = `assets/vault/sw/${L.file}.webp`, buf = readFileSync(new URL(`../${f}`, import.meta.url)), [w, h] = webpSize(buf);
    assert.ok(buf.length < 160_000, `${f}: ${buf.length} bytes`);
    assert.ok(w <= 1024 && h <= 1024, `${f}: ${w} × ${h} — one sheet inside the painter's atlas`);
    for (const [n, P] of Object.entries(L.parts)) {
      assert.ok(P[0] >= 0 && P[1] >= 0 && P[0] + P[2] <= w && P[1] + P[3] <= h, `${id}.${n}: inside its sheet`);
      assert.ok(P[4] >= -8 && P[5] >= -8 && P[4] + P[2] * P[6] <= SW_AW + 12 && P[5] + P[3] * P[6] <= SW_AH + 12, `${id}.${n}: on the picture (${P})`);
    }
  }
  assert.doesNotMatch(src, /Math\.random|Date\.now|performance\.now|createElement/, 'the same frame on every phone; never a canvas of its own');
});

test('THE CARDS MOVE — a light sheet is its OWN texture (in the shared atlas the three overfilled a mixed lobby: refilled every frame, 60 → 9 fps); their stills are baked', () => {
  assert.match(read('js/fx/gl.js'), /if \(w > 1024 \|\| h > 1024 \|\| img\.fxOwn \|\| atlasFull\) return null;/);
  const src = read('js/fx/sw-cards.js');
  assert.match(src, /const sheet = url => \{ const im = image\(url\); if \(im && !im\.fxOwn\) im\.fxOwn = true; return im; \};/);
  assert.equal((src.match(/im = sheet\(URLS\[/g) || []).length, 3); assert.equal((src.match(/image\(/g) || []).length, 1, 'every sheet through it');
  for (const id of Object.keys(MOVES)) { assert.equal(STILLS[id], 'wf', id); for (const s of ['w358', 'f']) assert.ok(existsSync(new URL(`../assets/vault/still/${id}-${s}.webp`, import.meta.url)), `${id}-${s}`); }
});

test('THE CARDS MOVE — the anchors stand on the picture: the gem, the lamps, the fire, the tunnel\'s end + its thirteen rings (each inside the last, closing on the light); every glint inside the art', () => {
  const G = SW_SPECS['card-goldrush'], K = SW_SPECS['card-shakedown'], E = SW_SPECS['card-endofline'];
  const inside = (p, w) => assert.ok(p[0] >= 0 && p[0] <= SW_AW && p[1] >= 0 && p[1] <= SW_AH, `${w}: ${p}`);
  for (const [w, l] of Object.entries({ gem: [G.gem], star: [G.star, G.starStrip], shard: G.shards, glint: G.glints, roof: G.roof, lamp: K.lamps, fire: [K.fire], end: [E.end], tail: E.tail, ring: E.rings })) for (const p of l) inside(p, w);
  assert.equal(E.rings.length, 13);
  for (let i = 1; i < 13; i++) { const a = E.rings[i - 1], b = E.rings[i]; assert.ok(b[2] < a[2] && b[3] < a[3] && Math.hypot(b[0] - a[0], b[1] - a[1]) < a[2] - b[2] + 8, `ring ${i} inside ring ${i - 1}`); }
  const last = E.rings[12]; assert.ok(Math.hypot(last[0] - E.end[0], last[1] - E.end[1]) < 12, 'the rings close on the light at the end');
  for (const t of E.tail) assert.ok(t[0] > E.hero[0] && t[0] < E.hero[0] + E.hero[2] && t[1] > E.hero[1] && t[1] < E.hero[1] + E.hero[3], 'the tail lights are on the car');
});

test('THE CARDS MOVE — END OF THE LINE: the light comes OUT (each ring later than the one behind it, faster + brighter as it comes), then runs down the road toward the viewer — never the other way', () => {
  for (let i = 0; i < 12; i++) assert.ok(ringTime(i) > ringTime(i + 1), `ring ${i} after ring ${i + 1}`);
  assert.equal(ringTime(12), 0); assert.ok(Math.abs(ringTime(0) - REACH) < 1e-9);
  const E = SW_SPECS['card-endofline'].rings, speed = i => (E[i][2] - E[i + 1][2]) / (ringTime(i) - ringTime(i + 1));
  assert.ok(speed(1) > 2 * speed(10), `faster as it comes (${speed(1).toFixed(0)} against ${speed(10).toFixed(0)} px / s)`);
  const peak = (f, n = 2000) => { let m = 0, at = 0; for (let k = 0; k < n; k++) { const v = f(k / n * WAVE); if (v > m) { m = v; at = k / n * WAVE; } } return [m, at]; };
  assert.ok(peak(t => ringAt(t, 0))[0] > 1.5 * peak(t => ringAt(t, 12))[0], 'brighter at the mouth');
  // the road: band 0 as the wave leaves the mouth, each nearer band a step later
  const p0 = peak(t => roadAt(t, 0))[1];
  for (let j = 1; j < 10; j++) { const d = ((peak(t => roadAt(t, j))[1] - p0) % WAVE + WAVE) % WAVE; assert.ok(Math.abs(d - j * ROAD_STEP) < 0.01, `band ${j}: ${d.toFixed(3)} s after the first`); }
  // the brakes: twice a loop, clearly over the pulse
  assert.ok(brakeAt(BRAKES[0] + 0.2) === 1 && brakeAt(0) === 0 && tailAt(BRAKES[1] + 0.2) === 1); for (let t = 0; t < 2.8; t += 0.05) assert.ok(tailAt(t) < 0.5);
});

/** how often a light swings by at least `by` (of 1) and back, at most, in any one second of its loop (WCAG 2.3.1: over 3 is a hazard) */
function flashes(f, loop, by) {
  const at = []; let lo = f(0), hi = lo, up = true;
  for (let t = 0; t <= loop * 2; t += 1 / 120) { const v = f(t); if (up) { hi = Math.max(hi, v); if (v < hi - by) { at.push(t); up = false; lo = v; } } else { lo = Math.min(lo, v); if (v > lo + by) { up = true; hi = v; } } }
  return Math.max(0, ...at.map(a => at.filter(b => b >= a && b < a + 1).length));
}
test('THE CARDS MOVE — FLASH SAFETY (nothing flashes over 3 times a second) + the loops meet with no jump', () => {
  const L = { 'red + blue': [t => Math.max(copAt(t, 0), copAt(t, 1)), SHAKE_LOOP], red: [t => copAt(t, 0), SHAKE_LOOP], blue: [t => copAt(t, 1), SHAKE_LOOP], fire: [fireAt, SHAKE_LOOP], burst: [flashAt, GOLD_LOOP], end: [endAt, END_LOOP], tails: [tailAt, END_LOOP], mouth: [t => ringAt(t, 0), END_LOOP], road: [t => roadAt(t, 5), END_LOOP] };
  for (const [n, [f, loop]] of Object.entries(L)) {
    const m = flashes(f, loop, 0.25); assert.ok(m <= 3, `${n}: ${m} a second`);
    for (const t of [0, 0.31, 1.7, 3.33, 5.9]) assert.ok(Math.abs(f(t) - f(t + loop)) < 1e-6, `${n}: the loop meets at ${t}`);
    let step = 0; for (let t = 0; t < loop; t += 1 / 120) step = Math.max(step, Math.abs(f(t + 1 / 120) - f(t))); assert.ok(step < 0.35, `${n}: no jump (${step.toFixed(2)} in 1/120 s)`);
  }
  assert.ok(flashes(t => (Math.sin(t * Math.PI * 10) > 0 ? 1 : 0), 4, 0.25) >= 5, '(the counter counts: a 5 Hz strobe is caught)');
  assert.ok(BURST >= 4 && BURST <= 5 && Math.abs(GOLD_LOOP / BURST - Math.round(GOLD_LOOP / BURST)) < 1e-9, 'the burst every 4 – 5 s');
  assert.ok(Math.abs(END_LOOP / WAVE - Math.round(END_LOOP / WAVE)) < 1e-9, 'whole waves in a loop');
  for (let t = 1.2; t < 1.8; t += 0.05) assert.ok(flashAt(t) < 0.05, 'calm between bursts');
});

test('THE CARDS MOVE — the DRAW: the same frame at the same time, a loop later too; the still frame has its lights on; nothing drawn off its slot\'s plates; the strip calmer than the full card', async () => {
  // a recording painter: every call the effect makes, with its numbers
  const canvas = () => { const g = { createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }) }; return { width: 0, height: 0, getContext: () => new Proxy(g, { get: (o, k) => (k in o ? o[k] : () => {}), set: () => true }) }; };
  const had = { document: globalThis.document, Image: globalThis.Image };
  globalThis.document = { createElement: canvas, addEventListener() {}, documentElement: {}, hidden: false };
  globalThis.Image = class { set src(u) { this.url = u; queueMicrotask(() => this.onload && this.onload()); } decode() { return Promise.resolve(); } };
  try {
    const cards = await import('../js/fx/sw-cards.js');
    const rec = (F, full, t, still = false) => {
      const log = []; let a = 1;
      const c = new Proxy({ set() {} }, { get: (_, k) => (k === 'fxLine' ? (...p) => log.push(['line', a, ...p]) : k === 'drawImage' ? (im, ...p) => log.push([im && im.url ? 'plate' : 'glow', a, ...p]) : () => {}), set: (_, k, v) => { if (k === 'globalAlpha') a = v; return true; } });
      F.draw(c, { w: 358, h: full ? 226 : 64, opts: { full, radius: full ? 18 : 12 } }, t, { q: 1, still });
      return log;
    };
    const near = (A, B) => A.length === B.length && A.every((r, i) => r.every((v, j) => (typeof v === 'number' ? Math.abs(v - B[i][j]) < 1e-3 : v === B[i][j])));
    for (const [id, [fx]] of Object.entries(MOVES)) {
      const F = cards[fx], loop = { 'card-goldrush': GOLD_LOOP, 'card-shakedown': SHAKE_LOOP, 'card-endofline': END_LOOP }[id];
      rec(F, false, 0); await new Promise(r => setTimeout(r, 5));
      for (const full of [false, true]) {
        for (const t of [0.2, 1.37, 4.7]) {
          const A = rec(F, full, t); assert.ok(A.some(r => r[0] === 'plate'), `${id}: the picture's light is drawn`);
          assert.ok(near(A, rec(F, full, t)), `${id}: the same frame at ${t}`); assert.ok(near(A, rec(F, full, t + loop)), `${id}: a loop later the same frame (${t})`);
          assert.ok(A.every(r => r.every(v => typeof v !== 'number' || Number.isFinite(v)) && r[1] >= 0 && r[1] <= 1), `${id}: numbers only, every alpha in 0 – 1`);
          assert.ok(A.length < 300, `${id}: ${A.length} draws a frame`);   // (most of END OF THE LINE's = its comet's small stamps, one batch on the GPU)
        }
        const S = rec(F, full, F.stillT, true), lit = S.filter(r => r[0] === 'plate').reduce((s, r) => s + r[1], 0);
        assert.ok(lit > 2, `${id}: the still frame (reduced motion) has its lights on (${lit.toFixed(1)})`);
        assert.ok(near(S, rec(F, full, F.stillT, true)));
      }
    }
  } finally { for (const [k, v] of Object.entries(had)) { if (v === undefined) delete globalThis[k]; else globalThis[k] = v; } }
});

test('THE BACKFIRES (fx.js#BF — LOOK + SOUND only, fx\'s own dice): BIG GEAR = the GEAR UP into stage 12 · 15 · 18 (#5 then #4) · a long drift\'s exit pop 1 in 3, never two within 4 s · a release\'s burst reports it was taken (the pop then voices it)', async () => {
  const { BF, bigGear, driftPop } = await import('../js/games/sideways/fx.js');
  assert.deepEqual([...BF.big], [12, 15, 18]); assert.equal(BF.gap, 4); assert.equal(BF.odds, 3); assert.equal(BF.flash, 0.12);
  assert.deepEqual([...Array(25).keys()].filter(bigGear).map(rs => rs + 1), [12, 15, 18], 'the road stage entered (0-based) → shown 12 · 15 · 18');
  assert.equal(driftPop(4, 0.2), true); assert.equal(driftPop(3.99, 0.01), false, 'never within 4 s'); assert.equal(driftPop(9, 0.34), false, '1 in 3');
  let n = 0; for (let i = 0; i < 3000; i++) if (driftPop(10, ((i * 2654435761) >>> 0) / 4294967296)) n++;
  assert.ok(n > 900 && n < 1100, `about 1 in 3 (${n} of 3000)`);
  const fx = read('js/games/sideways/fx.js');
  assert.match(fx, /if \(cls >= 0 && burst\(cls, tick, bf\) && bf\) \{ BFT\[0\] = now; backfire\(1 \+ Math\.floor\(rnd\(\) \* 3\)\); \}/, 'a drift pop only for a burst really taken — fx\'s own rnd');
  assert.match(fx, /I\[14\] = n;\s*return true;\s*\}/, 'burst() says it was taken (the look run found it saying nothing: the crackle hushed, no pop)');
  assert.match(fx, /if \(EV\.gear\.big\) \{ backfire\(5\); BFT\[1\] = now \+ BF\.second; \}/);
  assert.match(fx, /if \(BFT\[1\] > 0 && now >= BFT\[1\]\) \{ BFT\[1\] = 0; if \(run === 1\) backfire\(4\); \}/);
  assert.doesNotMatch(fx.slice(fx.indexOf('function backfire('), fx.indexOf('/** ONE POP of THE BACKFIRE')), /Math\.random|R\.rng|C\.rng/, 'the flash + the pop never touch the run\'s own random');
});
