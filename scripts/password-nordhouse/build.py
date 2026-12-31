# THE PASSWORD — NORDHOUSE, the second day look (the owner, Dec 30: "Perfect" — docs/password.md "NORDHOUSE"). ITS OWN builder: it writes only its own folders + its own table, never a file of the
# night or of the Japanese morning (pack.py, build-pw-bed.py, build-pw-sounds.py rebuild THEIR live files: never run for this look).
#   node scripts/password-nordhouse/letters.mjs "<browser>" "<pack>/font/national-park-latin-800-normal.woff2" "<work folder>"
#   python -P -E scripts/password-nordhouse/build.py "<pack: the four zips in one folder>" "<work folder>"      (numpy + PIL from the user site; ffmpeg from the imageio-ffmpeg package)
# -> assets/password-nordhouse/*.webp · audio/sfx/password-nordhouse/*.mp3 (no ID3) · js/games/password/nordhouse-set.js (GENERATED)
# RAW ART OFF GIT: the pack stays in Downloads. board-cover.png + preview/board.webp have practice letters baked in: only the WOOD is cut out of the first one here.
import os, sys, json, subprocess
import numpy as np
from PIL import Image, ImageChops, ImageFilter
import imageio_ffmpeg

sys.stdout.reconfigure(encoding='utf-8')
PACK, WORK = sys.argv[1], sys.argv[2]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
ART, SND = os.path.join(ROOT, 'assets', 'password-nordhouse'), os.path.join(ROOT, 'audio', 'sfx', 'password-nordhouse')
JS = os.path.join(ROOT, 'js', 'games', 'password', 'nordhouse-set.js')
for d in (ART, SND):
    os.makedirs(d, exist_ok=True)
    for f in os.listdir(d): os.remove(os.path.join(d, f))
src = lambda f: Image.open(os.path.join(PACK, 'src', f))
size = {}
def put(im, name, q, **k):
    p = os.path.join(ART, f'{name}.webp'); im.save(p, 'WEBP', quality=q, method=6, **k); size[f'{name}.webp'] = os.path.getsize(p); print(f'{name:12} {im.width} x {im.height}  {size[name + ".webp"] / 1024:6.1f} KB')
def both(im, name, q, q2, **k):
    put(im, name, q, **k); put(im.resize((round(im.width * 2 / 3), round(im.height * 2 / 3)), Image.LANCZOS), f'{name}-2x', q2, **k)

# ---- the two paintings (1290 x 2796 = 430 x 932 pt at 3x), their 2x tier, a tiny blurred copy (a wide screen's sides: as the other pictures')
for name, f, q, q2 in (('beach', 'beach-clean.png', 84, 82), ('woods', 'woods-final.png', 80, 78)):
    im = src(f).convert('RGB'); assert im.size == (1290, 2796); both(im, name, q, q2)
    t = im.resize((72, 156), Image.LANCZOS).filter(ImageFilter.GaussianBlur(3)); put(Image.fromarray((np.asarray(t) * 0.8).astype('uint8')), f'{name}-blur', 70)
# ---- the pieces over the beach: one wave (drawn 1144 x 630 there), the driftwood (its own size)
w = src('wave.webp').convert('RGBA'); put(w, 'wave', 80, alpha_quality=80); put(w.resize((620, round(620 * w.height / w.width)), Image.LANCZOS), 'wave-2x', 74, alpha_quality=70)
both(src('log.webp').convert('RGBA'), 'log', 84, 80, alpha_quality=90)

# ---- THE TRAIL SIGN: 720 x 120 at (285, 480), its soft shadow with it
SIGN, PADX, UP, DOWN, SK = (285, 480, 720, 120), 30, 15, 45, 0x77 / 255
s = src('sign.png').convert('RGBA').resize(SIGN[2:], Image.LANCZOS); W, H = SIGN[2] + 2 * PADX, SIGN[3] + UP + DOWN
a = Image.new('L', (W, H)); a.paste(s.getchannel('A'), (PADX, UP + 8)); sh = Image.new('RGBA', (W, H)); sh.putalpha(a.filter(ImageFilter.GaussianBlur(10)).point(lambda v: round(v * SK)))
sh.alpha_composite(s, (PADX, UP)); both(sh, 'sign', 90, 86, alpha_quality=95)
signBox = [SIGN[0] - PADX, SIGN[1] - UP, W, H]

# ---- THE WOODEN FRAME: only the wood of board-cover.png (its dark outline round it); the inside + the shadow outside are the game's
FX, FY, FR, FB, IN = 157, 593, 1132, 1745, (193, 630, 1097, 1707)
c = np.asarray(src('board-cover.png').convert('RGBA')).astype(float)[FY:FB, FX:FR].copy()
c[..., 3] = np.clip((c[..., 3] - 110) / 145, 0, 1) * 255                        # (what lies outside the outline is a shadow: gone)
c[IN[1] - FY:IN[3] - FY, IN[0] - FX:IN[2] - FX] = 0
both(Image.fromarray(c.astype('uint8'), 'RGBA'), 'frame', 86, 82, alpha_quality=95)

# ---- THE END's inside: dark wood #2B1C12, a faint grain along it (made here: long, slow lines that wander a little, a few darker pores)
rng = np.random.default_rng(20261230)
def smooth(n, k): v = np.interp(np.linspace(0, k, n), np.arange(k + 1), rng.normal(size=k + 1)); return v
def grain(w, h):
    y, x = np.mgrid[0:h, 0:w].astype(float)
    warp = np.asarray(Image.fromarray(rng.normal(size=(9, 7)).astype('float32')).resize((w, h), Image.BICUBIC)) * 13
    g = np.zeros((h, w))
    for amp, k in ((1.0, h // 26), (0.8, h // 9), (0.55, h // 4)):
        line = smooth(h * 2, k * 2); g += amp * np.interp((y + warp + h / 2).ravel(), np.arange(h * 2), line).reshape(h, w)
    pore = np.asarray(Image.fromarray(rng.normal(size=(h, w // 60)).astype('float32')).resize((w, h), Image.BICUBIC)); g -= np.clip(pore - 1.1, 0, 2) * 1.2
    return g / g.std()
IW, IH = IN[2] - IN[0], IN[3] - IN[1]
wood = np.array([0x2B, 0x1C, 0x12])[None, None] * (1 + 0.085 * np.clip(grain(IW, IH), -2.6, 2.6)[..., None])
put(Image.fromarray(wood.clip(0, 255).round().astype('uint8')).resize((IW * 2 // 3, IH * 2 // 3), Image.LANCZOS), 'wood', 88)

# ---- WELCOME IN / LOCKED OUT, carved as the sign's words are (the pack's tools/board.py: the same numbers), transparent round the letters
off = ImageChops.offset; F = lambda im: np.asarray(im).astype(float) / 255
def carve(f):
    m = Image.open(os.path.join(WORK, f)).convert('L'); M = F(m); g = lambda im, r: F(im.filter(ImageFilter.GaussianBlur(r)))
    gr = grain(m.width, m.height) * 0.16
    cream = np.array([246, 227, 180.])[None, None] * (1 + np.clip(gr, -.55, .35)[..., None] * .34)
    inner = np.clip(1 - g(off(m, 9, 11), 4), 0, 1); S = [(round(5 * t / 6), round(6 * t / 6)) for t in range(1, 7)]; wall = np.clip(M - np.minimum.reduce([F(off(m, *s)) for s in S]), 0, 1); lip = np.clip(np.maximum.reduce([F(off(m, *s)) for s in S[:5]]) - M, 0, 1) * .22;   # (every step on the way, not the last alone: else the inner corners are nicked)
    dark = np.clip(g(off(m, -3, -4), 3) - M, 0, 1) * .10
    fill = cream * (1 - inner[..., None] * .7); fill = fill * (1 - wall[..., None]) + np.array([42, 24, 14.]) * wall[..., None]
    out = np.maximum(lip, dark); col = np.where((lip >= dark)[..., None], np.array([196, 150, 108.]), 0.)
    A = M + out * (1 - M); C = (fill * M[..., None] + col * (out * (1 - M))[..., None]) / np.maximum(A, 1e-6)[..., None]
    return Image.fromarray(np.dstack([C.clip(0, 255), A * 255]).round().astype('uint8'), 'RGBA'), m.getbbox()
(hi, bi), (ho, bo) = carve('let-in.png'), carve('let-out.png')
top, bot, wide = min(bi[1], bo[1]), max(bi[3], bo[3]), max(bi[2] - bi[0], bo[2] - bo[0]); PADH = 14; CAP = bi[3] - bi[1]
HEAD_W = 790; k = HEAD_W / wide                                                 # (the widest line, picture px: the inside is 904 wide)
rows = []
for im, bx in ((hi, bi), (ho, bo)):
    cx = (bx[0] + bx[2]) / 2; q = im.crop((round(cx - wide / 2) - PADH, top - PADH, round(cx + wide / 2) + PADH, bot + PADH)); rows.append(q.resize((round(q.width * k), round(q.height * k)), Image.LANCZOS))
hs = Image.new('RGBA', (rows[0].width, rows[0].height * 2)); [hs.paste(r, (0, i * rows[0].height)) for i, r in enumerate(rows)]; put(hs, 'heads', 76, alpha_quality=85)
print('letters', bi, bo, f'capitals {CAP * k:.1f} px = {CAP * k / 1290 * 402:.1f} pt at 402')

# ---- THE SOUNDS. Levels by the phone meter (a 200 Hz 4th-order high-pass, 100-ms windows): build-pw-bed.py's + build-pw-sounds.py's own
SR, PAD = 44100, 0.25
FF = imageio_ffmpeg.get_ffmpeg_exe()
def read(n): return np.frombuffer(subprocess.run([FF, '-loglevel', 'error', '-i', os.path.join(PACK, 'sounds', f'{n}.wav'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], check=True, capture_output=True).stdout, '<f4').astype(float)
def phone(x): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / np.sqrt(1 + (200 / np.maximum(f, 1e-3)) ** 8), len(x))
def windows(x): n, h = int(.1 * SR), int(.005 * SR); c = np.concatenate([[0], np.cumsum(x * x)]); return 10 * np.log10(np.maximum((c[n:] - c[:-n])[::h] / n, 1e-14))
def encode(x, n, kbps): p = os.path.join(SND, f'{n}.mp3'); subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-id3v2_version', '0', '-map_metadata', '-1', p], input=x.astype('<f4').tobytes(), check=True); return os.path.getsize(p)
bed, takes = {}, {}
for n, target, how, loop in (('waves', -38.8, 'median', True), ('campfire', -26.9, 'loudest', True), ('owl', -25.2, 'loudest', False)):
    x = read(n); one = x[SR:-SR] if loop else x                                 # (a master has 1 s of its own loop again before and after it: the closed loop lies between)
    if loop: L = len(one); d = x[:SR] - x[L:L + SR]; print(f'{n}: the spare second against the loop {20 * np.log10(np.abs(d).max() / np.abs(x).max() + 1e-9):.0f} dB')
    w = windows(phone(one)); g = 10 ** ((target - (np.median(w) if how == 'median' else w.max())) / 20); assert np.abs(x * g).max() < .95, n
    p = int(PAD * SR); y = x[SR - p:len(x) - SR + p] * g if loop else one * g; w = windows(phone(one * g))
    bed[n] = {'at': PAD if loop else 0, 'len': round(len(one) / SR, 5), 'loop': loop, 'median': round(float(np.median(w)), 1), 'top': round(float(w.max()), 1), 'bytes': encode(y, n, 80)}
for n, target in (('one', -23.), ('win', -21.), ('out', -32.)):
    x = read(f'nh-{n}'); pk = np.abs(x).max(); a = max(0, int(np.argmax(np.abs(x) > pk * 10 ** -1.5)) - int(.002 * SR)); b = min(len(x), len(x) - int(np.argmax(np.abs(x[::-1]) > pk * 10 ** -2.5)) + int(.04 * SR))
    x = x[a:b].copy(); m = int(.04 * SR); x[-m:] *= .5 * (1 + np.cos(np.pi * np.arange(m) / m)); m = int(.0015 * SR); x[:m] *= np.linspace(0, 1, m)
    x *= 10 ** ((target - windows(phone(x)).max()) / 20); assert np.abs(x).max() < .89, f'{n}: over its ceiling'
    takes[n] = {'dur': round(len(x) / SR, 3), 'phone': round(float(windows(phone(x)).max()), 1), 'bytes': encode(x, n, 96)}
for k_, v in {**bed, **takes}.items(): print(k_, v)
print(f"the background {sum(v['bytes'] for v in bed.values()) / 1000:.0f} KB")

# ---- the table
fz = lambda o: 'Object.freeze(' + json.dumps(o) + ')'
board = {'cols': [215, 390, 565, 740, 915], 'rows': [655, 829, 1003, 1177, 1351, 1525], 'w': 156, 'h': 156, 'frame': [163, 599, 1127, 1739], 'foot': 1739, 'plaque': 480}
u = lambda n: f"\"src\": u('{n}.webp'), \"src2\": u('{n}-2x.webp')"
pic = lambda n, tag, extra='': '  %s: Object.freeze({%s, "tag": %s, %s, "blur": u(\'%s-blur.webp\')%s}),' % ("'front-day'" if n == 'beach' else "'back-day'", json.dumps(board)[1:-1], json.dumps(tag), u(n), n, extra)
parts = (', "parts": Object.freeze([Object.freeze({"k": "wave", "box": [-34, 1530, 1144, 630], %s}), Object.freeze({"k": "log", "box": [730, 1740, 560, 560], %s})])' % (u('wave'), u('log'))
         + ', "sun": Object.freeze({"clip": [0, 0, 700, 623], "box": [-96, 232, 600, 600], "down": 250})')
out = ['// THE PASSWORD — NORDHOUSE, the second day look: its pictures + its sounds. GENERATED by scripts/password-nordhouse/build.py — never edited by hand (docs/password.md "NORDHOUSE"). The numbers are',
       '// picture px (1290 x 2796 = 430 x 932 pt at 3x), as in art.js: the board, its slots + the keys lie exactly where the Japanese morning has them. FILES = every picture\'s bytes.',
       "const u = f => new URL(`../../../assets/password-nordhouse/${f}`, import.meta.url).href;",
       'export const NH_PICS = Object.freeze({', pic('beach', [1826, 1909, 357, 933], parts), pic('woods', [1826, 1909, 335, 955]), '});',
       f'export const NH_SIGN = Object.freeze({{"box": {signBox}, "plank": {list(SIGN)}, {u("sign")}}});',
       f'export const NH_FRAME = Object.freeze({{"box": {[FX, FY, FR - FX, FB - FY]}, "inside": {[IN[0], IN[1], IW, IH]}, {u("frame")}, "wood": u(\'wood.webp\')}});',
       f'export const NH_HEADS = Object.freeze({{"src": u(\'heads.webp\'), "w": {hs.width}, "h": {rows[0].height}, "cap": {CAP * k:.1f}}});',
       'export const NH_FILES = Object.freeze({', *[f"  '{n}': {b}," for n, b in sorted(size.items())], '});',
       '// at + len = the loop inside the file (s) · median / top = its 100-ms levels through a phone speaker (dB)', 'export const NH_BED = Object.freeze({', *[f'  {n}: {fz(v)},' for n, v in bed.items()], '});',
       'export const NH_TAKES = Object.freeze({', *[f'  {n}: {fz(v)},' for n, v in takes.items()], '});', '']
open(JS, 'w', encoding='utf-8', newline='\n').write('\n'.join(out))
