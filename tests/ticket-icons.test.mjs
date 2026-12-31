// THE TICKETS' ICONS BELONG TO THE DAILIES (the owner, Dec 30: COAST CLEAR's lighthouse lay in the middle of the page once the game had been opened). Its drawing wore `cc-lh`, a class of
// COAST CLEAR's own win screen (css/coastclear.css: absolute, 50 % / 55 %, width 0), and a game's sheet stays on the page after its game. So: no class of a ticket's drawing is styled by
// any other sheet. The same in a real browser, every sheet loaded: tests/integration/ticket-icons.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { TICKET_ART } from '../js/daily/ticket-art.js';

const css = new URL('../css/', import.meta.url);
const used = new Set(Object.values(TICKET_ART).flatMap(svg => [...svg.matchAll(/class="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/))));
/** every selector of a sheet that could match a ticket's drawing: it names one of its classes and nothing that is not one of them (`.nd-cic .sp` = another drawing's) */
const hits = text => text.replace(/\/\*[\s\S]*?\*\//g, '').split('{').slice(0, -1).map(s => s.slice(s.lastIndexOf('}') + 1).trim()).filter(s => s && !s.startsWith('@'))
  .flatMap(s => s.split(',').map(x => x.trim())).filter(sel => { const names = [...sel.matchAll(/\.([\w-]+)/g)].map(m => m[1]); return names.some(n => used.has(n)) && names.every(n => used.has(n)); });

test('no other sheet styles a class of a ticket\'s drawing', () => {
  assert.ok(used.has('tk-lh') && used.has('mk-svg') && used.has('bl-earth') && used.size >= 7, [...used].join(' '));
  const sheets = readdirSync(css).filter(f => f.endsWith('.css') && f !== 'daily.css');
  assert.ok(sheets.length > 30 && sheets.includes('coastclear.css'));
  assert.deepEqual(sheets.flatMap(f => hits(readFileSync(new URL(f, css), 'utf8')).map(s => `${f}: ${s}`)), []);
});
test('the check sees the old fault', () => {
  used.add('cc-lh'); const old = hits(readFileSync(new URL('coastclear.css', css), 'utf8')); used.delete('cc-lh');
  assert.ok(old.includes('.cc-lh'), 'the win screen\'s own rule is still there, and would be caught');
});
test('THE STRIP UNDER THE DAILY PAGE BY DAY: the page behind it wears the day\'s own ground, and only there', () => {
  const s = readFileSync(new URL('daily.css', css), 'utf8'), rule = /html:has\(> body\[data-daily="screen"\]\[data-look="day"\]\), body\[data-daily="screen"\]\[data-look="day"\] \{ background: (#[0-9a-f]{6}); \}/.exec(s);
  assert.equal(rule && rule[1], '#e9f4ff'); assert.match(s, /--dy-bg-0: #e9f4ff/);
  assert.match(readFileSync(new URL('../js/screens/daily.js', import.meta.url), 'utf8'), /dataset\.daily = key \? \(key === 'screen' \? 'screen' : 'run'\) : ''/, 'a run wears another value: no game changes');
});
