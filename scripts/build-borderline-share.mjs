// BORDERLINE — THE SHARE CARD's GLOBE, BAKED (DAILY B — docs/borderline.md "SHARE"): one still a look, the same view every day, no country lit or outlined, no city lamps' names: nothing of the day.
//   node scripts/build-borderline-share.mjs "<chromium>" [--base http://localhost:5273]     (a plain serve.mjs) → assets/borderline/share/<look>.webp, 1080 x 660
import { mkdirSync, writeFileSync } from 'node:fs';
import puppeteer from '../tests/integration/kit/puppeteer.mjs';
import { ORDER } from '../js/games/borderline/look.js';
const A = process.argv.slice(2), at = A.indexOf('--base'), BASE = at < 0 ? 'http://localhost:5273' : A[at + 1], OUT = new URL('../assets/borderline/share/', import.meta.url); mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: A[0], headless: true, args: ['--mute-audio'] }), p = await b.newPage(); await p.setViewport({ width: 540, height: 960, deviceScaleFactor: 2 }); await p.goto(`${BASE}/borderline-lab`, { waitUntil: 'load' }); await p.waitForFunction("document.body.dataset.ready === '1'", { timeout: 30000 });
for (const id of ORDER.map(l => l.id || l)) {
  const u = await p.evaluate(async look => {
    const [{ createStage }, L, V] = await Promise.all([import('/js/games/borderline/stage.js'), import('/js/games/borderline/look.js'), import('/js/games/borderline/end-view.js')]), host = document.createElement('div'); host.style.cssText = 'position:fixed;inset:0;z-index:99999'; document.body.append(host);
    const s = createStage(host, { look: L.LOOKS.find(l => l.id === look), tier: 2, calm: true, ended: { right: 0, of: 20, ms: 0, rows: [[], [], [], []], list: [], states: [] }, onShare() {}, onHome() {} }); await s.ready; s.hud().el.style.visibility = 'hidden';
    const D = Math.PI / 180; const P = V.globePose({ w: 540, h: 960 }, 300, 14 * D, 8 * D); for (let i = 0; i < 6; i++) { Object.assign(s.pose(), P); s.draw(); await new Promise(r => requestAnimationFrame(r)); } Object.assign(s.pose(), P); s.draw();
    const src = host.querySelector('canvas'), c = document.createElement('canvas'); c.width = 1080; c.height = 660; c.getContext('2d').drawImage(src, 0, 0, src.width, src.width * 660 / 1080, 0, 0, 1080, 660); const out = c.toDataURL('image/webp', 0.82); s.dispose(); host.remove(); return out;
  }, id);
  const buf = Buffer.from(u.split(',')[1], 'base64'); writeFileSync(new URL(`${id}.webp`, OUT), buf); console.log(id, Math.round(buf.length / 1024), 'KB');
}
await b.close();
