import type { Metadata } from "next";

/**
 * SEO data for /catalog/vorota-i-kalitki — Belarus/Minsk commercial intent.
 * Canonical host comes from metadataBase (catalog.tior.by).
 */

export const GATES_BASE = "/catalog/vorota-i-kalitki";

interface GatesSeoEntry {
  title: string;
  description: string;
  keywords: string[];
}

export const GATES_CATEGORY_SEO: GatesSeoEntry = {
  title:
    "Ворота и калитки под ключ в Минске и РБ — Откатные, Секционные, Распашные | TIOR",
  description:
    "Изготовление и монтаж ворот и калиток по индивидуальным размерам в Минске и Беларуси: откатные, секционные гаражные, распашные ворота и рольворота. Бесплатный выезд инженера на замер, автоматика, гарантия.",
  keywords: [
    "ворота минск",
    "калитки минск",
    "откатные ворота минск",
    "секционные ворота минск",
    "распашные ворота",
    "рольворота минск",
    "ворота под ключ беларусь",
    "калитка в стиле забора жалюзи",
    "монтаж ворот минск",
    "автоматика для ворот",
  ],
};

export const GATES_SUBCATEGORY_SEO: Record<string, GatesSeoEntry> = {
  otkatnye: {
    title: "Откатные ворота в Минске — консольные под ключ | TIOR",
    description:
      "Консольные откатные ворота без рельса в проёме: изготовление и монтаж в Минске и РБ. Проём до 9 м, сэндвич-панели, жалюзи, автоматика. Бесплатный замер инженером.",
    keywords: [
      "откатные ворота минск",
      "консольные ворота",
      "раздвижные ворота минск",
      "откатные ворота под ключ",
    ],
  },
  sektsionnye: {
    title: "Секционные ворота в Минске — тёплые гаражные под ключ | TIOR",
    description:
      "Тёплые секционные ворота для гаража и промзоны в Минске и Беларуси: сэндвич-панели 40–45 мм, защита от защемления, торсионные пружины, автоматика. Замер и монтаж под ключ.",
    keywords: [
      "секционные ворота минск",
      "гаражные ворота минск",
      "секционные ворота под ключ",
      "промышленные секционные ворота",
    ],
  },
  raspashnye: {
    title: "Распашные ворота в Минске — двухстворчатые под ключ | TIOR",
    description:
      "Распашные ворота с петлями на подшипниках для частного дома и дачи в Минске и РБ: сэндвич-панели, профлист, евроштакетник. Изготовление, монтаж и автоматика.",
    keywords: [
      "распашные ворота минск",
      "распашные ворота под ключ",
      "ворота для частного дома минск",
      "калитка и ворота в одном стиле",
    ],
  },
  rolvorota: {
    title: "Рольворота в Минске — компактные роллетные под ключ | TIOR",
    description:
      "Рольворота из алюминиевого профиля AG/77 для проёмов с низкой перемычкой в Минске и Беларуси: пенное наполнение, защитный короб, электропривод. Замер и монтаж.",
    keywords: [
      "рольворота минск",
      "роллетные ворота минск",
      "рольставни для гаража минск",
      "ворота при низкой перемычке",
    ],
  },
  komplekty: {
    title: "Калитки и комплекты ворот в Минске — фурнитура и монтаж | TIOR",
    description:
      "Встроенные и отдельно стоящие калитки в стиле забора, консольные комплекты фурнитуры (шина, роликовые опоры, уловители) и монтаж под ключ в Минске и РБ.",
    keywords: [
      "калитка минск",
      "калитка в стиле забора жалюзи",
      "комплектующие для откатных ворот",
      "фурнитура для ворот минск",
    ],
  },
};

export function gatesCategoryMetadata(): Metadata {
  const s = GATES_CATEGORY_SEO;
  return {
    title: s.title,
    description: s.description,
    keywords: s.keywords,
    alternates: { canonical: GATES_BASE },
    openGraph: {
      title: s.title,
      description: s.description,
      url: GATES_BASE,
      type: "website",
      locale: "ru_BY",
    },
  };
}

export function gatesSubcategoryMetadata(slug: string): Metadata {
  const s = GATES_SUBCATEGORY_SEO[slug];
  const canonical = `${GATES_BASE}/${slug}`;
  if (!s) return { alternates: { canonical } };
  return {
    title: s.title,
    description: s.description,
    keywords: s.keywords,
    alternates: { canonical },
    openGraph: {
      title: s.title,
      description: s.description,
      url: canonical,
      type: "website",
      locale: "ru_BY",
    },
  };
}
