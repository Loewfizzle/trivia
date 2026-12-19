# BREACH — P1: THE LENS (docs/breach.md "THE RENDER RIG") — run by SYSTEM Python:  python br_post.py <render.png> <out.png> [base=<off render.png>]
#   What a camera adds and a renderer leaves out (the mock-up's own post.py, in the master's wider frame): the glow round what is
#   bright, the dark corners, a little grain. The SAME grain in every frame (one seed): two frames cross-fade with no shimmer.
#   base=<the all-off render>: a LIT key / the EMPTY monitor is rendered only inside its own window (br_render.py: a border render);
#   outside that window the frame IS the all-off render, so the two are joined here — feathered — BEFORE the lens, in the render's own
#   16 bits (the glow of a lit key then spreads as far as a glow goes, over the off frame's pixels).
import sys
import br_common as C
C.deps('sys')
import numpy as np, cv2

def read(p): return cv2.imread(p, -1)[:, :, :3].astype(np.float32) / 65535

def join(base, part, feather=0.035):
    """a border render (black outside its window) laid into the all-off frame: its window found from its own pixels, its edge feathered"""
    h, w = base.shape[:2]; on = part.max(axis=2) > 0
    ys, xs = np.where(on); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    # (P3b: a side of the window that IS the frame's edge is not feathered — the carved eye stands at the top of the frame)
    f = int(feather * w); a = np.zeros((h, w), np.float32); a[(y0 + f if y0 > 0 else 0):(y1 - f if y1 < h else h), (x0 + f if x0 > 0 else 0):(x1 - f if x1 < w else w)] = 1
    a = cv2.GaussianBlur(a, (0, 0), f / 2.2, borderType=cv2.BORDER_REPLICATE)
    a[:y0] = 0; a[y1:] = 0; a[:, :x0] = 0; a[:, x1:] = 0
    return base * (1 - a[..., None]) + part * a[..., None]

# P3b — THE GRADE (the owner: unlit = "six clear COLOURS", lit = "the most vivid, saturated version of its colour"): AgX pales a bright
# saturated light on its way to white, so a stronger lamp alone gives a PALER key. The colour is put back here, on the finished pixels,
# inside each key only: the pixel's own hue and its own brightest channel are kept (its light + its fall-off: the depth), only its
# saturation rises — S' = 1 - (1 - S)^g. The SAME rest grade on every dark key in EVERY frame (a lit layer holds its neighbours dark:
# they must match the master to the pixel), the lit grade on the lit key + the collar round it.
REST_G = 1.45                                   # a dark key's glass (its symbol + the faint glow behind it)
LIT_G = [2.1, 1.9, 2.0, 1.12, 2.2, 2.2]         # the lit key: bolt · alien · Bitcoin · skull (bone white stays bone) · Saturn · pyramid
def keymask(shape, i, grow, feather):
    h, w = shape[:2]; u = w / C.VIEW_W; k = C.CAM_Z / (C.CAM_Z - 1.0)
    x, y = C.KX[i % 3] * k, C.KY[i // 3] * k; hw = (C.KW - C.GLASS_IN) * k + grow; hh = (C.KH - C.GLASS_IN) * k + grow
    m = np.zeros((h, w), np.float32)
    m[max(0, int((C.VIEW_H / 2 - y - hh) * u)):int((C.VIEW_H / 2 - y + hh) * u), max(0, int((x - hw + C.VIEW_W / 2) * u)):int((x + hw + C.VIEW_W / 2) * u)] = 1
    return cv2.GaussianBlur(m, (0, 0), feather * u)
def sat(a, m, g):
    mx = a.max(axis=2); S = np.clip((mx - a.min(axis=2)) / np.maximum(mx, 1e-5), 0, 1)
    f = np.where(S > 1e-4, (1 - (1 - S) ** g) / np.maximum(S, 1e-4), 1.0)
    b = mx[..., None] - (mx[..., None] - a) * f[..., None]
    return a + (b - a) * m[..., None]
def grade(a, lit=-1):
    for i in range(6):
        if i == lit: a = sat(a, keymask(a.shape, i, .34, .16), LIT_G[i])
        else: a = sat(a, keymask(a.shape, i, -.02, .04), REST_G)
    return a

def lens(a):
    h, w = a.shape[:2]; u = h / C.VIEW_H                                           # pixels a world unit
    hi = np.clip(a - .62, 0, 1) * 1.5; q = cv2.resize(hi, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    W10 = 10 * u / 4                                                               # the glow's reach is measured on the mock-up's 10-unit frame
    b = sum(cv2.GaussianBlur(q, (0, 0), W10 * k) * g for k, g in ((.004, .22), (.014, .34), (.045, .46)))
    a = 1 - (1 - a) * (1 - np.clip(cv2.resize(b, (w, h)), 0, 1))
    y, x = np.mgrid[0:h, 0:w]; xw = (x - w / 2) / (10 * u); v = 1 - .42 * np.clip(((xw / .62) ** 2 + ((y / h - .52) / .62) ** 2) - .25, 0, 1); a = a * v[..., None].astype(np.float32)
    rng = np.random.default_rng(1); a = a + cv2.GaussianBlur(rng.normal(0, 1, (h, w)).astype(np.float32), (0, 0), .7)[..., None] * .014
    return np.clip(a, 0, 1)

if __name__ == '__main__':
    src, out = sys.argv[1], sys.argv[2]; opt = dict(a.split('=', 1) for a in sys.argv[3:])
    a = read(src)
    if 'base' in opt: a = join(read(opt['base']), a)
    if opt.get('grade', '1') == '1': a = grade(a, int(opt.get('lit', -1)))
    cv2.imwrite(out, (lens(a) * 255 + .5).astype(np.uint8)); print('  ', out)
