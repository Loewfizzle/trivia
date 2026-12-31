// THE PASSWORD's sounds (LOOK PASS 2 — the owner's ElevenLabs picks, Downloads\grok\password\sounds\PICKS.md: scripts/build-pw-sounds.py →
// audio/sfx/password/*.mp3 — mono 96 kbps, every take trimmed to its own attack (no silence before a key's tap) and levelled into ONE mix,
// the gain baked in through a look-ahead limiter: every gain here is 1; sfx-set.js = each take's length, phone level + CLICKS). No ambience
// (the owner). Played by THE DAILIES' ONE SOUND ENGINE (js/daily/sfx.js — the console's SFX bus, THE FIRST-TAP CATCH: a key tap's sound asked
// for just before iOS's audio is running still plays, ≤ 400 ms late; every buffer decoded the moment the audio unlocks). Audio is POLISH:
// before the unlock, muted, a missing file or a dead graph — nothing plays, nothing throws; the game works fully muted.
//   pwSfx(name) → bool        pwSfxBytes(look) → Promise        pwSfxPlayed() → [{ name, at }] (the test hook)
// THE MAP (the owner's): tap (a key — the four takes in turn) · back (DEL) · submit (ENTER) · refuse (not a word — the shake) · flip (each
// tile as it turns — the four takes in turn) · hit / near (a tile landing green / gold — quiet: five in a row never turn into noise; a ruled-
// out tile lands silent) · peephole (the cover slides open as THE FRONT DOOR starts) · fail (LOCKED OUT: the cover slams + the deadbolt) ·
// open (THE FRONT DOOR solved: the light opens down its edge) · wheel (a guess in THE BACK ROOM: the vault wheel's clicks) · vault (THE BACK
// ROOM solved: the wheel spins, the light round the panel) · win (the sting — night's or day's by the look).
import { createDailySfx } from '../../daily/sfx.js';
import { SET } from './sfx-set.js';
import { NH_TAKES } from './nordhouse-set.js';
export { CATCH_MS } from '../../daily/sfx.js';
export { SET as PW_SET };

const DIR = new URL('../../../audio/sfx/password/', import.meta.url);
// name → [file (or its takes, in turn), gain, min gap ms]
export const PW_SOUNDS = Object.freeze({
  tap: [['key-1', 'key-2', 'key-3', 'key-4'], 1, 30],
  back: ['delete', 1, 40],
  submit: ['enter', 1, 150],
  refuse: ['invalid', 1, 300],
  flip: [['flip-1', 'flip-2', 'flip-3', 'flip-4'], 1, 0],
  hit: ['hit', 1, 0],
  near: ['near', 1, 0],
  peephole: ['peephole', 1, 400],
  fail: ['lockout', 1, 1500],
  open: ['door-open', 1, 800],
  wheel: ['vault-wheel', 1, 300],
  vault: ['vault-open', 1, 1500],
  'win-night': ['win-night', 1, 2000],
  // THE JAPANESE MORNING (the owner's picks, Dec 27: Downloads\grok\password\scenes\sounds\picks) — BY DAY, in place of peephole / open / wheel /
  // vault / fail / the night's sting: word one solved = the gate · word two = the bell · the winning end screen comes in = the koto ·
  // LOCKED OUT = the bell alone, clearly quieter (the one gain that is not in a file: it is the same take)
  gate: ['gate', 1, 1500],
  bell: ['bell', 1, 1500],
  'win-day': ['koto', 1, 2000],
  dusk: ['bell', 0.32, 1500],
});
export const PW_FILES = [...new Set(Object.values(PW_SOUNDS).flatMap(s => (Array.isArray(s[0]) ? s[0] : [s[0]])))];

/** the takes a look plays: both looks' own + the ones they share (each look loads only its own — view.js) */
const NIGHT_ONLY = ['peephole', 'lockout', 'door-open', 'vault-wheel', 'vault-open', 'win-night'], DAY_ONLY = ['gate', 'bell', 'koto'];
export const pwFilesOf = look => PW_FILES.filter(f => !(look === 'day' ? NIGHT_ONLY : DAY_ONLY).includes(f));

const S = createDailySfx({ dir: DIR, sounds: PW_SOUNDS });
/** play one (never throws); `win` = the sting of the look on screen */
export const pwSfx = (name, opts) => S.play(name === 'win' ? (globalThis.document && document.body.dataset.look === 'day' ? 'win-day' : 'win-night') : name, opts);
/** fetch the look's files now (the mount, a look change — no AudioContext needed); they decode the moment the audio unlocks. `own` = a day look with moments of its own (NORDHOUSE): never the
 *  gate, the bell, the koto */
export const pwSfxBytes = (look, own = false) => S.bytes(pwFilesOf(look).filter(f => !(own && DAY_ONLY.includes(f))));
/** NORDHOUSE's three (Dec 30 — nordhouse-set.js#NH_TAKES, the levels in the files): word one solved · the winning end screen comes in · LOCKED OUT. One engine more, its own folder */
export const NH_SOUNDS = Object.freeze({ one: ['one', 1, 1500], win: ['win', 1, 2000], out: ['out', 1, 1500] });
const N = createDailySfx({ dir: new URL('../../../audio/sfx/password-nordhouse/', import.meta.url), sounds: NH_SOUNDS, ver: Object.fromEntries(Object.entries(NH_TAKES).map(([f, t]) => [f, t.v])) });
export const nhSfx = name => N.play(name), nhSfxBytes = () => N.bytes(), nhSfxPlayed = () => N.played();
/** the screen is left: silence */
export const pwSfxStop = () => { S.stop(); N.stop(); };
export const pwSfxPlayed = () => S.played();
