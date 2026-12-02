// Seed Firestore products from the legacy SQLite DB (server/data/califnco.db).
// Reads the 55 products (with photorealistic images) and upserts them into Firestore.
// Run once:  node src/data/seed-firestore.js
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const db = require('../db');

const SQLITE = path.join(__dirname, '..', '..', 'data', 'califnco.db');

(async () => {
  const src = new DatabaseSync(SQLITE);
  const rows = src.prepare('SELECT * FROM products').all();
  src.close();
  console.log('products in sqlite:', rows.length);

  for (const r of rows) {
    await db.upsertProduct(r.id, {
      category: r.category,
      price: r.price,
      wholesalePrice: r.wholesale_price,
      image: r.image,                 // e.g. img/products/<id>.jpg
      stock: r.stock,
      name_en: r.name_en, name_ru: r.name_ru, name_es: r.name_es,
      desc_en: r.desc_en, desc_ru: r.desc_ru, desc_es: r.desc_es,
    });
    process.stdout.write('.');
  }
  console.log('\nseeded to', db.usingFirestore() ? 'FIRESTORE' : 'memory', ':', rows.length, 'products');
  process.exit(0);
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
