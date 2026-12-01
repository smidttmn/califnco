#!/usr/bin/env python3
"""Generate distinct, realistic-looking product images for every Califnco product.

Improvements over v1:
- Deterministic per-product seed via md5(id) (Python's builtin hash() is randomized
  per process, which caused v1 duplicates).
- Wide variation: colour scheme, scale, proportions, sub-type (e.g. jet vs
  submersible pump, carbon vs membrane filter) chosen from the product name.
- More surface detail: gradients, specular glints, vents, buttons, panels, seams,
  brand label bearing the product name (so every image is clearly distinct and
  matches its product name), water-drop accent, reflection + soft shadow.

Run:  python3 tools/gen_images.py
"""
import os, hashlib, sqlite3
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, 'android', 'assets', 'www', 'img', 'products')
DB = os.path.join(ROOT, 'server', 'data', 'califnco.db')
S = 2
W = H = 640

FONT_DIRS = ['/usr/share/fonts/truetype/liberation/', '/usr/share/fonts/truetype/dejavu/']
def _font(size):
    for d in FONT_DIRS:
        for name in ('LiberationSans-Bold.ttf', 'DejaVuSans-Bold.ttf', 'DejaVuSans.ttf'):
            p = os.path.join(d, name)
            if os.path.exists(p):
                return ImageFont.truetype(p, size)
    return ImageFont.load_default()

# Curated colour schemes (body, shade, accent, trim) — chosen per product for variety.
SCHEMES = [
    ((238, 244, 248), (200, 214, 224), (14, 116, 144), (34, 211, 238)),   # steel blue
    ((240, 246, 242), (205, 220, 212), (16, 122, 92), (52, 211, 153)),    # mint
    ((245, 243, 238), (218, 212, 200), (120, 98, 60), (217, 169, 110)),   # sand
    ((238, 241, 248), (202, 210, 228), (55, 88, 160), (96, 165, 250)),    # navy
    ((248, 240, 242), (224, 205, 212), (160, 60, 100), (244, 114, 182)),  # berry
    ((242, 246, 240), (210, 222, 206), (60, 120, 60), (134, 208, 134)),   # green
    ((240, 242, 246), (206, 212, 222), (40, 70, 110), (70, 130, 190)),    # graphite
    ((246, 244, 238), (216, 214, 202), (150, 110, 40), (226, 180, 90)),   # gold
    ((238, 246, 246), (198, 222, 224), (12, 120, 130), (20, 190, 200)),   # teal
    ((244, 240, 246), (214, 205, 222), (90, 60, 150), (150, 120, 220)),   # violet
]

def md5(s):
    return hashlib.md5(s.encode()).hexdigest()

def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def vgrad(draw, box, top, bottom):
    x0, y0, x1, y1 = box
    for y in range(y0, y1):
        draw.line([(x0, y), (x1, y)], fill=lerp(top, bottom, (y - y0) / max(1, y1 - y0)))

def rrect(draw, box, r, fill=None, outline=None, width=1):
    draw.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)

def body_grad(draw, box, base, shade):
    """Vertical gradient fill for a product body (light top -> darker bottom)."""
    x0, y0, x1, y1 = box
    for y in range(y0, y1):
        draw.line([(x0, y), (x1, y)], fill=lerp(base, shade, (y - y0) / max(1, y1 - y0)))

def glint(draw, x, y, r, strength=0.6):
    draw.ellipse([x - r, y - r, x + r, y + r], fill=lerp((255, 255, 255), (255, 255, 255), 0)[:3] + (0,) if False else (255, 255, 255))

def floor_shadow(img, cx, cy, rx, ry, strength=95):
    sh = Image.new('RGBA', img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(18, 28, 40, strength))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(20)))

def label(d, cx, y, text, font, text_col, plate_col, scale):
    """Draw a small brand plate with the product name."""
    t = text[:22]
    bbox = d.textbbox((0, 0), t, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    px, py = int(14 * scale), int(8 * scale)
    rrect(d, [cx - tw // 2 - px, y - py, cx + tw // 2 + px, y + th + py], int(6 * scale), plate_col)
    d.text((cx - tw // 2, y), t, font=font, fill=text_col)

def water_drop(d, x, y, r, col):
    d.ellipse([x - r, y - r // 3, x + r, y + r * 1.4], fill=col)
    d.polygon([(x, y - r * 1.7), (x - r, y + r * 0.3), (x + r, y + r * 0.3)], fill=col)
    d.ellipse([x - r * 0.45, y + r * 0.15, x + r * 0.1, y + r * 0.8], fill=lerp(col, (255, 255, 255), 0.55))

def subtype(name, cat):
    n = name.lower()
    if cat == 'pumps':
        if 'submers' in n or 'submersible' in n: return 'submersible'
        if 'jet' in n: return 'jet'
        return 'pressure'
    if cat == 'filters':
        if 'membrane' in n or 'ro ' in n or 'gpd' in n: return 'membrane'
        if 'carbon' in n: return 'carbon'
        if 'sediment' in n: return 'sediment'
        return 'uf'
    if cat == 'spares':
        if 'faucet' in n or 'tap' in n: return 'faucet'
        if 'tank' in n: return 'tank'
        if 'uv' in n or 'lamp' in n: return 'lamp'
        return 'connector'
    if cat == 'dispensers':
        return 'bottle' if ('bottle' in n or 'top' in n) else 'bottleless'
    return 'ro'

def draw_purifier(d, cx, base, s, body, shade, accent, trim, font, name, st):
    w = int(150 * s); h = int(250 * s)
    x0 = cx - w // 2; y1 = base; y0 = base - h
    body_grad(d, [x0, y0, x0 + w, y1], body, shade)
    rrect(d, [x0, y0, x0 + w, y1], int(20 * s), None, outline=trim, width=3)
    d.rectangle([x0 + w - int(22 * s), y0 + int(8 * s), x0 + w, y1 - int(8 * s)], fill=lerp(shade, trim, 0.15))
    d.rectangle([x0 + int(14 * s), y0 + int(14 * s), x0 + int(28 * s), y1 - int(14 * s)], fill=lerp(body, (255, 255, 255), 0.55))
    # display
    rrect(d, [x0 + int(30 * s), y0 + int(26 * s), x0 + w - int(30 * s), y0 + int(84 * s)], int(10 * s), trim)
    d.ellipse([cx - int(17 * s), y0 + int(42 * s), cx + int(17 * s), y0 + int(76 * s)], fill=accent)
    d.ellipse([cx - int(7 * s), y0 + int(52 * s), cx + int(7 * s), y0 + int(66 * s)], fill=lerp(accent, (255, 255, 255), 0.6))
    # buttons
    for i in range(3):
        d.ellipse([x0 + int(38 * s) + i * int(28 * s), y0 + int(94 * s), x0 + int(54 * s) + i * int(28 * s), y0 + int(110 * s)], fill=lerp(shade, trim, 0.3))
    # tank window with water
    rrect(d, [x0 + int(32 * s), y0 + int(122 * s), x0 + w - int(32 * s), y0 + int(196 * s)], int(8 * s), lerp(body, accent, 0.16))
    d.rectangle([x0 + int(38 * s), y0 + int(150 * s), x0 + w - int(38 * s), y0 + int(192 * s)], fill=lerp(accent, (255, 255, 255), 0.35))
    # faucet
    d.rectangle([cx - int(6 * s), y1 - int(52 * s), cx + int(6 * s), y1 - int(20 * s)], fill=trim)
    d.rectangle([cx - int(24 * s), y1 - int(28 * s), cx + int(24 * s), y1 - int(16 * s)], fill=trim)
    label(d, cx, y0 + int(206 * s), name, font, (255, 255, 255), lerp(trim, (0, 0, 0), 0.15), s)

def draw_dispenser(d, cx, base, s, body, shade, accent, trim, font, name, st):
    w = int(132 * s); h = int(220 * s)
    x0 = cx - w // 2; y1 = base; y0 = base - h
    if st == 'bottle':
        bw = int(66 * s)
        body_grad(d, [cx - bw // 2, y0 - int(58 * s), cx + bw // 2, y0 + int(12 * s)], lerp(body, accent, 0.28), lerp(shade, accent, 0.15))
        rrect(d, [cx - int(13 * s), y0 - int(72 * s), cx + int(13 * s), y0 - int(52 * s)], int(5 * s), trim)
    body_grad(d, [x0, y0, x0 + w, y1], body, shade)
    rrect(d, [x0, y0, x0 + w, y1], int(16 * s), None, outline=trim, width=3)
    d.rectangle([x0 + w - int(18 * s), y0 + int(8 * s), x0 + w, y1 - int(8 * s)], fill=lerp(shade, trim, 0.15))
    d.rectangle([x0 + int(12 * s), y0 + int(10 * s), x0 + int(24 * s), y1 - int(10 * s)], fill=lerp(body, (255, 255, 255), 0.55))
    for i, col in enumerate([accent, trim]):
        yy = y0 + int(118 * s) + i * int(50 * s)
        d.ellipse([cx - int(21 * s), yy - int(17 * s), cx + int(21 * s), yy + int(17 * s)], fill=col)
        d.ellipse([cx - int(9 * s), yy - int(7 * s), cx + int(9 * s), yy + int(7 * s)], fill=lerp(col, (255, 255, 255), 0.4))
    # LED
    d.ellipse([x0 + w - int(30 * s), y0 + int(20 * s), x0 + w - int(18 * s), y0 + int(32 * s)], fill=(40, 220, 120))
    rrect(d, [x0 + int(20 * s), y1 - int(18 * s), x0 + w - int(20 * s), y1 - int(2 * s)], int(5 * s), trim)
    label(d, cx, y0 + int(232 * s), name, font, (255, 255, 255), lerp(trim, (0, 0, 0), 0.15), s)

def draw_pump(d, cx, base, s, body, shade, accent, trim, font, name, st):
    if st == 'submersible':
        w = int(80 * s); h = int(230 * s)
        x0 = cx - w // 2; y1 = base; y0 = base - h
        body_grad(d, [x0, y0 + int(20 * s), x0 + w, y1], body, shade)
        rrect(d, [x0, y0 + int(20 * s), x0 + w, y1], int(14 * s), None, outline=trim, width=3)
        for i in range(6):
            yy = y0 + int(40 * s) + i * int(28 * s)
            d.line([(x0 + int(8 * s), yy), (x0 + w - int(8 * s), yy)], fill=lerp(shade, trim, 0.2), width=3)
        d.rectangle([cx - int(9 * s), y0 - int(20 * s), cx + int(9 * s), y0 + int(24 * s)], fill=trim)
        rrect(d, [x0 - int(10 * s), y0 + int(20 * s), x0 + w + int(10 * s), y0 + int(56 * s)], int(10 * s), accent)
        label(d, cx, y0 + int(150 * s), name, font, (255, 255, 255), lerp(trim, (0, 0, 0), 0.15), s)
    else:
        w = int(188 * s); h = int(158 * s)
        x0 = cx - w // 2; y1 = base; y0 = base - h
        body_grad(d, [x0, y0 + int(22 * s), x0 + w, y1 - int(16 * s)], body, shade)
        rrect(d, [x0, y0 + int(22 * s), x0 + w, y1 - int(16 * s)], int(26 * s), None, outline=trim, width=3)
        for i in range(6):
            xx = x0 + int(22 * s) + i * int(28 * s)
            d.rectangle([xx, y0 + int(38 * s), xx + int(8 * s), y1 - int(32 * s)], fill=lerp(shade, trim, 0.12))
        d.ellipse([x0 - int(16 * s), y0 + int(32 * s), x0 + int(32 * s), y1 - int(30 * s)], fill=lerp(shade, trim, 0.28))
        d.ellipse([x0 + w - int(32 * s), y0 + int(32 * s), x0 + w + int(16 * s), y1 - int(30 * s)], fill=lerp(body, accent, 0.22))
        d.ellipse([x0 + w - int(22 * s), y0 + int(48 * s), x0 + w - int(6 * s), y1 - int(46 * s)], fill=trim)
        d.rectangle([cx - int(11 * s), y0 - int(34 * s), cx + int(11 * s), y0 + int(26 * s)], fill=trim)
        d.rectangle([cx - int(32 * s), y0 - int(34 * s), cx + int(32 * s), y0 - int(16 * s)], fill=trim)
        d.rectangle([x0 + int(18 * s), y0 + int(36 * s), x0 + int(32 * s), y1 - int(32 * s)], fill=lerp(body, (255, 255, 255), 0.5))
        rrect(d, [x0 + int(12 * s), y1 - int(16 * s), x0 + w - int(12 * s), y1 + int(8 * s)], int(6 * s), trim)
        label(d, cx, y0 - int(52 * s), name, font, (255, 255, 255), lerp(trim, (0, 0, 0), 0.15), s)

def draw_filter(d, cx, base, s, body, shade, accent, trim, font, name, st):
    w = int(100 * s); h = int(228 * s)
    x0 = cx - w // 2; y1 = base; y0 = base - h
    body_grad(d, [x0, y0, x0 + w, y1], body, shade)
    rrect(d, [x0, y0, x0 + w, y1], int(16 * s), None, outline=trim, width=3)
    if st == 'membrane':
        for i in range(14):
            xx = x0 + int(14 * s) + i * int(5 * s)
            d.line([(xx, y0 + int(30 * s)), (xx, y1 - int(30 * s))], fill=lerp(shade, trim, 0.16), width=2)
    elif st == 'carbon':
        for i in range(5):
            yy = y0 + int(40 * s) + i * int(32 * s)
            d.ellipse([x0 + int(16 * s), yy, x0 + w - int(16 * s), yy + int(16 * s)], fill=lerp(shade, trim, 0.14))
    else:
        for i in range(8):
            yy = y0 + int(28 * s) + i * int(22 * s)
            d.line([(x0 + int(12 * s), yy), (x0 + w - int(12 * s), yy)], fill=lerp(shade, trim, 0.14), width=3)
    rrect(d, [x0 - int(9 * s), y0 - int(12 * s), x0 + w + int(9 * s), y0 + int(26 * s)], int(9 * s), accent)
    rrect(d, [x0 - int(9 * s), y1 - int(26 * s), x0 + w + int(9 * s), y1 + int(12 * s)], int(9 * s), accent)
    d.ellipse([cx - int(19 * s), y0 - int(2 * s), cx + int(19 * s), y0 + int(36 * s)], fill=trim)
    d.ellipse([cx - int(9 * s), y0 + int(8 * s), cx + int(9 * s), y0 + int(26 * s)], fill=lerp(body, (255, 255, 255), 0.35))
    d.rectangle([x0 + int(13 * s), y0 + int(34 * s), x0 + int(25 * s), y1 - int(34 * s)], fill=lerp(body, (255, 255, 255), 0.5))
    label(d, cx, y0 + int(104 * s), name, font, (255, 255, 255), lerp(trim, (0, 0, 0), 0.15), s)

def draw_spare(d, cx, base, s, body, shade, accent, trim, font, name, st):
    if st == 'faucet':
        d.rectangle([cx - int(8 * s), base - int(150 * s), cx + int(8 * s), base - int(10 * s)], fill=trim)
        d.rectangle([cx - int(8 * s), base - int(150 * s), cx + int(70 * s), base - int(130 * s)], fill=trim)
        d.rectangle([cx + int(52 * s), base - int(150 * s), cx + int(70 * s), base - int(70 * s)], fill=trim)
        d.ellipse([cx - int(28 * s), base - int(12 * s), cx + int(28 * s), base + int(24 * s)], fill=lerp(shade, trim, 0.3))
        label(d, cx, base - int(110 * s), name, font, (255, 255, 255), lerp(trim, (0, 0, 0), 0.15), s)
    elif st == 'tank':
        w = int(150 * s); h = int(160 * s)
        x0 = cx - w // 2; y1 = base; y0 = base - h
        body_grad(d, [x0, y0, x0 + w, y1], body, shade)
        rrect(d, [x0, y0, x0 + w, y1], int(18 * s), None, outline=trim, width=3)
        d.ellipse([cx - int(28 * s), y0 - int(14 * s), cx + int(28 * s), y0 + int(22 * s)], fill=accent)
        d.rectangle([x0 + int(14 * s), y0 + int(18 * s), x0 + int(26 * s), y1 - int(18 * s)], fill=lerp(body, (255, 255, 255), 0.5))
        label(d, cx, y0 + int(86 * s), name, font, (255, 255, 255), lerp(trim, (0, 0, 0), 0.15), s)
    elif st == 'lamp':
        w = int(44 * s); h = int(210 * s)
        x0 = cx - w // 2; y1 = base; y0 = base - h
        body_grad(d, [x0, y0, x0 + w, y1], (230, 238, 248), (180, 195, 214))
        rrect(d, [x0, y0, x0 + w, y1], int(10 * s), None, outline=trim, width=3)
        d.rectangle([x0 - int(10 * s), y0, x0 + w + int(10 * s), y0 + int(34 * s)], fill=trim)
        d.rectangle([x0 - int(10 * s), y1 - int(34 * s), x0 + w + int(10 * s), y1], fill=trim)
        water_drop(d, cx, y0 + int(110 * s), int(18 * s), accent)
    else:  # connector
        w = int(130 * s); h = int(120 * s)
        x0 = cx - w // 2; y1 = base; y0 = base - h
        body_grad(d, [x0 + int(18 * s), y0, x0 + w - int(18 * s), y0 + int(52 * s)], lerp(shade, trim, 0.2), lerp(shade, trim, 0.35))
        body_grad(d, [x0, y0 + int(42 * s), x0 + w, y1], body, shade)
        rrect(d, [x0, y0 + int(42 * s), x0 + w, y1], int(14 * s), None, outline=trim, width=3)
        for i in range(3):
            yy = y0 + int(60 * s) + i * int(16 * s)
            d.line([(x0 + int(16 * s), yy), (x0 + w - int(16 * s), yy)], fill=lerp(shade, trim, 0.22), width=3)
        label(d, cx, y0 + int(128 * s), name, font, (255, 255, 255), lerp(trim, (0, 0, 0), 0.15), s)

DRAW = {'purifiers': draw_purifier, 'dispensers': draw_dispenser, 'pumps': draw_pump,
        'filters': draw_filter, 'spares': draw_spare}

def render(pid, name, cat):
    seed = int(md5(pid)[:8], 16)
    scheme = SCHEMES[seed % len(SCHEMES)]
    body, shade, accent, trim = scheme
    s = 0.80 + (seed >> 3) % 22 / 100.0
    st = subtype(name, cat)
    font = _font(int(20 * s * S))

    img = Image.new('RGBA', (W * S, H * S), (255, 255, 255, 255))
    d = ImageDraw.Draw(img)
    vgrad(d, (0, 0, W * S, H * S), (247, 250, 253), (226, 235, 242))
    glow = Image.new('RGBA', img.size, (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse([W*S*0.16, H*S*0.04, W*S*0.84, H*S*0.72], fill=(255, 255, 255, 120))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(64)))

    cx = W * S // 2
    base = int(H * S * 0.80)
    floor_shadow(img, cx, base + int(32 * S), int(215 * S), int(38 * S))
    d = ImageDraw.Draw(img)
    DRAW.get(cat, draw_purifier)(d, cx, base, s * S, body, shade, accent, trim, font, name, st)

    # reflection
    refl = img.crop((0, int(H*S*0.58), W*S, base + int(12*S))).transpose(Image.FLIP_TOP_BOTTOM)
    alpha = Image.new('L', refl.size, 0)
    ad = ImageDraw.Draw(alpha)
    for y in range(refl.size[1]):
        ad.line([(0, y), (refl.size[0], y)], fill=int(65 * (1 - y / refl.size[1])))
    refl.putalpha(alpha)
    img.alpha_composite(refl, (0, base + int(12*S)))

    return img.resize((W, H), Image.LANCZOS).convert('RGB')

def main():
    os.makedirs(IMG_DIR, exist_ok=True)
    con = sqlite3.connect(DB); con.row_factory = sqlite3.Row
    rows = con.execute('SELECT id, name_en, category FROM products').fetchall()
    print('products:', len(rows))
    for r in rows:
        render(r['id'], r['name_en'], r['category']).save(os.path.join(IMG_DIR, r['id'] + '.png'), 'PNG')
        con.execute('UPDATE products SET image=? WHERE id=?', ('img/products/' + r['id'] + '.png', r['id']))
    con.commit(); con.close()
    print('done ->', IMG_DIR)

if __name__ == '__main__':
    main()
