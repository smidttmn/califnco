// Data layer — node:sqlite (built-in, no native build). Firebase Firestore-optional.
// Same collection shapes the app/admin expect (see docs/API.md).
const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = process.env.DB_FILE || path.join(DATA_DIR, 'califnco.db');

let db = null;

function init() {
  if (process.env.FIREBASE_PROJECT_ID) {
    // Firebase path: initialize admin SDK here when service-account is provided.
    // Fall back to SQLite so the platform runs without external keys.
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });
  db = new DatabaseSync(DB_FILE);
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, name TEXT, email TEXT UNIQUE, password_hash TEXT,
      role TEXT DEFAULT 'customer', phone TEXT, addresses TEXT DEFAULT '[]',
      locale TEXT DEFAULT 'en', created_at TEXT
    );
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY, category TEXT, price REAL, wholesale_price REAL,
      image TEXT, stock INTEGER, name_en TEXT, name_ru TEXT, name_es TEXT,
      desc_en TEXT, desc_ru TEXT, desc_es TEXT
    );
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY, user_id TEXT, items TEXT, total REAL,
      status TEXT DEFAULT 'pending', type TEXT DEFAULT 'retail',
      address TEXT, payment TEXT, created_at TEXT
    );
    CREATE TABLE IF NOT EXISTS service_bookings (
      id TEXT PRIMARY KEY, user_id TEXT, product_id TEXT, date TEXT,
      address TEXT, notes TEXT, status TEXT DEFAULT 'pending', created_at TEXT
    );
    CREATE TABLE IF NOT EXISTS dealer_applications (
      id TEXT PRIMARY KEY, user_id TEXT, company TEXT, notes TEXT,
      status TEXT DEFAULT 'pending', created_at TEXT
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY, user_id TEXT, channel TEXT, to_addr TEXT,
      subject TEXT, body TEXT, status TEXT, created_at TEXT
    );
  `);
  return db;
}

function getDb() {
  if (!db) init();
  return db;
}

module.exports = { init, getDb };
