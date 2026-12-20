# BREACH P4b — THE CARD "IT SEES YOU": the owner's pick (Grok Imagine — card-artifact.png, 1280 x 720) -> assets/vault/br/it-sees-you.webp
# (1280 x 720, WebP q 80, no metadata). RAW ART OFF GIT: the master stays in the owner's delivery (Downloads\grok\breach\cards\, or NS_ART_SRC\breach\);
# only the baked WebP is committed. Run:  python -I scripts/build-breach-card.py
import os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
SRCS = [os.path.join(os.environ.get('NS_ART_SRC', ''), 'breach', 'card-artifact.png') if os.environ.get('NS_ART_SRC') else None,
        os.path.join(os.path.expanduser('~'), 'Downloads', 'grok', 'breach', 'cards', 'card-artifact.png')]
src = next((p for p in SRCS if p and os.path.exists(p)), None)
if not src:
    sys.exit('RAW ART OFF GIT — the card master card-artifact.png was not found in: ' + ' · '.join(p for p in SRCS if p))
im = Image.open(src).convert('RGB')
if im.size != (1280, 720):
    im = im.resize((1280, 720), Image.LANCZOS)
out = os.path.join(HERE, '..', 'assets', 'vault', 'br', 'it-sees-you.webp')
os.makedirs(os.path.dirname(out), exist_ok=True)
im.save(out, 'WEBP', quality=80, method=6)
print('assets/vault/br/it-sees-you.webp', round(os.path.getsize(out) / 1024, 1), 'KB')
