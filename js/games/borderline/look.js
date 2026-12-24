// BORDERLINE — THE SKINS (docs/borderline.md "THE LOOK"): every colour of the picture, as the screen shows them (0 … 1). A skin = two MOODS (the country question, the capital
// question: the wave rolls from one to the other) + the colours that never change. HOLOGRAM is the only one yet.
const c = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
const mood = o => Object.freeze(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? c(v) : v])));
export const HOT = '#c6ff2a', PICK = '#ff6b5e', PALE = '#dcd6ff';      // right (this one) · a wrong pick · placed, not told yet + the glass of a miss
export const HOLOGRAM = Object.freeze({
  id: 'hologram', hot: c(HOT), pale: c(PALE), pick: c(PICK), lights: c('#ffc46b'),
  a: mood({ sea: '#0a0c22', land: '#231f4c', dots: '#5a51a8', edge: '#6a58c8', air: '#5236f5', line: '#9db4ff' }),   // indigo glass, ice-blue borders, a violet edge of air
  b: mood({ sea: '#050406', land: '#130e0a', dots: '#4a3718', edge: '#4a3212', air: '#e09a2c', line: '#ffc65c' }),   // near-black, warm gold borders, a gold edge of air
});
/** the borders' width on the page (pt): from space, close up, the block's own rim */
export const WIDTH = Object.freeze({ far: 0.8, near: 1.35, rim: 2.3, foot: 1.3, pick: 3 });
/** the tiers: pixels a page pixel + the glow */
export const TIERS = Object.freeze([{ dpr: 1.5, glow: false }, { dpr: 2, glow: true }, { dpr: 3, glow: true }]);
/** how tall the raised block stands (the globe's radius = 1) for a country of radius r; one in four pieces or more stands lower, or its walls would hide each other */
export const tall = (r, pieces = 1) => (r < 0.2 ? 0.2 * r : 0.04 + (r - 0.2) * 0.2) * (pieces > 3 ? 0.42 : 1);
