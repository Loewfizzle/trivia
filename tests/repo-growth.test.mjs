// FR7 FIXES B — D4 (the owner, Nov 12): THE REPO's GROWTH STOPPED. A pass's screenshots stay on the PC (.gitignore — docs/harbor/passes,
// docs/games, screenshots/); the ones committed before stay until THE PRIVATE FLIP's history rewrite (docs/launch.md). This fails when a
// NEW picture lands under docs/ or screenshots/ past the line: a picture a doc must carry = a JPEG at 1×, ≤ 150 KB, added on purpose.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

// THE HOUSEKEEPING PASS (Nov 25) — SCREENSHOTS OUT OF GIT, tightened: docs/ + screenshots/ held 328 pictures / 125 MB. From now on a pass's
// screenshots go to C:\Users\benja\Downloads\NEON\<pass>\ (the pattern several passes already use) — NEVER the repo: every picture under
// docs/ and screenshots/ is ignored by git, and a tracked one must be either
//   · LEGACY — on the frozen list of what was committed before Nov 25 (tests/fixtures/repo-images-before.txt; it only ever SHRINKS — deleting
//     one does not shrink history, so they stay until THE PRIVATE FLIP's history rewrite, docs/launch.md), or
//   · REFERENCE — named below WITH the doc that needs it (a picture a doc truly needs: a JPEG / WebP at 1×, ≤ 150 KB, `git add -f`).
// Anything else fails here, whatever its size.
const LEGACY = new Set(fs.readFileSync(new URL('./fixtures/repo-images-before.txt', import.meta.url), 'utf8').split('\n').map(l => l.trim()).filter(Boolean));
/** the pictures a doc truly needs — every one named, with its doc. The ones marked (legacy) were committed before the rule (any size);
 *  a NEW row = a JPEG / WebP at 1×, ≤ 150 KB */
const REFERENCE = {
  'docs/harbor/ref/city2-harbor.png': 'docs/harbor.md — the owner-approved City 2.0 look (legacy)',
  'docs/harbor/ref/city2-harbor-closeup.png': 'docs/harbor.md — the owner-approved City 2.0 look, close (legacy)',
  'docs/harbor/refs/abduction.jpeg': 'docs/harbor/passes/part-6b.md — the abduction reference (legacy)',
  'docs/harbor/refs/ufo/abduction-before-after.jpg': 'docs/harbor/passes/part-11a-2.md (legacy)',
  'docs/harbor/passes/board-2a/halo-before-after.png': 'docs/harbor/passes/board-2a.md (legacy)',
  'docs/harbor/passes/board-2a/rise-before-402.png': 'docs/harbor/passes/board-2a.md (legacy)',
  'docs/harbor/passes/board-2a/rise-after-402.png': 'docs/harbor/passes/board-2a.md (legacy)',
  'docs/harbor/passes/btc-card/mock-btc-v1.png': 'docs/harbor/passes/btc-card.md — the owner\'s mockup (legacy)',
  'docs/harbor/passes/load-fix-5/owner-iphone.png': 'docs/harbor/passes/load-fix-5.md — the owner\'s iPhone capture (legacy)',
  'docs/harbor/passes/load-fix-5/owner-vs-repro.png': 'docs/harbor/passes/load-fix-5.md (legacy)',
  'docs/harbor/passes/friends-b/gems-before.jpg': 'docs/vault.md — the gems before FRIENDS B (legacy)',
};
const IMG = /\.(png|jpe?g|webp|gif|avif|bmp|tiff?|heic)$/i;
const trackedPictures = () => execSync('git ls-files docs screenshots', { encoding: 'utf8' }).split('\n').filter(f => IMG.test(f));

test('THE HOUSEKEEPING PASS: NO new picture under docs/ or screenshots/ — a tracked one is LEGACY (the frozen list) or a named REFERENCE', () => {
  const now = trackedPictures(), extra = now.filter(f => !LEGACY.has(f) && !(f in REFERENCE));
  assert.deepEqual(extra, [], `a new picture in git: ${extra.slice(0, 8).join(', ')} — pass screenshots go to Downloads/NEON/<pass>/; a picture a doc truly needs = a row in REFERENCE (≤ ${SMALL_KB} KB, JPEG / WebP at 1×)`);
  assert.equal(LEGACY.size, 328, 'the frozen list is the Nov 25 one (it only shrinks: a line may be deleted WITH its file, never added)');
  assert.ok(now.length <= LEGACY.size, `${now.length} pictures tracked (328 on Nov 25 — never more; a new REFERENCE row replaces nothing, so count it here when one is added)`);
  for (const f of Object.keys(REFERENCE)) {
    assert.match(REFERENCE[f], /docs\/[\w./-]+\.md/, `${f}: names the doc that needs it`);
    assert.ok(fs.existsSync(f), `${f}: the reference is there`);
    if (LEGACY.has(f)) continue;
    // a NEW reference (not legacy) keeps the small line + a web format
    assert.match(f, /\.(jpe?g|webp)$/i, `${f}: a JPEG / WebP`);
    assert.ok(fs.statSync(f).size <= SMALL_KB * 1024, `${f}: ≤ ${SMALL_KB} KB`);
  }
  assert.ok(Object.keys(REFERENCE).length <= 25, 'the reference list stays SHORT');
});

test('every picture under docs/ + screenshots/ is IGNORED by git (a new one needs a deliberate git add -f + its REFERENCE row); the shots folders too', () => {
  const probe = ['docs/a.png', 'docs/harbor/new-thing.jpg', 'docs/harbor/refs/x/y.webp', 'docs/harbor/passes/housekeeping/a.png', 'docs/games/passes/x/b.jpeg', 'docs/vault/c.gif', 'screenshots/d.png', 'shots-anything/e.png', 'tests/integration/shots-review/f.png'];
  const out = execSync(`git check-ignore ${probe.join(' ')}`, { encoding: 'utf8' }).trim().split('\n').map(l => l.trim());
  assert.deepEqual(out, probe);
  // (a doc itself is never ignored)
  assert.throws(() => execSync('git check-ignore docs/harbor/passes/housekeeping.md', { encoding: 'utf8', stdio: 'pipe' }));
});

// (the committed pictures over 150 KB at FR7 FIXES B — Nov 12: 180 of the 299 under docs/, all 29 under screenshots/ — never more)
const BEFORE = { docs: 180, screenshots: 29 };
const SMALL_KB = 150;

test('the pass screenshots stay out of git: the ignore rule holds for a new pass\'s folder', () => {
  const out = execSync('git check-ignore docs/harbor/passes/some-new-pass/a.png docs/harbor/passes/x/y/z.jpg docs/games/x/a.webp screenshots/a.png', { encoding: 'utf8' });
  assert.equal(out.trim().split('\n').length, 4, out);
});

test('no NEW big picture committed under docs/ or screenshots/ (a new one = a JPEG at 1×, ≤ 150 KB)', () => {
  const files = execSync('git ls-files docs screenshots', { encoding: 'utf8' }).split('\n').filter(f => /\.(png|jpe?g|webp|gif)$/i.test(f));
  const big = files.filter(f => { try { return fs.statSync(f).size > SMALL_KB * 1024; } catch { return false; } });
  const docsBig = big.filter(f => f.startsWith('docs/')).length, shotsBig = big.filter(f => f.startsWith('screenshots/')).length;
  assert.ok(docsBig <= BEFORE.docs, `docs/: ${docsBig} pictures over ${SMALL_KB} KB (the line: ${BEFORE.docs})`);
  assert.ok(shotsBig <= BEFORE.screenshots, `screenshots/: ${shotsBig} over ${SMALL_KB} KB (the line: ${BEFORE.screenshots})`);
});

// CITY E — THE NIGHTLY BACKUP: a backup part, a backup folder or the token file never enters this PUBLIC repo (docs/backup.md)
test('a backup file / folder / token stays out of git (the ignore rule) and none is tracked', () => {
  const probe = ['x/profiles.json.gz', 'NeonBackups/d20261115/index.json', 'neon-backup-2026-11-15/profiles.json.gz', 'backups/a.json', 'backup-token.txt'];
  const out = execSync(`git check-ignore ${probe.join(' ')}`, { encoding: 'utf8' });
  assert.equal(out.trim().split('\n').length, probe.length, out);
  const tracked = execSync('git ls-files', { encoding: 'utf8' }).split('\n').filter(f => /\.json\.gz$|(^|\/)NeonBackups\/|(^|\/)neon-backup[^/]*\/|backup-token/i.test(f));   // (a backup FOLDER — scripts/backup/neon-backups-*.md|yml are the private repo's sources, no data)
  assert.deepEqual(tracked, [], 'no backup file is tracked');
});

// RAW ART OFF GIT (the inbox, Nov 26 2026 — the owner; built in FREEFALL F3B — docs/harbor.md "RAW ART OFF GIT"): raw SOURCE art (3D
// models, texture masters, .psd / .kra, audio masters) lives OUTSIDE the repo — NS_ART_SRC, default Downloads\NEON\art-src — and only the
// BAKED outputs the site loads go into git. A file with a raw-source extension ANYWHERE in git, or any non-audio file over 2 MB, must be
//   · on the frozen list of what was already there on Nov 26 (tests/fixtures/repo-raw-before.txt — it only ever SHRINKS), or
//   · a named row below WITH its reason (a baked output the site really loads — e.g. a game's own shipped model under assets/).
const RAW_EXT = /\.(glb|gltf|fbx|blend|obj|psd|kra|wav|flac)$/i, AUDIO_EXT = /\.(mp3|ogg|m4a|aac|opus|wav|flac)$/i, BIG_BYTES = 2 * 1024 * 1024;
const RAW_BEFORE = new Set(fs.readFileSync(new URL('./fixtures/repo-raw-before.txt', import.meta.url), 'utf8').split('\n').map(l => l.trim()).filter(Boolean));
/** a NEW raw-format / over-2-MB file that truly belongs in git: its path → why (short: a baked output the site loads) */
const HW = 'JAYWALK SEASONS 2 — a BAKED model the site loads on a Halloween day (scripts/build-jaywalk-assets.py --only=halloween; the raw one stays in the delivery)';
const LO = 'LIGHTS OUT P3 — a PACKED model the site loads (scripts/build-lightsout-assets.py: decimated, quantized, the clips baked as poses; the raw delivery stays in Downloads/grok/last-call)';
const SW = 'SIDEWAYS P1 — the car the lab loads (309 KB, 3,735 triangles, no textures: "80s Car" by Nick Ladd, CC BY 3.0 — assets/sideways/models/CREDITS.md; the owner\'s delivery stays in Downloads/grok/sideways-car)';
const SWE = 'SIDEWAYS U2 — a PACKED car the game loads (scripts/build-sideways-car.mjs + build-sideways-cop.mjs: the owner\'s Meshy models, their textures thrown away, one mesh, under 350 KB each; the raw deliveries stay in Downloads/grok/sideways/for-claude)';
const SW2 = 'SIDEWAYS P2B — the street lamp + the chevron sign\'s frame the lab loads (9 KB + 14 KB, 92 + 144 triangles, no textures: Kenney "City Kit (Roads)", CC0 — the owner\'s delivery byte for byte, Downloads/grok/sideways/models; assets/sideways/models/CREDITS.md)';
const BB = 'BOT BLITZ P1 + P2 — a PACKED file the lab loads (scripts/build-botblitz-assets.py: the hero bot, the mothership + (P2B) MEGA BOT, (P3D) the UFO + the brute, (P3F) THE BOSS quantized, their pictures small, 136 – 293 KB each, (P4L) THE GIANT without pictures, 129 KB; the raw delivery stays in Downloads/grok)';
const AR = 'THE ALIEN RUNNER R3 — a PACKED file the lab loads (scripts/build-alienrun-assets.py: the alien with its baked poses, 136 KB · the ship, the astronaut, the buggy in one file, 226 KB; the owner\'s Meshy models + the CC0 rover stay in Downloads/NEON/art-src/alienrun)';
const RAW_ALLOWED = Object.fromEntries([...['bare-tree', 'gravestone-a', 'gravestone-b', 'gravestone-c', 'jack-o-lantern', 'pumpkin'].map(n => [`assets/jaywalk/halloween/${n}.glb`, HW]),
  ...['trooper', 'walker', 'swarmer', 'brute', 'overlord', 'mothership', 'scout'].map(n => [`assets/lightsout/models/${n}.glb`, LO]),
  ['assets/sideways/models/car-e.glb', SWE], ['assets/sideways/models/cop.glb', SWE], ['assets/sideways/models/lamp.glb', SW2], ['assets/sideways/models/sign.glb', SW2],
  ...['models/hero-bot.glb', 'models/ufo.glb', 'models/brute.glb', 'models/mothership.glb', 'models/megabot.glb', 'models/boss.glb', 'models/giant.glb'].map(f => [`assets/botblitz/${f}`, BB]), ...['alien', 'props'].map(n => [`assets/alienrun/models/${n}.glb`, AR]), ['assets/pinball/ship.glb', 'PINBALL: the baked ship the page loads, 557 KB (scripts/build-pinball-models.py)']]);

test('RAW ART OFF GIT: no NEW raw-source file (a model, a .psd, an audio master …) and no new non-audio file over 2 MB in git — the frozen list or a named row; the bake + asset builders read their sources through the ONE path setting and stop loudly when one is missing', async () => {
  const files = execSync('git ls-files', { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\n').filter(Boolean);
  const hits = files.filter(f => { if (RAW_EXT.test(f)) return true; if (AUDIO_EXT.test(f)) return false; try { return fs.statSync(f).size > BIG_BYTES; } catch { return false; } });
  const extra = hits.filter(f => !RAW_BEFORE.has(f) && !(f in RAW_ALLOWED));
  assert.deepEqual(extra, [], `a new raw source / big file in git: ${extra.slice(0, 8).join(', ')} — raw sources live in NS_ART_SRC (Downloads/NEON/art-src/<area>/); a baked output the site loads = a row in RAW_ALLOWED with its reason`);
  assert.equal(RAW_BEFORE.size, 81, 'the frozen list is the Nov 26 one (a line may be deleted WITH its file, never added)');
  assert.ok(hits.filter(f => RAW_BEFORE.has(f)).length <= RAW_BEFORE.size);
  for (const [f, why] of Object.entries(RAW_ALLOWED)) { assert.ok(fs.existsSync(f), `${f}: it is there`); assert.ok(String(why).length > 12, `${f}: says why it is in git`); }
  assert.ok(Object.keys(RAW_ALLOWED).length <= 27, 'the allow-list stays SHORT');   // (27: + PINBALL's ship, 557 KB packed, P3 (the order: under 900 KB) Â· 26: + THE ALIEN RUNNER's two packed files, 362 KB together, R3 — the owner's word · 25: + BOT BLITZ's boss, 250 KB packed, P3F · 26: + SIDEWAYS U2's two cars, 207 + 108 KB packed · 25: SIDEWAYS U3 took the old car.glb out · 24: + BOT BLITZ's giant, P4L; its two skies left the list: .webp under 2 MB, never asked about)
  // THE ONE PATH SETTING — node + Python; the bake tool + the three games' builders go through it
  const read = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
  assert.match(read('scripts/art-src.mjs'), /export const ART_SRC = process\.env\.NS_ART_SRC \|\| 'C:\\\\Users\\\\benja\\\\Downloads\\\\NEON\\\\art-src';/);
  assert.match(read('scripts/art_src.py'), /ART_SRC = os\.environ\.get\('NS_ART_SRC'\) or r'C:\\Users\\benja\\Downloads\\NEON\\art-src'/);
  assert.match(read('scripts/bake-model.mjs'), /const MODEL = rawSource\(opt\('model'\) \|\| recipe\.MODEL\);/); assert.match(read('scripts/bake-model.mjs'), /rawSource\(recipe\.MODELS\[mm\[1\]\]\)/);
  for (const [f, area] of [['build-jaywalk-assets.py', 'jaywalk'], ['build-highrise-assets.py', 'highrise'], ['build-freefall-assets.py', 'freefall']]) assert.ok(read(`scripts/${f}`).includes(`art_src.source_dir('${area}', r'C:\\Users\\benja\\Downloads\\grok\\${area}')`), `${f} reads its sources through the one setting`);
  // … and a missing source is NEVER silent: the resolver itself (pure node — no package) says where it looked
  const { rawSource } = await import('../scripts/art-src.mjs');
  assert.throws(() => rawSource('art/models/no-such/thing.glb'), /RAW ART OFF GIT — the source "art\/models\/no-such\/thing\.glb" is missing: looked in .*NS_ART_SRC/);
  assert.match(rawSource('art/models/ufo/credits.txt').replace(/\\/g, '/'), /art\/models\/ufo\/credits\.txt$/, 'a source already in git is still found at its old place');
  assert.match(read('scripts/art_src.py'), /sys\.exit\(f'RAW ART OFF GIT — the sources of/);
});

// THE HOTFIX PASS (Dec 26) — A NEW LARGE FILE ANYWHERE: docs/ + screenshots/ had their line (above), raw art its own; a big song, sheet or data file under
// audio/ assets/ art/ data/ tests/ … could still land unseen. Past LARGE_KB outside docs/ and screenshots/ = on the frozen list of what was there on Dec 26
// (tests/fixtures/repo-large-before.txt — it only SHRINKS), or a row here with its reason. (Git keeps every copy of a big file for good.)
const LARGE_KB = 500;
const LARGE_BEFORE = new Set(fs.readFileSync(new URL('./fixtures/repo-large-before.txt', import.meta.url), 'utf8').split('\n').map(l => l.trim()).filter(Boolean));
/** a NEW large file that truly belongs in git: its path → why (a new song: its station; a picture: why it can't be smaller) */
const LARGE_ALLOWED = { 'assets/pinball/ship.glb': 'PINBALL: Ben\'s ship, 114 MB raw packed to 12,576 triangles + three pictures (scripts/build-pinball-models.py; its order allows 900 KB)', 'tests/integration/server.test.mjs': 'the /api suite, one file: text that grows a test at a time (500 KB on Dec 26)' };
test('A NEW LARGE FILE ANYWHERE: past 500 KB outside docs/ + screenshots/ = the frozen Dec 26 list, or a named row with its reason', () => {
  const files = execSync('git ls-files', { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\n').filter(f => f && !/^(docs|screenshots)\//.test(f));
  const large = files.filter(f => { try { return fs.statSync(f).size > LARGE_KB * 1024; } catch { return false; } });
  const extra = large.filter(f => !LARGE_BEFORE.has(f) && !(f in LARGE_ALLOWED) && !(f in RAW_ALLOWED));
  assert.deepEqual(extra, [], `a new file over ${LARGE_KB} KB: ${extra.slice(0, 8).join(', ')} — make it smaller, keep it out of git, or give it a row in LARGE_ALLOWED with its reason`);
  assert.equal(LARGE_BEFORE.size, 145, 'the frozen list is the Dec 26 one (a line may be deleted WITH its file, never added)');
  for (const [f, why] of Object.entries(LARGE_ALLOWED)) { assert.ok(fs.existsSync(f), `${f}: it is there`); assert.ok(String(why).length > 12, `${f}: says why it is in git`); }
});

// THE STALL FIX PASS (Dec 11) — THE SLIM-CARD STILLS' LINE (the owner's YES to finer narrow stills, "≈ +2 MB"): assets/vault/still was 17.88 MB /
// 1,289 files after THE TWO GIFTS PASS; now 19.92 MB / 1,481 — +276 narrow bakes (every 10 pt from 200, the rich layers every 15 from 210),
// −84 retired (the rich layers' 220 + 245), THE SOURCE's strip stills at 2.5× (+0.32 MB). A phone fetches only the ONE still its strip's box picks
// (a container query a card — tests/strip-heights.test.mjs). Growing past this line is a deliberate edit here, with its reason.
// THE TWO MORE GIFTS PASS (Dec 12) — two new gift cards (the rainy-fence card + the staring-visitor card): +30 stills (each card's 14 strip widths + its
// full card), 20.48 MB / 1,511 files → the line 20.8 MB / 1,530.
test('THE SLIM-CARD STILLS stay inside their line (≤ 20.8 MB, ≤ 1,530 files)', () => {
  const dir = new URL('../assets/vault/still/', import.meta.url), files = fs.readdirSync(dir).filter(f => f.endsWith('.webp'));
  const bytes = files.reduce((a, f) => a + fs.statSync(new URL(f, dir)).size, 0);
  assert.ok(files.length <= 1530, `${files.length} stills (1,481 at THE STALL FIX PASS; 1,511 at THE TWO MORE GIFTS PASS)`);
  assert.ok(bytes <= 20.8e6, `${(bytes / 1e6).toFixed(2)} MB of stills (19.92 at THE STALL FIX PASS; 20.48 at THE TWO MORE GIFTS PASS)`);
});
