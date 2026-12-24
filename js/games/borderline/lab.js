// BORDERLINE — THE LAB (/borderline-lab; docs/borderline.md "THE LAB"): OPEN, unlisted (noindex, linked from nowhere), NEVER COUNTS, ZERO SERVER CALLS — no Firebase, no /api, nothing kept but SOUND ON / OFF.
//   SWITCHES   ?part=all|world|america · ?country=<name> (it leads) · ?state=<name> (it is among the five) · ?view=near|mid|far · ?sound=0 · ?stops=1|5 · ?wave=big|small · ?slow=1 · ?autoplay=right|wrong|mix · ?fps=1 · ?tier=0|1|2 · ?panel=1 · ?seed=<word>
import { h } from '../../ui/dom.js';
import { createStage } from './stage.js';
import { STOPS } from './questions.js';
import { STATES } from './states.js';
import { installAudio, audioHushed } from '../../audio/engine.js';
import { createSfx } from './sfx.js';
import { createSound } from './sound.js';

const q = new URLSearchParams(location.search), app = document.getElementById('app');
// THE DOOR (the other labs'): a shared module may ask the server for something — on THIS page every request to /api/ stops here
const toApi = u => { try { return new URL(String((u && u.url) || u), location.href).pathname.startsWith('/api/'); } catch { return false; } };
const pageFetch = window.fetch.bind(window), pageBeacon = navigator.sendBeacon ? navigator.sendBeacon.bind(navigator) : null;
window.fetch = (u, o) => (toApi(u) ? Promise.reject(new TypeError('this page never calls the server')) : pageFetch(u, o));
if (pageBeacon) navigator.sendBeacon = (u, d) => (toApi(u) ? true : pageBeacon(u, d));

const word = (k, list) => { const v = (q.get(k) || '').toLowerCase(); return list.includes(v) ? v : null; };
const stateKey = v => { const s = STATES.find(x => [x.key, x.name].some(n => n.toLowerCase().replace(/[^a-z]/g, '') === v.toLowerCase().replace(/[^a-z]/g, ''))); return s ? s.key : null; };
const opt = { part: word('part', ['world', 'america']) || 'all', view: word('view', ['near', 'far']) || 'mid', state: stateKey(q.get('state') || ''), country: word('country', STOPS.map(s => s.key)), stops: q.get('stops') === '1' ? 1 : 5, wave: word('wave', ['small']) || 'big', slow: q.get('slow') === '1', autoplay: word('autoplay', ['right', 'wrong', 'mix']), fps: q.get('fps') === '1', tier: /^[012]$/.test(q.get('tier') || '') ? Number(q.get('tier')) : null, seed: /^[a-z0-9-]{1,24}$/i.test(q.get('seed') || '') ? q.get('seed') : null };

// THE SOUND (docs/borderline.md "THE SOUND"): the site's own engine (the first touch wakes it) + the game's player on it. ON / OFF is remembered on this phone; ?sound=0: silent, this visit
const KEY = 'bl:sound', kept = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
let sfx = null, sound = null, soundOn = q.has('sound') ? q.get('sound') !== '0' : kept() !== '0';
try { installAudio(); sfx = createSfx(); sfx.on = soundOn; sound = createSound(sfx); } catch { sfx = sound = null; }
const word_ = h('span'), siteOff = h('p.bl-credits', { hidden: true }, 'The site’s own sound is off on this phone: turn it on in the city.');
const soundBtn = h('button.bl-sw', { type: 'button', onclick: () => { soundOn = !soundOn; try { localStorage.setItem(KEY, soundOn ? '1' : '0'); } catch { /* private mode: this visit */ } if (sfx) sfx.on = soundOn; paint(); } }, h('i.bl-sw-m', { 'aria-hidden': 'true' }), word_);
function paint() { word_.textContent = soundOn ? 'SOUND ON' : 'SOUND OFF'; soundBtn.classList.toggle('is-on', soundOn); soundBtn.setAttribute('aria-pressed', String(soundOn)); try { siteOff.hidden = !(soundOn && audioHushed()); } catch { /* polish */ } }
paint();

const link = (label, params) => {
  const u = new URLSearchParams(location.search); let on = true;
  for (const [k, v] of Object.entries(params)) { if ((q.get(k) ?? null) !== v) on = false; if (v == null) u.delete(k); else u.set(k, v); }
  return h(`a.bl-sw${on ? '.is-on' : ''}`, { href: `?${u}`, 'aria-current': on ? 'true' : null }, h('i.bl-sw-m', { 'aria-hidden': 'true' }), label);
};
const group = (name, ...links) => h('div.bl-sw-g', h('h3', name), h('div.bl-sw-row', ...links));
const panel = h('div.bl-panel-lab.bl-lab', { id: 'bl-panel', hidden: q.get('panel') !== '1' },
  group('COUNTRY', link('ANY', { country: null }), ...STOPS.map(s => link(s.name.toUpperCase(), { country: s.key }))),
  group('SOUND', soundBtn), siteOff,
  group('WHAT IS PLAYED', link('ALL 20', { part: null }), link('THE WORLD', { part: 'world' }), link('AMERICA', { part: 'america' })),
  group('THE COUNTRY QUESTION', link('NEAR', { view: 'near' }), link('MIDDLE', { view: null }), link('FAR', { view: 'far' })),
  group('STOPS', link('5', { stops: null }), link('1', { stops: '1' })),
  group('THE WAVE', link('BIG', { wave: null }), link('SMALL', { wave: 'small' })),
  group('SPEED', link('NORMAL', { slow: null }), link('SLOW', { slow: '1' })),
  group('WHO PLAYS', link('YOU', { autoplay: null }), link('ALL RIGHT', { autoplay: 'right' }), link('ALL WRONG', { autoplay: 'wrong' }), link('A MIX', { autoplay: 'mix' })),
  group('STATE', link('ANY', { state: null }), ...STATES.map(s => link(s.key, { state: s.key.toLowerCase() }))),
  group('READOUT', link('OFF', { fps: null }), link('FPS', { fps: '1' })),
  group('QUALITY', link('BY ITSELF', { tier: null }), link('LOW', { tier: '0' }), link('MIDDLE', { tier: '1' }), link('HIGH', { tier: '2' })),
  h('p.bl-credits', 'Borders and cities: made with Natural Earth, five small cities from the U.S. Census Bureau. City lights: NASA Earth Observatory, Black Marble 2016. Hills: imagery by Jesse Allen, NASA’s Earth Observatory, using data from the General Bathymetric Chart of the Oceans (GEBCO) produced by the British Oceanographic Data Centre. The sounds: generated with ElevenLabs. Lab page: nothing here counts.'));
const tab = h('button.bl-tab.bl-lab', { type: 'button', 'aria-expanded': String(!panel.hidden), 'aria-controls': 'bl-panel', onclick: () => { panel.hidden = !panel.hidden; tab.setAttribute('aria-expanded', String(!panel.hidden)); } }, h('span', 'LAB'));

(async () => {
  app.replaceChildren(); const stage = createStage(app, { ...opt, sound, onHome: () => { location.href = '/'; } }); app.append(tab, panel); window.__bl = stage; stage.sfx = sfx;
  await stage.ready; document.body.dataset.ready = '1';
})();
