# BREACH — THE SOUND SET (P3 — docs/breach.md "THE SOUND"): the owner's ElevenLabs set (his paid Starter plan: a commercial licence) made
# web-sized + levelled into ONE MIX.
#   python -P -E scripts/build-breach-sounds.py [<source folder>]     (numpy from the user site; ffmpeg from the imageio-ffmpeg package)
# -> assets/breach/sound/<name>.mp3 (mono, 44.1 kHz, 96 kbps the two beds / 112 kbps the moments, no ID3) + js/games/breach/sfx-set.js
#    (GENERATED: each file's address, its MIX GAIN, its loop window + its phone-speaker level at that gain — never edited by hand).
# The WAVs stay outside the repo (RAW ART OFF GIT). typing.wav is DROPPED (the owner: no keyboard in the picture — the win types with K1).
#
# THE MIX (one table, MIX below): every file is normalised (peak -1 dBFS, the bits used well) and the GAIN puts it at its place in the mix:
#   the BEDS by their whole-file RMS — the room hum at -20 dB (the owner heard it there on his iPhone's speaker and it sounded right),
#   the deep drone at its deepest (LAYER 13; the game plays it 8 / 4 / 0 dB under that from LAYER 07 / 10 / 13 — sfx.js#DRONE);
#   the MOMENTS by their loudest 400 ms through a PHONE SPEAKER (a 200 Hz high-pass, 4th order — an iPhone's speaker plays almost nothing
#   under it): clearly on top of the beds, about the key tones' own level. A moment's gain is BAKED into its file through a look-ahead
#   PEAK LIMITER (5 ms ahead, 80 ms release): its loudness where the mix wants it, its sharpest peaks held at -1 dBFS (a crackle's
#   transients would otherwise clip the phone's output) — its runtime gain is then 1.
# THE PHONE CHECK: every file's loudest 400 ms through that high-pass, at its mix gain, is written into sfx-set.js (`phone`, dB) —
#   tests/breach-sound.test.mjs holds every one audible (>= -40 dB) and every moment well over the beds.
# THE FIXES the delivery's notes asked for: crt-on's 6-12 kHz whine tamed (-14 dB there: never piercing) · eye-opens-v2 a short fade-out
#   at its end (it ground on to the file's last sample) · the two beds LOOP with no seam: each is padded with its own wrap (the last 0.25 s
#   before it, the first 0.25 s after it), so ANY window one loop long inside the file is seamless — whatever delay a decoder adds.
import os, sys, wave, json, hashlib, subprocess
import numpy as np
import imageio_ffmpeg

sys.stdout.reconfigure(encoding='utf-8')
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.expanduser('~'), 'Downloads', 'grok', 'breach', 'sounds')
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'assets', 'breach', 'sound')
JS = os.path.join(ROOT, 'js', 'games', 'breach', 'sfx-set.js')
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SR, OUT_SR, PAD = 48000, 44100, 0.25

#        name              source file              kind       target dB   kbps
MIX = [('room-hum',       'room-hum.wav',          'bed',     -20.0,      96),    # ROUND 1 (the owner's ear, Dec 18 3:20 pm)
       ('deep-drone',     'deep-drone-v2.wav',     'bed',     -26.0,      96),
       ('crt-on',         'crt-on.wav',            'moment',  -19.0,      112),
       ('layer-clear',    'layer-clear.wav',       'moment',  -15.0,      112),
       ('access-denied',  'access-denied.wav',     'moment',  -13.0,      112),
       ('power-down',     'power-down.wav',        'moment',  -16.0,      112),
       ('access-granted', 'access-granted-v2.wav', 'moment',  -11.0,      112),
       ('data-load',      'data-load.wav',         'moment',  -21.0,      112),
       ('sparks',         'sparks.wav',            'moment',  -20.0,      112),    # (wired for P3b's room)
       ('eye-opens',      'eye-opens-v2.wav',      'moment',  -14.0,      112)]    # (wired for P3b's eye)
LOOP = {'room-hum', 'deep-drone'}

def read(f):
    w = wave.open(os.path.join(SRC, f)); n, ch, sw, sr = w.getnframes(), w.getnchannels(), w.getsampwidth(), w.getframerate()
    assert sw == 2 and sr == SR, f'{f}: 16-bit 48 kHz expected'
    x = np.frombuffer(w.readframes(n), dtype='<i2').astype(np.float64).reshape(-1, ch) / 32768.0
    return x.mean(axis=1)                                         # mono: (L + R) / 2

def spectral(x, gain_of_f):
    """a zero-phase filter, offline: the spectrum times a gain curve"""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * gain_of_f(f), len(x))

def phone(x):
    """THE PHONE SPEAKER: a 4th-order Butterworth high-pass at 200 Hz (its magnitude), zero phase"""
    return spectral(x, lambda f: 1 / np.sqrt(1 + (200 / np.maximum(f, 1e-3)) ** 8))

def db(v): return 20 * np.log10(max(v, 1e-12))
def rms(x): return float(np.sqrt(np.mean(x * x)))
def loudest(x, win=0.4, hop=0.1):
    """the loudest 400 ms (RMS, dB)"""
    n, h = int(win * SR), int(hop * SR)
    if len(x) <= n: return db(rms(x))
    return max(db(rms(x[i:i + n])) for i in range(0, len(x) - n, h))

def tame_whine(x):
    """crt-on: -14 dB from 6 to 12 kHz (a raised-cosine shoulder 1 kHz wide each side)"""
    def g(f):
        k = np.ones_like(f); cut = 10 ** (-14 / 20)
        for lo, hi in ((5000, 6000),):
            m = (f >= lo) & (f < hi); k[m] = 1 - (1 - cut) * 0.5 * (1 - np.cos(np.pi * (f[m] - lo) / (hi - lo)))
        k[(f >= 6000) & (f <= 12000)] = cut
        m = (f > 12000) & (f < 13000); k[m] = cut + (1 - cut) * 0.5 * (1 - np.cos(np.pi * (f[m] - 12000) / 1000))
        return k
    return spectral(x, g)

def share(x, lo, hi):
    P = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR)
    return float(P[(f >= lo) & (f < hi)].sum() / P.sum())

def limit(x, ceiling=10 ** (-1 / 20), ahead=0.005, release=0.08):
    """a look-ahead peak limiter: the gain each sample needs, its minimum over the next `ahead`, then a release (never a faster attack)"""
    need = np.minimum(1.0, ceiling / np.maximum(np.abs(x), 1e-9))
    w = int(ahead * SR)
    pad = np.concatenate([need, np.ones(w)])
    g = np.lib.stride_tricks.sliding_window_view(pad, w + 1).min(axis=1)[:len(x)]
    a = np.exp(-1 / (release * SR)); out = np.empty_like(g); cur = 1.0
    for i, v in enumerate(g):                                     # (the release: back up toward 1 slowly; down at once)
        cur = v if v < cur else v + (cur - v) * a
        out[i] = cur
    return x * out

def encode(x, path, kbps):
    raw = np.clip(x, -1, 1).astype('<f4').tobytes()
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', str(OUT_SR),
                    '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-id3v2_version', '0', '-map_metadata', '-1', path], input=raw, check=True)

os.makedirs(OUT, exist_ok=True)
rows, report = [], []
for name, src, kind, target, kbps in MIX:
    x = read(src)
    note = ''
    if name == 'crt-on':
        before = share(x, 6000, 12000); x = tame_whine(x); note = f'6-12 kHz share {before * 100:.0f} % -> {share(x, 6000, 12000) * 100:.0f} %'
    if name == 'eye-opens':
        n = int(0.32 * SR); x = x.copy(); x[-n:] *= 0.5 * (1 + np.cos(np.pi * np.arange(n) / n)); note = 'a 0.32 s fade-out at its end'
    dur = len(x) / SR
    if name in LOOP:
        p = int(PAD * SR); x = np.concatenate([x[-p:], x, x[:p]])
    x = x / np.max(np.abs(x)) * 10 ** (-1 / 20)                   # peak -1 dBFS
    core = x[int(PAD * SR):-int(PAD * SR)] if name in LOOP else x
    level = db(rms(core)) if kind == 'bed' else loudest(phone(core))
    gain = 10 ** ((target - level) / 20)
    if kind == 'moment':                                          # the gain BAKED in through the limiter (twice: the limiter costs a little)
        for _ in range(3):
            y = limit(x * gain); gain *= 10 ** ((target - loudest(phone(y))) / 20)
        x = limit(x * gain); core = x; gain = 1.0
    ph = loudest(phone(core * gain))
    path = os.path.join(OUT, f'{name}.mp3'); encode(x, path, kbps)
    data = open(path, 'rb').read()
    rows.append({'name': name, 'src': f'assets/breach/sound/{name}.mp3', 'gain': round(gain, 4), 'dur': round(dur, 3), 'kind': kind,
                 'phone': round(ph, 1), 'loop': {'at': PAD, 'len': round(dur, 6)} if name in LOOP else None, 'h': hashlib.sha1(data).hexdigest()[:8]})
    report.append(f'{name:15} {kind:6} {len(data) // 1024:4} KB  peak {db(np.max(np.abs(core * gain))):5.1f} dB  gain {gain:6.3f}  full-band RMS {db(rms(core * gain)):6.1f} dB  '
                  f'loudest 400 ms {loudest(core * gain):6.1f} dB  through the phone {ph:6.1f} dB  {note}')

v = hashlib.sha1(json.dumps(rows, sort_keys=True).encode()).hexdigest()[:10]
lines = ['// BREACH — THE SOUND SET (P3 — docs/breach.md "THE SOUND"). GENERATED by scripts/build-breach-sounds.py — never edited by hand',
         '// (tests/breach-sound.test.mjs holds it against the files). gain = the file\'s place in THE MIX; phone = its loudest 400 ms through a',
         '// phone speaker (a 200 Hz high-pass) at that gain, dB; loop = the seamless window (s) of a bed padded with its own wrap.',
         'export const SET = Object.freeze({', f"  v: '{v}',"]
for r in rows:
    loop = f"{{ at: {r['loop']['at']}, len: {r['loop']['len']} }}" if r['loop'] else 'null'
    lines.append(f"  '{r['name']}': Object.freeze({{ src: '{r['src']}', gain: {r['gain']}, dur: {r['dur']}, kind: '{r['kind']}', phone: {r['phone']}, loop: {loop} }}),")
lines.append('});\n')
open(JS, 'w', encoding='utf-8', newline='\n').write('\n'.join(lines))
print('\n'.join(report))
print('total', sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) // 1024, 'KB ->', JS)
