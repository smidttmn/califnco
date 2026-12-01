# Califnco Constitution
<!-- E-Commerce Water Purifier Platform — Round 1 Technical Assignment -->

## Sync Impact Report
<!-- temporary scratch, remove before commit -->
- Version change: (none) → 1.0.0
- Added sections: all (initial ratification)
- Modified principles: none
- Removed sections: none
- Deferred TODOs: none

## Core Principles

### I. Free-Tier Only (₹0 Cost)
Every component MUST run on free tiers or zero-cost self-hosted tools. Firebase
Spark plan, Firebase FCM, Cloudinary/ImgBB, Razorpay test mode (rzp_test_),
OpenStreetMap/MapTiler/Geoapify, EmailJS/TextBee. No paid APIs, no credit cards,
no KYC. When a suggested tool is unavailable, use a zero-cost alternative that
achieves the same result and state the reason.

### II. Quality over Quantity
A few polished, working features MUST score higher than many broken ones. Ship
complete, bug-free flows (Customer → Cart → Checkout → Order → Admin) before
adding scope. No half-built screens.

### III. Trilingual (ru / en / es-MX)
The app and the landing site MUST support three locales: Russian, English, and
Mexican Spanish. All user-facing strings go through i18n — no hardcoded UI text.
Default locale: English; user can switch in-app and on the site.

### IV. Realistic Data & Imagery
Catalog of 50+ items (purifiers, dispensers, pumps, filters, spares). AI/mock
data is acceptable, but product images MUST match product names and look clean
and realistic. No placeholder/gray-box images.

### V. Firebase-First Backend
Authentication (Auth), database (Firestore), and push (FCM) are the core
integration contract. Roles: Customer, Dealer, Admin. The Admin Panel MUST sync
live with app actions (order placed → admin sees it → Firestore reflects it) —
this exact sync flow is the required screen-recording demo.

### VI. Spec-Driven & Documented
Work follows the Spec Kit workflow (constitution → specify → plan → tasks →
implement → converge). Every stage is documented and reported. Interim results
are saved to the repo and reports go to the home Telegram after each stage.

## Constraints & Stack

- Mobile: cross-platform framework (Flutter) targeting Android, APK build.
- Backend/API: Node.js or compatible, deployable to the project server
  (10.1.72.120) behind the califnco.faceartstore.com domain (nginx-ui managed).
- Landing site: trilingual, download-APK button beside the login button.
- Admin Panel: deployable live (Vercel-compatible or served from project server).
- Payments: Razorpay test mode (zero KYC). Maps: OpenStreetMap/MapTiler/Geoapify.
- AI Automation: daily Instagram post with AI-generated image + AI caption/hashtags
  via a scheduled workflow (n8n/Make or script + Meta Graph API + AI image/caption).

## Development Workflow

- Spec-first: no feature code before `/speckit.implement`.
- Verify each build (compile, run, lint) before claiming done.
- Delegate routine boilerplate to sub-agents; always verify sub-agent output.
- Keep secrets out of commits; use env/config for keys.

## Governance

This constitution supersedes ad-hoc practices for this project. Amendments
require a documented change, version bump (semver), and a Sync Impact Report.
All work MUST comply with the Core Principles; complexity beyond them must be
justified. Use the Spec Kit templates under `.specify/templates/` for runtime
development guidance.

**Version**: 1.0.0 | **Ratified**: 2026-12-01 | **Last Amended**: 2026-12-01
