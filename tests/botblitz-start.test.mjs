// BOT BLITZ P4E — THE FIRST START (docs/botblitz.md "THE FIRST START"): what the first frame waits for, the order of everything else, the deadlines, a file that fails, the models' maths.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { SIZE, MODELS, DUE, SOUNDS, SOUND_B, urlOf } from '../js/games/botblitz/needs.js';
import { createFeed, startFiles, TRIES } from '../js/games/botblitz/feed.js';
import { createArrivals } from '../js/games/botblitz/arrive.js';
import { readGlb, cook, rimOf, hullOf, partsOf, COOK } from '../js/games/botblitz/mesh.js';
import { SET } from '../js/games/botblitz/sfx-set.js';
import { ZONES } from '../js/games/botblitz/look.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'), bytes = p => { const b = readFileSync(new URL(`../assets/botblitz/${p}`, import.meta.url)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
const code = f => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const tick = (n = 20) => new Promise(r => { const go = () => (n-- ? setImmediate(go) : r()); go(); });

test('THE FILES: every size is the file’s own; every sound is in the order once; the first half minute comes first', () => {
  for (const [id, n] of Object.entries(SIZE)) assert.equal(statSync(new URL(urlOf(id).split('?')[0])).size, n, id);
  for (const Z of Object.values(ZONES)) assert.ok(SIZE[`sky/${Z.sky}`], Z.sky); assert.deepEqual([...SOUNDS.flat()].sort(), Object.keys(SET).sort());
  SOUNDS.forEach((L, i) => assert.equal(L.reduce((s, n) => s + statSync(new URL(`../assets/botblitz/sound/${n}.mp3`, import.meta.url)).size, 0), SOUND_B[i], `the ${i + 1}. sounds`));
  for (const n of ['run-start', 'gate-ding', 'gun-pistol', 'rock-hit', 'ship-arrive', 'run-over', 'say-botblitz']) assert.ok(SOUNDS[0].includes(n), n); assert.ok(SOUND_B[0] < 420_000); assert.deepEqual([MODELS[0], DUE.mothership, DUE.megabot], ['mothership', 25, 45]);
});

test('THE FIRST FRAME waits for the first sky + the leader, for no other file, for no sound; the rest sets off after them', () => {
  assert.deepEqual(startFiles(), ['sky/night.webp', 'glb/hero-bot']); const s = code('js/games/botblitz/stage.js'), r = s.slice(s.indexOf('const ready = (async'), s.indexOf('  return {', s.indexOf('const ready = (async')));
  assert.ok(r.indexOf('await files(') > 0 && r.indexOf('await files(') < r.indexOf('A.go('), 'the rest after the start’s files'); assert.doesNotMatch(r, /o\.sound|sfx|foesReady|wait\(4000\)/); assert.match(r, /await inTime\(/);
  assert.ok(r.indexOf('await view.warm()') < r.indexOf("classList.add('is-ready')"), 'every shader + picture before the first frame'); assert.match(code('js/games/botblitz/index.js'), /export function preload\(\) \{ files\(\); \}/); assert.doesNotMatch(code('js/games/botblitz/sfx.js'), /fetchSounds/);
  // (DRAG LEFT OR RIGHT: only once dragging works)
  assert.match(read('css/botblitz.css'), /\.bb-hint \{ opacity: 0;[^}]*\}\s*\.bb-stage\.is-ready \.bb-hint \{ opacity: 1; \}/);
});

/** a line of its own clock: `net(url)` → { ms, body } or an error */
const wire = net => { let t = 0; const asked = []; return { asked, now: () => t, step: ms => { t += ms; }, fetchFn: async url => { const n = url.match(/([\w-]+)\.\w+\?/)[1]; asked.push(n); const a = net(n, asked.filter(x => x === n).length); if (!a) throw new Error('no line'); t += a.ms || 0; return { ok: a.ok !== false, status: a.ok === false ? 503 : 200, arrayBuffer: async () => a.body || new ArrayBuffer(a.n || 1000) }; } }; };

test('THE FEED: a file is fetched once, asked for three times when it fails, then again when somebody asks again; the line’s speed is measured, a file that was here already says nothing about it', async () => {
  assert.equal(TRIES, 3); let ok = false; const W = wire(n => (n === 'night' && !ok ? null : { ms: 500, n: 100_000 })), F = createFeed({ fetchFn: W.fetchFn, now: W.now });
  const [a, b] = await Promise.all([F.get('glb/hero-bot', 3), F.get('glb/hero-bot', 3)]); assert.equal(a, b); assert.deepEqual(W.asked, ['hero-bot']); assert.ok(F.rate() > 150_000 && F.rate() < 250_000, `${F.rate()} bytes a second`);
  const before = F.share(startFiles()); assert.ok(before > 0.3 && before < 0.4, 'the bytes that are here'); assert.equal(await F.get('sky/night.webp', 3), null); assert.equal(W.asked.filter(n => n === 'night').length, 3); assert.equal(F.failed('sky/night.webp'), true); ok = true;
  assert.ok(await F.get('sky/night.webp', 3)); assert.equal(F.share(startFiles()), 1); assert.equal(await F.get('sky/night.webp'), await F.get('sky/night.webp')); assert.equal(W.asked.length, 5, 'kept');
  const C = createFeed({ fetchFn: wire(() => ({ ms: 0, n: 300_000 })).fetchFn, now: () => 5 }); await C.get('glb/ufo'); assert.equal(C.rate(), 0);
});

test('A MODEL: its maths once; a broken file is no model, never an error; asked for again it is fetched again', async () => {
  let bad = true; const W = wire(n => ({ ms: 100, body: bad ? new TextEncoder().encode('not a model at all, only words').buffer : bytes(`models/${n}.glb`) })), F = createFeed({ fetchFn: W.fetchFn, now: W.now, cookFn: async (n, b) => cook(n, b) });
  assert.equal(await F.model('ufo'), null); bad = false; const g = await F.model('ufo'); assert.equal(g.nodes.length, 6); assert.equal(await F.model('ufo'), g); assert.equal(W.asked.length, 2);
});

const lots = (over = {}) => { const log = [], v = { rate: 1e6, left: id => SIZE[id] || 0, ...over.feed }, feed = { left: id => (log.includes(id.replace('glb/', '')) ? 0 : v.left(id)), rate: () => v.rate }; const had = new Set();
  const A = createArrivals({ feed, land: over.land || (async n => { log.push(n); return true; }), sky: () => ({ id: 'sky/blackhole.webp', go: async () => { log.push('sky'); } }), sounds: async L => { log.push(`sounds of ${L[0]}`); L.forEach(n => had.add(n)); }, has: n => had.has(n) }); return { A, log, v }; };

test('THE ORDER after the first frame: the sounds of the first half minute, the mothership, the next sky, MEGA BOT, THE UFO, THE BRUTE, THE GIANT, the other sounds, THE BOSS', async () => {
  const a = lots(); a.A.go(); await tick(); assert.deepEqual(a.log, ['sounds of run-start', 'mothership', 'sky', 'megabot', 'ufo', 'brute', 'giant', 'sounds of gate-flip', 'boss', 'sounds of boss-enter']); assert.deepEqual(a.A.waiting(), []);
  // (one after another: never two at once)
  let on = 0, most = 0; const b = lots({ land: async () => { on++; most = Math.max(most, on); await tick(3); on--; return true; } }); b.A.go(); await tick(200); assert.equal(most, 1); for (const n of MODELS) assert.ok(b.A.here(n));
  // a run that is on already (a refresh at 1:10), the lab's boss: what its first seconds show comes first
  const c = lots(); c.A.go({ t: 70 }); await tick(); assert.deepEqual(c.log.slice(0, 4).sort(), ['brute', 'megabot', 'mothership', 'ufo']); const d = lots(); d.A.go({ need: ['boss'] }); await tick(); assert.equal(d.log[0], 'boss');
});

test('THE DEADLINES: at the measured speed the mothership by 0:25, MEGA BOT by 0:45, the rest by 1:00 — else the picture stays, by exactly what is missing; a model that can’t be had is not waited for', async () => {
  const slow = rate => { const L = lots({ feed: { rate }, land: () => new Promise(() => {}) }); L.A.go(); return L.A.short(0); };
  assert.equal(slow(1_125_000), 0, '4G'); assert.equal(slow(200_000), 0, 'slow 4G'); assert.equal(slow(60_000), 0); assert.ok(slow(30_000) > 5, 'a line that crawls'); assert.ok(slow(15_000) > slow(30_000)); assert.equal(slow(0), 0, 'nothing measured: everything was on the phone');
  const at70 = lots({ land: () => new Promise(() => {}) }); at70.A.go({ t: 70 }); assert.ok(at70.A.short() > 0, 'a refresh at 1:10 waits for what is on the road');
  const none = lots({ land: async () => false }); none.A.go({ need: ['boss'] }); await tick(); assert.equal(none.A.short(), 0); assert.ok(none.A.failed().includes('boss'));
});

test('A FAILED FILE is asked for again at every ship; a model whose turn came without it is in the run’s note; a new picture gets every model again', async () => {
  let ok = false; const n = {}, L = lots({ land: async m => { n[m] = (n[m] || 0) + 1; return ok || m !== 'ufo'; } }); L.A.go(); await tick(); assert.deepEqual(L.A.failed(), ['ufo']); L.A.missed('ufo'); L.A.missed('brute'); assert.deepEqual(L.A.late(), ['ufo']);
  L.A.again(); await tick(); assert.equal(n.ufo, 2); assert.deepEqual(L.A.failed(), ['ufo']); ok = true; L.A.again(); await tick(); assert.equal(n.ufo, 3); assert.ok(L.A.here('ufo')); L.A.again(); await tick(); assert.equal(n.ufo, 3); L.A.fresh(); assert.deepEqual(L.A.late(), []);
  await L.A.renew(); for (const m of MODELS) { assert.equal(n[m], m === 'ufo' ? 4 : 2, m); assert.ok(L.A.here(m)); }
});

test('THE MODELS’ MATHS: every model whole, its outline as wide as before, nothing but arrays (a worker hands them over)', () => {
  for (const name of MODELS) {
    const g = cook(name, bytes(`models/${name}.glb`)); assert.equal(g.images.length, name === 'giant' ? 0 : 2, name);   // (P4L: THE GIANT is painted by the shader, no picture)
    assert.equal(g.edge.length, (g.solid || g.index).length * 3); for (const v of g.edge) if (!Number.isFinite(v)) assert.fail(name);
    let far = 0; for (let i = 0; i < 3000; i++) { const v = (g.solid || g.index)[i], j = i - i % 3 + 2 - i % 3; far = Math.max(far, Math.hypot(...[0, 1, 2].map(k => g.edge[j * 3 + k] - g.position[v * 3 + k]))); } assert.ok(Math.abs(far - COOK[name].outline) < 1e-3, `${name}: ${far}`);
    assert.ok(partsOf(g).every(b => b instanceof ArrayBuffer)); if (g.aPart) for (let i = 0; i < g.index.length; i += 3) assert.equal(g.aPart[g.index[i]], g.aPart[g.index[i + 1]]);
  }
  const cube = { position: Float32Array.from([0, 0, 0, 1, 0, 0, 0, 1, 0]), normal: Float32Array.from([0, 0, 1, 0, 0, 1, 0, 0, 1]), index: null }; assert.deepEqual([...hullOf(cube, 0.5)], [0, 1, 0.5, 1, 0, 0.5, 0, 0, 0.5], 'inside out'); assert.throws(() => readGlb(new ArrayBuffer(64)));
});

test('THE BOSS without his model: where his parts hang + his bare head’s corners are written down — and they are his own', () => {
  const g = cook('boss', bytes('models/boss.glb')), src = read('js/games/botblitz/bossview.js'), list = n => JSON.parse(new RegExp(`${n} = Object\\.freeze\\((\\[\\[.*?\\]\\])\\)`).exec(src)[1]);
  assert.deepEqual(list('HANGS').map(p => p.map(v => +v.toFixed(3))), g.nodes.map(q => q.at.map(v => +v.toFixed(3)))); assert.deepEqual(list('RIM'), rimOf(g, 0.32, 1.9).map(p => p.map(v => +v.toFixed(3)))); assert.match(src, /BARE = 0\.32/);
});

test('HOW CLOSE THE BOSS WAS: out of the road alone, to the tick; at most a minute; never once he is there', async () => {
  const { bossAway, ticksTo, awayLine } = await import('../js/games/botblitz/near.js'), { speedAt } = await import('../js/games/botblitz/army.js'), { lineOf, firstOf, BOSS_K } = await import('../js/games/botblitz/course.js');
  // (every tick's place on the road, back from his line)
  const his = lineOf(firstOf(BOSS_K)), Y = []; for (let y = 0; y < his; y += speedAt(y)) Y.push(y); const at = n => ({ y: Y[Y.length - n], boss: null });
  for (const [n, s] of [[1, 1], [59, 1], [60, 1], [61, 2], [59 * 60, 59], [59 * 60 + 1, 60], [3600, 60], [3601, 0], [61 * 60, 0]]) assert.equal(bossAway(at(n)), s, `${n} ticks`);
  assert.equal(ticksTo(his), 0); assert.equal(bossAway({ y: his, boss: null }), 0); assert.equal(bossAway({ y: Y[Y.length - 30], boss: { ph: 0 } }), 0, 'he is there'); assert.equal(bossAway({ y: Y[100], boss: null }), 0); assert.equal(bossAway(null), 0);
  assert.equal(awayLine(38), 'THE BOSS WAS 38 SECONDS AWAY'); assert.equal(awayLine(1), 'THE BOSS WAS 1 SECOND AWAY'); assert.equal(awayLine(0), '');
  // (a real run: he comes exactly then)
  const { createRun, step, steer } = await import('../js/games/botblitz/engine.js'), { drawAhead } = await import('../js/games/botblitz/course.js'); const run = createRun({ seed: 'near-1' }), seen = []; while (!run.boss && run.t < 20000) { run.count = Math.max(run.count, 200); run.cr = 0; run.sf = 9; seen.push(run.y); steer(run, 0); step(run); drawAhead(run.seed, run.next); }
  assert.ok(run.boss); for (let t = run.t - 3500; t < run.t; t += 61) assert.ok(Math.abs(ticksTo(seen[t]) - (run.t - t)) <= 1, `${t}`);
  const s = code('js/games/botblitz/stage.js'); assert.match(s, /away: bossAway\(run\)/); assert.doesNotMatch(code('js/games/botblitz/engine.js'), /near\.js/);
});

test('A FILE THAT SAYS NOTHING holds nobody up: the next one sets off beside it, and it still lands when it comes', async () => {
  const { createArrivals } = await import('../js/games/botblitz/arrive.js'); let free = null; const went = [];
  const A = createArrivals({ feed: { left: () => 1000, rate: () => 1e6 }, land: n => { went.push(n); return n === 'megabot' ? new Promise(ok => { free = ok; }) : Promise.resolve(true); }, quiet: 1000 });
  A.go({}); const until = async (f, ms = 8000) => { const t = Date.now(); while (!f() && Date.now() - t < ms) await new Promise(r => setTimeout(r, 20)); return f(); };
  assert.ok(await until(() => A.here('ufo') && A.here('brute') && A.here('boss')), 'the others are here'); assert.ok(!A.here('megabot')); assert.deepEqual(A.waiting(), ['megabot']); A.again(); assert.equal(went.filter(n => n === 'megabot').length, 1, 'never asked for twice at once');
  free(true); assert.ok(await until(() => A.here('megabot'))); assert.deepEqual(A.waiting(), []); A.dispose();
});

test('THE PICTURE OF THE TAP has one owner: the stage built ahead, or the match when that was quicker; it can never be left standing', async () => {
  assert.match(code('js/games/botblitz/loading.js'), /take\(\) \{ const p = tap\.pic; tap\.pic = null; return p; \}/);
  const s = code('js/games/botblitz/screen.js'), i = code('js/games/botblitz/index.js');
  assert.match(i, /L\.tap\.pic = P; L\.tap\.at = at;/); assert.match(s, /const pic = tap\.take\(\); if \(!pic\) return null; if \(up\) \{ pic\.off\(\); return null; \}/, 'the stage ahead'); assert.match(s, /mine = tap\.take\(\); up\+\+;/, 'the match'); assert.match(s, /if \(had && mine\) mine\.off\(\);/); assert.match(s, /load: mine \|\| createLoading\(app\)/);
  assert.match(read('js/host.js'), /if \(tap\) \{ tapped = mod0; closeAll\(\); \}/, 'the shelf + the card close at the tap');
});

test('THE TAP ON PLAY NOW: THE BOARD’s rows push the button up under the finger → for half a second its old place still counts, then never again', async () => {
  const { stood, JUMP_MS } = await import('../js/games/botblitz/card-tap.js'), r = { left: 26, right: 364, top: 477, bottom: 531 }, tall = [[1000, 600]];   // the card grew 600 → 646: it stood at 523 … 577
  assert.ok(stood(195, 549, r, tall, 646, 1100)); assert.ok(stood(195, 549, r, tall, 646, 1000 + JUMP_MS)); assert.ok(!stood(195, 549, r, tall, 646, 1001 + JUMP_MS), 'too late');
  assert.ok(!stood(195, 500, r, tall, 646, 1100), 'on the button itself: the button’s own tap'); assert.ok(!stood(195, 590, r, tall, 646, 1100)); assert.ok(!stood(10, 549, r, tall, 646, 1100)); assert.ok(!stood(195, 549, r, [], 646, 1100)); assert.ok(!stood(195, 549, r, [[1000, 700]], 646, 1100), 'a card that shrank');
  assert.match(read('js/games/botblitz/index.js'), /ahead\(\) \{ tap\(\);/); assert.ok(!/card-tap/.test(read('js/screens/title-taps.js')), 'no other game’s card');
});

test('NO HITCH LATER: no lobby song is fetched on the way into the game (nobody would hear it, it lands whole in the run), the rules run once unseen before the touch', () => {
  const app = read('js/app.js'), host = read('js/host.js'), s = read('js/games/botblitz/stage.js');
  assert.match(app, /moodOn\(\) && lob && !run && !tapMod\(\), lob\)/); assert.match(app, /const T = st\.code && tapMod\(\), \[track, fallback\] = T && T\.musicFor \? T\.musicFor\(st\.game \|\| \{\}\) : musicFor\(st\)/);
  assert.match(host, /if \(tap\) \{ tapped = mod0; closeAll\(\); \}/, 'only a cartridge with its own picture at the tap: every other game as before'); assert.match(host, /\} finally \{ tapped = null; if \(tap\)/, 'never left standing');
  assert.match(s, /createRun\(\{ \.\.\.born, seed: 'rehearsal' \}\)/); assert.match(s, /leader\(\), lit, dry\]\)/);
});
