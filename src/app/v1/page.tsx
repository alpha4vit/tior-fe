import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { BentoTile } from "@/components/BentoTile";
import { CollectionDrawer } from "@/components/CollectionDrawer";
import {
  CATALOG_TREE,
  ZABORY_COLLECTION_COUNT,
  type CatalogCategory,
} from "@/data/catalog-tree";

const [zabory, kirpich, proflist, vorota, avtomatika, komplektuyushchie] =
  CATALOG_TREE;

const navCategories = CATALOG_TREE.map((c) => ({
  label: c.title,
  href: c.href,
}));

const sectionPills = (category: CatalogCategory, limit = 4) =>
  category.sections.slice(0, limit).map((s) => ({
    label: s.title,
    href: s.href,
  }));

const kirpichPills = [
  { label: "Кирпич гиперпрессованный", href: "/catalog/kirpich-i-bloki/kirpich/gipress" },
  { label: "LOFT-кирпич", href: "/catalog/kirpich-i-bloki/kirpich/loft" },
  { label: "Клинкерный", href: "/catalog/kirpich-i-bloki/kirpich/klinker" },
  { label: "Т-кирпич / Lego-блок", href: "/catalog/kirpich-i-bloki/kirpich/t-brick" },
  { label: "Блоки для забора", href: "/catalog/kirpich-i-bloki/bloki" },
  { label: "Облицовочная плитка", href: "/catalog/kirpich-i-bloki/plitka" },
];

const zaboryBrandPills = zabory.sections.map((s) => ({
  label: s.title,
  href: s.href,
}));

const proflistPills = [
  { label: "Профлист", href: "/catalog/proflist-i-setka/proflist" },
  { label: "Профлист под штакетник", href: "/catalog/proflist-i-setka/pod-shtaketnik" },
  { label: "3D-евросетка", href: "/catalog/proflist-i-setka/setka" },
];

const blueprintGrid = {
  backgroundImage:
    "linear-gradient(rgba(20,20,22,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(20,20,22,0.04) 1px, transparent 1px)",
  backgroundSize: "32px 32px",
};

export const metadata: Metadata = {
  title: "TIOR Каталог — Тёплый известняк (архив V1)",
  robots: { index: false, follow: false },
};

export default function V1Page() {
  return (
    <div className="light min-h-screen bg-canvas" style={blueprintGrid}>
      <SiteHeader />

      <main className="mx-auto max-w-container px-4 py-6 lg:px-6">
        <nav aria-label="Категории каталога" className="mb-4 hidden md:block">
          <ol className="flex flex-wrap items-center gap-y-2 font-mono text-[13px] tabular-nums text-text-secondary">
            {[...navCategories, { label: "Монтаж и доставка", href: "/catalog/montazh" }].map(
              (cat, i, arr) => (
                <li key={cat.href} className="flex items-center gap-6">
                  <Link
                    href={cat.href}
                    className="transition-colors hover:text-[var(--accent-primary)]"
                  >
                    {cat.label}
                  </Link>
                  {i < arr.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="h-3 w-[1px] bg-[var(--border-subtle)]"
                    />
                  )}
                </li>
              )
            )}
          </ol>
        </nav>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Top-Left — Заборы и ограждения (2x2, drawer with all collections) */}
          <BentoTile
            href={zabory.href}
            title={zabory.title}
            description={zabory.description}
            pills={zaboryBrandPills}
            dark
            image={{ src: "/images/bento/fence.jpeg", alt: "Забор РАНЧО из профлиста и штакетника" }}
            className="md:col-span-2 md:row-span-2 md:min-h-[320px] lg:min-h-[560px]"
          >
            <CollectionDrawer
              sections={zabory.sections}
              total={ZABORY_COLLECTION_COUNT}
              dark
            />
          </BentoTile>

          {/* Top-Center — Кирпич, блоки и плитка (1x2) */}
          <BentoTile
            href={kirpich.href}
            title="Кирпич, блоки и плитка"
            description={kirpich.description}
            pills={kirpichPills}
            dark
            image={{ src: "/images/bento/bricks.jpeg", alt: "Облицовочный и клинкерный кирпич" }}
            className="md:row-span-2 md:min-h-[320px] lg:min-h-[560px]"
          />

          {/* Top-Right — Профлист и 3D-сетка (1x1) */}
          <BentoTile
            href={proflist.href}
            title={proflist.title}
            description={proflist.description}
            pills={proflistPills}
            image={{ src: "/images/bento/mesh-proflist.jpeg", alt: "Профлист и 3D-сетка для забора" }}
          />

          {/* Middle-Right — Калькулятор сметы (1x1, accent) */}
          <BentoTile
            href="/calculator"
            title="Калькулятор сметы"
            description="Предварительный расчет забора или кладки за 1 минуту."
            accent
          >
            <Link
              href="/calculator"
              className="relative z-10 inline-flex items-center gap-1.5 rounded-lg border border-white/40 bg-white/10 px-4 py-2 text-[14px] font-medium text-white backdrop-blur-md transition-spec hover:bg-white hover:text-accent"
            >
              Рассчитать стоимость →
            </Link>
          </BentoTile>

          {/* Bottom-Left Row 1 — Автоматика и видеодомофония (2x1) */}
          <BentoTile
            href={avtomatika.href}
            title={avtomatika.title}
            description={avtomatika.description}
            pills={sectionPills(avtomatika)}
            image={{ src: "/images/bento/automation3.jpg", alt: "Привод и видеодомофон для ворот" }}
            className="md:col-span-2 lg:col-span-1 lg:row-span-1"
          />

          {/* Bottom-Left Row 2 — Комплектующие и крепеж (2x1) */}
          <BentoTile
            href={komplektuyushchie.href}
            title="Комплектующие и крепеж"
            description={komplektuyushchie.description}
            pills={sectionPills(komplektuyushchie, 4)}
            image={{ src: "/images/bento/accessories3.jpg", alt: "Комплектующие и крепеж для забора" }}
            className="md:col-span-2 lg:col-span-1 lg:row-span-1"
          />

          {/* Bottom-Right — Ворота и калитки (2x2 showcase) */}
          <BentoTile
            href={vorota.href}
            title={vorota.title}
            description={vorota.description}
            pills={vorota.sections.map((s) => ({ label: s.title, href: s.href }))}
            dark
            image={{ src: "/images/bento/gates.jpeg", alt: "Раздвижные ворота и дом в Минске" }}
            className="md:col-span-2 md:row-span-2 md:min-h-[320px] lg:row-span-1"
          />
        </div>
      </main>

      <footer className="border-t border-border-subtle py-6">
        <div className="mx-auto flex max-w-container flex-wrap items-center justify-between gap-2 px-4 font-mono text-[13px] tabular-nums text-text-secondary lg:px-6">
          <span>© 2026 TIOR · Минск, Беларусь</span>
          <span>Цены в BYN · Наличие обновлено сегодня</span>
        </div>
      </footer>
    </div>
  );
}
