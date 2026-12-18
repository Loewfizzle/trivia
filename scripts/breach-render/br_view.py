# BREACH — P1: a draft set beside the mock-up, and its halves at full size (the refine passes' eyes).  python br_view.py <posted.png> <out folder>
import sys, os
from PIL import Image
import br_common as C
MOCKUP = os.environ.get('BR_MOCKUP', r'C:\Users\benja\Downloads\grok\breach\BREACH-mockup-2.png')
def window(a):
    """the mock-up's own 10-unit-wide window out of the 16-unit master"""
    w, h = a.size; cw = int(round(w * 10 / C.VIEW_W)); return a.crop(((w - cw) // 2, 0, (w - cw) // 2 + cw, h))
if __name__ == '__main__':
    a = Image.open(sys.argv[1]).convert('RGB'); out = sys.argv[2]; os.makedirs(out, exist_ok=True); c = window(a)
    b = Image.open(MOCKUP).convert('RGB').resize(c.size, Image.LANCZOS)
    s = Image.new('RGB', (c.width * 2 + 8, c.height)); s.paste(c, (0, 0)); s.paste(b, (c.width + 8, 0))
    k = min(1, 1900 / s.height); s.resize((int(s.width * k), int(s.height * k)), Image.LANCZOS).save(out + '/side.png')
    h = c.height
    for name, (y0, y1) in (('top', (0, .48)), ('bottom', (.46, 1))):
        for tag, im in (('new', c), ('mock', b)):
            im.crop((0, int(h * y0), c.width, int(h * y1))).save(f'{out}/{name}-{tag}.png')
    a.save(out + '/master.jpg', quality=90)
