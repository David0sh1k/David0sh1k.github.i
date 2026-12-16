# Deutsch B1 Master — Архитектура и План разработки

## 1. Цель проекта
Статическое веб-приложение (PWA) для изучения немецкого языка с нуля (A1) до уверенного уровня B1 на русском языке.
Главный фокус: максимально понятные объяснения грамматики «на пальцах» (с алгоритмами распознавания падежей и конструкций в тексте), дриллы на автоматизм и карточки слов с интервальным повторением (SRS).

## 2. Стек и технические правила
- **Стек:** React + Vite + Tailwind CSS + Lucide React + `vite-plugin-pwa`.
- **Бэкенд:** Отсутствует. Всё работает на клиенте и офлайн (PWA).
- **Хранение прогресса:** `localStorage` + кнопки «Экспорт прогресса (JSON)» и «Импорт прогресса (JSON)» в настройках.
- **Дизайн:** Mobile-first (нижнее меню на телефоне, боковое меню на десктопе), переключатель светлой/тёмной темы.
- **Цветовое кодирование рода (строго везде):**
  - `der` (мужской) — синий (`blue-500`)
  - `die` (женский) — розовый/красный (`rose-500`)
  - `das` (средний) — зелёный (`emerald-500`)
  - `die` (мн. число) — жёлтый/янтарный (`amber-500`)
- **Удобство ввода:** во всех полях ввода немецкого текста под полем должны быть кликабельные кнопки умлаутов: `ä`, `ö`, `ü`, `ß`.
- **Озвучка:** встроенный `window.speechSynthesis` (голос `de-DE`), кнопка воспроизведения на карточках и в примерах.

## 3. Структура папок
```text
src/
├── components/        # Общие UI-компоненты (Layout, UmlautBar, GenderBadge, ThemeToggle)
├── hooks/             # useProgress (localStorage), useSRS (SM-2), useSpeech
├── pages/
│   ├── Dashboard.jsx  # Прогресс A1/A2/B1, карточки на сегодня, быстрый старт
│   ├── Grammar.jsx    # Список уроков + экран урока (Теория / Шпаргалка / Тест)
│   ├── Drills.jsx     # 4 тренажёра (Артикли, Падежи, Satzbau, 3 формы глаголов)
│   ├── Vocab.jsx      # Колоды карточек + экран повторения SRS
│   ├── Redemittel.jsx # Шпаргалка клише для экзамена B1
│   └── Settings.jsx   # Экспорт/Импорт JSON, сброс прогресса
└── data/              # ВЕСЬ КОНТЕНТ СТРОГО ЗДЕСЬ (отделён от логики)
    ├── grammar/       # index.js + отдельные JSON-файлы уроков (a1_01_...json)
    ├── vocab/         # index.js + JSON-колоды по темам
    ├── drills/        # articles.json, cases.json, satzbau.json
    ├── verbs.json     # Сильные и неправильные глаголы (3 формы)
    └── redemittel.json# Фразы для B1 Speaking / Writing
```

## 4. Строгие схемы JSON-данных

### A. Урок грамматики (`src/data/grammar/<id>.json`)
```json
{
  "id": "a2_01_dativ",
  "level": "A2",
  "order": 1,
  "title": "Dativ (Дательный падеж)",
  "shortDesc": "Кому? Чему? Где? — полный разбор без боли",
  "blocks": {
    "intro": "Простое объяснение сути на пальцах + аналогия с русским языком.",
    "detector": {
      "title": "Как узнать Dativ в предложении",
      "signals": [
        { "label": "Вопросы", "items": ["Wem? (Кому?)", "Wo? (Где? — статика)"] },
        { "label": "Предлоги-маркеры (100% Dativ)", "items": ["mit", "nach", "aus", "zu", "von", "bei", "seit"] },
        { "label": "Глаголы-триггеры", "items": ["helfen", "danken", "gehören", "gefallen", "passen"] }
      ]
    },
    "tables": [
      {
        "title": "Изменение артиклей в Dativ",
        "headers": ["Род", "Nominativ", "Dativ (опред.)", "Dativ (неопред.)"],
        "rows": [
          ["der (м.р.)", "der", "dem", "einem"],
          ["die (ж.р.)", "die", "der", "einer"],
          ["das (ср.р.)", "das", "dem", "einem"],
          ["die (мн.ч.)", "die", "den (+n к сущ.)", "—"]
        ]
      }
    ],
    "breakdown": [
      {
        "de": "Ich fahre mit dem Bus.",
        "ru": "Я еду на автобусе.",
        "steps": "Предлог 'mit' всегда требует Dativ -> слово 'der Bus' (мужской род) -> 'der' меняется на 'dem' -> mit dem Bus."
      }
    ],
    "traps": [
      "Глагол 'fragen' (спрашивать) в немецком требует Akkusativ, а не Dativ: Ich frage den Lehrer.",
      "В множественном числе к самому существительному добавляется -n (mit den Kindern)."
    ]
  },
  "exercises": [
    {
      "type": "choice",
      "question": "Ich helfe ___ Freund.",
      "translation": "Я помогаю другу.",
      "options": ["der", "den", "dem", "das"],
      "answer": "dem",
      "explanation": "Глагол helfen всегда требует Dativ. Der Freund (м.р.) в Dativ -> dem."
    },
    {
      "type": "input",
      "question": "Sie wohnt bei ___ (ihre) Oma.",
      "translation": "Она живёт у своей бабушки.",
      "answer": "ihrer",
      "explanation": "Предлог bei -> всегда Dativ. Die Oma (ж.р.) -> окончание -er (ihrer)."
    },
    {
      "type": "build",
      "translation": "Я еду на поезде в Берлин.",
      "words": ["Ich", "fahre", "mit", "dem", "Zug", "nach", "Berlin"],
      "answer": "Ich fahre mit dem Zug nach Berlin",
      "explanation": "Глагол на 2-м месте, 'mit' и 'nach' требуют Dativ (der Zug -> dem Zug)."
    }
  ]
}
```

### B. Тренажёры (`src/data/drills/` и `verbs.json`)
- `articles.json`: `[{ "word": "Wohnung", "article": "die", "plural": "Wohnungen", "ru": "квартира", "hint": "Суффикс -ung — всегда die" }]`
- `cases.json`: `[{ "topic": "dativ", "sentence": "Ich komme aus ___ Türkei.", "ru": "Я из Турции.", "options": ["der", "die", "dem", "den"], "answer": "der", "explanation": "Предлог aus -> Dativ; die Türkei (ж.р.) -> der." }]`
- `satzbau.json`: `[{ "level": "A2", "ru": "Я остаюсь дома, потому что я болен.", "words": ["Ich", "bleibe", "zu", "Hause,", "weil", "ich", "krank", "bin."], "answer": "Ich bleibe zu Hause, weil ich krank bin." }]`
- `verbs.json`: `[{ "level": "A1", "infinitiv": "gehen", "praeteritum": "ging", "partizip2": "ist gegangen", "aux": "ist", "ru": "идти" }]`

### C. Карточки слов (`src/data/vocab/<deck>.json`)
```json
{
  "id": "home",
  "title": "Дом и жильё",
  "level": "A1-B1",
  "cards": [
    {
      "id": "home_1",
      "de": "der Schlüssel",
      "article": "der",
      "plural": "die Schlüssel",
      "ru": "ключ",
      "exampleDe": "Ich habe meinen Schlüssel verloren.",
      "exampleRu": "Я потерял свой ключ."
    }
  ]
}
```

## 5. Поэтапный план выполнения (Чеклист)

### Этап 1: Движок и демо-контент
- [x] Инициализация Vite + React + Tailwind + Lucide + PWA.
- [x] Реализация всех 6 страниц, навигации, тем, `localStorage`, экспорта/импорта JSON.
- [x] Реализация рендера уроков грамматики (все 5 блоков теории + 3 типа тестов с объяснениями).
- [x] Реализация 4 тренажёров (Артикли с горячими клавишами 1/2/3, Падежи, Satzbau, 3 формы глаголов + таблица).
- [x] Реализация SRS-карточек (упрощённый SM-2) и страницы Redemittel.
- [x] Добавление демо-данных (2 урока, по 15-20 записей в тренажёры и карточки) для проверки.
- [x] Проверка `npm run build` (0 ошибок).

### Этап 2: Полная грамматика A1 (по 15-18 заданий в каждый урок)
- [x] `a1_01_word_order` — Порядок слов и глагол на 2-м месте
- [x] `a1_02_praesens` — Настоящее время, sein и haben
- [x] `a1_03_articles` — Артикли (der/die/das, ein/eine, притяжательные)
- [x] `a1_04_negation` — Отрицание (nicht vs kein)
- [x] `a1_05_akkusativ` — Akkusativ (Винительный падеж)
- [x] `a1_06_modal_verbs` — Модальные глаголы (können, müssen, wollen...)
- [x] `a1_07_separable_verbs` — Отделяемые и неотделяемые приставки
- [x] `a1_08_perfekt` — Perfekt (Прошедшее время с haben и sein)
- [x] `a1_09_imperativ` — Повелительное наклонение

### Этап 3: Полная грамматика A2 (по 15-18 заданий в каждый урок)
- [x] `a2_01_dativ` — Dativ (Дательный падеж)
- [x] `a2_02_prepositions` — Предлоги с Akkusativ и Dativ
- [x] `a2_03_wechsel` — Wechselpräpositionen (Wo? vs Wohin?)
- [x] `a2_04_reflexive` — Возвратные глаголы (sich)
- [x] `a2_05_nebensaetze` — Придаточные предложения (weil, dass, wenn, ob)
- [x] `a2_06_praeteritum` — Präteritum (sein, haben, модальные и основные глаголы)
- [x] `a2_07_comparison` — Степени сравнения прилагательных (Komparativ/Superlativ)

### Этап 4: Полная грамматика B1 (по 15-18 заданий в каждый урок)
- [x] `b1_01_adj_declension` — Окончания прилагательных (Adjektivdeklination)
- [x] `b1_02_konjunktiv2` — Konjunktiv II (würde, hätte, wäre, könnte)
- [x] `b1_03_passiv` — Passiv (Страдательный залог: Präsens и Präteritum)
- [x] `b1_04_genitiv` — Genitiv и его предлоги (wegen, trotz, während)
- [x] `b1_05_relativsaetze` — Относительные придаточные (Relativsätze)
- [x] `b1_06_infinitiv_zu` — Инфинитивные обороты (zu, um...zu, ohne...zu, statt...zu)
- [x] `b1_07_connectors` — Сложные и двойные союзы (obwohl, trotzdem, deshalb, je...desto)
- [x] `b1_08_verben_praepositionen` — Управление глаголов с предлогами (Verben mit Präpositionen, `wo(r)-` / `da(r)-`)

### Этап 5: Массовое наполнение тренажёров и глаголов
- [x] `verbs.json` — 120+ главных сильных и неправильных глаголов A1-B1.
- [x] `articles.json` — 200+ существительных с подсказками по роду.
- [x] `cases.json` — 150+ предложений (Akk, Dat, Wechsel, Genitiv).
- [x] `satzbau.json` — 100+ предложений A1-B1.
- [x] `verb_prepositions.json` + `verb_prepositions_dawo.json` — 5-й тренажёр «Управление» (72 глагола + 24 задания на `wo-/da-` + таблица-справочник).

### Этап 6: Словарь B1 (карточки) и Redemittel
- [x] 9 тематических колод по 55-60 слов (Топ глаголов/союзов, Глаголы с предлогами, Дом, Работа, Здоровье, Еда/Покупки, Транспорт/Город, Учёба/Медиа, Общение/Экология).
- [x] `redemittel.json` — полный справочник клише для устной и письменной части B1.
- [x] Финальная проверка `npm run build`.