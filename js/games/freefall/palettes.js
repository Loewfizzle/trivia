// FREEFALL — THE AREA PALETTES (F3 — docs/freefall.md "THE … palettes.js#1
// THE AREA PALETTES — DEPTH-RELATIVE (F3 … palettes.js#5
export const PALETTES = Object.freeze([
  Object.freeze({ a: 0xff2fb4, b: 0xf23be6, rim: 0xffd0f2, day: 0xdc8cea, dayRim: 0xdc6ef4 }),   // THE ROOFTOP: hot pink + magenta · by day a soft pink-lavender (cool — never peach)
  Object.freeze({ a: 0x9a3cff, b: 0x3a63ff, rim: 0xd9d4ff, day: 0xb4c2f8, dayRim: 0x4f86ff }), // palettes#2
  Object.freeze({ a: 0xeb9a1c, b: 0xc97f16, rim: 0xffe07a, day: 0xf0d590, dayRim: 0xe0a83a }),   // THE SPEAKEASY: BRASS GOLD — warm neon gold, brighter gold rims · by day champagne gold
  Object.freeze({ a: 0x12b8ae, b: 0x35d9f2, rim: 0xd6fff8, day: 0xd0f5ef, dayRim: 0x22e0f0 }),   // UNDER THE HARBOR: teal + aqua · by day PEARL (a faint aqua tint), bright cyan rims
  Object.freeze({ a: 0x4a40c0, b: 0x3a34a8, rim: 0xb46bff, day: 0xa48cea, dayRim: 0x8f6cff }), // palettes#3
  Object.freeze({ a: 0x3a34a8, b: 0x3a34a8, rim: 0xb46bff, day: 0xa48cea, dayRim: 0x8f6cff }),   // THE BOTTOM: the deep's
]);
/** THE TRENCH = THE DEEP's, cycled — a lap (40 floors) each: the dark body stays, the glowing rim turns */
export const TRENCH_PALETTES = Object.freeze([
  Object.freeze({ a: 0x4a40c0, b: 0x3a34a8, rim: 0xb46bff, day: 0xa48cea, dayRim: 0x8f6cff }),   // ultraviolet rims (the deep's own)
  Object.freeze({ a: 0x2452b0, b: 0x1c3f8e, rim: 0x4fb4ff, day: 0x8fb6ee, dayRim: 0x3f9cff }),   // electric blue
  Object.freeze({ a: 0x6229a0, b: 0x481f80, rim: 0xff5ce0, day: 0xd68cea, dayRim: 0xd65cee }),   // magenta
  Object.freeze({ a: 0x1a6878, b: 0x145262, rim: 0x5dffc0, day: 0x86e2c2, dayRim: 0x35e0aa }),   // mint
]);
// the areas whose floors are GOLD (tuning.js#AREAS' index): … palettes.js#4
export const GOLD_AREAS = Object.freeze([2]);
