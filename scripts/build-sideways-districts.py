#!/usr/bin/env python3
"""SIDEWAYS — THE WEATHER ZONES' ASSETS (Dec 17 — docs/sideways.md "THE WEATHER ZONES" → THE ASSETS; THE DISTRICTS' script, Dec 16).

    python -P -E scripts/build-sideways-districts.py [source folder] [--only=sky,audio]

  THE SIX SKIES -> assets/sideways/sky/<zone>-<look>.webp, 1280 x 720, the horizon on the look's own row (551 night / 576 day): by night the owner's
        painted ones (U8: sideways_starry.py, each with its -flow.webp), by day his paintings (U7: PAINTED below) + their -melt. The sources are only READ.
  THE STORM's SOUNDS (U4: Downloads\\NEON\\sideways-sounds-v2\\, made with ElevenLabs on the owner's paid plan) ->
        assets/sideways/audio/rain-loop.mp3 . thunder.mp3 (MONO 96 kbps, as the game's): the rain loop saved PADDED (the game's way: any
        window of the loop's own length is seamless), the thunder a little BRIGHTENED in its mids (a phone's speaker plays nothing under
        ~350 Hz) — every file peak-held under -1 dB. SOUND_REV (build-sideways-assets.py) versions them, DISTRICT_REV only the skies.
  js/games/sideways/district-data.js — GENERATED (never edited by hand): each sky's file + its PALETTE (the upper sky . the middle . the
        sky at the horizon — measured off the picture; the sun's + the ground's colour are the district's own, named here) + the sounds'
        numbers (seconds, the loop's window, the loudness: whole + through a phone's speaker).
"""
import sys, os, subprocess
import numpy as np
from PIL import Image
import importlib.util as _ilu
_s = _ilu.spec_from_file_location('starry', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sideways_starry.py')); starry = _ilu.module_from_spec(_s); _s.loader.exec_module(starry)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
ONLY = next((a[7:].split(',') for a in sys.argv[1:] if a.startswith('--only=')), None)
SRC = ARGS[0] if ARGS else r'C:\Users\benja\Downloads\NEON\sideways-districts'
SKY_OUT = os.path.join(ROOT, 'assets', 'sideways', 'sky')
AUDIO = os.path.join(ROOT, 'assets', 'sideways', 'audio')
DATA = os.path.join(ROOT, 'js', 'games', 'sideways', 'district-data.js')
W, H = 1280, 720
HORIZON = {'night': 551, 'day': 576}
SKY_Q = 90
kb = lambda p: f'{os.path.getsize(p) / 1024:.0f} KB'
hx = lambda c: '0x' + ''.join(f'{int(round(max(0, min(255, v)))):02x}' for v in c)

# U8 - STARRY NIGHT: by night the three zones are painted skies too (sideways_starry.py). (zone, the painting, top, mid, hor = the haze at the horizon,
#   sun = the light on the ground + the water's glitter, sea = what lies under the deck: the fog bank's own dark . the snowfield . the storm's water)
NIGHT = [
    ('fog', 'starry-fog', 0x2a1668, 0x7a44b0, 0xb0609c, 0xffc0e0, 0x3e1f78),
    ('snow', 'starry-snow', 0x0c2350, 0x2f68a8, 0x6fa0d4, 0xe8f8ff, 0x4a82c8),
    ('storm', 'starry-storm', 0x060a1c, 0x163058, 0x3f8aac, 0x9fe8ff, 0x0a1c3a),
]
# U7 - THE SUNSET goes on: by day the three zones are the owner's paintings (2560 x 1440, halved; the rows under the horizon are a marker colour, never
# seen: mirrored from above). (zone, file, haze at the horizon, the light on the ground, what lies under the deck)
SUNSET = os.path.join(os.path.expanduser('~'), 'Downloads', 'grok', 'sideways')
PAINTED = [
    ('fog', 'sky/sunset/sunset-3-fog.png', 0xe8a890, 0xffd9a0, 0xf2b8a0),
    ('snow', 'sky/sunset/sunset-4-snow.png', 0xd9a0cf, 0xffd0e4, 0xb9b0ea),
    ('storm', 'look-pass/storm-fixed.png', 0x7a3a5c, 0xff7a4a, 0x26284a),
]
ZONES = ('fog', 'snow', 'storm')


def want(k): return ONLY is None or k in ONLY


def sky():
    out_rows = {}
    os.makedirs(SKY_OUT, exist_ok=True)
    for dist, src, top, midc, hor, sun, sea in NIGHT:
        name = f'{dist}-night.webp'; out = os.path.join(SKY_OUT, name); starry.night(src, out)
        out_rows.setdefault(dist, {})['night'] = dict(file=name, horizon=HORIZON['night'], **{k: f'0x{c:06x}' for k, c in zip(('top', 'mid', 'hor', 'sun', 'sea'), (top, midc, hor, sun, sea))})
        print(f'  {src} -> {os.path.relpath(out, ROOT)}  {kb(out)}')
    for dist, src, hor, sun, sea in PAINTED:
        im = Image.open(os.path.join(SUNSET, *src.split('/'))).convert('RGB'); hz = HORIZON['day']
        assert im.size == (W * 2, H * 2), f'{src}: {im.size}'
        a = np.asarray(im.resize((W, H), Image.LANCZOS)).copy(); a[hz:] = a[hz - 1:hz - 1 - (H - hz):-1]
        name = f'{dist}-day.webp'; out = os.path.join(SKY_OUT, name); starry.melt(f'melt-{dist}', out)
        Image.fromarray(a).save(out, 'WEBP', quality=SKY_Q, method=6, use_sharp_yuv=True)
        b = np.asarray(Image.open(out).convert('RGB')).astype(np.float64)
        top = b[int(hz * 0.04):int(hz * 0.2)].reshape(-1, 3).mean(axis=0); midc = b[int(hz * 0.5):int(hz * 0.66)].reshape(-1, 3).mean(axis=0)
        out_rows.setdefault(dist, {})['day'] = dict(file=name, horizon=hz, top=hx(top), mid=hx(midc), hor=f'0x{hor:06x}', sun=f'0x{sun:06x}', sea=f'0x{sea:06x}')
        print(f'  {src} -> {os.path.relpath(out, ROOT)}  {kb(out)}  top {hx(top)} mid {hx(midc)}')
    return out_rows


SR = 44100
TAKES = r'C:\Users\benja\Downloads\NEON\sideways-sounds-v2'
RAIN, THUNDER = os.path.join(TAKES, 'loops', 'rain-loop_3.wav'), os.path.join(TAKES, 'takes', 'thunder_2.mp3')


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

    def to_loud(x, target, soften):
        """gain to the target loudness, the peaks held by the soft limiter (the gain is searched: the limiter takes some back)"""
        lo, hi = -30.0, 40.0
        for _ in range(18):
            g = (lo + hi) / 2
            if loud(soften(x * 10 ** (g / 20))) < target: lo = g
            else: hi = g
        return soften(x * 10 ** ((lo + hi) / 2 / 20))

    # THE RAIN: an 8.00 s loop, seamless as made — rumble out (a phone plays none of it, a headphone would hear a drone under the
    # engine), then PADDED: [its last PAD s] + the loop + [its first PAD s]
    PAD = 0.15
    a = dec(RAIN); n = len(a)
    step = np.median(np.abs(np.diff(a))); jump = abs(a[0] - a[-1])
    assert jump <= 12 * step + 1e-3, f'{RAIN}: a click at the loop point (jump {jump:.4f}, a typical step {step:.4f})'
    # (filtered as a LOOP: three laps through the filter, the middle one kept — the seam stays seamless)
    y = to_loud(filt(np.concatenate([a, a, a]), 'hp', 160, 0.7071)[n:2 * n], -14.1, soft)
    pad = int(PAD * SR)
    keep('rain-loop', np.concatenate([y[-pad:], y, y[:pad]]), loop=round(n / SR, 6), at=PAD)
    # THE THUNDER: its mids a little BRIGHTENED so it reads on an iPhone speaker (a wide +4 dB bell at 900 Hz, the sub under 45 Hz out),
    # the peaks rounded by the game's soft limiter; the tail cut where it has fallen 45 dB, a short fade
    a = dec(THUNDER); before = phone(a) - loud(a)
    y = to_loud(filt(filt(a, 'hp', 45, 0.7071), 'peak', 900, 0.6, 4.0), -11.0, soft)
    w = int(0.05 * SR); env = np.convolve(np.abs(y), np.ones(w) / w, mode='same')
    y = y[:min(len(y), int(np.nonzero(env > np.abs(y).max() * 10 ** (-45 / 20))[0][-1]) + w)]
    fo = int(0.25 * SR); y[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
    keep('thunder', y)
    print(f'     (a phone hears {before:+.1f} dB of it as delivered, {data["thunder"]["phone"] - data["thunder"]["loud"]:+.1f} dB now)')
    return data


def write_data(S, A):
    L = ['// SIDEWAYS — THE WEATHER ZONES\' NUMBERS: GENERATED by scripts/build-sideways-districts.py (never edited by hand — docs/sideways.md',
         '// "THE WEATHER ZONES" → THE ASSETS). A sky (assets/sideways/sky/, 1280 × 720 like the game\'s own): its file, its horizon row and its PALETTE —',
         '// top · mid · hor (the haze) + `sun` (its light on the ground) + `sea` (what lies under the deck) are the zone\'s own.',
         '// A sound (assets/sideways/audio/, MONO): `s` seconds · `loop` + `at` a loop\'s window (the file is the loop PADDED) · `loud` the K-weighted',
         '// level of its loudest 100 ms (dB) · `phone` the same through a phone\'s speaker · `peak` (dB).',
         'export const DISTRICT_REV = 4;',
         'export const DISTRICT_SKY = Object.freeze({']
    for dist in ZONES:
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
    print(f'the six skies: {sk / 1024:.0f} KB (a look downloads its three) . the two sounds of the storm: {au / 1024:.0f} KB (fetched behind a run)')
