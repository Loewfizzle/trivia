// THE FIX PASS (Nov 22 — THE FABLE REVIEW's M1): api/report.js's PURE TRUST LISTS, in one module the UNIT tests can import (THE UNIT JOB
// INSTALLS NOTHING — report.js reaches fb.js). Who a report trusts, and how: a PROOF game (the server replays the players' own nodes —
// core/proof.js#VERIFIED_SOLO, PROOF_NODES) · a HOST-GRADED game (DROP_GUARD — checked against the players' own boards) · a DEALER game
// (core/match-report.js#DEALER_GAMES — the server dealt it). tests/proof-lists.test.mjs: every playable reported game is in ONE of the three.
/** a proof game → its node under rooms/{CODE} (report.js#PROOF_GAMES builds on it; registry.js#PROOF_NODE_LIST lists the same nodes) */
export const PROOF_NODES = Object.freeze({ jaywalk: 'jw', highrise: 'hr', freefall: 'ff', sideways: 'sw', overclock: 'ocs', botblitz: 'bb', ccsolo: 'cs', glowany: 'gw' });   // (OC10: OVERCLOCK's SOLO proof node — SOLO_PROOF)
/**
 * OC10 — THE SERVER GRADES OVERCLOCK SOLO: the HYBRID games — their SOLO runs are proof-tree runs the server judges itself (a GO tree of its own:
 * a node counts only WITH its GO), while their ROOM matches stay HOST-GRADED (DROP_GUARD — the server's re-grade). → the solo tree's path under
 * rooms/{CODE} (it rides PROOF_TREES' `go` list). tests/proof-lists.test.mjs: a game is in DROP_GUARD and PROOF_NODES at once ONLY through here.
 */
export const SOLO_PROOF = Object.freeze({ overclock: m => `ocs/${m}` });
/** THE CONSOLE FIX — Group 2: the host-graded games whose result must name every player their own boards prove (THE DROPPED LEADER) */
export const DROP_GUARD = Object.freeze(['prism', 'overclock', 'borderline']);
/**
 * FR7 FIXES A — the owner's decision 6: a player who LEFT counts only with proof they sat in THAT room for THAT match — never just an
 * account that exists. The proof = a node of that match only THAT uid could write in that room (the rules: their own uid, phase-gated, during
 * the match — PRISM's board, OVERCLOCK's first challenge's board / its combo marks). A game with no such node here (the dealer's HOLD'EM
 * reports itself) → a leaver is not counted. PURE: → the room-relative paths to look for.
 */
export const PROOF_PATHS = Object.freeze({
  prism: (m, u) => [`prism/${m}/${u}`],
  overclock: (m, u) => [`oc/${m}/0/${u}`, `ocm/${m}/0/${u}`],
  borderline: (m, u) => Array.from({ length: 16 }, (_, k) => `bl/${m}/${k}/${u}`),   // (BORDERLINE MULTIPLAYER 2B: locked in at any step)
});
export const proofPaths = (gid, matchId, uid) => (PROOF_PATHS[gid] ? PROOF_PATHS[gid](matchId, uid) : []);
/**
 * FR7 FIXES B — A SEAT IS NOT A PLAY (the owner's add-on, Grok's second opinion): EVERY credited uid — seated or not — needs its OWN node of
 * THIS match in THIS room. ANY own node counts: PRISM DROP's board (prism/{m}/{u}); OVERCLOCK's board of ANY challenge (oc/{m}/{ci}/{u}), its
 * combo marks (ocm/{m}/{ci}/{u}) or its sealed picks (seal/{CODE}/oc/{m}/{key}/{u}) — a player who sat out challenge 0 but played the rest
 * still counts. The rooms where they live (PURE) → { room: [room-relative trees], seal: [seal-relative trees] }; a game with none here (the
 * dealer's HOLD'EM reports itself; the frozen games) → null = the seat rule as before.
 */
export const PROOF_TREES = Object.freeze({
  prism: m => ({ room: [`prism/${m}`], seal: [] }),
  overclock: m => ({ room: [`oc/${m}`, `ocm/${m}`], seal: [`oc/${m}`], go: [`ocs/${m}`] }),   // (OC10: + the SOLO proof tree — a GO tree: report.js#provenUids)
  jaywalk: m => ({ room: [`jw/${m}`], seal: [] }),   // (JAYWALK H1: written AT GO. THE PROOF PASS: a node counts only WITH its GO (provenUids), and in a MATCH only with a hop the server replayed — `played`)
  highrise: m => ({ room: [`hr/${m}`], seal: [] }),   // (HIGH RISE S4A: the same — its own node)
  freefall: m => ({ room: [`ff/${m}`], seal: [] }),
  sideways: m => ({ room: [`sw/${m}`], seal: [] }),   // (SIDEWAYS P4A: the same — its own node)   // (FREEFALL F4A: the same — its own node)
  borderline: m => ({ room: [`bl/${m}`], seal: [`bl/${m}`] }),   // (BORDERLINE MULTIPLAYER 2B: { step: { uid } } — who is PAID is stricter: _lib/borderline-match.js#judgeMatch `played`)
  ccsolo: m => ({ room: [`cs/${m}`], seal: [] }),   // (COAST CLEAR ANY TIME: the server's own node — SERVER_WRITTEN)
  glowany: m => ({ room: [`gw/${m}`], seal: [] }),   // (GLOW WORDS ANY TIME: the words as the server judged them — SERVER_WRITTEN)
  botblitz: m => ({ room: [`bb/${m}`], seal: [] }),   // (BOT BLITZ P4A: the server's own node — SERVER_WRITTEN)
});
/** BOT BLITZ P4A — a proof node ONLY THE SERVER writes (rooms/{CODE}/bb: no database rule names it, so no phone and no host can touch it; its GO comes from
 *  api/report.js#bbStart, which also prunes the old runs). It is therefore in NO wipe list of the console: a host's write that named it would be refused WHOLE. */
export const SERVER_WRITTEN = Object.freeze({ botblitz: 'bb', ccsolo: 'cs', glowany: 'gw' });   // (COAST CLEAR ANY TIME: rooms/{CODE}/cs — report.js#ccStart · GLOW WORDS ANY TIME: rooms/{CODE}/gw — report.js#gwEnd)
/** … and what else only the server writes under a room, proof of nothing: GLOW WORDS ANY TIME's boards (report.js#gwStart). In no wipe list either */
export const SERVER_BOARDS = Object.freeze({ glowany: 'gwb' });
/** the games whose proof tree is FLAT — { uid: node } (PRISM's boards, JAYWALK's runs); the others' = { ci | key: { uid: … } } (OVERCLOCK) */
export const FLAT_PROOF = new Set(['prism', 'jaywalk', 'highrise', 'freefall', 'sideways', 'botblitz', 'ccsolo', 'glowany']);
/** … of which the proof-node games: a node = { go, c, e } — it counts only with its GO (core/proof.js#goUids) */
export const GO_TREES = new Set(['jaywalk', 'highrise', 'freefall', 'sideways', 'botblitz', 'ccsolo', 'glowany']);
