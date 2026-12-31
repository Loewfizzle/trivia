// THE PASSWORD — THE LOOK PAGE (/password-look — the owner's, Dec 30; docs/password.md "NORDHOUSE"): the REAL view on the practice judge (fake-judge.js), so a day look is seen + heard on a phone before
// its day comes. Fixed practice words, shown small at the foot. No account, no /api, nothing saved (the sound button turns only this page down), linked from nowhere.
//   ?look=nordhouse | japan · &word=1 | 2 · &end=win | out (&word=1&end=out = LOCKED OUT at the first word)
import { createView } from './view.js';
import { create } from './daily.js';
import { fakeJudge, playTo, practiceList, PRACTICE, ENDS } from './fake-judge.js';
import { THEMES } from './themes.js';
import { installAudio, getSfxBus, onUnlock } from '../../audio/engine.js';

const q = new URLSearchParams(location.search), look = THEMES[q.get('look')] ? q.get('look') : 'nordhouse', DAY = 'd20261228', $ = id => document.getElementById(id);
installAudio();
$('pl-words').textContent = `PRACTICE WORDS: ${PRACTICE.join(' · ')}`;

// the sound button: this page only (its own fader: the phone's sound setting is not touched)
let on = true;
const fader = () => { const b = getSfxBus(); if (b) b.gain.value = on ? level : 0; };
let level = 1; onUnlock(() => { const b = getSfxBus(); if (b && b.gain.value) level = b.gain.value; fader(); });
$('pl-sound').addEventListener('click', () => { on = !on; $('pl-sound').setAttribute('aria-pressed', String(on)); $('pl-sound').setAttribute('aria-label', on ? 'Sound on — tap to turn it off' : 'Sound off — tap to turn it on'); fader(); });
$('pl-back').addEventListener('click', () => location.reload());

// (.then, never a top-level await: iOS 14 must still read this file)
practiceList().then(valid => {
  const startedAt = Date.now() - 137000, judge = fakeJudge({ valid, day: DAY, startedAt }), end = q.get('end');
  const [d1, d2] = end === 'win' ? ENDS.crack(PRACTICE) : end === 'out' ? (q.get('word') === '1' ? ENDS.fail1(PRACTICE) : ENDS.fail2(PRACTICE)) : q.get('word') === '2' ? [['TRAIN', PRACTICE[0]], []] : [[], []];
  playTo(judge, d1, d2);
  const game = create({ date: DAY, uid: 'me', now: startedAt, daySet: { v: 1, day: DAY } });
  createView().mount($('screen'), { onBack: () => location.reload(), uid: 'me', game, judge, themeOf: () => look, players: { me: { name: 'YOU', color: 'magenta', avatar: 'crown' } }, meta: { status: 'playing' } });
  document.body.dataset.ready = '1';
}).catch(() => { $('pl-words').textContent = 'Can’t open this page. Check the connection, then reload.'; });
