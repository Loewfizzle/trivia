// JAYWALK NEW SOUNDS (Dec 24 — docs/games/jaywalk-notes.md "NEW SOUNDS"): the owner's seven ElevenLabs picks ship, the bell is a loop a browser
// can repeat without a click, each plays at the level it was measured to, and every JAYWALK sound file is credited.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { SOUNDS } from '../js/games/jaywalk/sounds.js';
import { CREDITS } from '../js/ui/credits.js';

const DIR = new URL('../audio/jaywalk/', import.meta.url);
const NEW = { hit: 0.9, horn: 0.4, 'train-bell': 0.66, 'train-horn': 1.31, 'train-pass': 1.22, 'h2h-siren': 0.42, 'leaf-crunch': 0.82 };
const row = id => SOUNDS.find(s => s.id === id), fileOf = id => `${id}.${row(id).ext || 'mp3'}`;

test('the seven new files ship, each at its measured gain', () => {
  for (const [id, gain] of Object.entries(NEW)) {
    const b = readFileSync(new URL(fileOf(id), DIR));
    assert.ok(b.length > 4000, `${id}: ${b.length} B`);
    if (id !== 'train-bell') assert.ok(b.toString('latin1', 0, 3) === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0), `${id}: an MP3`);
    assert.equal(row(id).gain, gain, `${id}: its gain`);
  }
});

test('the bell: a 16-bit mono WAV, no click where its end meets its start, at the old bell\'s played level', () => {
  const w = readFileSync(new URL('train-bell.wav', DIR));
  assert.equal(w.toString('ascii', 0, 4), 'RIFF'); assert.equal(w.toString('ascii', 8, 12), 'WAVE');
  assert.equal(w.readUInt16LE(20), 1, 'plain PCM'); assert.equal(w.readUInt16LE(22), 1, 'mono'); assert.equal(w.readUInt16LE(34), 16, '16-bit');
  assert.equal(w.toString('ascii', 36, 40), 'data'); assert.equal(w.readUInt32LE(40), w.length - 44, 'nothing after the samples: the whole file is the loop');
  const n = (w.length - 44) / 2, at = i => w.readInt16LE(44 + 2 * i) / 32768;
  let step = 0, sq = 0;
  for (let i = 0; i < n; i++) { const v = at(i); sq += v * v; if (i) step = Math.max(step, Math.abs(v - at(i - 1))); }
  const seam = Math.abs(at(0) - at(n - 1));
  assert.ok(seam <= step, `the seam's step ${seam.toFixed(4)} is no bigger than the ring's own (${step.toFixed(4)})`);
  const played = 10 * Math.log10(sq / n) + 20 * Math.log10(row('train-bell').gain);
  assert.ok(Math.abs(played - -27.2) < 0.5, `played at ${played.toFixed(1)} dB RMS (the old bell: -27.2)`);
});

test('every JAYWALK sound file has ONE line in its CREDITS.md, and its author is in the game\'s credits', () => {
  const md = readFileSync(new URL('CREDITS.md', DIR), 'utf8'), game = CREDITS.filter(c => c.group === 'JAYWALK').map(c => `${c.title} ${c.by}`).join('\n');
  const rows = [...md.matchAll(/^\| ([\w.-]+\.(?:mp3|wav)) \| [^|]+ \| ([^|]+) \|/gm)].map(m => [m[1], m[2].trim().replace(/ \(.*/, '')]);
  assert.deepEqual(rows.map(r => r[0]).sort(), readdirSync(DIR).filter(f => /\.(mp3|wav)$/.test(f)).sort());
  for (const [f, who] of rows) assert.ok(game.includes(who), `${f}: ${who}`);
  for (const id of Object.keys(NEW)) assert.equal(rows.find(r => r[0] === fileOf(id))[1], 'ElevenLabs', id);
  for (const old of ['Brylon Terry', 'AMBIOSIS', 'bong_001', 'Julien_Matthey', 'DjangoAltona', 'head-to-head-siren"', 'Feet in Leaves']) assert.ok(!md.includes(old) && !game.includes(old), `a replaced sound's credit is gone: ${old}`);
  assert.ok(md.includes('Train Passing A') && game.includes('"Train Passing A" by InspectorJ'), 'the lab\'s backup take keeps its required credit');
});
