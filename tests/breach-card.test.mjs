// BREACH P4b — THE CARD "IT SEES YOU" (docs/breach.md "THE CARD"; the owner, Dec 19 5:05 + 5:10 pm): BREACH's ONE card, legendary, "Fifteen layers
// deep. It looked back." — unlocked ONLY by the SERVER's replay of a real daily's FULL CRACK (P4a: api/_lib/catalog.js on pa.gf['breach-crack']).
// P4b: its art (Grok's card-artifact.png → assets/vault/br/it-sees-you.webp) in the vault's own format (js/fx/br-specs.js = css/vault.css), the eye
// whole + clear of the tier gem on the SLIM card (THE SLIM-CARD LONG-NAME STANDARD), shipped LIVE (never a lab row); the share card's inputs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { BR_SPECS, BR_AW, BR_AH } from '../js/fx/br-specs.js';
import { withShow } from '../api/_lib/catalog.js';
import { brInputs, fiveLine, shareLine, bigOf, statOf } from '../js/games/breach/daily-share.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
function webpSize(b) {
  const k = b.toString('ascii', 12, 16);
  if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (k === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  return [0, 0];
}

test('THE CATALOG (P4a\'s, the server\'s): IT SEES YOU — legendary, its line, its achievement on the server\'s flag only', () => {
  void withShow;
  const cat = read('api/_lib/catalog.js');
  assert.match(cat, /C\('card-itseesyou', 'IT SEES YOU', 'legendary', [^)]*'Fifteen layers deep\. It looked back\.'\)/);
  assert.match(cat, /A\('it-sees-you', 'IT SEES YOU', 'breach', 'card-itseesyou', 'Crack the whole BREACH code\.', \(s, p\) => !!\(p\.gf && p\.gf\['breach-crack'\]\)/);
});

test('THE ART: one WebP 1280 × 720; the crops in ONE place (br-specs.js = the CSS); the EYE to the right (0.75 – 0.85), WHOLE + CLEAR OF THE TIER GEM; shipped LIVE (never a lab row); the master never in git', async () => {
  assert.deepEqual(Object.keys(BR_SPECS), ['card-itseesyou']); assert.deepEqual([BR_AW, BR_AH], [1280, 720]);
  const css = read('css/vault.css'), lab = read('js/vault/catalog.js'), strip = read('js/vault/strip.js');
  const { HERO, heroMisses, GEM_BOX, overlaps } = await import('../js/vault/hero.js');
  assert.deepEqual(heroMisses(), []);
  const id = 'card-itseesyou', S = BR_SPECS[id], k = id.slice(5), f = `assets/vault/br/${S.art}.webp`, u = `url('../assets/vault/br/${S.art}.webp')`;
  const buf = readFileSync(new URL(`../${f}`, import.meta.url));
  assert.ok(buf.length > 20_000 && buf.length < 170_000, `${f}: ${buf.length} bytes`);
  assert.deepEqual(webpSize(buf), [1280, 720], `${f}: 1280 × 720`);
  assert.ok(css.includes(`.vl-s-br-${k} .vl-mat { background: ${S.ground} ${u} ${S.strip[0]}% ${S.strip[1]}% / ${Math.round(S.strip[2] * 100)}% auto no-repeat; }`), 'the strip\'s CSS crop = the spec\'s');
  assert.ok(css.includes(`.vl-fcm-br-${k} .vl-mat`) && css.includes(`${S.ground} ${u} ${S.full[0]}% ${S.full[1]}% / ${Math.round(S.full[2] * 100)}% auto no-repeat; }`), 'the full card\'s');
  assert.ok(strip.includes(`'${id}': { mat: 'br-${k}' },`), 'its material');
  const b = HERO[id][0], cx = b[0] + b[2] / 2;
  assert.ok(cx >= 0.75 && cx <= 0.85, `the eye ${cx.toFixed(3)} across the strip (THE SLIM-CARD LONG-NAME STANDARD)`);
  assert.ok(!overlaps(b, GEM_BOX) && b[1] >= 0 && b[1] + b[3] <= 1.001, `the eye whole + clear of the tier gem (${b.map(x => x.toFixed(3))})`);
  for (const x of [id, `full-${id}`]) { assert.ok(!lab.includes(`{ id: '${x}',`), `${x}: never a lab row`); assert.ok(read('js/vault/approved.js').includes(`'${x}'`), `${x}: SHIPPED (approved.js)`); }
  assert.match(lab, /'card-itseesyou': 'legendary'/, 'its tier (SHIPPED_TIERS)');
  for (const g of ['js/vault/hero.js', 'js/vault/layout.js']) assert.match(read(g), /import \{ BR_SPECS \} from '\.\.\/fx\/br-specs\.js';/, g);
  assert.doesNotMatch(read('js/fx/br-specs.js'), /^import /m, 'pure data');
  // RAW ART OFF GIT: the builder reads the owner's delivery; no master in the repo
  const bs = read('scripts/build-breach-card.py');
  assert.match(bs, /card-artifact\.png/); assert.match(bs, /RAW ART OFF GIT/);
  assert.ok(!existsSync(new URL('../assets/vault/br/card-artifact.png', import.meta.url)));
});

test('THE SHARE CARD (the owner, P4b): BREACH, LAYER NN · NN POINTS (or ACCESS GRANTED · 100) and the day — NEVER the code\'s length, the taps, a place, a photo or coordinates', () => {
  const I = brInputs({ layer: 7, points: 41, granted: false, day: 'd20261221', taps: 52, code: [1, 2, 3], coords: ['x'], file: { img: 'y' }, place: 'z', len: 150 });
  assert.deepEqual(Object.keys(I).sort(), ['day', 'granted', 'layer', 'points']);
  assert.deepEqual(fiveLine({ inputs: I }), { big: 'LAYER 07', stat: '41 POINTS' });
  assert.equal(shareLine(I), 'BREACH · LAYER 07 · 41 POINTS · neonspeakeasy.com');
  const W = brInputs({ layer: 15, points: 60, granted: true });
  assert.equal(bigOf(W), 'ACCESS GRANTED'); assert.equal(statOf(W), '100 POINTS', 'a full crack is always 100');
  assert.deepEqual(brInputs({ layer: 99, points: -5 }), { layer: 15, points: 0, granted: false, day: null }, 'clamped');
  const src = read('js/games/breach/daily-share.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  assert.doesNotMatch(src, /\bcoords\b|\.file\b|\btaps\b|\bcode\b|\bseed\b|\blog\b/, 'the card\'s code never reads a coordinate, a file, the taps, the code or the log');
  // the server's share inputs: the end view's numbers only (P4a)
  assert.match(read('api/_lib/breach-daily.js'), /share: \(\{ record, data \}\) => \{ const v = endViewOf\(record, seedOf\(data\)\); return v \? \{ layer: v\.layer, points: v\.points, granted: v\.granted \} : null; \},/);
});
