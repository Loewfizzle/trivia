// JAYWALK — DAY SHADOWS: BAKED + FAKE (Dec 12; tests/integration/jaywalk-lab.mjs `--shadows[=shots|perf]`): the lab with the clock / season /
// weather forced → before (`&shadow=real` — the old sun depth pass, tier 2) / after (the baked sweep) side by side + what must hold.
//   shots — 390 × 844: noon · sunrise · golden · sunset · overcast · Dec 20 snow · Apr 20 · Oct 26 — whole frame + a close-up, one sheet each
//   perf  — see kit/jaywalk-shadows-perf.mjs (the throttled frame runs — GROUP 3)
import { readFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';

export const SHADOW_ROWS = Object.freeze([
  ['noon', '&tod=noon&weather=clear&date=2026-07-15&snow=none'],
  ['sunrise', '&tod=sunrise&weather=clear&date=2026-07-15&snow=none'],
  ['golden', '&tod=golden&weather=clear&date=2026-07-15&snow=none'],
  ['sunset', '&tod=sunset&weather=clear&date=2026-07-15&snow=none'],
  ['overcast', '&tod=noon&weather=overcast&date=2026-07-15&snow=none'],
  ['dec20-snow', '&tod=noon&weather=clear&date=2026-12-20&snow=heavy'],
  ['apr20', '&tod=noon&weather=clear&date=2026-04-20'],
  ['oct26', '&tod=noon&weather=clear&date=2026-10-26'],
]);

export async function looksShadows({ open, up, ok, sleep, waitFor, out, what = '', b, errs = [], abBase = 'http://localhost:5174' }) {
  const only = what.startsWith('shots:') ? what.slice(6).split('+') : null;
  const shotTo = async (o, name, clip) => { if (!out) return null; const f = join(out, name); mkdirSync(dirname(f), { recursive: true }); await o.p.screenshot({ path: f, ...(clip ? { clip } : {}) }); return f; };
  const compose = async (files, labels, name, cols, W, aspect) => {
    if (!out || !files.length) return;
    const ctx = await b.createBrowserContext(), p = await ctx.newPage();
    const imgs = files.map(f => (f ? `data:image/png;base64,${readFileSync(f).toString('base64')}` : ''));
    const H = Math.round(W * aspect);
    await p.setViewport({ width: cols * (W + 8) + 8, height: Math.ceil(files.length / cols) * (H + 40) + 8, deviceScaleFactor: 1 });
    await p.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(${cols},${W}px);gap:8px;padding:8px;font:700 15px system-ui;color:#eee">${imgs.map((s, i) => `<figure style="margin:0"><figcaption style="height:28px">${labels[i]}</figcaption><img src="${s}" style="width:${W}px;height:${H}px;display:block;object-fit:contain"></figure>`).join('')}</body>`);
    await p.screenshot({ path: join(out, name), fullPage: true });
    await ctx.close();
  };
  const frame = async (q, real, lane = 17) => {
    const o = await open(390, 844, 3, `&preview=1&seed=look3&tier=2&zoom=8&angle=straight&cv=2${q}${real ? '&shadow=real' : ''}`);
    await up(o.p);
    if (/snow=(light|heavy)/.test(q)) await waitFor(o.p, 'window.__jwLab.view.season().pack', 30000);   // (the winter models in before the run's season is applied — VARIETY A's wait)
    else await sleep(600);   // (the winter models in before the run's season is applied — as VARIETY A's)
    await o.p.evaluate(l => { const J = window.__jwLab; J.freeze(false); J.bot(false); J.ghosts(0); J.restart('solo', 'look3'); J.setLook('day'); J.setCamera(8, 'straight', true); J.warp(l, { x: 4500 }); J.setT(2400); J.freeze(true); }, lane);
    await sleep(2600);
    return o;
  };
  const near = async o => {
    const [sx, sy] = await o.p.evaluate(() => { const J = window.__jwLab, st = J.state(); return J.project(st.x, st.y + 1.5); });
    return { x: Math.max(0, Math.min(390 - 260, Math.round(sx * 390 - 130))), y: Math.max(0, Math.min(844 - 300, Math.round(sy * 844 - 220))), width: 260, height: 300 };
  };
  // NIGHT UNCHANGED: the same frozen night frame from the code BEFORE this pass (`--ab <base>`, a worktree's server) and now — pixel for pixel
  if (what === 'night') {
    const pair = [];
    for (const [tag, base] of [['before', abBase], ['after', null]]) {
      for (const [k, q] of [['night', '&tod=night&date=2026-07-15&snow=none'], ['night-dec20', '&tod=night&date=2026-12-20&snow=heavy'], ['night-oct26', '&tod=night&date=2026-10-26']]) {
        const o = await open(390, 844, 3, `&preview=1&seed=look3&tier=2&zoom=8&angle=straight&cv=2${q}`, base ? { base } : {});
        await up(o.p);
        if (/snow=heavy/.test(q)) await waitFor(o.p, 'window.__jwLab.view.season().pack', 30000); else await sleep(600);
        await o.p.evaluate(() => { const J = window.__jwLab; J.freeze(false); J.bot(false); J.ghosts(0); J.restart('solo', 'look3'); J.setLook('night'); J.setCamera(8, 'straight', true); J.warp(17, { x: 4500 }); J.setT(2400); J.freeze(true); });
        await sleep(2600);
        pair.push(await shotTo(o, `night/${k}-${tag}.png`));
        errs.push(...o.errs); await o.close();
      }
    }
    return pair;
  }
  const files = [], labels = [], close = [], cl = [];
  for (const [k, q] of SHADOW_ROWS) {
    if (only && !only.includes(k)) continue;
    for (const real of [true, false]) {
      const o = await frame(q, real), tag = real ? 'before' : 'after';
      const i = await o.p.evaluate(() => window.__jwLab.view.info());
      if (real) ok(i.shadow === 'real' && (k === 'overcast' || i.sunMap), `${k} BEFORE (&shadow=real): the old sun pass ${k === 'overcast' ? 'off (overcast)' : 'ON'} (${i.shadow}, map ${i.sunMap})`);
      else ok(i.shadow === 'baked' && !i.sunMap && i.sweep > 0, `${k} AFTER: BAKED — no sun pass, no map (${i.sunMap}), the sweep on (${i.sweep})`);
      files.push(await shotTo(o, `${k}-${tag}-390.png`)); labels.push(`${k.toUpperCase()} · ${tag.toUpperCase()} · ${i.calls} calls`);
      close.push(await shotTo(o, `close/${k}-${tag}.png`, await near(o))); cl.push(`${k} ${tag}`);
      errs.push(...o.errs); await o.close();
    }
  }
  await compose(files, labels, 'sheet-390.png', 4, 300, 844 / 390);
  await compose(close, cl, 'sheet-close.png', 4, 260, 300 / 260);
}
