// BOT BLITZ — THE SOUND HOOKS (docs/botblitz.md "THE SOUND HOOKS"): ONE hook an event. ears.js reads each tick of the run and calls them, sound.js (handed to `setPlayer`)
// turns them into sounds; without a player the game is silent and the same. A hook that throws never reaches the game.
export const CUES = Object.freeze({
  PLUS: 'gate-plus', MINUS: 'gate-minus', TIMES: 'gate-times', DIVIDE: 'gate-divide',   // a gate passed, by its kind → { n, from, to }
  BURST: 'times-burst',                                                                  // the × burst's shockwave → { from, to }
  LOST: 'bot-lost',                                                                      // a body left the army → { left } (one a body, at most one a frame)
  TICK: 'count-tick',                                                                    // the count moved a step → { shown, up }
  GUN: 'gun-up',                                                                         // a gun gate taken → the gate's event, n = the new level
  COUNT: 'gate-count',                                                                   // a + or − counts up as it is shot → { i, side, n (signed), face (the army faces it) } (at most one a side a tick)
  FLIP: 'gate-flip',                                                                     // … and it went through 0 → { i, side, n, face }: n 0 = white, over 0 = a − is a + now
  MISS: 'missed-more',                                                                   // the other side had more → { n } (no buzz: the owner)
  DOWN: 'target-down',                                                                   // an enemy, a rock or a pod is shot down → { kind, x, f, n = bots back, gold }
  HIT: 'contact',                                                                        // bots + a crowd trade 1 : 1 → { kind, n } (many a second: rate-limit it)
  LIFT: 'beam-lift', CRASH: 'rock-crash', SHIELDED: 'shield-burst',                      // the beam takes some · a rock runs into the army · a crowd or a rock bursts on the shield
  HUNT: 'ufo-hunts', LOCK: 'missile-lock', BLAST: 'missile-hits', SWOOP: 'ufo-swoops',                      // THE UFO (P3D): he hangs up there (silent) · the ring locks + the missile leaves → { x, n = which of the three } · it lands → { n, him } · he comes down
  PART: 'brute-breaks', ROAR: 'brute-roars', RUN: 'brute-charges', TRAMPLE: 'brute-tramples', SLAM: 'brute-in-the-rail',   // THE BRUTE: plates (1), an arm (2) → { n } · the lane is locked · he runs · … over them → { n, him } · … into the rail
  GONE: 'enemy-gone',                                                                    // a hunter leaves → { kind, n = the bots he keeps }
  STRAY: 'stray-in', SPECIAL: 'special-on', SPENT: 'special-off', VOLLEY: 'rockets-off', BOOM: 'rocket-hit', ZAP: 'arc-strike',
  FIRE: 'army-fires', METAL: 'shot-on-metal',                                            // every tick → { gun, hits (a second), mega (his cannon) } · a shot met a × ÷ or gun gate, or gray steel → { side }
  ROLL: 'rock-rolls', CHIP: 'rock-shot',                                                 // every tick → { near: 0 (none) – 1 } · a rock lost a number → { id, left, half (it just went under half) }
  STEP: 'brute-step', BEAM: 'beam-on', CHARGE: 'army-charges',                          // a foot of the brute lands → { k = how loud } · every tick → { on: 0 – 1, from the lock on } · the magenta army starts to run
  MEGA: 'mega-on', FADE: 'mega-fading', CRUSH: 'mega-crush', UNMEGA: 'mega-burst',         // the army is ONE → { n } · his last second · he runs over something → { kind } · the burst
  TREAD: 'mega-step', SLICE: 'laser-cut', CLEAN: 'laser-clean', HUM: 'laser-near',        // his foot lands · a laser gate took some → { n } · … or nobody · every tick → { near: 0 – 1 }
  DOCK: 'ship-in', BANK: 'ship-banks', UNDOCK: 'ship-out',                                // the mothership comes → { ride, zone } · the army's number goes into the score → { n, from, to } · it is gone
  CRACK: 'armor-crack', REPAIR: 'armor-fix', HEART: 'cracked',                            // THE LEADER's armour breaks → { by } · his plates are back → { how: 0 the ship, 1 a SHIELD } · every tick → { on: 0 – 1, only while a hit would END the run (P4C: danger.js) }
  KNOCK: 'bolt-on-shutters',                                                              // your bolts bounce off his shut core: gray steel, quietly (P4C)
  SAFE: 'army-is-enough',                                                                 // red turns blue: from now on his bots would save him (P4C)
  SAVE: 'army-saves',                                                                     // THE ARMY SAVES HIM (P4B) → { n = what it cost, left = how many saves are left }
  AVALANCHE: 'avalanche', RUMBLE: 'avalanche-rolls',                                       // (P3E) the shout, 1.5 s before the first row → { n = the rows } · every tick → { on: 0 – 1, from the shout to the last row }
  PICK: 'right-pick', READY: 'rampage-ready', RAMPAGE: 'rampage-on', CALM: 'rampage-off', // one more right pick → { k = how many in a row, 1 – 6 } · the seventh: it is full, the button comes (P4F) · it is pressed → { n } · its five seconds are over
  CLANG: 'shot-on-door', WAVE: 'mega-wave',                                               // the door brute's closed half is shot → { x, n } · MEGA BOT's slam lands (wp 1) or a wave of his missiles starts (wp 2) → { wp, n }
GIANT: 'giant', GWARN: 'giant-lifts-a-foot', STOMP: 'giant-stomps', PLATE: 'giant-plate', FREEZE: 'giant-freezes', PIECE: 'giant-breaks', GFALL: 'giant-falls', GDOWN: 'giant-down', GOFF: 'giant-leaves',   // THE GIANT (P4L): he rises · the half turns red · the foot lands → { n, on } · the plate drops · he is ice · a piece is gone → { n } · he crashes down · he bursts → { n = the bots freed } · he walks off
  FLOOD: 'flood', MELT: 'flood-melt', DRY: 'flood-over',                                        // THE FLOOD (P4K): it comes → {} · it melts under his fire (four times a second at most, quiet) · the last one fell → { n = the bots freed }
  WALL: 'wall-told',                                                                      // THE WALL's numbers are set (P3G) → { n = how many there were } — silent: its rocks have the sounds of rocks
  BOSS: 'boss-comes', FIGHT: 'boss-fights', WARN: 'boss-charges', BURN: 'boss-fires', SCORCH: 'boss-burns', WARD: 'boss-warded', BHIT: 'boss-hit', CLAW: 'boss-claw-off',      // THE BOSS (P3F): he arrives (2.5 s) · he can be hit · a laser is called → { mega, x, s, n = its ticks } · it burns · it took some → { n } · … or a SHIELD held · a shot hit him → { q, hp } · a claw is off
  CORE: 'boss-core', OPEN: 'boss-open', SHUT: 'boss-shut', FELL: 'boss-down', AWAY: 'boss-away', CHANCE: 'boss-last-chance', SKIP: 'boss-skip', OVERTIME: 'overtime',                              // both claws gone (or the fifth round over) · its shutters · he is beaten (2.7 s) · he flies off · HE'S GETTING AWAY! stands on the screen (P4F) · the road a win skips · … in the ride
  START: 'run-start', OUT: 'run-out', RECORD: 'new-best', STILL: 'still',                // … · a best that was there is beaten → { score, was } · the page's loop stands still
});
let player = null;
/** the sound pass: { cue(name, detail), music(zone | null) } — null = silent again */
export function setPlayer(p) { player = p || null; }
/** ticks nobody watches (the lab's skip, a proof's run-up) make no sound */
export function quietly(v) { hushed = !!v; }
let hushed = false;
export function cue(name, detail = null) { if (player && player.cue && !hushed) { try { player.cue(name, detail); } catch { /* sound is polish */ } } }
/** the music by zone: 1 … 7 · null = stop */
export function music(zone) { if (player && player.music) { try { player.music(zone); } catch { /* sound is polish */ } } }
/** the hook of an engine event (all but `gate` + `out`) */
export const EVENT_CUE = Object.freeze({ flip: CUES.FLIP, down: CUES.DOWN, trade: CUES.HIT, burst: CUES.SHIELDED, lift: CUES.LIFT, crash: CUES.CRASH, hunt: CUES.HUNT, lock: CUES.LOCK, blast: CUES.BLAST, swoop: CUES.SWOOP, part: CUES.PART, roar: CUES.ROAR, charge: CUES.RUN, trample: CUES.TRAMPLE, slam: CUES.SLAM, gone: CUES.GONE, stray: CUES.STRAY, special: CUES.SPECIAL, spent: CUES.SPENT, volley: CUES.VOLLEY, mega: CUES.MEGA, fading: CUES.FADE, crush: CUES.CRUSH, unmega: CUES.UNMEGA, slice: CUES.SLICE, clean: CUES.CLEAN, dock: CUES.DOCK, bank: CUES.BANK, undock: CUES.UNDOCK, avalanche: CUES.AVALANCHE, wall: CUES.WALL, giant: CUES.GIANT, warnfoot: CUES.GWARN, stomp: CUES.STOMP, plate: CUES.PLATE, freeze: CUES.FREEZE, piece: CUES.PIECE, fallen: CUES.GFALL, giantdown: CUES.GDOWN, stalk: CUES.GOFF, flood: CUES.FLOOD, floodover: CUES.DRY, aside: CUES.DOWN, save: CUES.SAVE, rampage: CUES.RAMPAGE, calm: CUES.CALM, clang: CUES.CLANG, wave: CUES.WAVE, boom: CUES.BOOM, zap: CUES.ZAP, crack: CUES.CRACK, repair: CUES.REPAIR, boss: CUES.BOSS, fight: CUES.FIGHT, warn: CUES.WARN, beam: CUES.BURN, scorch: CUES.SCORCH, ward: CUES.WARD, bhit: CUES.BHIT, claw: CUES.CLAW, core: CUES.CORE, open: CUES.OPEN, shut: CUES.SHUT, bossdown: CUES.FELL, away: CUES.AWAY, skip: CUES.SKIP });
/** the hook of a gate's kind (tuning.js: ADD 1 · SUB 2 · MUL 3 · DIV 4 · GUN 5) */
export const GATE_CUE = Object.freeze([null, CUES.PLUS, CUES.MINUS, CUES.TIMES, CUES.DIVIDE, CUES.GUN]);
