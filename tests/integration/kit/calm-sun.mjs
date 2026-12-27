// A CALM MORNING (THE ROOF SIGNS, Dec 27 — docs/testing.md "THE SUN TAKES A STEP"): the city re-bakes, rightly, when the sun climbs one step (tones.js#sunKey). A load
// test that pinned the HOUR but kept the real minutes met that step inside its 4-second window (the cloud, Dec 26: a step at 10:41:26, the reveal at ~10:41:23).
// PURE: calmMorning(now) → the first whole minute from 10:00 am Eastern on now's day with no step from 10 s before to `free` ms after it. tests/calm-sun.test.mjs
import { easternParts } from '../../../js/core/week.js';
import { sunPosition } from '../../../js/core/sky.js';
import { sunLook, sunKey } from '../../../js/screens/harbor/tones.js';
export const HOME = { lat: 42.96, lon: -85.67 };
/** the sun's step at a moment under a full deck of cloud, as the city keys its bakes */
export const sunStep = (ms, { lat, lon } = HOME, cloud = 1) => sunKey(sunLook({ sun: sunPosition(ms, lat, lon), cloud, w: { day: 1 } }, null));
/** does the sun take a step inside [a, b]? (looked at every 5 s, under cloud and under an open sky) */
export const stepsIn = (a, b, place = HOME) => [1, 0].some(cloud => { const k = sunStep(a, place, cloud); for (let t = a; t <= b; t += 5000) if (sunStep(t, place, cloud) !== k) return true; return false; });
export function calmMorning(now, { place = HOME, free = 180_000 } = {}) {
  const to10 = t => t + (10 - easternParts(t).h) * 3600e3, ten = to10(to10(Math.floor(now / 3600e3) * 3600e3));   // (twice: the night the clocks change)
  for (let m = 0; m < 60; m++) if (!stepsIn(ten + m * 60e3 - 10_000, ten + m * 60e3 + free, place)) return ten + m * 60e3;
  throw new Error('no calm minute between 10 and 11 am');
}
