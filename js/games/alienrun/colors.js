// THE ALIEN RUNNER — THE COLORS (docs/alienrun.md "READING IT"). Pure numbers: no three.js, no DOM, so a test can measure them (tests/alienrun-lab.test.mjs).
import { MOON, FLIGHT, CRASH, FARM, NY, TS, BEAM } from './tuning.js';

/** the old TEST COLORS: color = the rule (yellow jump · blue duck · red change lane · pink bounce) */
export const COLOR = Object.freeze({ jump: 0xffc814, duck: 0x3db9ff, lane: 0xe92c26, bounce: 0xff4fae, cell: 0xffffff, lime: 0x7dff1e, silver: 0xb9c0c8 });
/** what the ground, the kerb + the sky look like */
export const LOOK = {
  [MOON]: { road: 0x55585e, side: 0x43464c, sky: 0x0a0b10, line: 0x7d828b, block: 0x33363c },
  [FLIGHT]: { road: 0x05060a, side: 0x020205, sky: 0x020308, line: 0x39424f, block: 0x3a3f47 },
  [CRASH]: { road: 0x33241a, side: 0x261a12, sky: 0x0a0c18, line: 0x8a7058, block: 0x1c2416 },
  [FARM]: { road: 0x33241a, side: 0x261a12, sky: 0x0a0c18, line: 0x8a7058, block: 0x1c2416 },
  [NY]: { road: 0x20242f, side: 0x171b26, sky: 0x0b0f1c, line: 0x59616f, block: 0x2b3142 },
  [TS]: { road: 0x292a2e, side: 0x1f2023, sky: 0x14121a, line: 0x6c6e76, block: 0x34343c },
  [BEAM]: { road: 0x292a2e, side: 0x1f2023, sky: 0x14121a, line: 0x6c6e76, block: 0x34343c },
};
/** REAL COLORS (R2): the plain color of the real thing. Color says nothing about the move: the shape + the white edge do. [its color, a mid-tone edge for the dark ones] + where it stands */
export const REAL = Object.freeze({
  rock: { c: 0x252c40, edge: 0x6d7b97, at: MOON }, lander: { c: 0xd9ae45, at: MOON }, dish: { c: 0x5aa3f5, at: MOON }, astronaut: { c: 0x7aa6ea, at: MOON }, buggy: { c: 0x2f7bff, at: MOON },
  satellite: { c: 0x8fa3bd, at: FLIGHT }, fire: { c: 0x77819a, at: FLIGHT }, doorlow: { c: 0x76828f, at: FLIGHT }, doorhigh: { c: 0x76828f, at: FLIGHT }, doorside: { c: 0x76828f, at: FLIGHT },
  fence: { c: 0x9a7048, at: FARM }, cow: { c: 0xf0f0ee, at: FARM }, bale: { c: 0xc4962c, at: FARM }, combine: { c: 0xe23a30, at: FARM }, duster: { c: 0xf5dc3a, at: FARM },
  taxi: { c: 0xf2c414, at: NY }, barricade: { c: 0xd62a2a, at: NY }, bus: { c: 0xa51c24, edge: 0xc98884, at: NY }, ball: { c: 0x4f7fae, at: NY }, drone: { c: 0x8d949c, at: NY }, mugger: { c: 0x565d6b, edge: 0x8b95a5, at: NY },
});
export const CYAN = 0x28e6ff, HOT = 0xff2a18, LAMP = 0xffe9a0, WHITE = 0xffffff;
/** THE WHITE EDGE: on top of what he jumps (1), under what he ducks (2); meters: its height over the ground, its width, how far before the near face. Nothing else has one. */
export const EDGES = Object.freeze({
  rock: [1, 1.01, 1.36, -0.14], fence: [1, 1.01, 1.9, 0], bale: [1, 1.12, 1.6, -0.1], barricade: [1, 1.02, 1.76, 0], doorlow: [1, 3.04, 1.86, 0.02],
  dish: [2, 1.28, 1.7, 0.06], doorhigh: [2, 1.35, 1.86, 0.02], duster: [2, 1.5, 7.4, 0], drone: [2, 1.27, 1.2, 0.02],
});
export const EDGE_PT = 3.4;          // how thick at least, in points of a 390-point screen, from the moment he has to read it (tuning.js#SEEN) on
