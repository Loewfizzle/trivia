// THE HOTFIX PASS (Dec 26) — THE ALBUM LETS GO of its scenes (js/progress/album-view.js): closed or drawn again = every fx surface destroyed, one that lands late too.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
globalThis.location ??= { search: '', href: 'http://localhost/', hostname: 'localhost', pathname: '/' };   // (a module on the way reads the address)
const { sceneHold } = await import('../js/progress/album-view.js');

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const scene = () => ({ dead: 0, surface: null });
const make = () => { const x = scene(); x.surface = { destroy: () => { x.dead++; } }; return x; };

test('closed = every scene destroyed once; one that lands after the close is destroyed at once; none (null) is fine', async () => {
  const H = sceneHold(), a = make(), b = make(), c = make(); let land = null;
  await H.add(Promise.resolve(a)); await H.add(Promise.resolve(null)); await H.add(Promise.resolve(b));
  const late = H.add(new Promise(r => { land = r; }));
  assert.equal(H.n, 2); H.drop(); H.drop();
  land(c); assert.equal(await late, null);
  assert.deepEqual([a.dead, b.dead, c.dead, H.n], [1, 1, 1, 0]);
});
test('every scene the album asks for goes through a hold, and each way out drops it', () => {
  const s = read('js/progress/album-view.js');
  assert.equal((s.match(/upgradeScene\(T?\.?ph/g) || []).length, 2);
  assert.equal((s.match(/\.add\(V\.upgradeScene\(/g) || []).length, 2, 'both callers keep what comes back');
  assert.match(s, /sheet\(\); closeAlbum\(\);/, 'a redraw drops the last one'); assert.match(s, /onClose: \(\) => scenes\.drop\(\)/, 'the sheet\'s close');
  assert.match(read('js/screens/profile.js'), /unmount\(\) \{ destroyed = true; closeAlbum\(\);/, 'the profile\'s close');
});
