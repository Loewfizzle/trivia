# BORDERLINE — THE SOUND SET (docs/borderline.md "THE SOUND"): the owner's picked ElevenLabs takes (his paid plan: a commercial licence) made web-sized.
#   python -P -B scripts/build-borderline-sounds.py [<source folder>]      (numpy from the user site; ffmpeg from the imageio-ffmpeg package)
# -> assets/borderline/sound/<name>.mp3 (mono, 44.1 kHz, 96 kbps, no ID3) + js/games/borderline/sfx-set.js (GENERATED: each file's length + phone level).
# The source folder (Downloads\NEON\borderline-audio) is only ever READ: raw/<id>__<take>.wav. RAW ART OFF GIT.
# THE TREATMENT is the one that made the takes he listened to (its tools/process.py): the note tuned (cents), the silent start cut (1 ms ramp), the length + its fade, wave__1 opened from
# dark to bright, the bass a phone loses turned down (at most 9 dB), one loudness through a phone's speaker (-20 dB) with a look-ahead limiter at -2 dBFS. Each file is then HELD AGAINST
# HIS TAKE: the same length, the same run of loudness, the same spectrum, or the build stops. Who is louder than whom is THE MIX's (js/games/borderline/mix.js), never a file's.
import os, sys, wave, json, re, hashlib, subprocess
import numpy as np
import imageio_ffmpeg

sys.stdout.reconfigure(encoding='utf-8')
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
SRC = ARGS[0] if ARGS else os.path.join(os.path.expanduser('~'), 'Downloads', 'NEON', 'borderline-audio')
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT, JS = os.path.join(ROOT, 'assets', 'borderline', 'sound'), os.path.join(ROOT, 'js', 'games', 'borderline', 'sfx-set.js')
FF, SR, LEVEL, CEIL = imageio_ffmpeg.get_ffmpeg_exe(), 48000, -20.0, -2.0

# THE PICKS (the owner, Dec 24)
PICKS = 'spin-whoosh 1, tick 1, lock 2, drop 1, tap 2, pulse 1, right 1, wrong 1, wave 1, capital 1, burst 2, place 1, unplace 2, lockin 2, reveal-note 1, finish 1, perfect 2'
TUNE = {'tick__1': 90, 'lock__2': -35, 'wrong__1': -70, 'capital__1': -10, 'reveal-note__1': 10}      # (cents)
OPEN, CAP = {'wave__1'}, {'tick__1': 11}      # (made to open up · dB the limiter may take from a thin click, 9 for the rest)
SECS = {x['id']: x['secs'] for x in json.load(open(os.path.join(SRC, 'picker.json'), encoding='utf-8')) if 'secs' in x} if os.path.exists(os.path.join(SRC, 'picker.json')) else {}
if not SECS:
    SECS = {m[0]: float(m[1]) for m in re.findall(r"^add\('([\w-]+)', G, '[^']*', '[^']*', ([\d.]+)", open(os.path.join(SRC, 'tools', 'sounds.py'), encoding='utf-8').read(), re.M)}

db = lambda v: 20 * np.log10(max(float(v), 1e-9))
rms = lambda x: np.sqrt(np.mean(x * x))
ramp = lambda n: 0.5 - 0.5 * np.cos(np.pi * (np.arange(n) + 0.5) / n)
def spectral(x, curve, pad=4800):
    y = np.concatenate([np.zeros(pad), x, np.zeros(pad)]); return np.fft.irfft(np.fft.rfft(y) * curve(np.fft.rfftfreq(len(y), 1 / SR)), len(y))[pad:pad + len(x)]
phone = lambda x: spectral(x, lambda f: 1 / np.sqrt(1 + (200 / np.maximum(f, 1e-3)) ** 8))
shelf = lambda x, g: spectral(x, lambda f: 10 ** (g / 20 / (1 + (f / 150) ** 4)))
def loudest(x):
    """the loudest moment (dB): its window = how long the sound really is (within 20 dB of its loudest 20 ms), 120 – 400 ms"""
    c = np.concatenate([[0], np.cumsum(x * x)]); e = np.diff(c[::960]); n = int(min(0.4, max(0.12, 0.02 * (e > e.max() * 0.01).sum())) * SR)
    x = np.concatenate([x, np.zeros(max(0, n - len(x) + 1))]); c = np.concatenate([[0], np.cumsum(x * x)]); i = np.arange(0, len(x) - n + 1, 480); return db(np.sqrt(((c[i + n] - c[i]) / n).max()))
def limit(x, c):
    """a look-ahead peak limiter (4 ms, 60 ms release)"""
    w = 192; need = np.minimum(1, c / np.maximum(np.abs(x), 1e-9)); g = np.lib.stride_tricks.sliding_window_view(np.concatenate([need, np.ones(w)]), w + 1).min(axis=1); a = np.exp(-1 / (0.06 * SR)); o = []; cur = 1.0
    for v in g.tolist(): cur = v if v < cur else v + (cur - v) * a; o.append(cur)
    k = np.hanning(w + 1); k /= k.sum(); return np.clip(x * np.minimum(np.convolve(np.pad(np.array(o), w // 2, mode='edge'), k, 'valid')[:len(x)], 1), -c, c)
decode = lambda p: np.frombuffer(subprocess.run([FF, '-loglevel', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, '<f4').astype(float)
def encode(x, p): subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '96k', '-id3v2_version', '0', '-map_metadata', '-1', p], input=x.astype('<f4').tobytes(), check=True)
def read(name):
    w = wave.open(os.path.join(SRC, 'raw', f'{name}.wav')); assert w.getframerate() == SR and w.getsampwidth() == 2, name
    x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float).reshape(-1, w.getnchannels()) / 32768; m = x.mean(axis=1); return x[:, 0] if rms(m) < 0.5 * rms(x) else m      # (two sides that cancel out: the left one)
def tune(x, cents): r = 2 ** (cents / 1200); X = np.fft.rfft(x); m = int(round(len(x) / r)); return np.fft.irfft(X[:m // 2 + 1] if m < len(x) else np.pad(X, (0, m // 2 + 1 - len(X))), m) * m / len(x)
def lead(x, t=0.1): a = np.abs(x); i = int(np.argmax(a > 0.03 * a.max())); q = a[i:i + 5760]; return i + int(np.argmax(q > t * q.max()))
def opening(x):
    """a steady chord made to open: dark + soft at the start, full at three quarters of its length"""
    W, H = 2048, 512; w = np.sqrt(np.hanning(W + 1)[:W]); y = np.zeros(len(x) + 2 * W); z = np.concatenate([np.zeros(W), x, np.zeros(W)]); f = np.fft.rfftfreq(W, 1 / SR)
    for i in range(0, len(z) - W, H): u = min(1, max(0, (i - W / 2) / len(x) / 0.75)); c = 350 * (16000 / 350) ** u; y[i:i + W] += np.fft.irfft(np.fft.rfft(z[i:i + W] * w) / np.sqrt(1 + (f / c) ** 4) * 10 ** (-9 * (1 - u) / 20), W) * w / 2
    return y[W:W + len(x)]
def make(name, secs):
    x = read(name)
    if name in TUNE: x = tune(x, TUNE[name])
    x = x[max(0, lead(x) - 48):].copy(); x[:48] *= ramp(48); a = np.abs(x); x = x[:int(len(a) - np.argmax(a[::-1] > 0.004 * a.max()))]
    n = int(secs * 1.1 * SR); k = int(0.25 * secs * SR) if len(x) > n else int(0.012 * SR); x = x[:n].copy(); x[-k:] *= 1 - ramp(k)
    if name in OPEN: x = opening(x)
    loss = loudest(x) - loudest(phone(x))
    if loss > 3: x = shelf(x, -min(9, loss))
    c = 10 ** (CEIL / 20); y = x; tot = LEVEL - loudest(phone(x))
    for _ in range(14):
        tot = min(tot, CEIL + CAP.get(name, 9) - db(np.abs(x).max())); y = limit(x * 10 ** (tot / 20), c); e = LEVEL - loudest(phone(y))
        if e < 0.2: break
        tot += e
    return y
def env(z, h=960): return np.array([db(rms(z[i:i + h])) for i in range(0, len(z) - h + 1, h)])
def alike(p, q):
    """two clips: the lengths' difference (ms), how alike their loudness runs (correlation), the mean gap between their spectra (dB, 24 bands)"""
    a, b = decode(p), decode(q); n = min(len(a), len(b)); ea, eb = env(a[:n], 480), env(b[:n], 480); f = np.fft.rfftfreq(n, 1 / SR); A, B = np.abs(np.fft.rfft(a[:n])) ** 2, np.abs(np.fft.rfft(b[:n])) ** 2; e = np.geomspace(60, 14000, 25)
    gap = [abs(10 * np.log10((A[(f >= u) & (f < v)].sum() + 1e-6) / (B[(f >= u) & (f < v)].sum() + 1e-6))) for u, v in zip(e, e[1:])]; return (len(a) - len(b)) / 48, float(np.corrcoef(np.maximum(ea, -60), np.maximum(eb, -60))[0, 1]), float(np.mean(gap))

os.makedirs(OUT, exist_ok=True); rows = []; total = 0
for i, t in [tuple(x.split()) for x in PICKS.split(', ')]:
    src = f'{i}__{t}'; path = os.path.join(OUT, f'{i}.mp3'); encode(make(src, SECS[i]), path); z = decode(path); size = os.path.getsize(path); total += size
    d = alike(path, os.path.join(SRC, 'takes', f'{src}.mp3')); ph, pk = loudest(phone(z)), db(np.abs(z).max()); rows.append(dict(name=i, dur=round(len(z) / SR, 3), phone=round(ph, 1), h=hashlib.sha1(open(path, 'rb').read()).hexdigest()[:8]))
    print(f'{i:12} take {t}  {size / 1024:5.1f} KB  {len(z) / SR:5.2f} s  phone {ph:6.1f} dB  peak {pk:5.1f} dB  · against his take: {d[0]:+.0f} ms, loudness alike {d[1]:.3f}, spectrum within {d[2]:.2f} dB')
    assert abs(d[0]) < 30 and d[1] > 0.98 and d[2] < 1, (src, d)
v = hashlib.sha1(json.dumps(rows, sort_keys=True).encode()).hexdigest()[:10]
open(JS, 'w', encoding='utf-8', newline='\n').write('\n'.join(['// BORDERLINE — THE SOUND SET (docs/borderline.md "THE SOUND"). GENERATED by scripts/build-borderline-sounds.py — never edited by hand (tests/borderline-sound.test.mjs holds it against',
    '// the files). dur = seconds · phone = its loudest moment through a phone\'s speaker, dB.', f"export const SET_V = '{v}';", 'export const SET = Object.freeze({'] + [f"  '{r['name']}': Object.freeze({{ dur: {r['dur']}, phone: {r['phone']} }})," for r in rows] + ['});', '']))
print(f'{len(rows)} files, {total / 1024:.0f} KB -> {JS}')
