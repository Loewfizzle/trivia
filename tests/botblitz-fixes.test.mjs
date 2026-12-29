// BOT BLITZ P4D — THE SMALL PICTURE FIXES (docs/games/passes/botblitz-p4d.md): only the crowd in front fires · the leader in a laser · the gap · the two words. Pictures only: no rule, no hash.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createSwarm, CAP, PACK } from '../js/games/botblitz/swarm.js';
import { halfLength } from '../js/games/botblitz/army.js';
import { FP, WIDE } from '../js/games/botblitz/tuning.js';

const file = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), code = f => file(`js/games/botblitz/${f}`).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

test('SHOTS FROM THE BACK: at 200, 300 + 500 bots, straight + in a hard swing, every bolt starts in the crowd in front — never in the tail', () => {
  assert.ok(PACK > 60); const back = -halfLength(WIDE) / FP;
  for (const n of [200, 300, 500]) for (const hard of [0, 1]) {
    let shots = 0, low = 9; const S = createSwarm({ P: new Float32Array(CAP * 4), F: new Float32Array(CAP * 4), size: 1, onShot: (x, f) => { shots++; low = Math.min(low, f - 0.24); } }); S.stand(n, 0); let x = 0;
    for (let i = 0; i < 420; i++) { if (hard) x = Math.max(-3, Math.min(3, x + (Math.floor(i / 38) & 1 ? 0.3 : -0.3))); S.step(1 / 60, x, 0, 0.15, i / 60); S.fire(1 / 60, 2, 12, () => 14); }
    assert.ok(shots > 300, `${n}: ${shots} shots`); assert.ok(low > back, `${n} ${hard ? 'in a swing' : 'straight'}: a bolt from ${low.toFixed(2)}, the crowd ends at ${back.toFixed(2)}`);
    assert.ok(S.end() < -4, 'there is a tail behind it');
  }
});

test('THE LEADER IN A LASER: navy + 1.5 × as thick while it burns, whole or cracked; the sparks + the glow go out within 60 px of him; else his line is what it was', () => {
  const L = code('leader.js'), V = code('view.js'), R = code('ray.js'), B = code('bossview.js');
  assert.match(L, /s\.burn \? NAVY : cracked \? \[0\.9, 0\.95, 1\] : NAVY; U\.uFat\.value = s\.burn && !laid \? 1 : 0/); assert.match(L, /EDGE = 0\.036, BURN_X = 1\.5/); assert.match(L, /leadAt\(position \+ aO \* uFat\)/);
  assert.match(V, /inBeam = \(\) => !!run && !!run\.boss && run\.boss\.lz === 2/); assert.match(V, /burn: inBeam\(\)/); assert.match(B, /HIM_R = 60/); assert.match(R, /length\(vP - uHim\.xy\)/); assert.match(B, /length\(vAt - uHim\.xy\)/); assert.match(V, /fx\.him\(s\.x, inBeam\(\) \?/);
});

test('THE GAP: over the crowd only its two light edges, under it the chevrons as before · NO SAVES LEFT on the red plate, SAFE AT 200 BOTS stays', () => {
  assert.match(code('bossview.js'), /\$\{over \? 'rim \* 0\.95' : '0\.96'\}/); assert.match(code('labels.js'), /line\.on === LINE\.HIT \|\| line\.on === LINE\.OUT \? HIT_INK : LINE_INK/); assert.match(code('atlas.js'), /`SAFE AT \$\{SAVE\.need\} BOTS`, 'NO SAVES LEFT'/);
});

test('HE’S GETTING / AWAY!: two lines, the old size, painted ahead like the other big words; the old words are gone, for a screen reader too', () => {
  const s = code('stage.js'), css = file('css/botblitz.css');
  assert.match(s, /chance: h\('div\.bb-shout\.is-chance', \{ 'aria-hidden': 'true' \}, 'HE’S GETTING', h\('br'\), 'AWAY!'\)/); assert.match(s, /say\.textContent = 'He’s getting away'/);
  assert.match(css, /\.bb-shout\.is-chance \{ top: 43%; font-size: min\(44px, 10\.3vw\); line-height: 1\.12;/); assert.match(css, /\.bb-shout\.is-chance, \.bb-shout\.is-flood \{ opacity: 0\.0019/);
  for (const f of ['stage.js', 'lab.js', 'view.js']) assert.doesNotMatch(code(f), /LAST CHANCE|Last chance/, f);
});
