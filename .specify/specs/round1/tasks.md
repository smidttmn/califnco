# Tasks: Califnco Round 1

**Spec**: spec.md · **Plan**: plan.md · **Deadline**: 2026-12-02 23:59 IST

Priority: P1 core (must) → P2 sync demo → P3 dealer → P5/P6 i18n+landing → P7 AI.
Legend: [x] done · [~] partial · [ ] not done

## Phase 0 — Scaffolding
- [x] 0.1 Constitution, spec, plan, tasks (speckit)
- [x] 0.2 Repo structure: `server/` (Node API), `android/` (app+APK), `landing/`, `ai/`, `tools/`
- [x] 0.3 Seed data: 55 products (3 locales, categories, prices, photorealistic images)

## Phase 1 — Backend API (server/) — Firebase Firestore
- [x] 1.1 Express app, config, health, CORS, static /downloads
- [x] 1.2 Auth (register/login, JWT, roles: customer/dealer/admin)
- [x] 1.3 Products API (locale-aware, categories)
- [x] 1.4 Orders API (create, list own/admin, status update) + live sync
- [x] 1.5 Service bookings + dealer applications APIs
- [x] 1.6 Razorpay order+verify (test) · 1.7 Notifications (email/sms/push, free-tier fallback)
- [x] 1.8 Data layer: **Firebase Firestore** (primary) + memory fallback; seeded 55 products

## Phase 2 — App (SPA → Android WebView APK)
- [x] 2.1 SPA, routing, theme, i18n (en/ru/es-MX)
- [x] 2.2 Auth + role-based navigation
- [x] 2.3 Catalog grid + Product Detail (lightbox/zoom)
- [x] 2.4 Cart + Checkout (Razorpay) + Order history
- [~] 2.5 Service booking + Profile (есть) · Address/MapTiler — НЕТ (не заявляем)
- [x] 2.6 Dealer dashboard (wholesale, bulk orders)
- [x] 2.7 Admin dashboard (orders, dealers, service)
- [x] 2.8 Build release APK (offline aapt2/d8/apksigner)

## Phase 3 — Landing + Admin
- [x] 3.1 Landing trilingual (ru/en/es-MX), Login + adjacent Download-APK, photorealistic
- [x] 3.2 Admin Panel — DEPLOYED на Vercel (califnco-admin2.vercel.app): заказы, пользователи, дилеры, сервис
- [x] 3.3 Serve APK from /downloads on landing

## Phase 4 — AI Automation (ai/)
- [x] 4.1 Daily workflow: pick product → AI image (Pollinations) → AI caption (Pollinations)
- [~] 4.2 Meta Graph API publish: demo fallback + cron (0 9 * * *); реальный токен недоступен

## Phase 5 — Deploy & Verify
- [x] 5.1 Server 10.1.72.120: API+landing+admin+APK (systemd `califnco`)
- [x] 5.2 Domain califnco.faceartstore.com — работает (http://)
- [x] 5.3 End-to-end verify: order → admin → Firestore sync (видео записано)
- [x] 5.4 Reports to Telegram per stage

## P1 bonuses
- [x] Dark mode (toggle в профиле)
- [x] Lightbox / image zoom
- [x] Maps/addresses (OpenStreetMap embed в оформлении заказа) — 4 пт
- [ ] WhatsApp/WAHA bonus — пропущено

## Open dependencies (у владельца)
- [ ] Залить видео на Google Drive («Anyone with link») + ссылка на код
- [ ] (Опц.) Vercel-деплой admin (нужен аккаунт)
- [ ] (Опц.) Meta Instagram token (IG Professional + продукт) → реальный постинг
