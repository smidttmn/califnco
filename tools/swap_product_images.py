#!/usr/bin/env python3
"""Swap catalog product images: local PNG renders -> photorealistic AI JPGs.

Copies ai/out/products/<id>.jpg over android/assets/www/img/products/ and points
the DB `image` column at the JPG. Products without an AI JPG keep their PNG render
so nothing is ever broken. Run after gen_ai_images.js accumulates enough.

Run:  python3 tools/swap_product_images.py
"""
import os, glob, shutil, sqlite3

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'ai', 'out', 'products')
DST = os.path.join(ROOT, 'android', 'assets', 'www', 'img', 'products')
DB = os.path.join(ROOT, 'server', 'data', 'califnco.db')

os.makedirs(DST, exist_ok=True)
jpgs = {os.path.splitext(os.path.basename(f))[0] for f in glob.glob(os.path.join(SRC, '*.jpg'))}
print('AI JPGs available:', len(jpgs))

con = sqlite3.connect(DB); con.row_factory = sqlite3.Row
rows = con.execute('SELECT id FROM products').fetchall()
swapped = 0
for r in rows:
    pid = r['id']
    if pid in jpgs:
        shutil.copy(os.path.join(SRC, pid + '.jpg'), os.path.join(DST, pid + '.jpg'))
        con.execute('UPDATE products SET image=? WHERE id=?', ('img/products/' + pid + '.jpg', pid))
        swapped += 1
    # else: leave PNG render + DB as-is
con.commit(); con.close()
print(f'swapped {swapped}/{len(rows)} products to photorealistic JPG')
print('remaining PNG renders:', len(rows) - swapped)
