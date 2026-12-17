#!/usr/bin/env python3
"""SIDEWAYS — THE DISTRICTS' ASSETS (Dec 16 — docs/sideways.md "THE DISTRICTS" → THE ASSETS).

    python -P -E scripts/build-sideways-districts.py [source folder] [--only=sky,audio]

  The source = the owner's delivery, Downloads\\NEON\\sideways-districts\\ (Grok's picks + credits.txt) — only READ. NEVER an .exr or a
  backup sky into the repo (646 MB): only the six chosen .jpg skies, CROPPED to what an upright phone shows (the horizon + up), sized like
  the game's own skies (1280 x 720, the horizon on the look's own row: 551 night / 577 day) and saved as .webp like them.

  THE SIX SKIES -> assets/sideways/sky/<district>-<look>.webp (Poly Haven + ambientCG, CC0):
        an HDRI's tonemapped JPG is 4096 x 2048 (360 x 180 degrees, the horizon at its middle row). The game shows ONE BACKDROP up the
        screen (the camera never turns): a window CROP_DEG wide, centred on the part of the sky worth looking at, from just under the
        horizon up. The desert's day sky is a plain blue one: WARMED here (a peach haze toward the horizon) — the mesas do the rest.
  THE STORM's SOUNDS -> assets/sideways/audio/rain-loop.mp3 . rain-loop-b.mp3 . thunder.mp3 . thunder-b.mp3 (MONO 96 kbps, as the game's):
        the rain loops saved PADDED (the game's way: any window of the loop's own length is seamless), the thunder BRIGHTENED in its mids
        (the delivery is bass-heavy: a phone's speaker plays nothing under ~350 Hz) — every file peak-held under -1 dB.
  js/games/sideways/district-data.js — GENERATED (never edited by hand): each sky's file + its PALETTE (the upper sky . the middle . the
        sky at the horizon — measured off the picture; the sun's + the ground's colour are the district's own, named here) + the sounds'
        numbers (seconds, the loop's window, the loudness: whole + through a phone's speaker).
"""
import sys, os, subprocess
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
ONLY = next((a[7:].split(',') for a in sys.argv[1:] if a.startswith('--only=')), None)
SRC = ARGS[0] if ARGS else r'C:\Users\benja\Downloads\NEON\sideways-districts'
SKY_OUT = os.path.join(ROOT, 'assets', 'sideways', 'sky')
AUDIO = os.path.join(ROOT, 'assets', 'sideways', 'audio')
DATA = os.path.join(ROOT, 'js', 'games', 'sideways', 'district-data.js')
W, H = 1280, 720
HORIZON = {'night': 551, 'day': 577}
CROP_DEG = 104          # the window's width on the HDRI (a wide lens: the sky reads as a SKY, its clouds at a phone's own size)
SKY_Q = 90
kb = lambda p: f'{os.path.getsize(p) / 1024:.0f} KB'
hx = lambda c: '0x' + ''.join(f'{int(round(max(0, min(255, v)))):02x}' for v in c)

# a sky: (district, look, the crop's middle across the HDRI 0 … 1, exposure, contrast, the tint a channel, sun, ground ("sea"))
#   sun    = the colour of its light on the ground / the water's glitter       sea = what lies under the deck (water · sand · the vault)
SKIES = [
    ('docks', 'night', 0.575, 0.78, 1.18, (0.88, 1.0, 1.16), 0xffa24a, 0x0f4254),
    ('docks', 'day', 0.56, 0.93, 1.22, (0.95, 1.0, 1.05), 0xfff2d8, 0x4f7688),
    ('desert', 'night', 0.30, 0.86, 1.10, (0.90, 0.98, 1.16), 0xcfe0ff, 0x3b3458),
    ('desert', 'day', 0.42, 0.98, 1.0, (1.0, 1.0, 1.0), 0xfff0c2, 0xd9a066),
    ('storm', 'night', 0.40, 1.45, 1.15, (0.90, 1.0, 1.12), 0x9fc4ff, 0x0d1826),
    ('storm', 'day', 0.50, 1.38, 0.96, (0.95, 1.0, 1.03), 0xdfe9f0, 0x3d4a52),
]


def want(k): return ONLY is None or k in ONLY


def sky():
    out_rows = {}
    os.makedirs(SKY_OUT, exist_ok=True)
    for dist, look, mid, gain, con, tint, sun, sea in SKIES:
        p = os.path.join(SRC, f'{dist}-{look}.jpg')
        im = Image.open(p).convert('RGB')
        assert im.size == (4096, 2048), f'{p}: {im.size} (a 4096 x 2048 equirectangular JPG)'
        a = np.asarray(im).astype(np.float64)
        hz = HORIZON[look]
        ws = 4096 * CROP_DEG / 360.0; s = W / ws
        x0 = int(round(mid * 4096 - ws / 2)); y0 = int(round(1024 - hz / s)); y1 = int(round(1024 + (H - hz) / s))
        cols = np.arange(x0, x0 + int(round(ws))) % 4096
        crop = a[y0:y1][:, cols]
        # the grade: exposure, a gentle contrast about the middle grey, the tint
        g = crop / 255.0 * gain
        g = (g - 0.5) * con + 0.5
        g = g * np.array(tint)[None, None, :]
        if dist == 'desert' and look == 'day':
            # WARMED IN CODE (a plain blue noon sky): a peach haze that deepens toward the horizon, the zenith a touch deeper + warmer
            rows = np.linspace(0, 1, g.shape[0])[:, None, None]                    # 0 the top … 1 the crop's foot
            up = np.clip(1 - rows * g.shape[0] / (hz / s), 0, 1)                   # 1 the top … 0 the horizon
            haze = np.array([1.0, 0.80, 0.58])[None, None, :]
            k = (1 - up) ** 1.6 * 0.62
            g = g * (1 - k) + haze * k
            g = g * (np.array([1.04, 0.99, 0.93])[None, None, :])
        g = np.clip(g, 0, 1)
        out_im = Image.fromarray((g * 255 + 0.5).astype(np.uint8)).resize((W, H), Image.LANCZOS)
        name = f'{dist}-{look}.webp'; out = os.path.join(SKY_OUT, name)
        out_im.save(out, 'WEBP', quality=SKY_Q, method=6, use_sharp_yuv=True)
        b = np.asarray(Image.open(out).convert('RGB')).astype(np.float64)
        top = b[int(hz * 0.04):int(hz * 0.2)].reshape(-1, 3).mean(axis=0)
        midc = b[int(hz * 0.5):int(hz * 0.66)].reshape(-1, 3).mean(axis=0)
        hor = b[hz - 46:hz - 8].reshape(-1, 3).mean(axis=0)
        out_rows.setdefault(dist, {})[look] = dict(file=name, horizon=hz, top=hx(top), mid=hx(midc), hor=hx(hor), sun=f'0x{sun:06x}', sea=f'0x{sea:06x}')
        print(f'  {dist}-{look}.jpg (the crop: {CROP_DEG} deg about {mid:.2f}, rows {y0} … {y1}) -> {os.path.relpath(out, ROOT)}  {W} x {H}  q {SKY_Q}  {kb(out)}  top {hx(top)} mid {hx(midc)} hor {hx(hor)}')
    return out_rows


SR = 44100


def audio():
    import imageio_ffmpeg
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    os.makedirs(AUDIO, exist_ok=True)

    def dec(name):
        r = subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-i', os.path.join(SRC, name), '-map', '0:a:0', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True)
        assert r.returncode == 0 and len(r.stdout) > 1000, f'ffmpeg could not read {name}: {r.stderr[-200:]}'
        return np.frombuffer(r.stdout, dtype=np.float32).astype(np.float64)

    def enc(a, name, kbps=96):
        out = os.path.join(AUDIO, f'{name}.mp3')
        assert np.abs(a).max() <= 1.0, f'{name}: over full scale'
        r = subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-ar', str(SR), '-map_metadata', '-1', '-id3v2_version', '0', '-write_id3v1', '0', '-fflags', '+bitexact', out],
                           input=a.astype(np.float32).tobytes(), capture_output=True)
        assert r.returncode == 0, f'ffmpeg could not write {name}: {r.stderr[-200:]}'
        return out

    def biquad(kind, fc, q=0.7071, gain_db=0.0):
        A = 10 ** (gain_db / 40); w0 = 2 * np.pi * fc / SR; al = np.sin(w0) / (2 * q); c = np.cos(w0)
        if kind == 'hs':
            b = [A * ((A + 1) + (A - 1) * c + 2 * np.sqrt(A) * al), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - 2 * np.sqrt(A) * al)]
            a = [(A + 1) - (A - 1) * c + 2 * np.sqrt(A) * al, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - 2 * np.sqrt(A) * al]
        elif kind == 'peak':
            b = [1 + al * A, -2 * c, 1 - al * A]; a = [1 + al / A, -2 * c, 1 - al / A]
        elif kind == 'lp':
            b = [(1 - c) / 2, 1 - c, (1 - c) / 2]; a = [1 + al, -2 * c, 1 - al]
        else:  # hp
            b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; a = [1 + al, -2 * c, 1 - al]
        return [x / a[0] for x in b], [x / a[0] for x in a]

    def filt(x, kind, fc, q=0.7071, gain_db=0.0):
        (b0, b1, b2), (_, a1, a2) = biquad(kind, fc, q, gain_db)
        y = np.empty_like(x); x1 = x2 = y1 = y2 = 0.0
        for i, v in enumerate(x.tolist()):
            o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
            x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o
        return y

    def loud(x):
        """the K-weighted level (BS.1770's two filters) of the loudest 100 ms, dB — the game's own measure (build-sideways-assets.py)"""
        y = filt(filt(x, 'hs', 1681.97, 0.7072, 4.0), 'hp', 38.135, 0.5003)
        n = int(0.1 * SR)
        c = np.concatenate([[0.0], np.cumsum(y ** 2)]); ms = (c[n:] - c[:-n]) / n
        return -0.691 + 10 * np.log10(ms.max() + 1e-12)
    phone = lambda x: loud(filt(filt(filt(x, 'hp', 350, 0.54), 'hp', 350, 1.31), 'lp', 9000))
    db = lambda v: 20 * np.log10(max(v, 1e-9))
    TOP = 0.89
    soft = lambda x: TOP * np.tanh(x / TOP)

    data = {}
    def keep(name, x, **more):
        out = enc(x, name)
        data[name] = {'s': round(len(x) / SR, 4), 'loud': round(float(loud(x)), 1), 'phone': round(float(phone(x)), 1), 'peak': round(db(np.abs(x).max()), 1), **more}
        print(f'  -> {os.path.relpath(out, ROOT)}  {kb(out)} . {len(x) / SR:.3f} s . loud {data[name]["loud"]:.1f} dB . on a phone {data[name]["phone"]:.1f} dB . peak {data[name]["peak"]:.1f} dB{"".join(f" . {k} {v}" for k, v in more.items())}')

    # THE RAIN: an 8.00 s seamless loop (the delivery crossfaded it) — rumble out (a phone plays none of it, a headphone would hear a
    # drone under the engine), then PADDED: [its last PAD s] + the loop + [its first PAD s]
    PAD = 0.15
    for name in ('rain-loop', 'rain-loop-b'):
        a = dec(f'{name}.wav'); n = len(a)
        step = np.median(np.abs(np.diff(a))); jump = abs(a[0] - a[-1])
        assert jump <= 12 * step + 1e-3, f'{name}: a click at the loop point (jump {jump:.4f}, a typical step {step:.4f})'
        # (filtered as a LOOP: three laps through the filter, the middle one kept — the seam stays seamless)
        y = filt(np.concatenate([a, a, a]), 'hp', 160, 0.7071)[n:2 * n]
        y = soft(y * (0.84 / np.abs(y).max()))
        pad = int(PAD * SR)
        keep(name, np.concatenate([y[-pad:], y, y[:pad]]), loop=round(n / SR, 6), at=PAD)
    # THE THUNDER: bass-heavy as delivered — its mids BRIGHTENED so it reads on an iPhone speaker (a wide +7 dB bell at 900 Hz, a +4 dB
    # shelf from 2.4 kHz, the sub under 45 Hz out), the peaks rounded by the game's soft limiter
    for name in ('thunder', 'thunder-b'):
        a = dec(f'{name}.wav')
        before = phone(a) - loud(a)
        y = filt(filt(filt(a, 'hp', 45, 0.7071), 'peak', 900, 0.6, 7.0), 'hs', 2400, 0.7071, 4.0)
        y = soft(y * (1.25 / np.abs(y).max()))
        n = len(y); fo = int(0.25 * SR); y[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
        keep(name, y)
        print(f'     (a phone hears {before:+.1f} dB of it as delivered, {data[name]["phone"] - data[name]["loud"]:+.1f} dB now)')
    return data


def write_data(S, A):
    L = ['// SIDEWAYS — THE DISTRICTS\' NUMBERS: GENERATED by scripts/build-sideways-districts.py (never edited by hand — docs/sideways.md',
         '// "THE DISTRICTS" → THE ASSETS). A sky (assets/sideways/sky/, 1280 × 720 like the game\'s own): its file, its horizon row and its PALETTE —',
         '// top · mid · hor measured off the picture; `sun` (its light on the ground) + `sea` (what lies under the deck) are the district\'s own.',
         '// A sound (assets/sideways/audio/, MONO): `s` seconds · `loop` + `at` a loop\'s window (the file is the loop PADDED) · `loud` the K-weighted',
         '// level of its loudest 100 ms (dB) · `phone` the same through a phone\'s speaker · `peak` (dB).',
         'export const DISTRICT_REV = 1;',
         'export const DISTRICT_SKY = Object.freeze({']
    for dist in ('docks', 'desert', 'storm'):
        L.append(f'  {dist}: Object.freeze({{')
        for look in ('night', 'day'):
            r = S[dist][look]
            L.append(f"    {look}: Object.freeze({{ file: '{r['file']}', horizon: {r['horizon']}, top: {r['top']}, mid: {r['mid']}, hor: {r['hor']}, sun: {r['sun']}, sea: {r['sea']} }}),")
        L.append('  }),')
    L.append('});')
    L.append('export const DISTRICT_SOUND = Object.freeze({')
    for name, d in A.items():
        L.append(f"  '{name}': Object.freeze({{ {', '.join(f'{k}: {v}' for k, v in d.items())} }}),")
    L.append('});')
    with open(DATA, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(L) + '\n')
    print(f'  -> {os.path.relpath(DATA, ROOT)}')


if __name__ == '__main__':
    assert ONLY is None, 'district-data.js is written from BOTH steps: run the script whole'
    print('THE SIX SKIES'); S = sky()
    print('THE STORM\'S SOUNDS'); A = audio()
    write_data(S, A)
    sk = sum(os.path.getsize(os.path.join(SKY_OUT, S[d][l]['file'])) for d in S for l in S[d])
    au = sum(os.path.getsize(os.path.join(AUDIO, f'{n}.mp3')) for n in A)
    print(f'the six skies: {sk / 1024:.0f} KB (a look downloads its three) . the four sounds: {au / 1024:.0f} KB (a run fetches two, from the desert on)')
