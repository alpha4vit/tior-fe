import type { Metadata } from "next";

/**
 * SEO data for /catalog/zabory — Belarus/Minsk commercial intent.
 * Canonical host comes from metadataBase (catalog.tior.by).
 */

export const FENCES_BASE = "/catalog/zabory";

interface FencesSeoEntry {
  title: string;
  description: string;
  keywords: string[];
}

export const FENCES_CATEGORY_SEO: FencesSeoEntry = {
  title:
    "Заборы под ключ в Минске и РБ — Жалюзи, Ранчо, Штакетник, 3D-сетка | TIOR",
  description:
    "Изготовление и монтаж заборов по индивидуальным размерам в Минске и Беларуси: забор-жалюзи, ранчо, металлический евроштакетник, 3D/2D-сетки и комбинированные системы на кирпичных столбах. Бесплатный замер, ленточный фундамент, гарантия.",
  keywords: [
    "забор минск",
    "забор под ключ минск",
    "забор жалюзи минск",
    "забор ранчо минск",
    "евроштакетник минск",
    "3д забор минск",
    "комбинированный забор минск",
    "монтаж забора минск",
    "забор для частного дома беларусь",
    "ленточный фундамент забора",
  ],
};

export const FENCES_SUBCATEGORY_SEO: Record<string, FencesSeoEntry> = {
  zhalyuzi: {
    title: "Забор-жалюзи в Минске — горизонтальные ламели под ключ | TIOR",
    description:
      "Забор-жалюзи monoNOTA, Angle, duoNOTA и Strong: полная приватность с улицы и проветриваемость участка. Изготовление и монтаж в Минске и РБ, металл 0,45–0,7 мм, RAL и Print под дерево.",
    keywords: [
      "забор жалюзи минск",
      "горизонтальный забор жалюзи",
      "забор жалюзи под ключ",
      "монonota забор",
    ],
  },
  rancho: {
    title: "Забор Ранчо в Минске — горизонтальные ламели STRONG, Ю, PRINTmittal | TIOR",
    description:
      "Современный забор ранчо с регулируемым зазором: коллекции STRONG, Ю, PRINTmittal металлодерево, ULTRA. Монтаж на металлические, кирпичные и блочные столбы в Минске и Беларуси.",
    keywords: [
      "забор ранчо минск",
      "ранчо забор под ключ",
      "забор strong минск",
      "металлодерево забор минск",
    ],
  },
  shtaketnik: {
    title: "Металлический штакетник в Минске — Европланка, М/К-трапеция | TIOR",
    description:
      "Евроштакетник с завальцованными краями: Европланка, М-трапеция, К-трапеция, PrintDesign. Одно- и двухсторонний монтаж на лагах, RAL-покрытие, доставка и монтаж по Минску и РБ.",
    keywords: [
      "евроштакетник минск",
      "металлический штакетник минск",
      "штакетник трапеция минск",
      "забор штакетник под ключ",
    ],
  },
  "3d-setka": {
    title: "3D/2D-еврозабор в Минске — сварные панели 4–6 мм | TIOR",
    description:
      "Заводские сварные оцинкованные панели с V-рёбрами жёсткости и усиленные 2D-секции для дачи, коттеджей и промзон в Минске и Беларуси. Полимерное покрытие, быстрый монтаж.",
    keywords: [
      "3д забор минск",
      "еврозабор минск",
      "сварная сетка для забора",
      "2д панель забора",
    ],
  },
  kombinirovannye: {
    title: "Комбинированные заборы в Минске — кирпич, блоки, ленточный фундамент | TIOR",
    description:
      "Архитектурные заборы на кирпичных и блочных столбах (T-блок, ROCK, LONG) с ленточным фундаментом, парапетами и заполнением жалюзи, ранчо или штакетником. Проект и монтаж под ключ.",
    keywords: [
      "комбинированный забор минск",
      "забор на кирпичных столбах",
      "забор с ленточным фундаментом",
      "забор под ключ с фундаментом",
    ],
  },
};

export function fencesCategoryMetadata(): Metadata {
  const s = FENCES_CATEGORY_SEO;
  return {
    title: s.title,
    description: s.description,
    keywords: s.keywords,
    alternates: { canonical: FENCES_BASE },
    openGraph: {
      title: s.title,
      description: s.description,
      url: FENCES_BASE,
      type: "website",
      locale: "ru_BY",
    },
  };
}

export function fencesSubcategoryMetadata(slug: string): Metadata {
  const s = FENCES_SUBCATEGORY_SEO[slug];
  const canonical = `${FENCES_BASE}/${slug}`;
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
