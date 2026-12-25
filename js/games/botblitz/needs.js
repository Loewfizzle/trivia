// BOT BLITZ — WHAT THE FIRST ZONE NEEDS (P4D — docs/botblitz.md "THE FIRST START"): where the paintings + the models live (no three.js in here), and their bytes fetched as soon as the game's card is open.
const at = (dir, f, v) => new URL(`../../../assets/botblitz/${dir}/${f}?v=${v}`, import.meta.url).href;
/** a sky / a model replaced → bump */
export const SKY_REV = 2, HERO_REV = 1;
export const SKY_URL = f => at('sky', f, SKY_REV);
export const modelUrl = f => at('models', `${f}.glb`, HERO_REV);
export const HERO_URL = modelUrl('hero-bot');
/** the first sky + the leader, then the hunters the stage waits for: into the browser's cache, nothing decoded; a file that fails is asked again by its own reader */
export async function ahead() {
  const get = u => fetch(u).then(r => r.arrayBuffer()).catch(() => {});
  await Promise.all([get(SKY_URL('night.webp')), get(HERO_URL)]); await Promise.all(['ufo', 'brute'].map(f => get(modelUrl(f))));
}
