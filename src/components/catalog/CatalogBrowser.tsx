"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpDown, SlidersHorizontal } from "lucide-react";
import type {
  PageResponse,
  ProductDto,
  ProductSort,
} from "@/types/catalog";
import { getCatalogProducts } from "@/services/catalog-api";
import { ProductCard } from "./ProductCard";
import { FilterSidebar, EMPTY_FILTERS, type CatalogFilters } from "./FilterSidebar";
import { useQuickView } from "@/context/QuickViewContext";
import { pluralizeRu } from "@/utils/pluralize";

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

const PAGE_SIZE = 12;

export function CatalogBrowser({
  categorySlug,
  subcategorySlug,
  initialData,
}: CatalogBrowserProps) {
  const [items, setItems] = useState<ProductDto[]>(initialData.content);
  const [meta, setMeta] = useState({
    total: initialData.totalElements,
    totalPages: initialData.totalPages,
    facets: initialData.facets,
  });
  const [page, setPage] = useState(0); // last loaded page index
  const [filters, setFilters] = useState<CatalogFilters>(EMPTY_FILTERS);
  const [sort, setSort] = useState<ProductSort>("popular");
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const { openQuickView } = useQuickView();
  const criteriaRef = useRef("");
  const mountedRef = useRef(false);
  const resultsTopRef = useRef<HTMLDivElement>(null);

  const criteria = useMemo(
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
      brands: filters.brands.length ? filters.brands : undefined,
      equipmentTypes: filters.equipmentTypes.length
        ? filters.equipmentTypes
        : undefined,
      materials: filters.materials.length ? filters.materials : undefined,
      sort,
    }),
    [categorySlug, subcategorySlug, search, filters, sort]
  );
  const criteriaKey = useMemo(() => JSON.stringify(criteria), [criteria]);

  // Refetch page 0 whenever filters/sort/search change (skip first mount —
  // initialData is already page 0 of the same query).
  useEffect(() => {
    const isNew = criteriaRef.current !== criteriaKey;
    criteriaRef.current = criteriaKey;
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    let cancelled = false;
    setLoading(true);
    getCatalogProducts({ ...criteria, page: 0, size: PAGE_SIZE }).then(
      (result) => {
        if (cancelled) return;
        setItems(result.content);
        setMeta({
          total: result.totalElements,
          totalPages: result.totalPages,
          facets: result.facets,
        });
        setPage(0);
        setLoading(false);
      }
    );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [criteriaKey]);

  const hasMore = items.length < meta.total;

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    const next = page + 1;
    setLoadingMore(true);
    getCatalogProducts({ ...criteria, page: next, size: PAGE_SIZE }).then(
      (result) => {
        setItems((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          return [
            ...prev,
            ...result.content.filter((p) => !seen.has(p.id)),
          ];
        });
        setMeta({
          total: result.totalElements,
          totalPages: result.totalPages,
          facets: result.facets,
        });
        setPage(next);
        setLoadingMore(false);
      }
    );
  }, [criteria, page, hasMore, loading, loadingMore]);

  // Infinite scroll sentinel.
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { rootMargin: "450px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loadMore, items.length]);

  // Starts the smooth scroll immediately on the user gesture — in parallel
  // with the refetch — instead of waiting for the response.
  const scrollResultsIntoView = useCallback(() => {
    const el = resultsTopRef.current;
    if (el && el.getBoundingClientRect().top < 80) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const updateFilters = (next: CatalogFilters) => {
    scrollResultsIntoView();
    setFilters(next);
    setPage(0);
  };

  const activeFilterCount =
    filters.formats.length +
    filters.finishes.length +
    filters.hollowness.length +
    filters.strengthGrades.length +
    filters.brands.length +
    filters.equipmentTypes.length +
    filters.materials.length +
    (filters.inStockOnly ? 1 : 0) +
    (filters.minPrice !== undefined || filters.maxPrice !== undefined ? 1 : 0);

  const sidebar = (
    <FilterSidebar
      facets={meta.facets}
      filters={filters}
      onChange={updateFilters}
      categorySlug={categorySlug}
    />
  );

  const drawerSidebar = (
    <FilterSidebar
      facets={meta.facets}
      filters={filters}
      onChange={updateFilters}
      categorySlug={categorySlug}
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
            {activeFilterCount > 0 ? (
              <span className="rounded-md bg-[#E07A22] px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#111113]">
                {activeFilterCount}
              </span>
            ) : (
              <span className="font-mono text-[12px] tabular-nums text-white/50">
                · {meta.total}
              </span>
            )}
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
                scrollResultsIntoView();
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
            scrollResultsIntoView();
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
          {meta.total}{" "}
          {pluralizeRu(meta.total, ["позиция", "позиции", "позиций"])}
        </span>
      </div>

      <div ref={resultsTopRef} className="scroll-mt-24 flex gap-6">
        {/* Desktop sidebar — column stretches full height; inner wrapper is
            the sticky scroller so appends never re-anchor it */}
        <aside className="hidden w-[280px] shrink-0 lg:block lg:self-stretch">
          <div className="thin-scrollbar lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:will-change-transform">
            {sidebar}
          </div>
        </aside>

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
          {items.length === 0 && !loading ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#1A1A1D]/50 p-10 text-center">
              <p className="text-[15px] text-white/60">
                По выбранным фильтрам товаров не найдено.
              </p>
              <button
                type="button"
                onClick={() => {
                  scrollResultsIntoView();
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
              variants={gridVariants}
              initial="hidden"
              animate="show"
              className={`grid grid-cols-2 items-stretch gap-2.5 [overflow-anchor:none] transition-opacity duration-150 sm:gap-5 lg:grid-cols-3 ${
                loading ? "opacity-60" : "opacity-100"
              }`}
            >
              {items.map((product) => (
                <motion.div key={product.id} variants={cardVariants}>
                  <ProductCard
                    product={product}
                    onQuickView={openQuickView}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Infinite scroll sentinel + progress + manual fallback */}
          {hasMore && (
            <div className="mt-6 flex flex-col items-center gap-3">
              <div
                ref={sentinelRef}
                aria-hidden="true"
                className="h-px w-full"
              />
              <p className="font-mono text-[12px] tabular-nums text-white/50">
                Показано {items.length} из {meta.total}
              </p>
              <div className="h-0.5 w-full max-w-xs overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#E07A22] transition-[width] duration-300 ease-out"
                  style={{
                    width: `${
                      meta.total > 0
                        ? Math.min(100, (items.length / meta.total) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="rounded-xl border border-white/15 bg-white/[0.06] px-5 py-2.5 font-mono text-[13px] tabular-nums text-white/80 backdrop-blur-md transition-spec hover:border-[#E07A22]/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loadingMore
                  ? "Загрузка…"
                  : `Показать ещё (${meta.total - items.length})`}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
