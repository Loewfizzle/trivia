"""GLOW WORDS — the look's fonts (DAILY B — docs/glow.md "THE LOOK"; the owner's decisions: docs/games/plan.md "GLOW WORDS — DAILY B").

Grok's kit sits in ~/Downloads/grok/word-hunt/ (fonts/, textures/, sounds/ + notes.txt — every file's licence + credit). THE PICKS = the MAIN
files (no -b backup). Nothing raw is committed (RAW ART OFF GIT): this writes the baked, web-sized copies only.

  FONTS    → assets/fonts/glow/   Tilt Neon (its default instance — the XROT / YROT axes dropped; the NIGHT) + Rubik pinned at ExtraBold 800
                                  (the DAY — Dec 10, was Bungee; its source: Downloads/NEON/art-src/rubik/ — google/fonts ofl/rubik), SUBSET
                                  to what the game prints (A-Z, 0-9, a few marks; Rubik + a-z — the rules card's words), WOFF2; the OFL beside each.
  (THE PAD MACHINE, Dec 21 — docs/glow.md: the textures + the sound files are GONE — the machine is Grok's painting (scripts/glow-pack/), every
   sound synthesized in code (js/games/glow/sfx.js); this builds the fonts only.)
Run from the repo root:   python scripts/build-glow-assets.py [<kit dir>]
Needs fontTools + brotli.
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


if __name__ == '__main__':
    if not os.path.isdir(KIT):
        sys.exit(f'no kit folder: {KIT}')
    fonts()
