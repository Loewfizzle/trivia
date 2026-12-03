// LIGHTS OUT — THE DECK (P5, CARDS + BALANCE — docs/lightsout.md "THE DECK"): every card is a DATA ROW the pure engine reads, and EVERY
// CARD has its own seeded test here: its effect, its rest (a gun mod for another gun), its cap. Plus THE DEAL (seeded, 3 different, the
// odds rising with the wave, never a card that can't be held), THE CAPS (no stat runs away), the gun swap (the stat cards stay), the
// gadgets firing BY THEMSELVES, and ZERO GARBAGE with every gadget + effect running.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/games/lightsout/engine.js';
import * as T from '../js/games/lightsout/tuning.js';
import { botInput, botMemory } from '../js/games/lightsout/bot.js';

const { createState, resetState, stepInto, hashOf, giveCard, offerOf, dronePos, STOP, STOP_BYTE, packInput, gunHalf, pickHalf, UP, DOWNED, OUT, PH_OPEN, PH_WAVE, PH_PICK, PH_REST,
  K_WALKER, K_BRUTE, K_OVERLORD, A_DROP, A_MOVE, A_REC, labOf, NGD, G_GREN, G_DRONE, G_TURRET, G_SHOCK, G_HOLE, X_GREN, X_HOLE, X_BOOM, X_RING } = E;
const { FP, TICK_HZ, TROOPER, GUNS, CARDS, CARD_FIELDS, CATS, RARE_NAMES, PICK, DEAL, CAPS, FX, GADGETS, ALIEN, WAVE } = T;

const NC = CARDS.length, ID = id => { const c = CARDS.findIndex(k => k.id === id); assert.ok(c >= 0, id); return c; }, ROW = id => CARDS[ID(id)];
const bytes = (b = STOP_BYTE) => new Uint8Array(4).fill(b);
const run = (S, n, inp = bytes()) => { for (let i = 0; i < n && !S.over; i++) stepInto(S, inp); return S; };
const put = (S, a, kind, x, y, { hp = 1e6, st = A_REC, tm = 1e9 } = {}) => {
  S.aon[a] = 1; S.akd[a] = kind; S.ast[a] = st; S.atm[a] = tm; S.ax[a] = x * FP; S.ay[a] = y * FP; S.ahp[a] = hp; S.amx[a] = hp; S.asr[a] = ++S.serial;
  S.asp[a] = 0; S.atg[a] = -1; S.acd[a] = 1e9; S.abl[a] = 0; S.adt[a] = 0; S.alive++;
  return a;
};
/** A QUIET FIELD (as tests/lightsout-engine.test.mjs): past the opening, nothing more to arrive, ONE alien held in its beam far off; trooper 0 at (120, 360); no crits */
function field(n = 1, { seed = 1, gun = 1, cards = [], lab = 0 } = {}) {
  const S = resetState(createState(), seed, n, lab), inp = bytes();
  for (let i = 0; i < n; i++) inp[i] = packInput(STOP, gunHalf(i === 0 ? gun : 1));
  while (S.ph === PH_OPEN) stepInto(S, inp);
  S.lw = S.ls = S.lb = S.lo = 0;
  put(S, 63, K_WALKER, 340, 620, { st: A_DROP, tm: 1e9 });
  S.tx[0] = 120 * FP; S.ty[0] = 360 * FP;
  for (const id of cards) giveCard(S, 0, ID(id));
  S.tcrt.fill(0);
  return S;
}
const lost = (S, a) => S.amx[a] - S.ahp[a];
const clear = S => { for (let a = 0; a < ALIEN.max; a++) S.aon[a] = 0; S.alive = 0; S.lw = S.ls = S.lb = S.lo = S.cast = 0; return run(S, 1); };
const blasts = (S, k) => { let n = 0; for (let c = 0; c < FX.blasts; c++) if (S.p.xk[c] === k) n++; return n; };
const zaps = S => { let n = 0; for (let c = 0; c < FX.zaps; c++) if (S.p.zt[c] > 0) n++; return n; };

test('THE DECK: ~30 data rows — every field a known one, the six categories + the gun swap, COMMON / RARE / EPIC, one short line each', () => {
  assert.ok(NC >= 30 && NC <= 40, `${NC} cards`); assert.equal(new Set(CARDS.map(c => c.id)).size, NC, 'unique ids');
  const meta = ['id', 'name', 'tag', 'text', 'rare', 'cat', 'max', 'need', 'co'];
  for (const c of CARDS) {
    assert.deepEqual(Object.keys(c).filter(k => !meta.includes(k)).sort(), [...CARD_FIELDS].sort(), `${c.id}: its fields = the deck's fields (a new card = a new row)`);
    assert.ok(c.rare >= 0 && c.rare <= 2 && c.cat >= 0 && c.cat < CATS.length && c.max >= 1, c.id);
    assert.ok(CARD_FIELDS.some(k => c[k] !== 0), `${c.id} does something`);
    assert.ok(c.text.length <= 44 && !c.text.includes('\n'), `${c.id}: ONE short line ("${c.text}")`);
    assert.ok(c.name.length <= 15 && c.tag.length <= 9, `${c.id}: a name that fits the card, a tag that fits the strip`);
  }
  const of = cat => CARDS.filter(c => CATS[c.cat] === cat);
  assert.deepEqual(of('STATS').map(c => [c.rare, c.max > 1]).every(([r, m]) => r === 0 && m), true, 'STATS: common, stackable');
  for (const k of ['dmg', 'fire', 'speed', 'hp', 'range', 'crit', 'critDmg']) assert.ok(of('STATS').some(c => c[k] > 0), `a STATS card for ${k}`);
  for (const k of ['regen', 'heal', 'steal', 'shield']) assert.ok(of('SUSTAIN').some(c => c[k] > 0), `a SUSTAIN card for ${k}`);
  for (const g of [1, 2, 3, 4]) assert.ok(of('GUN MOD').some(c => c.need === g), `a mod for ${GUNS[g - 1].name}`);
  for (const k of ['ric', 'chain', 'boom']) assert.ok(of('GUN MOD').some(c => c[k] > 0 && c.need === 0), `${k}: for any gun`);
  assert.deepEqual(of('GUN').map(c => [c.id, c.rare, GUNS[c.gun - 1].id]), [['minigun', 1, 'minigun'], ['shotgun', 1, 'shotgun']], 'MINIGUN + SHOTGUN: RARE gun swaps');
  assert.deepEqual(of('GADGET').map(c => c.id), GADGETS.map(g => g.id), 'the five gadgets, in GADGETS\' order');
  assert.deepEqual(of('GADGET').map(c => c.rare), [1, 1, 1, 1, 2], 'rare (BLACK HOLE epic)');
  assert.ok(of('TEAM').length >= 4 && of('TEAM').every(c => c.rare === 1), 'TEAM: rare');
  assert.ok(of('WILD').length >= 4 && of('WILD').every(c => c.rare === 2 && c.max === 1), 'WILD: epic, one each');
  assert.deepEqual(RARE_NAMES, ['COMMON', 'RARE', 'EPIC']);
  assert.ok(!CARDS.some(c => /hom/i.test(c.id + c.name + c.text)), 'no homing (auto-aim makes it pointless)');
});

test('THE DEAL: seeded, 3 DIFFERENT cards, never one that can\'t be held (at its max, a mod for another gun, the gun you hold, co-op solo) — the rarer likelier as the waves go on', () => {
  const deals = (seed, n, wave, gun = 1, extra = []) => { const S = field(n, { seed, gun, cards: extra }); S.wave = wave; clear(S); return S; };
  assert.deepEqual(Array.from(deals(5, 2, 3).tdl), Array.from(deals(5, 2, 3).tdl), 'the same seed: the same deal');
  let rareAt = [0, 0], epicAt = [0, 0], seen = new Set();
  for (let seed = 1; seed <= 300; seed++) {
    for (const [k, wave] of [[0, 1], [1, 15]]) {
      const S = deals(seed, 1, wave, seed % 2);
      const d = [0, 1, 2].map(j => S.tdl[j]);
      assert.equal(new Set(d).size, 3, 'three different');
      for (const c of d) {
        seen.add(c);
        assert.ok(c >= 0, 'something to deal'); const C = CARDS[c];
        assert.ok(!C.co, `${C.id}: a co-op card is never dealt solo`);
        assert.ok(!C.need || C.need === S.tgun[0] + 1, `${C.id}: a mod for the gun it holds only`);
        assert.ok(C.gun !== S.tgun[0] + 1, 'never the gun it holds');
        if (C.rare === 1) rareAt[k]++; if (C.rare === 2) epicAt[k]++;
      }
    }
  }
  assert.ok(rareAt[1] > rareAt[0] * 1.5 && epicAt[1] > epicAt[0] * 4, `the odds rise: rare ${rareAt}, epic ${epicAt} (wave 1 → 15)`);
  assert.ok(seen.size >= NC - 8, `nearly the whole solo deck shows up (${seen.size} of ${NC})`);
  // (co-op: the team cards come)
  let team = 0; for (let seed = 1; seed <= 200; seed++) { const S = deals(seed, 2, 8); for (let j = 0; j < 3; j++) if (CARDS[S.tdl[j]].co) team++; }
  assert.ok(team > 0, 'co-op deals the team cards');
  // (a card at its max is never dealt again; a gadget held comes as its next level, dealt EPIC)
  const glass = ID('glass'), gren = ID('grenades');
  for (let seed = 1; seed <= 200; seed++) {
    const S = deals(seed, 1, 12, 1, ['glass', 'grenades']);
    for (let j = 0; j < 3; j++) { assert.notEqual(S.tdl[j], glass); if (S.tdl[j] === gren) assert.deepEqual(offerOf(S, 0, j), { card: gren, rare: 2, level: 2 }); }
  }
  const M = field(1, { cards: ['minigun'] });
  assert.equal(M.tgun[0], 2);
  for (let seed = 1; seed <= 100; seed++) { const S = field(1, { seed, cards: ['minigun'] }); S.wave = 9; clear(S); for (let j = 0; j < 3; j++) { const C = CARDS[S.tdl[j]]; assert.ok(C.id !== 'minigun' && (!C.need || C.need === 3), `with the minigun: ${C.id}`); } }
});

test('THE CAPS: stack every card far past sense — every stat stops at its cap (named in tuning.js#CAPS)', () => {
  const S = field(1, { gun: 0 });
  for (let c = 0; c < NC; c++) if (!CARDS[c].gun && CARDS[c].hp >= 0) S.tcn[c] = 30;   // (GLASS CANNON's minus aside: its floor is checked below)
  giveCard(S, 0, ID('heavy'));
  const g = GUNS[0];
  assert.equal(S.tdmg[0], Math.floor(g.dmg * CAPS.dmg / 100)); assert.equal(S.d.tpow[0], CAPS.dmg);
  assert.equal(S.trat[0], Math.floor(g.rate * CAPS.fire / 100)); assert.equal(S.trng[0], Math.floor(g.range * CAPS.range / 100));
  assert.equal(S.tspd[0], Math.floor(TROOPER.speed * CAPS.speed / 100 * FP / TICK_HZ));
  assert.deepEqual([S.tcrt[0], S.tcdm[0], S.tmhp[0], S.trgn[0], S.d.thel[0], S.d.tstl[0], S.d.tshm[0], S.tprc[0], S.d.tric[0], S.d.tchn[0]],
    [CAPS.crit, CAPS.critDmg, CAPS.hpMax, CAPS.regen, CAPS.heal, CAPS.steal, CAPS.shield, g.pierce + CAPS.pierce, CAPS.ric, CAPS.chain]);
  for (let k = 0; k < NGD; k++) assert.equal(S.d.tgl[k], CAPS.level, `gadget ${k} at its top level`);
  const glass = field(1, { cards: ['glass', 'glass', 'glass', 'glass'] }); assert.equal(glass.tmhp[0], Math.max(CAPS.hpMin, TROOPER.hp - 160), 'max health never under its floor');
  // (a run never deals past a card's max)
  for (const c of CARDS) assert.ok(c.max <= 8, c.id);
});

test('STATS: HEAVY ROUNDS · RAPID FIRE · QUICK BOOTS · TOUGH SKIN · LONG BARREL · SHARP EYE · HOLLOW POINTS — each its own row, stacking', () => {
  const g = GUNS[1], one = id => field(1, { cards: [id, id] });
  // (two copies each: every number from the card's own row)
  assert.equal(one('heavy').tdmg[0], Math.floor(g.dmg * (100 + 2 * ROW('heavy').dmg) / 100)); assert.equal(one('rapid').trat[0], Math.floor(g.rate * (100 + 2 * ROW('rapid').fire) / 100));
  assert.equal(one('boots').tspd[0], Math.floor(TROOPER.speed * (100 + 2 * ROW('boots').speed) / 100 * FP / TICK_HZ)); assert.equal(one('tough').tmhp[0], TROOPER.hp + 2 * ROW('tough').hp);
  assert.equal(one('barrel').trng[0], Math.floor(g.range * (100 + 2 * ROW('barrel').range) / 100));
  const sharp = field(1); giveCard(sharp, 0, ID('sharp')); giveCard(sharp, 0, ID('sharp')); assert.equal(sharp.tcrt[0], TROOPER.crit + 2 * ROW('sharp').crit);
  assert.equal(one('hollow').tcdm[0], TROOPER.critDmg + 2 * ROW('hollow').critDmg);
  // (a hit with them: more damage a second on a real alien)
  const plain = field(1), heavy = field(1, { cards: ['heavy', 'heavy'] });
  for (const S of [plain, heavy]) { put(S, 0, K_WALKER, 120, 300); run(S, 200); }
  assert.ok(lost(heavy, 0) > lost(plain, 0) * 1.35, `${lost(heavy, 0)} > ${lost(plain, 0)} × 1.35`);
});

test('SUSTAIN: NANO REPAIR heals a second · PATCH UP a cleared wave · VAMPIRE ROUNDS a kill · BARRIER soaks a whole hit, back in 8 s', () => {
  const nano = field(1, { cards: ['nano'] }); nano.thp[0] = 50; run(nano, TICK_HZ * 4); assert.ok(nano.thp[0] >= 53 && nano.thp[0] <= 55, `regen ${nano.thp[0]}`);
  const patch = field(1, { cards: ['patch'] }); patch.thp[0] = 20; clear(patch); assert.equal(patch.thp[0], 20 + WAVE.heal + ROW('patch').heal);
  const vamp = field(1, { cards: ['vampire'] }); vamp.thp[0] = 50; put(vamp, 0, K_WALKER, 120, 300, { hp: 1 }); run(vamp, 5); assert.equal(vamp.aon[0], 0); assert.equal(vamp.thp[0], 50 + ROW('vampire').steal, 'health a kill');
  const bar = field(1, { cards: ['barrier'] });
  assert.deepEqual([bar.d.tsh[0], bar.d.tshm[0]], [1, 1], 'it starts charged');
  put(bar, 0, K_WALKER, 120, 360); run(bar, 1);
  assert.deepEqual([bar.thp[0], bar.d.tsh[0], bar.d.tshc[0]], [TROOPER.hp, 0, FX.shieldBack], 'the touch soaked; the shield starts back');
  run(bar, ALIEN.touchCd); assert.ok(bar.thp[0] < TROOPER.hp, 'the next touch hurts');
  bar.aon[0] = 0; bar.alive--; run(bar, FX.shieldBack); assert.equal(bar.d.tsh[0], 1, 'back after 8 s');
});

test('GUN MODS — RAILGUN: DEEP CORE (+2 pierce) · TWIN SLUG (a 2nd, smaller slug) — and both REST with another gun', () => {
  assert.equal(field(1, { gun: 0, cards: ['deepcore'] }).tprc[0], GUNS[0].pierce + 2);
  assert.equal(field(1, { gun: 1, cards: ['deepcore'] }).tprc[0], GUNS[1].pierce, 'a laser: the railgun\'s mod rests');
  const S = field(1, { gun: 0, cards: ['twin'] }); put(S, 0, K_WALKER, 120, 250);
  let most = 0; for (let k = 0; k < 40; k++) { run(S, 1); let n = 0; for (let s = 0; s < T.SHOT.max; s++) n += S.son[s]; most = Math.max(most, n); }
  assert.equal(most, 2, 'two slugs a shot');
  const one = field(1, { gun: 0 }); put(one, 0, K_WALKER, 120, 250); run(one, 60);
  const two = field(1, { gun: 0, cards: ['twin'] }); put(two, 0, K_WALKER, 120, 250); run(two, 60);
  const shots = lost(one, 0) / GUNS[0].dmg;
  assert.equal(lost(two, 0), shots * (GUNS[0].dmg + Math.floor(GUNS[0].dmg * FX.twinPct / 100)), 'both slugs land — the second at its own %');
});

test('GUN MODS — LASER: SPLIT BEAM (a 2nd beam on another alien) · PLASMA BURN (it keeps burning after the beam)', () => {
  const S = field(1, { cards: ['split'] }); put(S, 0, K_WALKER, 120, 300); put(S, 1, K_WALKER, 85, 300); run(S, 100);
  assert.ok(lost(S, 1) > 0 && Math.abs(lost(S, 1) - Math.floor(GUNS[1].dmg * ROW('split').split / 100) * (lost(S, 0) / GUNS[1].dmg)) <= 3, `the 2nd beam: ${lost(S, 1)} of ${lost(S, 0)}`);
  const plain = field(1); put(plain, 0, K_WALKER, 120, 300); put(plain, 1, K_WALKER, 85, 300); run(plain, 100); assert.equal(lost(plain, 1), 0, 'no split: the far one is untouched');
  const B = field(1, { cards: ['plasma'] }); put(B, 0, K_WALKER, 120, 300); run(B, 6);
  assert.ok(B.d.abn[0] > 0 && B.d.abd[0] > 0, 'burning');
  B.trat[0] = 0; B.tacc[0] = 0; const h = B.ahp[0]; run(B, FX.burnTicks);
  assert.equal(h - B.ahp[0], B.d.abd[0] * (FX.burnTicks / FX.burnEvery), 'it burns on, 4 pulses, after the beam stops');
});

test('THE GUN SWAP: MINIGUN (spins up, drifts) · SHOTGUN (a fan of pellets, close) — the stat cards STAY; SPIN MOTOR · BUCKSHOT · SLAM SHELLS', () => {
  const M = field(1, { cards: ['heavy', 'heavy', 'minigun'] });
  assert.deepEqual([M.tgun[0], M.tdmg[0], M.d.tdrf[0], M.d.tspn[0]], [2, Math.floor(GUNS[2].dmg * (100 + 2 * ROW('heavy').dmg) / 100), GUNS[2].spread, 0], 'the minigun with the damage cards it had');
  put(M, 0, K_WALKER, 120, 260); run(M, 10); const early = lost(M, 0); run(M, 40); const h1 = lost(M, 0); run(M, 10);
  assert.ok(lost(M, 0) - h1 > early * 2, `spun up: ${lost(M, 0) - h1} in 10 ticks vs ${early} at first`);
  assert.equal(M.d.tspn[0], 1000, 'full spin');
  const full = Math.ceil(1000 / GUNS[2].spin), motor = field(1, { cards: ['minigun', 'motor'] }); put(motor, 0, K_WALKER, 120, 260); run(motor, Math.ceil(full / 2) + 1);
  assert.equal(motor.d.tspn[0], 1000, 'SPIN MOTOR: full in half the time');
  M.aon[0] = 0; M.alive--; run(M, 3); assert.ok(M.d.tspn[0] < 1000, 'no target: it spins down');
  const G = field(1, { cards: ['tough', 'shotgun'] });
  assert.deepEqual([G.tgun[0], G.d.tpel[0], G.tmhp[0], G.trng[0]], [3, GUNS[3].pellets, TROOPER.hp + ROW('tough').hp, GUNS[3].range]);
  put(G, 0, K_WALKER, 120, 280); put(G, 1, K_WALKER, 104, 284); put(G, 2, K_WALKER, 136, 284); put(G, 3, K_WALKER, 120, 360 - GUNS[3].range - 20);
  G.tls[0] = 0; G.tlq[0] = G.asr[0]; run(G, 40);
  assert.ok([0, 1, 2].filter(a => lost(G, a) > 0).length >= 2 && G.tft[0] > 0, 'one blast hits across the fan (the nearer ones soak the pellets on their lines)'); assert.equal(lost(G, 3), 0, 'past its range: nothing');
  assert.equal(field(1, { cards: ['shotgun', 'buck'] }).d.tpel[0], GUNS[3].pellets + ROW('buck').pellets, 'BUCKSHOT');
  const push = cards => { const S = field(1, { cards }); put(S, 0, K_WALKER, 120, 300); run(S, 30); return S.ay[0] / FP; };
  assert.ok(push(['shotgun', 'slam']) < push(['shotgun']) - 5, 'SLAM SHELLS knock it back');
  // the gun mods follow the gun: back to... a mod for the railgun rests while the shotgun is held
  assert.equal(field(1, { gun: 0, cards: ['deepcore', 'shotgun'] }).tprc[0], GUNS[3].pierce);
});

test('ANY GUN: RICOCHET (the last hit bounces on, 60 %) · CHAIN LIGHTNING (seeded arcs) · EXPLOSIVE KILLS (a kill blows up — never a chain of blasts)', () => {
  const R = field(1, { cards: ['ricochet'] }); put(R, 0, K_WALKER, 120, 300); put(R, 1, K_WALKER, 160, 260); run(R, 50);
  assert.ok(lost(R, 1) > 0 && Math.abs(lost(R, 1) - Math.floor(GUNS[1].dmg * FX.ricPct / 100) * (lost(R, 0) / GUNS[1].dmg)) <= 1, `bounced: ${lost(R, 1)} (${lost(R, 0)} on the target)`);
  assert.ok(zaps(R) > 0, 'the view sees the bounce');
  const rail = field(1, { gun: 0, cards: ['ricochet'] }); put(rail, 0, K_WALKER, 120, 300); put(rail, 1, K_WALKER, 150, 90); run(rail, 60); assert.ok(lost(rail, 1) > 0, 'a slug that went through bounces where it dies (B is out of the gun range)');
  const C = field(1, { cards: ['chain', 'chain'] }); put(C, 0, K_WALKER, 120, 300); put(C, 1, K_WALKER, 160, 290); put(C, 2, K_WALKER, 195, 280); run(C, 200);
  assert.ok(lost(C, 1) > 0 && lost(C, 2) > 0, `arcs: ${lost(C, 1)} · ${lost(C, 2)}`);
  const C2 = field(1, { cards: ['chain', 'chain'] }); put(C2, 0, K_WALKER, 120, 300); put(C2, 1, K_WALKER, 160, 290); put(C2, 2, K_WALKER, 195, 280); run(C2, 200);
  assert.deepEqual([lost(C2, 1), lost(C2, 2)], [lost(C, 1), lost(C, 2)], 'the same seed: the same arcs');
  const B = field(1, { cards: ['boom'] }); put(B, 0, K_WALKER, 120, 300, { hp: 1 }); put(B, 1, K_WALKER, 145, 295); put(B, 2, K_WALKER, 100, 310, { hp: 1 }); put(B, 3, K_WALKER, 68, 330);
  B.tls[0] = 0; B.tlq[0] = B.asr[0]; run(B, 2);
  assert.equal(B.aon[0], 0); assert.ok(blasts(B, X_BOOM) >= 1, 'a blast');
  assert.equal(lost(B, 1), Math.floor(B.d.tdps[0] * FX.boomPct / 100), 'its neighbour took the blast');
  assert.equal(B.aon[2], 0, 'a kill BY the blast …'); assert.equal(lost(B, 3), 0, '… does not blow up again');
});

test('THE GADGETS fire BY THEMSELVES (no button, no gun needed): GRENADES · ORBIT DRONES · AUTO TURRET · SHOCKWAVE · BLACK HOLE — a 2nd copy = level 2', () => {
  const quiet = cards => { const S = field(1, { cards }); S.trat.fill(0); return S; };
  // GRENADES: at the biggest crowd within 200 pt, landing 0.6 s later
  const G = quiet(['grenades']); put(G, 0, K_WALKER, 220, 260); put(G, 1, K_WALKER, 240, 260); put(G, 2, K_WALKER, 230, 280); put(G, 3, K_WALKER, 90, 330);
  run(G, 1); assert.equal(blasts(G, X_GREN), 1, 'thrown'); assert.ok(G.d.tgc[G_GREN] === GADGETS[G_GREN].cd[0], 'its cooldown');
  run(G, GADGETS[G_GREN].fly); const gd = GADGETS[G_GREN].dmg[0]; assert.deepEqual([0, 1, 2, 3].map(a => lost(G, a)), [gd, gd, gd, 0], 'the crowd, not the one alone');
  const G2 = quiet(['grenades', 'grenades']); assert.equal(G2.d.tgl[G_GREN], 2); put(G2, 0, K_WALKER, 220, 260); run(G2, 1); assert.equal(G2.d.tgc[G_GREN], GADGETS[G_GREN].cd[1], 'level 2: sooner');
  // ORBIT DRONES: circle the trooper, shoot the nearest
  const D = quiet(['drones']); put(D, 0, K_WALKER, 120, 300); run(D, 40); assert.equal(lost(D, 0), 4 * GADGETS[G_DRONE].dmg[0], 'one drone, every half second');
  const D3 = quiet(['drones', 'drones', 'drones']); put(D3, 0, K_WALKER, 120, 300); run(D3, 40); assert.ok(lost(D3, 0) > lost(D, 0) * 3, 'three drones');
  const p = dronePos(D, 0, 0, [0, 0]); assert.equal(Math.round(Math.hypot(p[0] - D.tx[0], p[1] - D.ty[0]) / FP), GADGETS[G_DRONE].orbit, 'they orbit');
  // AUTO TURRET: dropped at the start of a wave where the trooper stands; it shoots on while the trooper walks away; gone when the wave is
  const U = quiet(['turret']); clear(U); run(U, 1, (() => { const b = bytes(); b[0] = packInput(STOP, pickHalf(0)); return b; })()); run(U, WAVE.breather + 1);
  assert.equal(U.ph, PH_WAVE); assert.deepEqual([U.d.ton[0], U.d.tux[0], U.d.tuy[0]], [1, U.tx[0], U.ty[0]], 'dropped');
  U.lw = U.ls = U.lb = 0; put(U, 0, K_WALKER, 120, 300); U.tx[0] = 20 * FP; U.trat.fill(0); run(U, 40);
  assert.ok(lost(U, 0) >= 4 * GADGETS[G_TURRET].dmg[0], `the turret fires (${lost(U, 0)})`);
  // SHOCKWAVE: aliens near → the ring: damage + thrown back
  const W = quiet(['shock']); put(W, 0, K_WALKER, 120, 320); run(W, 1);
  assert.deepEqual([lost(W, 0), blasts(W, X_RING)], [GADGETS[G_SHOCK].dmg[0], 1]); assert.ok(W.ay[0] / FP < 320 - 20, 'thrown back');
  const far = quiet(['shock']); put(far, 0, K_WALKER, 120, 200); run(far, 30); assert.equal(lost(far, 0), 0, 'nothing near: it waits, ready');
  // BLACK HOLE: on the biggest crowd — pulls it in, crushes it in pulses
  const H = quiet(['hole']); put(H, 0, K_WALKER, 200, 250, { st: A_MOVE }); put(H, 1, K_WALKER, 240, 250, { st: A_MOVE }); put(H, 2, K_WALKER, 215, 275, { st: A_MOVE });
  const x1 = H.ax[1]; run(H, 1); assert.equal(blasts(H, X_HOLE), 1); run(H, 30);
  assert.ok(H.ax[1] < x1 - 20 * FP, 'pulled in'); assert.ok([0, 1, 2].every(a => lost(H, a) > 0), 'crushed');
  const boss = quiet(['hole']); put(boss, 0, K_OVERLORD, 220, 240); put(boss, 1, K_WALKER, 245, 240); const bx = boss.ax[0]; run(boss, 20); assert.equal(boss.ax[0], bx, 'THE OVERLORD is never pulled');
  // (they fire only in a wave, and only while their trooper stands)
  const down = quiet(['shock']); put(down, 0, K_WALKER, 120, 320); down.tst[0] = DOWNED; down.n = 1; run(down, 1); assert.equal(lost(down, 0), 0);
});

test('TEAM: QUICK HANDS (revives twice as fast) · TIGHT FORMATION (+ % near a teammate) · GUARDIAN ANGEL (a revive → a shield) · HEAL FIELD (everyone heals a wave)', () => {
  const revive = cards => { const S = field(2, { cards }); S.tx[1] = 130 * FP; S.ty[1] = 360 * FP; S.tst[1] = DOWNED; let t = 0; while (S.tst[1] !== UP && t < 200) { run(S, 1); t++; } return [t, S]; };
  const [slow] = revive([]), [fast] = revive(['hands']), [, guard] = revive(['guardian']);
  assert.equal(slow, TROOPER.revive); assert.equal(fast, TROOPER.revive / 2);
  assert.equal(guard.d.tsh[0], 1, 'the reviver got a shield');
  const shoot = near => { const S = field(2, { cards: ['formation'] }); S.trat[1] = 0; S.tx[1] = (near ? 160 : 330) * FP; S.ty[1] = (near ? 380 : 120) * FP; put(S, 0, K_WALKER, 120, 300); run(S, 100); return lost(S, 0); };
  assert.equal(shoot(true), Math.floor(GUNS[1].dmg * (100 + FX.formPct) / 100) * (shoot(false) / GUNS[1].dmg), 'near a teammate: + its %');
  const F = field(2, { cards: ['field'] }); F.thp[0] = 30; F.thp[1] = 30; clear(F); assert.deepEqual([F.thp[0], F.thp[1]], [30 + WAVE.heal + FX.fieldHeal, 30 + WAVE.heal + FX.fieldHeal], 'both');
  const solo = field(1, { cards: ['field'] }); solo.thp[0] = 30; clear(solo); assert.equal(solo.thp[0], 30 + WAVE.heal + FX.fieldHeal, 'HEAL FIELD heals you alone too');
});

test('WILD: GLASS CANNON (+ damage / − health) · BERSERK (faster the more it hurts) · LAST STAND (once: a blast instead of going down) · OVERCLOCKED (+50 % fire, the aim drifts)', () => {
  const G0 = ROW('glass'), glass = field(1, { cards: ['glass'] }); assert.deepEqual([glass.tdmg[0], glass.tmhp[0], glass.thp[0]], [Math.floor(GUNS[1].dmg * (100 + G0.dmg) / 100), TROOPER.hp + G0.hp, TROOPER.hp + G0.hp]);
  const walkFar = hp => { const S = field(1, { cards: ['berserk'] }); S.thp[0] = hp; const b = bytes(); b[0] = packInput(0, 0); const x = S.tx[0]; run(S, 10, b); return S.tx[0] - x; };
  assert.ok(walkFar(10) > walkFar(100) * 1.18, `hurt = faster: ${walkFar(10)} vs ${walkFar(100)}`);
  const fire = hp => { const S = field(1, { cards: ['berserk'] }); S.thp[0] = hp; put(S, 0, K_WALKER, 120, 300); S.tin[0] = 1e9; run(S, 200); return lost(S, 0); };
  assert.ok(fire(10) > fire(100) * 1.4, 'and fires faster');
  const L = field(2, { cards: ['laststand'] }); assert.equal(L.d.tlst[0], 1);
  put(L, 0, K_WALKER, 120, 360); put(L, 1, K_WALKER, 190, 360); L.thp[0] = 3; run(L, 1);
  assert.deepEqual([L.tst[0], L.thp[0], L.d.tlst[0], L.tin[0] > 0], [UP, Math.floor(L.tmhp[0] * FX.lastHp / 100), 0, true], 'still up, once');
  assert.ok(lost(L, 1) >= Math.floor(FX.lastDmg * L.d.tpow[0] / 100) && blasts(L, X_RING) >= 1, 'the blast'); assert.ok(L.ax[1] > 190 * FP + 20 * FP, 'thrown back');
  L.tin[0] = 0; L.thp[0] = 3; put(L, 2, K_WALKER, L.tx[0] / FP, L.ty[0] / FP); run(L, ALIEN.touchCd + 1); assert.equal(L.tst[0], DOWNED, 'the second time: down');
  const O0 = ROW('overclock'), O = field(1, { cards: ['overclock'] }); assert.deepEqual([O.trat[0], O.d.tdrf[0]], [Math.floor(GUNS[1].rate * (100 + O0.fire) / 100), O0.drift]);
  const aim = drift => { const S = field(1, { cards: drift ? ['overclock'] : [] }); put(S, 0, K_WALKER, 120, 160); run(S, 400); return lost(S, 0) / S.tdmg[0]; };
  assert.ok(aim(true) < aim(false) * (100 + O0.fire) / 100 * 0.97, `the drift makes some shots miss far off (${aim(true)} hits vs ${aim(false)} × 1.5)`);
});

test('EVERY CARD changes the world (the hash) — a card run replays: the same bytes, the same deal, the same picks, the same end', () => {
  for (let c = 0; c < NC; c++) {
    const A = field(2), B = field(2); giveCard(B, 0, c); put(A, 0, K_WALKER, 120, 300); put(B, 0, K_WALKER, 120, 300);
    if (CARDS[c].co) { /* a team card: its holder counts for both */ }
    assert.notEqual(hashOf(B), hashOf(A), `${CARDS[c].id} is in the world`);
  }
  const play = seed => { const S = resetState(createState(), seed, 3), mem = [0, 1, 2].map(() => botMemory()), inp = new Uint8Array(4), log = [];
    while (!S.over && S.tick < 12000) { for (let k = 0; k < 3; k++) inp[k] = botInput(S, k, mem[k], 2); log.push(inp.slice()); stepInto(S, inp); }
    return { S, log }; };
  const { S, log } = play(21);
  assert.ok(Array.from(S.tcn).reduce((a, b) => a + b, 0) >= 9, 'the bots took cards');
  const R = resetState(createState(), 21, 3); for (const b of log) stepInto(R, b);
  assert.equal(hashOf(R), hashOf(S), 'replay = live'); assert.deepEqual(Array.from(R.tcn), Array.from(S.tcn));
});

test('ZERO GARBAGE with every gadget at level 3 + every effect card: 4,000 ticks of a full 4-player world leave every array the same object', () => {
  const S = resetState(createState(), 9, 4, labOf(9)), mem = [0, 1, 2, 3].map(() => botMemory()), inp = new Uint8Array(4);
  for (let i = 0; i < 4; i++) for (const id of ['grenades', 'grenades', 'grenades', 'drones', 'drones', 'drones', 'turret', 'turret', 'turret', 'shock', 'shock', 'shock', 'hole', 'hole', 'hole',
    'ricochet', 'chain', 'boom', 'vampire', 'barrier', 'berserk', 'laststand', 'hands', 'formation', 'guardian', 'field']) giveCard(S, i, ID(id));
  const before = E.viewsOf(S);
  let peak = 0;
  for (let t = 0; t < 4000 && !S.over; t++) { for (let k = 0; k < 4; k++) inp[k] = botInput(S, k, mem[k], 2); stepInto(S, inp); peak = Math.max(peak, blasts(S, X_HOLE) + blasts(S, X_GREN)); }
  assert.ok(peak >= 2, `the gadgets ran (${peak} at once)`);
  const after = new Map(E.viewsOf(S)); for (const [k, v] of before) assert.equal(after.get(k), v, `S.${k} is still the array it was`);
});
