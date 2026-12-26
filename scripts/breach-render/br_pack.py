# BREACH — P1 + P2: THE PACK (docs/breach.md "THE FILES") — run by SYSTEM Python:  python br_pack.py <folder under ART/out> [q=93] [oq=84] [rq=80] [shots=<folder>]
#   The eight posted frames -> what the SITE carries (assets/breach/, WebP, ~3 MB in all) + the manifest the lab page reads
#   (js/games/breach/frames.js — GENERATED here, never edited by hand):
#     off.webp      the whole master, every key dark
#     lit-N.webp    ONLY the part of the frame key N's light changes, its edge faded out (alpha): laid over off.webp and cross-faded
#     empty.webp    the same for the monitor with no text (the game draws its own text over this plate later)
#     (P2: the mock-up is no longer shipped — the owner approved the picture, the lab's flip is gone; the shots still set it beside)
#   shots=<folder>: also the owner's copies — the eight full-size frames, the six-lit sheet at true phone size, the side by side.
#   P3b — THE ROOM's LIGHT LAYERS (docs/breach.md "THE ROOM WAKES UP"), cut from the room's states (br_common.ROOM):
#     sign-<name>.webp × 6 + sign-band.webp   the etched signs lit (a LIGHT layer: only what the light ADDS, see `light`)
#     cable-top / -bottom / -left / -right.webp   the cables' glow (the two sides at HALF size: they stand in the dark at the picture's edge)
#     eye-1 … eye-5.webp   THE CARVED EYE OPENING (whole pictures of its window, one box for all five: they cross-fade — UNDER the shade; 1 … 4 at HALF size)
#     eye-glow.webp   what the open eye ADDS (its iris, its amber on the stone): a LIGHT layer OVER the shade — the lights failing never dim the eye's own light
#     dim.webp   THE LIGHTS FAILING's shade: black, with soft holes over the six keys' glass + the tube (an eighth of the size: it is only an alpha)
import hashlib, os, sys
import br_common as C
C.deps('sys')
import numpy as np, cv2
from PIL import Image

DIM_GROW = 0.19      # the shade's holes reach this far onto a key's collar (0.225 wide): the shade's soft edge dies out on the collar
MOCKUP = os.environ.get('BR_MOCKUP', r'C:\Users\benja\Downloads\grok\breach\BREACH-mockup-2.png')
DEST = C.REPO + '/assets/breach'

def light(off, lit, box, scale=1.0, floor=2.5, edge=24):
    """a LIGHT layer of the frame `lit` inside box (x0, y0, x1, y1): only what its light ADDS to `off` — each pixel's colour with the LEAST
       alpha that gives `lit` back over `off` exactly (off·(1 - a) + c·a = lit). Over the dark frame it IS the render; over a lit key's
       spill it adds its light and paints nothing dark back. Below `floor` (/255: the two renders' own noise) nothing is kept."""
    x0, y0, x1, y1 = box; O = off[y0:y1, x0:x1].astype(np.float32) / 255; L = lit[y0:y1, x0:x1].astype(np.float32) / 255
    d = np.clip(L - O - floor / 255, 0, 1); d = np.where(cv2.GaussianBlur(d.max(axis=2), (0, 0), 2.0)[..., None] > 1.2 / 255, d, 0)      # (a lone speck of noise is not light)
    a = np.clip((d / np.maximum(1 - O, 2e-2)).max(axis=2), 0, 1)
    f = np.ones(a.shape, np.float32); e = int(edge)                                                                   # the box's own edge fades out
    for i in range(e):
        v = (i + .5) / e; f[i] *= v; f[-1 - i] *= v; f[:, i] *= v; f[:, -1 - i] *= v
    a = a * f; c = np.where(a[..., None] > 1e-3, (L - O * (1 - a[..., None])) / np.maximum(a[..., None], 1e-3), 0); c = np.clip(c, 0, 1)
    if scale != 1.0:
        w, h = max(2, int(round((x1 - x0) * scale))), max(2, int(round((y1 - y0) * scale)))
        pm = cv2.resize(c * a[..., None], (w, h), interpolation=cv2.INTER_AREA); a = cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA); c = np.clip(pm / np.maximum(a[..., None], 1e-3), 0, 1)
    return np.dstack([(c * 255 + .5).astype(np.uint8), (a * 255 + .5).astype(np.uint8)]), (int(x0), int(y0), int(x1 - x0), int(y1 - y0))

def layer(off, lit, pad=28, feather=44, box=None):
    """the part of `lit` that differs from `off`: its box (padded) + an alpha that is 1 inside and fades to 0 at the box's edge"""
    d = np.abs(lit.astype(np.int16) - off.astype(np.int16)).max(axis=2).astype(np.float32)
    d = cv2.GaussianBlur(d, (0, 0), 6); ys, xs = np.where(d > 1.6)
    h, w = d.shape; x0, x1, y0, y1 = max(0, xs.min() - pad), min(w, xs.max() + 1 + pad), max(0, ys.min() - pad), min(h, ys.max() + 1 + pad)
    x0 -= x0 % 2; y0 -= y0 % 2; x1 += (x1 - x0) % 2; y1 += (y1 - y0) % 2; x1 = min(w, x1); y1 = min(h, y1)
    if box: x0, y0, x1, y1 = box[0], box[1], box[0] + box[2], box[1] + box[3]
    a = np.zeros((y1 - y0, x1 - x0), np.float32); f = feather
    a[f:-f, f:-f] = 1; a = cv2.GaussianBlur(a, (0, 0), f / 2.6); a[0] = a[-1] = 0; a[:, 0] = a[:, -1] = 0
    rgba = np.dstack([lit[y0:y1, x0:x1], (a * 255 + .5).astype(np.uint8)])
    return rgba, (int(x0), int(y0), int(x1 - x0), int(y1 - y0))

if __name__ == '__main__':
    # (the machine's frames ship at quality 93 / 95 since P1 — the DEFAULT now: a pack without q= once came out at 82; the room's light
    # layers are glows: `rq` 80 — full sharpness only where it shows)
    src = C.OUT + '/' + sys.argv[1]; opt = dict(a.split('=', 1) for a in sys.argv[2:]); q = int(opt.get('q', 93)); rq = int(opt.get('rq', 80)); oq = int(opt.get('oq', 84))      # (THE HOTFIX PASS: `oq` 84 for the master alone — 383 KB, 821 at 93; no difference at phone size, also under every lit key)
    os.makedirs(DEST, exist_ok=True)
    rd = lambda n: cv2.cvtColor(cv2.imread(f'{src}/{n}.png'), cv2.COLOR_BGR2RGB)
    off = rd('off'); H, W = off.shape[:2]; Z = W / C.RES[0]; PXU = W / C.VIEW_W      # (a half-size DRAFT set packs too — the refine passes look at it on the page; the test wants the full size)
    if (W, H) != C.RES: print('   A DRAFT SET: %d x %d — not for a commit' % (W, H))
    sizes = {}
    def put(name, arr, quality):
        p = f'{DEST}/{name}'; Image.fromarray(arr).save(p, 'WEBP', quality=quality, method=6, exact=False); sizes[name] = os.path.getsize(p)
    put('off.webp', off, oq)
    lit = []
    for i in range(6):
        rgba, box = layer(off, rd('lit%d' % i), int(28 * Z), int(44 * Z)); put('lit-%d.webp' % i, rgba, q + 2); lit.append(box)
    rgba, ebox = layer(off, rd('empty'), int(28 * Z), int(44 * Z)); put('empty.webp', rgba, q + 2)
    # ---- P3b: THE ROOM's light layers
    wx = lambda x: int(round(min(W, max(0, (x / C.VIEW_W + .5) * W)))); wy = lambda y: int(round(min(H, max(0, (.5 - y / C.VIEW_H) * H))))
    wbox = lambda x0, y0, x1, y1: (wx(x0), wy(y1), wx(x1), wy(y0))
    R = lambda name, b, id=None: "{ %ssrc: 'assets/breach/%s', ...%s }" % ("id: '%s', " % id if id else '', name, B(b))
    B = lambda b: '{ x: %d, y: %d, w: %d, h: %d }' % b
    room = {'signs': [], 'cables': [], 'eye': []}
    lit_signs = rd('signs'); e = int(24 * Z)
    for name, side, y in C.SIGNS:
        rgba, bx = light(off, lit_signs, wbox(side * C.STRIP_X - .62, y - .70, side * C.STRIP_X + .62, y + .70), edge=e); put('sign-%s.webp' % name, rgba, rq + 4); room['signs'].append(R('sign-%s.webp' % name, bx, name))
    rgba, bx = light(off, lit_signs, wbox(-4.6, C.BAND_Y - .78, 4.6, C.BAND_Y + .78), edge=e); put('sign-band.webp', rgba, rq + 4); room['signs'].append(R('sign-band.webp', bx, 'band'))
    lit_cab = rd('cables')
    for name, bw, sc_ in (('top', (-C.VIEW_W / 2, 7.55, C.VIEW_W / 2, C.VIEW_H / 2), 1.0), ('bottom', (-C.VIEW_W / 2, -C.VIEW_H / 2, C.VIEW_W / 2, -9.55), 1.0),
                          ('left', (-C.VIEW_W / 2, -9.55, -4.3, 7.55), .5), ('right', (4.3, -9.55, C.VIEW_W / 2, 7.55), .5)):
        rgba, bx = light(off, lit_cab, wbox(*bw), scale=sc_, edge=0); put('cable-%s.webp' % name, rgba, rq - 4); room['cables'].append(R('cable-%s.webp' % name, bx, name))
    _, ebx = layer(off, rd('eye5'), int(28 * Z), int(44 * Z))
    for i in range(1, 6):
        rgba, bx = layer(off, rd('eye%d' % i), int(28 * Z), int(44 * Z), box=ebx)
        if i < 5: rgba = cv2.resize(rgba, (rgba.shape[1] // 2, rgba.shape[0] // 2), interpolation=cv2.INTER_AREA)      # (the four frames on the way are each seen for a quarter of a second: HALF size — the open eye is full)
        put('eye-%d.webp' % i, rgba, q - 5); room['eye'].append(R('eye-%d.webp' % i, bx))
    rgba, bx = light(off, rd('eye5'), (ebx[0], ebx[1], ebx[0] + ebx[2], ebx[1] + ebx[3]), floor=4.0, edge=e); put('eye-glow.webp', rgba, rq - 4); room['glow'] = R('eye-glow.webp', bx)
    # THE LIGHTS FAILING's shade: black, soft holes over what gives its OWN light — the six keys' glass + the tube's glass (the rig's numbers)
    dw, dh = C.RES[0] // 8, C.RES[1] // 8; m = np.ones((dh, dw), np.float32); kz = C.CAM_Z / (C.CAM_Z - 1.2); du = dw / C.VIEW_W      # (its own size whatever the set's: it is only a shape)
    for i in range(6):
        x, y = C.KX[i % 3] * kz, C.KY[i // 3] * kz; hw_, hh_ = (C.KW - C.GLASS_IN + DIM_GROW) * kz, (C.KH - C.GLASS_IN + DIM_GROW) * kz      # (the review: a hole the glass's own size, blurred, left half the shade on the glass's edge)
        m[int(round((C.VIEW_H / 2 - y - hh_) * du)):int(round((C.VIEW_H / 2 - y + hh_) * du)), int(round((x - hw_ + C.VIEW_W / 2) * du)):int(round((x + hw_ + C.VIEW_W / 2) * du))] = 0
    yy, xx = np.mgrid[0:dh, 0:dw]; gx = (xx + .5) / du - C.VIEW_W / 2; gy = C.VIEW_H / 2 - (yy + .5) / du; kg = C.CAM_Z / (C.CAM_Z - .3)
    m[(np.abs((gx / kg - C.CX) / 3.30) ** 5 + np.abs((gy / kg - C.CY) / 2.60) ** 5) < 1] = 0                                      # (the tube's glass is 3.08 x 2.38: the hole reaches onto its bezel)
    m = cv2.GaussianBlur(m, (0, 0), 1.3); put('dim.webp', np.dstack([np.zeros((dh, dw, 3), np.uint8), (m * 255 + .5).astype(np.uint8)]), 90)
    mock = Image.open(MOCKUP).convert('RGB')
    mw = int(round(W * 10 / C.VIEW_W)); mbox = ((W - mw) // 2, 0, mw, H)                      # the mock-up's 10-unit window of the master
    # a key's TAP AREA: its collar's outer edge, as the camera sees it (the collar's lip is .98 up: a touch nearer the lens)
    k = C.CAM_Z / (C.CAM_Z - .98); px = lambda x: (x * k / C.VIEW_W + .5) * W; py = lambda y: (.5 - y * k / C.VIEW_H) * H
    keys = [(round(px(C.KX[i % 3] - C.KW)), round(py(C.KY[i // 3] + C.KH)), round(px(C.KX[i % 3] + C.KW) - px(C.KX[i % 3] - C.KW)), round(py(C.KY[i // 3] - C.KH) - py(C.KY[i // 3] + C.KH))) for i in range(6)]
    v = hashlib.sha1(b''.join(open(f'{DEST}/{n}', 'rb').read() for n in sorted(sizes))).hexdigest()[:10]
    js = f"""// BREACH — THE FRAMES (P1 + P2 + P3b) (docs/breach.md "THE FILES"). GENERATED by scripts/breach-render/br_pack.py — never
// edited by hand (tests/breach-lab.test.mjs holds it against the files in assets/breach/). Every number is in the MASTER's pixels.
export const FRAMES = {{
  v: '{v}',
  w: {W}, h: {H}, pxu: {PXU:g},                       // the master: {C.VIEW_W:g} x {C.VIEW_H:.4f} units at {C.PX_U} px a unit
  box: {{ w: 9.93, h: 20.93, cy: 0.365 }},           // what a phone must show whole (units): P3c — from the master's TOP (the carved eye whole + a little air) to the machine's foot + a breath (9.93: a 430 pt phone at 3x shows the master 1 : 1, never stretched)
  off: 'assets/breach/off.webp',
  lit: [
{chr(10).join(f"    {{ key: '{C.KEYS[i][0]}', src: 'assets/breach/lit-{i}.webp', ...{B(lit[i])} }}," for i in range(6))}
  ],
  keys: [
{chr(10).join(f"    {B(keys[i])}," for i in range(6))}
  ],
  empty: {{ src: 'assets/breach/empty.webp', ...{B(ebox)} }},
  // P3b — THE ROOM's light layers (docs/breach.md "THE ROOM WAKES UP"): the etched signs lit (the six beside the monitor, top pair first, then the
  // band under it) · the cables' glow · the carved eye opening (five pictures of one box) · the lights failing's shade · where sparks fly from
  room: {{
    signs: [
{chr(10).join('      ' + r + ',' for r in room['signs'])}
    ],
    cables: [
{chr(10).join('      ' + r + ',' for r in room['cables'])}
    ],
    eye: [
{chr(10).join('      ' + r + ',' for r in room['eye'])}
    ],
    eyeGlow: {room['glow']},
    dim: 'assets/breach/dim.webp',
    sparks: [{', '.join('{ x: %d, y: %d }' % (wx(x), wy(y)) for x, y in C.SPARKS)}],
  }},
}};
"""
    os.makedirs(C.REPO + '/js/games/breach', exist_ok=True)
    open(C.REPO + '/js/games/breach/frames.js', 'w', encoding='utf-8', newline='\n').write(js)
    tot = sum(sizes.values())
    for n in sorted(sizes): print(f'   {n:12s} {sizes[n] / 1024:7.0f} KB')
    print(f'   in all       {tot / 1024:7.0f} KB   ({tot / 1048576:.2f} MB)   v {v}')
    if 'shots' in opt:
        S = opt['shots']; os.makedirs(S, exist_ok=True)
        for n in C.STATES + C.ROOM: Image.open(f'{src}/{n}.png').save(f'{S}/breach-{n}.png')
        # the six lit at TRUE PHONE SIZE: each frame's middle (10-unit) window at 430 pt x 3
        win = lambda a: a[:, mbox[0]:mbox[0] + mbox[2]]
        tiles = [Image.fromarray(win(rd('lit%d' % i))) for i in range(6)]; tw, th = tiles[0].size
        sheet = Image.new('RGB', (tw * 3 + 40, th * 2 + 20), (0, 0, 0))
        for i, t in enumerate(tiles): sheet.paste(t, ((i % 3) * (tw + 20), (i // 3) * (th + 20)))
        sheet.save(f'{S}/sheet-six-lit-430pt-3x.png'); sheet.resize((sheet.width // 3, sheet.height // 3), Image.LANCZOS).save(f'{S}/sheet-six-lit-430pt-1x.png')
        new = Image.fromarray(win(rd('lit4'))); m2 = mock.resize(new.size, Image.LANCZOS)
        side = Image.new('RGB', (new.width * 2 + 30, new.height), (0, 0, 0)); side.paste(m2, (0, 0)); side.paste(new, (new.width + 30, 0)); side.save(f'{S}/side-by-side-mockup-LEFT-new-RIGHT.png')
        offp = Image.fromarray(win(off)); side = Image.new('RGB', (new.width * 2 + 30, new.height), (0, 0, 0)); side.paste(m2, (0, 0)); side.paste(offp, (new.width + 30, 0)); side.save(f'{S}/side-by-side-mockup-LEFT-new-all-off-RIGHT.png')
        print('   the owner\'s copies ->', S)
