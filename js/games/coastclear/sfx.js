// COAST CLEAR's sounds (THE RADAR — the owner's ElevenLabs picks, Downloads\grok\coastclear\sounds\PICKS.md: scripts/build-cc-sounds.py →
// audio/sfx/coastclear/*.mp3 — mono 96 kbps, every take trimmed to its own attack (no silence before a dig's sound — ZERO LATENCY) and levelled
// into ONE mix, the gain baked in through a look-ahead limiter: every gain here is 1; sfx-set.js = each take's length, phone level + bytes).
// No ambience (the owner). Played by THE DAILIES' ONE SOUND ENGINE (js/daily/sfx.js — the console's SFX bus, THE FIRST-TAP CATCH: a sound asked
// for just before iOS's audio is running still plays, ≤ 400 ms late; every buffer decoded the moment the audio unlocks — the first tap). Audio
// is POLISH: before the unlock, muted, a missing file or a dead graph — nothing plays, nothing throws; the game works fully muted.
//   ccSfx(name, { gain }) → bool        ccSfxBytes() → Promise        ccSfxPlayed() → [{ name, at }] (the test hook)
// THE MAP (the owner's): dig (a single square — the four takes in turn) · flood (a calm area opens) · buoy / unbuoy (a BEACON placed / taken
// back — the ids stay 'buoy' inside) · mode (the DIG / BEACON switch) · spotted (with the drone's spotlight) · caught (the third light — never
// louder than the win) · win (COAST CLEAR — night's or day's sting by the look).
import { createDailySfx } from '../../daily/sfx.js';
import { SET } from './sfx-set.js';
export { CATCH_MS } from '../../daily/sfx.js';
export { SET as CC_SET };

const DIR = new URL('../../../audio/sfx/coastclear/', import.meta.url);
// name → [file (or its takes, in turn), gain, min gap ms]
export const CC_SOUNDS = Object.freeze({
  dig: [['dig-1', 'dig-2', 'dig-3', 'dig-4'], 1, 45],
  flood: ['open', 1, 120],
  buoy: ['beacon-place', 1, 40],
  unbuoy: ['beacon-remove', 1, 40],
  mode: ['toggle', 1, 60],
  spotted: ['spotted', 1, 300],
  caught: ['caught', 1, 1500],
  'win-night': ['win-night', 1, 2000],
  'win-day': ['win-day', 1, 2000],
});
export const CC_FILES = [...new Set(Object.values(CC_SOUNDS).flatMap(s => (Array.isArray(s[0]) ? s[0] : [s[0]])))];

const S = createDailySfx({ dir: DIR, sounds: CC_SOUNDS });
/** play one (never throws); `win` = the sting of the look on screen */
export const ccSfx = (name, opts) => S.play(name === 'win' ? (globalThis.document && document.body.dataset.look === 'day' ? 'win-day' : 'win-night') : name, opts);
/** fetch every file's bytes now (the mount — no AudioContext needed) + decode them all the moment the audio unlocks */
export const ccSfxBytes = () => S.bytes();
export const ccSfxPlayed = () => S.played();
