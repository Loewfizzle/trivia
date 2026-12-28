// THE PASSWORD, THE JAPANESE MORNING: THE END HEADLINES, rendered ONCE, offline (never on the site), the way plaque.mjs renders the name plate: WELCOME IN and LOCKED OUT
// in the plate's own lettering (Yuji Syuku) and its gold, flat, transparent round them. No font file ships.
//   node scripts/password-pack/heads.mjs "<browser>" "<folder with the unpacked @fontsource packages>" "<out folder>"     -> head-in.png, head-out.png
// Each picture = the line's ink, cut to the same height for both (cap height + a hair), so both stand on one line.
import puppeteer from '../../tests/integration/kit/puppeteer.mjs';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [BROWSER, FONTS, OUT] = process.argv.slice(2);
const dir = join(FONTS, readdirSync(FONTS).find(d => d.startsWith('fontsource-yuji-syuku') && !d.endsWith('.tgz')), 'package', 'files', 'yuji-syuku-latin-400-normal.woff2');
const css = `@font-face{font-family:'Yuji Syuku';src:url(data:font/woff2;base64,${readFileSync(dir).toString('base64')}) format('woff2')}
*{margin:0}html,body{background:transparent}span{position:absolute;left:20px;top:10px;font:400 46px/60px 'Yuji Syuku';letter-spacing:2.4px;color:#f0c469;-webkit-text-stroke:0.35px #f0c469;white-space:nowrap}`;
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true }), p = await b.newPage();
await p.setViewport({ width: 420, height: 90, deviceScaleFactor: 3 });
for (const [f, text] of [['head-in', 'WELCOME IN'], ['head-out', 'LOCKED OUT']]) {
  await p.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style><body><span>${text}</span></body>`);
  const ok = await p.evaluate(async t => { await document.fonts.load("46px 'Yuji Syuku'", t); await document.fonts.ready; return [...document.fonts].every(x => x.status === 'loaded'); }, text);
  if (!ok) throw new Error('the font did not load');
  writeFileSync(join(OUT, `${f}.png`), await p.screenshot({ omitBackground: true }));
}
await b.close();
console.log('->', OUT);
