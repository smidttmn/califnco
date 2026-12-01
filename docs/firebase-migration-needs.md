# Что нужно для переключения Califnco на Firebase

Сейчас backend использует совместимую замену (`node:sqlite` + JWT, ₹0). Для перехода на
реальный Firebase (как в задании: Auth + Firestore + FCM) агенту-исполнителю нужны
**следующие доступы/данные от владельца**. Без них переключение физически невозможно.

---

## 1. Firebase-проект (обязательно)
- Создать проект в <https://console.firebase.google.com> (Spark/free-план, ₹0).
- Название проекта (например `califnco`), регион — ближайший.
- **Project ID** (например `califnco-12345`) — нужен в коде.

## 2. Service Account ключ (обязательно — для серверной части / Admin SDK)
- Firebase Console → Project Settings (⚙) → **Service accounts** → **Generate new private key**.
- Скачается JSON-файл вида:
  ```json
  {
    "type": "service_account",
    "project_id": "...",
    "private_key_id": "...",
    "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
    "client_email": "firebase-adminsdk-xxxxx@califnco-xxxxx.iam.gserviceaccount.com",
    "client_id": "...",
    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
    "token_uri": "https://oauth2.googleapis.com/token",
    ...
  }
  ```
- **Передать весь этот файл** (или его содержимое) агенту. Он идёт в
  `server/firebase-service-account.json` (в `.gitignore`, НЕ коммитить!).

## 3. Web App config (обязательно — для приложения/фронтенда)
- Firebase Console → Project Settings → General → **Your apps** → **Web** (`</>`).
- Снять конфиг вида:
  ```js
  const firebaseConfig = {
    apiKey: "AIza...",
    authDomain: "califnco-xxxxx.firebaseapp.com",
    projectId: "califnco-xxxxx",
    storageBucket: "califnco-xxxxx.appspot.com",
    messagingSenderId: "1234567890",
    appId: "1:1234567890:web:abcdef..."
  };
  ```
- Передать эти значения (apiKey, authDomain, projectId, storageBucket,
  messagingSenderId, appId).

## 4. Включить сервисы в Firebase Console
- **Firestore Database** → Create database (Production mode, регион как у проекта).
- **Authentication** → Sign-in method → включить **Email/Password** (и Google — опц.).
- **Cloud Messaging (FCM)** — включено по умолчанию; для web-push нужен
  **VAPID key** (Project Settings → Cloud Messaging → Web configuration → Web Push certificates → Generate key pair). Передать этот VAPID-ключ.

## 5. Куда передавать / безопасность
- **НЕ публиковать** service-account и API-ключи в git/открытом доступе.
- Передать агенту напрямую (файлом), он положит их в `.env` / отдельный JSON с
  правами `600` и добавит в `.gitignore`.
- После настройки — проверить: заказ в приложении появляется в Firestore-консоли
  (это и есть обязательный flow для записи в задании).

---

## Что сделает агент-исполнитель (тех. часть, по этим данным)
1. Подключить `firebase-admin` (Admin SDK) на сервере, используя service-account.
2. Переписать слой данных (`server/src/db.js`) с `node:sqlite` → Firestore
   (коллекции `users`, `products`, `orders`, `service_bookings`,
   `dealer_applications`, `notifications` — схема уже есть в `docs/API.md`).
3. Заменить JWT-auth на Firebase Auth (или оставить JWT поверх Firebase-токенов).
4. Подключить FCM push (VAPID) + сохранить регистрацию токенов устройств.
5. Обновить Admin Panel на живые Firestore-listeners (order → админ видит мгновенно).
6. Прогнать тот же SC1-сценарий (заказ → админ → Firestore) и убедиться, что в
   Firestore-консоли видно обновление.

**Итого владельцу передать агенту:**
- [ ] Project ID
- [ ] Service Account JSON-файл (полностью)
- [ ] Web App config (6 полей: apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId)
- [ ] VAPID key (для web-push, опционально)
- [ ] Подтверждение, что Firestore + Email/Password Auth включены
