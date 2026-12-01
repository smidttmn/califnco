# Califnco — Аудит продуктовых изображений v2 (2026-02-12)

Метод: md5 + попиксельный анализ (PIL) + headless Chromium (Playwright) на http://localhost:8080/app/

## 1. Distinctness — ✅ 55/55

| Метрика | Результат |
|---|---|
| Файлов PNG | 55 |
| Уникальных md5 | **55 / 55** |
| Уникальных средних RGB тела | **53 / 55** (range R=26, G=17, B=20) |
| Accent-цвета (насыщенные пиксели) | 55/55, hue 33°–258° (10 схем) |
| RMS по кропам тел (48×48 gray, 1485 пар) | min=1.34, median=19.74, max=32.80 |
| Near-twin пары (RMS<6) | 30/1485 (**2.0%**) — мелкие фитинги/адаптеры |

Межтиповые RMS (тело прибора): pump-vs-filter 16.2, pump-vs-purifier 18.3,
pump-vs-dispenser 22.0, pump-vs-spare 29.3, filter-vs-purifier 15.0,
filter-vs-dispenser 22.2, filter-vs-spare 26.0, purifier-vs-dispenser 20.1,
purifier-vs-spare 26.9, dispenser-vs-spare 28.2 → **все различимы**.

Sub-type shapes работают: в линейке aquapump RMS 5.9–22.0
(booster 1hp/1.5hp = 5.9 — самые близкие, та же линейка; submersible 0.5/1hp = 6.6).

## 2. Visual content (попиксельно)

- **Фон**: студийный градиент (246,249,252)→(226,235,242) + тень под прибором — у всех 55 ✅
- **Тело**: у всех 55; примеры средних/акцентных RGB:
  - aquapump-booster-1hp: accent (68,122,177) steel blue
  - aquacool-bottleless: accent (60,189,143) mint
  - alkaline-life-10l: accent (140,115,198) violet
  - alkaline-life-pro-12l: accent (195,153,101) gold
  - aquapure-ro-membrane-100gpd: accent (117,95,171) violet
- **Лейбл-пластина**: тёмная пластина + текстовая текстура (std lum по bbox 29.6–61.4; плоская была бы <10) — **55/55** ✅
  - примеры RGB пластин: (31,179,202), (48,180,132), (17,118,145), (151,111,42), (207,96,154)
  - примечание: у светлых схем (sand/gold) пластина среднетёмная (lum≈140–160), текст подтверждён текстурой

## 3. Load check (headless Chromium) — ✅ 0 broken

| Проверка | Результат |
|---|---|
| Grid 1440px | 55/55 naturalWidth>0, 0 broken |
| Grid 375px (после скролла) | 55/55, 0 broken (без скролла 16 — `loading="lazy"`, норма) |
| console errors | 0 |
| page errors | 0 |
| failed requests | 0 |
| Product detail (AquaPure RO 9L) | img 640×640 загружено ✅ |

Скриншоты:
- `docs/screenshots/catalog-images-v2.png`
- `docs/screenshots/product-detail-v2.png`
- `docs/screenshots/catalog-images-v2-mobile.png`

## Честные оговорки

1. Оценка «похоже на настоящую технику» — только численная (агент без vision).
2. 2% пар (30/1485) — близнецы по форме тела (мелкие фитинги: RMS 1.3–5.9);
   их различают accent-цвет и лейбл с именем, но «на глаз» в сетке они будут похожи.
3. Тела по светлоте близки (все светлые схемы) — различие несут accent/trim/форма/лейбл.
