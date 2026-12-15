// THE SAY CHEESE PASS (Dec 15 2026 — docs/harbor/passes/say-cheese.md): SAY CHEESE, a 1-of-1 LEGENDARY gift card (the graffiti-smiley card — its
// name is the server's), the pure halves:
//   - THE FLASH every 5–7 s (a little random), never at the still / first-frame moment: a quick pop, then a fade over ~0.8 s; the burst grows from
//     ~0.85 of its size; 10–16 sparkles fly OUT of him, slowing + fading, never over the card's text;
//   - HIM: a squash + stretch on each flash (~0.3 s, never under his own size — the picture's smiley never shows round him); between flashes a WINK
//     now + then (~0.15 s — his right eye, the patch sized from the eye measured on his layer), never on a flash;
//   - THE DRIPS: 4–6 at a time, staggered, each growing slowly down from a wall smiley with a bead, then fading — never over the plate, the stats,
//     the foot or the card's name (10 minutes walked);
//   - THE GLINTS one or two at a time; THE SLIM CARD the lighter cut (the pop + the sparkles + glints — no drips, no wink, no bounce);
//   - the gift rules (1 OF 1, giftable, no foil, NEW in the lab), the art baked, the stills, the names only on the server.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const { GIFT_SPECS } = await import('../js/fx/gift-specs.js');
const P = await import('../js/fx/gift-paths.js');
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const ID = 'card-gift-cheese', S = GIFT_SPECS[ID];
const layers = strip => (strip ? S.stripArt.layers : S.layers);
const all = (strip, t) => layers(strip).filter(L => L.t === t);
const one = (strip, t) => all(strip, t)[0];
const inside = (x, y, B, m = 0) => x > B[0] - m && x < B[0] + B[2] + m && y > B[1] - m && y < B[1] + B[3] + m;
// the full card's text in ART px (the plate · the foot · the card's name · NEON SPEAKEASY · the 1 OF 1 tag + the gem — measured on the live card)
const NO = one(false, 'runs').no;

test('THE FLASH — every 5–7 s (a little random), one at a time, never at the still / first-frame moment', () => {
  const L = one(false, 'snap').snap;
  assert.equal(P.snapK(2.2, L), -1, 'no flash yet at the still moment (2.2 s)');
  assert.equal(P.popAt(2.2 - P.snapAt(L, 0)), 0);
  const starts = [];
  for (let k = 0; k < 120; k++) starts.push(P.snapAt(L, k));
  const gaps = starts.slice(1).map((t, i) => t - starts[i]);
  for (const g of gaps) assert.ok(g >= 5 && g <= 7, `5–7 s apart (${g.toFixed(2)})`);
  assert.ok(new Set(gaps.map(g => g.toFixed(1))).size > 6, 'a little random');
  for (let t = 0; t < 600; t += 0.01) { const k = P.snapK(t, L); if (k >= 0) assert.ok(P.snapAt(L, k) <= t && (P.snapAt(L, k + 1) > t), 'the latest flash begun'); }
  // the pop: quick up, a beat held, faded by ~1 s; the burst grows from ~0.85 of its size
  assert.ok(P.popAt(0.03) > 0.4 && P.popAt(0.06) === 1 && P.popAt(0.15) === 1, 'a quick pop');
  assert.ok(P.popAt(0.6) > 0.2 && P.popAt(0.6) < 0.8, 'then a fade');
  assert.equal(P.popAt(1.1), 0, 'gone by ~1 s (faded over ~0.8 s)');
  assert.ok(Math.abs(P.popScale(0, 0.85) - 0.85) < 1e-9 && P.popScale(0.22, 0.85) === 1 && P.popScale(0.1, 0.85) > 0.85, 'the burst scales up from 0.85');
  // every layer of the card on the same timing
  for (const strip of [false, true]) for (const Ly of all(strip, 'snap')) assert.deepEqual(Ly.snap, L);
  assert.deepEqual(one(false, 'cheese').snap, L); assert.deepEqual(one(false, 'cheese').wink.snap, L);
});

test('THE SPARKLES — 10–16 a flash (the slim card fewer), out of his middle, slowing + fading, never over the card\'s text', () => {
  for (const strip of [false, true]) {
    const Z = all(strip, 'snap').find(L => L.part === 'over').spark, o = {};
    const [cx, cy] = Z.at, bad = [];
    let seen = 0;
    for (let k = 0; k < 200; k++) {
      const n = P.sparksOf(Z, k);
      assert.ok(n >= Z.n[0] && n <= Z.n[1]);
      if (!strip) assert.ok(n >= 10 && n <= 16, `10–16 sparkles (${n})`);
      for (let i = 0; i < n; i++) {
        let prevR = -1;
        for (let u = 0; u <= Z.life + 0.1; u += 0.02) {
          P.sparkOut(Z, k, i, u, o); if (o.a < 0.02) continue;
          seen++;
          const r = Math.hypot(o.x - cx, o.y - cy);
          assert.ok(r >= prevR - 1e-6, 'it flies OUT'); prevR = r;
          for (const B of Z.no) if (inside(o.x, o.y, B)) bad.push(`flash ${k} sparkle ${i} (${o.x.toFixed(0)}, ${o.y.toFixed(0)}) a ${o.a.toFixed(2)}`);
        }
        P.sparkOut(Z, k, i, Z.life * 0.95, o); assert.ok(o.a < 0.1, 'faded by its end');
      }
    }
    assert.ok(seen > 1000);
    assert.deepEqual(bad.slice(0, 5), [], `${strip ? 'slim' : 'full'}: never over the text`);
  }
  assert.ok(one(true, 'snap') && all(true, 'snap').find(L => L.part === 'over').spark.n[1] < 16, 'the slim card fewer');
});

test('HIM — the bounce (~0.3 s squash + stretch, never under his size) and the wink (between flashes, ~0.15 s, never on a flash)', () => {
  let squash = false, stretch = false;
  for (let u = 0; u <= 0.4; u += 0.005) {
    const x = P.bounceX(u), y = P.bounceY(u);
    assert.ok(x >= 1 && y >= 1, 'never under his own size (the picture\'s smiley never shows round him)');
    if (x - y > 0.05) squash = true; if (y - x > 0.05) stretch = true;
  }
  assert.ok(squash && stretch, 'a squash (wide + short) and a stretch (tall + narrow)');
  assert.equal(P.bounceX(0.33), 1); assert.equal(P.bounceY(0.33), 1);
  const H = one(false, 'cheese'), W = H.wink;
  assert.equal(P.winkAt(2.2, W), 0, 'no wink at the still moment');
  let winks = 0, prev = 0, longest = 0, run = 0;
  for (let t = 0; t < 600; t += 0.005) {
    const w = P.winkAt(t, W);
    if (w > 0.5 && prev <= 0.5) winks++;
    run = w > 0 ? run + 0.005 : 0; longest = Math.max(longest, run); prev = w;
    if (w > 0) { const k = P.snapK(t, H.snap); if (k >= 0) assert.ok(t - P.snapAt(H.snap, k) > W.clear - 0.01, `no wink on a flash (t ${t.toFixed(2)})`); assert.ok(P.snapAt(H.snap, k + 1) - t > W.clear - 0.2, 'nor just before one'); }
  }
  assert.ok(winks >= 600 / 12 && winks <= 600 / 4, `now and then — between flashes (${winks} in 10 minutes)`);
  assert.ok(longest > 0.1 && longest < 0.2, `a blink of ~0.15 s (${longest.toFixed(3)})`);
  // the patch: his own yellow over his RIGHT eye + its shadow, sized from the measured eye (scripts/build-say-cheese-art.py — eye-r [897, 285, 47, 47])
  const [wx, wy, ww, wh] = W.box;
  assert.ok(wx <= 897 && wy <= 285 && wx + ww >= 897 + 47 + 8 && wy + wh >= 285 + 47 + 8 && ww < 80, 'the patch covers the eye + its shadow, no bigger');
  assert.match(read('scripts/build-say-cheese-art.py'), /eyes\.append/, 'the eye is MEASURED on his layer');
  assert.ok(H.hold > 1, 'he is drawn over the flash\'s light while it is up (its core sits under him)');
});

test('THE DRIPS — 4–6 at a time, staggered, growing down slowly with a bead, then fading; never over the card\'s text (10 minutes walked)', () => {
  const L = one(false, 'runs'), out = [], bad = [];
  assert.ok(!one(true, 'runs'), 'the slim card: no drips');
  let lo = 99, hi = 0;
  for (let t = 0; t < 600; t += 0.05) {
    P.runsAt(L, t, out);
    const n = out.filter(d => d.a > 0.05).length; lo = Math.min(lo, n); hi = Math.max(hi, n);
    const used = new Set();
    for (const d of out) {
      if (d.a <= 0.01) continue;
      assert.ok(!used.has(d.p), 'never two drips from one point at once'); used.add(d.p);
      const pad = d.w * 3;   // (the neon glow round the stroke + the bead)
      for (const B of NO) for (let y = d.y; y <= d.y + d.len + d.w; y += 4) if (inside(d.x, y, B, pad)) { bad.push(`t ${t.toFixed(2)} drip at (${d.x}, ${y.toFixed(0)})`); break; }
    }
    if (bad.length > 5) break;
  }
  assert.deepEqual(bad.slice(0, 5), [], 'nothing over the plate, the stats, the foot or the card\'s name');
  assert.ok(lo >= 4 && hi <= 6, `4–6 at a time (${lo}–${hi})`);
  // one drip's life: it grows (slowly), holds, fades
  const o = [];
  const at = t => P.runsAt(L, t, o)[0];
  const l1 = at(1).len, l3 = at(3).len, l6 = at(6).len;
  assert.ok(l1 > 0 && l3 > l1 && l6 >= l3, 'it grows down');
  assert.ok(L.grow >= 4, 'slowly (seconds)');
  assert.ok(at(7).a === 1 && at(8.2).a < 0.5, 'then it fades');
  for (const p of L.pts) assert.match(p[4], /^\d{1,3},\d{1,3},\d{1,3}$/, 'in its smiley\'s own colour');
});

test('THE GLINTS — one or two at a time, never over the text; the layer order; the slim card the lighter cut', () => {
  for (const strip of [false, true]) {
    const G = one(strip, 'glints');
    for (let t = 0; t < 60; t += 0.01) {
      const u0 = t % G.period; let n = 0;
      G.pts.forEach((_, i) => { const u = (u0 - i * G.step) / G.dur; if (u >= 0 && u <= 1) n++; });
      assert.ok(n <= 2, 'one or two at a time');
    }
    if (!strip) for (const [x, y, sz] of G.pts) for (const B of NO) assert.ok(!inside(x, y, B, sz), `a glint clear of the text (${x}, ${y})`);
  }
  const kinds = layers(false).map(L => L.t + (L.part ? `:${L.part}` : ''));
  assert.deepEqual(kinds, ['runs', 'snap:light', 'cheese', 'snap:over', 'glints'], 'the paint on the wall, the burst behind him, HIM, the lift + sparkles over him, the glints');
  assert.deepEqual(layers(true).map(L => L.t + (L.part ? `:${L.part}` : '')), ['snap:light', 'snap:over', 'glints'], 'the slim card: no drips, no wink, no bounce');
  const H = one(true, 'snap'); assert.ok(H.hole && H.hole.r >= 80, 'the slim burst kept off his face (no redrawn hero there)');
  // every layer the spec names is drawn
  const src = read('js/fx/gift.js');
  for (const L of [...layers(false), ...layers(true)]) assert.match(src, new RegExp(`\\n  ${L.t}\\(c, L, M, t, s, Q, F\\)`), `the ${L.t} layer exists`);
  // reduced motion = the approved picture: every new layer returns on F.still
  for (const t of ['snap', 'cheese', 'runs']) assert.match(src, new RegExp(`\\n  ${t}\\(c, L, M, t, s, Q, F\\) \\{\\n    if \\(F\\.still\\) return;`), `${t}: still = nothing moves`);
});

test('THE SLIM CARD — the hero at 78 % across (clear of the gem, in the hero band), the pop centred on him', async () => {
  const { HERO, HERO_BAND, GEM_BOX } = await import('../js/vault/hero.js');
  const [x, , w] = HERO[ID][0], cx = x + w / 2;
  assert.ok(cx >= HERO_BAND[0] && cx <= HERO_BAND[1] && Math.abs(cx - 0.78) < 0.02, `his centre ${cx.toFixed(3)}`);
  assert.ok(x + w <= GEM_BOX[0], 'left of the gem');
  for (const L of all(true, 'snap')) assert.deepEqual(L.at, [998, 118], 'the burst on him (998 across the strip picture — notes.md)');
});

test('SAY CHEESE — the art baked (RAW ART OFF GIT); gift rules (1 OF 1, giftable, no foil); stills; the full show in the vault speed check; the lab rows; the name only on the server', async () => {
  for (const f of ['cheese', 'cheese-strip', 'cheese-flash', 'cheese-hero', 'cheese-wink'])
    assert.ok(existsSync(new URL(`../assets/vault/gift/${f}.webp`, import.meta.url)), `${f}.webp baked`);
  for (const f of ['f', 'w210', 'w343', 'w398', 'w420']) assert.ok(existsSync(new URL(`../assets/vault/still/${ID}-${f}.webp`, import.meta.url)), `still ${f}`);
  assert.match(read('scripts/build-say-cheese-art.py'), /source_dir\('say-cheese'/, 'the sources outside the repo');
  const G = await import('../js/core/gift-cards.js'), D = await import('../js/core/dev-cards.js'), { LAB, verOf } = await import('../js/vault/catalog.js');
  assert.ok(G.isGiftable(ID) && D.isOneOfOne(ID) && !D.isDevCard(ID) && !G.isOwnerGift(ID), 'a 1 OF 1 the owner GIVES');
  assert.match(read('js/vault/stills.js'), new RegExp(`'${ID}': 'wf'`));
  assert.match(read('tests/integration/harbor-e2e/vault.mjs'), new RegExp(`'${ID}'`));
  const row = LAB.find(x => x.id === ID), full = LAB.find(x => x.id === `full-${ID}`);
  assert.ok(row && full && row.tier === 'legendary' && row.gift && full.of === ID, 'strip + full card in the lab');
  assert.equal(verOf(ID), 1); assert.equal(verOf(`full-${ID}`), 1);   // (NEW — a new item never shows CHANGED)
  const cat = read('api/_lib/catalog.js'), lab = read('api/_lib/lab-text.js');
  assert.match(cat, /C\('card-gift-cheese', 'SAY CHEESE', 'legendary'.*\{ gift: true \}\)/, 'the server names it + it is a gift (never a founding-member card)');
  assert.match(lab, /"card-gift-cheese": \{"name": "SAY CHEESE"/); assert.match(lab, /"full-card-gift-cheese": \{"name": "SAY CHEESE · FULL CARD"/);
  for (const f of ['js/fx/gift-specs.js', 'js/fx/gift.js', 'js/fx/gift-paths.js', 'js/core/gift-cards.js', 'js/vault/catalog.js', 'js/vault/strip.js']) assert.doesNotMatch(read(f), /SAY CHEESE/, `${f}: NAMES ONLY TO OWNERS`);
  assert.match(read('css/vault.css'), /\.vl-s-g-cheese \.vl-mat \{ background: #07070a url\('\.\.\/assets\/vault\/gift\/cheese-strip\.webp'\) 50% 50% \/ cover/);
});
