// BORDERLINE DAILY B — THE PICTURES around the game (a plain serve.mjs, no Firebase, no emulators): its own share card in all six looks · SHARE TODAY with it (3 and 6 finished, night + day) · the same at 360 px wide
//   node tests/integration/borderline-pictures.mjs "<chromium>" <out dir> [--base http://localhost:5273]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
const A = process.argv.slice(2), at = A.indexOf('--base'), BASE = at < 0 ? 'http://localhost:5273' : A[at + 1], OUT = A[1]; mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: A[0], headless: true, args: ['--mute-audio'] }), p = await b.newPage(); let bad = 0; p.on('pageerror', e => { bad++; console.log('FAIL', e.message); });
await p.goto(guardUrl(`${BASE}/borderline-lab`, 'borderline-pictures'), { waitUntil: 'load' }); await p.waitForFunction("document.body.dataset.ready === '1'", { timeout: 30000 });
const save = async (name, js) => { const u = await p.evaluate(js); if (!u) { bad++; console.log('FAIL', name); return; } writeFileSync(join(OUT, `${name}.png`), Buffer.from(u.split(',')[1], 'base64')); console.log('ok  ', name); };
const small = 'cv => { const c = document.createElement("canvas"); c.width = 360; c.height = Math.round(360 * cv.height / cv.width); const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(cv, 0, 0, c.width, c.height); return c.toDataURL("image/png"); }';
const rows = [[true, true, false, true, true], [true, false, true, true, true], [true, true, true, true, false], [false, true, true, true, true]], I = { right: 16, ms: 81200, rows };
const fonts = "await (await import('/js/daily/share.js')).fontsReady?.(); await document.fonts.ready;";
for (const d of ['d20261228', 'd20261230', 'd20270101', 'd20270103', 'd20270105', 'd20270107']) for (const [k, how] of [['', 'cv => cv.toDataURL("image/png")'], ['-360', small]]) if (!k || d === 'd20261228' || d === 'd20270105') await save(`share-${d}${k}`, `(async () => { ${fonts} const { renderShare } = await import('/js/games/borderline/daily-share.js'); return (${how})(await renderShare({ inputs: ${JSON.stringify({ ...I, day: d })} })); })()`);
const names = { password: 'THE PASSWORD', coastclear: 'COAST CLEAR', highrise: 'HIGH RISE', freefall: 'FREEFALL', drop: 'PRISM DROP' }, share = { borderline: { ...I, of: 20 } };
for (const [n, ids] of [[1, []], [3, ['password', 'coastclear']], [6, ['password', 'coastclear', 'drop', 'highrise', 'freefall']]]) for (const look of n === 1 ? ['night'] : ['night', 'day']) for (const [k, how] of [['', 'cv => cv.toDataURL("image/png")'], ['-360', small]]) {
  const ds = [...ids.map(id => ({ id, name: names[id] })), { id: 'borderline', name: 'BORDERLINE' }], today = { day: 'd20261228', dailies: ds, mine: Object.fromEntries(ds.map(d => [d.id, d.id === 'borderline' ? 16 : 60])) };
  await save(`share-today-${n}-${look}${k}`, `(async () => { ${fonts} const { drawToday } = await import('/js/daily/share-today.js'); return (${how})(await drawToday(${JSON.stringify(today)}, d => (d === 'borderline' || d.id === 'borderline' ? '16 OF 20' : '60'), '${look}', { streak: 6, share: ${JSON.stringify(share)} })); })()`);
}
await b.close(); process.exitCode = bad ? 1 : 0;
