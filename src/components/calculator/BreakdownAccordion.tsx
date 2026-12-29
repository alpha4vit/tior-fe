"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronDown,
  Cog,
  Package,
  Truck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type {
  EstimateCategory,
  EstimateLine,
  EstimateSpec,
} from "./estimate-types";
import { formatByn, formatBynValue } from "./format";

const EASE = [0.22, 1, 0.36, 1] as const;

const CATEGORY_META: Record<
  EstimateCategory,
  { label: string; icon: LucideIcon }
> = {
  materials: { label: "Материалы", icon: Package },
  hardware: { label: "Фурнитура", icon: Cog },
  installation: { label: "Монтаж", icon: Wrench },
  delivery: { label: "Доставка", icon: Truck },
};

interface BreakdownAccordionProps {
  spec: EstimateSpec;
  defaultOpen?: EstimateCategory[];
  className?: string;
  showFooterNote?: boolean;
}

/** Expandable estimate breakdown: Материалы / Фурнитура / Монтаж / Доставка. */
export function BreakdownAccordion({
  spec,
  defaultOpen = ["materials"],
  className = "",
  showFooterNote = true,
}: BreakdownAccordionProps) {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState<Set<EstimateCategory>>(
    () => new Set(defaultOpen)
  );

  const toggle = (category: EstimateCategory) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });
  };

  return (
    <div className={`min-w-0 ${className}`}>
      <div className="divide-y divide-white/[0.07]">
        {spec.groups.map((group) => {
          const meta = CATEGORY_META[group.category];
          const Icon = meta.icon;
          const lines = spec.lines.filter(
            (line) => line.category === group.category
          );
          const empty = lines.length === 0;
          const isOpen = open.has(group.category) && !empty;
          const hasFixed = group.totalByn > 0;

          return (
            <div key={group.category} className="min-w-0">
              {empty ? (
                <div className="flex min-h-12 items-center justify-between gap-3 py-2.5">
                  <span className="flex items-center gap-2.5 text-[12.5px] text-white/35">
                    <Icon
                      size={15}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className="text-white/25"
                    />
                    {meta.label}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-white/20">
                    —
                  </span>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggle(group.category)}
                    className="flex min-h-[52px] w-full items-center justify-between gap-3 py-2.5 text-left"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        size={15}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className="shrink-0 text-[#E07A22]"
                      />
                      <span className="min-w-0">
                        <span className="block text-[12.5px] font-medium leading-tight text-white/85">
                          {meta.label}
                        </span>
                        <span className="mt-0.5 block font-mono text-[9.5px] uppercase tracking-[0.08em] text-white/30">
                          {group.positions}{" "}
                          {group.positions === 1 ? "позиция" : group.positions < 5 ? "позиции" : "позиций"}
                        </span>
                      </span>
                    </span>

                    <span className="flex shrink-0 items-center gap-2">
                      {hasFixed && (
                        <span className="text-right">
                          <span className="block font-mono text-[12px] tabular-nums leading-none text-white/90">
                            {formatByn(group.totalByn)}
                          </span>
                          {group.onRequestCount > 0 && (
                            <span className="mt-1 block font-mono text-[9px] leading-none text-[#F08A32]/80">
                              +{group.onRequestCount} по запросу
                            </span>
                          )}
                        </span>
                      )}
                      <motion.span
                        aria-hidden="true"
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: reduced ? 0 : 0.2, ease: EASE }}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-white/45"
                      >
                        <ChevronDown size={14} strokeWidth={1.5} />
                      </motion.span>
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="lines"
                        initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                        exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <div className="divide-y divide-white/[0.05] border-t border-white/[0.05] pb-1">
                          {lines.map((line) => (
                            <BreakdownLine key={line.key} line={line} />
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}
            </div>
          );
        })}
      </div>

      {showFooterNote && spec.onRequestCount > 0 && (
        <p className="mt-3 border-t border-white/[0.07] pt-3 text-[11px] leading-snug text-white/35">
          <span className="font-mono tabular-nums text-[#F08A32]/85">
            {spec.onRequestCount}
          </span>{" "}
          {spec.onRequestCount === 1
            ? "позиция"
            : spec.onRequestCount < 5
              ? "позиции"
              : "позиций"}{" "}
          по запросу — не входят в сумму. Стоимость уточнит менеджер после
          замера.
        </p>
      )}
    </div>
  );
}

function BreakdownLine({ line }: { line: EstimateLine }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2.5">
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          {line.swatchHex && (
            <span
              aria-hidden="true"
              className="mt-[3px] h-2.5 w-2.5 shrink-0 rounded-full border border-white/20"
              style={{ backgroundColor: line.swatchHex }}
            />
          )}
          <div className="min-w-0">
            <div className="text-[12px] font-medium leading-snug text-white/85">
              {line.title}
            </div>
            {line.note && (
              <div className="mt-0.5 text-[11px] leading-snug text-white/40">
                {line.note}
              </div>
            )}
            {line.colorName && (
              <div className="mt-0.5 text-[10.5px] leading-snug text-white/35">
                {line.colorName}
              </div>
            )}
          </div>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 pl-[18px] font-mono text-[10px] tabular-nums text-white/35">
          <span>
            {formatBynValue(line.qty)} {line.unitLabel}
          </span>
          {line.sku && <span>· SKU {line.sku}</span>}
        </div>
      </div>

      <div className="shrink-0 text-right">
        {line.onRequest ? (
          <span className="inline-block rounded-md border border-[#E07A22]/30 bg-[#E07A22]/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-[#F08A32]">
            по запросу
          </span>
        ) : (
          <>
            <div className="font-mono text-[12px] tabular-nums leading-none text-white/90">
              {formatByn(line.subtotalByn)}
            </div>
            <div className="mt-1 font-mono text-[9.5px] tabular-nums leading-none text-white/35">
              {formatBynValue(line.priceByn)} / {line.unitLabel}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
