# Tasks: Califnco Round 1

**Spec**: spec.md · **Plan**: plan.md · **Deadline**: 2026-12-02 23:59 IST

Priority: P1 core (must) → P2 sync demo → P3 dealer → P5/P6 i18n+landing → P7 AI.
Legend: [SELF] core/logic · [AGENT] routine boilerplate (verify output) · [DONE]

## Phase 0 — Scaffolding
- [DONE] 0.1 Constitution, spec, plan, tasks (speckit)
- [SELF] 0.2 Repo structure: `app/` (Flutter), `server/` (Node API), `landing/`, `admin/`, `ai/`
- [SELF] 0.3 Seed data: 50+ products (3 locales, categories, prices, images)

## Phase 1 — Backend API (server/)
- [SELF] 1.1 Express app, config, health, CORS, static /downloads
- [AGENT] 1.2 Auth (register/login, JWT, roles: customer/dealer/admin)
- [SELF] 1.3 Products API (locale-aware, categories)
- [SELF] 1.4 Orders API (create, list own/admin, status update) + live sync hooks
- [AGENT] 1.5 Service bookings + dealer applications APIs
- [SELF] 1.6 Razorpay order+verify (test) · 1.7 Notifications (email/sms/push stubs)
- [SELF] 1.8 Data layer abstraction: Firebase Firestore OR SQLite fallback

## Phase 2 — Flutter App (app/)
- [AGENT] 2.1 Flutter project, routing, theme, i18n (en/ru/es-MX ARB)
- [SELF] 2.2 Auth + role-based navigation
- [SELF] 2.3 Catalog grid + Product Detail (lightbox/zoom)
- [SELF] 2.4 Cart + Checkout (Razorpay) + Order history
- [AGENT] 2.5 Service booking + Profile + Address (MapTiler/OSM)
- [SELF] 2.6 Dealer dashboard (wholesale, bulk orders)
- [SELF] 2.7 Admin dashboard (orders, dealers, service)
- [SELF] 2.8 FCM push wiring + build release APK

## Phase 3 — Landing + Admin
- [SELF] 3.1 Landing trilingual (ru/en/es-MX), Login + adjacent Download-APK
- [SELF] 3.2 Admin Panel SPA (orders live, dealers, service) — Vercel-ready
- [SELF] 3.3 Serve APK from /downloads on landing

## Phase 4 — AI Automation (ai/)
- [SELF] 4.1 Daily workflow: pick product → AI image (HF) → AI caption (Groq/Gemini)
- [SELF] 4.2 Meta Graph API publish (token) + demo fallback + cron schedule

## Phase 5 — Deploy & Verify
- [SELF] 5.1 Server 10.1.72.120: API+landing+admin+APK, nginx
- [SELF] 5.2 Domain califnco.faceartstore.com via nginx-ui
- [SELF] 5.3 End-to-end verify: order → admin → DB sync (record flow)
- [SELF] 5.4 Reports to Telegram per stage

## Open dependencies
- Firebase project/keys (user) → else SQLite/Auth fallback
- Meta Graph API token (user) → else ready workflow + demo
