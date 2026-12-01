# Feature Specification: Califnco — E-Commerce Water Purifier Platform

**Feature Branch**: `round1-califnco`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Califnco Round 1 assignment — Android e-commerce water
purifier app (Customer/Dealer/Admin) + backend + trilingual landing with APK download +
AI automation for daily Instagram posting. Free tools only."

## User Scenarios & Testing *(mandatory)*

### P1 — Customer buys a purifier (core flow)
Customer browses the 50+ catalog, views product detail with realistic image, adds to
cart, checks out (Razorpay test), places order. Order appears in order history.
**Independently testable:** a customer can complete a purchase end-to-end.

### P2 — Admin manages orders (sync demo)
Admin logs in to the Admin Panel, sees the new order appear automatically (live sync
with Firestore), views/updates order status. This order → admin → DB sync is the
required screen-recording flow.

### P3 — Dealer places bulk orders
Dealer logs in with role "Dealer", sees the same catalog at wholesale prices, places
bulk orders, views order history.

### P4 — Service booking & profile
Customer books a service visit, manages profile/address (OpenStreetMap/MapTiler
address picker), receives push notification (FCM) and email (EmailJS).

### P5 — Trilingual experience
All of the above works in English, Russian, and Mexican Spanish — switchable in-app
and on the landing site.

### P6 — Landing with APK download
Public landing at califnco.faceartstore.com shows the product, has a Login button and
an adjacent Download-APK button (ru/en/es-MX), and links to the Admin Panel.

### P7 — AI Automation (Instagram)
A scheduled workflow posts one product daily to Instagram with an AI-generated image
and AI-generated caption + hashtags, fully automated (no manual work).

## Requirements *(mandatory)*

### Functional
- **Catalog**: 50+ items across purifiers, dispensers, pumps, filters, spares. Mock
  data OK, images MUST match names and look clean/realistic.
- **Customer**: catalog, product detail (lightbox/zoom), cart, checkout (Razorpay
  test), order history, service booking, profile, push notifications.
- **Dealer**: separate login (role Dealer), wholesale prices, bulk orders, history.
- **Admin Panel**: view/manage orders, approve/reject dealers, service desk. Deployed
  live (Vercel-compatible).
- **Payments**: Razorpay test mode (rzp_test_ keys, zero KYC).
- **Maps/Address**: OpenStreetMap, MapTiler, or Geoapify (no Google Maps).
- **Notifications**: EmailJS (email), TextBee (SMS), Firebase FCM (push).

### Non-Functional
- Free-tier only (₹0). No paid APIs/credit cards/KYC.
- Trilingual (ru/en/es-MX) via i18n, no hardcoded UI strings.
- Quality over quantity: polished, bug-free flows over broad broken scope.
- Cross-platform framework (Flutter) → Android APK build.

### Key Entities
- **User** (id, role: customer|dealer|admin, name, email, phone, addresses, locale)
- **Product** (id, name[3 locales], category, price, wholesalePrice, image, stock)
- **Order** (id, userId, items[], total, status, type: retail|bulk, createdAt)
- **ServiceBooking** (id, userId, product, date, address, status)
- **DealerApplication** (id, userId, status: pending|approved|rejected)

## Success Criteria *(mandatory)*

- **SC1**: Customer places an order in the app; Admin Panel shows it live; Firestore
  (or synced DB) reflects it — all three visible in one recording.
- **SC2**: Catalog shows 50+ products with realistic matching images in all 3 locales.
- **SC3**: Dealer logs in and orders at wholesale price.
- **SC4**: Landing page (trilingual) offers Login + adjacent Download-APK that serves
  a working Android APK.
- **SC5**: AI automation produces a daily Instagram post (image + caption + hashtags)
  on schedule without manual input.
- **SC6**: Razorpay test checkout completes; EmailJS/FCM notifications fire.

## Assumptions
- Firebase project/keys provided by user (else a self-hosted backend emulating the
  Auth/Firestore/FCM contract is used and stated as the alternative).
- Instagram (Meta Graph API) token needed for real posting; otherwise the workflow is
  delivered ready-to-connect and/or demo mode is shown (stated as alternative).
- Project server 10.1.72.120 behind califnco.faceartstore.com (nginx-ui managed).
