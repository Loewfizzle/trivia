# THE PASSWORD — LOOK PASS 1: THE MAPS (system Python): the name plate's ENGRAVING — "THE PASSWORD" in a bold serif (Georgia Bold, read
#   from Windows only to draw this mask: the font file is never shipped, the letters reach the site only as a rendered picture) + a fine
#   engraved border line. White = cut into the brass (the scene fills the cut dark + bumps its edge). 10 px a pt.
#   python pw_maps.py
import os, sys
import pw_common as C
from PIL import Image, ImageDraw, ImageFont

def plate():
    w, h = C.PARTS['plate'][0], C.PARTS['plate'][1]; S = 10
    im = Image.new('L', (w * S, h * S), 0); d = ImageDraw.Draw(im)
    inset, lw = 5.5 * S, int(1.1 * S)
    d.rounded_rectangle([inset, inset, w * S - inset, h * S - inset], radius=int(2.5 * S), outline=255, width=lw)
    text, track = 'THE PASSWORD', 0.16
    size = 19 * S
    while True:
        f = ImageFont.truetype(C.FONT, size)
        ws = [f.getlength(ch) for ch in text]; tw = sum(ws) + track * size * (len(text) - 1)
        if tw <= (w - 30) * S: break
        size -= 2
    asc, desc = f.getmetrics(); bb = f.getbbox('THEPASSWORD'); ch = bb[3] - bb[1]
    x = (w * S - tw) / 2; y = (h * S - ch) / 2 - bb[1]
    for c, cw in zip(text, ws):
        d.text((x, y), c, font=f, fill=255); x += cw + track * size
    os.makedirs(C.MAPS, exist_ok=True); im.save(C.MAPS + '/plate-text.png'); print('plate-text', im.size, 'font px', size, 'cap pt', round(ch / S, 1))

if __name__ == '__main__':
    plate()
