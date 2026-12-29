"use client";

import { motion } from "framer-motion";
import { X } from "lucide-react";
import type { FacetCountsDto } from "@/types/catalog";

const EASE = [0.22, 1, 0.36, 1] as const;

export interface CatalogFilters {
  inStockOnly: boolean;
  minPrice?: number;
  maxPrice?: number;
  formats: string[];
  finishes: string[];
  hollowness: string[];
  strengthGrades: string[];
  brands: string[];
  equipmentTypes: string[];
  materials: string[];
}

export const EMPTY_FILTERS: CatalogFilters = {
  inStockOnly: false,
  formats: [],
  finishes: [],
  hollowness: [],
  strengthGrades: [],
  brands: [],
  equipmentTypes: [],
  materials: [],
};

/** Root category slugs that get the hardware/electronics filter layout. */
const HARDWARE_CATEGORIES = new Set(["avtomatika", "avtomatika-i-domofoniya"]);
/** «Комплектующие для заборов» — caps/foundations/posts: type + color + material facets. */
const ACCESSORY_CATEGORIES = new Set(["komplektuyushchie", "komplektuyushhie-dlya-zaborov"]);

/** Values that don't count as a real filter option. */
const DEFAULT_OPTION_VALUES = new Set(["Стандарт", "—", "", "Не указано"]);

/**
 * Drop default/placeholder options; a group with fewer than 2 real
 * options is noise and returns null so FacetGroup hides it entirely.
 */
function realOptions(options: Record<string, number>): [string, number][] {
  return Object.entries(options).filter(
    ([value]) => !DEFAULT_OPTION_VALUES.has(value)
  );
}

interface FilterSidebarProps {
  facets: FacetCountsDto;
  filters: CatalogFilters;
  onChange: (filters: CatalogFilters) => void;
  /** Root category slug — drives context-aware filter groups. */
  categorySlug?: string;
  /** When provided (mobile drawer), renders an inline close button in the header. */
  onClose?: () => void;
}

function FacetGroup({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string;
  options: Record<string, number>;
  selected: string[];
  onToggle: (value: string) => void;
}) {
  const entries = realOptions(options);
  // Fewer than 2 real (non-default) options — the group is noise, hide it.
  if (entries.length < 2) return null;
  return (
    <div
      role="group"
      aria-label={title}
      className="mt-5 border-t border-white/10 pt-4"
    >
      <p className="mb-2 font-mono text-[12px] uppercase tracking-wide text-white/50">
        {title}
      </p>
      <ul className="space-y-1.5">
        {entries.map(([value, count]) => {
          const checked = selected.includes(value);
          return (
            <li key={value}>
              <label className="flex cursor-pointer items-center gap-2.5 text-[14px] text-white/80 transition-spec hover:text-white">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggle(value)}
                  className="peer sr-only"
                />
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{
                    backgroundColor: checked ? "#E07A22" : "rgba(255,255,255,0.05)",
                    borderColor: checked ? "#E07A22" : "rgba(255,255,255,0.25)",
                  }}
                  transition={{ duration: 0.15, ease: EASE }}
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded border peer-focus-visible:ring-2 peer-focus-visible:ring-[#E07A22]"
                >
                  <svg viewBox="0 0 12 12" className="h-3 w-3">
                    <motion.path
                      d="M2 6.5 L5 9.5 L10 3"
                      fill="none"
                      stroke="#111113"
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={false}
                      animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
                      transition={{ duration: 0.15, ease: EASE }}
                    />
                  </svg>
                </motion.span>
                <span className="flex-1">{value}</span>
                <span className="font-mono text-[12px] tabular-nums text-white/40">
                  {count}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function FilterSidebar({ facets, filters, onChange, categorySlug, onClose }: FilterSidebarProps) {
  const isHardware = categorySlug != null && HARDWARE_CATEGORIES.has(categorySlug);
  const isAccessories =
    categorySlug != null && ACCESSORY_CATEGORIES.has(categorySlug);
  const toggle = (key: keyof CatalogFilters, value: string) => {
    const current = filters[key] as string[];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    onChange({ ...filters, [key]: next });
  };

  const setPrice = (key: "minPrice" | "maxPrice", raw: string) => {
    const num = raw.trim() === "" ? undefined : Number(raw.replace(",", "."));
    onChange({
      ...filters,
      [key]: num !== undefined && !Number.isNaN(num) ? num : undefined,
    });
  };

  const inputCls =
    "w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 font-mono text-[13px] tabular-nums text-white placeholder:text-white/30 focus:border-[#E07A22] focus:outline-none";

  return (
    <div className="rounded-2xl border border-white/10 bg-[#1A1A1D] p-4">
      <div className="flex items-center justify-between pb-3">
        <h2 className="text-[15px] font-semibold text-white">Фильтры</h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onChange(EMPTY_FILTERS)}
            className="font-mono text-[12px] tabular-nums text-white/50 transition-spec hover:text-[#E07A22]"
          >
            Сбросить
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть фильтры"
              className="rounded-lg p-1 text-white/50 transition-spec hover:text-white"
            >
              <X size={15} strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5">
        <span className="text-[14px] text-white/80">Только в наличии</span>
        <input
          type="checkbox"
          role="switch"
          aria-checked={filters.inStockOnly}
          checked={filters.inStockOnly}
          onChange={(e) => onChange({ ...filters, inStockOnly: e.target.checked })}
          className="peer sr-only"
        />
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ backgroundColor: filters.inStockOnly ? "#E07A22" : "rgba(255,255,255,0.1)" }}
          transition={{ duration: 0.15, ease: EASE }}
          className="relative h-4 w-8 rounded-full border border-white/20 peer-focus-visible:ring-2 peer-focus-visible:ring-[#E07A22]"
        >
          <motion.span
            initial={false}
            animate={{ x: filters.inStockOnly ? 16 : 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 35 }}
            className="absolute left-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-white"
          />
        </motion.span>
      </label>

      <div
        role="group"
        aria-label="Цена, BYN"
        className="mt-5 border-t border-white/10 pt-4"
      >
        <p className="mb-2 font-mono text-[12px] uppercase tracking-wide text-white/50">
          Цена, BYN
        </p>
        <div className="flex items-center gap-2">
          <input
            type="text"
            inputMode="decimal"
            placeholder="От"
            aria-label="Цена от"
            value={filters.minPrice ?? ""}
            onChange={(e) => setPrice("minPrice", e.target.value)}
            className={inputCls}
          />
          <span className="text-white/30">—</span>
          <input
            type="text"
            inputMode="decimal"
            placeholder="До"
            aria-label="Цена до"
            value={filters.maxPrice ?? ""}
            onChange={(e) => setPrice("maxPrice", e.target.value)}
            className={inputCls}
          />
        </div>
      </div>

      {isHardware && (
        <>
          <FacetGroup
            title="Тип оборудования / назначение"
            options={facets.equipmentTypes ?? {}}
            selected={filters.equipmentTypes}
            onToggle={(v) => toggle("equipmentTypes", v)}
          />
          <FacetGroup
            title="Бренд / производитель"
            options={facets.brands ?? {}}
            selected={filters.brands}
            onToggle={(v) => toggle("brands", v)}
          />
        </>
      )}

      {/* «Комплектующие для заборов»: Тип / Цвет / Материал */}
      {isAccessories && (
        <>
          <FacetGroup
            title="Тип"
            options={facets.equipmentTypes ?? {}}
            selected={filters.equipmentTypes}
            onToggle={(v) => toggle("equipmentTypes", v)}
          />
          <FacetGroup
            title="Материал"
            options={facets.materials ?? {}}
            selected={filters.materials}
            onToggle={(v) => toggle("materials", v)}
          />
          <FacetGroup
            title="Цвет"
            options={facets.finishes}
            selected={filters.finishes}
            onToggle={(v) => toggle("finishes", v)}
          />
        </>
      )}

      {/* Masonry/appearance facets — meaningless for electronics & fence accessories */}
      {!isHardware && !isAccessories && (
        <>
          <FacetGroup
            title="Формат / Размер"
            options={facets.formats}
            selected={filters.formats}
            onToggle={(v) => toggle("formats", v)}
          />
          <FacetGroup
            title="Фактура поверхности"
            options={facets.finishes}
            selected={filters.finishes}
            onToggle={(v) => toggle("finishes", v)}
          />
          <FacetGroup
            title="Пустотность"
            options={facets.hollowness}
            selected={filters.hollowness}
            onToggle={(v) => toggle("hollowness", v)}
          />
          <FacetGroup
            title="Марка прочности"
            options={facets.strengthGrades}
            selected={filters.strengthGrades}
            onToggle={(v) => toggle("strengthGrades", v)}
          />
        </>
      )}
    </div>
  );
}
