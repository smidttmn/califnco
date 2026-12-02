#!/usr/bin/env python3
# Generate the Califnco icon set (launcher, adaptive, round, notification, web) from SVG.
# Brand: white water-drop on a dark-teal -> cyan diagonal gradient (#0B3B4D -> #21C0CE).
import os, io
import cairosvg
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ANDROID_RES = os.path.join(ROOT, 'android', 'res')
LANDING = os.path.join(ROOT, 'landing')
ICONS_DOC = os.path.join(ROOT, 'docs', 'icons')

C1, C2 = '#0B3B4D', '#21C0CE'          # gradient (primary -> accent)
DROP = 'M50 9 C50 9 19 41 19 60 A31 31 0 0 0 81 60 C81 41 50 9 50 9 Z'

def svg_drop(fill, scale=1.0, highlight=True):
    hs = f'<ellipse cx="38" cy="42" rx="9" ry="13" fill="#ffffff" opacity="0.22" transform="rotate(-24 38 42)"/>' if highlight else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
            f'<path d="{DROP}" fill="{fill}" transform="translate(50 50) scale({scale}) translate(-50 -50)"/>'
            f'{hs}</svg>')

def svg_gradient(scale=1.0, fill='#ffffff'):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
            f'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
            f'<stop offset="0" stop-color="{C1}"/><stop offset="1" stop-color="{C2}"/></linearGradient></defs>'
            f'<rect width="100" height="100" fill="url(#g)"/>'
            f'<path d="{DROP}" fill="{fill}" transform="translate(50 50) scale({scale}) translate(-50 -50)"/>'
            f'</svg>')

def render(svg, size):
    png = cairosvg.svg2png(bytestring=svg.encode(), output_width=size, output_height=size)
    return Image.open(io.BytesIO(png)).convert('RGBA')

def circle(img):
    m = Image.new('L', img.size, 0)
    from PIL import ImageDraw
    d = ImageDraw.Draw(m)
    d.ellipse((0, 0, img.size[0], img.size[1]), fill=255)
    out = img.copy()
    out.putalpha(m)
    return out

def w(img, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path)

# ---- Android launcher: static square (gradient + drop) per density ----
DENS = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
for d, px in DENS.items():
    sq = render(svg_gradient(scale=0.72), px)
    w(sq, os.path.join(ANDROID_RES, f'mipmap-{d}', 'ic_launcher.png'))
    w(circle(sq), os.path.join(ANDROID_RES, f'mipmap-{d}', 'ic_launcher_round.png'))

# ---- Adaptive icon (API 26+): foreground drop + gradient background ----
w(render(svg_drop('#ffffff', scale=0.60), 432), os.path.join(ANDROID_RES, 'drawable', 'ic_launcher_foreground.png'))
w(render('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
         '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
         f'<stop offset="0" stop-color="{C1}"/><stop offset="1" stop-color="{C2}"/></linearGradient></defs>'
         '<rect width="100" height="100" fill="url(#g)"/></svg>', 432),
  os.path.join(ANDROID_RES, 'drawable', 'ic_launcher_background.png'))

# ---- Notification icon: white monochrome silhouette ----
w(render(svg_drop('#ffffff', scale=1.0, highlight=False), 96), os.path.join(ANDROID_RES, 'drawable', 'ic_notification.png'))

# ---- Web icons (landing / favicon / PWA / apple) ----
os.makedirs(LANDING, exist_ok=True)
big = render(svg_gradient(scale=0.72), 512)
w(big, os.path.join(LANDING, 'icon-512.png'))
w(big, os.path.join(LANDING, 'logo-512.png'))
w(render(svg_gradient(scale=0.72), 192), os.path.join(LANDING, 'icon-192.png'))
w(render(svg_gradient(scale=0.72), 180), os.path.join(LANDING, 'apple-touch-icon.png'))
w(render(svg_gradient(scale=0.72), 32), os.path.join(LANDING, 'favicon-32.png'))
# multi-size favicon.ico
ico_sizes = [(16, 16), (32, 32), (48, 48), (64, 64)]
ico = render(svg_gradient(scale=0.72), 64)
ico.save(os.path.join(LANDING, 'favicon.ico'), sizes=ico_sizes)

# ---- Preview strip for docs ----
os.makedirs(ICONS_DOC, exist_ok=True)
prev = Image.new('RGBA', (560, 120), (255, 255, 255, 255))
xs = 10
for px in (192, 96, 72, 48, 32):
    s = render(svg_gradient(scale=0.72), 108)
    s = s.resize((108, 108), Image.LANCZOS) if px != 32 else circle(s.resize((96, 96), Image.LANCZOS))
    prev.alpha_composite(s, (xs, 6))
    xs += 110
prev.save(os.path.join(ICONS_DOC, 'icon-preview.png'))

print('icons generated:')
for p in ['android/res/mipmap-xxxhdpi/ic_launcher.png', 'android/res/drawable/ic_launcher_foreground.png',
          'android/res/drawable/ic_notification.png', 'landing/favicon.ico', 'docs/icons/icon-preview.png']:
    print(' ', p, os.path.exists(os.path.join(ROOT, p)))
