// BOT BLITZ — THE LAB (P1 — /botblitz-lab; docs/botblitz.md "THE LAB"): OPEN, unlisted (noindex, linked from nowhere), NEVER COUNTS, ZERO SERVER CALLS —
// no Firebase, no /api: the run lives on this phone and is gone with the tab (YOUR BEST: this browser's localStorage).
//   SWITCHES   ?look=day|night|auto · ?count=N (the army at the start) · ?slow=1 · ?stress=300 (300 bots, × pairs for ever, it plays itself) ·
//              ?fps=1 (the readout) · ?auto=1 (it takes the better gate; =worst the other) · ?seed=<word> · ?tier=0|1|2 · ?dpr=N · ?bloom=0 · ?panel=1
import { h } from '../../ui/dom.js';
import { sunUpNow } from '../kit/look.js';
import { createStage } from './stage.js';
import { COUNT_MAX } from './tuning.js';

const q = new URLSearchParams(location.search), app = document.getElementById('app');
// THE DOOR (the other labs'): a shared module may ask the server for something — on THIS page every request to /api/ stops here
const toApi = u => { try { return new URL(String((u && u.url) || u), location.href).pathname.startsWith('/api/'); } catch { return false; } };
const pageFetch = window.fetch.bind(window), pageBeacon = navigator.sendBeacon ? navigator.sendBeacon.bind(navigator) : null;
window.fetch = (u, o) => (toApi(u) ? Promise.reject(new TypeError('this page never calls the server')) : pageFetch(u, o));
if (pageBeacon) navigator.sendBeacon = (u, d) => (toApi(u) ? true : pageBeacon(u, d));

const whole = (k, lo, hi) => { const v = q.get(k); return v != null && /^\d{1,5}$/.test(v) ? Math.max(lo, Math.min(hi, Number(v))) : null; };
const pick = q.get('look'), opt = {
  count: whole('count', 1, COUNT_MAX), slow: q.get('slow') === '1', stress: q.has('stress') ? whole('stress', 1, COUNT_MAX) || 300 : 0, fps: q.get('fps') === '1',
  auto: q.get('auto') === 'worst' ? 'worst' : q.get('auto') === '1', seed: /^[a-z0-9-]{1,24}$/i.test(q.get('seed') || '') ? q.get('seed') : null, tier: whole('tier', 0, 2), dpr: Number(q.get('dpr')) || 0, bloom: q.get('bloom') !== '0', jump: q.get('open') === '0',
};
const lookNow = async () => { if (pick === 'day' || pick === 'night') return pick; try { return (await sunUpNow(Date.now())) ? 'day' : 'night'; } catch { return 'night'; } };

// ---- THE PANEL (the LAB tab, top-left)
const link = (label, params) => {
  const u = new URLSearchParams(location.search); let on = true;
  for (const [k, v] of Object.entries(params)) { if ((q.get(k) ?? null) !== v) on = false; if (v == null) u.delete(k); else u.set(k, v); }
  return h(`a.bb-sw${on ? '.is-on' : ''}`, { href: `?${u}`, 'aria-current': on ? 'true' : null }, h('i.bb-sw-m', { 'aria-hidden': 'true' }), label);
};
const group = (name, ...links) => h('div.bb-sw-g', h('h3', name), h('div.bb-sw-row', ...links));
const panel = h('div.bb-panel', { id: 'bb-panel', hidden: q.get('panel') !== '1' },
  group('LOOK', link('AUTO', { look: null }), link('DAY', { look: 'day' }), link('NIGHT', { look: 'night' })),
  group('START WITH', link('10', { count: null, stress: null }), link('100', { count: '100', stress: null }), link('300', { count: '300', stress: null })),
  group('SPEED', link('NORMAL', { slow: null }), link('SLOW', { slow: '1' })),
  group('WHO PLAYS', link('YOU', { auto: null }), link('IT PLAYS', { auto: '1' }), link('PLAYS BADLY', { auto: 'worst' })),
  group('SPEED PROOF', link('OFF', { stress: null, fps: null }), link('300 BOTS + FPS', { stress: '300', fps: '1' }), link('FPS ONLY', { stress: null, fps: '1' })),
  h('p.bb-credits', 'Hero bot: 3D model generated with Meshy. The two skies: made with Grok for this game. Lab page: nothing here counts.'));
const tab = h('button.bb-tab', { type: 'button', 'aria-expanded': String(!panel.hidden), 'aria-controls': 'bb-panel', onclick: () => { panel.hidden = !panel.hidden; tab.setAttribute('aria-expanded', String(!panel.hidden)); } }, h('span', 'LAB'));

(async () => {
  const look = await lookNow();
  document.body.dataset.look = look;
  app.replaceChildren();
  const stage = createStage(app, { ...opt, look });
  app.append(tab, panel);
  window.__bb = stage;
  // AUTO: the sun is asked again every minute
  if (pick !== 'day' && pick !== 'night') setInterval(async () => { const l = await lookNow(); document.body.dataset.look = l; stage.setLook(l); }, 60000);
  await stage.ready;
  document.body.dataset.ready = '1';
})();
