// HOW THE WEEK WORKS — the "?" beside SCORES on THE DAILIES (THE CHAMPION'S WEEK, the owner, Nov 29 — docs/progression.md "BEST 5 OF 7"). LAZY: loaded at
// the tap. THE SHEET with the week's rules in plain words, then — set apart — SAVE YOUR KEY (its one button = the profile's own key sheet,
// profile/bring.js#openElsewhere; a player with a passkey is told so, never alarmed) and a CLOSE at the foot (the sheet's own × stays at the top).
import { h } from '../ui/dom.js';
import { openSheet } from '../ui/sheet.js';
import { tubeButton } from '../ui/components.js';
import { loadKey, loadMe } from '../identity.js';
import { lazyImport } from '../ui/lazy-import.js';
import { WEEK_RULES, pairRules, KEY_LINE, SAFE_LINE } from './week-text.js';
import { todayNow } from './today.js';

export function openWeekHelp() {
  const word = h('p.dy-wh-key-p', KEY_LINE);
  const key = loadKey(), keyBlock = key || loadMe() ? h('section.dy-wh-key', h('b', 'SAVE YOUR KEY'), word,
    key ? tubeButton('SAVE YOUR KEY', { block: true, cls: 'dy-wh-save', attrs: { 'data-press': true }, onClick: () => lazyImport(import('../profile/bring.js'), '../profile/bring.js', import.meta.url).then(m => m.openElsewhere()).catch(() => {}) }) : null) : null;
  const s = openSheet({ title: 'HOW THE WEEK WORKS', cls: 'dy-wh', body: [
    h('ul.dy-wh-rules', ...[...WEEK_RULES, ...pairRules(todayNow())].map(t => h('li', ...t.split('*').map((x, i) => (i % 2 ? h('b', x) : x))))),
    keyBlock, tubeButton('CLOSE', { block: true, cls: 'dy-wh-close', attrs: { 'data-press': true }, onClick: () => s.close() })] });
  // (a passkey on this account: no false alarm — asked once, quietly; no answer = the plain reminder)
  if (keyBlock) lazyImport(import('../profile/me.js'), '../profile/me.js', import.meta.url).then(m => m.fetchMe()).then(r => { if ((r.pk || []).length && word.isConnected) { word.textContent = SAFE_LINE; keyBlock.classList.add('is-safe'); } }).catch(() => {});
  return s;
}
