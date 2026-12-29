import Link from "next/link";
import { KIRPICH_PILLS, KIRPICH_CATEGORY_PATH } from "@/data/catalog-filters";

/**
 * Granular category pill bar for kirpich-i-bloki. Pills are plain Links —
 * client-side navigation updates ?category= without a full reload.
 * Scrollable horizontally on mobile (no-scrollbar), wraps on desktop.
 */
export function GranularPillBar({ active }: { active: string }) {
  return (
    <nav
      aria-label="Категории кирпича и блоков"
      className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0"
    >
      {KIRPICH_PILLS.map((pill) => {
        const isActive = pill.slug === active;
        const href =
          pill.slug === "all"
            ? KIRPICH_CATEGORY_PATH
            : `${KIRPICH_CATEGORY_PATH}?category=${pill.slug}`;
        return (
          <Link
            key={pill.slug}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`inline-flex shrink-0 items-center rounded-lg border px-3 py-1.5 font-mono text-[12px] tabular-nums transition-spec ${
              isActive
                ? "border-[#E07A22]/60 bg-[#E07A22]/15 text-[#E07A22]"
                : "border-white/15 bg-white/[0.04] text-white/60 hover:border-white/30 hover:text-white"
            }`}
          >
            {pill.label}
          </Link>
        );
      })}
    </nav>
  );
}
