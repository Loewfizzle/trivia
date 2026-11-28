// THE HELD FLAG (FREEFALL DAILY A — the hotfix): a server daily cartridge's `held` is THE HELD RUN's flag (`held: true` — api/daily.js takes
// its start / finish / settle branches on it). The anti-cheat's day check is `heldDay()` — the JAYWALK ANTI-CHEAT PASS named it `held()`,
// so `cart.held({ record })` threw on HIGH RISE (`held: true`: every HIGH RISE daily FINISH a 500) and JAYWALK's `today` settle took the held
// branch (a later try never raised the day). Static: the cartridges reach fb.js (THE UNIT JOB INSTALLS NOTHING).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const LIB = new URL('../api/_lib/', import.meta.url);
const carts = readdirSync(LIB).filter(f => /-daily\.js$|^drop\.js$|^cc\.js$|^pw\.js$/.test(f)).map(f => [f, readFileSync(new URL(f, LIB), 'utf8')]);

test('every cartridge\'s `held` is the flag `held: true` — never a function', () => {
  assert.ok(carts.length >= 3);
  for (const [f, src] of carts) for (const m of src.matchAll(/^\s+held:\s*([^,\n]+)/gm)) assert.equal(m[1].trim(), 'true', `${f}: held: ${m[1]}`);
});

test('api/daily.js asks the anti-cheat through `heldDay` only, and never calls `cart.held(`', () => {
  const src = readFileSync(new URL('../api/daily.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /cart\.held\(/);
  assert.match(src, /cart\.heldDay\(\{ record \}\)/);
  assert.match(readFileSync(new URL('jaywalk-daily.js', LIB), 'utf8'), /heldDay: \(\{ record \}\) => heldDay\(record\)/);
});
