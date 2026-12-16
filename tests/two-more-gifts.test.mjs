// THE TWO MORE GIFTS PASS (Dec 12 2026 — docs/harbor/passes/two-more-gifts.md): CLEVER GIRL + MISSING TIME (both for BILL) + PAID POOPER's v7 slim
// card, the pure halves:
//   - CLEVER GIRL: a lightning strike every 8–10 s, a split second each (most stroke twice), dark at the still / first-frame moment; the eye's glint
//     comes a beat AFTER each flash ("it just spotted you"); the fence sparks one at a time, on a wire, clear of the plate; rain in three sheets,
//     the near one heaviest, the slim card lighter;
//   - MISSING TIME: THE STARE every ~10 s (the cosmos dims, his eyes flare, a ring ripples out, then it settles — never at the still moment); the
//     stars fall IN toward his head and are never over the name plate or the foot (10 minutes walked); both eyes' galaxies turn in their own discs;
//   - PAID POOPER's v7 strip: no plate cap (DIMETIME's plate at its normal size), the face box + the bubbles re-pointed (the 10-minute face walk
//     lives in tests/two-gifts.test.mjs and reads the same spec).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const { GIFT_SPECS } = await import('../js/fx/gift-specs.js');
const P = await import('../js/fx/gift-paths.js');
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const layers = (id, strip) => (strip ? GIFT_SPECS[id].stripArt.layers : GIFT_SPECS[id].layers);
const layer = (id, t, strip) => layers(id, strip).find(L => L.t === t);
const CG = 'card-gift-clevergirl', MT = 'card-gift-missingtime';

test('CLEVER GIRL — a lightning strike every 8–10 s, a split second each (most stroke twice); dark at the still moment', () => {
  for (const strip of [false, true]) {
    const L = layer(CG, 'storm', strip).strike;
    assert.equal(P.flashAt(2.2, L), 0, 'no flash at the still / first-frame moment (2.2 s)');
    const starts = [];
    let prev = null, lit = 0, dbl = 0;
    for (let t = 0; t < 600; t += 0.005) {
      const s = P.strikeOf(t, L);
      if (s && (!prev || s.k !== prev.k)) starts.push(t);
      prev = s;
      if (P.flashAt(t, L) > 0.3) lit += 0.005;
    }
    for (let i = 1; i < starts.length; i++) {
      const gap = starts[i] - starts[i - 1];
      assert.ok(gap >= 7.99 && gap <= 10.01, `strikes 8–10 s apart (${gap.toFixed(2)} s)`);
    }
    assert.ok(starts.length >= 58 && starts.length <= 76, `about one every 9 s over 10 minutes (${starts.length})`);
    const per = lit / starts.length;
    assert.ok(per > 0.05 && per < 0.3, `a split second bright each (${per.toFixed(3)} s above 0.3)`);
    for (let k = 0; k < 40; k++) {   // (most strikes stroke twice: a dip, then a second flash)
      const t0 = starts[k]; let dip = false, again = false;
      for (let u = 0.04; u < 0.2; u += 0.002) { const v = P.flashAt(t0 + u, L); if (v < 0.4) dip = true; else if (dip && v > 0.6) again = true; }
      if (again) dbl++;
    }
    assert.ok(dbl >= 18 && dbl <= 38, `most strikes stroke twice (${dbl} of 40)`);
  }
});

test('CLEVER GIRL — the eye catches the light a beat AFTER each flash; the glow is soft between', () => {
  for (const strip of [false, true]) {
    const S = layer(CG, 'storm', strip).strike, E = layer(CG, 'eye', strip);
    assert.equal(P.glintAt(2.2, S), 0, 'no glint at the still moment');
    for (let k = 0; k < 20; k++) {
      let tFlash = null, tGlint = null, best = 0;
      const t0 = S.first + S.every * k - 1;
      for (let t = t0; t < t0 + 3; t += 0.005) {
        if (tFlash == null && P.flashAt(t, S) > 0.9) tFlash = t;
        const g = P.glintAt(t, S); if (g > best) { best = g; tGlint = t; }
      }
      assert.ok(tFlash != null && tGlint != null && best > 0.95, `strike ${k}: a flash, then a full glint`);
      assert.ok(tGlint - tFlash > 0.2 && tGlint - tFlash < 1, `strike ${k}: the glint peaks a beat after the flash (${(tGlint - tFlash).toFixed(2)} s)`);
    }
    assert.ok(E.a[1] <= 0.5, 'the eye glows SOFTLY between strikes');
  }
});

test('CLEVER GIRL — the fence sparks one at a time, on the wires, every few seconds; the full card only', () => {
  const L = layer(CG, 'spark'), seen = new Set();
  assert.ok(!layer(CG, 'spark', true), 'the slim card is the lighter cut: no sparks');
  let n = 0, prev = null;
  for (let t = 0; t < 300; t += 0.01) {
    const s = P.sparkAt(t, L);
    if (s && (!prev || s.k !== prev.k)) { n++; seen.add(String(s.p)); }
    prev = s;
  }
  assert.ok(n >= 300 / (L.every + L.jitter) && n <= 300 / (L.every - L.jitter / 2), `a spark every few seconds (${n} in 5 minutes)`);
  assert.ok(seen.size >= Math.min(4, L.pts.length), `at different wires (${seen.size} of ${L.pts.length})`);
  assert.ok(L.dur < L.every - L.jitter / 2, 'one at a time');
});

test('CLEVER GIRL — the rain: three sheets, the near one heaviest + fastest; the slim card two lighter ones; every layer the spec names is drawn', async () => {
  const F = layer(CG, 'rain'), S = layer(CG, 'rain', true);
  assert.equal(F.sheets.length, 3);
  const near = F.sheets[F.sheets.length - 1], far = F.sheets[0];
  assert.ok(near.w[0] > far.w[1] && near.v > far.v && near.len[0] > far.len[1], 'a little heavier in front');
  assert.ok(S.sheets.length < F.sheets.length, 'the slim card lighter');
  const src = read('js/fx/gift.js');
  for (const id of [CG, MT]) for (const strip of [false, true]) for (const L of layers(id, strip)) assert.match(src, new RegExp(`\\n  ${L.t}\\(c, L, M, t, s, Q, F\\)`), `${id}: the ${L.t} layer exists`);
  const order = layers(CG).map(L => L.t);
  assert.ok(order.indexOf('storm') < order.indexOf('eye') && order.indexOf('eye') < order.indexOf('rain'), 'the flash first, the eye over it, the rain in front');
});

test('MISSING TIME — THE STARE every ~10 s: the cosmos dims, his eyes flare, a ring ripples out, then it settles; never at the still moment', () => {
  for (const strip of [false, true]) {
    const L = layer(MT, 'stare', strip).stare;
    assert.equal(P.stareAt(2.2, L).dim, 0, 'calm at the still / first-frame moment');
    assert.ok(L.every >= 9 && L.every <= 11, 'every ~10 s');
    const k = 3, t0 = L.first + L.every * k;
    const at = u => P.stareAt(t0 + u, L);
    assert.ok(at(0.8).dim > 0.9, 'everything round him dims');
    assert.ok(at(1).flare > 0.9, 'his eyes flare bright');
    assert.ok(at(L.ringAt + 0.05).ring >= 0 && at(L.ringAt + L.ringDur * 0.9).ring > 0.85, 'a ring ripples out');
    assert.equal(at(L.settle + 0.1).dim, 0, 'then it settles');
    assert.equal(at(L.settle + 0.1).flare, 0);
    assert.ok(L.settle < L.every / 2, 'calm most of the time');
  }
});

test('MISSING TIME — the stars fall IN toward his head and never cross the name plate or the foot (10 minutes walked)', () => {
  const L = layer(MT, 'pull'), [cx, cy] = L.at, bad = [];
  let moving = 0, seen = 0;
  for (let t = 0; t < 600; t += 0.04) {
    const now = P.pullAt(L, t), later = P.pullAt(L, t + 0.04);
    now.forEach((p, i) => {
      if (p.a < 0.02) return;
      seen++;
      for (const [bx, by, bw, bh] of L.no) if (p.x > bx && p.x < bx + bw && p.y > by && p.y < by + bh) bad.push(`t ${t.toFixed(2)} star ${i} (${p.x.toFixed(0)}, ${p.y.toFixed(0)}) a ${p.a.toFixed(2)}`);
      const q = later[i], d0 = Math.hypot((p.x - cx) / (L.sx || 1), p.y - cy), d1 = Math.hypot((q.x - cx) / (L.sx || 1), q.y - cy);
      if (d1 < d0 || d1 > d0 + 200) moving++;   // (closer — or a new star taking its place far out)
    });
    if (bad.length > 5) break;
  }
  assert.deepEqual(bad.slice(0, 5), [], 'nothing over the plate or the foot');
  assert.ok(seen > 5000 && moving / seen > 0.99, `they fall in (${moving} of ${seen})`);
});

test('MISSING TIME — both eyes turn: a galaxy layer per eye (its own cut-out, its own tilted disc), the cosmos in two colour plates; the strip too', () => {
  for (const strip of [false, true]) {
    const G = layers(MT, strip).filter(L => L.t === 'galaxy');
    assert.equal(G.length, 2, 'two eyes');
    for (const g of G) {
      assert.ok(g.q > 0.2 && g.q < 1 && g.speed > 0 && g.speed < 0.6, 'a slow turn in its own disc');
      const [ex, ey, rx, ry] = g.eye;
      assert.ok(Math.abs(g.at[0] - ex) < rx && Math.abs(g.at[1] - ey) < ry, 'the galaxy inside its eye');
    }
    const V = layer(MT, 'veins', strip);
    assert.ok(V.m && V.c && V.m !== V.c && V.drift >= 12, 'the veins: two colour plates drifting slowly');
  }
  const kinds = layers(MT).map(L => L.t);
  assert.ok(kinds.indexOf('stare') < kinds.indexOf('galaxy'), 'the dimming veil UNDER his eyes (they flare over it)');
});

test('THE TWO MORE GIFTS — the art baked; gift rules (1 OF 1, giftable, no foil); stills per width; the full show in the vault speed check; the lab rows', async () => {
  for (const f of ['clevergirl', 'clevergirl-strip', 'clevergirl-flash', 'clevergirl-strip-flash', 'clevergirl-bolt', 'missingtime', 'missingtime-strip',
    'missingtime-veins-m', 'missingtime-veins-c', 'missingtime-strip-veins-m', 'missingtime-strip-veins-c', 'missingtime-gal-l', 'missingtime-gal-r',
    'missingtime-strip-gal-l', 'missingtime-strip-gal-r'])
    assert.ok(existsSync(new URL(`../assets/vault/gift/${f}.webp`, import.meta.url)), `${f}.webp baked`);
  const G = await import('../js/core/gift-cards.js'), D = await import('../js/core/dev-cards.js'), { LAB } = await import('../js/vault/catalog.js');
  for (const id of [CG, MT]) {
    assert.ok(G.isGiftable(id) && D.isOneOfOne(id) && !D.isDevCard(id));
    assert.match(read('js/vault/stills.js'), new RegExp(`'${id}': 'wf'`));
    assert.match(read('tests/integration/harbor-e2e/vault.mjs'), new RegExp(`'${id}'`));
    assert.ok(LAB.find(x => x.id === id) && LAB.find(x => x.id === `full-${id}`), 'strip + full card in the lab (NEW)');
  }
  // the site's code never carries the names (NAMES ONLY TO OWNERS — the server's)
  for (const f of ['js/fx/gift-specs.js', 'js/fx/gift.js', 'js/core/gift-cards.js', 'js/vault/catalog.js']) assert.doesNotMatch(read(f), /CLEVER GIRL|MISSING TIME/);
});

test('PAID POOPER v7 — no plate cap (DIMETIME\'s plate at its normal size), its face box clear of the gem, the bubbles + the drips re-pointed', async () => {
  const S = GIFT_SPECS['card-gift-paidpooper'].stripArt, { ROOM, HERO, GEM_BOX } = await import('../js/vault/hero.js');
  assert.equal(S.room, undefined, 'no ROOM cap');
  assert.equal(ROOM['card-gift-paidpooper'], undefined);
  const [x, , w] = HERO['card-gift-paidpooper'][0];
  assert.ok(x >= 0.7 && x + w <= GEM_BOX[0], `his face right of the graffiti, left of the gem (${x.toFixed(3)} → ${(x + w).toFixed(3)})`);
  const B = S.layers.find(L => L.t === 'bubbles'), Pn = S.layers.find(L => L.t === 'paint');
  for (const ln of B.lanes) assert.ok(ln.x[0] >= 700, 'every lane right of the plate\'s side of the stall');
  for (const [px] of Pn.pts) assert.ok(px >= 733 && px <= 916, 'the drips at DIME / WAS / HERE\'s feet (57–72 % across)');
  assert.match(read('scripts/build-two-gifts-art.py'), /stall-graffiti-strip-v7\.png/);
});

// GROUP 4 — the two inbox entries THE STALL FIX PASS left open (Dec 12 12:00 am + 12:27 am)
test('A GIFT IS OFFERED, NOT EQUIPPED: the GIFT TOOL grants + reveals, never wears it; the reveal offers EQUIP IT (the pink main) or KEEP MY CARD', () => {
  const g = read('api/_lib/gifts.js'), r = read('js/profile/gift-reveal.js');
  // (THE TRIM + GIFT PASS: the owner's EQUIP FOR THEM — giftEquipFor, his override — is the one writer; GIVE itself never wears it)
  const give = g.slice(g.indexOf('export async function giftGive'));
  assert.ok(give.length > 200); assert.doesNotMatch(give, /profiles\/\$\{pid\}\/cd/, 'giftGive never writes the worn card');
  assert.equal((g.match(/\[`profiles\/\$\{pid\}\/cd`\]: card/g) || []).length, 1, 'one writer: giftEquipFor');
  assert.ok(g.indexOf('export async function giftEquipFor') < g.indexOf('[`profiles/${pid}/cd`]: card') && g.indexOf('[`profiles/${pid}/cd`]: card') < g.indexOf('export async function giftShowAgain'));
  assert.match(g, /\[`pstats\/\$\{pid\}\/it\/\$\{card\}`\]: now/, 'it grants the card (owned)');
  // (THE TRIM + GIFT PASS — the owner's kid-simple words: WEAR IT IS EQUIP IT, LATER IS KEEP MY CARD)
  assert.match(r, /tubeButton\(worn \? 'EQUIPPED ✓' : 'WEAR IT', \{ kind: 'main'/, 'WEAR IT (= EQUIP IT) = the screen\'s one pink main (THE NEON TUBE)');
  assert.match(r, /api\('profile', \{ action: 'style', card: id \}\)/, 'EQUIP IT = the vault\'s own equip (style — the server checks ownership)');
  assert.match(r, /closeWord: worn \? \(more \? 'NEXT GIFT ›' : 'DONE'\) : 'LATER'/, 'LATER (= KEEP MY CARD) = the quiet close');
  assert.doesNotMatch(r, /cd: id \}/, 'closing never marks the card worn on the phone');
  assert.match(r, /'EQUIPPED ✓'/);
});

test('MEMBER Nº ON EVERY FULL CARD, ABOVE MEMBER SINCE: the full card + the plain card put the number first; every opener passes it', () => {
  const full = read('js/vault/full.js'), card = read('js/progress/card.js');
  const f0 = full.indexOf("h('small.vl-fc-no', 'MEMBER Nº')"), f1 = full.indexOf("h('small', 'MEMBER SINCE')");
  assert.ok(f0 > 0 && f1 > f0, 'the full card: MEMBER Nº, then MEMBER SINCE (after the rank)');
  const c0 = card.indexOf("h('small.pg-card-no', 'MEMBER Nº')"), c1 = card.indexOf("h('small', 'MEMBER SINCE')");
  assert.ok(c0 > 0 && c1 > c0, 'the plain card the same');
  assert.match(read('js/profile/player-page.js'), /no: memberLabel\(c\.mn\)/, 'THE PLAYER PAGE (THE BOARD / SCORES / friends) — DIMETIME\'s card had none');
  assert.doesNotMatch(read('js/profile/player-page.js'), /\.pg-card-no'\)\.forEach\(n => n\.remove\(\)\)/, 'the page no longer strips it');
  assert.match(read('api/_lib/player.js'), /const mn = p\.mn \|\| await memberNo\(pid, now\)/, 'the server sends it (a missing one assigned by the existing rule)');
  assert.match(read('js/ui/final.js'), /no: Mb\.memberLabel\(pub\.mn\)/, 'the podium');
  for (const f of ['js/profile/gift-reveal.js', 'js/profile/friends-ui.js', 'js/screens/room-city.js', 'js/screens/profile.js', 'js/vault/dress.js'])
    assert.match(read(f), /no: memberLabel\((p|pub)\.mn\)/, `${f} passes the number`);
});
