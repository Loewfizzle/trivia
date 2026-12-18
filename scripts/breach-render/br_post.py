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
    f = int(feather * w); a = np.zeros((h, w), np.float32); a[y0 + f:y1 - f, x0 + f:x1 - f] = 1
    a = cv2.GaussianBlur(a, (0, 0), f / 2.2)
    a[:y0] = 0; a[y1:] = 0; a[:, :x0] = 0; a[:, x1:] = 0
    return base * (1 - a[..., None]) + part * a[..., None]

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
    cv2.imwrite(out, (lens(a) * 255 + .5).astype(np.uint8)); print('  ', out)
