import type { SlideData, BgType, FormatId, FontId, SurfaceId, AccentId, PurposeId } from "./lib/types";

export const SLIDES: SlideData[] = [
  {
    "type": "hook",
    "text": "Мой AI не ждёт задач.\nОн ставит их себе сам.",
    "highlight": "сам"
  },
  {
    "type": "comparison",
    "leftLabel": "Обычно",
    "leftItems": [
      "Ты пишешь задачу",
      "AI выполняет"
    ],
    "rightLabel": "У меня",
    "rightItems": [
      "AI сам находит задачу",
      "AI сам её ставит"
    ]
  },
  {
    "type": "body",
    "badge": "01",
    "title": "Аналитик",
    "text": "Каждый вечер агент смотрит на цифры продукта, сам находит, что улучшить, и ставит задачу инженеру.",
    "highlight": "сам находит"
  },
  {
    "type": "body",
    "badge": "02",
    "title": "Инженер",
    "text": "Берёт задачу, заходит в код проекта, пишет правку и открывает pull request.",
    "highlight": "pull request"
  },
  {
    "type": "body",
    "badge": "03",
    "title": "Pull request по-простому",
    "text": "Предложение изменить код: «вот что меняю, гляньте». Боевой код при этом не трогается.",
    "highlight": "не трогается"
  },
  {
    "type": "body",
    "title": "Всегда черновиком",
    "text": "Помечено «ещё не вливать», ждёт моего ревью. Захочу — влью, нет — закрою. Контроль остаётся за мной.",
    "highlight": "за мной"
  },
  {
    "type": "process",
    "title": "Связка",
    "steps": [
      { "title": "Аналитик нашёл, что улучшить" },
      { "title": "Инженер написал правку" },
      { "title": "Мне прилетел pull request на одобрение" }
    ]
  },
  {
    "type": "quote",
    "text": "Просыпаюсь —\nа работа уже сделана",
    "author": "Emil Latypov",
    "role": "июнь 2026"
  },
  {
    "type": "cta",
    "text": "Дальше покажу, как этот агент-инженер устроен внутри.",
    "handle": "@bingleri"
  }
];

export const DEFAULT_FONT: FontId = "mono";
export const DEFAULT_SURFACE: SurfaceId = "dark";
export const DEFAULT_ACCENT: AccentId = "yellow";
export const DEFAULT_PURPOSE: PurposeId = "carousel";
export const DEFAULT_BG: BgType = "grid";
export const DEFAULT_FORMAT: FormatId = "threads-4x5";
