// THE TWO GIFTS PASS (Dec 10 2026 — docs/harbor/passes/two-gifts.md): PAID POOPER + ZARK LOPEZ, the pure halves.
//   - NO BUBBLE EVER CROSSES HIS FACE (the owner: "have his face visible"): every bubble, its wobble, its pop's ring + droplets, walked over ten
//     minutes of the card's clock, full card + slim card, never touches the face's no-go shapes (the spec's `no`);
//   - THE STALL LIGHT cuts out about a second every ~9 s (lit most of the time; lit at the still's moment, 2.2 s);
//   - THE DRIPS: one at a time (never all at once), each starting at a letter's foot;
//   - ZARK's rays never reach his sleeve's dark corner (the off window) and the outline breathes on the rays' own period + phase.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const { GIFT_SPECS } = await import('../js/fx/gift-specs.js');
const P = await import('../js/fx/gift-paths.js');
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const layer = (id, t, strip) => (strip ? GIFT_SPECS[id].stripArt.layers : GIFT_SPECS[id].layers).find(L => L.t === t);

test('PAID POOPER — NO BUBBLE EVER CROSSES HIS FACE: every bubble, its wobble, its pop ring + droplets, 10 minutes, full + slim', () => {
  for (const strip of [false, true]) {
    const L = layer('card-gift-paidpooper', 'bubbles', strip), bad = [];
    assert.ok(L.no && L.no.length >= 1, 'the face has its no-go shape');
    let seen = 0, pops = 0, clusterSeen = 0;
    for (let t = 0; t < 600; t += 0.03) {
      for (const b of P.bubblesAt(L, t)) {
        seen++;
        if (b.pop < 0) { if (!P.clearOf(b.x, b.y, b.r * 1.25, L.no)) bad.push(`t ${t.toFixed(2)} bubble (${b.x.toFixed(0)}, ${b.y.toFixed(0)}) r ${b.r.toFixed(1)}`); }
        else {
          pops++;
          const bits = P.popBits(b);
          if (!P.clearOf(b.x, b.y, bits.ring, L.no)) bad.push(`t ${t.toFixed(2)} pop ring (${b.x.toFixed(0)}, ${b.y.toFixed(0)}) R ${bits.ring.toFixed(1)}`);
          for (const q of bits.drops) if (!P.clearOf(q.x, q.y, q.s * 1.1, L.no)) bad.push(`t ${t.toFixed(2)} droplet (${q.x.toFixed(0)}, ${q.y.toFixed(0)})`);
        }
      }
      if (L.cluster && (t % L.cluster.period) < 0.5) clusterSeen++;
      if (bad.length > 5) break;
    }
    assert.deepEqual(bad.slice(0, 5), [], `${strip ? 'slim' : 'full'}: nothing on his face`);
    assert.ok(seen > 1000 && pops > 100 && clusterSeen > 0, `${strip ? 'slim' : 'full'}: bubbles rise + pop (${seen} seen, ${pops} pop frames)`);
  }
});

test('PAID POOPER — the bubbles have depth (near · mid · far), a cluster every ~4–5 s, the slim card lighter', () => {
  const F = layer('card-gift-paidpooper', 'bubbles'), S = layer('card-gift-paidpooper', 'bubbles', true);
  const depths = new Set(F.groups.map(g => g.depth)); assert.deepEqual([...depths].sort(), ['far', 'mid', 'near']);
  assert.ok(F.cluster.period >= 4 && F.cluster.period <= 5, 'a cluster every ~4–5 s');
  const n = L => L.groups.reduce((s, g) => s + g.n, 0) + L.cluster.n;
  assert.ok(n(S) < n(F) * 0.7, `the slim card fewer (${n(S)} vs ${n(F)})`);
  // a cluster = bubbles rising together: right after the period starts, several are alive in the cluster's lane at once
  const k = 3, t = k * F.cluster.period + 1.0, ln = F.lanes[F.cluster.lanes[k % F.cluster.lanes.length]];
  const inLane = P.bubblesAt(F, t).filter(b => b.pop < 0 && b.x >= ln.x[0] && b.x <= ln.x[1] && b.y > ln.y0 - 200);
  assert.ok(inLane.length >= 4, `the cluster rises together (${inLane.length} low in its lane)`);
});

test('PAID POOPER — THE STALL LIGHT: lit at the still moment, out ~1 s every 9 s (a stutter before, a blink after)', () => {
  for (const strip of [false, true]) {
    const L = layer('card-gift-paidpooper', 'stall', strip);
    assert.equal(P.darkAt(2.2, L), 0, 'lit at the still / first-frame moment');
    let dark = 0, lit = 0, flips = 0, prev = 0;
    for (let t = 0; t < L.period; t += 0.005) { const d = P.darkAt(t, L); if (d >= 1) dark += 0.005; if (d === 0) lit += 0.005; if ((d > 0.5) !== (prev > 0.5)) flips++; prev = d; }
    assert.ok(dark >= 0.8 && dark <= 1.4, `out about a second (${dark.toFixed(2)} s)`);
    assert.ok(lit >= 7, `lit most of the period (${lit.toFixed(2)} s)`);
    assert.ok(flips >= 6, `it stutters + buzzes back (${flips} flips)`);
    assert.ok(L.period >= 8 && L.period <= 10, 'every ~9 s');
  }
});

test('PAID POOPER — THE DRIPS: paint, one at a time — a drop swells, stretches, runs, dries; never all at once', () => {
  for (const strip of [false, true]) {
    const L = layer('card-gift-paidpooper', 'paint', strip);
    let most = 0, running = 0;
    for (let t = 0; t < 120; t += 0.05) {
      const ds = P.dripsAt(L, t); most = Math.max(most, ds.length);
      const live = ds.filter(d => d.a > 0.99 && d.trail > 0 && d.trail < d.len); running = Math.max(running, live.length);
      for (const d of ds) { assert.ok(L.pts.some(p => p[0] === d.x && p[1] === d.y), 'from a letter foot'); assert.ok(d.trail <= d.len + 1e-9); }
    }
    assert.ok(most <= Math.ceil(L.pts.length / 2), `never all at once (at most ${most} of ${L.pts.length})`);
    assert.ok(running <= 3, `a few running at a time (${running})`);
    // the stages of one drip: swell (grows at the foot) → stretch (sags) → run (trail grows) → dry (fades)
    const life = P.dripLife(L, L.pts[0][2]), probe = s => P.dripsAt({ ...L, pts: [L.pts[0]], gap: 1000 }, s)[0];
    assert.ok(probe(L.swell * 0.2).rx < probe(L.swell * 0.9).rx, 'it swells');
    assert.ok(probe(L.swell + L.stretch * 0.9).neck > 0, 'it stretches');
    assert.ok(probe(L.swell + L.stretch + 0.3).trail > 0, 'it runs');
    assert.ok(probe(life - 0.1).a < 0.2, 'it dries away');
  }
});

test('ZARK LOPEZ — the rays turn BEHIND him (he is laid back over them), the outline breathes with them, the medals glint in turn', () => {
  for (const strip of [false, true]) {
    const Ls = strip ? GIFT_SPECS['card-gift-zark'].stripArt.layers : GIFT_SPECS['card-gift-zark'].layers, kinds = Ls.map(L => L.t);
    assert.ok(kinds.indexOf('burst') < kinds.indexOf('cutout'), 'the rays first, then HIM over them');
    const B = Ls.find(L => L.t === 'burst'), O = Ls.find(L => L.t === 'plate'), G = Ls.find(L => L.t === 'glints');
    assert.ok(kinds.indexOf('plate') > kinds.indexOf('cutout'), 'the outline over him');
    assert.equal(O.period, B.period); assert.equal(O.phase || 0, B.phase || 0);   // (in time with the sunburst)
    assert.ok(G.step * (G.pts.length - 1) + G.dur < G.period && G.step >= G.dur * 0.5, 'one after another, never all at once');
    assert.ok(B.beam && B.beam.period <= 8, 'a bright ray sweeping across every few seconds');
  }
  for (const f of ['zark', 'zark-strip', 'zark-man', 'zark-strip-man', 'zark-line', 'zark-strip-line', 'paidpooper', 'paidpooper-strip', 'paidpooper-uv', 'paidpooper-strip-uv'])
    assert.ok(existsSync(new URL(`../assets/vault/gift/${f}.webp`, import.meta.url)), `${f}.webp baked`);
});

test('THE TWO GIFTS — gift rules: 1 OF 1, given only in /admin → GIFTS, no founding-member foil; the stills baked; the full show in the vault speed check', async () => {
  const G = await import('../js/core/gift-cards.js'), D = await import('../js/core/dev-cards.js');
  for (const id of ['card-gift-paidpooper', 'card-gift-zark']) {
    assert.ok(G.isGiftable(id) && D.isOneOfOne(id) && !D.isDevCard(id));
    assert.match(read('js/vault/stills.js'), new RegExp(`'${id}': '[lw]f'`));   // (ZARK: per width — his cut-out lays out by the width, BUZZED's way)
    assert.match(read('tests/integration/harbor-e2e/vault.mjs'), new RegExp(`'${id}'`));
  }
  assert.match(read('js/vault/full.js'), /foilOf/);
});

// THE INBOX (Dec 10 8:03 pm) — "· FRIEND" gone from every slim card (the owner: it wasted the plate; the lists have FRIENDS ONLY)
test('no slim card says FRIEND: the level line is LV n (+ a past champion\'s crown, CHAMPION, HOST) — the class + its CSS gone', () => {
  const strip = read('js/vault/strip.js'), css = read('css/vault.css');
  assert.doesNotMatch(strip, /'FRIEND'|vl-friend|vl-has-friend/);
  assert.match(strip, /h\('small\.vl-lv', champ \? \[h\('span\.vl-ch-w', 'CHAMPION'\), ` · LV \$\{lv\}\$\{host \? ' · HOST' : ''\}`\] : \[`LV \$\{lv\}`, crowns \? crownMark\(crowns\) : null, host \? ' · HOST' : null\]\)/);
  assert.doesNotMatch(css, /\.vl-friend|\.vl-has-friend/);
});

// THE INBOX (Dec 10 8:08 pm) — NO QUARTER + THE REAPER get their own achievement icons (medal-only neon shapes, never a sign-up avatar)
test('NO QUARTER = a cracked skull in toxic green, THE REAPER = a hooded figure + the scythe in moonlight; medal-only (not sign-up avatars)', async () => {
  const src = read('js/vault/emblem-art.js');
  assert.match(src, /skull: \{ frame: null, cx: 24, cy: 24\.5, is: 38, hex: '#8cff3c',/);
  assert.match(src, /reaper: \{ frame: null, cx: 24, cy: 24, is: 40, hex: '#bfdcff',/);
  const { AVATARS } = await import('../js/config.js');
  assert.ok(!('skull' in AVATARS) && !('reaper' in AVATARS), 'never in the sign-up picker');
  const tr = read('js/progress/trophies.js');
  assert.match(tr, /const ICON = \{ 'no-quarter': 'skull', 'the-reaper': 'reaper',/);
  assert.match(tr, /MEDAL_ICONS\[ICON\[a\.id\]\] \? emblemEl\(\{ avatar: ICON\[a\.id\], hex: MEDAL_ICONS\[ICON\[a\.id\]\]\.hex, mode: 'quiet', size: 28 \}\)/, 'the ONE medal builder (the trophy case, the player page) — the legendary ring stays');
});
