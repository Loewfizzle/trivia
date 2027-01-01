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
  [NY]: { road: 0x30344f, side: 0x3a3f63, sky: 0x4a3f86, line: 0x7c84ac, block: 0x1b2150 },
  [TS]: { road: 0x30344f, side: 0x3a3f63, sky: 0x7a3f9a, line: 0x7c84ac, block: 0x232850 },
  [BEAM]: { road: 0x30344f, side: 0x3a3f63, sky: 0x7a3f9a, line: 0x7c84ac, block: 0x232850 },
};
/** REAL COLORS (R2): the plain color of the real thing. Color says nothing about the move: the shape + the white edge do. [its color, a mid-tone edge for the dark ones] + where it stands */
export const REAL = Object.freeze({
  rock: { c: 0x252c40, edge: 0x6d7b97, at: MOON }, lander: { c: 0xffd43b, at: MOON }, dish: { c: 0x5aa3f5, at: MOON }, astronaut: { c: 0xe6eaf6, at: MOON }, buggy: { c: 0x2f7bff, at: MOON },
  satellite: { c: 0xffd43b, at: FLIGHT }, fire: { c: 0xe0183c, at: FLIGHT }, doorlow: { c: 0x8794aa, at: FLIGHT }, doorhigh: { c: 0x8794aa, at: FLIGHT }, doorside: { c: 0x8794aa, at: FLIGHT },
  fence: { c: 0xa7a3a6, at: FARM }, cow: { c: 0xe6eaf6, at: FARM }, bale: { c: 0xd9b65c, at: FARM }, combine: { c: 0xe0262f, at: FARM }, duster: { c: 0xffe01a, at: FARM },
  taxi: { c: 0xffd21a, at: NY }, barricade: { c: 0xd62a3a, at: NY }, bus: { c: 0xd0202e, edge: 0xc98884, at: NY }, ball: { c: 0x7f8bc0, at: NY }, drone: { c: 0xff5cab, at: NY },   // (R9: the drone is hot pink, and nothing else in the city is)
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
/** NEW YORK's whole light + color in ONE table (R8; city.js reads nothing else). Times Square stands in the same haze, warmer */
export const CITIES = Object.freeze({ night: Object.freeze({
  top: 0x10143c, haze: 0x4a3f86, warm: 0x7a3f9a, star: 0xdbe6ff, tower: 0x2a2f66, towerLit: 0x4a4f92, crown: 0xffe9a0, halo: 0x5d74d8,
  near: 0x1b2150, mid: 0x2a2f66, far: 0x3a3478, plum: 0x3a2450, brick: 0x552f63, block: 0x232850, win: 0xffe9a0, win2: 0xc9b8ff,
  road: 0x30344f, wet: 0x3d4270, dash: 0x7c84ac, curb: 0x6c7396, walk: 0x3a3f63, joint: 0x2c3054, lot: 0x232748, dust: 0x6a6c86, lamp: 0xffe9a0, post: 0x232848, steam: 0x8d8ccc, tree: 0x1f2348, tank: 0x2c2a5c, tankLit: 0x45427e, escape: 0x2c2856, escapeLit: 0x6a5c98,
  taxi: 0xffd21a, taxiS: 0xc9a80e, ballRim: 0xb9c2ee, bus: 0xd0202e, busS: 0x7e1230, headlight: 0xfff3b0, barricade: 0xd62a3a, barricadeS: 0x8e1a34, stripe: 0x7e1230, leg: 0x5a5c78,
  ball: 0x7f8bc0, ballS: 0x343b6b, ballRim: 0xc3cbea, link: 0x59639a, linkS: 0x2c3260, crane: 0x1c2046, craneLit: 0x3c4380, drone: 0xff5cab, droneS: 0xa82c78, hub: 0x2b3050, lens: 0x141a3a, blur: 0xc9d2ff,
}) });
/** TIMES SQUARE's whole light + color in ONE table (R9; square.js + the walls in city.js). No cyan, no white; lime only on him, his ship + the beam */
export const SQUARES = Object.freeze({ night: Object.freeze({
  top: 0x2a1b6b, wall: 0x1b2150, wall2: 0x2a2f66, frame: 0x141a3a, bandLow: 0x2a1b6b, band: 0x6a3fd0, digit: 0xd9ccff, best: 0xa996f0, plus: 0xffe27a, wave: 0x8a4dff, wave2: 0x3d6bff, wave3: 0x8e2a8f, spill: 0x6a4fd8,
  crowd: 0x0f1434, rim: 0x8a4dff, rim2: 0x3d6bff, step: 0xc81e3a, riser: 0x7e1230, lip: 0xff9db0, landing: 0x33265f, landingS: 0x46367c, beam: 0x9dff2e,
}) });
export const CYAN = 0x28e6ff, LAMP = 0xffe9a0, WHITE = 0xffffff;
/** THE WHITE EDGE: on top of what he jumps (1), under what he ducks (2); meters: its height over the ground, its width, how far before the near face; a 1 behind them = no bar: the thing itself is painted white there (the bale's crown, the front of the plane's lower wing: farm.js; the barricade's top plank, the front lip of the drone: drone.js). Nothing else has one. */
export const EDGES = Object.freeze({
  rock: [1, 0.76, 1.2, -0.1], fence: [1, 1.01, 1.9, 0], bale: [1, 1.08, 1.36, 0, 1], barricade: [1, 1.02, 1.76, 0, 1], doorlow: [1, 3.04, 1.86, 0.02],
  dish: [2, 1.25, 1.5, -0.2], doorhigh: [2, 1.35, 1.86, 0.02], duster: [2, 1.5, 7.4, 0, 1], drone: [2, 1.25, 1.84, 0.1, 1],
});
export const EDGE_PT = 3.4;          // how thick at least, in points of a 390-point screen, from the moment he has to read it (tuning.js#SEEN) on
