# Califnco — Round 1: пакет для отправки (финал)

Обновлено 2026-12-02. Все ссылки — **строго `http://`** (HTTPS не настроен, не заявляем).
Чек-лист отражает реальное состояние (без преувеличений).

---

## A. Ссылки (все рабочие, без логина)

| Что | Ссылка | Статус |
|-----|--------|--------|
| Android APK | `http://califnco.faceartstore.com/downloads/Califnco.apk` | ✅ 8.7 MB, скачивается |
| Приложение (веб) | `http://califnco.faceartstore.com/app/` | ✅ каталог 55 товаров, роли |
| Лендинг | `http://califnco.faceartstore.com/` | ✅ Login + Скачать-APK рядом |
| Admin-панель (Vercel) | `https://califnco-admin2.vercel.app` | ✅ живая (заказы, пользователи, дилеры, сервис) |
| Firebase Firestore | `http://califnco.faceartstore.com/app/firestore.html` | ✅ реальные документы |
| Видео (App→Admin→Firestore) | `docs/video/califnco-sc1-flow.mp4` (24 сек) → залить на Drive | ✅ записано |
| Исходный код | `[GitHub / Drive-архив]` | заполнить |

**Логин для демо:**
- Admin: `demo.admin@califnco.com` / `demo1234`
- Customer: `demo.customer@califnco.com` / `demo1234`
- Dealer: `demo.dealer@califnco.com` / `demo1234`
- Живой стенд для тестирования: https://califnco.faceartstore.com/ (Customer/Dealer: `/app/`, Admin: `/app/#/admin`)

---

## B. Чек-лист (реальный статус)

- [x] **Видео** «заказ в App → виден в Admin → обновление в Firestore» — записано (24 сек, MP4), ОДНА непрерывная запись. Путь: `docs/video/califnco-sc1-flow.mp4`
- [x] **APK** — скачивается по ссылке (8.7 MB)
- [x] **Приложение** — работает, каталог 55 товаров, Customer/Dealer/Admin
- [x] **Firebase Firestore** — реальная интеграция (заказы/пользователи/товары в Firestore, видно на /firestore.html)
- [x] **Admin-панель** — живая (заказы с синхронизацией, дилеры, сервис)
- [x] **Лендинг** — 3 языка, Login + Download-APK
- [x] **AI-automation** — AI-картинка + капшен + хэштеги, cron ежедневно (0 9 * * *)
- [x] **Razorpay** — test-mode checkout
- [x] **3 языка** — ru / en / es-MX
- [x] **Карты/адреса** — OSM embed в оформлении заказа
- [x] **Dark mode** — есть
- [x] **Admin на Vercel** — `https://califnco-admin2.vercel.app` (заказы, пользователи, дилеры, сервис). Логин: demo.admin@califnco.com / demo1234
- [ ] **Реальный Instagram-постинг** — demo-mode (AI-генерация работает; нет IG Professional + продукта в Meta для токена). Альтернатива заявлена в письме.
- [ ] **Email/SMS live** — провайдеры реализованы, free-tier fallback (логирование) без ключей.
- [ ] **Google Drive** — залить видео/код, выставить «Anyone with the link can view».

---

## C. Текст письма

Готовый текст (RU + EN) — в `docs/cover-letter.md`. Скопировать нужный блок.

---

## D. Что нужно от владельца перед отправкой (3 вещи)

1. **Залить видео** `docs/video/califnco-sc1-flow.mp4` в Google Drive («Anyone with the link can view») → вставить ссылку в письмо.
2. **Ссылка на код** (GitHub-репозиторий или Drive-архив) → вставить в письмо.
3. **(Опционально) Vercel** — задеплоить admin-панель на Vercel для точного соответствия требованию задания; иначе оставить рабочую ссылку на нашем хостинге.

---

## E. Соответствие критериям (для себя/HR)

| Критерий | Пт | Реальный статус |
|---|---|---|
| Core Customer/Dealer/Admin flows | 30 | ✅ работают (каталог, корзина, checkout, заказы, роли) |
| UI + реалистичные картинки | 15 | ✅ 55 фотореалистичных фото, лендинг фото |
| Код/архитектура | 10 | ✅ чистый SPA + REST API + Firestore |
| Firebase Auth/Firestore/FCM | 8 | ✅ Firestore (реально), Auth настроен, FCM-готовность |
| Razorpay test | 5 | ✅ test-mode + mock |
| Карты/адреса | 4 | ✅ OSM embed в адресе доставки/профиле (без API-ключа) |
| Email/SMS | 3 | ⚠️ реализованы, free-tier fallback (без ключей) |
| Cron автопостинг | 10 | ✅ cron 0 9 * * * настроен |
| AI image | 8 | ✅ Pollinations |
| AI caption | 7 | ✅ Pollinations |
| Бонус WhatsApp +10 | — | ❌ пропущено |
| Бонус Polish +5 | ~3 | ⚠️ dark mode ✅, lightbox ✅; карт/zoom-улучшений нет |
| Видео App→Admin→Firestore | обяз. | ✅ записано |
| Admin на Vercel | обяз. | ⚠️ жив на нашем хостинге; Vercel — нужен аккаунт |
