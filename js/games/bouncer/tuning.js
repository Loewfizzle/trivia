// THE BOUNCER — THE TUNING TABLE + THE TABLES (B1 — docs/bouncer.md "THE TUNING TABLE"). ONE place for every number of the rules.
// PURE + INTEGERS ONLY: ticks (60 a second), guests, percents, points — never a fraction (tests/bouncer-engine.test.mjs lints this file).
// A run is judged with ITS table (`engine.js#tuneOf`): a number changed here is a new rule set for B3's judge.

export const TICK_HZ = 60;
/** THE INPUT of a tick: nothing · the LEFT half = TURN AWAY · the RIGHT half = LET IN */
export const IN_NONE = 0, IN_AWAY = 1, IN_LET = 2;
/** the hidden stop of every endless game (the site's rule): 30:00 */
export const CEILING_TICKS = 30 * 60 * TICK_HZ;
/** the most calls a run's log holds (30:00 at one call every `lock` ticks is 13,500) */
export const MAX_CALLS = 16384;
/** the run log's version (a call = guest index · side · tick) — 2 = B2a's rule set (THE BAN TABLE, the texture of the street) ·
 * 3 = B2a-FIX 1's (the troublemaker's traits: six, two an area — no face paint, no pigtails, no gold chain, no afro; a bandana · a pair fits the doorway) */
export const LOG_V = 3;

// ---- THE PROPS the rules read. A prop's index = its bit in a guest's prop mask. One prop a SLOT (a body area).
export const SL_HEAD = 0, SL_FACE = 1, SL_TORSO = 2, SL_BIG = 3, SL_SMALL = 4, SL_SHOULDER = 5, SL_WRIST = 6;
export const P_CAP = 0, P_COWBOY = 1, P_PHONES = 2, P_SHADES = 3, P_LEATHER = 4, P_HOODIE = 5, P_HAWAII = 6, P_TRACK = 7,
  P_UMBRELLA = 8, P_BOARD = 9, P_BALLOON = 10, P_BOOMBOX = 11, P_GLOW = 12, P_PHONE = 13, P_TICKET = 14, P_PARROT = 15,
  P_GREEN = 16, P_PINK = 17, P_BLUE = 18, P_ORANGE = 19, P_VIP = 20;
/** `many` = the sign's words for a rule of ONE prop · `short` = inside a combined rule (2–3 words a sign) · `one` = what ONE guest has
 * (THE MISS CARD's words: "NO COWBOY HAT → TURN AWAY") */
export const PROPS = Object.freeze([
  { id: 'cap', slot: SL_HEAD, many: 'CAPS', short: 'CAPS', one: 'CAP' },
  { id: 'cowboy', slot: SL_HEAD, many: 'COWBOY HATS', short: 'COWBOY HATS', one: 'COWBOY HAT' },
  { id: 'headphones', slot: SL_HEAD, many: 'HEADPHONES', short: 'HEADPHONES', one: 'HEADPHONES' },
  { id: 'sunglasses', slot: SL_FACE, many: 'SUNGLASSES', short: 'SUNGLASSES', one: 'SUNGLASSES' },
  { id: 'leather', slot: SL_TORSO, many: 'LEATHER JACKETS', short: 'LEATHER', one: 'LEATHER JACKET' },
  { id: 'hoodie', slot: SL_TORSO, many: 'HOODIES', short: 'HOODIES', one: 'HOODIE' },
  { id: 'hawaiian', slot: SL_TORSO, many: 'HAWAIIAN SHIRTS', short: 'HAWAIIAN', one: 'HAWAIIAN SHIRT' },
  { id: 'tracksuit', slot: SL_TORSO, many: 'TRACKSUITS', short: 'TRACKSUITS', one: 'TRACKSUIT' },
  { id: 'umbrella', slot: SL_BIG, many: 'UMBRELLAS', short: 'UMBRELLAS', one: 'UMBRELLA' },
  { id: 'skateboard', slot: SL_BIG, many: 'SKATEBOARDS', short: 'SKATEBOARDS', one: 'SKATEBOARD' },
  { id: 'balloon', slot: SL_BIG, many: 'BALLOONS', short: 'BALLOONS', one: 'BALLOON' },
  { id: 'boombox', slot: SL_BIG, many: 'BOOMBOXES', short: 'BOOMBOXES', one: 'BOOMBOX' },
  { id: 'glow', slot: SL_SMALL, many: 'GLOW STICKS', short: 'GLOW STICKS', one: 'GLOW STICKS' },
  { id: 'phone', slot: SL_SMALL, many: 'PHONES', short: 'PHONES', one: 'PHONE' },
  { id: 'ticket', slot: SL_SMALL, many: 'TICKETS', short: 'TICKETS', one: 'TICKET' },
  { id: 'parrot', slot: SL_SHOULDER, many: 'PARROTS', short: 'PARROTS', one: 'PARROT' },
  { id: 'green', slot: SL_WRIST, many: 'GREEN WRISTBANDS', short: 'GREEN', one: 'GREEN WRISTBAND', cuff: 'dotted' },
  { id: 'pink', slot: SL_WRIST, many: 'PINK WRISTBANDS', short: 'PINK', one: 'PINK WRISTBAND', cuff: 'striped' },
  { id: 'blue', slot: SL_WRIST, many: 'BLUE WRISTBANDS', short: 'BLUE', one: 'BLUE WRISTBAND', cuff: 'checked' },
  { id: 'orange', slot: SL_WRIST, many: 'ORANGE WRISTBANDS', short: 'ORANGE', one: 'ORANGE WRISTBAND', cuff: 'plain' },
  { id: 'vip', slot: SL_WRIST, many: 'VIP', short: 'VIP', one: 'VIP STAR' },
]);
/** every prop of a slot, as one mask (a guest wears ONE prop a slot: setting one clears these first) */
export const SLOT_MASK = Object.freeze([0, 1, 2, 3, 4, 5, 6].map(s => PROPS.reduce((m, p, i) => (p.slot === s ? m | (1 << i) : m), 0)));

// ---- THE PROP FAMILIES: a night's rules read ONE family — `main` (one slot: a guest wears one of them) + `side` (another slot,
// so a combined rule "main + side" can be worn together). `tex` = how often (percent) a guest wears something from the OTHER slots.
export const FAMILIES = Object.freeze([
  { id: 'head', name: 'HEADWEAR NIGHT', slot: SL_HEAD, main: [P_CAP, P_COWBOY, P_PHONES], side: [P_SHADES] },
  { id: 'hands', name: 'HANDS NIGHT', slot: SL_BIG, main: [P_UMBRELLA, P_BOARD, P_BALLOON, P_BOOMBOX], side: [P_GLOW, P_PHONE] },
  { id: 'jacket', name: 'JACKET NIGHT', slot: SL_TORSO, main: [P_LEATHER, P_HOODIE, P_HAWAII, P_TRACK], side: [P_PARROT] },
  { id: 'wrist', name: 'WRISTBAND NIGHT', slot: SL_WRIST, main: [P_GREEN, P_PINK, P_BLUE, P_ORANGE], side: [P_TICKET] },
]);
/** what a guest wears from the slots tonight's rules do NOT read (percent a slot; the texture of the street). B2a: hand things come
 * out on HANDS NIGHT only, outfits + parrots on JACKET NIGHT only (0 here) — their sprites are fetched on that night alone. */
export const TEXTURE = Object.freeze([
  { slot: SL_HEAD, pct: 16, of: [P_CAP, P_COWBOY, P_PHONES] },
  { slot: SL_FACE, pct: 10, of: [P_SHADES] },
  { slot: SL_TORSO, pct: 0, of: [P_LEATHER, P_HOODIE, P_HAWAII, P_TRACK] },
  { slot: SL_BIG, pct: 0, of: [P_UMBRELLA, P_BOARD, P_BALLOON, P_BOOMBOX] },
  { slot: SL_SMALL, pct: 0, of: [P_GLOW, P_PHONE] },
  { slot: SL_SHOULDER, pct: 0, of: [P_PARROT] },
  { slot: SL_WRIST, pct: 20, of: [P_GREEN, P_PINK, P_BLUE, P_ORANGE] },
]);

// ---- THE CAST (B2a): a guest's `look` = body | hue << 3 | variant << 6 — body 0–6 = one of the seven rendered guests, in this order.
export const BODIES = Object.freeze(['snow', 'rain', 'victoria', 'ellie', 'rex', 'jay', 'phil']);
/**
 * THE BAN TABLE: what a body NEVER wears (THE READABILITY TEST decides it — /bouncer-lab?read). BAN[body] = a mask of PROPS ·
 * BAN_T[body] = a mask of the nine traits (bit = area × 3 + trait − 1). The line steps a guest to the next body until nothing they
 * wear is banned (night.js#fitBody) — so at least ONE body must ban nothing (rain: the walk always ends).
 */
// (B2a's verdicts — the fresh-eyes review of THE READABILITY SHEET, docs/games/passes/bouncer-b2a.md "THE READABILITY TABLE" — then
//  B2a-FIX 1's: every prop re-fitted REAL SIZE from the body's own parts; what the rig can not fit (`nofit` in the pack) or THE
//  AUTOMATIC CHECK / the tile-by-tile review fails is banned HERE — docs/games/passes/bouncer-b2a-fix1.md "THE BAN TABLE". The four
//  OUTFITS a body never wears are not packed either: scripts/bouncer-render/bn_common.py#OUTFIT_SKIP — tests/bouncer-lab.test.mjs holds
//  the two lists together. RAIN bans nothing: the walk to the next body always ends.)
const TOPS = (1 << P_LEATHER) | (1 << P_HOODIE) | (1 << P_HAWAII) | (1 << P_TRACK), CUFFS = (1 << P_GREEN) | (1 << P_PINK) | (1 << P_BLUE) | (1 << P_ORANGE);
const HELD = (1 << P_UMBRELLA) | (1 << P_BOARD) | (1 << P_BALLOON) | (1 << P_BOOMBOX) | (1 << P_GLOW) | (1 << P_PHONE) | (1 << P_TICKET);
export const BAN = Object.freeze([
  (1 << P_LEATHER) | (1 << P_CAP),                                            // snow: black leather over his own dark tee; a cap on the skull leaves his quiff standing through its crown, a dark gap over its peak (the review)
  0,                                                                          // rain
  (1 << P_CAP) | (1 << P_COWBOY) | TOPS | (1 << P_PARROT) | CUFFS,            // victoria: a hat sits on the SKULL — her beehive stands 12 cm over it; no shoulder beside her face for a parrot; her dress stays over every top; her wrists wear her own black bangles: a colour band sits up her forearm beside them (the review)
  (1 << P_CAP) | (1 << P_COWBOY) | (1 << P_HOODIE) | (1 << P_TRACK) | (1 << P_PARROT) | (1 << P_BOOMBOX),   // ellie: a boombox on her shoulder hangs beside her head, her fist on its speaker, not its handle (the review's round 5); a hat her head's size is wider than the doorway, and her ponytail stands over it; teal / blue over her own denim; a parrot floats beside her neck (the review)
  1 << P_PHONES,                                                              // rex: on his narrow head, under his tall skull, headphones are a hair-thin hoop with two small cups (the review)
  (1 << P_CAP) | (1 << P_COWBOY) | TOPS | (1 << P_PARROT),                    // jay: his hair stands through a hat's brim and behind its crown (the review: "a pink crescent + a floating red peak"); his chest stands at the rope's height — a top on him is behind the rope (and his own IS a white track jacket); no shoulder beside his long face for a parrot
  HELD | CUFFS,                                                               // phil: his short open hand, out beside him, HOLDS nothing — every held thing floats by it, a band on it is at the doorway's edge (the review); his VIP band stays
]);
// the traits (bit = area × 3 + trait − 1: mohawk 0 · bandana 1 · round glasses 3 · moustache 4 · scarf 6 · bow tie 7 — TRAIT_KEYS)
export const BAN_T = Object.freeze([
  0, 0,
  1 | (1 << 3) | (1 << 7),             // victoria: no mohawk in the beehive; her own round eye make-up reads as glasses (LOOK_T); a bow tie is lost under her necklaces (the review)
  1 | (1 << 4) | (1 << 7),             // ellie: the ponytail (no mohawk); 4 mm between her nose and her mouth: no upper lip for a moustache; a real-size bow tie is as wide as her whole chest (the review)
  (1 << 1) | (1 << 3) | (1 << 4),      // rex: a bandana on his small head is the same red glance as a cap; white round glasses on his small white eyes are just bigger eyes; a moustache his lip's size is a speck (the review)
  (1 << 3) | (1 << 4) | (1 << 6),      // jay: white round glasses on his white eyeballs are just wider eyes; no upper lip for a moustache; his neck stands at the screen's bottom edge — a scarf there is a ring (the review)
  1 | (1 << 3) | (1 << 6),             // phil: a mohawk on his full quiff is a pink tiara (the review); his eyes are 44 mm apart — a round lens that covers one runs into the other; no neck for a scarf to wrap (two red bars on his chest — the review)
]);

/**
 * HOW WIDE A BODY STANDS (cm at the rope, arms down or one raised — the wider —, hair and all — the pack's own sprites; tests/bouncer-lab.test.mjs holds the two
 * together) and THE PAIR'S WIDTH: two guests stand SIDE BY SIDE WITH A CLEAR GAP in a doorway that shows 0.78 m — a pair whose two
 * bodies are wider than PAIR_WIDE together would have to stand under 0.6 × to fit. Such a pair is never made: Ellie (her ponytail),
 * Rex and Phil come to the door alone (night.js#buildParty).
 */
export const WIDE = Object.freeze([57, 51, 51, 89, 86, 55, 99]), PAIR_WIDE = 124;

/**
 * A BODY'S OWN LOOK THAT READS AS A TRAIT (the same bits as BAN_T): Victoria's round eye make-up reads as ROUND GLASSES. Such a body
 * never carries a troublemaker's OTHER trait as a decoy on a night that trait's partner is theirs by nature — "round glasses + a
 * scarf" must only ever be the troublemaker (night.js#buildGuest).
 */
export const LOOK_T = Object.freeze([0, 0, 1 << 3, 0, 0, 0, 0]);

// ---- THE NIGHT'S WEATHER (the view's; the rules never read it)
export const WEATHERS = Object.freeze(['DRIZZLE', 'DOWNPOUR', 'FOG', 'AFTER THE RAIN']);

// ---- THE HOUSE RULES. 0 = no house rule: the sim's PLAIN NIGHT + the lab's FORCE — never a day's pick.
export const H_PLAIN = 0, H_PAIRS = 1, H_DOUBLE = 2, H_SAME = 3, H_DARK = 4, H_FLIP = 5, H_VIP = 6, H_DECOY = 7;
export const HOUSES = Object.freeze([
  { id: 'plain', name: 'NO HOUSE RULE', line: 'A plain night at the door', mark: '·' },
  { id: 'pairs', name: 'PAIRS ALL NIGHT', line: 'They come in twos from the first guest — BOTH must pass', mark: '2' },
  { id: 'double', name: 'DOUBLE TROUBLE', line: 'TWO troublemakers are banned tonight', mark: '!!' },
  { id: 'same', name: 'SAME AS LAST', line: 'Some signs say SAME AS LAST: in only if they match the guest before', mark: '=' },
  { id: 'dark', name: 'SIGN GOES DARK', line: 'The sign cuts out — keep the rule in your head', mark: '◐' },
  { id: 'flip', name: 'EARLY FLIP', line: 'The rule flips early and often', mark: '⇄' },
  { id: 'vip', name: 'VIP RUSH', line: 'Gold stars everywhere — a VIP always gets in', mark: '★' },
  { id: 'decoy', name: 'DECOY NIGHT', line: 'Lookalikes all night — ONE trait is not banned', mark: '?' },
]);
/**
 * THE COMPATIBILITY TABLE: a prop family never meets a house rule it clashes with (family id → the house rules it refuses).
 *   hands ✕ PAIRS ALL NIGHT — two guests side by side each holding an open umbrella / a balloon cover each other
 *   wrist ✕ VIP RUSH — the gold band sits where the colour cuff does: a third of the line would wear no colour at all
 * DECOY NIGHT needs BANNED in play (`TUNE.banned`).
 */
export const CLASH = Object.freeze({ head: [], hands: [H_PAIRS], jacket: [], wrist: [H_VIP] });

// ---- THE TROUBLEMAKER'S TRAITS: three body areas, up to three traits each; a troublemaker = ONE trait in each of TWO areas.
// A trait is never hidden: a HAIR trait is never under a cap / cowboy hat, ROUND GLASSES never under sunglasses — so on HEADWEAR
// NIGHT a troublemaker's areas are FACE (never the round glasses: the moustache) + NECK: every hat stays free for the rule.
// (B2a-FIX 1 — the owner, Dec 14: real-size traits that read at a glance. GONE: FACE PAINT (a smear), PIGTAILS (two blue horns
//  that read as broken headphones on HEADPHONES night), the GOLD CHAIN (a medal — and gold is the VIP's colour) — and, by the
//  fresh-eyes review of the re-rendered sheet, the AFRO (a smooth brown ball: a ball hat) and the BIG BEARD the owner asked for
//  (built twice, it read as shaving foam / a ruff under a bare chin): a trait that can not be made right is not shipped wrong.
//  SIX traits, two an area — twelve troublemakers.)
export const TA_HAIR = 0, TA_FACE = 1, TA_NECK = 2;
export const TRAITS = Object.freeze([
  ['MOHAWK', 'BANDANA'],
  ['ROUND GLASSES', 'MOUSTACHE'],
  ['SCARF', 'BOW TIE'],
]);
/** a trait's sprite key, by THE BAN TABLE's bit (area × 3 + trait − 1; '' = no such trait) */
export const TRAIT_KEYS = Object.freeze(['mohawk', 'bandana', '', 'roundglasses', 'moustache', '', 'scarf', 'bowtie', '']);

/** THE SPEED TIERS: the guest count a tier starts at; past the table one more every `tierStep` guests — for ever (no top tier) */
export const TIER_AT = Object.freeze([0, 6, 14, 24, 36, 50, 66, 84, 104, 126, 150]);

export const TUNE = Object.freeze({
  // ---- a run
  strikes: 3,        // THREE STRIKES end it
  banned: 1,         // BANNED TONIGHT is in play (DECOY NIGHT needs it)
  intro: 120,        // the troublemaker's flash at the start of every try, ticks (2 s); taps do nothing in it
  intro2: 150,       // … with TWO troublemakers (DOUBLE TROUBLE)
  buzz: 30,          // a strike pauses the line on the buzzer (0.5 s)
  flick: 30,         // the sign flickers (0.5 s), THEN changes
  lock: 8,           // a guest can be called from this many ticks after stepping up (a double tap never calls a guest unseen)
  from: 0,           // THE LAB's "start further up the line": guests skipped
  speedPct: 100,     // THE LAB's speed ×: percent (150 = the line half again as fast)
  // ---- THE CURVE: walk = the ticks a guest takes to reach the rope · win = their window AT the rope (then TOO SLOW).
  // value(tier) = min + (first − min) × K / (K + tier − 1), K in TENTHS: fast at first, then it flattens toward `min` — it never gets
  // there (no wall)
  walk0: 30, walkMin: 9, walkK: 20,
  win0: 120, winMin: 16, winK: 20,
  tierStep: 30,
  freshAdd: 24,      // the first guest under a new rule waits this much longer (the new sign has to be read)
  pairWin: 130,      // a PAIR waits this percent of a single's window (two guests to read)
  slowN: 2,          // after a NEW combined rule the line slows for this many guests …
  slowPct: 150,      // … to this percent of their walk + window
  // ---- THE SCORE
  base: 10,          // a right call = base × the speed tier × the streak multiplier
  streak2: 5, streak3: 12, streak4: 20,   // right calls in a row for ×2 · ×3 · ×4 (THE CAP)
  freshX: 3,         // the first right call after a rule change: + this × (base × tier)
  pairPts: 200,      // a pair's right call, percent of a single's
  banX: 5,           // turning the troublemaker away: + this × (base × tier)
  // ---- THE RULE CHANGES (guests between two changes)
  chg0Lo: 6, chg0Hi: 8,       // the first change
  flip0Lo: 3, flip0Hi: 4,     // … on EARLY FLIP
  gapLo: 8, gapHi: 14,        // early
  lateLo: 5, lateHi: 9,       // late
  lateFrom: 6, lateFull: 12,  // the change number the gaps start shrinking at · are fully late at
  // ---- WHAT ARRIVES WHEN (the guest index a new thing may first appear at)
  pairsFrom: 30,     // PAIRS (layer 4)
  darkFrom: 70,      // THE SIGN GOES DARK
  cflipFrom: 100,    // a flip INSIDE a combined rule ("CAPS + NO SUNGLASSES")
  vipPairFrom: 130,  // a VIP inside a pair
  // ---- THE LINE (percents)
  passPct: 50,       // a guest passes the rule
  nearPct: 70,       // a guest who fails a combined rule wears ONE of the two
  pairPct: 26, pairAllPct: 48,
  pairBoth: 45, pairOne: 40,          // a pair: both pass · exactly one fails (the rest: both fail)
  vipFrom: 4, vipPct: 6, vipRushPct: 18,
  vipFail: 70,       // a VIP breaks the rule this often (the star is what lets them in)
  decoyPct: 6, decoyNightPct: 18,
  decoyPass: 65,     // a decoy passes the rule this often (turning them away = the strike)
  traitPct: 12,      // a guest carries some trait of an area (never the banned two together)
  wearMain: 78,      // tonight's family: a guest wears one of its `main` props
  wearSide: 45,      // … and its `side` prop
  // ---- BANNED TONIGHT
  banFrom: 15, banSpan: 22,           // the troublemaker's first visit: guest banFrom … banFrom + banSpan − 1
  banBack: 45, banBackSpan: 40,       // the return (once): this much later
  // ---- THE SIGN GOES DARK
  darkPct: 22, darkNightPct: 55,      // a stretch between two changes has a dark spell
  darkLo: 3, darkHi: 5,               // … of this many guests
  // ---- SAME AS LAST (the house rule): a change is a SAME AS LAST sign this often (from the 3rd change)
  samePct: 30,
  // ---- THE MATCH CLOCK (B4): one "guest" of the schedule every this many ticks
  clockPer: 54,
});
