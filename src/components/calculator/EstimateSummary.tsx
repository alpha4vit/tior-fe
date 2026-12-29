"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Cog,
  Info,
  Package,
  Printer,
  Send,
  Truck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type {
  CalculatorCatalog,
  CalculatorState,
  EstimateCategory,
  EstimateLine,
  EstimateSpec,
} from "./estimate-types";
import { SCENARIO_META } from "./wizard-config";
import { formatByn, formatBynValue, formatNumber } from "./format";
import { PriceOdometer } from "./PriceOdometer";
import { DiagramCard } from "./ObjectDiagram";

const EASE = [0.22, 1, 0.36, 1] as const;

const CATEGORY_LABEL: Record<EstimateCategory, string> = {
  materials: "Материалы",
  hardware: "Фурнитура",
  installation: "Монтаж",
  delivery: "Доставка",
};

const CATEGORY_ICON: Record<EstimateCategory, LucideIcon> = {
  materials: Package,
  hardware: Cog,
  installation: Wrench,
  delivery: Truck,
};

interface EstimateSummaryProps {
  spec: EstimateSpec;
  state: CalculatorState;
  catalog: CalculatorCatalog;
  onSubmit: () => void;
  onBack: () => void;
}

function pluralPositions(n: number): string {
  if (n === 1) return "позиция";
  if (n >= 2 && n <= 4) return "позиции";
  return "позиций";
}

function SummaryRow({ line }: { line: EstimateLine }) {
  const mobileMeta = line.onRequest
    ? `${formatBynValue(line.qty)} ${line.unitLabel}`
    : `${formatBynValue(line.qty)} ${line.unitLabel} × ${formatBynValue(line.priceByn)} BYN`;

  return (
    <tr className="border-t border-white/[0.06] align-top">
      <td className="py-3 pl-4 pr-2 sm:pr-3">
        <div className="flex items-start gap-2">
          {line.swatchHex && (
            <span
              aria-hidden="true"
              className="mt-[3px] h-2.5 w-2.5 shrink-0 rounded-full border border-white/20"
              style={{ backgroundColor: line.swatchHex }}
            />
          )}
          <div className="min-w-0">
            <div className="text-[12.5px] font-medium leading-snug text-white/90">
              {line.title}
            </div>
            {line.note && (
              <div className="mt-0.5 break-words text-[11px] leading-snug text-white/40">
                {line.note}
              </div>
            )}
            {line.colorName && (
              <div className="mt-0.5 text-[10.5px] leading-snug text-white/35">
                {line.colorName}
              </div>
            )}
            <div className="mt-1.5 font-mono text-[10.5px] tabular-nums leading-tight text-white/40 sm:hidden">
              {mobileMeta}
            </div>
            {line.sku && (
              <div className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.06em] text-white/30">
                SKU {line.sku}
              </div>
            )}
          </div>
        </div>
      </td>
      <td className="hidden whitespace-nowrap py-3 pr-3 text-right align-top font-mono text-[11.5px] tabular-nums leading-snug text-white/65 sm:table-cell">
        {formatBynValue(line.qty)} {line.unitLabel}
      </td>
      <td className="hidden whitespace-nowrap py-3 pr-3 text-right align-top font-mono text-[11.5px] tabular-nums leading-snug text-white/65 md:table-cell">
        {line.onRequest ? "—" : `${formatBynValue(line.priceByn)} BYN`}
      </td>
      <td className="whitespace-nowrap py-3 pl-2 pr-4 text-right align-top">
        {line.onRequest ? (
          <span className="inline-block rounded-md border border-[#E07A22]/30 bg-[#E07A22]/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-[#F08A32]">
            по запросу
          </span>
        ) : (
          <span className="font-mono text-[12.5px] font-medium tabular-nums leading-snug text-white">
            {formatByn(line.subtotalByn)}
          </span>
        )}
      </td>
    </tr>
  );
}

export function EstimateSummary({
  spec,
  state,
  catalog,
  onSubmit,
  onBack,
}: EstimateSummaryProps) {
  const reduced = useReducedMotion();
  const meta = SCENARIO_META[spec.scenario];
  const summaryLead =
    spec.scenario === "gate"
      ? "Ворота и автоматика — индивидуальный расчёт по запросу после замера."
      : spec.scenario === "complex"
        ? "Забор рассчитан по каталогу, ворота и автоматика — по запросу после замера."
        : `${meta.description}. Позиции собраны из каталога TIOR; итог пересчитывается по выбранным параметрам.`;
  const filledGroups = spec.groups.filter((group) =>
    spec.lines.some((line) => line.category === group.category)
  );

  return (
    <div className="space-y-5">
      <header>
        <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#E07A22]">
          Смета · {meta.label}
        </div>
        <h1 className="mt-2 text-[24px] font-bold leading-tight tracking-[-0.02em] text-white sm:text-[30px]">
          Предварительная смета
        </h1>
        <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-white/45">
          {summaryLead}
        </p>
      </header>

      {/* Total hero (always visible, also used for print) */}
      <section
        aria-label="Итоговая сумма"
        className="rounded-2xl border border-[#E07A22]/25 bg-gradient-to-br from-[#1E1E20] to-[#171719] p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/40">
              Предварительная сумма
            </div>
            <div className="mt-2.5 text-[32px] leading-none sm:text-[38px]">
              {spec.catalogLines === 0 ? (
                <span className="font-mono text-[26px] font-medium leading-none text-white sm:text-[30px]">
                  По запросу
                </span>
              ) : (
                <PriceOdometer
                  value={spec.totalByn}
                  className="font-medium text-white"
                />
              )}
            </div>
            <div className="mt-2.5 text-[11.5px] leading-snug text-white/40">
              {spec.catalogLines > 0
                ? `Каталог TIOR · ${spec.catalogLines} ${pluralPositions(spec.catalogLines)} с фиксированной ценой`
                : "Позиции рассчитывает менеджер после замера"}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {spec.totalWeightKg > 0 && (
              <span className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 font-mono text-[10px] tabular-nums text-white/55">
                Вес ≈ {formatNumber(spec.totalWeightKg, 0)} кг
              </span>
            )}
            {spec.totalPallets > 0 && (
              <span className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 font-mono text-[10px] tabular-nums text-white/55">
                Поддоны: {spec.totalPallets}
              </span>
            )}
          </div>
        </div>

        {spec.onRequestCount > 0 && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#E07A22]/20 bg-[#E07A22]/[0.06] px-3 py-2.5">
            <Info
              size={14}
              strokeWidth={1.5}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-[#E07A22]"
            />
            <p className="text-[11.5px] leading-snug text-white/55">
              <span className="font-mono tabular-nums text-[#F08A32]">
                {spec.onRequestCount}
              </span>{" "}
              {spec.onRequestCount === 1
                ? "позиция идёт"
                : spec.onRequestCount < 5
                  ? "позиции идут"
                  : "позиций идут"}{" "}
              по запросу и не входят в сумму — стоимость менеджер рассчитает
              после замера.
            </p>
          </div>
        )}
      </section>

      {/* Mobile / tablet diagram */}
      <div className="lg:hidden">
        <DiagramCard state={state} catalog={catalog} activeModule={null} />
      </div>

      {/* Parameters */}
      {spec.info.length > 0 && (
        <section aria-label="Параметры расчёта">
          <div className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35">
            Параметры расчёта
          </div>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/[0.07] sm:grid-cols-3">
            {spec.info.map((item) => (
              <div
                key={item.label}
                className="min-w-0 bg-[#151517] px-3 py-2.5"
              >
                <div className="font-mono text-[9px] uppercase leading-tight tracking-[0.08em] text-white/30">
                  {item.label}
                </div>
                <div className="mt-1 break-words font-mono text-[11.5px] leading-snug tabular-nums text-white/80">
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Positions table */}
      <section aria-label="Таблица позиций" className="space-y-3">
        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/35">
          Позиции сметы · {spec.lines.length}{" "}
          {pluralPositions(spec.lines.length)}
        </div>

        {filledGroups.map((group) => {
          const Icon = CATEGORY_ICON[group.category];
          const lines = spec.lines.filter(
            (line) => line.category === group.category
          );
          const hasFixed = group.totalByn > 0;
          return (
            <div
              key={group.category}
              className="overflow-hidden rounded-2xl border border-white/10 bg-[#1A1A1D]"
            >
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-white/[0.02] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Icon
                    size={15}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="text-[#E07A22]"
                  />
                  <span className="text-[13px] font-semibold text-white/90">
                    {CATEGORY_LABEL[group.category]}
                  </span>
                  <span className="font-mono text-[10px] tabular-nums text-white/30">
                    {group.positions}
                  </span>
                </div>
                {hasFixed && (
                  <span className="font-mono text-[11.5px] tabular-nums text-white/80">
                    {formatByn(group.totalByn)}
                  </span>
                )}
              </div>

              <div className="overflow-x-hidden">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="hidden sm:table-row">
                      <th className="px-4 pb-1 pt-4 font-mono text-[9px] font-normal uppercase tracking-[0.1em] text-white/30">
                        Позиция
                      </th>
                      <th className="hidden px-0 pb-1 pr-3 pt-4 text-right font-mono text-[9px] font-normal uppercase tracking-[0.1em] text-white/30 sm:table-cell">
                        Кол-во
                      </th>
                      <th className="hidden px-0 pb-1 pr-3 pt-4 text-right font-mono text-[9px] font-normal uppercase tracking-[0.1em] text-white/30 md:table-cell">
                        Цена
                      </th>
                      <th className="px-4 pb-1 pt-4 text-right font-mono text-[9px] font-normal uppercase tracking-[0.1em] text-white/30">
                        Сумма
                      </th>
                    </tr>
                  </thead>
                  <tbody className="[&>tr:first-child]:border-t-0 sm:[&>tr:first-child>td]:pt-2">
                    {lines.map((line) => (
                      <SummaryRow key={line.key} line={line} />
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="h-1.5" aria-hidden="true" />
            </div>
          );
        })}
      </section>

      {/* Actions */}
      <section className="calc-no-print space-y-3">
        <div className="grid gap-2.5 sm:flex">
          <motion.button
            type="button"
            onClick={onSubmit}
            whileTap={reduced ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.15, ease: EASE }}
            className="order-1 flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#E07A22] px-5 text-[14px] font-semibold text-[#111113] transition-spec hover:bg-[#F08A32] sm:order-2"
          >
            <Send size={16} strokeWidth={1.8} aria-hidden="true" />
            Отправить заявку
          </motion.button>
          <motion.button
            type="button"
            onClick={() => window.print()}
            whileTap={reduced ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.15, ease: EASE }}
            className="order-2 flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 text-[13.5px] font-medium text-white/85 transition-spec hover:border-white/30 hover:text-white sm:order-3"
          >
            <Printer size={16} strokeWidth={1.6} aria-hidden="true" />
            Скачать PDF
          </motion.button>
          <motion.button
            type="button"
            onClick={onBack}
            whileTap={reduced ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.15, ease: EASE }}
            className="order-3 flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 text-[13.5px] font-medium text-white/70 transition-spec hover:border-white/25 hover:text-white sm:order-1"
          >
            <ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" />
            Назад
          </motion.button>
        </div>
        <p className="text-[11px] leading-snug text-white/35">
          PDF откроется в системном диалоге печати — выберите «Сохранить как
          PDF». Инженер проверит смету и перезвонит для финального расчёта.
        </p>
      </section>
    </div>
  );
}
