// PINBALL — THE COLORS (docs/pinball.md "THE VIEW"). P1 is a gray table: plain colors, clear heights. Only the ball and the lit arrow are white. Every color of the view lives here.
export const COLOR = Object.freeze({
  back: 0x0a0b10, floor: 0x28303b, wall: 0x93a0b0, block: 0x66727f, side: 0x7f8b9a, guide: 0x9aa6b4, apron: 0x1d222a, flipper: 0xf2c230, pivot: 0x8d6d10, bumper: 0xd93a36, bumperHot: 0xff9a86, skirt: 0x5b2422, sling: 0x6a5f8e, slingFace: 0xa79ad6, slingHot: 0xded6ff,
  target: 0x3da39a, targetHot: 0xa6fff4, rubber: 0xa8705a, ramp: 0xa6d2f4, rail: 0xc3ced9, hull: 0x757d87, dome: 0x98a1ab, hole: 0x12151b, rim: 0x4a535f, gate: 0xb98fd0, plunger: 0xb9a26a, arrow: 0x0d1015, lit: 0xffffff, litLow: 0xd2d8e0, laneOff: 0x1f252e, laneOn: 0x67dcff, kick: 0x7fd06a, kickOff: 0x232a33, save: 0x7fd06a, ball: 0xffffff, ballRim: 0x11151b, streak: 0xe4edf8, shadow: 0x05070b,
});
/** which color a shape's top + sides have, by what it is made of */
export const PAINT = Object.freeze({ metal: ['block', 'side'], rubber: ['rubber', 'rubber'], flare: ['guide', 'guide'], target: ['target', 'target'], gate: ['gate', 'gate'], lanegate: ['gate', 'gate'] });
export const TEXT = '#eef3f9';
