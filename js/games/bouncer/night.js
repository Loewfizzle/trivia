// THE BOUNCER — THE NIGHT + THE LINE (B1 — docs/bouncer.md "THE NIGHT" · "THE LINE"). PURE + INTEGERS ONLY + CROSS-ENGINE SAFE.
//   seed → THE NIGHT: the weather, the prop family, the house rule, the troublemaker(s) + when they come, the ramp, THE RULE SCHEDULE
//   seed → THE LINE: a stream of parties (one guest, or a PAIR) — body, props, traits — generated AHEAD into a ring, never by Math.random.
// The schedule is in GUEST units (rule number c starts at guest sAt[c]): the daily counts the guests it has judged, B4's match counts
// its clock (engine.js "THE MATCH CLOCK") — the same schedule, the same line, for every phone.
// A party's dice come from (seed, take, its index) alone: the same guest whoever asks, however far ahead.
import { seedRng, nextRng } from '../lightsout/rng.js';
import { TUNE, PROPS, SLOT_MASK, FAMILIES, TEXTURE, WEATHERS, HOUSES, CLASH, BODIES, BAN, BAN_T, LOOK_T, BAND_LOOK, WIDE, PAIR_WIDE, TRAITS, SL_HEAD, SL_FACE, SL_TORSO, SL_BIG, SL_WRIST, P_CAP, P_COWBOY, P_SHADES, P_VIP,
  H_PAIRS, H_DOUBLE, H_SAME, H_DARK, H_FLIP, H_VIP, H_DECOY, H_NEVER, TA_HAIR, TA_FACE, TA_NECK } from './tuning.js';

/** the line's ring (parties) · the schedule's room (changes — 30:00 at a change every 5 guests never fills it) · built this far ahead */
export const LN = 64, LM = LN - 1, CH = 4096, AHEAD = 8;

// ---- A RULE, packed in one whole number: up to two TERMS (a prop + wanted / not wanted), or SAME AS LAST
export const R_SAME = 1 << 12;
export const ruleOf = (a, aw, b = -1, bw = 0) => a | (aw << 5) | ((b + 1) << 6) | (bw << 11);
export const ruleA = r => r & 31, ruleAW = r => (r >> 5) & 1, ruleB = r => ((r >> 6) & 31) - 1, ruleBW = r => (r >> 11) & 1;
export const ruleSame = r => (r >> 12) & 1;
/** how much there is to read: 1 = one prop · 2 = a combined rule */
export const ruleTerms = r => (ruleSame(r) ? 1 : ruleB(r) >= 0 ? 2 : 1);
/** THE KIND of a rule (THE PACKAGE, PART 1 — the owner: "ONLY X → NO Y still turns the call round for most guests"): 0 = a NO rule ("NO
 * X": everyone else gets in) · 1 = an ONLY rule — it names who gets in ("ONLY X GET IN", every combined rule, SAME AS LAST). Before guest
 * `flipFrom` a change keeps the kind of the sign before it: ONLY → ONLY, NO → NO (another prop). A switch of kind only from guest 40. */
export const kindOf = r => (!ruleSame(r) && ruleB(r) < 0 && !ruleAW(r) ? 0 : 1);
/** what a change IS (the schedule's sKind) */
export const K_SIMPLE = 0, K_FLIP = 1, K_COMBI = 2, K_CFLIP = 3, K_SAME = 4;

// ---- A PARTY's flags (gF): a pair · guest A: VIP, banned (which troublemaker, 1 or 2), decoy · guest B: VIP, decoy
export const F_PAIR = 1, F_VIP_A = 2, F_BAN_SH = 2, F_BAN_M = 3 << 2, F_DECOY_A = 16, F_VIP_B = 32, F_DECOY_B = 64;
/** a guest's traits, packed: hair | face << 2 | neck << 4 (0 = none, 1–3 = TRAITS[area][n − 1]) */
export const traitOf = (t, area) => (t >> (area * 2)) & 3;
/** why the right call is what it is */
export const WHY_PASS = 0, WHY_BREAK = 1, WHY_VIP = 2, WHY_BANNED = 3, WHY_PAIR = 4;

const mix = (h, n) => Math.imul(h ^ (n | 0), 0x01000193) >>> 0;
const HATS = (1 << P_CAP) | (1 << P_COWBOY), SHADES = 1 << P_SHADES, VIP = 1 << P_VIP;

// ---- THE BAN TABLE (tuning.js BAN · BAN_T): a body never wears what it bans
/** a guest's traits as THE BAN TABLE's mask (bit = area × 3 + trait − 1) */
export function traitBits(t) {
  let m = 0;
  for (let a = 0; a < 3; a++) { const tr = (t >> (a * 2)) & 3; if (tr) m |= 1 << (a * 3 + tr - 1); }
  return m;
}
/** the body a guest gets: the one rolled, stepped to the next until nothing they wear is banned on it (no dice: the roll count stays) */
export function fitBody(b, p, t, avoid = 0, never = 0) {
  const tm = traitBits(t), n = BODIES.length;
  let first = -1;
  // (`never` = bodies that are OUT whatever else fits — a pair's width; a body that bans nothing is never in it for long: Rain)
  // (`avoid` = a mask of the bodies standing right next to them — the party before, the other half of a pair: never the same guest
  //  twice in a row when another body fits — the fresh-eyes review met Rain at the rope with Rain behind her)
  for (let k = 0; k < n; k++) { if (!(BAN[b] & p) && !(BAN_T[b] & tm) && !((never >> b) & 1)) { if (!((avoid >> b) & 1)) return b; if (first < 0) first = b; } b = (b + 1) % n; }
  return first < 0 ? b : first;
}
/** every prop tonight's rules can ask for, as one mask (the troublemaker's body bans none of them: they match the rule whenever they can) */
function familyMask(family) {
  const F = FAMILIES[family];
  let m = 0;
  for (let i = 0; i < F.main.length; i++) m |= 1 << F.main[i];
  for (let i = 0; i < F.side.length; i++) m |= 1 << F.side[i];
  return m;
}

export function createNight() {
  return {
    seed: 0, take: 0, T: TUNE, weather: 0, family: 0, house: 0, clash: 0,
    nban: 0, banT: new Int32Array(2), banL: new Int32Array(2), banAt: new Int32Array(4),
    sAt: new Int32Array(CH), sLen: new Int32Array(CH), sRule: new Int32Array(CH), sKind: new Int32Array(CH), sDark: new Int32Array(CH), sFlip: new Int32Array(CH), sn: 0, srng: 0,
    gP0: new Int32Array(LN), gT0: new Int32Array(LN), gL0: new Int32Array(LN), gP1: new Int32Array(LN), gT1: new Int32Array(LN), gL1: new Int32Array(LN),
    gF: new Int32Array(LN), gen: 0, gseg: 0,
  };
}

/** the house rules a prop family can meet on a DAY (THE COMPATIBILITY TABLE; never one a day never picks — H_NEVER: EARLY FLIP) */
export function housesFor(family, T = TUNE) {
  const out = [];
  for (let h = 1; h < HOUSES.length; h++) if (!CLASH[FAMILIES[family].id].includes(h) && !H_NEVER.includes(h) && (h !== H_DECOY || T.banned)) out.push(h);
  return out;
}

/**
 * THE NIGHT of a seed. `opts.family` / `opts.house` = THE LAB's FORCE (−1 = the seed's own; a forced pair that clashes is kept and
 * marked `clash`) · `opts.take` = another line on the same night (the night itself — weather, family, house rule, troublemaker —
 * reads the seed alone: the same troublemaker all day).
 */
export function resetNight(N, seed, T = TUNE, opts = {}) {
  N.seed = seed >>> 0; N.T = T; N.take = (opts.take | 0) >>> 0;
  let x = seedRng(mix(N.seed, 0x6e696768));
  x = nextRng(x); N.weather = x % WEATHERS.length;
  x = nextRng(x); N.family = Number.isInteger(opts.family) && opts.family >= 0 && opts.family < FAMILIES.length ? opts.family : x % FAMILIES.length;
  x = nextRng(x);
  const ok = housesFor(N.family, T), forced = Number.isInteger(opts.house) && opts.house >= 0 && opts.house < HOUSES.length;
  N.house = forced ? opts.house : ok[x % ok.length];
  N.clash = forced && N.house !== 0 && !ok.includes(N.house) && !H_NEVER.includes(N.house) ? 1 : 0;
  // (B2a-FIX 2: no window a guest, so no day's ramp of it — THE SHIFT CLOCK is the same for every night)
  // ---- BANNED TONIGHT: one troublemaker (DOUBLE TROUBLE: two) = ONE trait in each of TWO areas
  N.nban = T.banned ? (N.house === H_DOUBLE ? 2 : 1) : 0;
  N.banT[0] = 0; N.banT[1] = 0; N.banL[0] = 0; N.banL[1] = 0;
  const head = FAMILIES[N.family].slot === SL_HEAD;
  for (let k = 0; k < N.nban; k++) {
    for (let guard = 0; guard < 16; guard++) {
      let t = 0;
      if (head) {   // HEADWEAR NIGHT: the hats stay free for the rule — FACE (never the round glasses: sunglasses would hide them —
        // so: the moustache) + NECK. (The die is thrown all the same.)
        x = nextRng(x); t |= 2 << (TA_FACE * 2);
        x = nextRng(x); t |= (1 + (x % TRAITS[TA_NECK].length)) << (TA_NECK * 2);
      } else {
        x = nextRng(x); const skip = x % 3;   // the area left out
        for (let a = 0; a < 3; a++) if (a !== skip) { x = nextRng(x); t |= (1 + (x % TRAITS[a].length)) << (a * 2); }
      }
      N.banT[k] = t;
      // their body: the same at every visit — one that bans neither of their two traits nor anything tonight's rules can ask for
      x = nextRng(x); N.banL[k] = fitBody(x % 7, familyMask(N.family), t, 0, FAMILIES[N.family].slot === SL_WRIST ? BAND_LOOK : 0) | (((x >>> 4) % 8) << 3) | (1 << 6);
      if (k === 0 || t !== N.banT[0]) break;
    }
  }
  // … and when: the first visit never before guest `banFrom`; the return once, much later (the lab's `from`: a visit soon after it)
  for (let k = 0; k < 2; k++) {
    x = nextRng(x); let first = T.from > 0 ? T.from + 8 + (x % 12) : T.banFrom + (x % T.banSpan);
    if (k === 1 && first - N.banAt[0] < 6 && N.banAt[0] - first < 6) first = N.banAt[0] + 7;
    x = nextRng(x); let back = first + T.banBack + (x % T.banBackSpan);
    if (k === 1) { if (first === N.banAt[1]) first += 3; if (back === N.banAt[1] || back === N.banAt[0]) back += 3; }
    N.banAt[k * 2] = k < N.nban ? first : -1; N.banAt[k * 2 + 1] = k < N.nban ? back : -1;
  }
  // ---- THE SCHEDULE + THE LINE start empty; both are built ahead as they are asked for
  N.sn = 0; N.srng = seedRng(mix(mix(N.seed, 0x72756c65), N.take));
  N.gen = 0; N.gseg = 0;
  ensureLine(N, AHEAD);
  return N;
}

// ---- THE RULE SCHEDULE --------------------------------------------------------------------------------------------------------------
const pickOther = (list, x, not) => { let i = x % list.length; if (list[i] === not) i = (i + 1) % list.length; return list[i]; };

/**
 * does `rule` TURN ROUND a prop of the rule before it — A STRAIGHT OPPOSITE ("X GET IN" ↔ "NO X": a prop both signs name, wanted on one
 * and not on the other)? B2a-FIX 2 (the owner: "skateboard, no skateboard — you got that one wrong, and you can't even tell"): never
 * before guest `flipFrom`; from it, such a change is a FLIPPED sign (sFlip — the sign says FLIPPED in big letters).
 */
export function turned(prev, rule) {
  if (prev < 0 || ruleSame(prev) || ruleSame(rule)) return 0;
  const pa = ruleA(prev), paw = ruleAW(prev), pb = ruleB(prev), pbw = ruleBW(prev);
  const turns = (p, w) => (p === pa && w !== paw) || (pb >= 0 && p === pb && w !== pbw);
  return turns(ruleA(rule), ruleAW(rule)) || (ruleB(rule) >= 0 && turns(ruleB(rule), ruleBW(rule))) ? 1 : 0;
}

function addChange(N) {
  const c = N.sn, T = N.T, F = FAMILIES[N.family];
  if (c >= CH) return false;
  let x = N.srng;
  const at = c === 0 ? 0 : N.sAt[c - 1] + N.sLen[c - 1];
  const prev = c ? N.sRule[c - 1] : -1, pk = c ? N.sKind[c - 1] : -1, flipOk = at >= T.flipFrom;
  // ---- what kind of change. THE GENTLE FIRST MINUTE + NO STRAIGHT OPPOSITE EARLY (B2a-FIX 2): sign 1 · 2 · 3 = one prop each (a change
  // goes to ANOTHER prop: "COWBOY HATS GET IN → NO BALL CAPS") · sign 4 = the first COMBINED rule (guest ≥ 30) · sign 5 = one prop · sign 6
  // = the first FLIPPED sign (sign 5 turned round, guest ≥ 50) · then a mix that leans harder (simple 20 % · flip 25 % · combined 30 % ·
  // a flip inside a combined rule 25 %) — a flip never before `flipFrom`, a flip inside a combined rule never before `cflipFrom`.
  // (THE PACKAGE, PART 1: on a night whose signs are NO rules, sign 4 — due before guest 40 — stays a NO rule (THE SAME KIND, below): the
  //  layers then arrive ONE SIGN LATER — the first combined rule is sign 5, one prop, then the first FLIPPED sign. `L` = the layer.)
  const L = c > 3 && N.sKind[3] !== K_COMBI ? c - 1 : c;
  let kind;
  if (c <= 2) kind = K_SIMPLE;
  else if (L === 3) kind = K_COMBI;
  else if (L === 4) kind = K_SIMPLE;
  else if (L === 5) kind = flipOk ? K_FLIP : K_SIMPLE;
  else {
    x = nextRng(x);
    const r = x % 100;
    kind = r < 20 ? K_SIMPLE : r < 45 ? K_FLIP : r < 75 ? K_COMBI : K_CFLIP;
    if (kind === K_CFLIP && at < T.cflipFrom) kind = K_COMBI;
    if (N.house === H_FLIP && (c & 1)) kind = K_FLIP;   // (OFTEN FLIPPED — the lab's force only: every second sign is the last one flipped)
  }
  if ((kind === K_FLIP || kind === K_CFLIP) && !flipOk) kind = kind === K_FLIP ? K_SIMPLE : K_COMBI;
  if ((kind === K_COMBI || kind === K_CFLIP) && at < T.combiFrom) kind = K_SIMPLE;
  if (N.house === H_SAME && c >= 2 && L !== 3 && pk !== K_SAME && at >= T.sameFrom) { x = nextRng(x); if (x % 100 < T.samePct) kind = K_SAME; }
  // THE SAME KIND OF RULE before guest `flipFrom` (THE PACKAGE, PART 1): the night's first sign picks its kind; every change before guest
  // 40 keeps it — after a NO rule only another NO rule (no combined rule, no SAME AS LAST: both name who gets in), after an ONLY rule an
  // ONLY rule (a combined rule is one). −1 = free (the first sign, and from guest 40 on).
  const keep = c > 0 && at < T.flipFrom ? kindOf(prev) : -1;
  if (keep === 0 && kind !== K_SIMPLE) kind = K_SIMPLE;
  // ---- the rule itself
  const pa = prev >= 0 && !ruleSame(prev) ? ruleA(prev) : -1, pb = prev >= 0 && !ruleSame(prev) ? ruleB(prev) : -1;
  let rule = 0;
  if (kind === K_FLIP || kind === K_CFLIP) {
    if (prev < 0 || ruleSame(prev)) kind = K_SIMPLE;
    else if (pb < 0) { if (kind === K_FLIP) rule = ruleOf(pa, ruleAW(prev) ^ 1); }                 // the one-prop rule turns round (a K_CFLIP on it: a fresh combined rule with a NOT, below)
    else if (at >= T.cflipFrom) { rule = ruleOf(pa, 1, pb, ruleBW(prev) ^ 1); kind = K_CFLIP; }   // a flip INSIDE a combined rule (and back)
    else kind = K_SIMPLE;
  }
  if (kind === K_SIMPLE) {
    x = nextRng(x); const n = F.main.length + F.side.length;
    let i = x % n, a = i < F.main.length ? F.main[i] : F.side[i - F.main.length];
    for (let guard = 0; guard < n && (a === pa || a === pb); guard++) { i = (i + 1) % n; a = i < F.main.length ? F.main[i] : F.side[i - F.main.length]; }
    x = nextRng(x); rule = ruleOf(a, keep >= 0 ? keep : x % 100 < 65 ? 1 : 0);   // (the die is thrown all the same)
  } else if (kind === K_COMBI || (kind === K_CFLIP && rule === 0)) {
    // a combined rule: a main prop + the side prop — never one that turns round a prop of the last sign (that is only ever a FLIP),
    // never the last sign again. Tried in a fixed order from the dice: each main prop, the side wanted then not (the wanted one first).
    x = nextRng(x); const a0 = x % F.main.length;
    x = nextRng(x); const b0 = x % F.side.length;
    x = nextRng(x); const not = kind === K_CFLIP ? x & 1 : -1;   // (K_CFLIP: which way round — "BALL CAPS + NO SUNGLASSES" · "SUNGLASSES + NO BALL CAPS")
    rule = -1;
    for (let k = 0; k < F.main.length * F.side.length * 2 && rule < 0; k++) {
      const a = F.main[(a0 + (k >> 1)) % F.main.length], b = F.side[(b0 + Math.floor(k / (2 * F.main.length))) % F.side.length], alt = k & 1;
      const r = kind === K_COMBI ? (alt ? ruleOf(a, 1, b, 0) : ruleOf(a, 1, b, 1)) : (not ^ alt ? ruleOf(a, 1, b, 0) : ruleOf(b, 1, a, 0));
      if (r !== prev && !turned(prev, r)) rule = r;
    }
    if (rule < 0) { kind = K_SIMPLE; x = nextRng(x); const a = pickOther(F.main, x, pa); rule = ruleOf(a, a === pb ? ruleBW(prev) : 1); }
  } else if (kind === K_SAME) rule = R_SAME;
  // ---- how many guests until the next change: uneven, shorter late (never fewer than `lateLo`)
  let lo, hi;
  if (c === 0) { lo = T.chg0Lo; hi = T.chg0Hi; }
  else {
    const span = T.lateFull - T.lateFrom, f = c <= T.lateFrom ? 0 : c >= T.lateFull ? span : c - T.lateFrom;
    lo = T.gapLo - Math.floor((T.gapLo - T.lateLo) * f / span); hi = T.gapHi - Math.floor((T.gapHi - T.lateHi) * f / span);
  }
  x = nextRng(x); const len = lo + (x % (hi - lo + 1));
  // ---- THE SIGN GOES DARK for a few guests inside this stretch (never at a change: the sign is lit when it changes; never in the gentle
  // first minute)
  let dark = 0;
  x = nextRng(x);
  const pct = N.house === H_DARK ? T.darkNightPct : T.darkPct;
  if (kind !== K_SAME && ((N.house === H_DARK && c >= 1 && at >= T.darkNightFrom) || at >= T.darkFrom) && x % 100 < pct) {
    x = nextRng(x); const off = 2 + (x & 1);
    x = nextRng(x); let dl = T.darkLo + (x % (T.darkHi - T.darkLo + 1));
    if (off + dl > len - 1) dl = len - 1 - off;
    if (dl >= 2) dark = (off << 8) | dl;
  }
  N.sAt[c] = at; N.sLen[c] = len; N.sRule[c] = rule; N.sKind[c] = kind; N.sDark[c] = dark; N.sFlip[c] = turned(prev, rule); N.sn = c + 1; N.srng = x;
  return true;
}
/** the schedule covers guest g (and the change after it) */
export function ensureSched(N, g) {
  while (N.sn < 2 || N.sAt[N.sn - 1] <= g) if (!addChange(N)) break;
}
/** the change number whose stretch holds guest g (from a hint: the callers walk forward) */
export function changeAt(N, g, hint = 0) {
  ensureSched(N, g);
  let c = hint < N.sn ? hint : 0;
  if (N.sAt[c] > g) c = 0;
  while (c + 1 < N.sn && N.sAt[c + 1] <= g) c++;
  return c;
}
/** is the sign dark at guest g of change c's stretch */
export function darkAt(N, c, g) {
  const d = N.sDark[c];
  if (!d) return 0;
  const o = g - N.sAt[c] - (d >> 8);
  return o >= 0 && o < (d & 255) ? 1 : 0;
}

// ---- THE LINE ------------------------------------------------------------------------------------------------------------------------
/** the prop of tonight's `main` list a guest wears (−1: none — a VIP's gold band is not a colour) */
export function mainItem(N, p) {
  const m = FAMILIES[N.family].main;
  for (let i = 0; i < m.length; i++) if (p & (1 << m[i])) return m[i];
  return -1;
}
/** how many of troublemaker k's two traits a guest carries (2 = it IS them · 1 = a decoy) */
export function banMatch(N, k, t) {
  const b = N.banT[k];
  let n = 0;
  for (let a = 0; a < 3; a++) { const bt = (b >> (a * 2)) & 3; if (bt && bt === ((t >> (a * 2)) & 3)) n++; }
  return n;
}

let X = 0;   // the dice of the party being built (module scratch: nothing is allocated for a guest)
const roll = n => { X = nextRng(X); return X % n; };

function wear(p, prop) { return (p & ~SLOT_MASK[PROPS[prop].slot]) | (1 << prop); }
/** make a guest HAVE / NOT HAVE a prop (not having it: half the time they wear its neighbour instead — the near miss) */
function setTerm(N, p, prop, has) {
  if (has) return wear(p, prop);
  if (!(p & (1 << prop))) return p;
  p &= ~(1 << prop);
  const F = FAMILIES[N.family], list = F.main.includes(prop) ? F.main : F.side;
  if (list.length > 1 && roll(100) < 50) p = wear(p, pickOther(list, roll(list.length), prop));
  return p;
}
let oExtra = 0;   // dress()'s answer: the guest already carries their ONE extra thing
/** THE GENTLE FIRST MINUTE (B2a-FIX 2's review, round 5): before `combiFrom` a guest carries tonight's SIDE prop (a ticket, sunglasses …)
 * only when the sign names it — "she holds up a TICKET on ONLY BLUE WRISTBANDS", the night's first guest. Set by buildParty. */
let sideOff = 0;
function dress(N) {
  const T = N.T, F = FAMILIES[N.family], sideSlot = PROPS[F.side[0]].slot;
  let p = 0;
  oExtra = 0;
  if (roll(100) < T.wearMain) p |= 1 << F.main[roll(F.main.length)];
  if (roll(100) < T.wearSide) { const k = F.side[roll(F.side.length)]; if (!sideOff) p |= 1 << k; }
  // (B2a-FIX 2 — AT MOST ONE extra thing tonight's rules don't read: the first texture prop that comes up; the dice are thrown all the same)
  for (let i = 0; i < TEXTURE.length; i++) {
    const t = TEXTURE[i];
    if (t.slot === F.slot || t.slot === sideSlot) continue;
    if (roll(100) < t.pct) { const k = t.of[roll(t.of.length)]; if (!oExtra) { p |= 1 << k; oExtra = 1; } }
  }
  return p;
}
/**
 * A TRAIT THAT PASSES FOR A RULE PROP tonight (B2a-FIX 2 — NOTHING THAT PASSES FOR THE RULE): on a night whose rules can read SUNGLASSES
 * round glasses never appear; on a night whose rules can read a hat, a BANDANA never appears (a red glance on the head — THE BAN TABLE
 * already says so of Rex). The troublemaker never carries either on such a night (resetNight: FACE = the moustache + NECK).
 */
export function lookalike(N, area, trait) {
  const m = familyMask(N.family);
  return (area === TA_FACE && trait === 1 && (m & SHADES) !== 0) || (area === TA_HAIR && trait === 2 && (m & HATS) !== 0);
}
/** bend a dressed guest to PASS / BREAK the rule (`prev` = the main prop of the guest before, for SAME AS LAST) */
function bend(N, p, rule, pass, prev) {
  const F = FAMILIES[N.family];
  if (ruleSame(rule)) {
    if (pass && prev >= 0) return wear(p, prev);
    return wear(p, pickOther(F.main, roll(F.main.length), prev));
  }
  const a = ruleA(rule), aw = ruleAW(rule), b = ruleB(rule), bw = ruleBW(rule);
  if (b < 0) return setTerm(N, p, a, pass ? aw : aw ^ 1);
  if (pass) return setTerm(N, setTerm(N, p, a, aw), b, bw);
  if (roll(100) < N.T.nearPct) {   // the near miss: ONE of the two is right
    if (roll(2)) return setTerm(N, setTerm(N, p, a, aw ^ 1), b, bw);
    return setTerm(N, setTerm(N, p, a, aw), b, bw ^ 1);
  }
  return setTerm(N, setTerm(N, p, a, aw ^ 1), b, bw ^ 1);
}
/** does a guest's outfit hide a trait (a hair trait under a hat · round glasses under sunglasses) */
const hides = (p, area, trait) => (area === TA_HAIR && (p & HATS) !== 0) || (area === TA_FACE && trait === 1 && (p & SHADES) !== 0);

let oP = 0, oT = 0, oL = 0, oDecoy = 0;   // one built guest
let AV = 0;                                // the bodies a guest must not repeat (a mask): the party before them, their pair's other half
let NV = 0;                                // the bodies a guest can NOT be (a mask): too wide for the pair they stand in
/** the bodies too wide to stand in a pair beside a body `w` cm wide (w = the narrowest body: "beside anyone") */
function tooWide(w) { let m = 0; for (let b = 0; b < BODIES.length; b++) if (WIDE[b] + w > PAIR_WIDE) m |= 1 << b; return m; }
const NARROW = Math.min(...WIDE);
/** a guest with no `main` prop gets one that leaves the rule's answer as it is (the guest before a SAME AS LAST sign) */
function giveMain(N, p, rule, prev) {
  const F = FAMILIES[N.family], was = passes(N, rule, p, prev), o = roll(F.main.length);
  for (let n = 0; n < F.main.length; n++) { const q = wear(p, F.main[(o + n) % F.main.length]); if (passes(N, rule, q, prev) === was) return q; }
  return p;
}
/** role: 0 a guest · 1 a VIP · 2 a decoy · 3 the troublemaker `k`; `must` = wear one of tonight's main props */
function buildGuest(N, rule, role, k, pass, prev, must) {
  const T = N.T;
  let p, t = 0;
  oDecoy = 0;
  if (role === 3) {
    // THE TROUBLEMAKER: the two traits + a jacket (ONLY THE JACKET CHANGES between visits) + what the rule asks for — they match the
    // rule whenever they can, and are turned away all the same. Never a hat over a hair trait, never sunglasses over round glasses.
    // (B2a: an outfit is JACKET NIGHT's — on every other night the die is still thrown, the jacket stays home)
    t = N.banT[k];
    const jacket = TEXTURE[2].of[roll(TEXTURE[2].of.length)];
    p = FAMILIES[N.family].slot === SL_TORSO ? 1 << jacket : 0;
    p = bend(N, p, rule, true, prev);
    if (must && mainItem(N, p) < 0) p = giveMain(N, p, rule, prev);
    if (traitOf(t, TA_HAIR)) p &= ~SLOT_MASK[SL_HEAD];
    if (traitOf(t, TA_FACE) === 1) p &= ~SLOT_MASK[SL_FACE];
    p &= ~BAN[N.banL[k] & 7];   // (what their body bans is simply not worn)
    oP = p; oT = t; oL = N.banL[k]; roll(2);
    return;
  }
  p = bend(N, dress(N), rule, pass, prev);
  let extra = oExtra;
  if (role === 1) p = wear(p, P_VIP);
  if (must && mainItem(N, p) < 0 && !(p & VIP)) p = giveMain(N, p, rule, prev);
  // some trait of their own — never one a troublemaker wears (a decoy is made on purpose, below), never a hidden one, never one that
  // passes for a rule prop tonight, and only when they carry no other extra thing (AT MOST ONE)
  for (let a = 0; a < 3; a++) {
    if (roll(100) >= T.traitPct) continue;
    const tr = 1 + roll(TRAITS[a].length);
    if (extra || hides(p, a, tr) || lookalike(N, a, tr)) continue;
    let banned = false;
    for (let j = 0; j < N.nban; j++) if (traitOf(N.banT[j], a) === tr) banned = true;
    if (!banned) { t |= tr << (a * 2); extra = 1; }
  }
  let lookAv = 0;   // the bodies a decoy must not be: their own look IS the troublemaker's other trait
  if (role === 2 && N.nban) {
    // A DECOY: exactly ONE of a troublemaker's two traits (the one their outfit does not hide)
    const b = N.banT[roll(N.nban)];
    let a1 = -1, a2 = -1;
    for (let a = 0; a < 3; a++) if (traitOf(b, a)) { if (a1 < 0) a1 = a; else a2 = a; }
    if (roll(2)) { const s = a1; a1 = a2; a2 = s; }
    const a = !hides(p, a1, traitOf(b, a1)) ? a1 : !hides(p, a2, traitOf(b, a2)) ? a2 : -1;
    if (a >= 0) {
      const other = a === a1 ? a2 : a1;
      t = (t & ~(3 << (a * 2)) & ~(3 << (other * 2))) | (traitOf(b, a) << (a * 2));
      if (other >= 0) { const ob = 1 << (other * 3 + traitOf(b, other) - 1); for (let q = 0; q < BODIES.length; q++) if (LOOK_T[q] & ob) lookAv |= 1 << q; }
      oDecoy = 1;
    }
  }
  // their body: the one rolled, stepped on until it bans nothing they wear (THE BAN TABLE)
  const body = roll(7);
  oP = p; oT = t; oL = fitBody(body, p, t, AV | lookAv, NV) | (roll(8) << 3) | (roll(3) << 6);
}

function buildParty(N, i) {
  const T = N.T, m = i & LM;
  ensureSched(N, i + 1);
  while (N.gseg + 1 < N.sn && N.sAt[N.gseg + 1] <= i) N.gseg++;
  const c = N.gseg, rule = N.sRule[c], next = i + 1 >= N.sAt[c] + N.sLen[c] ? N.sRule[c + 1] : rule;
  X = seedRng(mix(mix(mix(N.seed, 0x6c696e65), N.take), i));
  { let named = 0; const F = FAMILIES[N.family]; for (let k = 0; k < F.side.length; k++) if (!ruleSame(rule) && (ruleA(rule) === F.side[k] || ruleB(rule) === F.side[k])) named = 1; sideOff = i < T.combiFrom && !named ? 1 : 0; }
  let ban = 0;
  for (let k = 0; k < N.nban; k++) if (i === N.banAt[k * 2] || i === N.banAt[k * 2 + 1]) ban = k + 1;
  const prev = i > 0 ? mainItem(N, N.gP0[(i - 1) & LM]) : -1;
  // a PAIR: never the troublemaker, never under SAME AS LAST (nor the guest right before one: "the last guest" is ONE guest)
  const pairRoll = roll(100);
  // (B2a-FIX 1: … and never on HANDS NIGHT, unless the lab forces PAIRS ALL NIGHT on it — two guests side by side, each with an open
  //  umbrella, do not fit a doorway 0.78 m wide at any size worth judging: THE COMPATIBILITY TABLE's own reason, for every pair)
  // (B2a-FIX 2 — THE GENTLE FIRST MINUTE: no pair before guest `pairsFrom`; PAIRS ALL NIGHT from `pairAllFrom`)
  const pair = !ban && !ruleSame(rule) && !ruleSame(next) && (N.house === H_PAIRS ? i >= T.pairAllFrom : i >= T.pairsFrom && FAMILIES[N.family].slot !== SL_BIG) && pairRoll < (N.house === H_PAIRS ? T.pairAllPct : T.pairPct);
  let f = pair ? F_PAIR : 0;
  const must = ruleSame(next) === 1;   // the guest before a SAME AS LAST sign always wears one of tonight's main props: there is something to match
  if (ban) {
    buildGuest(N, rule, 3, ban - 1, true, prev, must);
    f |= ban << F_BAN_SH;
    N.gP0[m] = oP; N.gT0[m] = oT; N.gL0[m] = oL; N.gP1[m] = 0; N.gT1[m] = 0; N.gL1[m] = 0;
  } else {
    // who passes: a single by `passPct`; a pair = both · exactly one breaks it · both break it
    let passA, passB = true;
    if (pair) { const r = roll(100); if (r < T.pairBoth) passA = true; else if (r < T.pairBoth + T.pairOne) { passA = roll(2) === 1; passB = !passA; } else { passA = false; passB = false; } }
    else passA = roll(100) < T.passPct;
    // (the bodies of the TWO parties before — B2a-FIX 2's review: "the same five people circling round the block", one guest twice in three)
    AV = 0;
    for (let b = 1; b <= 2 && i - b >= 0; b++) { const q = (i - b) & LM; AV |= (1 << (N.gL0[q] & 7)) | (N.gF[q] & F_PAIR ? 1 << (N.gL1[q] & 7) : 0); }
    for (let g = 0; g < (pair ? 2 : 1); g++) {
      // a VIP (the star lets them in: they mostly BREAK the rule) · a decoy (they mostly PASS it: turning them away is the strike)
      let role = 0, pass = g ? passB : passA;
      const r = roll(100), vipPct = N.house === H_VIP ? T.vipRushPct : T.vipPct, decoyPct = N.house === H_DECOY ? T.decoyNightPct : T.decoyPct;
      if (i >= T.vipFrom && (!pair || i >= T.vipPairFrom) && r < vipPct) { role = 1; if (!pair) pass = roll(100) >= T.vipFail; }
      else if (N.nban && i >= T.decoyFrom && r < vipPct + decoyPct) { role = 2; if (!pair) pass = roll(100) < T.decoyPass; }
      // (A PAIR STANDS SIDE BY SIDE WITH A CLEAR GAP: its first guest is one who can stand beside somebody, its second fits beside them)
      NV = (pair ? (g === 0 ? tooWide(NARROW) : tooWide(WIDE[N.gL0[m] & 7])) : 0) | (FAMILIES[N.family].slot === SL_WRIST ? BAND_LOOK : 0);
      buildGuest(N, rule, role, 0, pass, prev, must);
      if (g === 0) AV = 1 << (oL & 7);   // (a pair's second guest: anybody but the first — never twins, the parties before may repeat)
      if (g === 0) { N.gP0[m] = oP; N.gT0[m] = oT; N.gL0[m] = oL; if (role === 1) f |= F_VIP_A; if (oDecoy) f |= F_DECOY_A; N.gP1[m] = 0; N.gT1[m] = 0; N.gL1[m] = 0; }
      else { N.gP1[m] = oP; N.gT1[m] = oT; N.gL1[m] = oL; if (role === 1) f |= F_VIP_B; if (oDecoy) f |= F_DECOY_B; }
    }
    // (NEVER TWINS — B2a-FIX 2's review: a pair whose two guests could only be the same body read as a cloning glitch: they come alone)
    if (pair && (N.gL1[m] & 7) === (N.gL0[m] & 7)) { f &= ~(F_PAIR | F_VIP_B | F_DECOY_B); N.gP1[m] = 0; N.gT1[m] = 0; N.gL1[m] = 0; }
  }
  N.gF[m] = f;
}
/** the line is built up to party i (in order, into the ring) */
export function ensureLine(N, i) {
  while (N.gen <= i) { buildParty(N, N.gen); N.gen++; }
}

// ---- THE DOOR'S VERDICT ---------------------------------------------------------------------------------------------------------------
/** does an outfit pass a RULE (the rule alone — no star, no ban) */
export function passes(N, rule, p, prev) {
  if (ruleSame(rule)) { const it = mainItem(N, p); return it >= 0 && it === prev ? 1 : 0; }
  const a = ruleA(rule), b = ruleB(rule);
  if (((p >> a) & 1) !== ruleAW(rule)) return 0;
  if (b >= 0 && ((p >> b) & 1) !== ruleBW(rule)) return 0;
  return 1;
}
let vWhy = 0;
/** the right call for party i under a rule: 1 = LET IN · 0 = TURN AWAY (`whyOf()` = why) */
export function verdict(N, i, rule) {
  const m = i & LM, f = N.gF[m], prev = i > 0 ? mainItem(N, N.gP0[(i - 1) & LM]) : -1;
  if (f & F_BAN_M) { vWhy = WHY_BANNED; return 0; }
  const a = f & F_VIP_A ? 2 : passes(N, rule, N.gP0[m], prev);
  if (!(f & F_PAIR)) { vWhy = a === 2 ? WHY_VIP : a ? WHY_PASS : WHY_BREAK; return a ? 1 : 0; }
  const b = f & F_VIP_B ? 2 : passes(N, rule, N.gP1[m], prev);
  if (a && b) { vWhy = a === 2 || b === 2 ? WHY_VIP : WHY_PASS; return 1; }
  vWhy = a || b ? WHY_PAIR : WHY_BREAK;
  return 0;
}
export const whyOf = () => vWhy;

/** the sign's words for a rule (2–3 words; positive wording; never NOT-with-OR) */
export function ruleWords(rule) {
  if (ruleSame(rule)) return 'SAME AS LAST GETS IN';
  const a = ruleA(rule), b = ruleB(rule), aw = ruleAW(rule), bw = ruleBW(rule);
  // (B2a-FIX 2 — the fresh-eyes reviewer as a first-timer: "COWBOY HATS GET IN" read as "cowboy hats are welcome TOO" — a one-prop
  //  rule says ONLY; and every combined rule ends GET IN, its NOT one too: "HOODIES + NO PARROTS" was the one sign without it)
  if (b < 0) return aw ? `ONLY ${PROPS[a].many} GET IN` : `NO ${PROPS[a].many}`;
  if (aw && bw) return `${PROPS[a].short} + ${PROPS[b].short} GET IN`;
  return `${PROPS[a].short} + NO ${PROPS[b].short} GET IN`;
}
// ---- WHAT DECIDED IT (B2a-FIX 1 — THE MISS CARD: it RINGS the deciding prop on the guest and names the RIGHT CALL) ------------------------
/** what decided a call (explain()'s answer, module scratch): the guest of the party it is about (0 · 1 = a pair's second · −1 = both) ·
 * the deciding prop (−1 = none: the star / the ban / "the same as last") · does that guest HAVE it · a second prop (a combined rule
 * they pass on both terms; −1 = none) · the right call (1 = LET IN) · why (whyOf()'s) */
export const WHAT = { g: 0, prop: -1, has: 0, prop2: -1, has2: 0, call: 0, why: 0 };
/** one guest against a rule → the term that decides it: sets WHAT.prop / WHAT.has (+ prop2 when BOTH terms of a combined rule are met) */
function term(N, rule, p, prev) {
  WHAT.prop2 = -1; WHAT.has2 = 0;
  if (ruleSame(rule)) { const it = mainItem(N, p); WHAT.prop = it >= 0 ? it : prev; WHAT.has = it >= 0 ? 1 : 0; return; }
  const a = ruleA(rule), b = ruleB(rule), ha = (p >> a) & 1, hb = b >= 0 ? (p >> b) & 1 : 0;
  if (ha !== ruleAW(rule) || b < 0) { WHAT.prop = a; WHAT.has = ha; return; }       // (the first term decides — or it is the only one)
  if (hb !== ruleBW(rule)) { WHAT.prop = b; WHAT.has = hb; return; }                 // (… the second one breaks it)
  WHAT.prop = a; WHAT.has = ha; WHAT.prop2 = b; WHAT.has2 = hb;                            // (both met: both are why)
}
/**
 * WHAT DECIDED the right call for party i under a rule → WHAT (pure; the same verdict() the door uses). A VIP: their star. The
 * troublemaker: the ban. A pair: the guest who breaks the rule (the first of two); both pass → guest −1.
 */
export function explain(N, i, rule) {
  const m = i & LM, f = N.gF[m], prev = i > 0 ? mainItem(N, N.gP0[(i - 1) & LM]) : -1;
  WHAT.call = verdict(N, i, rule); WHAT.why = vWhy; WHAT.g = 0; WHAT.prop = -1; WHAT.has = 0; WHAT.prop2 = -1; WHAT.has2 = 0;
  if (f & F_BAN_M) return WHAT;
  const pa = f & F_VIP_A ? 2 : passes(N, rule, N.gP0[m], prev);
  if (!(f & F_PAIR)) {
    if (pa === 2) { WHAT.prop = P_VIP; WHAT.has = 1; } else term(N, rule, N.gP0[m], prev);
    return WHAT;
  }
  const pb = f & F_VIP_B ? 2 : passes(N, rule, N.gP1[m], prev);
  if (pa && pb) { WHAT.g = -1; if (pa === 2 || pb === 2) { WHAT.g = pa === 2 ? 0 : 1; WHAT.prop = P_VIP; WHAT.has = 1; } else term(N, rule, N.gP0[m], prev); return WHAT; }
  WHAT.g = pa ? 1 : 0; term(N, rule, WHAT.g ? N.gP1[m] : N.gP0[m], prev);
  return WHAT;
}

export { FAMILIES, HOUSES, WEATHERS };
