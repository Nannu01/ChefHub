#!/usr/bin/env python3
"""Copia in public/emoji le icone 3D (Fluent Emoji di Microsoft, licenza MIT) usate dal codice.
Uso: python3 scripts/emoji.py <cartella assets del pacchetto npm @lobehub/fluent-emoji-3d>"""
import glob, os, re, sys
from PIL import Image

src, out = sys.argv[1], 'public/emoji'
text = ''.join(open(f, encoding='utf8').read() for f in glob.glob('src/**/*.ts*', recursive=True))
E = r'[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B50\u231B\u23F0-\u23F3\u2614\u2615]'
found = set(re.findall(rf'(?:{E}\uFE0F?(?:[\U0001F3FB-\U0001F3FF])?(?:\u200D{E}\uFE0F?)*)', text)) - {'✓', '✕', '✔'}
codes = set(re.findall(r'\b([a-z]{2}): \'', re.search(r'COUNTRY[^{]*\{(.*?)\};', text, re.S)[1]))
found |= {''.join(chr(0x1F1A5 + ord(c)) for c in cc.upper()) for cc in codes}
have = {f[:-5].replace('-fe0f', ''): f for f in os.listdir(src)}
os.makedirs(out, exist_ok=True)
keep = set()
for e in sorted(found):
    k = '-'.join(f'{ord(c):x}' for c in e if c != '\uFE0F')
    if k not in have:
        print('manca', e, k); continue
    keep.add(k + '.webp')
    if not os.path.exists(f'{out}/{k}.webp'):
        im = Image.open(f'{src}/{have[k]}').convert('RGBA'); im.thumbnail((160, 160), Image.LANCZOS)
        im.save(f'{out}/{k}.webp', 'WEBP', quality=82, method=6)
for f in os.listdir(out):
    if f not in keep: os.remove(f'{out}/{f}')
print(len(keep), 'icone,', sum(os.path.getsize(f'{out}/{f}') for f in keep) // 1024, 'KB')
