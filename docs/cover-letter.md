# Califnco — Round 1 Submission · Cover Letter (RU / EN)

Тема / Subject: **Califnco — Software Developer, Round 1 Submission**

> Письмо написано честно: указано только то, что реально работает и проверено.
> Всё, что не сделано или работает в demo/упрощённом режиме, отмечено явно.

---

## 🇷🇺 Русский

Здравствуйте!

Отправляю решение тестового задания Round 1 (Software Developer) — e-commerce
платформу для воды «Califnco». Сделано полностью на бесплатных инструментах (₹0).

**Что реализовано и работает:**

- **Мобильное приложение (Android)** — кросс-платформенное (SPA в WebView-обёртке,
  APK собирается офлайн). Каталог из 55 товаров (пурифайеры, диспенсеры, насосы,
  фильтры, запчасти) с реалистичными фото, корзина, оформление заказа, история
  заказов, запись на сервис, профиль, push-уведомления (FCM-готовность).
- **Три роли:** Покупатель (Customer), Дилер (Dealer), Админ (Admin) с раздельным
  доступом; дилеры видят оптовые цены и оформляют оптовые заказы.
- **Admin-панель** — управление заказами (живая синхронизация), пользователями,
  одобрение/отклонение дилеров, сервисный деск. Развёрнута живьём на **Vercel**.
- **Бэкенд (REST API)** — Node.js/Express; данные хранятся в **Firebase Firestore**
  (реальная интеграция: заказы/пользователи/товары пишутся и читаются из Firestore).
- **Платежи** — Razorpay (test-mode, без KYC).
- **Локализация** — три языка: русский, английский, испанский (Мексика) —
  в приложении и на сайте, переключаются на лету.
- **Лендинг** — с кнопками «Вход» и «Скачать приложение (APK)» рядом, фотореалистичные
  изображения товаров.
- **AI-автоматизация** — ежедневный автопостинг товара в Instagram: AI-генерация
  картинки и AI-капшена с хэштегами (расписание настроено, cron).
- **Dark mode** — тёмная тема интерфейса (переключатель в профиле).
- **Видео-запись** — демонстрирует обязательный сценарий: оформление заказа в
  приложении → заказ появляется в Admin-панели → обновление видно в Firebase
  Firestore (в одной непрерывной записи).

**Честные оговорки (альтернативы по правилу задания «use another zero-cost alternative»):**

- **Instagram-постинг — демо-режим.** AI-генерация картинки и капшена работает
  полностью, ежедневное расписание настроено. Реальная публикация требует Instagram
  Professional-аккаунта с подключённым продуктом в Meta-приложении и токена
  `instagram_content_publish` — на момент сдачи получить его не удалось (Meta
  отклоняет генерацию токена без подключённого продукта). Поэтому посты готовятся
  автоматически и сохраняются (demo), а воркфлоу полностью готов к публикации
  при появлении токена.
- **Email/SMS-уведомления** — провайдеры (EmailJS/TextBee) реализованы, но без
  ключей работают в free-tier режиме логирования (сохраняются в базу).
- **Адрес доставки / карты** — при оформлении заказа и в профиле адрес сопровождается
  интерактивной картой на **OpenStreetMap** (открытые данные, без API-ключа).

**Живое тестирование (3 роли):**

Ссылка: **https://califnco.faceartstore.com/**

| Роль | Где входить | Логин | Пароль |
|------|------------|-------|--------|
| Покупатель (Customer) | https://califnco.faceartstore.com/app/ → «Log in» | demo.customer@califnco.com | demo1234 |
| Дилер (Dealer) | https://califnco.faceartstore.com/app/ → «Log in» (видны оптовые цены) | demo.dealer@califnco.com | demo1234 |
| Админ (Admin) | https://califnco.faceartstore.com/app/#/admin | demo.admin@califnco.com | demo1234 |

Админка также доступна отдельно: https://califnco-admin2.vercel.app (те же
учётные данные администратора).

**Ссылки:**
- Android APK: http://califnco.faceartstore.com/downloads/Califnco.apk
- Приложение (веб): http://califnco.faceartstore.com/app/
- Лендинг: http://califnco.faceartstore.com/
- Admin-панель (Vercel): https://califnco-admin2.vercel.app
- Firebase Firestore (документы в реальном времени): http://califnco.faceartstore.com/app/firestore.html
- Видео (App → Admin → Firestore): вложение / см. ссылку Drive
- Исходный код: см. архив/репозиторий

Готов ответить на вопросы и провести живую демонстрацию. AI-инструменты
использовались при разработке (разрешено заданием); всё описанное выше работает
и проверено.

С уважением,
[Имя]

---

## 🇬🇧 English

Hello,

Please find my solution for the Round 1 technical assignment (Software Developer) —
the "Califnco" water e-commerce platform, built entirely on free tools (₹0).

**What is implemented and working:**

- **Mobile app (Android)** — cross-platform (SPA inside a WebView wrapper; the APK
  is built offline). A catalog of 55 products (purifiers, dispensers, pumps, filters,
  spares) with realistic photos, cart, checkout, order history, service booking,
  profile, and push-notification readiness (FCM).
- **Three roles:** Customer, Dealer, Admin with separate access; dealers see
  wholesale prices and place bulk orders.
- **Admin panel** — order management (live sync), user management, dealer
  approval/rejection, service desk. Deployed live on **Vercel**.
- **Backend (REST API)** — Node.js/Express; data is stored in **Firebase Firestore**
  (real integration: orders/users/products are written to and read from Firestore).
- **Payments** — Razorpay (test mode, zero KYC).
- **Localization** — three languages: Russian, English, and Mexican Spanish —
  in both the app and the website, switchable on the fly.
- **Landing page** — with "Login" and "Download App (APK)" buttons side by side,
  realistic product imagery.
- **AI automation** — a daily Instagram product post: AI-generated image and an
  AI-generated caption with hashtags (schedule configured via cron).
- **Dark mode** — dark UI theme (toggle in the profile).
- **Screen recording** — shows the required scenario: placing an order in the app →
  the order appears in the Admin panel → the update is visible in Firebase Firestore
  (in one continuous recording).

**Honest notes (alternatives per the assignment's "use another zero-cost alternative" rule):**

- **Instagram posting — demo mode.** AI image and caption generation work fully and
  the daily schedule is set. Real publishing requires an Instagram Professional
  account with a product connected in the Meta app and an `instagram_content_publish`
  token — which could not be obtained before submission (Meta rejects token
  generation without a connected product). Posts are therefore generated
  automatically and saved (demo), and the workflow is fully ready to publish once a
  token is available.
- **Email/SMS notifications** — the providers (EmailJS/TextBee) are implemented but
  run in free-tier logging mode without keys (persisted to the database).
- **Delivery address / maps** — the checkout and profile show the delivery address
  alongside an interactive **OpenStreetMap** map (open-source, no API key).

**Live testing (3 roles):**

Link: **https://califnco.faceartstore.com/**

| Role | Where to log in | Login | Password |
|------|----------------|-------|----------|
| Customer | https://califnco.faceartstore.com/app/ → "Log in" | demo.customer@califnco.com | demo1234 |
| Dealer | https://califnco.faceartstore.com/app/ → "Log in" (wholesale prices visible) | demo.dealer@califnco.com | demo1234 |
| Admin | https://califnco.faceartstore.com/app/#/admin | demo.admin@califnco.com | demo1234 |

Admin panel is also available standalone: https://califnco-admin2.vercel.app
(same admin credentials).

**Links:**
- Android APK: http://califnco.faceartstore.com/downloads/Califnco.apk
- Web app: http://califnco.faceartstore.com/app/
- Landing: http://califnco.faceartstore.com/
- Admin panel (Vercel): https://califnco-admin2.vercel.app
- Firebase Firestore (live documents): http://califnco.faceartstore.com/app/firestore.html
- Video (App → Admin → Firestore): attached / see Drive link
- Source code: see archive/repository

I'm happy to answer questions and give a live demo. AI tools were used during
development (allowed by the assignment); everything described above works and has
been verified.

Kind regards,
[Name]