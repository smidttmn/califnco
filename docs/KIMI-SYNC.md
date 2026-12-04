# KIMI ↔ QWEN — синхронизация проектов

Обновлено: 2026-12-04 (Kimi).

## Принцип синхронизации

Оба агента работают с одними и теми же файлами на сервере 10.1.72.123:
- Qwen Code CLI — локально, каталоги `/home/smidt/<project>`, конфигурация `/opt/qwen-shared`.
- Kimi Work — по SSH, те же пути.

Для истории и долговременной синхронизации используется git + GitHub. Перед работой: `git status`, при необходимости `git pull`. После законченного логического блока: commit и push.

## Проект califnco

| Компонент | Где | Комментарий |
|---|---|---|
| Репозиторий | `/home/smidt/califnco` (VM 123) | github.com/smidttmn/califnco |
| Продакшен | `10.1.72.120:8080` | systemd `califnco.service` |
| Публичный домен | `https://califnco.faceartstore.com` | API health: `/api/health` |
| БД | Firebase Firestore `califnco-6e126` | service-account не коммитить |
| Админка | `/admin/` + `califnco-admin2.vercel.app` | same-origin API / публичный домен на Vercel |
| AI pipeline | `ai/post.js` на VM 123 | retry 402/503 + пул `ai/out/pool/` |
| AI trigger HTTP | `:8089` на VM 123 | POST /run, GET /last-log, /health |
| n8n | Docker на VM 123, порт 5678 | реквизиты хранятся локально, не в git |
| n8n workflows | daily 09:00 + every-minute demo | demo-workflow отключить после записи |

### Демо-аккаунты

Пароль для опубликованных демо-ролей: `demo1234`.
- `demo.customer@califnco.com`
- `demo.dealer@califnco.com`
- `demo.admin@califnco.com`

## Настройка AI-триггера

Задать `AI_TRIGGER_KEY` в окружении trigger-server и n8n. В экспортированных workflow секрет заменён выражением `={{ $env.AI_TRIGGER_KEY }}`. Не коммитить реальные пароли n8n, service-account, Meta/EmailJS/TextBee tokens.

## Что менял Kimi 2026-12-04

1. `ai/post.js`: retry генерации, проверка JPEG/PNG, fallback-пул, обновление публичного AI-превью.
2. `ai/trigger-server.js`: HTTP-триггер для n8n.
3. `ai/n8n-workflow*.json`: ежедневный и демонстрационный сценарии.
4. `admin/index.html`: адаптивная API-база.
5. `android/assets/www/ai-demo.html`: динамическая страница AI-автоматизации.
6. `android/assets/www/js/app.js` + `server/src/index.js`: стабильный выбор адреса на карте.
7. Firestore viewer: новые заказы первыми, чтобы показать тот же заказ после оформления.
