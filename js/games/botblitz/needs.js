// BOT BLITZ — WHAT A RUN NEEDS, AND WHEN (P4D, P4E — docs/botblitz.md "THE FIRST START"): where the paintings, the models + the sounds live, how big they are, and in which order they come.
// No three.js in here, nothing is fetched here (feed.js does).
const at = (dir, f, v) => new URL(`../../../assets/botblitz/${dir}/${f}?v=${v}`, import.meta.url).href;
/** a sky / a model replaced → bump (+ its bytes in SIZE) */
export const SKY_REV = 2, HERO_REV = 1;
export const SKY_URL = f => at('sky', f, SKY_REV);
export const modelUrl = f => at('models', `${f}.glb`, HERO_REV);
export const HERO_URL = modelUrl('hero-bot');
/** every file's bytes: the loading picture counts them (a server that packs a file says another number) */
export const SIZE = Object.freeze({
  'sky/night.webp': 254328, 'sky/blackhole.webp': 50860, 'sky/bolts.webp': 11250, 'sky/city.webp': 92298, 'sky/day.webp': 141368, 'sky/frozen.webp': 79690, 'sky/storm.webp': 130664, 'sky/warp.webp': 215360,
  'glb/hero-bot': 139248, 'glb/mothership': 299680, 'glb/megabot': 288392, 'glb/ufo': 142120, 'glb/brute': 264108, 'glb/boss': 250596, 'glb/giant': 132108,
});
/** a file's name → its address */
export const urlOf = id => (id.startsWith('sky/') ? SKY_URL(id.slice(4)) : modelUrl(id.slice(4)));
/** THE MODELS in the order a run needs them, and by when each must be there (s of a run; measured over 200 courses: the ship 0:29, MEGA BOT 0:53, THE UFO 1:06, THE BRUTE 1:08, THE GIANT 2:40, THE BOSS 4:31) */
export const MODELS = Object.freeze(['mothership', 'megabot', 'ufo', 'brute', 'giant', 'boss']), DUE = Object.freeze({ mothership: 25, megabot: 45, ufo: 60, brute: 60, giant: 60, boss: 60 });
/** THE SOUNDS in the order a run first plays them (300 runs): the first half minute · the rest · THE BOSS's + what only a long run hears */
export const SOUNDS = Object.freeze([
  ['run-start', 'say-botblitz', 'gun-pistol', 'gate-ding', 'gate-good', 'bots-join', 'gate-metal', 'bot-chirp', 'gun-up', 'gun-rifle', 'rock-roll', 'rock-crack', 'rock-hit', 'rock-boom', 'rock-gold', 'shield-up', 'shield-down', 'armor-crack', 'alone-heart', 'run-over', 'gate-bad', 'blob-splat', 'ship-arrive', 'zone-warp', 'ship-bank', 'armor-fix'],
  ['gate-flip', 'rogue-charge', 'rogue-clash', 'laser-hum', 'laser-slice', 'pod-open', 'mega-join', 'say-megabot', 'mega-stomp', 'mega-cannon', 'mega-burst', 'rampage-ready', 'say-rampage', 'gun-minigun', 'gun-down', 'new-best', 'say-record', 'say-avalanche', 'avalanche-rumble', 'rocket-launch', 'rocket-boom', 'lightning', 'missile-lock', 'missile-fire', 'tripod-step-1', 'tripod-step-2', 'tripod-warn', 'tripod-stomp', 'tripod-death', 'bot-lost', 'saucer-beam', 'saucer-crash'],
  ['boss-enter', 'boss-charge', 'boss-laser', 'boss-claw-break', 'boss-hit', 'boss-boom', 'say-boss', 'say-getaway', 'say-overtime'],
].map(Object.freeze));
/** … and how much each of the three weighs (bytes) */
export const SOUND_B = Object.freeze([386182, 536020, 210334]);
