// JAYWALK — THE TALL SCREEN (Dec 15 — docs/games/passes/jaywalk-tall.md): THE FOOT CHECK — reads a screenshot's bottom quarter in the page itself
// (no image library): how many rows are a FLAT BLACK band (near-black across the full width) and whether a HARD EDGE drops into black there.
//   footOf(page, { from, scale, shot }) → { rows, screenRows, flat, flatRun, edge, edgeAt, lum }   (rows = rows checked · screenRows = the image's height
//   · flat = flat-black rows · flatRun = the longest run of them · edge = the hardest drop INTO black over EDGE_SPAN px (0 … 1 of a full-width row's
//   light) · edgeAt = its row · lum = the band's mean light) — rows in the IMAGE's pixels (`scale` shrinks it first; `shot` = the screenshot's options)
/** a near-black pixel: every channel at or under this (the page's own #07060b = 11; the night's darkest lane ≈ 14–20) */
export const NEAR_BLACK = 16;
/** a FLAT-BLACK row: this share of its pixels near-black */
export const FLAT_ROW = 0.97;
/** a HARD EDGE: the light of the rows just above a black run falls to the black run within this many px (screen px at the shot's own scale) */
export const EDGE_SPAN = 6;

export async function footOf(page, { from = 0.75, scale = 1, shot = {} } = {}) {
  const b64 = await page.screenshot({ ...shot, encoding: 'base64' });
  return page.evaluate(({ b64, from, NB, FR, SPAN, scale }) => new Promise(res => {
    const img = new Image();
    img.onload = () => {
      const W = Math.round(img.width * scale), H = Math.round(img.height * scale), c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, W, H);
      const y0 = Math.floor(H * from), d = x.getImageData(0, Math.max(0, y0 - SPAN * 3), W, H - Math.max(0, y0 - SPAN * 3)).data, off = Math.max(0, y0 - SPAN * 3);
      const black = [], light = [];
      for (let y = off; y < H; y++) {
        let nb = 0, L = 0;
        for (let i = (y - off) * W * 4, e = i + W * 4; i < e; i += 4) { const r = d[i], g = d[i + 1], bl = d[i + 2]; if (r <= NB && g <= NB && bl <= NB) nb++; L += 0.2126 * r + 0.7152 * g + 0.0722 * bl; }
        black.push(nb / W); light.push(L / W / 255);
      }
      let flat = 0, run = 0, flatRun = 0, edge = 0, edgeAt = -1, sum = 0;
      for (let y = y0; y < H; y++) {
        const k = y - off, isFlat = black[k] >= FR;
        sum += light[k];
        if (isFlat) { flat++; run++; flatRun = Math.max(flatRun, run); } else run = 0;
        // (a hard edge: this row starts a black run (3+ rows) and the row SPAN px above it is lit — the light falls to black in SPAN px)
        if (isFlat && k >= SPAN && !(black[k - 1] >= FR) && k + 2 < black.length && black[k + 1] >= FR && black[k + 2] >= FR) { const drop = light[k - SPAN] - light[k]; if (drop > edge) { edge = drop; edgeAt = y; } }
      }
      res({ rows: H - y0, screenRows: H, flat, flatRun, edge: +edge.toFixed(3), edgeAt, lum: +(sum / Math.max(1, H - y0)).toFixed(3) });
    };
    img.src = `data:image/png;base64,${b64}`;
  }), { b64, from, NB: NEAR_BLACK, FR: FLAT_ROW, SPAN: EDGE_SPAN, scale });
}
