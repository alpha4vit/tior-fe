/**
 * Каталог кастомных коллекций заборов (on-request pricing).
 * Коллекции профилей ламельных и штакетных заборов — цена рассчитывается
 * под конкретный периметр, поэтому у всех позиций «Цена по запросу».
 *
 * Slugs совпадают с секциями catalog-tree (/catalog/zabory/<slug>).
 */

export interface FenceCollection {
  /** Уникальный slug коллекции внутри семейства. */
  slug: string;
  /** Короткий тег-значок (STRONG, Ю, monoNOTA…). */
  tag: string;
  title: string;
  /** Краткое инженерное описание профиля/сечения (2–3 строки). */
  description: string;
  /** Ключевые спецификации материала. */
  specs: string[];
  /** Локальное изображение коллекции. */
  image: string;
  /** Ориентировочная ставка для калькулятора (BYN/м² или BYN/п.м.). */
  estimatePriceByn?: number | null;
  /** Единица измерения ставки: «м²» | «п.м.». */
  priceUnit?: string;
}

export interface FenceCollectionFamily {
  /** Slug секции каталога (/catalog/zabory/<slug>). */
  slug: string;
  /** H1 страницы. */
  title: string;
  subtitle: string;
  /** Slug системы для предвыбора в FenceQuoteDrawer. */
  fenceSlug: string;
  items: FenceCollection[];
}

const RANCHO_IMG = "/images/bento-fences/rancho.jpeg";
const ZHALYUZI_IMG = "/images/bento-fences/zhalyuzi.jpeg";
const SHTAKETNIK_IMG = "/images/bento-fences/shtaketnik.jpeg";
const KOMBI_IMG = "/images/bento-fences/kombi.jpeg";

export const FENCE_COLLECTIONS: Record<string, FenceCollectionFamily> = {
  rancho: {
    slug: "rancho",
    title: "Забор Ранчо — коллекции профилей",
    subtitle:
      "Горизонтальные ламельные системы с регулируемым зазором. Каждая коллекция — уникальное сечение профиля и тип покрытия.",
    fenceSlug: "rancho",
    items: [
      {
        slug: "strong",
        tag: "STRONG",
        title: "STRONG-коллекция (ранчо-профиль)",
        description:
          "Усиленный горизонтальный профиль из стали или алюминия с повышенной жёсткостью на изгиб — для широких пролётов и высоких ограждений.",
        specs: ["Сталь / Алюминий", "Усиленное сечение", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/rancho-strong.jpg",
      },
      {
        slug: "glasssteel",
        tag: "GLASSsteel",
        title: "GLASSsteel-коллекция (металлостекло)",
        description:
          "Дизайнерское сочетание горизонтальных металлических ламелей и закалённого стекла — приватность в нижней зоне и открытый обзор сверху.",
        specs: ["Металл + закалённое стекло", "Двустворчатое остекление", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/rancho-glasssteel.jpg",
      },
      {
        slug: "u-collection",
        tag: "Ю",
        title: "Ю-коллекция (ламель закрытого сечения)",
        description:
          "Объёмные горизонтальные планки закрытого профиля с одинаковым видом с двух сторон — симметричная эстетика с обеих сторон забора.",
        specs: ["Закрытый профиль", "Двусторонний вид", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/rancho-u-collection.jpg",
      },
      {
        slug: "printmittal",
        tag: "PRINTmittal",
        title: "PRINTmittal-коллекция",
        description:
          "Металлические ламели с текстурированным полимерным покрытием под натуральное дерево, камень или кожу — эффект цельнодеревянного забора без ухода.",
        specs: ["Полимерное покрытие", "Текстуры под дерево/камень", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/rancho-printmittal.jpg",
      },
      {
        slug: "ultra",
        tag: "ULTRA",
        title: "ULTRA-коллекция",
        description:
          "Премиальный толстостенный алюминий и износостойкое архитектурное покрытие — топовый сегмент с максимальным сроком службы.",
        specs: ["Толстостенный алюминий", "Архитектурное покрытие", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/rancho-ultra.jpg",
      },
      {
        slug: "t-collection",
        tag: "Т",
        title: "Т-коллекция (двусторонний забор)",
        description:
          "Горизонтальные ламели открытого сечения для симметричного двустороннего ограждения — чистая геометрия профиля с обеих сторон.",
        specs: ["Открытое сечение", "Двусторонний вид", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/rancho-t-collection.jpg",
      },
      {
        slug: "d-collection",
        tag: "D",
        title: "D-коллекция (односторонний забор)",
        description:
          "Лаконичный односторонний ранчо-профиль открытого сечения — ровная фасадная сторона и функциональная тыльная.",
        specs: ["Открытое сечение", "Односторонний вид", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/rancho-d-collection.jpg",
      },
      {
        slug: "wood",
        tag: "Дерево",
        title: "KLINKERwood / IMPREGNATwood",
        description:
          "Горизонтальные планки из натуральной термодревесины и импрегнированной древесины — лиственница, дуб, сосна с защитной пропиткой.",
        specs: ["Термодерево / импрегн", "Лиственница, дуб, сосна", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/rancho-wood.jpg",
      },
    ],
  },

  zhalyuzi: {
    slug: "zhalyuzi",
    title: "Забор-Жалюзи — коллекции ламелей",
    subtitle:
      "Горизонтальные жалюзи-ламели: полная приватность с улицы при отличной обзорности и проветриваемости со двора.",
    fenceSlug: "zhalyuzi",
    items: [
      {
        slug: "mononota",
        tag: "monoNOTA · J",
        title: "monoNOTA (J-коллекция)",
        description:
          "Односторонние холоднокатаные ламели: полная приватность с улицы при отличной обзорности и вентиляции со двора.",
        specs: ["Холоднокатаная сталь", "Односторонний профиль", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/zhalyuzi-mononota.jpg",
      },
      {
        slug: "angle",
        tag: "Angle · L",
        title: "Angle (L-коллекция)",
        description:
          "Брутальные углообразные ламели с повышенной ветровой жёсткостью — архитектурный акцент для современных фасадов.",
        specs: ["Угловое сечение", "Повышенная жёсткость", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/zhalyuzi-angle.jpg",
      },
      {
        slug: "duonota",
        tag: "duoNOTA · S",
        title: "duoNOTA (S-коллекция)",
        description:
          "Симметричные двусторонние жалюзи-ламели с одинаковой эстетикой с обеих сторон — для заборов внутри участка.",
        specs: ["Двусторонний профиль", "Симметричное сечение", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/zhalyuzi-duonota.jpg",
      },
      {
        slug: "strong-s",
        tag: "Strong S",
        title: "Strong S-коллекция",
        description:
          "Усиленный двусторонний профиль для широких пролётов и высоких ограждений — повышенная несущая способность.",
        specs: ["Усиленное сечение", "Широкие пролёты", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/zhalyuzi-strong-s.jpg",
      },
      {
        slug: "h-collection",
        tag: "H",
        title: "H-коллекция",
        description:
          "Двусторонние ромбообразные ламели повышенной прочности — фирменный геометрический рельеф сечения H.",
        specs: ["Ромбообразное сечение", "Двусторонний профиль", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/zhalyuzi-h-collection.jpg",
      },
    ],
  },

  shtaketnik: {
    slug: "shtaketnik",
    title: "Металлический штакетник — профили",
    subtitle:
      "Вертикальные профили евроштакетника: от классической Европланки до текстурированных PrintDesign-планок.",
    fenceSlug: "shtaketnik",
    items: [
      {
        slug: "evroplanka",
        tag: "Европланка",
        title: "Европланка",
        description:
          "Полукруглый вертикальный профиль с рёбрами жёсткости, монтаж в 1 или 2 ряда (шахматка) — самый популярный формат.",
        specs: ["Полукруглое сечение", "1–2 ряда (шахматка)", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/shtaketnik-evroplanka.jpg",
      },
      {
        slug: "m-trapetsiya",
        tag: "М-трапеция",
        title: "М-трапеция",
        description:
          "Классический М-образный профиль с завальцованными безопасными краями — аккуратный внешний вид без острых кромок.",
        specs: ["М-образное сечение", "Завальцованные края", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/shtaketnik-m-trapetsiya.jpg",
      },
      {
        slug: "k-trapetsiya",
        tag: "К-трапеция",
        title: "К-трапеция",
        description:
          "Усиленный трапециевидный штакетник с повышенной жёсткостью — для высоких и ветровых ограждений.",
        specs: ["Трапециевидное сечение", "Усиленная жёсткость", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/shtaketnik-k-trapetsiya.jpg",
      },
      {
        slug: "l-trapetsiya",
        tag: "L-трапеция",
        title: "L-трапеция",
        description:
          "Лаконичный L-образный профиль с чистым геометрическим сечением — строгий минималистичный забор.",
        specs: ["L-образное сечение", "Двусторонний глянец", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/shtaketnik-l-trapetsiya.jpg",
      },
      {
        slug: "print-design",
        tag: "PrintDesign",
        title: "PrintDesign-коллекция",
        description:
          "Металлоштакетник с текстурой под дерево или камень — натуральная эстетика с долговечностью металла.",
        specs: ["Полимерная текстура", "Под дерево / камень", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/shtaketnik-print-design.jpg",
      },
    ],
  },

  glasssteel: {
    slug: "glasssteel",
    title: "Glasssteel — металлостеклянные заборы",
    subtitle:
      "Комбинация закалённого стекла и металлических ламелей: визуальная лёгкость без потери приватности.",
    fenceSlug: "zhalyuzi",
    items: [
      {
        slug: "prozrachny",
        tag: "Glasssteel",
        title: "Glasssteel полностью прозрачный",
        description:
          "Секции полностью из закалённого стекла в металлическом профиле — максимальная прозрачность и обзор участка.",
        specs: ["Закалённое стекло", "Полная прозрачность", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/rancho-glasssteel.jpg",
      },
      {
        slug: "lameli",
        tag: "Glasssteel + ламели",
        title: "Glasssteel с ламелями",
        description:
          "Стекло в нижней зоне и горизонтальные металлические ламели сверху — приватность внизу, свет и обзор сверху.",
        specs: ["Стекло + металл", "Комбинированное сечение", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/rancho-glasssteel.jpg",
      },
      {
        slug: "proflist",
        tag: "Glasssteel + профлист",
        title: "Glasssteel с профлистом",
        description:
          "Стеклянные вставки на фоне профлиста — ритмичный фасадный паттерн для премиальных участков.",
        specs: ["Стекло + профлист", "Фасадный паттерн", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/rancho-glasssteel.jpg",
      },
    ],
  },

  metalita: {
    slug: "metalita",
    title: "Metalita — комбинированные заборы",
    subtitle:
      "Металл в сочетании с натуральными вставками: дерево и профлист в единой инженерной системе ограждения.",
    fenceSlug: "rancho",
    items: [
      {
        slug: "derevo",
        tag: "Metalita",
        title: "Metalita с деревянными вставками",
        description:
          "Металлический каркас с горизонтальными деревянными ламелями — тёплая фактура дерева и прочность стали.",
        specs: ["Металл + дерево", "Термодерево / лиственница", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/metalita-derevo.jpg",
      },
      {
        slug: "proflist",
        tag: "Metalita + профлист",
        title: "Metalita с профлистом",
        description:
          "Каркас из металлических столбов и лаг с заполнением профлистом — экономичное ограждение с аккуратным видом.",
        specs: ["Металл + профлист", "RAL-покрытие", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/metalita-proflist.jpg",
      },
      {
        slug: "kombo",
        tag: "Metalita",
        title: "Metalita комбинированный",
        description:
          "Смешанное заполнение: дерево, стекло и металл в одной системе — архитектурная компоновка под проект.",
        specs: ["Дерево + стекло + металл", "Индивидуальная компоновка", "Под заказ по размерам пролёта"],
        image: "/images/fences/collections/metalita-kombo.jpg",
      },
    ],
  },
};

export function getFenceCollectionFamily(slug: string): FenceCollectionFamily | undefined {
  return FENCE_COLLECTIONS[slug];
}
