// THE ALIEN RUNNER — THE COLORS (docs/alienrun.md "READING IT"). Pure numbers: no three.js, no DOM, so a test can measure them (tests/alienrun-lab.test.mjs).
import { MOON, FLIGHT, CRASH, FARM, NY, TS, BEAM } from './tuning.js';

/** the old TEST COLORS: color = the rule (yellow jump · blue duck · red change lane · pink bounce) */
export const COLOR = Object.freeze({ jump: 0xffc814, duck: 0x3db9ff, lane: 0xe92c26, bounce: 0xff4fae, cell: 0xffffff, lime: 0x7dff1e, silver: 0xb9c0c8 });
/** what the ground, the kerb + the sky look like */
export const LOOK = {
  [MOON]: { road: 0x4a5372, side: 0x8089a6, sky: 0x050716, line: 0x596384, block: 0x2a3160 },
  [FLIGHT]: { road: 0x0a1636, sky: 0x03050f },
  [CRASH]: { road: 0x464a62, side: 0x1f4a50, sky: 0x2a2f66, line: 0x6c7396, block: 0x1f4a50 },
  [FARM]: { road: 0x464a62, side: 0x1f4a50, sky: 0x2a2f66, line: 0x6c7396, block: 0x1f4a50 },
  [NY]: { road: 0x20242f, side: 0x171b26, sky: 0x0b0f1c, line: 0x59616f, block: 0x2b3142 },
  [TS]: { road: 0x292a2e, side: 0x1f2023, sky: 0x14121a, line: 0x6c6e76, block: 0x34343c },
  [BEAM]: { road: 0x292a2e, side: 0x1f2023, sky: 0x14121a, line: 0x6c6e76, block: 0x34343c },
};
/** REAL COLORS (R2): the plain color of the real thing. Color says nothing about the move: the shape + the white edge do. [its color, a mid-tone edge for the dark ones] + where it stands */
export const REAL = Object.freeze({
  rock: { c: 0x252c40, edge: 0x6d7b97, at: MOON }, lander: { c: 0xffd43b, at: MOON }, dish: { c: 0x5aa3f5, at: MOON }, astronaut: { c: 0xe6eaf6, at: MOON }, buggy: { c: 0x2f7bff, at: MOON },
  satellite: { c: 0xffd43b, at: FLIGHT }, fire: { c: 0xe0183c, at: FLIGHT }, doorlow: { c: 0x8794aa, at: FLIGHT }, doorhigh: { c: 0x8794aa, at: FLIGHT }, doorside: { c: 0x8794aa, at: FLIGHT },
  fence: { c: 0xa7a3a6, at: FARM }, cow: { c: 0xe6eaf6, at: FARM }, bale: { c: 0xd9b65c, at: FARM }, combine: { c: 0xe0262f, at: FARM }, duster: { c: 0xffe01a, at: FARM },
  taxi: { c: 0xf2c414, at: NY }, barricade: { c: 0xd62a2a, at: NY }, bus: { c: 0xa51c24, edge: 0xc98884, at: NY }, ball: { c: 0x4f7fae, at: NY }, drone: { c: 0x8d949c, at: NY },
});
/** THE FARM's whole light + color in ONE table (farm.js reads nothing else): a day version is a second table. NO BROWN: the road is blue-gray, the grass teal. `…S` = the same thing in the shade */
export const FARMS = Object.freeze({ night: Object.freeze({
  veil: 0x2a2860, top: 0x070b2a, low: 0x3a3478, haze: 0x2a2f66, star: 0xdbe6ff, moon: 0xf1f3ff, moonMid: 0xc3cbea, sea: 0x9aa6d0, crater: 0x7f8bc0, halo: 0x5d74d8, far: 0x20265a, mid: 0x171d45,
  road: 0x464a62, rut: 0x363a54, lip: 0x6c7396, grass: 0x1f4a50, grassLit: 0x2f6868, grassS: 0x132a40, furrow: 0x262a42, dirt: 0x6a6c86, mist: 0x5b6bb0, lamp: 0xffe9a0,
  house: 0x161c42, roof: 0x0f1434, mound: 0x132a40, tree: 0x1d444c, trunk: 0x232848, pole: 0x2b3158, wire: 0x1a2048,
  fence: 0xa7a3a6, fenceS: 0x5a5c78, cow: 0xe6eaf6, cowS: 0x9aa2c6, cowRim: 0x8796cc, bale: 0xd9b65c, baleS: 0x847a4c, baleTop: 0xffe9a8, band: 0x8a6a2e, combine: 0xe0262f, combineS: 0x8e1230, headlight: 0xfff3b0, iron: 0x2b3050, glass: 0x141a3a, glint: 0x3e528f, steel: 0x8e96b8, duster: 0xffe01a, dusterS: 0xdcbc14, propR: 0xe0262f, propT: 0xe6eaf6, hub: 0x141a38,
  leaf: 0x28584f, leafLit: 0x437c6c, leafS: 0x1a3c44, tassel: 0xb9b184, straw: 0x6f7c64, gap: 0x0d1b30, bank: 0x1f4a50, chaff: 0xb9b184,
  barn: 0x6e1a30, barnS: 0x3a1028, trim: 0x8e96b8, inside: 0x3b2a48, beam: 0x2c2040, stripe: 0x6f83c8, tile: 0x2a1430,
}) });
export const CYAN = 0x28e6ff, LAMP = 0xffe9a0, WHITE = 0xffffff;
/** THE WHITE EDGE: on top of what he jumps (1), under what he ducks (2); meters: its height over the ground, its width, how far before the near face; a 1 behind them = no bar: the thing itself is painted white there (the bale's crown, the front of the plane's lower wing: farm.js). Nothing else has one. */
export const EDGES = Object.freeze({
  rock: [1, 0.76, 1.2, -0.1], fence: [1, 1.01, 1.9, 0], bale: [1, 1.08, 1.36, 0, 1], barricade: [1, 1.02, 1.76, 0], doorlow: [1, 3.04, 1.86, 0.02],
  dish: [2, 1.25, 1.5, -0.2], doorhigh: [2, 1.35, 1.86, 0.02], duster: [2, 1.5, 7.4, 0, 1], drone: [2, 1.27, 1.2, 0.02],
});
export const EDGE_PT = 3.4;          // how thick at least, in points of a 390-point screen, from the moment he has to read it (tuning.js#SEEN) on
