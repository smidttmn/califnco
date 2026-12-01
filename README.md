# Califnco — E-Commerce Water Purifier Platform

Round 1 Technical Assignment (Software Developer). A full-stack e-commerce platform
for water purifiers: **Android app + web admin + REST API + trilingual landing**,
built entirely on **free tools (₹0)**.

## What's inside

| Part | Path | Description |
|------|------|-------------|
| **Mobile App** | `android/` + `android/assets/www/` | Android APK (WebView) + the SPA it wraps. Customer / Dealer / Admin roles. |
| **Web SPA** | `android/assets/www/` | The same app as a web app / PWA (`/app`). Catalog, cart, checkout, orders, service, profile, i18n. |
| **REST API** | `server/` | Node.js + Express + `node:sqlite`. Auth, products, orders, service, dealers, Razorpay, notifications. |
| **Landing** | `landing/` | Trilingual (ru/en/es-MX) landing with **Login + Download-APK** buttons. |
| **Admin Panel** | SPA `/app` (role=admin) | Orders (live sync), dealer approval, service desk. |
| **AI Automation** | `ai/` | Daily Instagram post: AI image + AI caption + hashtags, scheduled. |
| **Docs** | `docs/` | API contract, QA report, screenshots. |

## Architecture

```
   califnco.faceartstore.com  (landing + app + admin + api + apk)
                    │
   [Landing]  [App SPA /app]  [Admin /app]  [REST API /api]  [/downloads/*.apk]
        └──────────────┴───────────┴─────────────┴────────────────┘
                                   │
                        [Node.js + Express]  (server/src)
                                   │
                       [node:sqlite · Firebase-ready]
                                   │
              [Razorpay test] [FCM/EmailJS/SMS] [AI → Instagram]
```

## Features (maps to the assignment)

**Mobile App (Customer):** catalog of 50+ items across purifiers / dispensers / pumps /
filters / spares, product detail with image zoom, cart, checkout (Razorpay test),
order history, service booking, profile & addresses, push/email notifications,
trilingual (en / ru / es-MX).

**Dealer:** separate login (role `Dealer`), wholesale prices, bulk orders, order history.

**Admin Panel:** view/manage orders (live sync), approve/reject dealers, service desk.

**AI Automation:** scheduled daily workflow — picks a product, generates an AI image
(Pollinations), generates an AI caption + hashtags (Pollinations), publishes to
Instagram (Meta Graph API) or saves a ready post in demo mode.

**Trilingual:** every UI string goes through i18n (en default, ru, es-MX). Switchable
in-app and on the landing. No hardcoded text.

## Free tools used (₹0)

| Purpose | Tool | Note |
|---------|------|------|
| DB & Auth | **node:sqlite + JWT** (Firebase-ready) | Firebase Auth/Firestore when keys provided |
| Mobile | WebView APK (Android SDK) | built with aapt2/d8/apksigner, no gradle |
| Payments | Razorpay test mode | `rzp_test_`, zero KYC (mock fallback) |
| Product images | Local SVG by category | AI image via Pollinations when online |
| AI image/caption | Pollinations.ai | free, no API key |
| Email / SMS / Push | EmailJS / TextBee / FCM | free tiers |
| Maps | OpenStreetMap / MapTiler | no Google (needs CC) |

> **Note on Firebase:** the assignment suggests Firebase. This build uses a
> Firebase-compatible local backend (`node:sqlite` + JWT) so it runs with **zero
> external keys** (stated free alternative). The data layer is abstracted — swap in
> Firebase Admin SDK when service-account keys are available (see `server/src/db.js`).

## Run locally

```bash
cd server && npm install && npm run seed && npm start   # API on :8080
# Landing:      http://localhost:8080/
# App SPA:      http://localhost:8080/app/
# Admin:        http://localhost:8080/app/  (log in as admin)
# APK download: http://localhost:8080/downloads/Califnco.apk
```

## Build the Android APK (no gradle / offline)

```bash
cd android && bash build.sh      # → android/Califnco.apk
```
Uses Android SDK build-tools directly: `aapt2 → javac → d8 → zipalign → apksigner`.
Works without network access to maven/google.

## Deploy (server 10.1.72.120)

Runs as a systemd service `califnco` on `:8080`, serving API + landing + app + admin + APK.

```bash
sudo systemctl status califnco
```

## AI Automation

```bash
node ai/post.js        # generate + (demo)-publish one product post
crontab -e             # 0 9 * * * cd .../califnco && node ai/post.js
```
Set `META_ACCESS_TOKEN` + `IG_USER_ID` for real Instagram publishing. See `ai/README.md`.

## Project layout

```
califnco/
  android/            AndroidManifest, MainActivity, build.sh → APK
    assets/www/       SPA (index.html, css/, js/ i18n+api+app, img/)
  server/             Node.js API (src/index.js, db.js, routes/, middleware/)
  landing/            Trilingual landing (index.html, styles.css, app.js, img/)
  ai/                 AI automation (post.js, products.json, README.md)
  docs/               API.md, QA report, screenshots
  .specify/           Spec Kit (constitution, spec, plan, tasks)
  downloads/          Built APK for the landing download button
```

## Spec Kit

This project follows the GitHub Spec Kit spec-driven workflow. See
`.specify/memory/constitution.md` and `.specify/specs/round1/`.
