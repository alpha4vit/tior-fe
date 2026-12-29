import Link from "next/link";
import type { CatalogCategory, CatalogSection } from "@/data/catalog-tree";
import { Breadcrumbs } from "@/components/Breadcrumbs";

interface CatalogHeaderProps {
  category: CatalogCategory;
  section?: CatalogSection;
}

export function CatalogHeader({ category, section }: CatalogHeaderProps) {
  const title = section?.title ?? category.title;
  const description = section
    ? category.description
    : category.description;

  // Dedupe subcategory pills by normalized title — the tree may carry
  // legacy alias sections pointing at the same canonical route.
  const seenSections = new Set<string>();
  const sections = category.sections.filter((s) => {
    const key = s.title.trim().replace(/\s+/g, " ").toUpperCase();
    if (seenSections.has(key)) return false;
    seenSections.add(key);
    return true;
  });

  return (
    <div className="pt-6">
      <Breadcrumbs
        className="mb-3"
        items={[
          { href: "/", label: "Главная" },
          { href: category.href, label: category.title },
          ...(section ? [{ label: section.title }] : []),
        ]}
      />

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] text-white lg:text-[32px]">
            {title}
          </h1>
          <p className="mt-1 text-[15px] text-white/60">{description}</p>
        </div>
      </div>

      {/* Subcategory quick pills */}
      <nav aria-label="Подразделы" className="mt-4">
        <ul className="flex flex-wrap gap-2">
          <li>
            <Link
              // Заборы: «Все» ведёт на сводную витрину всех категорий
              // заборов (/catalog/zabory/all), а не на bento-лендинг.
              href={
                category.slug === "zabory"
                  ? `${category.href}/all`
                  : category.href
              }
              className={`inline-block rounded-lg border px-3 py-1.5 font-mono text-[13px] tabular-nums backdrop-blur-md transition-spec ${
                section
                  ? "border-white/20 bg-white/10 text-white/80 hover:bg-white/20"
                  : "border-[#E07A22]/60 bg-[#E07A22]/15 text-[#E07A22]"
              }`}
            >
              Все
            </Link>
          </li>
          {sections.map((s) => {
            const active = section?.href === s.href;
            return (
              <li key={s.href}>
                <Link
                  href={s.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-block rounded-lg border px-3 py-1.5 font-mono text-[13px] tabular-nums backdrop-blur-md transition-spec ${
                    active
                      ? "border-[#E07A22]/60 bg-[#E07A22]/15 text-[#E07A22]"
                      : "border-white/20 bg-white/10 text-white/80 hover:bg-white/20"
                  }`}
                >
                  {s.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
