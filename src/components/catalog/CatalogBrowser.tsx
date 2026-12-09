"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpDown, ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import type {
  CatalogQueryParams,
  PageResponse,
  ProductDto,
  ProductSort,
} from "@/types/catalog";
import { getCatalogProducts } from "@/services/catalog-api";
import { ProductCard } from "./ProductCard";
import { ProductQuickViewDrawer } from "@/components/product/ProductQuickViewDrawer";
import { FilterSidebar, EMPTY_FILTERS, type CatalogFilters } from "./FilterSidebar";

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: "popular", label: "По популярности" },
  { value: "price_asc", label: "Сначала дешевле" },
  { value: "price_desc", label: "Сначала дороже" },
];

const EASE = [0.22, 1, 0.36, 1] as const;

const gridVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.03 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.2, ease: EASE },
  },
};

interface CatalogBrowserProps {
  categorySlug: string;
  subcategorySlug?: string;
  initialData: PageResponse<ProductDto>;
}

export function CatalogBrowser({
  categorySlug,
  subcategorySlug,
  initialData,
}: CatalogBrowserProps) {
  const [data, setData] = useState<PageResponse<ProductDto>>(initialData);
  const [filters, setFilters] = useState<CatalogFilters>(EMPTY_FILTERS);
  const [sort, setSort] = useState<ProductSort>("popular");
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [quickView, setQuickView] = useState<ProductDto | null>(null);

  const query: CatalogQueryParams = useMemo(
    () => ({
      categorySlug,
      subcategorySlug,
      search: search || undefined,
      inStockOnly: filters.inStockOnly || undefined,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      formats: filters.formats.length ? filters.formats : undefined,
      finishes: filters.finishes.length ? filters.finishes : undefined,
      hollowness: filters.hollowness.length ? filters.hollowness : undefined,
      strengthGrades: filters.strengthGrades.length
        ? filters.strengthGrades
        : undefined,
      sort,
      page,
      size: 12,
    }),
    [categorySlug, subcategorySlug, search, filters, sort, page]
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getCatalogProducts(query).then((result) => {
      if (!cancelled) {
        setData(result);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [query]);

  const updateFilters = (next: CatalogFilters) => {
    setFilters(next);
    setPage(0);
  };

  const sidebar = (
    <FilterSidebar facets={data.facets} filters={filters} onChange={updateFilters} />
  );

  const drawerSidebar = (
    <FilterSidebar
      facets={data.facets}
      filters={filters}
      onChange={updateFilters}
      onClose={() => setSidebarOpen(false)}
    />
  );

  return (
    <div className="mt-6">
      {/* Controls row */}
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center sm:justify-between lg:w-auto">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#1A1A1D] px-3 py-2 text-[13px] font-medium text-white/80 transition-spec hover:border-[#E07A22]/60 lg:hidden"
          >
            <SlidersHorizontal size={14} strokeWidth={1.5} aria-hidden="true" />
            Фильтры
            <span className="font-mono text-[12px] tabular-nums text-white/50">
              · {data.totalElements}
            </span>
          </button>

          <label className="flex min-w-0 items-center gap-1.5 rounded-lg border border-white/10 bg-[#1A1A1D] px-3 py-2">
            <ArrowUpDown
              size={14}
              strokeWidth={1.5}
              aria-hidden="true"
              className="shrink-0 text-white/40"
            />
            <span className="hidden font-mono text-[12px] tabular-nums text-white/50 sm:inline">
              Сортировка:
            </span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as ProductSort);
                setPage(0);
              }}
              className="min-w-0 flex-1 truncate bg-transparent font-mono text-[13px] tabular-nums text-white focus:outline-none [&>option]:bg-[#1A1A1D]"
              aria-label="Сортировка"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          placeholder="Поиск по названию или SKU..."
          aria-label="Поиск по каталогу"
          className="mt-2.5 w-full min-w-0 rounded-lg border border-white/10 bg-[#1A1A1D] px-3 py-2 text-[14px] text-white placeholder:text-white/30 focus:border-[#E07A22] focus:outline-none sm:mt-0 sm:w-auto sm:flex-1 lg:max-w-xs"
        />

        <span
          aria-live="polite"
          className="hidden font-mono text-[12px] tabular-nums text-white/50 lg:inline"
        >
          {data.totalElements} позиций
        </span>
      </div>

      <div className="flex gap-6">
        {/* Desktop sidebar */}
        <aside className="hidden w-[280px] shrink-0 lg:block">{sidebar}</aside>

        {/* Mobile drawer */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              key="filter-drawer"
              className="fixed inset-0 z-50 lg:hidden"
              role="presentation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: EASE }}
            >
              <motion.div
                className="absolute inset-0 bg-black/60"
                onClick={() => setSidebarOpen(false)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: EASE }}
              />
              <motion.aside
                className="absolute inset-y-0 left-0 w-[300px] overflow-y-auto border-r border-white/10 bg-[#1A1A1D] p-4"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.25, ease: EASE }}
              >
                {drawerSidebar}
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Grid */}
        <div className="min-w-0 flex-1">
          {data.content.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#1A1A1D]/50 p-10 text-center">
              <p className="text-[15px] text-white/60">
                По выбранным фильтрам товаров не найдено.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilters(EMPTY_FILTERS);
                  setSearch("");
                  setPage(0);
                }}
                className="mt-3 rounded-lg border border-[#E07A22]/50 px-4 py-2 text-[13px] font-medium text-[#E07A22] transition-spec hover:bg-[#E07A22] hover:text-[#111113]"
              >
                Сбросить фильтры
              </button>
            </div>
          ) : (
            <motion.div
              key={data.page}
              variants={gridVariants}
              initial="hidden"
              animate="show"
              className={`grid grid-cols-2 items-stretch gap-2.5 transition-opacity duration-150 sm:gap-5 lg:grid-cols-3 ${
                loading ? "opacity-60" : "opacity-100"
              }`}
            >
              {data.content.map((product) => (
                <motion.div key={product.id} variants={cardVariants}>
                  <ProductCard
                    product={product}
                    onQuickView={setQuickView}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Pagination */}
          {data.totalPages > 1 && (
            <nav
              aria-label="Пагинация"
              className="mt-6 flex items-center justify-center gap-2"
            >
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                aria-label="Предыдущая страница"
                className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 font-mono text-[13px] tabular-nums text-white/70 transition-spec hover:border-[#E07A22]/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={14} strokeWidth={1.5} />
                Назад
              </button>
              <span className="font-mono text-[13px] tabular-nums text-white/50">
                {page + 1} / {data.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= data.totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
                aria-label="Следующая страница"
                className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 font-mono text-[13px] tabular-nums text-white/70 transition-spec hover:border-[#E07A22]/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              >
                Вперёд
                <ChevronRight size={14} strokeWidth={1.5} />
              </button>
            </nav>
          )}
        </div>
      </div>

      <ProductQuickViewDrawer product={quickView} onClose={() => setQuickView(null)} />
    </div>
  );
}
