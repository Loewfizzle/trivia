// BORDERLINE — THE LOOKS (docs/borderline.md "THE LOOKS"): THE ONE PLACE EVERY COLOUR COMES FROM — the picture, the shaders, the page, the title. PURE. A look = two HALVES (a: the
// country question, b: the capital question; the wave rolls from one to the other) + its own land surface + its own sky. No other file holds a colour (tests/borderline-look.test.mjs).
// A half: PAPER 1 = a bright one (light does not show on it: what shines elsewhere is laid on as ink, the block throws a real shadow) · the picture: sky neb1 neb2 (the sky's three
// colours) sea land dots edge air line lights crest lit rim hollow (the outline of a missed one) shade bevel foot star1 star2 · what things MEAN: hot (this one, right), placed, pick (the wrong one) · the page: ink text
// CASINO = the three bright colours the countries flash in while the globe turns: the look's own, never the answer's. The third one flashes in the storm only: the single jumps before the slam keep to the first two, the farthest from the answer.
// tag tagEdge tagOn tagOnEdge tagPlate tagRing (a name that stands on the answer's colour) hotInk hotText btn1 btn2 btnLine shine taken takenInk (the picked button while it waits + its letters: from `placed`) name1 name2 cur1 cur2 curGlow frame plate plateLine near nearEdge shade1 shade2 scrim.
import { BORDERLINE_SWITCH } from '../../core/alt-pairs.js';
import { contrast } from './ink.js';

const c = h => (typeof h === 'string' ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255) : h), x = (h, k) => c(h).map(v => v * k);
export const rgb = c;
/** a colour's own clear end (a canvas fades through grey to plain `transparent`) */
export const clearOf = v => { const s = typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)) : typeof v === 'string' ? null : v.map(n => Math.round(Math.max(0, Math.min(1, n)) * 255)); return s ? `rgba(${s.join(', ')}, 0)` : 'transparent'; };
/** a colour of the picture (a hex, or three numbers 0 … 1) as the page's or a canvas's own word for it */
export const inCss = v => (typeof v === 'string' ? v : `rgb(${v.map(n => Math.round(Math.max(0, Math.min(1, n)) * 255)).join(', ')})`);
export const alpha = (h, a) => `rgba(${c(h).map(v => Math.round(v * 255)).join(', ')}, ${a})`;
/** the names of what a look may be made of (their number = the shaders' own switch) */
export const SURF = Object.freeze(['dots', 'veil', 'grid', 'bare', 'hatch', 'facets']), SKY = Object.freeze(['clouds', 'aurora', 'floor', 'none', 'dawn', 'shards']);
const PIC = ['sky', 'neb1', 'neb2', 'sea', 'land', 'dots', 'edge', 'air', 'line', 'lights', 'crest', 'lit', 'rim', 'hollow', 'shade', 'bevel', 'foot', 'star1', 'star2', 'hot', 'placed', 'pick'];
const PAGE = ['ink', 'text', 'tag', 'tagEdge', 'tagOn', 'tagOnEdge', 'tagPlate', 'tagRing', 'hot', 'hotInk', 'hotText', 'placed', 'taken', 'takenInk', 'pickLine', 'btn1', 'btn2', 'btnLine', 'shine', 'name1', 'name2', 'cur1', 'cur2', 'curGlow', 'frame', 'plate', 'plateLine', 'near', 'nearEdge', 'shade1', 'shade2', 'scrim'];
/** the title: the two words, and THE BORDER between them: `line` = at rest, `head` = the spark that runs along it, `trail` = its glow + its tail, `core` = the thin light in it (in the tail on a dark look only: on a bright one it would thin the colour out) */
export const TITLE = ['up1', 'up2', 'upWall', 'low1', 'low2', 'lowEdge', 'lowWall', 'line', 'head', 'trail', 'core', 'halo1', 'halo2'];
const NONE = '#000000', WHITE = '#ffffff';
/** what a half does not say itself follows from what it does say */
const half = o => {
  const h = { paper: 0, stars: 0, neb1: NONE, neb2: NONE, dots: o.land, lights: NONE, crest: o.lit || WHITE, lit: WHITE, rim: WHITE, shade: NONE, bevel: NONE, foot: NONE, star1: WHITE, star2: WHITE, text: WHITE, hotText: o.hot, shine: alpha(WHITE, 0.3), ...o };
  h.hollow ||= h.paper ? h.text : h.rim; h.tag ||= h.text; h.tagPlate ||= 'transparent'; h.tagRing ||= 'transparent'; h.tagEdge ||= h.ink; h.tagOn ||= h.tag; h.tagOnEdge ||= h.tagEdge; h.pickLine ||= h.pick; h.name1 ||= h.btn1; h.name2 ||= h.btn2; h.cur1 ||= h.btn1; h.cur2 ||= h.btn1; h.curGlow ||= alpha(h.text, 0.45); h.frame ||= alpha(h.line, 0.85); h.plate ||= h.btn2; h.plateLine ||= h.text; h.near ||= h.text; h.nearEdge ||= h.tagEdge;
  h.taken ||= h.placed; h.takenInk ||= contrast(h.hotInk, h.taken) >= contrast(h.text, h.taken) ? h.hotInk : h.text; h.btnLine ||= alpha(h.line, 0.6); h.scrim ||= h.ink; h.shade1 ||= alpha(h.ink, h.paper ? 0.74 : 0.64); h.shade2 ||= alpha(h.ink, 0.96); return Object.freeze(h);
};
/** `how`: surf + sky (their names) · relief, dotty, table = how strongly the hills, the surface's own drawing, the table's grid show · gloss = a hard light on the block's top · even = how flat its top is lit · wall = how light its walls are · under = the country half's shade stays under the capital half's · won = STUDY: a won country is the answer's colour itself, this bright (0: mixed with its land, study-map.js#WON: on these three that was mud) */
const look = (id, name, casino, how, a, b, title) => Object.freeze({ casino: Object.freeze(casino), id, name, surf: 'dots', sky: 'clouds', relief: 1, dotty: 1, table: 1, gloss: 0, even: 0, wall: 1, under: 0, won: 0, ...how, a: half(a), b: half(b), title: Object.freeze(title) });

// ---- 1 · HOLOGRAM: indigo glass, ice-blue borders, gold lights, a violet edge of air → near-black, warm gold
const cloud1 = [0.102, 0.051, 0.2312], cloud2 = [0.0168, 0.0576, 0.1488], NIGHT = [0.019, 0.015, 0.05], warm = v => [v[0] * 0.478, v[1] * 0.46, v[2] * 0.208], glass = { lights: '#ffc46b', crest: [1, 0.95, 0.82], rim: WHITE, bevel: [0.1, 0.08, 0.1], foot: [0.02, 0.05, 0.1], star1: [0.75, 0.8, 1], star2: [1, 0.96, 1], stars: 1, hot: '#c6ff2a', placed: '#dcd6ff', pick: '#ff6b5e', pickLine: '#ff8a7d', ink: '#05040d', hotInk: '#10160a', sky: NIGHT };
export const HOLOGRAM = look('hologram', 'HOLOGRAM', ['#00d0ff', '#f23dff', '#ffa200'], { under: 1, won: 0.7 },
  { ...glass, neb1: cloud1, neb2: cloud2, sea: '#0a0c22', land: '#231f4c', dots: '#5a51a8', edge: '#6a58c8', air: '#5236f5', line: '#9db4ff', btn1: '#362f80', btn2: '#1d174d', btnLine: 'rgba(160, 170, 255, 0.55)', name1: 'rgba(74, 66, 178, 0.62)', name2: 'rgba(34, 28, 96, 0.72)', cur1: '#6d5cff', cur2: '#4132c4', curGlow: 'rgba(150, 140, 255, 0.75)', frame: 'rgba(170, 190, 255, 0.85)', plate: '#221d63', near: '#cfd3f4', nearEdge: '#0a0820', shade1: 'rgba(5, 4, 13, 0.62)', shade2: 'rgba(5, 4, 13, 0.95)' },
  { ...glass, neb1: warm(cloud1), neb2: warm(cloud2), sea: '#050406', land: '#130e0a', dots: '#4a3718', edge: '#4a3212', air: '#e09a2c', line: '#ffc65c', btn1: '#8a4a0c', btn2: '#56290a', btnLine: 'rgba(255, 196, 92, 0.85)', shine: 'rgba(255, 236, 190, 0.45)', frame: 'rgba(255, 196, 92, 0.85)', plate: '#56290a', plateLine: 'rgba(255, 196, 92, 0.85)', near: '#cfd3f4', nearEdge: '#0a0820', shade1: 'rgba(58, 24, 2, 0.66)', shade2: 'rgba(38, 14, 2, 0.97)' },
  { up1: WHITE, up2: '#dfe4ff', upWall: '#4a3aa8', low1: '#d8ff5a', low2: '#a9e012', lowEdge: '#f4ffd0', lowWall: '#5a7d08', line: '#7a5cff', head: WHITE, trail: '#7a5cff', core: WHITE, halo1: '#6a48ff', halo2: '#a9e012' });

// ---- 2 · AURORA: near-black green, emerald borders, curtains of light over the land and in the sky → violet
export const AURORA = look('aurora', 'AURORA', ['#a040ff', '#12b4ff', '#b4ff1f'], { surf: 'veil', sky: 'aurora', relief: 1.35, table: 0.35, dotty: 1.15, even: 0.6, won: 0.7 },
  { sky: '#020a0a', neb1: '#17a56a', neb2: '#3a4fd0', sea: '#030e0c', land: '#0b2e24', dots: '#2fae78', edge: '#157a55', air: '#19c37e', line: '#5dffb0', lights: x('#c9ffd9', 0.4), crest: '#f0e2ff', lit: '#ffe6f5', bevel: [0.1, 0.05, 0.08], foot: [0.05, 0.0, 0.05], star1: '#d8fff0', star2: WHITE, stars: 0.75, hot: '#ff4fb0', placed: '#c4f0da', pick: '#ffd27a', ink: '#020b09', hotInk: '#1c0010', btn1: '#0f5a42', btn2: '#073626', cur1: '#157a57', cur2: '#0f6448', near: '#c6f7de' },
  { sky: '#07040f', neb1: '#7a35d8', neb2: '#1f9a80', sea: '#0a0616', land: '#2c1048', dots: '#9a55dc', edge: '#6d2ea6', air: '#a044ee', line: '#d3a2ff', lights: x('#eadcff', 0.4), lit: '#ffe6f5', bevel: [0.1, 0.05, 0.08], foot: [0.05, 0.0, 0.08], star1: '#e6dcff', star2: WHITE, stars: 0.75, hot: '#ff5cb6', placed: '#ded0f6', pick: '#ffd27a', ink: '#080412', hotInk: '#1c0010', btn1: '#54299a', btn2: '#321465', near: '#e2d2ff' },
  { up1: WHITE, up2: '#d6ffe9', upWall: '#14724f', low1: '#ff86cb', low2: '#ff3aa6', lowEdge: '#ffe0f2', lowWall: '#8c1259', line: '#1fe08a', head: WHITE, trail: '#1fe08a', core: WHITE, halo1: '#12b874', halo2: '#d1308b' });

// ---- 3 · CANDY: hot pink + purple, glossy, a crisp grid on the land, an arcade floor under the globe → electric cyan
export const CANDY = look('candy', 'CANDY', ['#00d8ff', '#3dff8a', '#ff8a1f'], { surf: 'grid', sky: 'floor', relief: 0.35, gloss: 1, table: 1.5, dotty: 1.2, even: 0.8, won: 0.7 },
  { sky: '#22052e', neb1: '#c0208a', neb2: '#ff4fb8', sea: '#2a0638', land: '#6a1560', dots: '#ff5cc8', edge: '#ff3fae', air: '#ff2f9e', line: '#ffa6e4', crest: '#e9ffff', bevel: [0.1, 0.1, 0.06], foot: [0.1, 0.0, 0.08], star1: '#ffd0f2', star2: WHITE, stars: 0.5, hot: '#fff23d', placed: '#ffd3f3', pick: '#8df4ff', ink: '#1a0420', hotInk: '#1d1900', btn1: '#a81f8f', btn2: '#6b0f66', cur1: '#d11a90', cur2: '#a3127b', near: '#ffd6f3' },
  { sky: '#021a28', neb1: '#067ba0', neb2: '#25dcff', sea: '#032233', land: '#07485e', dots: '#22c8e6', edge: '#12b6d8', air: '#14c8f0', line: '#7af4ff', bevel: [0.1, 0.1, 0.06], foot: [0.0, 0.06, 0.1], star1: '#d0faff', star2: WHITE, stars: 0.5, hot: '#fff23d', placed: '#cdf6ff', pick: '#ffb3e6', ink: '#02141f', hotInk: '#1d1900', btn1: '#0b7f9e', btn2: '#065069', near: '#d2f8ff' },
  { up1: WHITE, up2: '#ffd6f2', upWall: '#c01a8a', low1: '#fffb8a', low2: '#ffe600', lowEdge: '#ffffe6', lowWall: '#a88600', line: '#ff3fb4', head: WHITE, trail: '#ff3fb4', core: WHITE, halo1: '#ff2f9e', halo2: '#ffd400' });

// ---- 4 · BLACKOUT: pure black, thin white borders, bare land, nothing in the sky → electric blue borders
const BARE = { tagOn: NONE, tagOnEdge: 'transparent', tagPlate: WHITE, tagRing: NONE, sky: NONE, sea: NONE, dots: NONE, hot: WHITE, placed: '#7c7c7c', taken: '#b4b4b4', pick: WHITE, ink: NONE, hotInk: NONE };
export const BLACKOUT = look('blackout', 'BLACKOUT', ['#1f6bff', '#00dcff', '#d43cff'], { surf: 'bare', sky: 'none', relief: 0, even: 1, table: 0, dotty: 0, wall: 0.8 },
  { ...BARE, land: '#141414', edge: '#262626', air: '#4c4c4c', line: '#c6c6c6', btn1: '#1c1c1c', btn2: '#0e0e0e', btnLine: 'rgba(255, 255, 255, 0.62)', cur1: '#4a4a4a', cur2: '#333333', near: '#cfcfcf' },
  { ...BARE, land: '#030a1a', edge: '#0b2f80', air: '#0f3fb0', line: '#2f7bff', btn1: '#0c2c6c', btn2: '#071a44', btnLine: 'rgba(79, 143, 255, 0.95)', near: '#c4d8ff' },
  { up1: WHITE, up2: '#e4e4e4', upWall: '#5a5a5a', low1: WHITE, low2: '#e4e4e4', lowEdge: WHITE, lowWall: '#5a5a5a', line: '#4b8dff', head: WHITE, trail: '#1f63ff', core: WHITE, halo1: NONE, halo2: NONE });

// ---- 5 · SUNRISE (bright): peach + cream, warm engraved land, dark brown-red borders → a deep magenta dusk
export const SUNRISE = look('sunrise', 'SUNRISE', ['#8a1a9e', '#008a7c', '#f56a00'], { surf: 'hatch', sky: 'dawn', relief: 0.8, table: 0.8, wall: 0.8, even: 0.6 },
  { paper: 1, sky: '#ffb199', neb1: '#ffd9bd', neb2: '#fff4e4', sea: '#fff1e0', land: '#ffb896', dots: '#e0664f', edge: '#ee7f62', air: '#f77f66', line: '#7d1f2b', crest: '#ff7a2e', lit: '#0b2f9e', shade: '#a8503a', hot: '#1f4fff', placed: '#84509a', pick: '#8a1238', ink: '#fff1e2', text: '#3d1016', tag: '#3a0f14', tagEdge: '#fff6ea', tagOn: WHITE, tagOnEdge: '#12256e', hotInk: WHITE, btn1: '#fffaf2', btn2: '#ffe4cb', btnLine: '#b4573f', shine: alpha(WHITE, 0.9), cur1: '#ffcf9f', cur2: '#ffb679', curGlow: alpha('#a8503a', 0.35), frame: '#8f3a2a', plate: '#fff6ea', plateLine: '#8f3a2a', near: '#5a1c16', nearEdge: '#ffe9d2' },
  { sky: '#2a0726', neb1: '#7a1c4f', neb2: '#c2466a', sea: '#3a0a2e', land: '#7a1c4f', dots: '#d0567a', edge: '#b83a6e', air: '#ff7e6a', line: '#ffb27a', crest: '#ff7a2e', lights: x('#ffd9a0', 0.8), bevel: [0.08, 0.08, 0.05], foot: [0.0, 0.0, 0.08], star1: '#ffd9c0', star2: WHITE, stars: 0.35, hot: '#6fa8ff', placed: '#ffe0d6', pick: '#ffd36b', ink: '#26061f', hotInk: '#04102e', btn1: '#93285e', btn2: '#5f1440', near: '#ffe0cc' },
  { up1: '#8a2c22', up2: '#4a1218', upWall: '#e9a27c', low1: '#3f6bff', low2: '#1a3fe0', lowEdge: '#9db6ff', lowWall: '#0f2378', line: '#5a1a14', head: '#ff7a2e', trail: '#ff7a2e', core: WHITE, halo1: '#fff4e4', halo2: '#fff4e4' });

// ---- 6 · ICE (bright): white cut land, a pale blue sea, blue-grey borders → midnight navy
export const ICE = look('ice', 'ICE', ['#0a6bff', '#a81fd0', '#00a894'], { surf: 'facets', sky: 'shards', relief: 0.5, table: 0.8, wall: 0.85, even: 0.85 },
  { paper: 1, sky: '#cfe4f4', neb1: '#e3f0fa', neb2: '#f6fbff', sea: '#d3e7f6', land: WHITE, dots: '#a3c9e8', edge: '#9cc3e2', air: '#7fb0da', line: '#3f76ae', crest: '#2e8bff', lit: '#7a2200', shade: '#5b84ac', hot: '#ff5a1f', placed: '#4f97dc', pick: '#1d3f73', ink: '#f4faff', text: '#0c2342', tag: '#0a1f3d', tagEdge: WHITE, hotInk: '#1e0800', hotText: '#d63c00', btn1: WHITE, btn2: '#e2eff9', btnLine: '#5b8fc2', shine: alpha(WHITE, 0.9), cur1: '#bfdcf3', cur2: '#9cc6ea', curGlow: alpha('#3f74a8', 0.35), frame: '#4a7fb5', plate: WHITE, plateLine: '#4a7fb5', near: '#1c4470', nearEdge: '#f6fbff' },
  { sky: '#02060f', neb1: '#0b1c40', neb2: '#12305e', sea: '#040a1c', land: '#0e1f44', dots: '#3d6cb0', edge: '#2c5aa0', air: '#4f8fe0', line: '#8fc4ff', crest: '#2e8bff', lights: x('#dcecff', 0.7), bevel: [0.1, 0.06, 0.04], foot: [0.03, 0.0, 0.03], star1: '#cfe4ff', star2: WHITE, stars: 0.9, hot: '#ff6a2b', placed: '#d3e4f7', pick: '#ffe08a', ink: '#030817', hotInk: '#1e0800', btn1: '#1f4585', btn2: '#112a58', near: '#cfe3ff' },
  { up1: '#3b74ad', up2: '#12305a', upWall: '#a9cbe6', low1: '#ff7a3c', low2: '#f0460a', lowEdge: '#ffd2bd', lowWall: '#8f2600', line: '#16406f', head: '#2e8bff', trail: '#2e8bff', core: WHITE, halo1: WHITE, halo2: WHITE });

/** every look there is, in the lab's order */
export const LOOKS = Object.freeze([HOLOGRAM, AURORA, CANDY, BLACKOUT, SUNRISE, ICE]);
export const lookBy = id => LOOKS.find(l => l.id === id) || null;
/** THE ORDER OF ITS DAYS: neighbours are as unlike as they can be (the two bright looks stand between dark ones) */
export const ORDER = Object.freeze(['hologram', 'sunrise', 'aurora', 'ice', 'blackout', 'candy']);
/** THE LOOK OF A DAY (the dailies' day key 'd20261228', or '2026-12-28'): the same for everyone, in ORDER, counted in BORDERLINE'S OWN PLAYING DAYS: it comes every other day (js/core/alt-pairs.js), so half the
 *  calendar's number goes up by one from one of its days to the next — twelve playing days in a row = every look twice. (By the calendar day an even number of looks would only ever show half of them.) */
export function lookOfDay(day) { const m = /^d?(\d{4})-?(\d\d)-?(\d\d)$/.exec(String(day)); if (!m) return HOLOGRAM; const n = Math.floor(Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) / 2) - FIRST; return lookBy(ORDER[((n % ORDER.length) + ORDER.length) % ORDER.length]); }
const FIRST = Math.floor(Math.round(Date.UTC(+BORDERLINE_SWITCH.slice(1, 5), +BORDERLINE_SWITCH.slice(5, 7) - 1, +BORDERLINE_SWITCH.slice(7, 9)) / 864e5) / 2);      // (its first day opens with HOLOGRAM)

/** STUDY's names on the won countries: white or nearly black, whichever reads (study-map.js#lettersOn) */
export const LETTERS = Object.freeze(['#ffffff', '#030306']);
/** the picture's half, as numbers the shaders read */
export const paint = h => Object.fromEntries(PIC.map(k => [k, c(h[k])]));
/** the page's colours as CSS variables: `--bl-text` … = the country half, `--bl-b-text` … = the capital half, `--bl-t-up1` … = the title */
export function cssOf(l) {
  const o = {}, dash = k => k.replace(/[A-Z]/g, q => `-${q.toLowerCase()}`), css = v => (typeof v === 'string' ? v : alpha(v, 1)); for (const k of PAGE) { o[`--bl-${dash(k)}`] = css(l.a[k]); o[`--bl-b-${dash(k)}`] = css(l.b[k]); }
  for (const k of TITLE) o[`--bl-t-${dash(k)}`] = css(l.title[k]); o['--bl-t-bloom'] = l.a.paper ? '0.5' : '1'; o['--bl-t-white'] = l.a.paper ? '0' : '0.8'; o['--bl-under'] = String(l.under); return o;
}
export const FIELDS = Object.freeze({ PIC, PAGE, TITLE });

/** the borders' width on the page (pt): from space, close up, the block's own rim · `small`: the eight small states' borders in the open box, while they are to be found */
export const WIDTH = Object.freeze({ far: 0.8, near: 1.35, rim: 2.3, foot: 1.3, pick: 2, small: 2 });
/** the tiers: pixels a page pixel + the glow */
export const TIERS = Object.freeze([{ dpr: 1.5, glow: false }, { dpr: 2, glow: true }, { dpr: 3, glow: true }]);
/** how tall the raised block stands (the globe's radius = 1) for a country of radius r; one in four pieces or more stands lower, or its walls would hide each other */
export const tall = (r, pieces = 1) => (r < 0.2 ? 0.2 * r : 0.04 + (r - 0.2) * 0.2) * (pieces > 3 ? 0.42 : 1);
/** SOLO: a visit's first look is any but the last one this phone wore; then one step round the circle */
export const nextLook = (now, last, r = Math.random) => { if (now) return ORDER[(ORDER.indexOf(now) + 1) % ORDER.length]; const l = ORDER.filter(x => x !== last); return l[Math.floor(r() * l.length)]; };
