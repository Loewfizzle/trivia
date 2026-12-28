// BOT BLITZ — A STOP + A RIDE, WHEN WHAT IS WHERE (docs/botblitz.md "THE STOPS"): PURE. The rules know only how many ticks each takes (tuning.js#DOCK).
const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v), soft = v => { const t = clamp(v); return t * t * (3 - 2 * t); }, out = v => 1 - (1 - clamp(v)) ** 3;
/** when the look changes behind the full warp (s into a ride) · when the army stands on the causeway again */
export const SWAP_S = 1.52, LAND_S = 2.5;
/** where the ship hovers over a stop: up, ahead (units) */
export const HOVER = Object.freeze({ y: 5.9, f: 4.8 });
/** `t` s into a stop (`ride` = it goes to the next zone) → { x, y, f: the ship's place (it leaves up + to the right: never across the score) · light: 0 … 1 its light on the army · lift: 0 … 1 how far the army is up in it · warp: 0 … 1 how much of the screen the warp covers } */
export function poseOf(t, ride, o = {}) {
  const come = out(t / 0.55), go = soft((t - (ride ? 2.4 : 1.38)) / 0.6);
  o.x = go * go * 20; o.y = HOVER.y + (1 - come) * 13 + go * 5 + go ** 4 * 28; o.f = HOVER.f + (1 - come) * 40 + go * go * 46;
  o.light = ride ? Math.min(soft((t - 0.3) / 0.25), 1 - soft((t - 2.35) / 0.25)) : Math.min(soft((t - 0.38) / 0.25), 1 - soft((t - 1.3) / 0.25));
  o.lift = ride ? (t < SWAP_S ? soft((t - 0.42) / 0.62) : 1 - soft((t - 1.98) / (LAND_S - 1.98))) : 0;
  o.warp = ride ? Math.min(soft((t - 1.06) / 0.28), 1 - soft((t - 1.78) / 0.3)) : 0;
  return o;
}
/** THE ARMY SAVES YOU (P4B), on the page's own clock (s): the bots are piled up at LEAP_S, the blow lands at BLOW_S, everything runs at its own speed again at SLOW_S */
export const LEAP_S = 0.2, BLOW_S = 0.26, SLOW_S = 0.55;
/** how fast the world runs `t` s into it — ONE number for the picture AND the rules, so nothing runs ahead and nothing has to catch up: it stands nearly still while they leap, then it picks up again */
/** THE AMBUSH's FINISH (P4I-2), on the same clock: the wall's last rows burst in slow motion for FINISH_S, then the speed comes back until FINISHED_S */
export const FINISH_S = 0.4, FINISHED_S = 0.6, FINISH = 0.3;
export const finishAt = t => (t < FINISH_S ? FINISH : t < FINISHED_S ? FINISH + (1 - FINISH) * soft((t - FINISH_S) / (FINISHED_S - FINISH_S)) : 1);
export const slowAt = t => (t >= SLOW_S ? 1 : t < BLOW_S ? 0.08 : 0.2 + 0.8 * soft((t - BLOW_S) / (SLOW_S - BLOW_S)) ** 2);
