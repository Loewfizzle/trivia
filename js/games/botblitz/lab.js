// BOT BLITZ — THE LAB (/botblitz-lab; docs/botblitz.md "THE LAB"): OPEN, unlisted (noindex, linked from nowhere), NEVER COUNTS, ZERO SERVER CALLS —
// no Firebase, no /api: the run lives on this phone and is gone with the tab (YOUR BEST: this browser's localStorage).
//   SWITCHES   ?zone=1|2 · ?count=N (the army at the start) · ?gun=pistol|rifle|minigun · ?pod=rockets|shield|arc (starts with it) · ?enemy=blob|snatcher|
//              tripod|rogues|rock (a course of only that one; 40 bots + a rifle unless told) · ?seed=<word> (bb-test-2 = the lab's, bb-test-1 = P1's) · ?slow=1 ·
//              ?stress=300 | combat (it plays itself for ever) · ?fps=1 (the readout) · ?auto=1 (the careful bot; =worst the wrong gates; =still nobody steers) ·
//              ?tier=0|1|2 · ?dpr=N · ?bloom=0 · ?open=0 · ?panel=1
import { h } from '../../ui/dom.js';
import { createStage } from './stage.js';
import { COUNT_MAX, ENEMIES, GUNS, SPECIALS } from './tuning.js';
import { ONLY } from './course.js';

const q = new URLSearchParams(location.search), app = document.getElementById('app');
// THE DOOR (the other labs'): a shared module may ask the server for something — on THIS page every request to /api/ stops here
const toApi = u => { try { return new URL(String((u && u.url) || u), location.href).pathname.startsWith('/api/'); } catch { return false; } };
const pageFetch = window.fetch.bind(window), pageBeacon = navigator.sendBeacon ? navigator.sendBeacon.bind(navigator) : null;
window.fetch = (u, o) => (toApi(u) ? Promise.reject(new TypeError('this page never calls the server')) : pageFetch(u, o));
if (pageBeacon) navigator.sendBeacon = (u, d) => (toApi(u) ? true : pageBeacon(u, d));

const whole = (k, lo, hi) => { const v = q.get(k); return v != null && /^\d{1,5}$/.test(v) ? Math.max(lo, Math.min(hi, Number(v))) : null; };
const word = (k, list) => { const v = q.get(k); return list.includes(v) ? v : null; };
const enemy = word('enemy', [...ENEMIES.map(e => e.id), 'rock']), gunName = word('gun', GUNS.map(g => g.name.toLowerCase())), podName = word('pod', SPECIALS.filter(Boolean).map(s => s.id));
const opt = {
  zone: q.get('zone') === '2' ? 2 : 1, count: whole('count', 1, COUNT_MAX) || (enemy ? 40 : null), gun: gunName ? GUNS.findIndex(g => g.name.toLowerCase() === gunName) : enemy ? 1 : 0, special: podName ? SPECIALS.findIndex(s => s && s.id === podName) : 0,
  slow: q.get('slow') === '1', stress: q.get('stress') === 'combat' ? 'combat' : q.has('stress') ? whole('stress', 1, COUNT_MAX) || 300 : 0, fps: q.get('fps') === '1',
  auto: word('auto', ['worst', 'still']) || q.get('auto') === '1', seed: enemy ? ONLY + enemy : /^[a-z0-9-]{1,24}$/i.test(q.get('seed') || '') ? q.get('seed') : null, tier: whole('tier', 0, 2), dpr: Number(q.get('dpr')) || 0, bloom: q.get('bloom') !== '0', jump: q.get('open') === '0',
};

// ---- THE PANEL (the LAB tab, top-left)
const link = (label, params) => {
  const u = new URLSearchParams(location.search); let on = true;
  for (const [k, v] of Object.entries(params)) { if ((q.get(k) ?? null) !== v) on = false; if (v == null) u.delete(k); else u.set(k, v); }
  return h(`a.bb-sw${on ? '.is-on' : ''}`, { href: `?${u}`, 'aria-current': on ? 'true' : null }, h('i.bb-sw-m', { 'aria-hidden': 'true' }), label);
};
const group = (name, ...links) => h('div.bb-sw-g', h('h3', name), h('div.bb-sw-row', ...links));
const panel = h('div.bb-panel', { id: 'bb-panel', hidden: q.get('panel') !== '1' },
  group('ZONE', link('1 DEEP SPACE', { zone: null }), link('2 MARS', { zone: '2' })),
  group('COURSE', link('THE TOUR', { seed: null, enemy: null }), link('GATES ONLY', { seed: 'bb-test-1', enemy: null }), link('RANDOM', { seed: `r${1 + Math.floor(Math.random() * 9999)}`, enemy: null })),
  group('ONE ENEMY', ...ENEMIES.map((e, i) => link(['GREEN', 'SAUCER', 'WALKER', 'MAGENTA'][i], { enemy: e.id, seed: null })), link('ROCKS', { enemy: 'rock', seed: null })),
  group('START WITH', link('1', { count: null, stress: null }), link('10', { count: '10', stress: null }), link('300', { count: '300', stress: null }), link('4,812', { count: '4812', stress: null })),
  group('GUN', ...GUNS.map((g, i) => link(g.name, { gun: i ? g.name.toLowerCase() : null }))),
  group('SPECIAL', link('NONE', { pod: null }), ...SPECIALS.filter(Boolean).map((s, i) => link(['ROCKETS', 'SHIELD', 'ARC LASER'][i], { pod: s.id }))),
  group('SPEED', link('NORMAL', { slow: null }), link('SLOW', { slow: '1' })),
  group('WHO PLAYS', link('YOU', { auto: null }), link('IT PLAYS', { auto: '1' }), link('PLAYS BADLY', { auto: 'worst' })),
  group('SPEED PROOF', link('OFF', { stress: null, fps: null }), link('COMBAT + FPS', { stress: 'combat', fps: '1' }), link('300 BOTS + FPS', { stress: '300', fps: '1' }), link('FPS ONLY', { stress: null, fps: '1' })),
  h('p.bb-credits', 'Hero bot, saucer, walker, supply pod and mothership: 3D models generated with Meshy. The two skies: made with Grok for this game. Lab page: nothing here counts.'));
const tab = h('button.bb-tab', { type: 'button', 'aria-expanded': String(!panel.hidden), 'aria-controls': 'bb-panel', onclick: () => { panel.hidden = !panel.hidden; tab.setAttribute('aria-expanded', String(!panel.hidden)); } }, h('span', 'LAB'));

(async () => {
  document.body.dataset.zone = String(opt.zone);
  app.replaceChildren();
  const stage = createStage(app, opt);
  app.append(tab, panel);
  window.__bb = stage;
  await stage.ready;
  document.body.dataset.ready = '1';
})();
