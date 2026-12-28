// THE PASSWORD, THE JAPANESE MORNING: THE NAME PLATE, rendered ONCE, offline (never on the site): the approved preview's own CSS (its .pl: preview/garden.html in
// japan-target.zip) drawn by a real browser with the two real fonts, transparent round it. No font file ships: this picture is all the site gets.
//   node scripts/password-pack/plaque.mjs "<browser>" "<folder with the two unpacked @fontsource packages>" "<out.png>"
//   the fonts: npm pack @fontsource/yuji-boku @fontsource/yuji-syuku (SIL Open Font License 1.1, Copyright 2021 The Yuji Project Authors)
// The picture = the plate's 182 x 106 px box with 30 px of air round it for its shadow, at the scale where 402 px are the painting's 1290.
import puppeteer from '../../tests/integration/kit/puppeteer.mjs';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [BROWSER, FONTS, OUT] = process.argv.slice(2);
const pkg = n => join(FONTS, readdirSync(FONTS).find(d => d.startsWith(`fontsource-${n}`) && !d.endsWith('.tgz')), 'package');
const data = (n, f) => `url(data:font/woff2;base64,${readFileSync(join(pkg(n), 'files', f)).toString('base64')})`;
const face = (name, n, f) => `@font-face{font-family:'${name}';src:${data(n, f)} format('woff2')}`;
const css = `${face('Yuji Boku', 'yuji-boku', 'yuji-boku-japanese-400-normal.woff2')}${face('Yuji Syuku', 'yuji-syuku', 'yuji-syuku-latin-400-normal.woff2')}
*{margin:0;box-sizing:border-box}html,body{background:transparent}body{width:242px;height:166px;position:relative;overflow:hidden}
.pl{position:absolute;left:30px;top:30px;width:182px;height:106px;border-radius:5px;background:linear-gradient(150deg,#3a1512,#170806 40%,#1e0b09);box-shadow:0 0 0 1.5px #0a0403,inset 0 0 0 4px #b3321d,inset 0 0 0 5.4px #d2a24c,0 8px 18px #0007;text-align:center;color:#f0c469}
.pl b{display:block;font:400 50px/62px 'Yuji Boku';padding-top:9px;letter-spacing:2px;text-shadow:0 1px 0 #6b3f10,0 0 8px #0008}.pl span{display:block;font:400 15px/18px 'Yuji Syuku';letter-spacing:2px;color:#ffe9bd}`;
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true });
const p = await b.newPage();
await p.setViewport({ width: 242, height: 166, deviceScaleFactor: 1290 / 402 });
await p.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style><body><div class="pl"><b>合言葉</b><span>THE PASSWORD</span></div></body>`);
const fonts = await p.evaluate(async () => { await Promise.all([document.fonts.load("50px 'Yuji Boku'", '合言葉'), document.fonts.load("15px 'Yuji Syuku'", 'THE PASSWORD')]); await document.fonts.ready; return [...document.fonts].map(f => `${f.family} ${f.status}`); });
if (!fonts.every(f => / loaded$/.test(f))) throw new Error(`a font did not load: ${fonts}`);
writeFileSync(OUT, await p.screenshot({ omitBackground: true }));
await b.close();
console.log('->', OUT, fonts.join(' · '));
