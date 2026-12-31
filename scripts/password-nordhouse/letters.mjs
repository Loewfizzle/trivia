// THE PASSWORD, NORDHOUSE: the end's two headlines as white letters on black, rendered ONCE, offline (never on the site): National Park 800 (SIL OFL 1.1), the trail sign's own face, size and
// tracking (206 px, 9 px). build.py carves them the way the sign was carved. No font file ships.   node letters.mjs "<browser>" "<font.woff2>" "<out folder>" -> let-in.png, let-out.png
import puppeteer from '../../tests/integration/kit/puppeteer.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const [BROWSER, FONT, OUT] = process.argv.slice(2), font = readFileSync(FONT).toString('base64');
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true }), p = await b.newPage();
await p.setViewport({ width: 1700, height: 337, deviceScaleFactor: 1 });
for (const [f, text] of [['let-in', 'WELCOME IN'], ['let-out', 'LOCKED OUT']]) {
  await p.setContent(`<style>@font-face{font-family:NP;src:url(data:font/woff2;base64,${font})}body{margin:0;width:1700px;height:337px;display:grid;place-items:center;font:800 206px/1 NP;letter-spacing:9px;color:#fff;background:#000}</style><body><span>${text}</span></body>`);
  if (!await p.evaluate(async () => { await document.fonts.load('800 206px NP'); return document.fonts.check('800 206px NP') && [...document.fonts].every(x => x.status === 'loaded'); })) throw new Error('the font did not load');
  writeFileSync(join(OUT, `${f}.png`), await p.screenshot());
}
await b.close();
