// THE LATE SHEET (FREEFALL — THE WAKE WITHOUT FRAMES pass, Dec 16 — docs/games/passes/freefall-wake.md): a slim card painted BEFORE
// css/vault.css applies (vault/sheet.js#vaultSheet stops waiting at 2.5 s) laid its plate unstyled (~720 px tall) and nothing laid it
// again — the strip's size never changed, so THE ONE OBSERVER never fired: the step line ran far below the card and the podium scrolled.
// The sheet's own `load` (any loader's, captured at the document) lays every slim card once more. The browser half:
// tests/integration/freefall-play.mjs --wake (ffend-preview's &latesheet=1 — red on the code before: steps 719 px, the podium +440 px).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('THE LATE SHEET: css/vault.css arriving after the slim cards lays every plate again (vault/strip.js)', () => {
  const s = read('js/vault/strip.js');
  assert.match(s, /document\.addEventListener\('load', e => \{\n  const t = e\.target;\n  if \(!t \|\| t\.tagName !== 'LINK' \|\| !\/\\\/css\\\/vault\\\.css\(\\\?\|\$\)\/\.test\(t\.href \|\| ''\)\) return;\n  for \(const p of document\.querySelectorAll\('\.vl-strip > \.vl-plate'\)\) layStrip\(p\);\n\}, true\);/, 'the sheet\'s load (captured — a load never bubbles) lays every slim card');
  assert.match(read('js/vault/sheet.js'), /setTimeout\(res, 2500\)/, 'the reason: vaultSheet stops waiting — the strips may paint before the sheet');
  assert.match(read('tests/integration/ffend-preview.html'), /window\.__lateSheet = \(\) =>/, 'the preview\'s late-sheet case (the browser half)');
});
