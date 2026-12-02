# Implementation Plan: Califnco Platform

**Date**: 2026-12-01 | **Spec**: `.specify/specs/round1/spec.md`

## Architecture Overview

```
                       califnco.faceartstore.com
                                  │ (nginx-ui reverse proxy on 10.1.72.120)
        ┌─────────────────────────┼─────────────────────────┐
        │                         │                         │
   [Landing]                [Admin Panel]              [REST API]
   trilingual HTML          SPA (React/Vue)           Node.js + Express
   Login + APK dl           orders/dealers/service    port 8080
        │                         │                         │
        └─────────────┬───────────┴─────────────┬───────────┘
                      │                         │
                 [Android APK]            [Data Layer]
                 Flutter app              Firebase Firestore
                 Customer/Dealer/Admin    (or SQLite fallback)
                      │                         │
                 [Razorpay test]           [FCM / EmailJS / SMS]
                 [MapTiler/OSM]            [AI Automation → Instagram]
```

## Stack (free-tier ₹0)

| Layer | Choice | Notes |
|-------|--------|-------|
| Mobile | **Flutter** → Android APK | cross-platform, single codebase |
| API | **Node.js + Express** on 10.1.72.120 | REST, JWT auth, roles |
| DB | **Firebase Firestore** (Spark) | fallback: SQLite (self-hosted) |
| Auth | **Firebase Auth** | fallback: JWT local auth |
| Push | **Firebase FCM** | free |
| Images | **Cloudinary / ImgBB** | Firebase Storage not free |
| Payments | **Razorpay test mode** | rzp_test_, zero KYC |
| Maps | **MapTiler / OpenStreetMap** | no Google (needs CC) |
| Email | **EmailJS** | free |
| SMS | **TextBee** | free |
| Landing | static **HTML/JS + i18n** | ru/en/es-MX |
| Admin | **React/Vue SPA** | Vercel-compatible |
| AI Image | **Hugging Face Inference** | free |
| AI Caption | **Groq / Gemini** | free |
| Scheduler | **cron / n8n** | daily 1 post |

## Components & Interfaces

### 1. REST API (Node.js)
- `POST /api/auth/login|register` → JWT + role
- `GET /api/products` (locale-aware) · `GET /api/products/:id`
- `POST /api/orders` · `GET /api/orders` (own/admin) · `PATCH /api/orders/:id/status`
- `POST /api/service` · `GET /api/service`
- `POST /api/dealers/apply` · `PATCH /api/dealers/:id` (approve/reject)
- `POST /api/payments/razorpay/order` · `POST /api/payments/razorpay/verify`
- `POST /api/notifications/email|sms|push`
- Health: `GET /api/health`

### 2. Flutter App (Android)
- Role-based navigation: Customer / Dealer / Admin
- Screens: Login, Catalog, Product Detail (lightbox/zoom), Cart, Checkout,
  Orders, Service Booking, Profile, Dealer dashboard, Admin dashboard
- i18n: en (default), ru, es-MX via `flutter_localizations` + ARB files
- State: Provider/Riverpod · API client: Dio · Razorpay SDK · MapTiler map

### 3. Landing (trilingual)
- Hero + product highlights + **Login button + Download-APK button (adjacent)**
- Locale switcher (ru/en/es-MX) · APK served from `/downloads/*.apk`
- Link to Admin Panel

### 4. Admin Panel
- Orders table (live sync), Dealer approval, Service desk
- Same API + Firestore listeners for live update

### 5. AI Automation
- Daily cron: pick product → HuggingFace image → Groq/Gemini caption+hashtags →
  Cloudinary host → Meta Graph API publish (token) / demo fallback
- Ready-to-connect: env `META_ACCESS_TOKEN`, `IG_USER_ID`

## Data Model (Firestore / SQLite mirror)

- users(id, role, name, email, phone, addresses[], locale)
- products(id, name_en/ru/es, category, price, wholesale_price, image, stock)
- orders(id, user_id, items[], total, status, type, created_at)
- service_bookings(id, user_id, product, date, address, status)
- dealer_applications(id, user_id, status)

## Deployment

- **Server 10.1.72.120** (credentials provided separately): API + Landing + Admin + APK hosting (nginx)
- **Domain** califnco.faceartstore.com via nginx-ui reverse proxy
- **Admin Panel** also deployable to Vercel
- **APK** built via `flutter build apk` → `/downloads/Califnco.apk`

## Risks & Alternatives

- Firebase keys pending → self-hosted Auth/Firestore/FCM emulator (stated alt).
- Meta token pending → workflow ready + demo mode (stated alt).
- Deadline tight → prioritize P1+P2 (core purchase + admin sync demo), then P5/P6.
