# BREACH — P1: THE MAPS (docs/breach.md "THE RENDER RIG") — run by SYSTEM Python:  python br_maps.py
#   Draws what the scene reads as pictures: the ETCHED SIGNS on the metal, the white stencil paint, the grime + drips, the crack, the
#   wall's carving (a height field), the monitor's picture (the mock-up's text) + the EMPTY monitor (the game draws its text later).
#   THE OWNER'S FIX lives here: every sign beside the monitor is drawn INSIDE its flat strip (br_common.STRIP_X +- STRIP_R) and the
#   script REFUSES to finish if one leaves it (`check_strip`).
import math, os, sys
import br_common as C
C.deps('sys')
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

os.makedirs(C.MAPS, exist_ok=True)
SS = 2                                    # drawn at 2x, then averaged down: smooth lines

class Canvas:
    """a grey picture in WORLD units (y up)"""
    def __init__(self, w, h, s):
        self.w, self.h, self.s = w, h, s
        self.a = np.zeros((h * SS, w * SS), np.uint8)
        self.box = None                   # the extent of what the current sign has drawn (world units) — for check_strip
    def P(self, pts):
        q = np.array(pts, np.float64)
        if self.box is not None:
            self.box = [min(self.box[0], q[:, 0].min()), min(self.box[1], q[:, 1].min()), max(self.box[2], q[:, 0].max()), max(self.box[3], q[:, 1].max())]
        return np.round(np.column_stack([(q[:, 0] * self.s + self.w / 2) * SS, (self.h / 2 - q[:, 1] * self.s) * SS]) * 16).astype(np.int32)
    def line(self, pts, w, close=False, v=255):
        cv2.polylines(self.a, [self.P(pts)], close, v, max(1, int(round(w * self.s * SS))), cv2.LINE_AA, 4)
        if self.box is not None: self.grow(w / 2)
    def fill(self, pts, v=255): cv2.fillPoly(self.a, [self.P(pts)], v, cv2.LINE_AA, 4)
    def grow(self, r): pass               # (the line's own width is added by check_strip)
    def arc(self, cx, cy, r, w, a0=0, a1=2 * math.pi, n=96):
        self.line([(cx + r * math.cos(a0 + (a1 - a0) * k / n), cy + r * math.sin(a0 + (a1 - a0) * k / n)) for k in range(n + 1)], w)
    def dot(self, cx, cy, r, v=255): self.fill([(cx + r * math.cos(2 * math.pi * k / 48), cy + r * math.sin(2 * math.pi * k / 48)) for k in range(48)], v)
    def tri(self, cx, cy, r, w, rot=0): self.line([(cx + r * math.sin(rot + k * 2 * math.pi / 3), cy + r * math.cos(rot + k * 2 * math.pi / 3)) for k in range(3)], w, True)
    def rays(self, cx, cy, r0, r1, n, w, a0=0, a1=2 * math.pi):
        for k in range(n):
            a = a0 + (a1 - a0) * k / (n if a1 - a0 > 6 else n - 1)
            self.line([(cx + r0 * math.cos(a), cy + r0 * math.sin(a)), (cx + r1 * math.cos(a), cy + r1 * math.sin(a))], w)
    def eye(self, cx, cy, ew, eh, w, pupil=True):
        top = [(cx - ew + 2 * ew * t, cy + eh * math.sin(math.pi * t) ** 0.85) for t in np.linspace(0, 1, 40)]
        bot = [(cx + ew - 2 * ew * t, cy - eh * math.sin(math.pi * t) ** 0.85) for t in np.linspace(0, 1, 40)]
        self.line(top + bot, w, True); self.arc(cx, cy, eh * 0.62, w)
        if pupil: self.dot(cx, cy, eh * 0.24)
    def out(self, blur=0.0):
        a = cv2.resize(self.a, (self.w, self.h), interpolation=cv2.INTER_AREA)
        return cv2.GaussianBlur(a, (0, 0), blur) if blur else a

def save(name, a): cv2.imwrite(C.MAPS + '/' + name, a); print('  ', name, a.shape[1], 'x', a.shape[0])

# =========================================================================================== THE ETCHED SIGNS
def etch():
    c = Canvas(C.MAP_W, C.MAP_H, C.MAP_S)
    X, R, W = C.STRIP_X, C.STRIP_R, 0.046
    report = []
    def sign(name, side, draw):
        """one sign of a side strip: drawn, then CHECKED — its whole ink (its line's width too) inside the strip, a clear margin both sides"""
        c.box = [9, 9, -9, -9]; draw(side * X)
        x0, y0, x1, y1 = c.box; x0 -= W / 2; x1 += W / 2; c.box = None
        lo, hi = (side * X - R, side * X + R)
        assert x0 >= lo - 1e-6 and x1 <= hi + 1e-6, f'{name}: {x0:.3f}..{x1:.3f} leaves its strip {lo:.3f}..{hi:.3f}'
        edge_in, edge_out = (C.HW, C.BODY_X) if side > 0 else (-C.BODY_X, -C.HW)
        report.append((name, round(x0 - edge_in, 3), round(edge_out - x1, 3), round(abs((x0 + x1) / 2 - side * X), 3)))
    # LEFT of the monitor: the eye-in-the-triangle · THE SUN (the one that ran off the edge + into the monitor's frame) · the chevrons
    sign('triangle', -1, lambda x: (c.tri(x, 6.17, 0.235, W), c.arc(x, 6.12, 0.060, W)))
    sign('sun', -1, lambda x: (c.arc(x, 4.75, 0.100, W), c.rays(x, 4.75, 0.148, 0.208, 8, W)))
    sign('chevrons', -1, lambda x: [c.line([(x - 0.2, 3.36 - k * 0.19), (x, 3.50 - k * 0.19), (x + 0.2, 3.36 - k * 0.19)], W) for k in range(3)])
    # RIGHT: the ring with its three roots · the hourglass · the eye with its lashes
    sign('ring', 1, lambda x: (c.arc(x, 6.22, 0.19, W), c.arc(x, 6.22, 0.085, W), c.rays(x, 6.22, 0.19, 0.30, 3, W, -math.pi * 0.72, -math.pi * 0.28)))
    sign('hourglass', 1, lambda x: (c.line([(x - 0.19, 4.98), (x + 0.19, 4.98), (x - 0.19, 4.50), (x + 0.19, 4.50)], W, True), c.dot(x, 5.14, 0.036)))
    sign('eye', 1, lambda x: (c.eye(x, 3.30, 0.205, 0.115, W), c.rays(x, 3.30, 0.20, 0.285, 5, W, math.pi * 0.30, math.pi * 0.70)))
    # the band under the monitor (the mock-up's row: it had room; unchanged but for the line's weight)
    B = 0.44; w2 = 0.060
    c.eye(0, B, 0.50, 0.24, w2); c.tri(-1.35, B - 0.04, 0.30, w2); c.arc(-2.1, B, 0.23, w2); c.dot(-2.1, B, 0.07)
    c.tri(1.35, B + 0.04, 0.30, w2, math.pi); c.arc(2.1, B, 0.23, w2); c.line([(1.87, B), (2.33, B)], w2)
    for i in range(7): c.line([(-3.62 + i * 0.14, B - 0.24), (-3.58 + i * 0.14, B + 0.22)], w2)
    # two drilled dimples where the four middle collars meet
    for sx in (-1.46, 1.46): c.dot(sx, (C.KY[0] + C.KY[1]) / 2, 0.055)
    # P2 — WORN INTO THE METAL, never printed (the owner's "weaker than I wanted"): the drawn line is the CUT; then years of hands.
    #   etch.png      the cut's depth, WORN: a slow noise makes some lengths of a stroke shallower (rubbed half away), never gone
    #   etch-lip.png  the RUBBED EDGE: a thin band just outside the cut, polished bright where thumbs ran along it (broken by the same wear)
    #   etch-dirt.png DIRT PACKED IN THE GROOVE: most of the cut's floor dark with old grime, a few clean lengths left chalky
    cut = c.out(0.9).astype(np.float32) / 255
    rng = np.random.default_rng(11)
    def slow(px, seed_k):
        n = cv2.GaussianBlur(rng.random((C.MAP_H // 8, C.MAP_W // 8)).astype(np.float32), (0, 0), px / 8)
        n = (n - n.min()) / (n.max() - n.min() + 1e-6); return cv2.resize(n, (C.MAP_W, C.MAP_H), interpolation=cv2.INTER_CUBIC)
    wear = 0.55 + 0.45 * np.clip((slow(0.10 * C.MAP_S, 1) - 0.25) / 0.5, 0, 1)            # 0.55 … 1: a stroke rubbed shallow in places
    save('etch.png', np.clip(cut * wear * 255, 0, 255).astype(np.uint8))
    ink = (cut > 0.35).astype(np.uint8)
    wide = cv2.dilate(ink, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(0.050 * C.MAP_S) | 1,) * 2))
    lip = cv2.GaussianBlur((wide - ink).astype(np.float32), (0, 0), 0.006 * C.MAP_S) * (0.45 + 0.55 * slow(0.07 * C.MAP_S, 2))
    save('etch-lip.png', np.clip(lip * 255, 0, 255).astype(np.uint8))
    dirt = np.clip((slow(0.05 * C.MAP_S, 3) - 0.18) / 0.5, 0, 1) * 0.85 + 0.15            # how much of the groove is packed with grime
    save('etch-dirt.png', np.clip(cut * dirt * 255, 0, 255).astype(np.uint8))
    # KEPT CLEAN: where a sign or the stencil sits, the rust + the flaking paint hold back (a sign lost under rust is a sign not there)
    k = Canvas(C.MAP_W, C.MAP_H, C.MAP_S)
    for side in (-1, 1): k.fill([(side * X - .34, 2.75), (side * X + .34, 2.75), (side * X + .34, 6.75), (side * X - .34, 6.75)])
    k.fill([(-3.85, B - .42), (3.75, B - .42), (3.75, B + .42), (-3.85, B + .42)])
    save('clean.png', cv2.GaussianBlur(k.out(), (0, 0), 0.16 * C.MAP_S))
    print('   THE OWNER\'S FIX — every side sign on its strip (margin to the monitor block / to the body\'s edge / off-centre, units):')
    for r in report: print('     %-10s %.3f  %.3f  %.3f' % r)
    return report

# =========================================================================================== THE WHITE STENCIL PAINT
def paint():
    im = Image.new('L', (C.MAP_W, C.MAP_H), 0); d = ImageDraw.Draw(im)
    f = None
    for path, var in ((r'C:\Windows\Fonts\bahnschrift.ttf', b'Bold Condensed'), (r'C:\Windows\Fonts\arialbd.ttf', None)):
        try:
            f = ImageFont.truetype(path, int(0.52 * C.MAP_S))
            if var: f.set_variation_by_name(var)
            break
        except Exception as e: print('   (font', path, e, ')')
    d.text((C.MAP_W / 2 + 2.62 * C.MAP_S, C.MAP_H / 2 - 0.44 * C.MAP_S), 'NS-9', font=f, fill=255, anchor='lm')
    a = np.array(im)
    n = cv2.GaussianBlur(np.random.default_rng(3).random((C.MAP_H, C.MAP_W)).astype(np.float32), (0, 0), 4.4)
    n = (n - n.min()) / (n.max() - n.min())
    save('paint.png', (a * (n > 0.30)).astype(np.uint8))

# =========================================================================================== GRIME + DRIPS (0 = clean)
def grime():
    rng = np.random.default_rng(11); S = C.MAP_S
    a = np.zeros((C.MAP_H, C.MAP_W), np.float32); nr = np.zeros_like(a)      # (nr: the drips that stay DIRT — rust never follows them)
    def drip(x, y, length, width, k, rust=True):
        """a streak that runs DOWN from (x, y): strong at its source, thinning out"""
        px, py = int(x * S + C.MAP_W / 2), int(C.MAP_H / 2 - y * S)
        L, w = int(length * S), max(2, int(width * S))
        for _ in range(int(6 + width * 60)):
            ox = int(rng.normal(0, w / 2.2)); l = int(L * rng.uniform(0.35, 1.0)); y1 = min(C.MAP_H - 1, py + l)
            if not (0 <= px + ox < C.MAP_W) or py >= y1: continue
            col = np.linspace(1, 0, y1 - py, dtype=np.float32) ** 1.6 * k * rng.uniform(0.4, 1.0)
            a[py:y1, px + ox] = np.maximum(a[py:y1, px + ox], col)
            if not rust: nr[py:y1, px + ox] = np.maximum(nr[py:y1, px + ox], col)
    screws = [(-4.1, 7.0), (4.1, 7.1), (-4.1, 0.28), (4.1, 0.0), (-4.28, -4.83), (4.28, -4.83)] + [(C.CX + sx * 3.33, C.CY + sy * 2.63) for sx in (-1, 1) for sy in (-1, 1)]
    for x, y in screws: drip(x, y - 0.12, rng.uniform(0.7, 1.9), 0.07, 0.9)
    for i in range(9): drip(-2.84 + i * 0.30, 7.30, rng.uniform(0.15, 0.45), 0.04, 0.7)          # under the vents
    drip(3.2, 7.28, 0.9, 0.10, 0.8)                                                               # under the lamp
    for x in np.arange(-3.3, 3.31, 0.22):                                                         # under the monitor block
        if rng.random() < 0.75: drip(x + rng.normal(0, 0.05), C.CY - C.HH - 0.02, rng.uniform(0.25, 1.15), 0.05, rng.uniform(0.35, 0.9), rust=False)      # P3b: DIRT only — the rust that followed these read as dark red smears under the monitor
    for x in np.arange(-4.3, 4.31, 0.3):                                                          # from the body's top edge + the band's lip
        if rng.random() < 0.5: drip(x, 7.95, rng.uniform(0.2, 0.7), 0.05, 0.5)
        if rng.random() < 0.6: drip(x, -0.34, rng.uniform(0.15, 0.5), 0.05, 0.55)
    for kx in C.KX:                                                                               # under each key's collar
        for ky in C.KY:
            for x in np.arange(kx - C.KW + 0.1, kx + C.KW, 0.2):
                if rng.random() < 0.55: drip(x, ky - C.KH - 0.01, rng.uniform(0.08, 0.30), 0.04, 0.6)
    a = cv2.GaussianBlur(a, (0, 0), 2.2, sigmaY=5)
    # (and no patch of rust at all in the strip under the monitor block: in the block's shadow, under the magenta lamp, rust there read as dark red smears)
    nr[int(C.MAP_H / 2 - 1.42 * S):int(C.MAP_H / 2 - 0.80 * S), int(C.MAP_W / 2 - 3.95 * S):int(C.MAP_W / 2 + 3.95 * S)] = 1
    save('grime-norust.png', (np.clip(cv2.GaussianBlur(nr, (0, 0), 5, sigmaY=9) * 1.6, 0, 1) * 255).astype(np.uint8))
    # blotchy stains: big soft patches, torn by a finer noise
    big = cv2.resize(cv2.GaussianBlur(rng.random((C.MAP_H // 8, C.MAP_W // 8)).astype(np.float32), (0, 0), 9), (C.MAP_W, C.MAP_H), interpolation=cv2.INTER_CUBIC)
    fine = cv2.resize(cv2.GaussianBlur(rng.random((C.MAP_H // 2, C.MAP_W // 2)).astype(np.float32), (0, 0), 3), (C.MAP_W, C.MAP_H), interpolation=cv2.INTER_CUBIC)
    big = (big - big.min()) / (big.max() - big.min()); fine = (fine - fine.min()) / (fine.max() - fine.min())
    st = np.clip((big - 0.56) * 5, 0, 1) * np.clip((fine - 0.35) * 3, 0, 1) * 0.55
    save('grime.png', (np.clip(np.maximum(a, st), 0, 1) * 255).astype(np.uint8))

# =========================================================================================== THE CRACK (the top edge, right of the vents)
CRACK = [(0.57, 8.40), (0.63, 8.16), (0.50, 7.93), (0.69, 7.70), (0.60, 7.52), (0.74, 7.33), (0.70, 7.19)]
def crack():
    c = Canvas(C.MAP_W, C.MAP_H, C.MAP_S); rng = np.random.default_rng(5)
    def jag(pts, w):
        q = []
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            for t in np.linspace(0, 1, 7)[:-1]: q.append((x0 + (x1 - x0) * t + rng.normal(0, 0.012), y0 + (y1 - y0) * t + rng.normal(0, 0.012)))
        q.append(pts[-1]); c.line(q, w)
    jag(CRACK, 0.020); jag([CRACK[2], (0.36, 7.82)], 0.012); jag([CRACK[4], (0.80, 7.47)], 0.011)                 # (a hairline with two short spurs: a thick forked line read as a cartoon crack)
    a = c.out(0.6); save('crack.png', a); save('crack-lip.png', cv2.GaussianBlur(a, (0, 0), 7))       # (the lips: the steel lifted beside the split)

# =========================================================================================== THE WALL's CARVING (a height: white = cut deep)
def wall():
    c = Canvas(C.WALL_W, C.WALL_H, C.WALL_S); F = 1.10; w = 0.24
    ex, ey = 0, 9.35 * F
    c.eye(ex, ey, 1.75 * F, 0.95 * F, w, pupil=False); c.dot(ex, ey, 0.21 * F)
    c.rays(ex, ey, 2.15 * F, 3.0 * F, 17, w); c.arc(ex, ey, 3.35 * F, w); c.arc(ex, ey, 3.65 * F, w)
    for sx in (-1, 1):
        x = sx * 4.95 * F
        c.tri(x, 5.2 * F, 0.8 * F, w); c.arc(x, 5.1 * F, 1.15 * F, w); c.tri(x, 1.6 * F, 0.75 * F, w, math.pi)
        c.arc(x, -2.2 * F, 0.7 * F, w); c.arc(x, -2.2 * F, 0.3 * F, w); c.tri(x, -6.2 * F, 0.8 * F, w)
        for k in range(5): c.line([(sx * 4.5 * F, (-8.6 - k * 0.35) * F), (sx * 5.4 * F, (-8.6 - k * 0.35) * F)], w)
        # the room the master adds left + right (short phones, desktop): one more carved column, never a real-world sign
        x2 = sx * 7.75
        if sx < 0:
            c.arc(x2, 6.4, 0.9, w); c.rays(x2, 6.4, 1.1, 1.45, 10, w); c.dot(x2, 6.4, 0.22)
            c.line([(x2 - 0.7, 3.2), (x2 + 0.7, 3.2), (x2 - 0.7, 1.4), (x2 + 0.7, 1.4)], w, True)
            c.eye(x2, -1.6, 0.95, 0.5, w)
            c.tri(x2, -5.0, 0.95, w, math.pi); c.arc(x2, -4.75, 0.3, w)
            for k in range(4): c.line([(x2 - 0.75, -7.6 - k * 0.42), (x2 + 0.75, -7.6 - k * 0.42)], w)
        else:          # (the other side is NOT its mirror)
            c.tri(x2, 7.1, 1.0, w); c.arc(x2, 6.85, 0.34, w)
            for k in range(5): c.line([(x2 - 0.8 + k * 0.4, 4.6), (x2 - 0.8 + k * 0.4, 3.2)], w)
            c.arc(x2, 0.6, 1.0, w); c.arc(x2, 0.6, 0.55, w); c.line([(x2 - 1.0, 0.6), (x2 + 1.0, 0.6)], w)
            c.line([(x2 - 0.7, -2.6), (x2, -3.9), (x2 + 0.7, -2.6)], w); c.line([(x2 - 0.7, -3.3), (x2, -4.6), (x2 + 0.7, -3.3)], w)
            c.eye(x2, -6.9, 0.9, 0.46, w); c.rays(x2, -6.9, 1.1, 1.4, 7, w, math.pi * 1.15, math.pi * 1.85)
    a = c.out(2.4).astype(np.float32) / 255
    cv2.imwrite(C.MAPS + '/wall.png', (a * 65535).astype(np.uint16)); print('   wall.png', a.shape[1], 'x', a.shape[0])
    # Blender's Python has no picture reader of its own: the two heights the wall's MESH is cut from go out as plain arrays
    np.save(C.MAPS + '/wall.npy', a.astype(np.float32))
    d = cv2.imread(C.TEX + '/stone_wall_02/stone_wall_02_disp_2k.png', -1).astype(np.float32); d = d[..., 0] if d.ndim == 3 else d
    np.save(C.MAPS + '/wall-disp.npy', cv2.resize(d / d.max(), (1024, 1024), interpolation=cv2.INTER_AREA)); print('   wall.npy  wall-disp.npy')

# =========================================================================================== THE MONITOR (the mock-up's own picture) + EMPTY
def crt():
    w, h = 1480, 1120; g = (70, 255, 140)
    F = lambda z: ImageFont.truetype(C.MOCK + '/vt323.ttf', z)
    for name, text in (('crt.png', True), ('crt-empty.png', False)):
        im = Image.new('RGB', (w, h), (0, 0, 0)); d = ImageDraw.Draw(im)
        if text:
            d.text((130, 85), 'BREACHING', font=F(320), fill=g); d.text((130, 325), 'LAYER 07', font=F(320), fill=g)
            d.rectangle((135, 665, w - 135, 795), outline=g, width=12)
            for k in range(8): d.rectangle((160 + k * 95, 690, 160 + k * 95 + 78, 770), fill=g)
            d.text((130, 850), '> DECRYPTING SIGNAL_', font=F(146), fill=(50, 215, 112))
        a = np.array(im).astype(np.float32) / 255
        gl = cv2.GaussianBlur(a, (0, 0), 9) * 0.6 + cv2.GaussianBlur(a, (0, 0), 40) * 0.5
        yy = np.arange(h)[:, None, None]; sc = 0.62 + 0.38 * (np.sin(yy * 2 * np.pi / 10) > -0.2)
        # the tube is ON either way: a faint green raster, a touch brighter in the middle (the EMPTY plate shows only this)
        xx = np.arange(w)[None, :, None]; hot = 1 - 0.45 * (((xx / w - 0.5) / 0.5) ** 2 + ((yy / h - 0.5) / 0.5) ** 2)
        v = (a * 0.95 + gl) * sc + np.array([0.004, 0.034, 0.016]) * sc * hot * (1.0 if text else 2.6)      # (EMPTY: the raster alone must say the tube is ON)
        Image.fromarray((np.clip(v, 0, 1) * 255).astype(np.uint8)).save(C.MAPS + '/' + name); print('  ', name)

if __name__ == '__main__':
    print('BREACH maps ->', C.MAPS)
    etch(); paint(); grime(); crack(); wall(); crt()
