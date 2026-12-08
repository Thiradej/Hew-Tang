# Builds the app icons: the logo on a cream disc, centered on a navy square.
# Usage (from the repo root, needs Pillow): python3 scripts/make-icons.py src/assets/logo.jpg .
import sys
from PIL import Image, ImageDraw

SRC, OUT = sys.argv[1], sys.argv[2]
NAVY = (16, 42, 76)          # --color-navy #102A4C
CREAM = (249, 245, 234)      # the logo's own background
CX, CY, ART_R = 525, 492, 390  # artwork center and enclosing radius in logo.jpg
SS = 4                        # supersampling for smooth edges

logo = Image.open(SRC).convert('RGB')

def icon(size, disc_ratio, corner_ratio):
    """disc_ratio: disc radius / size. corner_ratio: rounded-corner radius / size (0 = full-bleed square)."""
    S = size * SS
    canvas = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    bg = Image.new('L', (S, S), 0)
    ImageDraw.Draw(bg).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(corner_ratio * S), fill=255)
    canvas.paste(Image.new('RGBA', (S, S), NAVY + (255,)), (0, 0), bg)

    disc_r = disc_ratio * S
    art_r = disc_r * 0.94  # small cream margin around the artwork
    scale = art_r / ART_R
    # Crop a square around the artwork circle, sized so the whole disc is covered
    half = disc_r / scale
    crop = logo.crop((int(CX - half), int(CY - half), int(CX + half), int(CY + half)))
    d = int(2 * disc_r)
    crop = crop.resize((d, d), Image.LANCZOS)
    disc_bg = Image.new('RGB', (d, d), CREAM)
    disc_bg.paste(crop, (0, 0))
    mask = Image.new('L', (d, d), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, d - 1, d - 1], fill=255)
    off = int(S / 2 - disc_r)
    canvas.paste(disc_bg, (off, off), mask)

    out = canvas.resize((size, size), Image.LANCZOS)
    return out if corner_ratio > 0 else out.convert('RGB')

specs = {
    'favicon.png': (64, 0.45, 0.22),
    'apple-touch-icon.png': (180, 0.40, 0),      # iOS rounds the corners itself
    'pwa-192.png': (192, 0.42, 0.22),
    'pwa-512.png': (512, 0.42, 0.22),
    'pwa-maskable-512.png': (512, 0.36, 0),      # stays inside Android's 80% safe zone
}
for name, (size, disc, corner) in specs.items():
    icon(size, disc, corner).save(f'{OUT}/public/{name}', optimize=True)
# In-app brand mark (sidebar, login): square, the UI rounds the corners
icon(256, 0.44, 0).save(f'{OUT}/src/assets/logo-navy.png', optimize=True)
print('ok')
