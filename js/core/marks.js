// THE CITY'S SIGNS — the shapes: each game's neon mark and a single-stroke tube alphabet for the blade signs.
// Built in the main sign's language (js/ui/logo.js): one bent glass tube per stroke, rounded bends, electrode caps at the
// tube ends. Pure data + tiny helpers (no DOM), so tests can check every game has a mark.
//
// A mark is drawn in a 0..100 box: { tubes: [{ d: SVG path, col }], blade: 'WORD', w?: its tube width as an icon (7) }. To add a game: add its mark here —
// the signs pick it up from the GAMES registry automatically. A game without a mark gets its initials in tube letters.

/** each game's OWN accent (its body[data-theme] --accent) — the PLAY shelf + PICK A GAME's icon glow, the title's game cards; ONE table (THE FREEFALL CITY PASS) */
export const GAME_ACC = Object.freeze({ rum: '#f0c75e', stakes: '#f2c869', overclock: '#ff6a1a', gridlock: '#7fb2ff', slip: '#ffc46b', prism: '#d6f0ff', golf: '#2ff5d2', agent: '#e6e9ef', pulse: '#a374ff', cipher: '#3dff8b', signal: '#ff4466', bluff: '#efe6d2', holdem: '#f2c14e', jaywalk: '#ff4fc4', highrise: '#ff4fd8', freefall: '#27e0e6', botblitz: '#22d3f5', sideways: '#9a5cff', borderline: '#46f08a', ccsolo: '#9cff7a', glowany: '#6dff9a' });
export const MARKS = {
  // CIPHER BREACH: a grid of letter tiles, two of them lit yellow like a hint
  cipher: { blade: 'CIPHER', tubes: [
    ...[[8, 22], [38, 22], [68, 52]].map(([x, y]) => ({ d: tile(x, y), col: '#3dff8b' })),
    ...[[68, 22], [8, 52]].map(([x, y]) => ({ d: tile(x, y), col: '#ffd23f' })),
    { d: tile(38, 52), col: '#3dff8b' },
  ] },
  // NEURAL BLUFF: a speech bubble holding a question
  bluff: { blade: 'BLUFF', tubes: [
    { d: 'M22 20 H78 Q88 20 88 30 V56 Q88 66 78 66 H48 L30 82 L34 66 H22 Q12 66 12 56 V30 Q12 20 22 20 Z', col: '#f3e3bd' },
    { d: 'M41 34 Q41 28 50 28 Q59 28 59 35 Q59 41 50 44 V49', col: '#ff5a6a' },
    { d: 'M50 56.5 L50 57', col: '#ff5a6a' },
  ] },
  // LAST SIGNAL: a radio mast sending waves
  signal: { blade: 'SIGNAL', tubes: [
    { d: 'M50 36 L38 88 M50 36 L62 88 M42.5 70 H57.5 M45.5 55 H54.5', col: '#ff4466' },
    { d: 'M38 26 Q30 37 38 48 M62 26 Q70 37 62 48', col: '#ff8aa0' },
    { d: 'M28 16 Q15 37 28 58 M72 16 Q85 37 72 58', col: '#ff4466' },
  ] },
  // OVERCLOCK: a gauge, its needle pinned, a bolt beneath — OVERDRIVE's look (THE POOL FIXES 0a: css/overclock.css --oc-cool / --oc-hot):
  // the sweep COOL BLUE, the redline + the bolt HOT ORANGE, the needle white-hot
  overclock: { blade: 'OVERCLOCK', tubes: [
    { d: 'M18 68 A33 33 0 0 1 55.7 27.4', col: '#2e8bff' },
    { d: 'M55.7 27.4 A33 33 0 0 1 82 68', col: '#ff6a1a' },
    { d: 'M50 58 L69 36', col: '#fff6ee' },
    { d: 'M55 64 L46 77 H55 L48 90', col: '#ff6a1a' },
  ] },
  // PULSE: a violet waveform
  pulse: { blade: 'PULSE', tubes: [
    { d: 'M6 52 H22 L31 30 L41 74 L51 18 L61 66 L69 42 L76 52 H94', col: '#a374ff' },
  ] },
  // NEON PAR: a flag on its pin over the cup, the ball rolling in
  golf: { blade: 'NEONPAR', tubes: [
    { d: 'M58 14 V76', col: '#eafffb' },
    { d: 'M58 15 L82 25 L58 35', col: '#2ff5d2' },
    { d: 'M36 80 A22 6.5 0 1 0 80 80 A22 6.5 0 1 0 36 80', col: '#2ff5d2' },
    { d: 'M26 64 A4.2 4.2 0 1 0 26 72.4 A4.2 4.2 0 1 0 26 64', col: '#eafffb' },
  ] },
  // DOUBLE AGENT: a fedora over red lenses
  agent: { blade: 'AGENT', tubes: [
    { d: 'M12 50 Q50 61 88 50', col: '#e6e9ef' },
    { d: 'M27 50 Q27 26 38 21 Q50 30 62 21 Q73 26 73 50', col: '#e6e9ef' },
    { d: 'M27 66 H44 Q44 77 35.5 77 Q27 77 27 66 Z M56 66 H73 Q73 77 64.5 77 Q56 77 56 66 Z M44 67 Q50 63.5 56 67', col: '#ff4d5e' },
  ] },
  // PRISM DROP: a prism splitting a white beam into colour
  prism: { blade: 'PRISM', tubes: [
    { d: 'M50 16 L83 74 H17 Z', col: '#d6f0ff' },
    { d: 'M2 60 L36 50', col: '#ffffff' },
    { d: 'M64 46 L97 38', col: '#ff5a6a' },
    { d: 'M66 51 L97 51', col: '#6dff9e' },
    { d: 'M64 56 L97 64', col: '#6aa8ff' },
  ] },
  // HOLD'EM (HE3): a card standing tilted in the casino's gold, a spade in front of it
  holdem: { blade: "HOLD'EM", tubes: [
    { d: 'M24 24 L60 14 L74 70 L38 80 Z', col: '#f2c14e' },
    { d: 'M48 34 C40 44 30 50 30 58 C30 65 37 68 43 65 Q46 63 47 60 L44 76 H54 L51 60 Q52 63 55 65 C61 68 68 65 68 58 C68 50 58 44 48 34 Z', col: '#f6efd9' },
  ] },
  // JAYWALK — THE SNEAKER (CITY H2 — the owner's pick, Nov 18): a running sneaker in tubes — its upper NEON RED (J3: the owner's first pick, back
  // from the house pink; the heel's curve + one side stripe), the SOLE + three LACES white, two CYAN speed lines behind it
  jaywalk: { blade: 'JAYWALK', tubes: [
    { d: 'M20.1 36.2 C24.5 29 31.4 20.7 35.6 16.9 C39.7 13.8 41.3 20.7 42.4 24.2 C44.1 27.6 48.6 29.3 54.1 29.7 V24.2 Q54.1 22.9 55.7 22.9 H65 Q66.7 22.9 67 24.9 L75.5 57.9 C81.7 63.4 90.9 66.4 91.3 75.8 M23.9 30.6 C31.2 34.8 35.6 40.3 34.2 46.1 M44.1 52.7 L53.5 49.6', col: '#ff3344' },
    { d: 'M17.9 40.3 C31.4 47.2 43.8 60.9 56.2 72 C64.7 79.1 75.5 79.4 90.1 78.8 M56.5 37.5 L67.9 35.9 M59.8 47.2 L71.1 44.7 M63.2 56.8 L74.4 53.5', col: '#fff4fa' },
    { d: 'M9.1 68.4 H32.1 M20.4 77.5 H43.3', col: '#35e3ff' },
  ] },
  // HIGH RISE (S4A FIX — the owner's pick "A · THE TOWER"): a cyan isometric stack — its top face, its two sides, two floor lines — and
  // the sign's pink slab dropping onto it. `w` = this mark's own tube width in the 0 … 100 box (ui/mark-svg.js; 7 without one): its
  // floor lines sit 8 apart — at the house 7 they closed up into two solid blocks; at 4.5 it is the line drawing the owner picked
  highrise: { blade: 'HIGHRISE', w: 4.5, tubes: [
    { d: 'M26 58 L46 48 L66 58 M26 58 V86 L46 96 L66 86 V58 L46 68 L26 58 M46 68 V96', col: '#35e3ff' },
    { d: 'M26 68 L46 78 L66 68 M26 77 L46 87 L66 77', col: '#35e3ff' },
    { d: 'M36 26 L56 16 L76 26 L56 36 Z M36 26 V34 L56 44 L76 34 V26 M56 36 V44', col: '#ff4fd8' },
  ] },
  // FREEFALL (FIX A — the owner's D): the ball ablaze in a RING floor — its back edge behind (dimmer, thinner), its front edge over (`o`: the ball's day outline)
  freefall: { blade: 'FREEFALL', w: 6, tubes: [
    { d: 'M4 62 A46 14 0 0 1 96 62', col: '#7d3fb8', w: 4.5 },
    { d: 'M38 69 C30 58 32 47 39 37 C41 45 43 48 47 44 C45 32 51 22 59 13 C58 26 66 33 66 45 C69 42 70 37 70 33 C77 45 75 60 62 69', col: '#ff3fb0' },
    { d: 'M43 63 C41 56 44 50 48 44 C50 49 52 51 55 48 C57 53 58 59 57 63', col: '#ff8c1a' },
    { d: 'M50 62 C49 59 50 56 51 54', col: '#fffad0', w: 4 },
    { d: 'M38 75 A12 12 0 1 1 62 75 A12 12 0 1 1 38 75', col: '#fff0e0', o: '#f0453c' },
    { d: 'M4 62 A46 14 0 0 0 25 74.4 M75 74.4 A46 14 0 0 0 96 62', col: '#c35bff' },
  ] },
  // GLOW WORDS (DAILY B — the owner's approved mockup, Dec 9): a 2 × 2 of rounded tiles (a dim glass edge by night, a warm cream edge by day — `day` = its day ink),
  // the swipe bending through three of them (top-left → bottom-left → bottom-right) + its end dot, in the pair's green; no letters
  glow: { blade: 'GLOW WORDS', w: 6, tubes: [
    { d: 'M19 12 H39 Q46 12 46 19 V39 Q46 46 39 46 H19 Q12 46 12 39 V19 Q12 12 19 12 Z M61 12 H81 Q88 12 88 19 V39 Q88 46 81 46 H61 Q54 46 54 39 V19 Q54 12 61 12 Z M19 54 H39 Q46 54 46 61 V81 Q46 88 39 88 H19 Q12 88 12 81 V61 Q12 54 19 54 Z M61 54 H81 Q88 54 88 61 V81 Q88 88 81 88 H61 Q54 88 54 81 V61 Q54 54 61 54 Z', col: '#7d8aa3', day: '#b3a68c', w: 4.5 },
    { d: 'M29 29 V71 H66', col: '#9cff7a', day: '#2e9a2a' },
    { d: 'M66 71 A5 5 0 1 0 76 71 A5 5 0 1 0 66 71', col: '#9cff7a', day: '#2e9a2a' },
  ] },
  // SIDEWAYS (P4D — THE NEON MARK = CHEVRONS, the owner's pick; BACKFIRE (P4A's car + flame) retired): the game's own corner sign — a WHITE
  // plate (#fff4ea) with three RED chevrons (#ff2a3a) on a grey post. The owner's tubes exactly (w 6, the post 5): the plate centred on the
  // box's middle (8 … 92 × 30 … 70), the post below it to 92 — every tube with its width inside the 0 … 100 box, nothing clipped.
  // SIDEWAYS's accent stays the electric violet (GAME_ACC).
  sideways: { blade: 'SIDEWAYS', w: 6, tubes: [
    { d: 'M14 30 H86 Q92 30 92 36 V64 Q92 70 86 70 H14 Q8 70 8 64 V36 Q8 30 14 30 Z', col: '#fff4ea', o: '#ff2a3a' },   // (by day: FREEFALL's ball's way — a red edge under the white plate, else it vanishes on the day's cream)
    { d: 'M24 39 L35 50 L24 61 M43 39 L54 50 L43 61 M62 39 L73 50 L62 61', col: '#ff2a3a' },
    { d: 'M50 70 V92', col: '#b8b0a8', w: 5 },
  ] },
  // BOT BLITZ (P4D — THE SQUAD, the owner's pick): the leader (his white dome, his blue body, one cyan eye) with two of his bots, no antenna, no gold. The owner's paths at 93 %, the tube 5.4.
  //   `core` = this mark's option alone: a thin light line (#eaf8ff, this wide) in the middle of a tube, with no glow of its own (ui/mark-svg.js, ui/game-art.js#markTile)
  botblitz: { blade: 'BOTBLITZ', w: 5.4, small: true, tubes: [   // (small: thin parts — their glow is given the whole tile, never cut square)
    { d: 'M25.17 39.03 A25.11 25.11 0 0 1 74.83 39.03', col: '#f4fbff', o: '#2e8bff' },
    { d: 'M26.38 52.05 A25.11 25.11 0 0 0 73.62 52.05', col: '#2e8bff', core: 1.8 },
    { d: 'M40.98 44.42 A9.02 9.02 0 1 1 59.02 44.42 A9.02 9.02 0 1 1 40.98 44.42', col: '#22d3f5', core: 1.8 },
    { d: 'M5.36 69.53 A10.23 10.23 0 0 1 25.82 69.53', col: '#f4fbff', o: '#2e8bff' },
    { d: 'M6.1 74.64 A10.23 10.23 0 0 0 25.08 74.64', col: '#2e8bff', core: 1.8 },
    { d: 'M15.59 71.86 V72.04', col: '#22d3f5', core: 1.8 },
    { d: 'M74.18 69.53 A10.23 10.23 0 0 1 94.64 69.53', col: '#f4fbff', o: '#2e8bff' },
    { d: 'M74.92 74.64 A10.23 10.23 0 0 0 93.9 74.64', col: '#2e8bff', core: 1.8 },
    { d: 'M84.41 71.86 V72.04', col: '#22d3f5', core: 1.8 },
  ] },
  // BORDERLINE (MULTIPLAYER 1): its ticket's EARTH (daily/ticket-art.js#EARTH), a blue ring with three green lands
  borderline: { blade: 'BORDERLINE', tubes: [
    { d: 'M50 10 A40 40 0 1 1 49.9 10 Z', col: '#2f8dff' },
    { d: 'M35 64 Q36 67 40 69 L41 79 Q42 83 46 81 L59 68 Q62 64 60 60 L40 50 Q34 50 34 56 Z M28 45 Q28 43 26 41 Q24 36 31 35 L38 30 Q42 26 48 23 Q47 17 42 18 L30 24 L22 34 Q21 41 28 45 Z M74 28 L75 44 Q76 50 81 50 Q83 48 82 45 L79 36 Z', col: '#46f08a', w: 5, fill: '#46f08a', edge: 3.75 },   // (SOLID land with a thinner edge wherever the mark is a picture: ui/mark-svg.js, ui/game-art.js#markTile. A tube sign has no fill)
  ] },
  // THE PASSWORD (PW1): a keyhole — the round eye and the slot below it, a key's tip at the door
  password: { blade: 'PASSWORD', tubes: [
    { d: 'M50 18 A17 17 0 1 1 49.9 18 Z', col: '#ff5ec4' },
    { d: 'M42 48 L36 84 H64 L58 48', col: '#ff5ec4' },
    { d: 'M14 66 H30 M22 60 V72', col: '#8ff0ff' },
  ] },
  // COAST CLEAR: THE LIGHTHOUSE (Ben's pick "Big beam", Dec 26). ONE drawing (`art`, in the ticket's 24 box: daily/ticket-art.js; `edge` = the
  // outline, `a` = see-through, `w` = a line alone: the mark's own tube width); the tubes = the same parts in the 100 box, for the game any time (`ccsolo`, under the table)
  coastclear: lighthouse([
    { d: 'M9.2 4.4L22.6 0V10.8L9.2 6.4Z', edge: 0, a: 0.34 },           // the beam
    { d: 'M3.7 3.1Q6.7 -1.3 9.7 3.1Z', edge: 0.5 },                     // the roof
    { d: 'M4.9 4.3h3.6v2.2h-3.6z', edge: 0.3 },                         // the lamp
    { d: 'M3.1 7.6h7.2v1h-7.2z', edge: 0.5 },                           // the balcony
    { d: 'M4.60 10.00L8.80 10.00L8.97 11.08L4.14 12.97ZM3.86 14.72L9.24 12.83L9.55 14.78L3.56 16.68ZM3.28 18.43L9.82 16.53L10.30 19.60L3.10 19.60Z', edge: 0.45 },   // the tower's three slanted bands
    { d: 'M1.2 22.4q2.7-2 5.4 0t5.4 0 5.4 0 5.4 0', w: 1.5 },           // the wave
  ]),
  // THE DROP (THE DROP A — PRISM DROP's daily): a block falling onto a rising stack, the day's one gap
  drop: { blade: 'PRISM DROP', tubes: [
    { d: 'M40 12 H60 V32 H40 Z', col: '#7cf3ff' },
    { d: 'M50 38 V50', col: '#d6f0ff' },
    { d: 'M14 62 H62 M70 62 H86 M14 76 H48 M56 76 H86', col: '#b48cff' },
    { d: 'M14 88 H86', col: '#6aa8ff' },
  ] },
  // SLIPSTREAM: a gold-and-blue swoosh
  slip: { blade: 'SLIPSTREAM', tubes: [
    { d: 'M8 70 C32 70 46 28 92 24', col: '#ffc46b' },
    { d: 'M14 84 C40 84 58 46 90 40', col: '#5ab0ff' },
    { d: 'M76 70 A6 6 0 1 0 76 82 A6 6 0 1 0 76 70', col: '#ffe2a8' },
  ] },
  // GRIDLOCK: a fleet grid under a crosshair
  gridlock: { blade: 'GRIDLOCK', tubes: [
    { d: 'M18 18 H82 V82 H18 Z M39.3 18 V82 M60.6 18 V82 M18 39.3 H82 M18 60.6 H82', col: '#7fb2ff' },
    { d: 'M71 50 A21 21 0 1 0 29 50 A21 21 0 1 0 71 50 M50 22 V35 M50 65 V78 M22 50 H35 M65 50 H78', col: '#ff6b5a' },
  ] },
  // HIGH STAKES: a neon spade
  stakes: { blade: 'STAKES', tubes: [
    { d: 'M50 12 C40 28 15 40 15 57 C15 70 28 76 38 70 C42 67 46 63 48 59 C48 70 44 80 35 87 H65 C56 80 52 70 52 59 C54 63 58 67 62 70 C72 76 85 70 85 57 C85 40 60 28 50 12 Z', col: '#ffd86b' },
  ] },
  // RUMRUNNER: a bottle marked XXX
  rum: { blade: 'RUMRUNNER', tubes: [
    { d: 'M44 12 H56 V28 Q56 35 62 39 Q70 45 70 55 V82 Q70 89 63 89 H37 Q30 89 30 82 V55 Q30 45 38 39 Q44 35 44 28 Z', col: '#f0c75e' },
    { d: 'M38 59 L45 71 M45 59 L38 71 M46.5 59 L53.5 71 M53.5 59 L46.5 71 M55 59 L62 71 M62 59 L55 71', col: '#ff6b5a' },
  ] },
};
MARKS.ccsolo = { ...MARKS.coastclear, blade: 'COASTCLEAR' };   // (COAST CLEAR ANY TIME: one game, one mark; a city sign holds 10 letters — it has none yet: harbor-neon.js#SIGN_HOLD)
MARKS.glowany = { ...MARKS.glow, blade: 'GLOWWORDS' };   // (GLOW WORDS ANY TIME: one game, one mark)
/** the drawing's real box, its outlines counted: x 0.45 … 23.55 · y 0 … 24.15 — centred in the 100 box at LH_K, a margin round it. `solid`: the renderers
 *  draw no white core and no thick stroke on it. `sign` = the clean LINE version, for a sign that can only bend tubes (ui/tube-logo.js): the roof, the
 *  tower, one slanted stripe, the beam's two edges, the wave */
function lighthouse(art) {
  const LH_K = 3.9, col = '#9cff7a', n = v => +(v * LH_K).toFixed(2), at = d => absPath(d, LH_K, 50 - 12 * LH_K, 50 - 12.075 * LH_K);
  return { blade: 'COAST CLEAR', w: n(1.5), small: true, solid: true, art, tubes: art.map(p => ({ d: at(p.d), col, ...(p.w ? {} : { fill: col, edge: n(p.edge) }), ...(p.a ? { a: p.a } : {}) })),
    sign: ['M13 18 Q28 -5 43 18', 'M11 78 L18 31 H38 L45 78 Z', 'M14.5 60 L40 47', 'M55 13 L95 3', 'M55 24 L95 41', 'M5 92 Q16.25 84 27.5 92 Q38.75 100 50 92 Q61.25 84 72.5 92 Q83.75 100 95 92'].map(d => ({ d, col })) };
}
/** a path in any letters (relative ones, H V, a smooth S or T) → the absolute M L C Q Z the tubes speak (tube-path.js), × k, moved by ox, oy */
export function absPath(d, k = 1, ox = 0, oy = 0) {
  let x = 0, y = 0, sx = 0, sy = 0, c2 = null, q1 = null, out = '';
  const n2 = (v, i) => +(v * k + (i % 2 ? oy : ox)).toFixed(2), put = (l, ...p) => { out += `${l}${p.map(n2).join(' ')} `; };
  for (const [, l, rest] of d.matchAll(/([a-z])([^a-z]*)/gi)) {
    const n = (rest.match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number), L = l.toUpperCase(), rel = l !== L, w = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2 }[L] || 0;
    if (L !== 'Q' && L !== 'T') q1 = null;
    if (L === 'Z') { out += 'Z '; x = sx; y = sy; c2 = null; continue; }
    for (let i = 0; w && i + w <= n.length; i += w) {
      const X = v => (rel ? x : 0) + v, Y = v => (rel ? y : 0) + v, a = n.slice(i, i + w);
      if (L === 'H' || L === 'V') { if (L === 'H') x = X(a[0]); else y = Y(a[0]); put('L', x, y); c2 = null; continue; }
      const p = a.map((v, j) => (j % 2 ? Y(v) : X(v)));
      if (L === 'M' || L === 'L') { put(L === 'M' && !i ? 'M' : 'L', ...p); [x, y] = p; if (L === 'M' && !i) [sx, sy] = p; c2 = null; continue; }
      if (L === 'Q' || L === 'T') { const c = L === 'Q' ? p.slice(0, 2) : q1 ? [2 * x - q1[0], 2 * y - q1[1]] : [x, y], e = p.slice(-2); put('Q', ...c, ...e); q1 = c; [x, y] = e; c2 = null; continue; }
      const q = L === 'C' ? p : [...(c2 ? [2 * x - c2[0], 2 * y - c2[1]] : [x, y]), ...p];
      put('C', ...q); c2 = [q[2], q[3]]; [x, y] = [q[4], q[5]];
    }
  }
  return out.trim();
}
function tile(x, y) { const s = 24, r = 5; return `M${x + r} ${y} H${x + s - r} Q${x + s} ${y} ${x + s} ${y + r} V${y + s - r} Q${x + s} ${y + s} ${x + s - r} ${y + s} H${x + r} Q${x} ${y + s} ${x} ${y + s - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`; }

// single-stroke tube letters in a 0..10 × 0..14 box (y down)
export const LETTERS = {
  A: 'M1 14 L5 0 L9 14 M2.6 9 H7.4',
  B: 'M1 14 V0 H5.2 Q8.8 0 8.8 3.5 Q8.8 7 5.2 7 H1 M5.2 7 Q9.4 7 9.4 10.5 Q9.4 14 5.2 14 H1',
  C: 'M9 2.2 Q7.6 0 5 0 C-0.4 0 -0.4 14 5 14 Q7.6 14 9 11.8',
  D: 'M1 0 V14 H4.4 C10.2 14 10.2 0 4.4 0 Z',
  E: 'M9 0 H1 V14 H9 M1 7 H6.8',
  F: 'M9 0 H1 V14 M1 7 H6.8',
  G: 'M9 2.2 Q7.6 0 5 0 C-0.4 0 -0.4 14 5 14 Q9 14 9 9 V8 H5.6',
  H: 'M1 0 V14 M9 0 V14 M1 7 H9',
  I: 'M5 0 V14 M2.6 0 H7.4 M2.6 14 H7.4',
  J: 'M8 0 V10 Q8 14 4.6 14 Q1.6 14 1 11',
  K: 'M1 0 V14 M9 0 L1 8.4 M3.8 5.6 L9 14',
  L: 'M1 0 V14 H9',
  M: 'M1 14 V0 L5 8 L9 0 V14',
  N: 'M1 14 V0 L9 14 V0',
  O: 'M5 0 C10.4 0 10.4 14 5 14 C-0.4 14 -0.4 0 5 0 Z',
  P: 'M1 14 V0 H5.2 Q9 0 9 3.8 Q9 7.6 5.2 7.6 H1',
  Q: 'M5 0 C10.4 0 10.4 14 5 14 C-0.4 14 -0.4 0 5 0 Z M6 10 L9.6 14.4',
  R: 'M1 14 V0 H5.2 Q9 0 9 3.8 Q9 7.6 5.2 7.6 H1 M5 7.6 L9 14',
  S: 'M8.8 2 Q7.6 0 5 0 Q1.2 0 1.2 3.5 Q1.2 6.2 5 7 Q8.8 7.8 8.8 10.5 Q8.8 14 5 14 Q2.2 14 1 12',
  T: 'M0.6 0 H9.4 M5 0 V14',
  U: 'M1 0 V10 Q1 14 5 14 Q9 14 9 10 V0',
  V: 'M1 0 L5 14 L9 0',
  W: 'M0.4 0 L2.8 14 L5 5 L7.2 14 L9.6 0',
  X: 'M1 0 L9 14 M9 0 L1 14',
  Y: 'M1 0 L5 7 L9 0 M5 7 V14',
  Z: 'M1 0 H9 L1 14 H9',
  // LOAD FIX 3 — THE APOSTROPHE TUBE (HOLD'EM's sign read HOLDEM): a short tube high on the line, slanted like a typed ’ — the letters'
  // stroke, drawn in a NARROW cell (glyphAdvance: 0.36 of a letter) so H-O-L-D-'-E-M keeps its rhythm
  "'": 'M2.7 0 L1.5 4.4',
};
/** LOAD FIX 3: a glyph's advance in letter cells (a letter = 1) — every ROW of tube letters steps by it (a column of stacked letters drops
 *  the narrow marks: an apostrophe can't stand in a blade) */
export const GLYPH_ADVANCE = Object.freeze({ "'": 0.36 });
export const glyphAdvance = ch => GLYPH_ADVANCE[ch] || 1;
/** a game's name as the tube alphabet spells it: upper case, the typed ’ as ', anything without a glyph dropped (spaces kept) */
export const tubeText = s => String(s || '').toUpperCase().replace(/[‘’]/g, "'").replace(/[^A-Z' ]/g, '');

/** The mark for a game id (falls back to its initials in tube letters). */
export function markFor(game) {
  if (MARKS[game.id]) return MARKS[game.id];
  const initials = String(game.name || game.id).split(/\s+/).map(w => w[0]).join('').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2) || 'N';
  const step = 100 / (initials.length + 0.4);
  return { blade: bladeWord(game), tubes: [...initials].map((ch, i) => ({ d: scalePath(LETTERS[ch], 4.6, step * (i + 0.2) + (step - 46) / 2, 18), col: '#9fd8ff' })) };
}
export function bladeWord(game) { return (MARKS[game.id] && MARKS[game.id].blade) || tubeText(game.name || game.id).replace(/ /g, '').slice(0, 10); }   // (LOAD FIX 3: the apostrophe kept)

/** Scale + offset a path made of M/L/H/V/Q/C/A/Z commands with absolute coordinates. */
export function scalePath(d, s, ox = 0, oy = 0) {
  const out = [];
  for (const [cmd, nums] of tokens(d)) {
    let v;
    if (cmd === 'H') v = nums.map(n => n * s + ox);
    else if (cmd === 'V') v = nums.map(n => n * s + oy);
    else if (cmd === 'A') v = nums.map((n, i) => (i % 7 === 0 || i % 7 === 1 ? n * s : i % 7 === 5 ? n * s + ox : i % 7 === 6 ? n * s + oy : n));
    else v = nums.map((n, i) => (i % 2 === 0 ? n * s + ox : n * s + oy));
    out.push(cmd + v.map(n => +n.toFixed(2)).join(' '));
  }
  return out.join(' ');
}

/** Where a path's open tubes end (electrode caps) and a few points along it (mounting clips), with direction. */
export function tubeEnds(d) {
  const ends = [], clips = [];
  let start = null, cur = null, pts = [], closed = false;
  const flush = () => {
    if (start && !closed && pts.length > 1) { ends.push(start, cur); }
    if (pts.length > 2) { const i = Math.floor(pts.length / 2), a = pts[i - 1], b = pts[i]; clips.push({ x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) }); }
    else if (pts.length === 2 && Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) > 30) { const [a, b] = pts; clips.push({ x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) }); }
    pts = []; closed = false;
  };
  for (const [cmd, n] of tokens(d)) {
    if (cmd === 'M') { flush(); start = [n[0], n[1]]; cur = start; pts.push(cur); }
    else if (cmd === 'Z') { closed = true; cur = start; }
    else {
      if (cmd === 'H') cur = [n[n.length - 1], cur[1]];
      else if (cmd === 'V') cur = [cur[0], n[n.length - 1]];
      else cur = [n[n.length - 2], n[n.length - 1]];
      pts.push(cur);
    }
  }
  flush();
  return { ends, clips };
}
function tokens(d) {
  const out = [];
  const re = /([MLHVQCAZ])([^MLHVQCAZ]*)/gi;
  let m;
  while ((m = re.exec(d))) out.push([m[1].toUpperCase(), (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/gi) || []).map(Number)]);
  return out;
}

/** Colour helpers. */
export function hexRgb(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
export function mixHex(a, b, t) { const x = hexRgb(a), y = hexRgb(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`; }
