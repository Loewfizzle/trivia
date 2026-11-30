// THE CHRISTMAS PROMENADE's bake numbers (PURE, no imports — tests/xmas-prom.test.mjs reads them too): the picture's size + THE PILE. The recipe: xmas.mjs
/** PPU: px a world unit in the shipped picture (430 pt at the city's 2× = 30; the crisp tiers 45); H the needles' tip (units), XZ its width kept clear of the water bench */
export const BAKE = { CAMH: 13.5, z: 42.6, PPU: 44, SS: 4, H: 9.2, XZ: 0.75, ext: { w: 3.6, y0: -1.75, y1: 10.8 }, gift: { w: 3.5, y0: -1.75, y1: 2.0 }, q: 0.86, m2u: 3.0 };
/** THE PILE (seeded by hand: places that never intersect — the test checks): model, x (right), z (toward us), yaw°, k, on (stands on pile[on]) — in the ORDER they arrive */
export const PILE = [
  { m: 'flat-wide', x: -0.6, z: 1.75, yaw: 10, k: 1.0 }, { m: 'medium', x: 0.78, z: 1.5, yaw: -22, k: 1.0 },
  { m: 'small-cube', x: -0.74, z: 1.72, yaw: 32, k: 1.06, on: 0 }, { m: 'hatbox', x: 1.85, z: 0.82, yaw: 15, k: 1.0 },
  { m: 'tall', x: -1.75, z: 0.95, yaw: 22, k: 1.06 }, { m: 'small-cube', x: 0.02, z: 2.44, yaw: -18, k: 1.0 },
  { m: 'flat-wide', x: 1.95, z: 2.02, yaw: -12, k: 0.96 }, { m: 'hatbox', x: -1.8, z: 2.2, yaw: 40, k: 0.96 },
  { m: 'small-cube', x: 2.02, z: 1.99, yaw: 22, k: 0.98, on: 6 }, { m: 'medium', x: -2.62, z: 1.45, yaw: 30, k: 0.92 },
  { m: 'tall', x: 2.8, z: 1.12, yaw: -28, k: 0.94 }, { m: 'small-cube', x: 0.74, z: 2.46, yaw: 40, k: 0.94 },
];
