"""Rigenera icone e schermata di avvio Android dai colori/forme di public/icon.svg.
Uso: python3 scripts/icons.py <cartella con chef.png 1024px a sfondo trasparente>"""
import sys, glob, os
from PIL import Image, ImageDraw
R = 'android/app/src/main/res'
G, C = (0x12, 0x37, 0x2A, 255), Image.open(sys.argv[1] + '/chef.png').convert('RGBA')
def fit(size, frac, bg=None, shape=None):
    im = Image.new('RGBA', (size * 4, size * 4), (0, 0, 0, 0)); d = ImageDraw.Draw(im); s = size * 4
    if shape == 'round': d.ellipse((0, 0, s - 1, s - 1), fill=bg)
    elif shape == 'rect': d.rounded_rectangle((0, 0, s - 1, s - 1), s * .22, fill=bg)
    k = int(s * frac); c = C.resize((k, k)); im.alpha_composite(c, ((s - k) // 2, (s - k) // 2))
    return im.resize((size, size), Image.LANCZOS)
for d, m in dict(mdpi=1, hdpi=1.5, xhdpi=2, xxhdpi=3, xxxhdpi=4).items():
    p = f'{R}/mipmap-{d}/ic_launcher'
    fit(int(48 * m), 1, G, 'rect').save(p + '.png'); fit(int(48 * m), .92, G, 'round').save(p + '_round.png')
    fit(int(108 * m), .8).save(p + '_foreground.png')
for f in glob.glob(f'{R}/drawable*/splash.png'):
    w, h = Image.open(f).size; im = Image.new('RGBA', (w, h), G); k = int(min(w, h) * .5)
    c = C.resize((k, k)); im.alpha_composite(c, ((w - k) // 2, (h - k) // 2)); im.convert('RGB').save(f)
