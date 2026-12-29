/**
 * Engineering profiles for the Fences showcase (/catalog/zabory).
 * Slugs match catalog-tree section slugs so cards deep-link into real
 * subcategory routes. Imagery sourced from ranex.by collections.
 */

export interface FenceSystem {
  /** Section slug under /catalog/zabory/ */
  slug: string;
  /** Short index label, e.g. "01" */
  index: string;
  title: string;
  /** Short engineering tag shown as a mono chip */
  tag: string;
  /** Shorter title used on narrow mobile cards when the full title is too long. */
  shortTitle?: string;
  /** Copper pill tag for flagship hero cards */
  pillTag?: string;
  image: string;
  /** Three/four mono spec cells rendered as "LABEL: VALUE" */
  specs: [string, string][];
  /** Concise engineering summary (advantages + mounting conditions) */
  summary: string;
  /** Filling options shown as badges */
  fillings: string[];
  /** Two compact mono specs for medium bento cards: [label, value] */
  compactSpecs?: [string, string][];
  /** Preselection hints for the quote drawer */
  defaultFilling: string;
  defaultColumns: string;
  /** Catalog route with this fence's types/variants; absent = no catalog yet. */
  catalogHref?: string;
}

export const FENCE_SYSTEMS: FenceSystem[] = [
  {
    slug: "zhalyuzi",
    index: "01",
    title: "Забор-Жалюзи",
    tag: "Горизонтальные ламели",
    pillTag: "ХИТ ПРОДАЖ",
    image: "/bento-grids/fence-jalousie.webp",
    specs: [
      ["Коллекции", "monoNOTA · Angle · duoNOTA"],
      ["Металл", "0,45–0,7 мм"],
      ["Покрытие", "RAL / Print под дерево"],
      ["Высота", "1,5–2,4 м"],
    ],
    summary:
      "Горизонтальные металлические ламели под углом закрывают обзор с улицы, но отлично проветривают участок и сохраняют обзорность со двора. Односторонние (monoNOTA J, Angle L, Strong S) или симметричные двусторонние (duoNOTA S, H-коллекция) — под любой стиль.",
    fillings: ["monoNOTA J", "Angle L", "duoNOTA S", "Strong S", "H-коллекция"],
    defaultFilling: "Глухой (жалюзи)",
    defaultColumns: "Металлические",
    catalogHref: "/catalog/zabory/zhalyuzi",
  },
  {
    slug: "rancho",
    index: "02",
    title: "Забор Ранчо",
    tag: "Горизонтальный профиль",
    pillTag: "ТРЕНД",
    image: "/bento-grids/fence-ranch.webp",
    specs: [
      ["Коллекции", "STRONG · Ю · PRINTmittal"],
      ["Зазор", "регулируемый 0–64 мм"],
      ["Столбы", "Металл / Кирпич / Блок"],
      ["Покрытие", "RAL / Print / ULTRA"],
    ],
    summary:
      "Современный горизонтальный забор с регулируемым зазором между ламелями: приватность и проветривание в одном профиле. Коллекции STRONG, Ю (закрытое сечение), PRINTmittal металлодерево, ULTRA и KLINKER-WOOD термодерево — монтаж на металлические, кирпичные или блочные столбы.",
    compactSpecs: [
      ["Зазор", "0–64 мм"],
      ["Столбы", "Металл / Кирпич"],
    ],
    fillings: ["STRONG", "Ю-коллекция", "PRINTmittal", "ULTRA", "KLINKER-WOOD"],
    defaultFilling: "С просветом (ранчо)",
    defaultColumns: "Металлические",
    catalogHref: "/catalog/zabory/rancho",
  },
  {
    slug: "shtaketnik",
    index: "03",
    title: "Металлический штакетник",
    tag: "Вертикальный профиль",
    pillTag: "КЛАССИКА",
    image: "/bento-grids/fence-picket.webp",
    specs: [
      ["Профили", "Европланка · М · К · PrintDesign"],
      ["Монтаж", "1 или 2 ряда"],
      ["Кромка", "Завальцованная"],
      ["Высота", "1,5–2,0 м"],
    ],
    summary:
      "Вертикальный профиль с закруглённой или трапециевидной формой и завальцованными краями — безопасен и не цепляет одежду. Одностороннее или шахматное двухстороннее заполнение на 2–3 лагах, вид «под дерево» без ухода.",
    compactSpecs: [
      ["Профили", "Европланка · М/К"],
      ["Монтаж", "1–2 ряда"],
    ],
    fillings: ["Европланка", "М-трапеция", "К-трапеция", "PrintDesign"],
    defaultFilling: "С просветом (ранчо)",
    defaultColumns: "Металлические",
    catalogHref: "/catalog/zabory/shtaketnik",
  },
  {
    slug: "3d-setka",
    index: "04",
    title: "3D / 2D-еврозабор",
    tag: "Сварные панели",
    pillTag: "ДЛЯ ДАЧИ И ПРОМЗОН",
    image: "/bento-grids/fence-3d-mesh.webp",
    specs: [
      ["Панели", "3D 4–5 мм / 2D 6/5/6"],
      ["Ячейка", "55×55 / 200×50 мм"],
      ["Покрытие", "Горячий цинк + RAL"],
      ["Монтаж", "Столбы + панели"],
    ],
    summary:
      "Заводские сварные оцинкованные панели с V-образными рёбрами жёсткости (3D) или усиленные 2D-секции с двойными прутками. Идеальны для дачи, коттеджных посёлков и промышленных периметров — быстрый монтаж без сварки.",
    compactSpecs: [
      ["Пруток", "4–5 мм"],
      ["Покрытие", "Цинк + RAL"],
    ],
    fillings: ["3D-панель 4 мм", "3D-панель 5 мм", "2D 6/5/6 мм"],
    defaultFilling: "Прозрачный (3D)",
    defaultColumns: "Металлические",
    catalogHref: "/catalog/proflist-i-setka/setka",
  },
  {
    slug: "kombinirovannye",
    index: "05",
    title: "Заборы на кирпичных и блочных столбах",
    tag: "Комбинированные системы",
    image: "/bento-grids/fence-pillars.webp",
    specs: [
      ["Столбы", "Кирпич / T-блок / ROCK / LONG"],
      ["Основание", "Ленточный фундамент"],
      ["Заполнение", "Жалюзи / Ранчо / Штакетник"],
      ["Элементы", "Парапеты, колпаки, кладка"],
    ],
    summary:
      "Архитектурные комбинированные ограждения: столбы из гиперпрессованного или клинкерного кирпича и наборных блоков с ленточным фундаментом, парапетами и заполнением жалюзи, ранчо или штакетником в едином стиле.",
    fillings: ["Жалюзи", "Ранчо", "Евроштакетник"],
    defaultFilling: "Глухой (жалюзи)",
    defaultColumns: "Кирпич / Блок",
  },
  {
    slug: "glasssteel",
    index: "06",
    title: "Glasssteel",
    tag: "Металл + закалённое стекло",
    pillTag: "ПРЕМИУМ",
    image: "/bento-grids/fence-glasssteel.webp",
    specs: [
      ["Коллекции", "прозрачный · ламели · профлист"],
      ["Стекло", "закалённое 8 мм"],
      ["Каркас", "сталь / алюминий"],
      ["Монтаж", "под ключ"],
    ],
    summary:
      "Металлостеклянные ограждения Glasssteel: закалённые стеклянные секции в металлическом профиле. Полная прозрачность или сочетание стекла с ламелями и профлистом — светлый фасад без потери приватности.",
    compactSpecs: [
      ["Стекло", "закалённое 8 мм"],
      ["Коллекции", "3 варианта"],
    ],
    fillings: ["Прозрачный", "С ламелями", "С профлистом"],
    defaultFilling: "Прозрачный (3D)",
    defaultColumns: "Металлические",
    catalogHref: "/catalog/zabory/glasssteel",
  },
  {
    slug: "metalita",
    index: "07",
    title: "METAlita",
    tag: "Лазерный декор металла",
    pillTag: "ДЕКОР",
    image: "/bento-grids/fence-metalita.webp",
    specs: [
      ["Декор", "лазерная резка"],
      ["Коллекции", "дерево · профлист · комбо"],
      ["Покрытие", "полимерное"],
      ["Монтаж", "под ключ"],
    ],
    summary:
      "Художественные ограждения METAlita с лазерной резкой металлических панелей. Декоративные вставки с природными орнаментами сочетаются с деревом, профлистом и металлом — забор как архитектурный акцент участка.",
    compactSpecs: [
      ["Декор", "лазерная резка"],
      ["Коллекции", "3 варианта"],
    ],
    fillings: ["METAlita дерево", "METAlita профлист", "METAlita комбо"],
    defaultFilling: "Глухой (жалюзи)",
    defaultColumns: "Металлические",
    catalogHref: "/metalita",
  },
  {
    slug: "keter",
    index: "08",
    title: "KETER",
    tag: "Пластиковый забор",
    pillTag: "ПЛАСТИК",
    image: "/bento-grids/fence-keter.webp",
    specs: [
      ["Материал", "пластик / ПВХ"],
      ["Коллекции", "классика · ковка"],
      ["Уход", "без покраски"],
      ["Монтаж", "под ключ"],
    ],
    summary:
      "Практичный пластиковый забор KETER: не гниёт, не требует покраски и легко моется. Классические секции или вариант с коваными вставками — готовое решение для дачи и частного дома.",
    compactSpecs: [
      ["Материал", "пластик / ПВХ"],
      ["Уход", "без покраски"],
    ],
    fillings: ["Keter классика", "Keter с коваными вставками"],
    defaultFilling: "Глухой (жалюзи)",
    defaultColumns: "Металлические",
    catalogHref: "/catalog/zabory/keter",
  },
  {
    slug: "modulny",
    index: "09",
    title: "Металломодульный забор",
    shortTitle: "Модульный забор",
    tag: "Готовые модульные секции",
    pillTag: "НОВИНКА",
    image: "/bento-grids/fence-modulny.webp",
    specs: [
      ["Секции", "готовые модули"],
      ["Высота", "1,65 / 2,0 м"],
      ["Профиль", "С8 / С21"],
      ["Покрытие", "цинк + RAL"],
    ],
    summary:
      "Металломодульный забор — готовые секции с вертикальными стойками, лагами, профлист-панелями и крепежом в комплекте. Все элементы оцинкованы и окрашены полимерной порошковой краской: быстрый монтаж без сварки.",
    compactSpecs: [
      ["Секции", "готовые модули"],
      ["Высота", "1,65 / 2,0 м"],
    ],
    fillings: ["Классика", "С шумопоглощением", "С ламелями"],
    defaultFilling: "Глухой (жалюзи)",
    defaultColumns: "Металлические",
    catalogHref: "/catalog/proflist-i-setka/modulny",
  },
];
