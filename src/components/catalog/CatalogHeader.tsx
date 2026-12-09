import Link from "next/link";
import type { CatalogCategory, CatalogSection } from "@/data/catalog-tree";

interface CatalogHeaderProps {
  category: CatalogCategory;
  section?: CatalogSection;
}

export function CatalogHeader({ category, section }: CatalogHeaderProps) {
  const title = section?.title ?? category.title;
  const description = section
    ? category.description
    : category.description;

  return (
    <div className="pt-6">
      <nav aria-label="Хлебные крошки">
        <ol className="flex flex-wrap items-center gap-2 font-mono text-[12px] tabular-nums text-white/50">
          <li>
            <Link href="/" className="transition-colors hover:text-white">
              Главная
            </Link>
          </li>
          <li aria-hidden="true" className="text-white/25">
            /
          </li>
          <li>
            <Link
              href={category.href}
              className={`transition-colors hover:text-white ${
                section ? "" : "text-white"
              }`}
            >
              {category.title}
            </Link>
          </li>
          {section && (
            <>
              <li aria-hidden="true" className="text-white/25">
                /
              </li>
              <li className="text-white">{section.title}</li>
            </>
          )}
        </ol>
      </nav>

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
              href={category.href}
              className={`inline-block rounded-lg border px-3 py-1.5 font-mono text-[13px] tabular-nums backdrop-blur-md transition-spec ${
                section
                  ? "border-white/20 bg-white/10 text-white/80 hover:bg-white/20"
                  : "border-[#E07A22]/60 bg-[#E07A22]/15 text-[#E07A22]"
              }`}
            >
              Все
            </Link>
          </li>
          {category.sections.map((s) => {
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
