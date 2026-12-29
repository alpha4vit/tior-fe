"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  BrickWall,
  Check,
  Cpu,
  DoorOpen,
  Fence,
  ImageOff,
  Images,
  LayoutGrid,
  Loader2,
  LogOut,
  PanelsTopLeft,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import type {
  AdminCatalogResponse,
  AdminProduct,
} from "@/lib/admin/types";
import { AdminCollectionsClient } from "./AdminCollectionsClient";
import { AdminImage } from "./AdminImage";
import { AdminProductEditor } from "./AdminProductEditor";
import {
  buildAdminFilterTree,
  getAdminSubcategoryLabel,
  parseSubcategorySlug,
} from "@/lib/admin/taxonomy";

const EASE = [0.22, 1, 0.36, 1] as const;
const PAGE_STEP = 40;

const BENTO_CATEGORY_META: Record<
  string,
  { label: string; icon: typeof Fence }
> = {
  zabory: { label: "Заборы", icon: Fence },
  "kirpich-i-bloki": { label: "Кирпич", icon: BrickWall },
  "proflist-i-setka": { label: "Профлист", icon: PanelsTopLeft },
  "vorota-i-kalitki": { label: "Ворота", icon: DoorOpen },
  avtomatika: { label: "Автоматика", icon: Cpu },
  komplektuyushchie: { label: "Комплектующие", icon: Wrench },
};

type Tab = "catalog" | "collections";

export function AdminCatalogClient() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("catalog");
  const [catalog, setCatalog] = useState<AdminCatalogResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState("");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [subtypeFilter, setSubtypeFilter] = useState("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);
  const [deleting, setDeleting] = useState(false);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? "" : current));
    }, 3200);
  };

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setLoadError("");
    try {
      const res = await fetch("/api/admin/catalog", { cache: "no-store" });
      if (res.status === 401) {
        router.refresh();
        return;
      }
      const data = (await res.json().catch(() => null)) as
        | (AdminCatalogResponse & { error?: string })
        | null;
      if (!res.ok || !data || !Array.isArray(data.products)) {
        throw new Error(data?.error ?? "Не удалось загрузить каталог");
      }
      setCatalog(data);
    } catch (e) {
      setLoadError(
        e instanceof Error ? e.message : "Не удалось загрузить каталог"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categories = catalog?.categories ?? [];
  const products = catalog?.products ?? [];

  const filterTree = useMemo(() => buildAdminFilterTree(products), [products]);
  const activeCategory = useMemo(
    () => filterTree.find((c) => c.slug === categoryFilter) ?? null,
    [categoryFilter, filterTree]
  );
  const activeType = useMemo(
    () => activeCategory?.types.find((t) => t.slug === typeFilter) ?? null,
    [activeCategory, typeFilter]
  );

  useEffect(() => {
    if (typeFilter !== "all" && !activeType) {
      setTypeFilter("all");
      setSubtypeFilter("all");
    }
  }, [activeType, typeFilter]);

  const selectCategory = (slug: string) => {
    setCategoryFilter(slug);
    setTypeFilter("all");
    setSubtypeFilter("all");
    setVisibleCount(PAGE_STEP);
  };

  const selectType = (slug: string) => {
    setTypeFilter(slug);
    setSubtypeFilter("all");
    setVisibleCount(PAGE_STEP);
  };

  const selectSubtype = (slug: string) => {
    setSubtypeFilter(slug);
    setVisibleCount(PAGE_STEP);
  };

  const resetFilters = () => {
    setCategoryFilter("all");
    setTypeFilter("all");
    setSubtypeFilter("all");
    setQuery("");
    setVisibleCount(PAGE_STEP);
  };

  const hasActiveFilters =
    categoryFilter !== "all" ||
    typeFilter !== "all" ||
    subtypeFilter !== "all" ||
    query.trim().length > 0;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.categorySlug !== categoryFilter) {
        return false;
      }
      if (
        typeFilter !== "all" &&
        parseSubcategorySlug(p.subcategorySlug).type !== typeFilter
      ) {
        return false;
      }
      if (
        subtypeFilter !== "all" &&
        p.subcategorySlug !== subtypeFilter
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        p.title,
        p.slug,
        p.id,
        p.brand,
        p.categorySlug,
        p.subcategorySlug,
        ...p.variants.map((v) => `${v.sku} ${v.colorName}`),
        ...p.attributes.map((a) => `${a.name} ${a.value}`),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [categoryFilter, products, query, subtypeFilter, typeFilter]);

  const shown = filtered.slice(0, visibleCount);

  const openCreate = () => {
    setEditingProduct(null);
    setEditorOpen(true);
  };

  const openEdit = (product: AdminProduct) => {
    setEditingProduct(product);
    setEditorOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        router.refresh();
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Не удалось удалить товар");
      setDeleteTarget(null);
      notify(`Товар «${deleteTarget.title}» удалён`);
      await load(true);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Не удалось удалить товар");
    } finally {
      setDeleting(false);
    }
  };

  const logout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.refresh();
  };

  return (
    <div
      className="min-h-[100svh] bg-[#111113] text-white"
      style={{
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
        backgroundSize: "32px 32px",
      }}
    >
      <header className="z-40 border-b border-white/10 bg-[#111113]/95 backdrop-blur-xl lg:sticky lg:top-0">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E07A22]/40 bg-[#E07A22]/10 font-mono text-xs font-bold text-[#E07A22] min-[360px]:flex">
                T
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold leading-tight tracking-tight">
                  <span className="sm:hidden">TIOR</span>
                  <span className="hidden sm:inline">Админ-панель TIOR</span>
                </p>
                <p className="hidden truncate font-mono text-[10px] uppercase tracking-wider text-white/40 min-[360px]:block">
                  <span className="sm:hidden">Админ-панель</span>
                  <span className="hidden sm:inline">Каталог · заборы · коллекции</span>
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {tab === "catalog" && (
                <>
                  <button
                    type="button"
                    onClick={() => void load(true)}
                    disabled={refreshing || loading}
                    aria-label="Обновить каталог"
                    title="Обновить каталог"
                    className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-white/10 px-2.5 text-[13px] text-white/60 transition-spec hover:border-white/25 hover:text-white disabled:opacity-40 sm:px-3"
                  >
                    <RefreshCw
                      size={14}
                      strokeWidth={1.5}
                      className={refreshing ? "animate-spin" : ""}
                      aria-hidden="true"
                    />
                    <span className="hidden xl:inline">Обновить</span>
                  </button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={openCreate}
                    className="flex h-9 items-center gap-1.5 rounded-lg bg-[#E07A22] px-3 text-[13px] font-semibold text-[#111113] transition-spec hover:bg-[#F08A32] sm:px-4"
                  >
                    <Plus size={15} strokeWidth={2} aria-hidden="true" />
                    <span className="hidden sm:inline">Новый товар</span>
                    <span className="sm:hidden">Товар</span>
                  </motion.button>
                </>
              )}
              <button
                type="button"
                onClick={() =>
                  setTab(tab === "collections" ? "catalog" : "collections")
                }
                aria-pressed={tab === "collections"}
                aria-label="Коллекции заборов"
                title="Коллекции заборов"
                className={`flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[13px] transition-spec sm:px-3 ${
                  tab === "collections"
                    ? "border-[#E07A22]/70 bg-[#E07A22]/15 text-white"
                    : "border-white/10 text-white/60 hover:border-white/25 hover:text-white"
                }`}
              >
                <Images
                  size={14}
                  strokeWidth={1.5}
                  className={tab === "collections" ? "text-[#E07A22]" : ""}
                  aria-hidden="true"
                />
                <span className="hidden lg:inline">Коллекции</span>
              </button>
              <button
                type="button"
                onClick={() => void logout()}
                aria-label="Выйти"
                title="Выйти"
                className="flex h-9 items-center gap-1.5 rounded-lg border border-white/10 px-2.5 text-[13px] text-white/60 transition-spec hover:border-white/25 hover:text-white sm:px-3"
              >
                <LogOut size={14} strokeWidth={1.5} aria-hidden="true" />
                <span className="hidden sm:inline">Выйти</span>
              </button>
            </div>
          </div>

          {tab === "catalog" && (
            <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-3">
              <div className="flex min-h-[16px] flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-wider text-white/35">
                {catalog ? (
                  <>
                    <span className="tabular-nums">
                      <span className="text-white/70">
                        {catalog.totalProducts}
                      </span>{" "}
                      товаров
                    </span>
                    <span aria-hidden="true" className="h-3 w-px bg-white/10" />
                    <span className="tabular-nums">
                      <span className="text-white/70">
                        {catalog.totalVariants}
                      </span>{" "}
                      вариантов
                    </span>
                    <span aria-hidden="true" className="h-3 w-px bg-white/10" />
                    <span className="tabular-nums">
                      <span className="text-white/70">
                        {filterTree.length}
                      </span>{" "}
                      категорий
                    </span>
                    {filtered.length !== products.length && (
                      <>
                        <span
                          aria-hidden="true"
                          className="h-3 w-px bg-white/10"
                        />
                        <span className="tabular-nums text-[#E07A22]">
                          Найдено: {filtered.length}
                        </span>
                      </>
                    )}
                  </>
                ) : (
                  <span>Загружаю каталог…</span>
                )}
              </div>
              <div
                className="no-scrollbar flex min-w-0 items-center gap-1.5 overflow-x-auto py-0.5"
                role="group"
                aria-label="Категории каталога"
              >
                <FilterPill
                  active={categoryFilter === "all"}
                  onClick={() => selectCategory("all")}
                  icon={<LayoutGrid size={13} strokeWidth={1.75} />}
                  label="Все"
                  count={products.length}
                  title="Все товары"
                />
                {filterTree.map((cat) => {
                  const meta = BENTO_CATEGORY_META[cat.slug];
                  const Icon = meta?.icon ?? LayoutGrid;
                  return (
                    <FilterPill
                      key={cat.slug}
                      active={categoryFilter === cat.slug}
                      onClick={() => selectCategory(cat.slug)}
                      icon={<Icon size={13} strokeWidth={1.75} />}
                      label={meta?.label ?? cat.shortTitle}
                      count={cat.count}
                      title={cat.title}
                    />
                  );
                })}
              </div>

              {activeCategory &&
                activeCategory.types.some((t) => t.count > 0) && (
                  <div className="flex items-center gap-2">
                    <span className="flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-white/35">
                      <SlidersHorizontal size={12} aria-hidden="true" />
                      <span className="hidden sm:inline">Тип</span>
                    </span>
                    <div
                      className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5"
                      role="group"
                      aria-label="Тип продукции"
                    >
                      <FilterPill
                        active={typeFilter === "all"}
                        onClick={() => selectType("all")}
                        label="Все типы"
                        count={activeCategory.count}
                      />
                      {activeCategory.types
                        .filter((t) => t.count > 0)
                        .map((type) => (
                          <FilterPill
                            key={type.slug}
                            active={typeFilter === type.slug}
                            onClick={() => selectType(type.slug)}
                            label={type.label}
                            count={type.count}
                            title={type.label}
                          />
                        ))}
                    </div>
                  </div>
                )}

              {activeType && activeType.subtypes.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-white/35">
                    <SlidersHorizontal size={12} aria-hidden="true" />
                    <span className="hidden sm:inline">Подтип</span>
                  </span>
                  <div
                    className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5"
                    role="group"
                    aria-label="Подтип продукции"
                  >
                    <FilterPill
                      active={subtypeFilter === "all"}
                      onClick={() => selectSubtype("all")}
                      label="Все подтипы"
                      count={activeType.count}
                    />
                    {activeType.subtypes.map((subtype) => (
                      <FilterPill
                        key={subtype.fullSlug}
                        active={subtypeFilter === subtype.fullSlug}
                        onClick={() => selectSubtype(subtype.fullSlug)}
                        label={subtype.label}
                        count={subtype.count}
                        title={subtype.label}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {tab === "collections" ? (
          <AdminCollectionsClient onNotify={notify} />
        ) : (
          <>
            <div className="rounded-2xl border border-white/10 bg-[#1A1A1D] p-3 sm:p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative min-w-0 flex-1">
                  <Search
                    size={15}
                    strokeWidth={1.5}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
                    aria-hidden="true"
                  />
                  <input
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setVisibleCount(PAGE_STEP);
                    }}
                    placeholder="Поиск по названию, артикулу, slug, характеристике…"
                    className="w-full rounded-lg border border-white/10 bg-[#111113] py-2.5 pl-9 pr-3 text-base text-white placeholder:text-white/25 transition-spec focus:border-[#E07A22] focus:outline-none sm:text-[13px]"
                    aria-label="Поиск товаров"
                  />
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-white/10 px-3 text-[12px] text-white/55 transition-spec hover:border-[#E07A22]/50 hover:text-white sm:h-auto sm:py-2.5"
                  >
                    <RotateCcw size={13} strokeWidth={1.75} aria-hidden="true" />
                    Сбросить фильтры
                  </button>
                )}
              </div>
            </div>

            {loading ? (
              <div className="mt-5 flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#1A1A1D] py-16 text-sm text-white/45">
                <Loader2 size={16} className="animate-spin text-[#E07A22]" />
                Загружаю каталог…
              </div>
            ) : loadError ? (
              <div className="mt-5 flex flex-col items-center gap-3 rounded-2xl border border-red-500/25 bg-red-500/5 px-4 py-12 text-center">
                <AlertCircle size={20} className="text-red-400" />
                <p className="text-sm text-red-300">{loadError}</p>
                <button
                  type="button"
                  onClick={() => void load()}
                  className="rounded-lg border border-white/15 px-4 py-2 text-xs text-white/70 transition-spec hover:text-white"
                >
                  Повторить
                </button>
              </div>
            ) : shown.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-white/10 px-4 py-14 text-center">
                <p className="text-sm text-white/50">
                  Ничего не найдено. Измените фильтры или создайте товар.
                </p>
              </div>
            ) : (
              <>
                <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#1A1A1D]">
                  <div className="hidden grid-cols-[minmax(0,2.2fr)_minmax(0,1.2fr)_minmax(0,1.1fr)_auto] gap-3 border-b border-white/10 px-4 py-2.5 font-mono text-[10px] uppercase tracking-wider text-white/35 lg:grid">
                    <span>Товар</span>
                    <span>Раздел</span>
                    <span>Варианты и цена</span>
                    <span className="w-[84px] text-right">Действия</span>
                  </div>
                  <ul className="divide-y divide-white/[0.06]">
                    {shown.map((product) => (
                      <ProductRow
                        key={product.id}
                        product={product}
                        categoryTitle={
                          categories.find(
                            (c) => c.slug === product.categorySlug
                          )?.title ?? product.categorySlug
                        }
                        onEdit={() => openEdit(product)}
                        onDelete={() => setDeleteTarget(product)}
                      />
                    ))}
                  </ul>
                </div>
                <div className="mt-4 flex flex-col items-center gap-2 text-center">
                  <p className="font-mono text-[11px] tabular-nums text-white/35">
                    Показано {shown.length} из {filtered.length}
                  </p>
                  {filtered.length > shown.length && (
                    <button
                      type="button"
                      onClick={() => setVisibleCount((n) => n + PAGE_STEP)}
                      className="rounded-lg border border-white/15 px-4 py-2 text-[13px] text-white/70 transition-spec hover:border-[#E07A22]/50 hover:text-white"
                    >
                      Показать ещё {Math.min(PAGE_STEP, filtered.length - shown.length)}
                    </button>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </main>

      {editorOpen && (
        <AdminProductEditor
          key={editingProduct?.id ?? "new"}
          product={editingProduct}
          categories={categories}
          onClose={() => setEditorOpen(false)}
          onSaved={() => {
            notify(
              editingProduct ? "Товар сохранён" : "Новый товар создан"
            );
            void load(true);
          }}
        />
      )}

      {deleteTarget && (
        <>
          <motion.div
            className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => {
              if (!deleting) setDeleteTarget(null);
            }}
          />
            <motion.div
              role="alertdialog"
              aria-modal="true"
              aria-label="Удаление товара"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: EASE }}
              className="fixed left-1/2 top-1/2 z-[105] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/10 bg-[#1A1A1D] p-5 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-400">
                  <Trash2 size={18} strokeWidth={1.5} />
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                  aria-label="Закрыть"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-white/50 transition-spec hover:text-white disabled:opacity-40"
                >
                  <X size={14} strokeWidth={1.5} />
                </button>
              </div>
              <h2 className="mt-4 text-base font-bold tracking-tight">
                Удалить товар?
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-white/50">
                «{deleteTarget.title}» и{" "}
                {deleteTarget.variants.length === 1
                  ? "его вариант"
                  : `все ${deleteTarget.variants.length} варианта`}{" "}
                будут удалены из каталога без возможности восстановления.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                  className="rounded-lg border border-white/10 px-4 py-2 text-sm text-white/60 transition-spec hover:text-white disabled:opacity-40"
                >
                  Отмена
                </button>
                <button
                  type="button"
                  onClick={() => void confirmDelete()}
                  disabled={deleting}
                  className="flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white transition-spec hover:bg-red-400 disabled:opacity-50"
                >
                  {deleting && <Loader2 size={14} className="animate-spin" />}
                  Удалить
                </button>
              </div>
            </motion.div>
          </>
        )}

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.18, ease: EASE }}
            className="fixed bottom-4 left-1/2 z-[120] flex -translate-x-1/2 items-center gap-2 rounded-xl border border-[#3D8B52]/40 bg-[#142019] px-4 py-2.5 text-[13px] text-[#9FE0B6] shadow-2xl"
            role="status"
          >
            <Check size={14} strokeWidth={2} />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  label,
  count,
  icon,
  title,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count?: number;
  icon?: ReactNode;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title ?? label}
      aria-pressed={active}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-spec ${
        active
          ? "border-[#E07A22]/70 bg-[#E07A22]/15 text-white"
          : "border-white/10 bg-white/[0.02] text-white/55 hover:border-white/25 hover:text-white"
      }`}
    >
      {icon && (
        <span className={active ? "text-[#E07A22]" : "text-white/40"}>
          {icon}
        </span>
      )}
      <span className="whitespace-nowrap">{label}</span>
      {typeof count === "number" && (
        <span
          className={`font-mono text-[10px] tabular-nums ${
            active ? "text-white/60" : "text-white/30"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

function ProductRow({
  product,
  categoryTitle,
  onEdit,
  onDelete,
}: {
  product: AdminProduct;
  categoryTitle: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const thumb = product.variants.find((v) => v.hasImage);
  const priceValues = product.variants
    .filter((v) => !v.onRequest && v.priceByn > 0)
    .map((v) => v.priceByn);
  const hasOnRequest = product.variants.some((v) => v.onRequest);
  const min = priceValues.length ? Math.min(...priceValues) : null;
  const max = priceValues.length ? Math.max(...priceValues) : null;

  const priceText =
    min === null
      ? hasOnRequest
        ? "Цена по запросу"
        : "Цена не указана"
      : min === max
        ? `${min.toFixed(2)} BYN`
        : `от ${min.toFixed(2)} BYN`;

  return (
    <li className="grid gap-3 px-3 py-3 transition-colors hover:bg-white/[0.025] sm:px-4 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1.2fr)_minmax(0,1.1fr)_auto] lg:items-center">
      <div className="flex min-w-0 items-center gap-3">
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#111113]">
          {thumb ? (
            <AdminImage src={thumb.imageUrl} alt={product.title} />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-white/20">
              <ImageOff size={16} strokeWidth={1.25} />
            </div>
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            {product.title}
          </p>
          <p className="mt-0.5 truncate font-mono text-[10px] tabular-nums text-white/35">
            {product.id} · {product.slug}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 lg:hidden">
            <span className="rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-0.5 text-[10px] text-white/50">
              {categoryTitle}
            </span>
            <span className="rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-white/50">
              {product.variants.length} вар. · {priceText}
            </span>
          </div>
        </div>
      </div>

      <div className="hidden min-w-0 lg:block">
        <p className="truncate text-[13px] text-white/70">{categoryTitle}</p>
        <p
          className="mt-0.5 truncate text-[11px] text-white/45"
          title={product.subcategorySlug}
        >
          {getAdminSubcategoryLabel(
            product.categorySlug,
            product.subcategorySlug
          )}
        </p>
      </div>

      <div className="hidden min-w-0 lg:block">
        <p className="font-mono text-[12px] tabular-nums text-white/75">
          {priceText}
        </p>
        <p className="mt-0.5 truncate font-mono text-[10px] text-white/35">
          {product.variants.length} вар. ·{" "}
          {product.variants.map((v) => v.sku).join(", ")}
        </p>
      </div>

      <div className="flex items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={onEdit}
          className="flex h-8 items-center gap-1.5 rounded-lg border border-white/10 px-2.5 text-xs text-white/70 transition-spec hover:border-[#E07A22]/50 hover:text-white"
          aria-label={`Редактировать ${product.title}`}
        >
          <Pencil size={13} strokeWidth={1.5} />
          <span className="lg:hidden xl:inline">Изменить</span>
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/25 text-red-400/70 transition-spec hover:bg-red-500/10 hover:text-red-400"
          aria-label={`Удалить ${product.title}`}
        >
          <Trash2 size={13} strokeWidth={1.5} />
        </button>
      </div>
    </li>
  );
}
