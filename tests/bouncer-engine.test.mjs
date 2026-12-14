// THE BOUNCER B1 — THE ENGINE (js/games/bouncer/ tuning.js · night.js · engine.js · bot.js — docs/bouncer.md "THE ENGINE"): THE LINT
// (pure, integers only), the night = f(seed), THE SCHEDULE's layers, THE LINE, the door's verdict (VIP over every rule, BANNED + decoys,
// pairs), every house rule, the step (the call, the buzzer, TOO SLOW, the flicker, the streak's cap, the curve), THE MATCH CLOCK,
// replay = live, the refused logs. B2a: THE BAN TABLE (a body never wears what it bans) + the street's texture. The sweep over many seeds: tests/bouncer-seeds.test.mjs. The lab page: tests/bouncer-lab.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TUNE, TIER_AT, PROPS, SLOT_MASK, FAMILIES, HOUSES, CLASH, TRAITS, WEATHERS, TEXTURE, BODIES, BAN, BAN_T, LOG_V, CEILING_TICKS, MAX_CALLS, IN_NONE, IN_AWAY, IN_LET,
  SL_HEAD, SL_TORSO, SL_BIG, SL_SMALL, SL_SHOULDER, SL_WRIST, P_CAP, P_COWBOY, P_PHONES, P_SHADES, P_VIP, P_GREEN, P_TICKET, P_LEATHER, P_PARROT,
  H_PLAIN, H_PAIRS, H_DOUBLE, H_SAME, H_DARK, H_FLIP, H_VIP, H_DECOY, TA_HAIR, TA_FACE, TA_NECK, TRAIT_KEYS, WIDE, PAIR_WIDE } from '../js/games/bouncer/tuning.js';
import { createNight, resetNight, ensureLine, ensureSched, changeAt, darkAt, verdict, whyOf, passes, mainItem, banMatch, housesFor, ruleWords,
  ruleOf, ruleA, ruleAW, ruleB, ruleBW, ruleSame, ruleTerms, traitOf, traitBits, fitBody, R_SAME, LN, LM, K_SIMPLE, K_FLIP, K_COMBI, K_CFLIP, K_SAME,
  F_PAIR, F_VIP_A, F_VIP_B, F_BAN_M, F_BAN_SH, F_DECOY_A, F_DECOY_B, WHY_PASS, WHY_BREAK, WHY_VIP, WHY_BANNED, WHY_PAIR, explain, WHAT } from '../js/games/bouncer/night.js';
import { createRun, resetRun, step, tick, replay, resultOf, logOf, isOver, canCall, tuneOf, tierOf, walkOf, winOf, multOf, progressOf, packLog, unpackLog,
  MODE_CLOCK, MODE_COUNT, PH_INTRO, PH_WALK, PH_WAIT, PH_BUZZ, PH_FLICK, PH_OVER, EV_RIGHT, EV_WRONG, EV_SLOW, EV_NEXT, EV_FLICK, EV_RULE, EV_OVER,
  END_STRIKES, END_CEILING } from '../js/games/bouncer/engine.js';
import { createBot, resetBot, botInput, SKILLS, SKILL_IDS, MACHINE } from '../js/games/bouncer/bot.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const code = f => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const BN = 'js/games/bouncer/';
const seedOf = n => (Math.imul(n + 1, 2654435761) ^ 0xb0c5) >>> 0;
const bits = n => { let c = 0; for (; n; n &= n - 1) c++; return c; };
/** the right call for the party at the front */
const right = R => (verdict(R.N, R.i, R.rule) ? IN_LET : IN_AWAY);
const wrong = R => (verdict(R.N, R.i, R.rule) ? IN_AWAY : IN_LET);
/** run the intro, then tick until the door takes a call */
const toCall = R => { let g = 0; while (!canCall(R) && !isOver(R) && g++ < 2000) tick(R, IN_NONE); return R; };

test('THE LINT: tuning · night · engine · bot are PURE + INTEGERS ONLY — no DOM, no clock, no fraction, no dice but the seed\'s', () => {
  for (const f of ['tuning.js', 'night.js', 'engine.js', 'bot.js']) {
    const src = code(BN + f);
    assert.doesNotMatch(src, /Math\.(random|sin|cos|tan|sqrt|pow|exp|log|atan|hypot|round|fround)\b/, `${f}: no float maths, no Math.random`);
    assert.doesNotMatch(src, /\bDate\b|performance\.|requestAnimationFrame|setTimeout|setInterval|document\.|window\.|navigator\.|localStorage|fetch\(/, `${f}: no clock, no DOM, no network`);
    assert.doesNotMatch(src, /\d\.\d/, `${f}: no decimal number`);
    assert.doesNotMatch(src, /[^*]\*\*[^*]|parseFloat|toFixed/, `${f}: no power, no float text`);
    const imports = [...src.matchAll(/from\s+'([^']+)'/g)].map(m => m[1]);
    for (const i of imports) assert.ok(['./tuning.js', './night.js', './engine.js', '../lightsout/rng.js'].includes(i), `${f} imports ${i}`);
  }
  // the dice are the project's integer ones (xorshift32 — shifts + xors: exact in every JavaScript engine)
  const dice = code('js/games/lightsout/rng.js');
  assert.match(dice, /x \^= x << 13; x \^= x >>> 17; x \^= x << 5;/);
  // every number of THE TUNING TABLE is a whole one
  for (const [k, v] of Object.entries(TUNE)) assert.ok(Number.isInteger(v) && v >= 0, `TUNE.${k}`);
  assert.ok(Object.isFrozen(TUNE) && Object.isFrozen(PROPS) && Object.isFrozen(FAMILIES) && Object.isFrozen(HOUSES));
});

test('THE TABLES: 21 props, one slot each; four families (main = ONE slot, side = another); the house rules; THE COMPATIBILITY TABLE', () => {
  assert.equal(PROPS.length, 21);
  assert.deepEqual(PROPS.map(p => p.id), ['cap', 'cowboy', 'headphones', 'sunglasses', 'leather', 'hoodie', 'hawaiian', 'tracksuit', 'umbrella', 'skateboard', 'balloon',
    'boombox', 'glow', 'phone', 'ticket', 'parrot', 'green', 'pink', 'blue', 'orange', 'vip']);
  assert.equal(SLOT_MASK.reduce((a, m) => a + bits(m), 0), 21, 'every prop in exactly one slot');
  assert.equal(PROPS[P_SHADES].many, 'SUNGLASSES', 'always called "sunglasses"');
  assert.deepEqual(['green', 'pink', 'blue', 'orange'].map(c => PROPS.find(p => p.id === c).cuff), ['dotted', 'striped', 'checked', 'plain'], 'each wristband colour has its own MARK (B2a-FIX 1: printed on the band — studs read as a spiked bracelet, a toothed rim as a poker chip)');
  assert.deepEqual(FAMILIES.map(f => f.id), ['head', 'hands', 'jacket', 'wrist']);
  for (const F of FAMILIES) {
    assert.ok(F.main.length >= 3 && F.main.every(p => PROPS[p].slot === F.slot), `${F.id}: main = one slot`);
    assert.ok(F.side.length >= 1 && F.side.every(p => PROPS[p].slot !== F.slot && PROPS[p].slot === PROPS[F.side[0]].slot), `${F.id}: side = another slot`);
    assert.ok(!F.main.includes(P_VIP) && !F.side.includes(P_VIP), 'the VIP band is never a rule');
  }
  assert.deepEqual(HOUSES.map(h => h.name), ['NO HOUSE RULE', 'PAIRS ALL NIGHT', 'DOUBLE TROUBLE', 'SAME AS LAST', 'SIGN GOES DARK', 'EARLY FLIP', 'VIP RUSH', 'DECOY NIGHT']);
  assert.ok(!HOUSES.some(h => /OPPOSITE|ONE STRIKE|FAKE/.test(h.name)), 'the cut ones stay cut');
  assert.deepEqual(CLASH, { head: [], hands: [H_PAIRS], jacket: [], wrist: [H_VIP] });
  assert.deepEqual(housesFor(1), [H_DOUBLE, H_SAME, H_DARK, H_FLIP, H_VIP, H_DECOY]);
  assert.ok(!housesFor(0, tuneOf({ banned: 0 })).includes(H_DECOY), 'DECOY NIGHT only when BANNED is in play');
  assert.deepEqual(WEATHERS, ['DRIZZLE', 'DOWNPOUR', 'FOG', 'AFTER THE RAIN']);
  // (B2a-FIX 1 — the owner: real-size traits that read at a glance. No face paint, no pigtails, no gold chain.)
  assert.deepEqual(TRAITS, [['MOHAWK', 'BANDANA'], ['ROUND GLASSES', 'MOUSTACHE'], ['SCARF', 'BOW TIE']], 'SIX traits, two an area (the afro + the big beard were built, reviewed and not shipped)');
  assert.deepEqual(TRAIT_KEYS, ['mohawk', 'bandana', '', 'roundglasses', 'moustache', '', 'scarf', 'bowtie', '']);
  for (const p of PROPS) assert.ok(typeof p.one === 'string' && p.one.length >= 3 && !/S$/.test(p.one.replace(/HEADPHONES|SUNGLASSES|GLOW STICKS/, '')), `${p.id}: what ONE guest has (${p.one})`);
});

test('THE NIGHT = f(seed): the same seed → the same night + the same line, from a fresh object or a used one; another seed → another', () => {
  const A = createNight(), B = createNight();
  const snap = N => { ensureLine(N, 300); ensureSched(N, 600); return JSON.stringify([N.weather, N.family, N.house, N.nban, [...N.banT], [...N.banL], [...N.banAt], N.winK, N.win0,
    [...N.sAt.subarray(0, 60)], [...N.sRule.subarray(0, 60)], [...N.sLen.subarray(0, 60)], [...N.sDark.subarray(0, 60)]]); };
  const line = N => { const out = []; resetNight(N, N.seed, N.T, { take: N.take }); for (let i = 0; i < 300; i++) { ensureLine(N, i); const m = i & LM; out.push(N.gP0[m], N.gT0[m], N.gL0[m], N.gP1[m], N.gT1[m], N.gL1[m], N.gF[m]); } return out.join(','); };
  const seen = new Set();
  for (let s = 0; s < 40; s++) {
    const seed = seedOf(s);
    resetNight(A, seed); resetNight(B, seedOf(s + 77)); ensureLine(B, 120); resetNight(B, seed);
    assert.equal(snap(A), snap(B), `seed ${seed}: the night`);
    assert.equal(line(A), line(B), `seed ${seed}: the line`);
    seen.add(snap(A));
  }
  assert.equal(seen.size, 40, 'forty seeds, forty nights');
  // another TAKE: the same night (weather, family, house rule, troublemaker), another line
  resetNight(A, 4242); resetNight(B, 4242, TUNE, { take: 1 });
  assert.deepEqual([A.weather, A.family, A.house, [...A.banT], [...A.banL]], [B.weather, B.family, B.house, [...B.banT], [...B.banL]]);
  assert.notEqual(line(A), line(B));
});

test('THE NIGHT\'S PICKS: every weather / family / house rule comes up; never a clash; the troublemaker = ONE trait in each of TWO areas, never hidden by tonight\'s hats', () => {
  const N = createNight(), w = new Set(), f = new Set(), h = new Set();
  for (let s = 0; s < 3000; s++) {
    resetNight(N, seedOf(s));
    w.add(N.weather); f.add(N.family); h.add(N.house);
    assert.ok(N.house >= 1 && N.house < HOUSES.length, 'every day has ONE house rule (never the plain night)');
    assert.ok(!CLASH[FAMILIES[N.family].id].includes(N.house), 'THE COMPATIBILITY TABLE'); assert.equal(N.clash, 0);
    assert.equal(N.nban, N.house === H_DOUBLE ? 2 : 1);
    for (let k = 0; k < N.nban; k++) {
      const t = N.banT[k], areas = [0, 1, 2].filter(a => traitOf(t, a));
      assert.equal(areas.length, 2, 'two traits, two different body areas');
      if (FAMILIES[N.family].slot === SL_HEAD) { assert.equal(traitOf(t, TA_HAIR), 0, 'HEADWEAR NIGHT: no hair trait (the hats stay free)'); assert.notEqual(traitOf(t, TA_FACE), 1, '… and no round glasses'); }
      assert.ok(N.banAt[k * 2] >= TUNE.banFrom && N.banAt[k * 2] < TUNE.banFrom + TUNE.banSpan + 8, 'never before guest 15');
      assert.ok(N.banAt[k * 2 + 1] >= N.banAt[k * 2] + TUNE.banBack, 'the return: once, much later');
    }
    if (N.nban === 2) { assert.notEqual(N.banT[0], N.banT[1], 'two DIFFERENT troublemakers'); assert.equal(new Set(N.banAt).size, 4, 'never two at once'); }
    else assert.deepEqual([N.banAt[2], N.banAt[3]], [-1, -1]);
  }
  assert.equal(w.size, 4); assert.equal(f.size, 4); assert.equal(h.size, 7);
  // THE LAB's FORCE: obeyed, a clash marked
  resetNight(N, 5, TUNE, { family: 1, house: H_PAIRS }); assert.deepEqual([N.family, N.house, N.clash], [1, H_PAIRS, 1]);
  resetNight(N, 5, TUNE, { family: 3, house: H_PLAIN }); assert.deepEqual([N.family, N.house, N.clash], [3, H_PLAIN, 0]);
});

test('THE SCHEDULE: simple → flip → simple → … → combined; the first change at guest 6–8; gaps 8–14, late 5–9; never NOT-with-OR; what arrives when', () => {
  const N = createNight();
  let cflips = 0, darks = 0, combis = 0;
  for (let s = 0; s < 400; s++) {
    resetNight(N, seedOf(s), TUNE, { house: s % 2 ? H_PLAIN : -1 });
    ensureSched(N, 900);
    const F = FAMILIES[N.family], pool = [...F.main, ...F.side];
    assert.equal(N.sAt[0], 0);
    const first = N.sAt[1];
    if (N.house === H_FLIP) assert.ok(first >= 3 && first <= 4, 'EARLY FLIP: the first change at guest 3–4'); else assert.ok(first >= 6 && first <= 8, `the first change around guest 6–8 (${first})`);
    assert.equal(N.sKind[0], K_SIMPLE); assert.equal(N.sKind[1], K_FLIP);
    assert.equal(ruleA(N.sRule[1]), ruleA(N.sRule[0])); assert.equal(ruleAW(N.sRule[1]), ruleAW(N.sRule[0]) ^ 1, 'layer 2: the rule reverses');
    if (N.house !== H_SAME) { assert.equal(N.sKind[4], K_COMBI, 'layer 3 arrives at the fifth sign'); assert.ok(N.sAt[4] >= 27 && N.sAt[4] <= 50, `guest ${N.sAt[4]}`); }
    for (let c = 0; c < N.sn - 1; c++) {
      const r = N.sRule[c], len = N.sLen[c], kind = N.sKind[c];
      assert.equal(N.sAt[c + 1], N.sAt[c] + len);
      if (c > 0) { if (c >= TUNE.lateFull) assert.ok(len >= 5 && len <= 9, `late gaps 5–9 (${len})`); else assert.ok(len >= 5 && len <= 14, `gap ${len}`); if (c <= TUNE.lateFrom) assert.ok(len >= 8, `early gaps 8–14 (${len})`); }
      if (c > 0) assert.notEqual(r, N.sRule[c - 1], 'a change changes the rule');
      if (ruleSame(r)) { assert.equal(N.house, H_SAME, 'SAME AS LAST only on its night'); assert.equal(kind, K_SAME); assert.ok(c >= 3); assert.notEqual(N.sKind[c - 1], K_SAME); continue; }
      assert.ok(pool.includes(ruleA(r)), 'the rules read tonight\'s family');
      if (ruleB(r) >= 0) {
        combis++;
        assert.ok(pool.includes(ruleB(r))); assert.notEqual(PROPS[ruleA(r)].slot, PROPS[ruleB(r)].slot, 'a combined rule can be WORN (two slots)');
        assert.equal(ruleAW(r), 1, 'worded positively: the first one is always wanted');
        if (!ruleBW(r)) { cflips++; assert.ok(N.sAt[c] >= TUNE.cflipFrom || N.house === H_FLIP, 'a flip inside a combined rule: never before guest 100 (EARLY FLIP: its night)'); }
        assert.match(ruleWords(r), ruleBW(r) ? /^[A-Z ]+ \+ [A-Z ]+ GET IN$/ : /^[A-Z ]+ \+ NO [A-Z ]+$/);
      } else assert.match(ruleWords(r), /^(NO [A-Z ]+|[A-Z ]+ GET IN|[A-Z]+ WRISTBANDS ONLY)$/);
      assert.ok(ruleWords(r).split(' ').filter(wd => wd !== '+').length <= 5);
      const d = N.sDark[c];
      if (d) {
        darks++;
        assert.ok(N.house === H_DARK || N.sAt[c] >= TUNE.darkFrom, 'THE SIGN GOES DARK: late, or on its night');
        const off = d >> 8, dl = d & 255;
        assert.ok(off >= 2 && dl >= 2 && dl <= 5 && off + dl <= len - 1, 'a few guests, after the rule was read, lit again before the next change');
        assert.equal(darkAt(N, c, N.sAt[c] + off - 1), 0); assert.equal(darkAt(N, c, N.sAt[c] + off), 1); assert.equal(darkAt(N, c, N.sAt[c] + off + dl), 0);
      }
    }
    assert.equal(changeAt(N, 0), 0); assert.equal(changeAt(N, N.sAt[3]), 3); assert.equal(changeAt(N, N.sAt[3] - 1, 5), 2);
  }
  assert.ok(cflips > 100 && darks > 100 && combis > 1000, `${cflips} inside flips · ${darks} dark spells · ${combis} combined`);
  assert.equal(ruleWords(ruleOf(P_CAP, 1)), 'CAPS GET IN'); assert.equal(ruleWords(ruleOf(P_SHADES, 0)), 'NO SUNGLASSES'); assert.equal(ruleWords(ruleOf(P_GREEN, 1)), 'GREEN WRISTBANDS ONLY');
  assert.equal(ruleWords(ruleOf(P_CAP, 1, P_SHADES, 1)), 'CAPS + SUNGLASSES GET IN'); assert.equal(ruleWords(ruleOf(P_CAP, 1, P_SHADES, 0)), 'CAPS + NO SUNGLASSES'); assert.equal(ruleWords(R_SAME), 'SAME AS LAST GETS IN');
  assert.deepEqual([ruleTerms(ruleOf(P_CAP, 1)), ruleTerms(ruleOf(P_CAP, 1, P_SHADES, 1)), ruleTerms(R_SAME)], [1, 2, 1]);
});

test('THE LINE: one prop a slot; ~half pass; pairs from guest 30; the VIP breaks the rule; the troublemaker on their two visits; decoys wear ONE trait; nothing hidden', () => {
  const N = createNight();
  let singles = 0, pass = 0, pairs = 0, vips = 0, vipBreak = 0, decoys = 0, decoyPass = 0, bans = 0, banPass = 0, near = 0, fail2 = 0, n = 0;
  for (let s = 0; s < 300; s++) {
    resetNight(N, seedOf(s), TUNE, { house: H_PLAIN });
    let c = 0; const look = [];
    for (let i = 0; i < 260; i++) {
      ensureLine(N, i);
      c = changeAt(N, i, c);
      const m = i & LM, f = N.gF[m], rule = N.sRule[c], pair = (f & F_PAIR) !== 0, prev = i ? mainItem(N, N.gP0[(i - 1) & LM]) : -1;
      n++;
      for (let g = 0; g < (pair ? 2 : 1); g++) {
        const p = g ? N.gP1[m] : N.gP0[m], t = g ? N.gT1[m] : N.gT0[m];
        for (const sm of SLOT_MASK) assert.ok(bits(p & sm) <= 1, 'one prop a slot');
        if (traitOf(t, TA_HAIR)) assert.equal(p & ((1 << P_CAP) | (1 << P_COWBOY)), 0, 'a hair trait is never under a hat');
        if (traitOf(t, TA_FACE) === 1) assert.equal(p & (1 << P_SHADES), 0, 'round glasses are never under sunglasses');
        const vip = (f & (g ? F_VIP_B : F_VIP_A)) !== 0, decoy = (f & (g ? F_DECOY_B : F_DECOY_A)) !== 0, ban = g === 0 && (f & F_BAN_M) !== 0;
        assert.equal(vip, (p & (1 << P_VIP)) !== 0, 'a VIP wears the gold band — and only a VIP');
        const hit = banMatch(N, 0, t);
        assert.equal(hit, ban ? 2 : decoy ? 1 : 0, 'both traits = the troublemaker · ONE = a decoy · a guest of the line never wears a banned trait by accident');
        const ok = passes(N, rule, p, prev);
        if (vip) { assert.ok(i >= TUNE.vipFrom); if (pair) assert.ok(i >= TUNE.vipPairFrom, 'a VIP inside a pair: a late novelty'); else { vips++; if (!ok) vipBreak++; } }
        else if (decoy) { if (!pair) { decoys++; if (ok) decoyPass++; } }
        else if (ban) { bans++; if (ok) banPass++; }
        else if (!pair) {
          singles++; if (ok) pass++;
          if (!ok && ruleB(rule) >= 0 && !ruleSame(rule)) { fail2++; if ((((p >> ruleA(rule)) & 1) === ruleAW(rule)) !== (((p >> ruleB(rule)) & 1) === ruleBW(rule))) near++; }
        }
      }
      if (pair) { pairs++; assert.ok(i >= TUNE.pairsFrom, 'layer 4: pairs never before guest 30 on a plain night'); assert.equal(f & F_BAN_M, 0, 'the troublemaker comes alone'); }
      if (f & F_BAN_M) { assert.ok(i === N.banAt[0] || i === N.banAt[1]); look.push(N.gL0[m], N.gT0[m]); }
      else assert.ok(i !== N.banAt[0] && i !== N.banAt[1]);
    }
    assert.equal(look.length, 4, 'two visits in 260 guests'); assert.deepEqual(look.slice(0, 2), look.slice(2), 'the same body + the same two traits: ONLY THE JACKET CHANGES');
  }
  const pc = (a, b) => Math.round(a * 100 / b);
  assert.ok(pc(pass, singles) >= 46 && pc(pass, singles) <= 54, `a single passes the rule ${pc(pass, singles)} % of the time`);
  assert.ok(pc(vipBreak, vips) >= 62 && pc(vipBreak, vips) <= 78, `a VIP breaks the rule ${pc(vipBreak, vips)} %`);
  assert.ok(pc(decoyPass, decoys) >= 57 && pc(decoyPass, decoys) <= 73, `a decoy passes the rule ${pc(decoyPass, decoys)} %`);
  assert.ok(pc(banPass, bans) >= 85, `the troublemaker matches the rule ${pc(banPass, bans)} % — and is turned away all the same`);
  assert.ok(pc(near, fail2) >= 62 && pc(near, fail2) <= 78, `a guest who fails a combined rule wears ONE of the two ${pc(near, fail2)} %`);
  assert.ok(pc(vips, n) >= 3 && pc(vips, n) <= 7 && pc(decoys, n) >= 3 && pc(decoys, n) <= 7, `VIPs ${pc(vips, n)} % · decoys ${pc(decoys, n)} %`);
  // (B2a-FIX 1: HANDS NIGHT — one night in four — has no pairs: 22 % of the guests past 30 on the other three)
  assert.ok(pc(pairs, n) >= 13 && pc(pairs, n) <= 20, `pairs ${pc(pairs, n)} % of 260 guests`);
});

test('THE VERDICT: the rule · VIP over EVERY rule · BANNED always out (even matching) · a decoy by the NORMAL rule · a pair needs BOTH', () => {
  const N = createNight();
  for (let fam = 0; fam < FAMILIES.length; fam++) {
    resetNight(N, 9, TUNE, { family: fam, house: H_PLAIN });
    const F = FAMILIES[fam], rules = [];
    for (const a of [...F.main, ...F.side]) rules.push(ruleOf(a, 1), ruleOf(a, 0));
    for (const a of F.main) for (const b of F.side) rules.push(ruleOf(a, 1, b, 1), ruleOf(a, 1, b, 0), ruleOf(b, 1, a, 0));
    rules.push(R_SAME);
    const set = (i, p0, f = 0, p1 = 0, t0 = 0) => { N.gP0[i] = p0; N.gP1[i] = p1; N.gF[i] = f; N.gT0[i] = t0; N.gT1[i] = 0; };
    for (const r of rules) {
      const a = ruleA(r), b = ruleB(r);
      // a guest who passes · one who breaks it
      const good = ruleSame(r) ? 1 << F.main[0] : ((ruleAW(r) ? 1 << a : 0) | (b >= 0 && ruleBW(r) ? 1 << b : 0));
      const bad = ruleSame(r) ? 1 << F.main[1] : (ruleAW(r) ? (b >= 0 && ruleBW(r) ? 1 << b : 0) : 1 << a);
      set(0, 1 << F.main[0]);   // "the last guest" (SAME AS LAST)
      set(1, good); assert.equal(verdict(N, 1, r), 1, `${ruleWords(r)}: passes`); assert.equal(whyOf(), WHY_PASS);
      set(1, bad); assert.equal(verdict(N, 1, r), 0, `${ruleWords(r)}: breaks it`); assert.equal(whyOf(), WHY_BREAK);
      // VIP: the gold star gets in whatever the rule
      set(1, (bad & ~SLOT_MASK[SL_WRIST]) | (1 << P_VIP), F_VIP_A); assert.equal(verdict(N, 1, r), 1, `${ruleWords(r)}: a VIP always gets in`); assert.equal(whyOf(), WHY_VIP);
      // BANNED: turned away always — even when they match the rule
      set(1, good, 1 << F_BAN_SH, 0, N.banT[0]); assert.equal(verdict(N, 1, r), 0, `${ruleWords(r)}: the troublemaker is out even matching`); assert.equal(whyOf(), WHY_BANNED);
      // a DECOY (ONE trait): tonight's NORMAL rule
      const one = N.banT[0] & (traitOf(N.banT[0], 0) ? 3 : 3 << 2);
      set(1, good, F_DECOY_A, 0, one); assert.equal(verdict(N, 1, r), 1, 'a decoy who passes gets in'); set(1, bad, F_DECOY_A, 0, one); assert.equal(verdict(N, 1, r), 0);
      // a PAIR: LET IN only if BOTH pass
      set(1, good, F_PAIR, good); assert.equal(verdict(N, 1, r), 1); assert.equal(whyOf(), WHY_PASS);
      set(1, good, F_PAIR, bad); assert.equal(verdict(N, 1, r), 0); assert.equal(whyOf(), WHY_PAIR);
      set(1, bad, F_PAIR, good); assert.equal(verdict(N, 1, r), 0); assert.equal(whyOf(), WHY_PAIR);
      set(1, bad, F_PAIR, bad); assert.equal(verdict(N, 1, r), 0); assert.equal(whyOf(), WHY_BREAK);
      // … a VIP among them: the star covers the VIP, never the friend
      set(1, (bad & ~SLOT_MASK[SL_WRIST]) | (1 << P_VIP), F_PAIR | F_VIP_A, good); assert.equal(verdict(N, 1, r), 1); assert.equal(whyOf(), WHY_VIP);
      set(1, (bad & ~SLOT_MASK[SL_WRIST]) | (1 << P_VIP), F_PAIR | F_VIP_A, bad); assert.equal(verdict(N, 1, r), 0); assert.equal(whyOf(), WHY_PAIR);
    }
  }
  // SAME AS LAST: nothing to match (the last guest wore none of tonight's props) = out
  resetNight(N, 9, TUNE, { family: 0, house: H_PLAIN });
  N.gP0[0] = 1 << P_LEATHER; N.gF[0] = 0; N.gP0[1] = 1 << P_CAP; N.gF[1] = 0;
  assert.equal(verdict(N, 1, R_SAME), 0); assert.equal(passes(N, R_SAME, 1 << P_CAP, P_CAP), 1); assert.equal(passes(N, R_SAME, 1 << P_COWBOY, P_CAP), 0);
});

test('EVERY HOUSE RULE does what its name says (forced on the same seeds)', () => {
  const N = createNight();
  const count = (house, family = 0) => {
    const o = { pairs0: 0, pairs: 0, vips: 0, decoys: 0, n: 0, same: 0, dark: 0, early: 0, nban: 0, flips: 0, changes: 0 };
    for (let s = 0; s < 120; s++) {
      resetNight(N, seedOf(s), TUNE, { house, family });
      o.nban += N.nban; if (N.sAt[1] <= 4) o.early++;
      ensureSched(N, 400);
      for (let c = 0; N.sAt[c] < 400; c++) {
        o.changes++; if (N.sKind[c] === K_SAME) o.same++; if (N.sDark[c] && N.sAt[c] < TUNE.darkFrom) o.dark++;
        const r = N.sRule[c], p = c ? N.sRule[c - 1] : -1;   // a FLIP = the same prop(s) as the sign before, wanted the other way
        if (c && !ruleSame(r) && !ruleSame(p) && ruleA(r) === ruleA(p) && ruleB(r) === ruleB(p)) o.flips++;
      }
      for (let i = 0; i < 200; i++) {
        ensureLine(N, i); const f = N.gF[i & LM]; o.n++;
        if (f & F_PAIR) { o.pairs++; if (i < TUNE.pairsFrom) o.pairs0++; }
        if (f & (F_VIP_A | F_VIP_B)) o.vips++; if (f & (F_DECOY_A | F_DECOY_B)) o.decoys++;
      }
    }
    return o;
  };
  const plain = count(H_PLAIN), pairs = count(H_PAIRS), dbl = count(H_DOUBLE), same = count(H_SAME), dark = count(H_DARK), flip = count(H_FLIP), vip = count(H_VIP), decoy = count(H_DECOY);
  assert.equal(plain.pairs0, 0); assert.ok(pairs.pairs0 > 120 * 30 * 0.38, 'PAIRS ALL NIGHT: twos from the first guest'); assert.ok(pairs.pairs > plain.pairs * 1.8);
  assert.equal(plain.nban, 120); assert.equal(dbl.nban, 240, 'DOUBLE TROUBLE: two troublemakers');
  assert.equal(plain.same, 0); assert.ok(same.same > 120 * 5, 'SAME AS LAST: its signs come up');
  assert.equal(plain.dark, 0); assert.ok(dark.dark > 120 * 2, 'SIGN GOES DARK: from the second sign on');
  assert.equal(plain.early, 0); assert.equal(flip.early, 120, 'EARLY FLIP: the first flip at guest 3–4'); assert.ok(flip.flips * plain.changes > plain.flips * flip.changes * 1.8, `… and often (${flip.flips} of ${flip.changes} signs vs ${plain.flips} of ${plain.changes})`);
  assert.ok(vip.vips > plain.vips * 2.4, `VIP RUSH: ${vip.vips} vs ${plain.vips}`);
  assert.ok(decoy.decoys > plain.decoys * 2.4, `DECOY NIGHT: ${decoy.decoys} vs ${plain.decoys}`);
  // SAME AS LAST: no pair under its sign or right before it; the guest before always wears something to match
  for (let s = 0; s < 60; s++) {
    resetNight(N, seedOf(s), TUNE, { house: H_SAME, family: s % 4 });
    let c = 0;
    for (let i = 0; i < 300; i++) {
      ensureLine(N, i); c = changeAt(N, i, c);
      const next = changeAt(N, i + 1, c);
      if (ruleSame(N.sRule[c])) { assert.equal(N.gF[i & LM] & F_PAIR, 0); if (!(N.gF[i & LM] & F_VIP_A)) assert.ok(mainItem(N, N.gP0[i & LM]) >= 0, 'everyone under the sign wears one of tonight\'s main props'); }
      if (ruleSame(N.sRule[next]) && next !== c) { assert.equal(N.gF[i & LM] & F_PAIR, 0, '"the last guest" is ONE guest'); if (!(N.gF[i & LM] & F_VIP_A)) assert.ok(mainItem(N, N.gP0[i & LM]) >= 0, 'there is something to match'); }
    }
  }
});

test('THE CURVE: the tiers never stop; walk + window fall fast, then flatten — always above their floor (no wall); the lab\'s speed ×', () => {
  assert.deepEqual([0, 5, 6, 13, 14, 149, 150, 179, 180, 1500].map(g => tierOf(TUNE, g)), [1, 1, 2, 2, 3, 10, 11, 11, 12, 56]);
  assert.deepEqual(TIER_AT, [0, 6, 14, 24, 36, 50, 66, 84, 104, 126, 150]);
  const R = resetRun(createRun(), 7, { house: H_PLAIN });
  let lw = 1e9, lq = 1e9;
  const drop = [];
  for (let t = 1; t <= 400; t++) {
    const w = walkOf(R, t), q = winOf(R, t);
    assert.ok(w <= lw && q <= lq, 'it only gets faster');
    assert.ok(w >= TUNE.walkMin && q >= TUNE.winMin, `tier ${t}: never under the floor`);
    if (t === 1 || t === 5 || t === 10 || t === 20 || t === 40 || t === 400) drop.push(w + q);
    lw = w; lq = q;
  }
  assert.equal(walkOf(R, 1), TUNE.walk0); assert.equal(winOf(R, 1), R.N.win0);
  assert.ok(drop[0] - drop[1] > 4 * (drop[2] - drop[3]), `fast at first, flat at the top (${drop.join(' → ')})`);
  assert.ok(drop[5] >= TUNE.walkMin + TUNE.winMin && drop[5] <= TUNE.walkMin + TUNE.winMin + 3, 'the top flattens onto the floor, never through it');
  const F = resetRun(createRun(), 7, { house: H_PLAIN, T: tuneOf({ speedPct: 200 }) });
  assert.equal(walkOf(F, 1), Math.floor(TUNE.walk0 / 2)); assert.ok(winOf(F, 3) <= Math.ceil(winOf(R, 3) / 2));
  assert.deepEqual([0, 4, 5, 11, 12, 19, 20, 500].map(s => multOf(TUNE, s)), [1, 1, 2, 2, 3, 3, 4, 4], 'the streak: ×2 at 5 · ×3 at 12 · ×4 at 20 — THE CAP');
});

test('THE STEP: the intro takes no tap · THE LOCK · a right call scores + the next steps up · a wrong call = a strike + the buzzer · TOO SLOW · three strikes', () => {
  const R = createRun();
  resetRun(R, 11, { house: H_PLAIN });
  assert.equal(R.ph, PH_INTRO); assert.equal(R.phT, TUNE.intro);
  for (let k = 0; k < TUNE.intro - 1; k++) assert.equal(tick(R, IN_LET), 0, 'the troublemaker\'s 2 s: a tap does nothing');
  assert.equal(R.ph, PH_INTRO); tick(R, IN_NONE); assert.equal(R.ph, PH_WALK); assert.equal(R.t, TUNE.intro); assert.equal(R.ln, 0);
  // THE LOCK: a party can be called from `lock` ticks after stepping up — while still walking
  for (let k = 0; k < TUNE.lock; k++) { assert.equal(canCall(R), false); assert.equal(tick(R, right(R)), 0); }
  assert.equal(R.ph, PH_WALK, 'still walking up'); assert.equal(canCall(R), true);
  const g0 = R.i, side = right(R);
  assert.equal(tick(R, side), 1); assert.ok(R.ev & EV_RIGHT); assert.ok(R.ev & EV_NEXT);
  assert.equal(R.i, g0 + 1); assert.equal(R.n, 1); assert.equal(R.streak, 1); assert.equal(R.score, TUNE.base * 1 * 1); assert.equal(R.evPts, 10);
  assert.deepEqual(logOf(R), [g0, side, R.t], 'a call = guest index · side · tick');
  // a wrong call: a strike, the streak gone, the line pauses on the buzzer — no tap counts in it — then the NEXT party steps up
  toCall(R);
  const bad = wrong(R), sc = R.score;
  assert.equal(tick(R, bad), 1); assert.ok(R.ev & EV_WRONG); assert.equal(R.strikes, 1); assert.equal(R.streak, 0); assert.equal(R.score, sc); assert.equal(R.ph, PH_BUZZ); assert.equal(R.evOk, 0);
  const iBuzz = R.i;
  for (let k = 0; k < TUNE.buzz - 1; k++) { assert.equal(tick(R, IN_LET), 0); assert.equal(R.ph, PH_BUZZ); assert.equal(R.i, iBuzz, 'the missed guest stays up for the half second'); }
  tick(R, IN_NONE); assert.equal(R.ph, PH_WALK); assert.equal(R.i, iBuzz + 1);
  // TOO SLOW: the walk, then the whole window, then a strike
  const w = R.walk, q = R.win, t0 = R.t;
  for (let k = 0; k < w; k++) tick(R, IN_NONE);
  assert.equal(R.ph, PH_WAIT);
  for (let k = 0; k < q - 1; k++) { tick(R, IN_NONE); assert.equal(R.ph, PH_WAIT); }
  tick(R, IN_NONE); assert.ok(R.ev & EV_SLOW); assert.equal(R.strikes, 2); assert.equal(R.slows, 1); assert.equal(R.t - t0, w + q); assert.equal(R.ph, PH_BUZZ);
  assert.equal(R.ln, 2, 'TOO SLOW is no call: nothing in the log');
  // the third strike ends it — after its buzzer
  for (let k = 0; k < TUNE.buzz; k++) tick(R, IN_NONE);
  toCall(R); tick(R, wrong(R)); assert.equal(R.strikes, 3); assert.equal(isOver(R), false);
  for (let k = 0; k < TUNE.buzz; k++) tick(R, IN_NONE);
  assert.equal(R.ph, PH_OVER); assert.ok(R.ev & EV_OVER); assert.equal(R.cause, END_STRIKES);
  const r = resultOf(R);
  assert.deepEqual([r.strikes, r.rights, r.wrongs, r.slows, r.guests, r.lets + r.aways, r.endTick], [3, 1, 2, 1, 4, 3, R.t]);
  assert.equal(tick(R, IN_LET), 0, 'a run that is over takes nothing'); assert.equal(R.t, r.endTick);
});

test('THE SCORE: base × the speed tier × the streak (capped ×4) · the first right call under a new sign · a pair · the troublemaker', () => {
  const R = createRun();
  resetRun(R, 21, { house: H_PLAIN });
  let fresh = 0, pairs = 0, bans = 0, maxMult = 0;
  while (!isOver(R) && R.n < 220) {
    if (!canCall(R)) { tick(R, IN_NONE); continue; }
    const f = R.N.gF[R.i & LM], tier = R.tier, isFresh = R.fresh, streak = R.streak + 1, before = R.score;
    assert.equal(tier, tierOf(TUNE, R.i));
    tick(R, right(R));
    let want = TUNE.base * tier * multOf(TUNE, streak);
    if (f & F_PAIR) { want = Math.floor(want * TUNE.pairPts / 100); pairs++; }
    if (isFresh) { want += TUNE.base * tier * TUNE.freshX; fresh++; }
    if (f & F_BAN_M) { want += TUNE.base * tier * TUNE.banX; bans++; }
    assert.equal(R.score - before, want); assert.equal(R.evPts, want);
    maxMult = Math.max(maxMult, multOf(TUNE, streak));
  }
  assert.equal(R.strikes, 0); assert.equal(R.best, 220); assert.equal(maxMult, 4);
  assert.ok(fresh >= 15 && pairs >= 20 && bans === 2, `${fresh} new signs · ${pairs} pairs · ${bans} visits`);
  // a wrong call throws the new sign's bonus away
  resetRun(R, 21, { house: H_PLAIN });
  while (!R.fresh) tick(R, canCall(R) ? right(R) : IN_NONE);
  toCall(R); tick(R, wrong(R)); assert.equal(R.fresh, 0);
});

test('A RULE CHANGE: the sign flickers 0.5 s (no tap counts), THEN the new rule; the first guest under it waits longer; a NEW combined rule slows two guests', () => {
  const R = createRun();
  let slowed = 0;
  for (let s = 0; s < 30; s++) {
    resetRun(R, seedOf(s), { house: H_PLAIN });
    const N = R.N;
    let changes = 0;
    while (!isOver(R) && R.i < 70) {
      const before = R.rule, ci = R.ci;
      if (R.ph === PH_FLICK) {
        assert.equal(R.rule, N.sRule[ci], 'the old rule holds through the flicker');
        const left = R.phT, i = R.i;
        for (let k = 0; k < left - 1; k++) { assert.equal(tick(R, IN_LET), 0, 'no tap counts while the sign flickers'); assert.equal(R.ph, PH_FLICK); }
        tick(R, IN_NONE);
        assert.ok(R.ev & EV_RULE); assert.equal(R.ci, ci + 1); assert.equal(R.rule, N.sRule[ci + 1]); assert.notEqual(R.rule, before); assert.equal(R.i, i); assert.equal(R.fresh, 1);
        assert.equal(R.i, N.sAt[ci + 1], 'the daily: a change lands exactly as its guest steps up');
        const slow = ruleTerms(R.rule) === 2 && ruleTerms(before) !== 2;
        const q = Math.floor(winOf(R, R.tier) * (slow ? TUNE.slowPct : 100) / 100), pq = Math.floor(q * (N.gF[R.i & LM] & F_PAIR ? TUNE.pairWin : 100) / 100) + TUNE.freshAdd;
        assert.equal(R.win, pq, 'the new sign has to be read: a longer window');
        if (slow) { slowed++; assert.equal(R.slow, TUNE.slowN); assert.equal(R.walk, Math.floor(walkOf(R, R.tier) * TUNE.slowPct / 100)); }
        changes++;
        continue;
      }
      const was = R.ph;
      tick(R, canCall(R) ? right(R) : IN_NONE);
      if (R.ev & EV_FLICK) { assert.equal(R.ph, PH_FLICK); assert.equal(R.phT, TUNE.flick); assert.equal(R.back, was === PH_WAIT ? PH_WAIT : PH_WALK); }
    }
    assert.ok(changes >= 5, `${changes} changes by guest 70`);
  }
  assert.ok(slowed >= 20, `${slowed} new combined rules slowed the line`);
});

test('THE SIGN GOES DARK: the rule still counts (the dark is the sign\'s, never the rule\'s)', () => {
  const R = createRun();
  let dark = 0;
  for (let s = 0; s < 20; s++) {
    resetRun(R, seedOf(s), { house: H_DARK });
    while (!isOver(R) && R.i < 60) {
      if (canCall(R)) { tick(R, IN_NONE); if (R.dark) { dark++; assert.equal(darkAt(R.N, R.ci, R.i), 1); } tick(R, canCall(R) ? right(R) : IN_NONE); }
      else tick(R, IN_NONE);
    }
    assert.equal(R.strikes, 0, 'the right call under a dark sign is the rule\'s');
  }
  assert.ok(dark > 60, `${dark} calls from memory`);
});

test('THE MATCH CLOCK (B4): the SAME line for every phone; a rule change hits at the same TICK whatever each player\'s pace', () => {
  const A = createRun(), B = createRun(), conf = { mode: MODE_CLOCK, house: H_PLAIN };
  for (let s = 0; s < 12; s++) {
    const seed = seedOf(s);
    resetRun(A, seed, conf); resetRun(B, seed, conf);
    const at = [[], []], rules = [[], []];
    // A taps the moment it can; B waits 25 ticks a guest — both always right
    let waitB = 0;
    while (A.t < 60 * 100) {
      tick(A, canCall(A) ? right(A) : IN_NONE);
      if (A.ev & EV_RULE) { at[0].push(A.t); rules[0].push(A.rule); }
      let inp = IN_NONE; if (canCall(B) && ++waitB >= 25) { inp = right(B); waitB = 0; }
      tick(B, inp);
      if (B.ev & EV_RULE) { at[1].push(B.t); rules[1].push(B.rule); }
    }
    assert.ok(at[0].length >= 6); assert.deepEqual(rules[0], rules[1], 'the same signs');
    for (let k = 0; k < at[0].length; k++) {
      assert.ok(Math.abs(at[0][k] - at[1][k]) <= TUNE.buzz + TUNE.flick, 'the same moment');   // (neither made a mistake: the same tick)
      assert.equal(at[0][k], at[1][k]);
      assert.equal(at[0][k], (A.N.sAt[k + 1] - 0) * TUNE.clockPer + TUNE.flick, 'the schedule\'s guest × the clock\'s ticks a guest, + the flicker');
    }
    assert.ok(A.i > B.i + 20, 'each at their own pace'); assert.equal(A.strikes + B.strikes, 0);
    assert.equal(A.tier, B.tier, 'the speed tier is the clock\'s too'); assert.equal(progressOf(A), Math.floor(A.t / TUNE.clockPer));
    // the same line: party for party
    const C = resetRun(createRun(), seed, { house: H_PLAIN });
    resetRun(B, seed, conf); ensureLine(B.N, 40); ensureLine(C.N, 40);
    for (let i = 0; i < 40; i++) for (const k of ['gP0', 'gT0', 'gL0', 'gP1', 'gT1', 'gL1', 'gF']) assert.equal(C.N[k][i & LM], B.N[k][i & LM]);
  }
});

test('REPLAY = LIVE: every bot, the packed log too; the refused logs', () => {
  const R = createRun(), V = createRun(), B = createBot('decent', 1);
  for (let s = 0; s < 24; s++) {
    const seed = seedOf(s), skill = SKILL_IDS[s % SKILL_IDS.length], conf = { house: s % 3 ? -1 : s % 8, family: s % 3 ? -1 : s % 4, mode: s % 5 === 4 ? MODE_CLOCK : 0 };
    resetRun(R, seed, conf); B.S = SKILLS[skill]; resetBot(B, seed);
    while (!isOver(R)) tick(R, botInput(B, R));
    const r = resultOf(R), log = logOf(R);
    assert.equal(r.cause, END_STRIKES); assert.equal(r.strikes, 3); assert.equal(log.length, (r.rights + r.wrongs) * 3);
    const v = replay(seed, log, conf, V);
    assert.deepEqual(v, { ok: true, ...r }, `seed ${seed} ${skill}: replay = live`);
    const packed = packLog(log); assert.match(packed, /^(?:[LR][0-9a-z]+)+$/);
    const un = unpackLog(packed); assert.deepEqual(un.filter((_, k) => k % 3), log.filter((_, k) => k % 3));
    assert.deepEqual(replay(seed, un, conf, V), { ok: true, ...r }, 'the packed log replays the same');
    assert.notEqual(replay(seed ^ 1, log, conf, V).hash, r.hash, 'another seed is another run');
    // a run still going: stopped at a tick
    const half = Math.floor(r.endTick / 2), part = log.slice(0, log.findIndex((x, k) => k % 3 === 2 && x > half) - 2);
    const p = replay(seed, part, conf, V, half); assert.equal(p.ok, true); assert.equal(p.endTick, -1);
    if (s === 0) {
      assert.deepEqual(replay(seed, 'x', conf), { ok: false, why: 'log' }); assert.deepEqual(replay(seed, [1, 2], conf), { ok: false, why: 'log' });
      assert.deepEqual(replay(seed, [0, 1, 200.5], conf), { ok: false, why: 'log' });
      assert.deepEqual(replay(seed, [0, 3, 200], conf), { ok: false, why: 'side' }); assert.deepEqual(replay(seed, [0, 0, 200], conf), { ok: false, why: 'side' });
      assert.deepEqual(replay(seed, [0, 1, 300, 1, 1, 300], conf), { ok: false, why: 'order' }); assert.deepEqual(replay(seed, [0, 1, CEILING_TICKS], conf), { ok: false, why: 'order' });
      assert.deepEqual(replay(seed, [0, 1, 5], conf), { ok: false, why: 'dead' }, 'a call in the intro');
      assert.deepEqual(replay(seed, [0, 1, TUNE.intro + 2], conf), { ok: false, why: 'dead' }, 'a call inside THE LOCK');
      const bad = log.slice(); bad[0] += 1; assert.deepEqual(replay(seed, bad, conf), { ok: false, why: 'guest' }, 'a call that names another guest');
      assert.deepEqual(replay(seed, [...log, 9999, 1, r.endTick + 50], conf), { ok: false, why: 'after' }, 'a call after the end');
      assert.deepEqual(replay(seed, new Array((MAX_CALLS + 1) * 3).fill(1), conf), { ok: false, why: 'long' });
      assert.equal(unpackLog('L5x!'), null); assert.equal(unpackLog(5), null); assert.deepEqual(unpackLog(''), []);
    }
  }
  // the conf is part of the run: another table judges another run
  resetRun(R, 99, {}); resetBot(B, 99); while (!isOver(R)) tick(R, botInput(B, R));
  const r = resultOf(R), other = replay(99, logOf(R), { T: tuneOf({ base: 20 }) });
  assert.ok(!other.ok || other.score !== r.score);
  assert.equal(tuneOf({ base: 20, nope: 5, lock: 2.5, buzz: -1 }).base, 20); assert.equal(tuneOf({ lock: 2.5 }).lock, TUNE.lock); assert.equal(tuneOf({ buzz: -1 }).buzz, TUNE.buzz);
});

test('THE BOTS: a human\'s limits, in order — and THE MACHINE (a perfect reader) is never out: the curve has no wall', () => {
  const R = createRun(), med = {};
  for (const k of SKILL_IDS) {
    const B = createBot(k, 1), g = [];
    for (let s = 0; s < 60; s++) { resetRun(R, seedOf(s), {}); resetBot(B, seedOf(s)); while (!isOver(R)) tick(R, botInput(B, R)); g.push(R.n); }
    g.sort((a, b) => a - b); med[k] = g[30];
  }
  assert.ok(med.ace > med.sharp * 1.6 && med.sharp > med.decent * 1.6 && med.decent > med.casual * 1.25 && med.casual > med.rookie * 1.15, `good players are out at clearly DIFFERENT guest counts: ${JSON.stringify(med)}`);
  for (const k of SKILL_IDS) { const S = SKILLS[k]; assert.ok(S.gap >= 8, 'a thumb\'s tap-rate limit'); assert.ok(S.rt >= 30, 'a human\'s reaction: never under half a second'); assert.ok(S.err >= 1 && S.mem < 100); }
  const M = createBot('machine', 1); assert.equal(M.S, MACHINE);
  resetRun(R, seedOf(3), {}); resetBot(M, 3);
  while (!isOver(R)) tick(R, botInput(M, R));
  assert.equal(R.cause, END_CEILING, 'the hidden 30:00'); assert.equal(R.t, CEILING_TICKS); assert.equal(R.strikes, 0); assert.ok(R.n > 3000 && R.tier > 100);
});

test('ZERO GARBAGE in the engine\'s state: typed rings, a fixed log; nothing in a tick allocates an array or an object', () => {
  const R = createRun(), keys = Object.keys(R).length, nkeys = Object.keys(R.N).length;
  resetRun(R, 5, {}); const B = createBot('sharp', 5);
  const log = R.log, ring = R.N.gP0, sched = R.N.sAt;
  while (!isOver(R)) tick(R, botInput(B, R));
  assert.equal(Object.keys(R).length, keys); assert.equal(Object.keys(R.N).length, nkeys);
  assert.equal(R.log, log); assert.equal(R.N.gP0, ring); assert.equal(R.N.sAt, sched); assert.equal(ring.length, LN);
  for (const f of ['night.js', 'engine.js', 'bot.js']) {
    const src = code(BN + f);
    const hot = f === 'engine.js' ? src.slice(src.indexOf('function pace('), src.indexOf('export const isOver')) : f === 'bot.js' ? src.slice(src.indexOf('function plan(')) : src.slice(src.indexOf('function addChange('), src.indexOf('export function ruleWords'));
    assert.doesNotMatch(hot, /\[\s*\.\.\.|\.map\(|\.filter\(|\.slice\(|new [A-Z]|=> \(\{|return \{|= \{ |= \[/, `${f}: the per-tick code builds nothing`);
  }
});

test('THE BAN TABLE (B2a): the cast of seven; over 400 nights × 300 guests nobody — a pair\'s two, the troublemaker — wears a prop or a trait their body bans; one body bans nothing', () => {
  assert.deepEqual(BODIES, ['snow', 'rain', 'victoria', 'ellie', 'rex', 'jay', 'phil'], 'a look\'s body 0–6, in the cast\'s order');
  assert.equal(BAN.length, 7); assert.equal(BAN_T.length, 7); assert.ok(Object.isFrozen(BAN) && Object.isFrozen(BAN_T) && Object.isFrozen(BODIES));
  for (let b = 0; b < 7; b++) { assert.ok(Number.isInteger(BAN[b]) && BAN[b] >= 0 && BAN[b] < 1 << PROPS.length, `BAN[${b}] is a mask of props`); assert.ok(Number.isInteger(BAN_T[b]) && BAN_T[b] >= 0 && BAN_T[b] < 1 << 9, `BAN_T[${b}] is a mask of the traits`); assert.equal(BAN[b] & (1 << P_VIP), 0, 'the gold band is never banned: a VIP is whoever the dice say'); }
  assert.ok(BODIES.some((_, b) => BAN[b] === 0 && BAN_T[b] === 0), 'at least ONE body bans nothing: the walk to the next body always ends');
  assert.equal(BAN[1] | BAN_T[1], 0, 'rain wears anything');
  // B2a's verdicts, then B2a-FIX 1's (real size from the body's own parts: what the rig can not fit / THE AUTOMATIC CHECK / the
  // tile-by-tile review fails — docs/games/passes/bouncer-b2a-fix1.md "THE BAN TABLE"): the table, bit for bit
  const bits = (...ids) => ids.reduce((m, id) => m | (1 << PROPS.findIndex(q => q.id === id)), 0);
  const HELD = ['umbrella', 'skateboard', 'balloon', 'boombox', 'glow', 'phone', 'ticket'], CUFFS = ['green', 'pink', 'blue', 'orange'], TOPS = ['leather', 'hoodie', 'hawaiian', 'tracksuit'];
  assert.deepEqual([...BAN], [bits('cap', 'leather'), 0, bits('cap', 'cowboy', ...TOPS, 'parrot', ...CUFFS), bits('cap', 'cowboy', 'hoodie', 'tracksuit', 'parrot', 'boombox'), bits('headphones'), bits('cap', 'cowboy', ...TOPS, 'parrot'), bits(...HELD, ...CUFFS)]);
  assert.deepEqual([...BAN_T], [0, 0, 1 | (1 << 3) | (1 << 7), 1 | (1 << 4) | (1 << 7), (1 << 1) | (1 << 3) | (1 << 4), (1 << 3) | (1 << 4) | (1 << 6), 1 | (1 << 3) | (1 << 6)], 'victoria: no mohawk, no round glasses, no bow tie · ellie: no mohawk, no moustache, no bow tie · rex: no bandana, no round glasses, no moustache · jay: no round glasses, no moustache, no scarf · phil: no mohawk, no round glasses, no scarf');
  assert.ok(BAN.every(m => !(m & (1 << PROPS.findIndex(q => q.id === 'vip')))), 'the VIP band is banned on nobody: a VIP can be anyone');
  // the trait mask: bit = area × 3 + trait − 1
  assert.equal(traitBits(0), 0); assert.equal(traitBits(1), 1); assert.equal(traitBits(3), 4); assert.equal(traitBits(2 << 2), 1 << 4); assert.equal(traitBits(3 << 4), 1 << 8); assert.equal(traitBits(1 | (3 << 2) | (2 << 4)), 1 | (1 << 5) | (1 << 7));
  // the walk: the body rolled when it bans nothing they wear, else the NEXT one that does not (no dice)
  assert.equal(fitBody(2, 0, 0), 2); assert.equal(fitBody(2, 1 << P_CAP, 0), 4, 'victoria in a cap → ellie bans it too → rex'); assert.equal(fitBody(3, 1 << P_PHONES, 0), 3, 'ellie may wear headphones');
  assert.equal(fitBody(3, 0, 1), 4, 'a mohawk: not on ellie'); assert.equal(fitBody(3, 0, 2), 3, 'a bandana: on ellie'); assert.equal(fitBody(6, 0, 1), 0, 'a mohawk: not on phil → snow'); assert.equal(fitBody(5, 1 << P_COWBOY, 0), 6, 'jay in a cowboy hat → phil'); assert.equal(fitBody(6, 1 << P_COWBOY, 2), 6, 'phil in a cowboy hat + a bandana'); assert.equal(fitBody(6, 1 << P_GREEN, 0), 0, 'phil in a wristband → snow');
  // NEVER THE SAME GUEST TWICE IN A ROW when another body fits (`avoid` = a mask of the bodies beside them)
  assert.equal(fitBody(0, 0, 0, 1), 1, 'snow stood before them → rain'); assert.equal(fitBody(2, 1 << P_CAP, 0, 1 << 4), 6, 'rex avoided, jay bans it → phil');
  assert.equal(fitBody(4, 0, 0, 0x7f), 4, 'every body avoided: the first that fits');
  const N = createNight(), seenBody = new Set();
  let guests = 0, stepped = 0;
  const check = (p, t, look, who) => {
    const b = look & 7;
    assert.ok(b < 7, 'a body of the cast'); seenBody.add(b); guests++;
    assert.equal(BAN[b] & p, 0, `${who}: ${BODIES[b]} wears a banned prop (${p.toString(2)})`);
    assert.equal(BAN_T[b] & traitBits(t), 0, `${who}: ${BODIES[b]} carries a banned trait (${t})`);
  };
  for (let s = 0; s < 400; s++) {
    resetNight(N, seedOf(s), TUNE, s % 3 === 0 ? { house: s % HOUSES.length, family: s % FAMILIES.length } : {});
    for (let k = 0; k < N.nban; k++) {
      const b = N.banL[k] & 7, F = FAMILIES[N.family];
      assert.equal(BAN_T[b] & traitBits(N.banT[k]), 0, 'the troublemaker\'s body carries both their traits');
      for (const p of [...F.main, ...F.side]) assert.equal(BAN[b] & (1 << p), 0, 'the troublemaker\'s body can wear whatever tonight\'s rules ask for (they match the rule whenever they can)');
    }
    for (let i = 0; i < 300; i++) {
      ensureLine(N, i);
      const m = i & LM, f = N.gF[m];
      check(N.gP0[m], N.gT0[m], N.gL0[m], `seed ${s} guest ${i}`);
      if (f & F_PAIR) check(N.gP1[m], N.gT1[m], N.gL1[m], `seed ${s} guest ${i} (the pair's second)`);
      if (f & F_BAN_M) assert.equal(N.gL0[m], N.banL[((f & F_BAN_M) >> F_BAN_SH) - 1], 'the troublemaker keeps their body');
      else if ((N.gP0[m] & ((1 << P_CAP) | (1 << P_COWBOY))) && (N.gL0[m] & 7) === 4) stepped++;
    }
  }
  assert.ok(guests > 120000 && seenBody.size === 7, `${guests} guests, all seven bodies`);
  assert.ok(stepped > 500, 'hats that victoria + ellie cannot wear walked on to the next body');
});

test('THE STREET\'S TEXTURE (B2a): hand things only on HANDS NIGHT, outfits + parrots only on JACKET NIGHT, tickets only on WRISTBAND NIGHT — a new rule set (LOG_V 2 — 3 since B2a-FIX 1\'s traits)', () => {
  assert.equal(LOG_V, 3, 'the line changed: the run log\'s version says so (the hash starts from it)');
  const pct = Object.fromEntries(TEXTURE.map(t => [t.slot, t.pct]));
  assert.deepEqual([pct[SL_HEAD], pct[1], pct[SL_TORSO], pct[SL_BIG], pct[SL_SMALL], pct[SL_SHOULDER], pct[SL_WRIST]], [16, 10, 0, 0, 0, 0, 20]);
  const N = createNight(), HAND = SLOT_MASK[SL_BIG] | SLOT_MASK[SL_SMALL], OUTFIT = SLOT_MASK[SL_TORSO] | SLOT_MASK[SL_SHOULDER], count = [0, 0, 0, 0], cuffs = [0, 0, 0, 0], hats = [0, 0, 0, 0];
  for (let s = 0; s < 240; s++) {
    resetNight(N, seedOf(s), TUNE, { family: s % 4, house: s % HOUSES.length });
    const fam = FAMILIES[N.family].id;
    for (let i = 0; i < 200; i++) {
      ensureLine(N, i);
      const m = i & LM, pair = N.gF[m] & F_PAIR;
      for (let g = 0; g < (pair ? 2 : 1); g++) {
        const p = g ? N.gP1[m] : N.gP0[m];
        count[N.family]++;
        if (fam !== 'hands') assert.equal(p & HAND & ~(1 << P_TICKET), 0, `${fam}: nobody carries an umbrella / a skateboard / a balloon / a boombox / glow sticks / a phone`);
        if (fam !== 'wrist') assert.equal(p & (1 << P_TICKET), 0, `${fam}: no ticket`);
        if (fam !== 'jacket') assert.equal(p & OUTFIT, 0, `${fam}: no outfit, no parrot — the troublemaker's jacket stays home too`);
        if (p & SLOT_MASK[SL_WRIST] & ~(1 << P_VIP)) cuffs[N.family]++;
        if (p & SLOT_MASK[SL_HEAD]) hats[N.family]++;
      }
    }
  }
  // the texture that stays: a hat on ~16 % and a colour cuff on ~20 % of the guests of a night that does not read them
  for (const fam of [1, 2]) { const c = Math.round(cuffs[fam] * 100 / count[fam]), hh = Math.round(hats[fam] * 100 / count[fam]); assert.ok(c >= 15 && c <= 24, `${FAMILIES[fam].id}: cuffs on ${c} %`); assert.ok(hh >= 12 && hh <= 20, `${FAMILIES[fam].id}: hats on ${hh} %`); }
});

test('docs/bouncer.md "THE TUNING TABLE" lists every number of the table as it is', () => {
  const doc = read('docs/bouncer.md'), at = doc.indexOf('## THE TUNING TABLE');
  assert.ok(at > 0);
  const table = doc.slice(at, doc.indexOf('\n## ', at + 5));
  for (const [k, v] of Object.entries(TUNE)) assert.match(table, new RegExp('`' + k + '`[^|\\n]*\\| ' + v + ' \\|'), `the doc's row for ${k} = ${v}`);
});

// ---- B2a-FIX 1: FAIR TO JUDGE ------------------------------------------------------------------------------------------------------------
test('THE TRAITS + THE PAIRS (B2a-FIX 1): six traits, two an area; on HEADWEAR NIGHT the troublemaker = the moustache + a neck trait; a pair fits the doorway (its two bodies\' width; none on HANDS NIGHT)', () => {
  const N = createNight(), seen = new Set();
  let nPairs = 0;
  for (let s = 0; s < 500; s++) {
    resetNight(N, seedOf(s), TUNE, s % 3 === 0 ? { house: s % HOUSES.length, family: s % FAMILIES.length } : {});
    for (let k = 0; k < N.nban; k++) {
      const t = N.banT[k], hair = traitOf(t, TA_HAIR), face = traitOf(t, TA_FACE), neck = traitOf(t, TA_NECK);
      assert.equal([hair, face, neck].filter(Boolean).length, 2, 'ONE trait in each of TWO areas');
      assert.ok(hair <= TRAITS[TA_HAIR].length && face <= TRAITS[TA_FACE].length && neck <= TRAITS[TA_NECK].length, 'a trait that exists');
      if (FAMILIES[N.family].slot === SL_HEAD) { assert.equal(hair, 0); assert.equal(face, 2, 'HEADWEAR NIGHT: the moustache (round glasses would hide under sunglasses)'); assert.ok(neck >= 1); }
      seen.add(`${hair}${face}${neck}`);
    }
    for (let i = 0; i < 120; i++) {
      ensureLine(N, i);
      const m = i & LM;
      // A PAIR FITS THE DOORWAY SIDE BY SIDE: never two bodies wider than PAIR_WIDE together — and never on HANDS NIGHT (two open umbrellas)
      if (N.gF[m] & F_PAIR) {
        nPairs++; assert.ok(WIDE[N.gL0[m] & 7] + WIDE[N.gL1[m] & 7] <= PAIR_WIDE, `seed ${s} guest ${i}: ${BODIES[N.gL0[m] & 7]} + ${BODIES[N.gL1[m] & 7]} are too wide for one doorway`);
        assert.ok(FAMILIES[N.family].slot !== SL_BIG || N.house === H_PAIRS, `seed ${s} guest ${i}: a pair on HANDS NIGHT`);
      }
      for (const t of N.gF[m] & F_PAIR ? [N.gT0[m], N.gT1[m]] : [N.gT0[m]]) {
        for (const a of [TA_HAIR, TA_FACE, TA_NECK]) assert.ok(traitOf(t, a) <= TRAITS[a].length, `seed ${s} guest ${i}: a trait that exists (area ${a})`);
      }
    }
  }
  assert.ok(seen.size >= 10, `the troublemakers differ (${seen.size} kinds of the twelve)`); assert.ok(nPairs > 3000, `${nPairs} pairs: every one fits the doorway`);
});

test('WHAT DECIDED IT (B2a-FIX 1 — THE MISS CARD\'s words + ring): explain() = the door\'s own verdict, and names the deciding prop — the guest HAS it / has NOT', () => {
  const N = createNight();
  let n = 0, pairs = 0, both = 0, combi = 0, same = 0, vip = 0, banned = 0;
  for (let s = 0; s < 300; s++) {
    resetNight(N, seedOf(s), TUNE, s % 3 === 0 ? { house: s % HOUSES.length, family: s % FAMILIES.length } : {});
    let c = 0;
    for (let i = 0; i < 220; i++) {
      ensureLine(N, i); c = changeAt(N, i, c);
      const rule = N.sRule[c], m = i & LM, f = N.gF[m], want = verdict(N, i, rule), why = whyOf(), prev = i > 0 ? mainItem(N, N.gP0[(i - 1) & LM]) : -1;
      const x = explain(N, i, rule);
      assert.equal(x, WHAT); assert.equal(x.call, want); assert.equal(x.why, why); n++;
      if (f & F_BAN_M) { assert.equal(x.prop, -1); assert.equal(x.call, 0); banned++; continue; }
      const P = g => (g ? N.gP1[m] : N.gP0[m]), isVip = g => (g ? f & F_VIP_B : f & F_VIP_A) !== 0;
      if (f & F_PAIR) {
        pairs++;
        if (want) { both++; assert.ok(x.g === -1 || (x.prop === P_VIP && isVip(x.g)), 'a pair that gets in: both pass (or the star is why)'); }
        else { assert.ok(x.g === 0 || x.g === 1); assert.ok(!isVip(x.g) && !passes(N, rule, P(x.g), prev), 'a pair turned away: the guest NAMED is one who breaks the rule'); }
      } else assert.equal(x.g, 0);
      if (x.prop === P_VIP && x.why === WHY_VIP) { vip++; assert.equal(x.has, 1); continue; }
      if (x.g < 0) continue;
      const p = P(x.g);
      if (ruleSame(rule)) { same++; assert.equal(x.has, mainItem(N, p) >= 0 ? 1 : 0); continue; }
      // the deciding term: a prop of the rule, and what the guest really has; were that ONE thing the other way, the term's answer flips
      assert.ok(x.prop === ruleA(rule) || x.prop === ruleB(rule), 'the deciding prop is one the sign names');
      assert.equal(x.has, (p >> x.prop) & 1, 'has / has not: as they stand');
      const wantHas = x.prop === ruleA(rule) ? ruleAW(rule) : ruleBW(rule), pass1 = passes(N, rule, p, prev);
      if (!pass1) assert.notEqual(x.has, wantHas, 'they break the rule BY this prop'); else assert.equal(x.has, wantHas);
      if (x.prop2 >= 0) { combi++; assert.equal(pass1, 1); assert.equal(x.has2, (p >> x.prop2) & 1); }
    }
  }
  assert.ok(n > 60000 && pairs > 3000 && both > 500 && combi > 1000 && same > 100 && vip > 1500 && banned > 200, `${n} parties: ${pairs} pairs (${both} both in), ${combi} passed a combined rule, ${same} under SAME AS LAST, ${vip} by the star, ${banned} banned`);
});

test('THE RULE IS FROZEN UNDER A MISS (B2a-FIX 1): TOO SLOW / a wrong call on the LAST guest before a scheduled change — the rule stands for the whole buzzer; the change starts as the next party steps up', () => {
  // ---- the daily (the guests judged are the schedule's clock): the exact order, tick by tick
  const mode = MODE_COUNT;
  for (const wrong of [false, true]) for (let s = 0; s < 40; s++) {
    const R = createRun(), seed = seedOf(s + 900);
    resetNight(R.N, seed, TUNE, {}); ensureSched(R.N, 40);
    const at1 = R.N.sAt[1], T = tuneOf({ from: at1 - 1 });      // the run starts ON the last guest under the first sign
    resetRun(R, seed, { T, mode });
    const r0 = R.rule;
    let missAt = -1, sawFlick = -1, sawRule = -1, sawNext = -1, guard = 0;
    while (R.ph !== PH_OVER && guard++ < 4000) {
      let inp = IN_NONE;
      if (wrong && missAt < 0 && R.ph === PH_WAIT && R.i === at1 - 1) inp = verdict(R.N, R.i, R.rule) ? IN_AWAY : IN_LET;      // a thumb on the wrong half
      const ph0 = R.ph;
      tick(R, inp);
      if (missAt < 0 && R.ev & (EV_SLOW | EV_WRONG)) { missAt = R.t; assert.equal(R.evG, at1 - 1); assert.equal(R.rule, r0); assert.equal(R.ph, PH_BUZZ); }
      if (missAt >= 0 && sawNext < 0) {
        // the whole buzzer: the rule the miss was judged by, the same sign, no flicker
        assert.equal(R.rule, r0, `tick ${R.t}: the rule changed under the miss`); assert.equal(R.ci, changeAt(R.N, at1 - 1, 0)); assert.ok(!(R.ev & (EV_FLICK | EV_RULE)), 'no flicker while the card is up');
        if (R.ev & EV_NEXT) sawNext = R.t; else assert.equal(R.ph, PH_BUZZ);
      } else if (sawNext >= 0 && sawFlick < 0) { if (R.ev & EV_FLICK) sawFlick = R.t; assert.equal(R.rule, r0); if (mode === MODE_COUNT) assert.ok(R.ev & EV_FLICK, 'the daily: the sign flickers on the very next tick'); }
      else if (sawFlick >= 0 && sawRule < 0) { if (R.ev & EV_RULE) { sawRule = R.t; assert.notEqual(R.rule, r0); } else assert.equal(R.rule, r0); }
      void ph0;
      if (sawRule >= 0) break;
    }
    assert.ok(missAt > 0 && sawNext === missAt + TUNE.buzz && sawFlick === sawNext + 1 && sawRule === sawFlick + TUNE.flick, `${wrong ? 'WRONG' : 'TOO SLOW'} seed ${s}: the miss at ${missAt}, the next party at ${sawNext}, the flicker at ${sawFlick}, the new rule at ${sawRule}`);
  }
  // ---- B4's match clock (a change comes due by the CLOCK — also in the middle of a buzzer): over whole runs, never a flicker / a new
  // rule while the buzzer holds the line; a change that came due under it starts on the first tick after the next party stepped up
  let due = 0, misses = 0;
  for (let s = 0; s < 120; s++) {
    const R = createRun(), seed = seedOf(s + 300), bot = createBot('rookie', seed);
    resetRun(R, seed, { mode: MODE_CLOCK }); resetBot(bot, seed);
    let rule = -1, ci = -1, wasDue = false, after = -1, guard = 0;
    while (R.ph !== PH_OVER && guard++ < 60000) {
      tick(R, botInput(bot, R));
      if (R.ev & (EV_SLOW | EV_WRONG)) { rule = R.rule; ci = R.ci; wasDue = false; misses++; }
      if (R.ph === PH_BUZZ) {
        assert.equal(R.rule, rule, `seed ${s} tick ${R.t}: the rule changed under the miss`); assert.equal(R.ci, ci); assert.ok(!(R.ev & (EV_FLICK | EV_RULE)));
        ensureSched(R.N, progressOf(R) + 1);
        if (R.ci + 1 < R.N.sn && progressOf(R) >= R.N.sAt[R.ci + 1]) wasDue = true;      // (the clock says: change — the card says: wait)
      } else if (rule >= 0) {
        if (R.ev & EV_NEXT) { assert.equal(R.rule, rule); after = wasDue ? R.t + 1 : -1; if (wasDue) due++; }
        else if (after === R.t) { assert.ok(R.ev & EV_FLICK, `seed ${s}: a change that waited for the card starts right after it (tick ${R.t})`); assert.equal(R.rule, rule); after = -1; rule = -1; }
        else if (after < 0) rule = -1;
      }
    }
  }
  assert.ok(misses > 300 && due >= 10, `the match clock: ${misses} misses, ${due} with a change that came due under the card — every one waited`);
});
