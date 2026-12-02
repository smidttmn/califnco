# Califnco — Платформа электронной коммерции для водоочистителей

Техническое задание Round 1 (Software Developer). Full-stack платформа электронной
коммерции для водоочистителей: **Android-приложение + веб-админка + REST API +
трёхъязычный лендинг**, собранная полностью на **бесплатных инструментах (₹0)**.

> Английская версия документации — в [README.md](README.md).

## Что внутри

| Часть | Путь | Описание |
|------|------|-------------|
| **Мобильное приложение** | `android/` + `android/assets/www/` | Android APK (WebView) + SPA внутри. Роли: Клиент / Дилер / Админ. |
| **Веб-SPA** | `android/assets/www/` | То же приложение как веб/PWA (`/app`). Каталог, корзина, оформление, заказы, сервис, профиль, i18n. |
| **REST API** | `server/` | Node.js + Express + `node:sqlite`. Auth, товары, заказы, сервис, дилеры, Razorpay, уведомления. |
| **Лендинг** | `landing/` | Трёхъязычный (ru/en/es-MX) лендинг с кнопками **Вход + Скачать APK**. |
| **Админ-панель** | SPA `/app` (роль admin) | Заказы (live-синхронизация), одобрение дилеров, сервис-деск. |
| **AI-автоматизация** | `ai/` | Ежедневный пост в Instagram: AI-картинка + AI-подпись + хэштеги, по расписанию. |
| **Документация** | `docs/` | Контракт API, QA-отчёт, скриншоты, гайды. |

## Архитектура

```
   califnco.faceartstore.com  (лендинг + приложение + админка + api + apk)
                    │
   [Лендинг]  [App SPA /app]  [Админка /app]  [REST API /api]  [/downloads/*.apk]
        └──────────────┴───────────┴─────────────┴────────────────┘
                                   │
                        [Node.js + Express]  (server/src)
                                   │
                       [node:sqlite · Firebase-ready]
                                   │
              [Razorpay test] [FCM/EmailJS/SMS] [AI → Instagram · WhatsApp]
```

## Возможности (соответствие заданию)

**Мобильное приложение (Клиент):** каталог 55+ товаров (очистители / диспенсеры /
насосы / фильтры / запчасти), карточка товара с зумом, корзина, оформление заказа
(адрес + доставка: почта / DHL / FedEx / самовывоз), история заказов, запись на
сервис, профиль и адреса, push/email-уведомления, три языка (en / ru / es-MX),
тёмная/светлая тема (авто + ручная), бургер-меню.

**Дилер:** отдельный вход (роль `Dealer`), оптовые цены, объёмные заказы, история.

**Админ-панель:** просмотр/управление заказами (live-синхронизация), одобрение/отклонение
дилеров, сервис-деск.

**AI-автоматизация:** ежедневный workflow — выбирает товар, генерирует AI-изображение
(Pollinations), генерирует подпись + хэштеги, публикует в Instagram (Meta Graph API)
и в WhatsApp Status (через wa-bridge) либо сохраняет готовый пост в демо-режиме.

**Три языка:** каждый текст UI проходит через i18n (en по умолчанию, ru, es-MX).
Переключение в приложении и на лендинге, авто-определение региона. Валюта синхронна
с языком: `$` (EN) / `₽` (RU) / `MX$` (ES). Без захардкоженного текста.

## Бесплатные инструменты (₹0)

| Назначение | Инструмент | Примечание |
|---------|------|-------------|
| БД и Auth | **Firebase Firestore** (или `node:sqlite` + JWT) | Firebase Auth/Firestore при наличии ключей |
| Мобильное | WebView APK (Android SDK) | сборка aapt2/d8/apksigner, без gradle |
| Платежи | Razorpay test mode | `rzp_test_`, без KYC (mock-fallback) |
| Картинки товаров | Фотореалистичные (Pollinations) / SVG | AI-изображения при онлайн |
| AI-картинка/подпись | Pollinations.ai | бесплатно, без API-ключа |
| Email / SMS / Push | EmailJS / TextBee / FCM | бесплатные тарифы |
| Карты | OpenStreetMap / MapTiler | без Google (нужна карта) |
| WhatsApp Status | wa-bridge (whatsapp-web.js) | бонусная функция |

> **Про Firebase:** задание предлагает Firebase. Сборка использует
> Firebase-совместимый слой данных (Firestore через `firebase-admin`, fallback —
> `node:sqlite` + JWT), поэтому работает с **нулевыми внешними ключами**. Слой данных
> абстрагирован — переключение на Firebase Admin SDK при наличии service-account
> ключей (см. `server/src/db.js`).

## Запуск локально

```bash
cd server && npm install && npm run seed && npm start   # API на :8080
# Лендинг:      http://localhost:8080/
# App SPA:      http://localhost:8080/app/
# Админка:      http://localhost:8080/app/  (вход как admin)
# Скачать APK:  http://localhost:8080/downloads/Califnco.apk
```

## Сборка Android APK (без gradle / офлайн)

```bash
cd android && bash build.sh      # → android/Califnco.apk
```
Использует Android SDK build-tools напрямую: `aapt2 → javac → d8 → zipalign → apksigner`.
Работает без доступа к maven/google.

## Деплой (сервер 10.1.72.120)

Запущен как systemd-сервис `califnco` на `:8080`, отдаёт API + лендинг + приложение +
админку + APK. Админка продублирована на Vercel.

```bash
sudo systemctl status califnco
```

Подробнее — в [docs/DEPLOYMENT-GUIDE.md](docs/DEPLOYMENT-GUIDE.md).

## AI-автоматизация

```bash
node ai/post.js        # сгенерировать + (демо)-опубликовать пост товара
crontab -e             # 0 9 * * * cd .../califnco && . ai/env.sh && node ai/post.js
```
Задайте `META_ACCESS_TOKEN` + `IG_USER_ID` для реальной публикации в Instagram и
`WA_GW_TOKEN` для WhatsApp Status. См. `ai/README.md` и `ai/README-waha.md`.

## Структура проекта

```
califnco/
  android/            AndroidManifest, MainActivity, build.sh → APK, res/ (иконки)
    assets/www/       SPA (index.html, css/, js/ i18n+api+app, img/)
  server/             Node.js API (src/index.js, db.js, routes/, middleware/)
  landing/            Трёхъязычный лендинг (index.html, styles.css, app.js, img/)
  ai/                 AI-автоматизация (post.js, waha.js, products.json, README)
  docs/               Документация, QA-отчёт, скриншоты, видео
  tools/              Генераторы (иконки, изображения, видео)
  .specify/           Spec Kit (конституция, спецификация, план, задачи)
  downloads/          Собранный APK для кнопки скачивания
```

## Spec Kit

Проект следует workflow GitHub Spec Kit (spec-driven). См.
`.specify/memory/constitution.md` и `.specify/specs/round1/`.
