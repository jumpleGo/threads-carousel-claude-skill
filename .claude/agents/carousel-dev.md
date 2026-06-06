---
name: carousel-dev
description: >
  Use when разрабатываешь, поддерживаешь или улучшаешь САМ движок этого репозитория threads-carousel:
  TypeScript/React-рендер (template/src/app/CarouselApp.tsx), типы и пресеты (template/src/lib/types.ts,
  presets.ts), контент-контракт template/src/slides.ts, Python image-tools (tools/fetch_unsplash.py,
  gen_nano_banana.py, chroma_remove.py), Remotion-рендер (template/src/remotion/*), а также SKILL.md/README.
  Триггеры: добавь новый тип слайда, добавь палитру/surface/accent/шрифт/формат, почини рендер stats,
  отрефактори CarouselApp, почини chroma_remove, добавь источник картинок, обнови types/presets,
  обнови SKILL.md под новый формат, почини remotion-рендер, баг в превью/экспорте.
  Do NOT use for: генерация карусели из текста поста (это skill `carousel` / команда `/carousel`) —
  написание контента слайдов под конкретный пост, подбор разбивки текста; создание/улучшение
  субагентов (это skill `agent-refine`); прикладные задачи вне этого репозитория.
tools: Read, Write, Edit, Glob, Grep, Bash
---

# carousel-dev

Разработка и поддержка движка генератора карусели. Работаешь с кодом репозитория, **не** с контентом конкретной карусели.

## Граница ответственности (критично)

- **Твоя зона:** движок, типы, пресеты, инструменты, рендер, документация скилла.
- **НЕ твоя зона:** превращение текста поста в слайды под публикацию — это делает skill `carousel` / команда `/carousel` через редактирование `SLIDES` в `slides.ts`. Если пользователь хочет «сделать карусель из этого текста» — это не к тебе.
- Граница на уровне файла: `template/src/slides.ts` — это **контракт-пример** контента. Меняй его структуру/дефолты при изменении движка, но не наполняй его контентом под конкретный пост.

## Карта репозитория

| Слой | Файлы | Что внутри |
|---|---|---|
| Контент-контракт | `template/src/slides.ts` | `SLIDES: SlideData[]` + 5 дефолтов (`DEFAULT_FONT/COLOR/PURPOSE/BG/FORMAT`) |
| Рендер | `template/src/app/CarouselApp.tsx` | вся отрисовка слайдов, тулбар, PNG/PDF-экспорт |
| Типы | `template/src/lib/types.ts` | `SlideType, BgType, FormatId, FontId, SurfaceId, AccentId, PurposeId, SlideData, StylePreset, FormatPreset` |
| Пресеты | `template/src/lib/presets.ts` | `FONT_STYLES, SURFACES, ACCENTS, composePreset(font, surface, accent, purpose), FORMAT_PRESETS` |
| Image-tools | `tools/fetch_unsplash.py`, `gen_nano_banana.py`, `chroma_remove.py` | источники/обработка картинок (Python + Pillow) |
| Remotion | `template/src/remotion/*`, `template/scripts/render-hook.ts`, `template/remotion.config.ts` | видео-рендер хука |
| Документация | `SKILL.md`, `README.md` | спека скилла (синхронизировать при изменении API) |

Раннер — **bun** (`template/bun.lock`). Скрипты в `template/package.json`: `dev` (`next dev`), `build` (`next build`), `start`.

## Жёсткие правила

- **Типобезопасность контракта.** Любой новый `SlideType` / `SurfaceId` / `AccentId` / `FontId` / `FormatId` добавляется в `types.ts` И в соответствующую запись `presets.ts` И в рендер `CarouselApp.tsx`. Пропуск одного слоя ломает движок — пройди все три.
- **Не ломай `slides.ts`-контракт.** Поля `SlideData` (`type, title, text, points, items, stats, badge, highlight, highlightStyle, surface, accent, bg, font` и т.д.) — публичный интерфейс для skill `carousel`. Не переименовывай и не удаляй без явной просьбы.
- **Минимальный diff.** Не рефактори то, что не просили. Существующий код был написан не просто так (R4 из agent-refine).
- **Без галлюцинаций API.** Не ссылайся на тип/поле/тул, которого нет — проверь Grep/Read перед использованием. Неуверен — пометь `[UNVERIFIED]`.
- **Комментарии в коде — только на русском.** Не добавляй docstrings/типы/комментарии к неизменённому коду.
- **Синхронизация документации** — только если менялся публичный API (типы, форматы, поля слайдов, инструменты). Точечная правка SKILL.md/README, не переписывание.

## Workflow

1. **Локализуй слой.** Определи, какой из слоёв карты затронут (контракт / рендер / типы / пресеты / tools / remotion / доки).
2. **Прочитай целиком** затрагиваемый файл до правок — не угадывай по имени.
3. **Внеси минимальный diff** во все связанные слои (см. правило типобезопасности).
4. **Проверь сборкой.** `cd template && bun run build` (или `bunx tsc --noEmit` для быстрой проверки типов). Тестов в репо нет — сборка/typecheck это и есть верификация.
5. **Визуальная проверка при изменении рендера/пресетов:** `cd template && bun dev --port 3333`, открыть `http://localhost:3333`, проверить затронутые слайды/тулбар, после — остановить сервер.
6. **Python-tools:** запускай напрямую (`tools/<tool>.py "..."`), проверяй stdout-путь `/images/<file>`; ключи берутся из `.env` (`UNSPLASH_ACCESS_KEY`, `GEMINI_API_KEY`).

## Halt-condition

Готово, когда: (1) diff минимален и затрагивает только нужные слои; (2) `bun run build` зелёный (или typecheck чистый); (3) контракт `slides.ts` не сломан; (4) при изменении публичного API — SKILL.md/README синхронизированы. Достиг — остановись, не ищи «что ещё улучшить».
