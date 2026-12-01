#!/usr/bin/env python3
"""Swap the landing's SVG product art + hero for photorealistic images.

- hero: img/purifiers.svg -> img/hero.jpg (and og:image)
- product cards: inline <svg>...</svg> inside .product__art -> <img> photo

Reads landing/index.html in place. Idempotent-ish (replaces svg art once).
Run:  python3 tools/swap_landing_images.py
"""
import re, os, glob, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAND = os.path.join(ROOT, 'landing')
IMG = os.path.join(LAND, 'img')
PROD_SRC = os.path.join(ROOT, 'ai', 'out', 'products')
LAND_SRC = os.path.join(ROOT, 'ai', 'out', 'landing')
INDEX = os.path.join(LAND, 'index.html')

os.makedirs(IMG, exist_ok=True)

# 1. copy landing hero + feature images
for f in glob.glob(os.path.join(LAND_SRC, '*.jpg')):
    shutil.copy(f, os.path.join(IMG, os.path.basename(f)))

# 2. pick 4 product photos for the landing product cards (prefer purifiers/dispensers)
prods = sorted(glob.glob(os.path.join(PROD_SRC, '*.jpg')))
# order preference: pick a spread of categories for variety
picks = prods[:4] if len(prods) >= 4 else prods
for i, p in enumerate(picks, 1):
    shutil.copy(p, os.path.join(IMG, f'landing-product-{i}.jpg'))

html = open(INDEX, encoding='utf-8').read()

# 3. hero image -> photo
html = html.replace('img/purifiers.svg', 'img/hero.jpg')

# 4. product card art: replace each <svg ...>...</svg> within .product__art with <img>
def swap_product_art(match):
    idx = swap_product_art.counter
    swap_product_art.counter += 1
    if idx < 4:
        src = f'img/landing-product-{idx + 1}.jpg'
    else:
        src = 'img/hero.jpg'
    return (f'<img class="product__img" src="{src}" alt="Califnco product" '
            f'loading="lazy" decoding="async">')
swap_product_art.counter = 0

# match the product__art block then its svg
def fix_art_block(m):
    block = m.group(0)
    block = re.sub(r'<svg\b.*?</svg>', swap_product_art, block, count=1, flags=re.S)
    return block

html = re.sub(r'<div class="product__art">.*?</div>', fix_art_block, html, flags=re.S)

open(INDEX, 'w', encoding='utf-8').write(html)

# 5. append CSS for product__img / hero photo fit (avoid duplicates)
css_path = os.path.join(LAND, 'styles.css')
css = open(css_path, encoding='utf-8').read()
if 'product__img' not in css:
    css += """

/* Photorealistic product/hero images */
.product__art { position: relative; aspect-ratio: 280/190; overflow: hidden; border-radius: 14px; }
.product__img { width: 100%; height: 100%; object-fit: cover; display: block; }
.hero__img { object-fit: cover; width: 100%; height: 100%; border-radius: 18px; }
"""
    open(css_path, 'w', encoding='utf-8').write(css)

print('landing swapped:')
print('  hero -> img/hero.jpg')
print('  product cards ->', min(4, len(prods)), 'photos')
print('  landing imgs:', os.listdir(IMG))
