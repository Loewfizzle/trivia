// neonspeakeasy.com/board — THE BOARD for anyone, no app and no sign-in: the same hall, read-only, with PLAY NOW.
// Deep links: /board?g=race|xp|freefall|jaywalk|highrise|overclock|prism|holdem&c=records&p=all  (BOARD 2.0 B: the tab, records|career, week|all; THE BOARD
// TIDY, Dec 2: an old ?g=dailies / a daily's board → THE DAILIES → SCORES in the app, /?daily=scores — never a dead tab). Your own row lights up when this
// browser has a profile (the app's localStorage, same site); exact ranks outside the top 100 live in the app.
import { setErrorContext } from '../errlog.js';   // first: it also sees errors while the page boots
import { createBoardView, isDailyLink } from './view.js';
setErrorContext(() => 'board', 'board');
import { installTapWatch } from '../ui/tapwatch.js';
installTapWatch({ where: () => 'board (public)' });
import { installEmblems } from '../ui/emblems.js';
import { installAudio } from '../audio/engine.js';
import { playMusic, registerTracks, setListProvider, musicDebug, musicNeedsRescue } from '../audio/music.js';
import { loadMoodMusic, moodNow, nextForDevice } from '../audio/mood.js';
import { settings } from '../audio/settings.js';
import { wireSoundButton } from '../audio/sound-state.js';
import { lazyImport } from '../ui/lazy-import.js';

const q = new URLSearchParams(location.search);
function me() {
  try {
    const m = JSON.parse(localStorage.getItem('na:1:me') || 'null');
    return m && m.pid ? { pid: m.pid, profile: m.profile } : null;
  } catch { return null; }
}

installEmblems();
try { installAudio(); } catch { /* sound is polish */ }
if (/[?&]debug=1(?:&|$)/.test(location.search)) lazyImport(import('../audio/diag.js'), '../audio/diag.js', import.meta.url).then(m => m.mountAudioDiag()).catch(() => {});
// MOOD MUSIC here too (docs/audio.md): it can only start after the visitor's first tap (the audio engine unlocks on it);
// the music button turns it on / off like in the app (same saved setting)
loadMoodMusic().then(d => {
  if (!d) return;
  registerTracks(Object.fromEntries(Object.keys(d.songs).map(id => [`m:${id}`, id])));
  setListProvider('mood', prev => { const id = nextForDevice(moodNow(), prev && prev.replace(/^m:/, '')); return id ? `m:${id}` : null; });
  playMusic(settings.menuMusic === 'classic' ? 'menu3' : 'mood', 'menu3');
});
{
  // (CITY G — THE THREE-WAY CORNER BUTTON: the same builder as the app's corner — audio/sound-state.js; no toast module on this page)
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'music-btn bd-music';
  b.addEventListener('click', wireSoundButton(b, { rescue: musicNeedsRescue }));
  document.body.append(b);
}
// (THE BOARD TIDY: the old DAILIES tab's link → the dailies' own SCORES, in the app — the board never opens on a tab it no longer has)
if (isDailyLink(q.get('g')) || isDailyLink(q.get('b'))) { const to = new URLSearchParams(q); for (const k of ['g', 'b', 'c', 'p']) to.delete(k); to.set('daily', 'scores'); location.replace(`/?${to}`); }
const view = createBoardView({
  mode: 'public',
  me,
  initial: { game: q.get('g') || undefined, cat: q.get('c') || undefined, period: q.get('p') === 'all' ? 'all' : q.get('p') === 'week' ? 'week' : undefined },
});
document.getElementById('app').append(view.el);
view.start();
window.__board = { state: () => view.state(), pick: (g, c, p) => view.pick(g, c, p), music: () => musicDebug() };
requestAnimationFrame(() => document.documentElement.classList.add('bd-ready'));
// VERCEL WEB ANALYTICS (Nov 12 night): Vercel's script AFTER the board's first paint — never in the page's head (ui/analytics.js)
setTimeout(() => lazyImport(import('../ui/analytics.js'), '../ui/analytics.js', import.meta.url).then(m => m.loadAnalytics()).catch(() => {}), 1500);
