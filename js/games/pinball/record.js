// PINBALL — A GAME KEPT (docs/pinball.md "MY GAMES"): what it takes to play one again exactly: the seed, the bounce, the version of rules + table, every press, the end's hash. PURE: no page, no clock;
// the lab writes it (lab.js), scripts/pinball-replay.mjs reads it. The engine plays the same game from it on every machine.
import * as TUNE from './tuning.js';
import { stateHash } from './engine.js';
import { WALLS, RAIL_LINES } from './table.js';

/** letters + digits only: a chat changes nothing about them (no dash, no dot, no star, no line under it) */
const ABC = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', HALF = 31;
/** a whole number → letters, 31 to a letter: the upper half of the letters = more to come */
const put = n => { let s = ''; for (; n >= HALF; n = Math.floor(n / HALF)) s += ABC[HALF + n % HALF]; return s + ABC[n]; };
/** the presses ([step, code], the engine's g.log) packed: steps since the last one x 3 + which (0 left, 1 right: each press is the other way round from the last one; 2 the plunger, then P, p or x) */
export function pack(log) {
  let t = 0, s = ''; const on = [0, 0]; for (const [at, c] of log) { const k = 'Ll'.includes(c) ? 0 : 'Rr'.includes(c) ? 1 : 2; if (k < 2 && (c < 'a' ? 1 : 0) === on[k]) throw new Error(`two the same: ${c} at ${at}`); if (k < 2) on[k] ^= 1; s += put((at - t) * 3 + k) + (k < 2 ? '' : c); t = at; } return s;
}
/** … and back. Spaces + new lines don't count; anything else that is not ours = an error */
export function unpack(text) {
  const s = text.replace(/\s+/g, ''), out = [], on = [0, 0]; let t = 0, i = 0;
  while (i < s.length) { let n = 0, m = 1, v; do { v = ABC.indexOf(s[i++]); if (v < 0) throw new Error(`a letter that is not ours, place ${i}`); n += (v % HALF) * m; m *= HALF; if (v >= HALF && i >= s.length) throw new Error('the text stops in the middle'); } while (v >= HALF);
    const k = n % 3; t += (n - k) / 3; if (k < 2) { on[k] ^= 1; out.push([t, 'lrLR'[k + 2 * on[k]]]); } else { const c = s[i++]; if (!'Ppx'.includes(c || '-')) throw new Error('the plunger without its letter'); out.push([t, c]); } }
  return out;
}

/** the version: the rules' name + a number made of every wall, rail and number to tune, so a change nobody named is seen too */
let version = '';
export function versionOf() {
  if (!version) { let h = 2166136261; for (const c of JSON.stringify([TUNE, WALLS, RAIL_LINES])) h = Math.imul(h ^ c.charCodeAt(0), 16777619); version = `${TUNE.RULES}x${(h >>> 0).toString(36)}`; } return version;
}

/** a game → what is kept of it (short names: it lives in the phone's small store) */
export const keep = (g, { at = '', show = '' } = {}) => ({ at, v: versionOf(), seed: g.seed, b: TUNE.BOUNCES && Object.keys(TUNE.BOUNCES)[g.bounce], pr: g.practice ? 1 : 0, ...(show ? { show } : {}), s: g.score, t: g.t, n: g.log.length, h: stateHash(g), log: pack(g.log) });
/** one more into the list: `most` at most, a practice game goes before a real one */
export function add(list, rec, most = 10) { const L = [...list, rec]; while (L.length > most) { const i = L.findIndex(r => r.pr); L.splice(i >= 0 && i < L.length - 1 ? i : 0, 1); } return L; }

const HEAD = 'MY LAST GAMES, FOR CLAUDE (neonspeakeasy.com/pinball-lab). Read them with: node scripts/pinball-replay.mjs <a file with this text>';
/** the text he copies: the last `count` real games, under `most` letters: the oldest go first; the newest alone may be longer */
export function textOf(list, { count = 3, most = 15000 } = {}) {
  let L = list.filter(r => !r.pr).slice(-count); const say = A => [HEAD, ...A.map((r, i) => `GAME ${i + 1}: at ${r.at || '-'} version ${r.v} seed ${encodeURIComponent(r.seed)} bounce ${r.b} score ${r.s} steps ${r.t} presses ${r.n} hash ${r.h}\n${r.log.replace(/.{100}(?=.)/g, '$&\n')}\nEND ${i + 1}`)].join('\n');
  while (L.length > 1 && say(L).length >= most) L = L.slice(1); return { text: say(L), games: L.length };
}
/** the text → its games; what is broken in one says so in `bad` */
export function gamesOf(text) {
  const out = [], re = /GAME\s+(\d+):\s+at\s+(\S+)\s+version\s+(\S+)\s+seed\s+(\S+)\s+bounce\s+(\S+)\s+score\s+(\d+)\s+steps\s+(\d+)\s+presses\s+(\d+)\s+hash\s+(\d+)\s+([\s\S]*?)\s*END\s+\1(?!\d)/g;
  for (const m of text.matchAll(re)) { const r = { no: +m[1], at: m[2], v: m[3], seed: decodeURIComponent(m[4]), b: m[5], s: +m[6], t: +m[7], n: +m[8], h: +m[9], log: [], bad: '' }; try { r.log = unpack(m[10]); if (r.log.length !== r.n) r.bad = `${r.log.length} presses in the text, ${r.n} were played`; } catch (e) { r.bad = e.message; } out.push(r); } return out;
}
