# Califnco — Structure & Scenario Status

E-commerce «Water Purifier» — full-stack, free tools (₹0). This document is the
reviewer's map: what lives where, and which user scenarios are fully working.

## Project layout (clean, reviewable)

```
califnco/
├── landing/                  # 🌐 PUBLIC STORE — the one site at https://califnco.faceartstore.com/
│   ├── index.html            #    shell: sticky header, hero, catalog, footer
│   ├── catalog.js            #    catalog grid + filters + product detail modal
│   ├── store.js              #    FULL purchase cycle: cart drawer · auth · checkout (address+payment) · order confirmation · account/LK
│   ├── app.js                #    i18n (en / ru / es-MX)
│   └── styles.css            #    design system (Fraunces/Outfit, navy/aqua)
│
├── server/                   # ⚙️ REST API (Node.js + Express)
│   ├── firebase-service-account.json   # Firebase creds (git-ignored)
│   └── src/
│       ├── index.js          #    app, routes, static, /api/users, firestore-dump
│       ├── db.js             #    Firebase Firestore data layer (memory fallback)
│       ├── middleware/auth.js#    JWT + role guard (customer/dealer/admin)
│       ├── routes/           #    auth · products · orders · service · dealers · payments · notifications
│       └── data/seed-firestore.js  # seed 55 products into Firestore
│
├── admin/                    # 🛠 ADMIN CRM (deployed on Vercel)
│   └── index.html            #    Orders · Users · Dealers · Service (management only, no catalog)
│
├── android/                  # 📱 MOBILE APP (Android APK)
│   ├── build.sh              #    offline APK build (aapt2→javac→d8→apksigner, no gradle)
│   ├── AndroidManifest.xml · src/…/MainActivity.java   # WebView shell
│   └── assets/www/           #    the store SPA (catalog, cart, checkout, orders, profile, admin) — same API
│
├── ai/                       # 🤖 AI automation (daily Instagram post)
│   ├── post.js               #    AI image + AI caption (Pollinations) → publish/demo
│   └── products.json · README.md
│
├── tools/                    # build/ops helpers (image gen, video recording, deploys)
├── docs/                     # API.md · cover-letter.md · submission-package.md · screenshots · video
└── .specify/                 # Spec Kit (constitution, spec, plan, tasks)
```

**One source of truth for the API contract:** `docs/API.md`.
**Data model:** users · products · orders · service_bookings · dealer_applications · notifications (Firestore).

## User scenarios — status

| # | Scenario | Where | Status |
|---|----------|-------|--------|
| 1 | Browse catalog + filter (55 items, 3 locales) | `/` | ✅ full |
| 2 | Product detail (image, price, description, qty) | `/` (modal) | ✅ full |
| 3 | Add to cart (shared cart, live badge) | `/` | ✅ full |
| 4 | **Cart drawer** (qty, remove, subtotal) | `/` | ✅ full |
| 5 | **Checkout** (address + card/COD payment form) | `/` | ✅ full |
| 6 | **Place order → confirmation** | `/` | ✅ full |
| 7 | **Customer LK** (order history + profile) | `/` (Account) | ✅ full |
| 8 | Register / Login (customer & dealer) | `/` | ✅ full |
| 9 | Dealer: wholesale prices + bulk orders | `/` / `/app/` | ✅ full |
| 10 | **Admin CRM**: orders, users, dealers, service | Vercel `califnco-admin2.vercel.app` | ✅ full |
| 11 | Live sync: order → admin sees it | app ↔ admin | ✅ full (Firestore) |
| 12 | Trilingual (en/ru/es-MX) everywhere | all | ✅ full |
| 13 | AI automation (daily IG post, cron 09:00) | `ai/` | ✅ demo publish* |
| 14 | Mobile app (Android APK, same store) | `android/` | ✅ full |
| 15 | Razorpay payment | checkout | ✅ test mode (mock w/o keys) |

\* AI image + caption generate for real (Pollinations); real Instagram publish needs a Meta `instagram_content_publish` token (stated free-tier alternative).

## How to review by hand

1. **Store** — open `https://califnco.faceartstore.com/`: browse → click product → add to cart → cart → checkout → register → address + card → confirm → Account → order history.
2. **Admin** — `https://califnco-admin2.vercel.app` (login `demo.admin@califnco.com` / `demo1234`): Orders / Users / Dealers / Service.
3. **Mobile** — download APK from the landing's Download button (or `/downloads/Califnco.apk`).
4. **API** — `https://califnco.faceartstore.com/api/health` → `{status:ok, db:firestore}`.

## Credentials (demo)
- Admin: `demo.admin@califnco.com` / `demo1234`
- Customer: `demo.customer@califnco.com` / `demo1234`
- Dealer: register, then apply as dealer (admin approves → wholesale prices).
