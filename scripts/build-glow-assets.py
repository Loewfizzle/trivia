"""GLOW WORDS — the look's + the sound's assets (DAILY B — docs/glow.md "THE LOOK"; the owner's decisions: docs/games/plan.md "GLOW WORDS — DAILY B").

Grok's kit sits in ~/Downloads/grok/word-hunt/ (fonts/, textures/, sounds/ + notes.txt — every file's licence + credit). THE PICKS = the MAIN
files (no -b backup). Nothing raw is committed (RAW ART OFF GIT): this writes the baked, web-sized copies only.

  FONTS    → assets/fonts/glow/   Tilt Neon (its default instance — the XROT / YROT axes dropped; the NIGHT) + Rubik pinned at ExtraBold 800
                                  (the DAY — Dec 10, was Bungee; its source: Downloads/NEON/art-src/rubik/ — google/fonts ofl/rubik), SUBSET
                                  to what the game prints (A-Z, 0-9, a few marks; Rubik + a-z — the rules card's words), WOFF2; the OFL beside each.
  TEXTURES → assets/glow/         wood.jpg     — Wood021, WASHED PALE (the day's white-washed oak: lerped toward a warm white, desaturated)
                                  marble.jpg   — Marble015, BRIGHTENED (the day's white porcelain tile face)
                                  concrete.jpg — Concrete043A, KEPT DARK (the night's wall)
  SOUNDS   → audio/sfx/glow/      mono, 96 kbps, 44.1 kHz, no metadata (the house rule). neon-buzz-on peaks at full scale and ends abruptly:
                                  12 dB down + a 70 ms fade-out baked here. Every other level is evened out IN CODE (js/games/glow/sfx.js#GLOW_SOUNDS
                                  — ONE gain table; `--levels` prints each file's mean / peak to set it).
Run from the repo root:   python scripts/build-glow-assets.py [<kit dir>] [--levels]
Needs fontTools + brotli, Pillow, and ffmpeg (on PATH or the imageio-ffmpeg package).
"""
import os, re, shutil, subprocess, sys

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
KIT = ARGS[0] if ARGS else os.path.join(os.path.expanduser('~'), 'Downloads', 'grok', 'word-hunt')
FONT_OUT = os.path.join('assets', 'fonts', 'glow')
TEX_OUT = os.path.join('assets', 'glow')
SFX_OUT = os.path.join('audio', 'sfx', 'glow')
TEXT = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,:·•\'’?!+-–—=/()#%&'
RUBIK = os.path.join(os.path.expanduser('~'), 'Downloads', 'NEON', 'art-src', 'rubik')

# source file → shipped name, the ffmpeg audio filter (None = as it is)
SOUNDS = [
    ('tile-note-day.wav', 'note-day', None),
    ('tile-note-night.wav', 'note-night', None),
    ('chime-small.wav', 'chime-small', None),
    ('chime-big.wav', 'chime-big', None),
    ('neon-buzz-on.wav', 'buzz-on', 'volume=-12dB,areverse,afade=t=in:d=0.07,areverse'),
    ('tile-tap-day.wav', 'tap-day', None),
    ('wrong-day.wav', 'knock-day', None),
    ('timer-tick.wav', 'tick', None),
    ('timesup-day.ogg', 'timesup-day', None),
    ('timesup-night.wav', 'timesup-night', None),
]


def ffmpeg():
    exe = shutil.which('ffmpeg')
    if exe:
        return exe
    import imageio_ffmpeg  # noqa: E402
    return imageio_ffmpeg.get_ffmpeg_exe()


def fonts():
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer
    from fontTools import subset
    os.makedirs(FONT_OUT, exist_ok=True)
    for src, out, lic, pin, text in [(os.path.join(KIT, 'fonts', 'TiltNeon[XROT,YROT].ttf'), 'tilt-neon', os.path.join(KIT, 'fonts', 'OFL-TiltNeon.txt'), {}, TEXT),
                                     (os.path.join(RUBIK, 'Rubik[wght].ttf'), 'rubik', os.path.join(RUBIK, 'OFL.txt'), {'wght': 800}, TEXT + 'abcdefghijklmnopqrstuvwxyz;')]:
        f = TTFont(src)
        if 'fvar' in f:
            f = instancer.instantiateVariableFont(f, {a.axisTag: pin.get(a.axisTag, a.defaultValue) for a in f['fvar'].axes}, updateFontNames=bool(pin))
        opts = subset.Options()
        opts.flavor = 'woff2'
        opts.layout_features = ['kern', 'liga']
        opts.name_IDs = ['*']
        opts.notdef_outline = True
        s = subset.Subsetter(opts)
        s.populate(text=text)
        s.subset(f)
        dst = os.path.join(FONT_OUT, out + '.woff2')
        subset.save_font(f, dst, opts)
        open(os.path.join(FONT_OUT, 'LICENSE-' + out + '.txt'), 'w', encoding='utf8', newline='\n').write(open(lic, encoding='utf8').read().replace('\r\n', '\n'))   # (LF — the repo's rule)
        print(f'{dst}: {os.path.getsize(dst)} bytes')


def textures():
    from PIL import Image, ImageEnhance
    os.makedirs(TEX_OUT, exist_ok=True)
    src = lambda n: Image.open(os.path.join(KIT, 'textures', n)).convert('RGB')
    # the day table: pale white-washed oak — the grain kept faint (a 62 % lerp toward a warm white), a little colour left
    w = src('Wood021_2K-JPG_Color.jpg').resize((1024, 1024), Image.LANCZOS)
    w = ImageEnhance.Color(w).enhance(0.5)
    w = ImageEnhance.Contrast(w).enhance(1.9)
    w = Image.blend(w, Image.new('RGB', w.size, (252, 250, 246)), 0.6)
    w.save(os.path.join(TEX_OUT, 'wood.jpg'), quality=80, optimize=True, progressive=True)
    # the day tile: white porcelain — the cream marble brightened + its warmth pulled back (a faint vein left)
    m = src('Marble015_2K-JPG_Color.jpg').crop((0, 0, 1024, 1024)).resize((384, 384), Image.LANCZOS)
    m = ImageEnhance.Color(m).enhance(0.35)
    m = ImageEnhance.Brightness(m).enhance(1.16)
    m = ImageEnhance.Contrast(m).enhance(1.8)
    m = Image.blend(m, Image.new('RGB', m.size, (255, 255, 255)), 0.35)
    m.save(os.path.join(TEX_OUT, 'marble.jpg'), quality=82, optimize=True, progressive=True)
    # the night wall: dark concrete, kept dark (a touch darker + cooler so the neon owns the light)
    c = src('Concrete043A_2K-JPG_Color.jpg').resize((1024, 1024), Image.LANCZOS)
    c = ImageEnhance.Brightness(c).enhance(0.62)
    c = ImageEnhance.Color(c).enhance(0.6)
    c.save(os.path.join(TEX_OUT, 'concrete.jpg'), quality=74, optimize=True, progressive=True)
    for n in ('wood.jpg', 'marble.jpg', 'concrete.jpg'):
        print(f'{TEX_OUT}/{n}: {os.path.getsize(os.path.join(TEX_OUT, n))} bytes')


def credits_block(notes, file):
    m = re.search(r'FILE: ' + re.escape(file) + r'\n(.*?)(?=\n\n|\Z)', notes, re.S)
    return ('FILE: ' + file + '\n' + m.group(1)) if m else ''


def sounds(levels=False):
    exe = ffmpeg()
    os.makedirs(SFX_OUT, exist_ok=True)
    notes = open(os.path.join(KIT, 'notes.txt'), encoding='utf8').read()
    cred = ['GLOW WORDS — the sounds (scripts/build-glow-assets.py from Grok\'s kit, Downloads/grok/word-hunt/notes.txt). Every source CC0 1.0.',
            'Shipped mono, 96 kbps; neon-buzz-on 12 dB down + a 70 ms fade-out; every other level set in code (js/games/glow/sfx.js).', '']
    for src_name, out_name, af in SOUNDS:
        src, dst = os.path.join(KIT, 'sounds', src_name), os.path.join(SFX_OUT, out_name + '.mp3')
        filt = ['-af', af] if af else []
        subprocess.run([exe, '-v', 'error', '-y', '-i', src, '-vn', '-map_metadata', '-1', '-ac', '1', '-ar', '44100', *filt,
                        '-codec:a', 'libmp3lame', '-b:a', '96k', dst], check=True)
        cred.append(f'{out_name}.mp3 ← {credits_block(notes, src_name)}\n')
        line = f'{dst}: {os.path.getsize(dst)} bytes'
        if levels:
            r = subprocess.run([exe, '-v', 'info', '-i', dst, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True)
            mean = re.search(r'mean_volume: (-?[\d.]+)', r.stderr); peak = re.search(r'max_volume: (-?[\d.]+)', r.stderr)
            line += f' · mean {mean.group(1) if mean else "?"} dB · peak {peak.group(1) if peak else "?"} dB'
        print(line)
    open(os.path.join(SFX_OUT, 'credits.txt'), 'w', encoding='utf8', newline='\n').write('\n'.join(cred))


if __name__ == '__main__':
    if not os.path.isdir(KIT):
        sys.exit(f'no kit folder: {KIT}')
    fonts()
    textures()
    sounds('--levels' in sys.argv)
