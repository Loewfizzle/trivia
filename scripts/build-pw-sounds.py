# THE PASSWORD — THE SOUND SET (LOOK PASS 2 — docs/password.md "THE MOMENTS + THE SOUNDS"): Ben's picks (Downloads\grok\password\sounds\
# PICKS.md — ONLY the files it names; ElevenLabs Sound Effects on his paid plan: no credit needed, credited as a courtesy) made web-sized +
# levelled into ONE MIX. Replaces the PW2 Grok / Sonniss set (scripts/build-pw-sfx.py, gone with its files).
#   python -P -E scripts/build-pw-sounds.py [<source folder>]     (numpy from the user site; ffmpeg from the imageio-ffmpeg package)
# -> audio/sfx/password/<name>.mp3 (mono, 44.1 kHz, 96 kbps, no ID3) + js/games/password/sfx-set.js (GENERATED: each file's length, its
#    phone-speaker level, its CLICKS — the transients the moments are timed to — and its bytes; never edited by hand).
# The WAVs stay outside the repo (RAW ART OFF GIT).
#
# THE TRIM: every take starts at its own attack (the first sample 30 dB under its peak, less 2 ms) — a key tap's sound has no silence in
#   front of it (ZERO LATENCY: the delivered takes had 5–985 ms of silence before their attack) — and ends 40 ms after it falls 50 dB under
#   its peak, a raised-cosine fade over the last 40 ms (never a click at the cut).
# THE MIX (one table, MIX below): each take's LOUDEST 100 ms through a PHONE SPEAKER (a 200 Hz high-pass, 4th order — an iPhone's speaker
#   plays almost nothing under it) is put at its target. The targets sit the set where THE PASSWORD's old set sat (measured the same way at
#   its runtime gains: a key -29, a hit -25.5, the win -21 — "quiet-leaning, OK in bed"): the typing quiet, the flips the quietest (five in a
#   row), the moments clearly on top. The gain is BAKED into the file through a look-ahead PEAK LIMITER (5 ms ahead, 80 ms release, -1 dBFS
#   — BREACH's): its runtime gain is 1. Some takes were delivered very quiet (a flip at -30 dBFS peak), some near full scale (the deadbolt).
# THE CLICKS: the transients of a moment's take (an onset detector on the phone-band envelope) — the vault wheel's ratchet clicks, the
#   deadbolt's slam, the peephole's slide — written into sfx-set.js so the picture moves ON the sound (view.js#moments).
import os, sys, wave, json, hashlib, subprocess
import numpy as np
import imageio_ffmpeg

sys.stdout.reconfigure(encoding='utf-8')
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.expanduser('~'), 'Downloads', 'grok', 'password', 'sounds')
PICKS = os.environ.get('PW_PICKS', os.path.join(os.path.expanduser('~'), 'Downloads', 'grok', 'password', 'scenes', 'sounds', 'picks'))
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'audio', 'sfx', 'password')
JS = os.path.join(ROOT, 'js', 'games', 'password', 'sfx-set.js')
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SR, OUT_SR, KBPS = 48000, 44100, 96

#        name           source (PICKS.md)          target dB (loudest 100 ms through the phone)
MIX = [('key-1',       'pw-key-1.wav',             -29.0),
       ('key-2',       'pw-key-2.wav',             -29.0),
       ('key-3',       'pw-key-3.wav',             -29.0),
       ('key-4',       'pw-key-4.wav',             -29.0),
       ('delete',      'pw-delete-backup.wav',     -31.0),
       ('enter',       'pw-enter.wav',             -27.0),
       ('invalid',     'pw-invalid-backup.wav',    -28.0),
       ('flip-1',      'pw-flip-1.wav',            -33.0),
       ('flip-2',      'pw-flip-2.wav',            -33.0),
       ('flip-3',      'pw-flip-3.wav',            -33.0),
       ('flip-4',      'pw-flip-4.wav',            -33.0),
       ('hit',         'pw-hit.wav',               -28.0),
       ('near',        'pw-near-v2-1.wav',         -29.5),
       ('peephole',    'pw-peephole.wav',          -25.0),
       ('door-open',   'pw-door-open-backup.wav',  -23.0),
       ('lockout',     'pw-lockout.wav',           -21.0),
       ('vault-wheel', 'pw-vault-wheel.wav',       -24.0),
       ('vault-open',  'pw-vault-open-backup.wav', -21.0),
       ('win-night',   'pw-win-night.wav',         -21.0),
       # THE JAPANESE MORNING (Dec 27): the day's own three, from PICKS (the older day sting is gone)
       ('gate',        'pick-gate.wav',            -23.0),
       ('bell',        'pick-bell.wav',            -22.0),
       ('koto',        'pick-koto.wav',            -21.0)]
CLICKS = {'peephole', 'lockout', 'vault-wheel', 'vault-open', 'door-open'}

def read(f):
    w = wave.open(os.path.join(PICKS if f.startswith('pick-') else SRC, f)); n, ch, sw, sr = w.getnframes(), w.getnchannels(), w.getsampwidth(), w.getframerate()
    assert sw == 2 and sr in (SR, 44100), f'{f}: 16-bit, 48 or 44.1 kHz expected'
    x = np.frombuffer(w.readframes(n), dtype='<i2').astype(np.float64).reshape(-1, ch) / 32768.0
    x = x.mean(axis=1)                                            # mono: (L + R) / 2
    if sr == SR: return x
    X = np.fft.rfft(x); m = round(n * SR / sr); Y = np.zeros(m // 2 + 1, complex); k = min(len(X), len(Y)); Y[:k] = X[:k]
    return np.fft.irfft(Y, m) * m / n                             # (a 44.1 kHz pick to 48 kHz: the same band, nothing added)

def phone(x):
    """THE PHONE SPEAKER: a 4th-order Butterworth high-pass at 200 Hz (its magnitude), zero phase"""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (200 / np.maximum(f, 1e-3)) ** 8), len(x))

def db(v): return 20 * np.log10(max(v, 1e-12))
def loudest(x, win=0.1, hop=0.005):
    n, h = int(win * SR), int(hop * SR)
    if len(x) <= n: return db(np.sqrt(np.mean(x * x)))
    c = np.concatenate([[0], np.cumsum(x * x)])
    e = (c[n:] - c[:-n])[::h] / n
    return db(np.sqrt(e.max()))

def trim(x):
    pk = np.max(np.abs(x))
    a = int(np.argmax(np.abs(x) > pk * 10 ** (-30 / 20)))
    a = max(0, a - int(0.002 * SR))
    b = len(x) - int(np.argmax(np.abs(x[::-1]) > pk * 10 ** (-50 / 20)))
    b = min(len(x), b + int(0.04 * SR))
    y = x[a:b].copy()
    n = min(int(0.04 * SR), len(y) // 4); y[-n:] *= 0.5 * (1 + np.cos(np.pi * np.arange(n) / n))
    m = int(0.0015 * SR); y[:m] *= np.linspace(0, 1, m)            # (a 1.5 ms fade-in: the cut never clicks)
    return y, a / SR

def limit(x, ceiling=10 ** (-1 / 20), ahead=0.005, release=0.08):
    """a look-ahead peak limiter (BREACH's): the gain each sample needs, its minimum over the next `ahead`, then a release"""
    need = np.minimum(1.0, ceiling / np.maximum(np.abs(x), 1e-9))
    w = int(ahead * SR)
    pad = np.concatenate([need, np.ones(w)])
    g = np.lib.stride_tricks.sliding_window_view(pad, w + 1).min(axis=1)[:len(x)]
    a = np.exp(-1 / (release * SR)); out = np.empty_like(g); cur = 1.0
    for i, v in enumerate(g):
        cur = v if v < cur else v + (cur - v) * a
        out[i] = cur
    return x * out

def clicks(x, min_gap=0.045):
    """the transients (s): where the phone-band envelope (5 ms) jumps > 9 dB over its last 25 ms, at least 24 dB over the take's floor"""
    y = np.abs(phone(x)); h = int(0.005 * SR)
    env = np.array([y[i:i + h].max() for i in range(0, len(y) - h, h)])
    e = 20 * np.log10(np.maximum(env, 1e-9)); top = e.max(); out = []
    for i in range(5, len(e)):
        if e[i] > top - 24 and e[i] - e[i - 5:i].min() > 9 and (not out or i * 0.005 - out[-1] >= min_gap):
            out.append(round(i * 0.005, 3))
    return out

def encode(x, path):
    raw = np.clip(x, -1, 1).astype('<f4').tobytes()
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', str(OUT_SR),
                    '-c:a', 'libmp3lame', '-b:a', f'{KBPS}k', '-id3v2_version', '0', '-map_metadata', '-1', path], input=raw, check=True)

os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):                                         # (the folder is this set's: the PW2 files + their credits go)
    os.remove(os.path.join(OUT, f))
rows, report = [], []
for name, src, target in MIX:
    raw = read(src)
    x, cut = trim(raw)
    gain = 10 ** ((target - loudest(phone(x))) / 20)
    for _ in range(3):                                            # (the limiter costs a little: re-aimed until it lands)
        y = limit(x * gain); gain *= 10 ** ((target - loudest(phone(y))) / 20)
    x = limit(x * gain)
    path = os.path.join(OUT, f'{name}.mp3'); encode(x, path)
    data = open(path, 'rb').read()
    ck = clicks(x) if name in CLICKS else []
    rows.append({'name': name, 'dur': round(len(x) / SR, 3), 'phone': round(loudest(phone(x)), 1), 'bytes': len(data), 'clicks': ck})
    report.append(f'{name:12} {len(data) // 1024:3} KB  {len(x) / SR:5.2f} s (cut {cut * 1000:4.0f} ms of silence)  gain {db(gain):+6.1f} dB  '
                  f'peak {db(np.max(np.abs(x))):5.1f} dBFS  phone {loudest(phone(x)):6.1f} dB  {"clicks " + str(ck) if ck else ""}')

total = sum(r['bytes'] for r in rows)
lines = ['// THE PASSWORD — THE SOUND SET (LOOK PASS 2 — docs/password.md "THE MOMENTS + THE SOUNDS"). GENERATED by scripts/build-pw-sounds.py —',
         '// never edited by hand (tests/password-sound.test.mjs holds it against the files). Ben\'s ElevenLabs picks, trimmed to their attack +',
         '// levelled into ONE mix (the gain baked in through a look-ahead limiter — every runtime gain is 1). dur = the take (s) · phone = its',
         '// loudest 100 ms through a phone speaker (a 200 Hz high-pass), dB · clicks = its transients (s) — the moments move on them · bytes.',
         'export const SET = Object.freeze({']
for r in rows:
    lines.append(f"  '{r['name']}': Object.freeze({{ dur: {r['dur']}, phone: {r['phone']}, clicks: Object.freeze({json.dumps(r['clicks'])}), bytes: {r['bytes']} }}),")
lines.append('});')
lines.append(f'export const SET_BYTES = {total};\n')
open(JS, 'w', encoding='utf-8', newline='\n').write('\n'.join(lines))
print('\n'.join(report))
print(f'{len(rows)} files, {total / 1024:.0f} KB ->', JS)
