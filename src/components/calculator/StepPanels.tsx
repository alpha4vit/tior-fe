"use client";

import { useMemo, type Dispatch } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Anchor,
  Anvil,
  ArrowLeftRight,
  CircleOff,
  Fence,
  Grid3x3,
  Hand,
  Info,
  Layers,
  MoveHorizontal,
  Palette,
  Route,
  SquareStack,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type {
  CalculatorCatalog,
  CalculatorState,
  FillingType,
  FoundationType,
  GateType,
  RalColor,
} from "./estimate-types";
import type { CalculatorAction } from "./wizard-state";
import type { WizardStepId } from "./wizard-config";
import {
  FENCE_HEIGHT_RANGE,
  FENCE_LENGTH_RANGE,
  FENCE_SPAN_M,
  GATE_HEIGHT_M,
  GATE_WIDTH_RANGE,
  FOUNDATION_LABELS,
  parseDimension,
} from "./calc";
import {
  describeVariantPrice,
  getDefaultVariant,
  getFillingProducts,
  getFoundationProduct,
  getProductRalOptions,
  resolveVariantForColor,
} from "./catalog-model";
import { formatBynValue, formatNumber } from "./format";
import { DimensionField, type DimensionPreset } from "./DimensionField";
import { OptionCard } from "./OptionCard";
import { SegmentedControl } from "./SegmentedControl";
import { ColorSwatchPicker } from "./ColorSwatchPicker";
import { ProductPicker } from "./ProductPicker";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

function StatStrip({
  items,
}: {
  items: { label: string; value: string }[];
}) {
  return (
    <div
      className="grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/[0.07]"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map((item) => (
        <div key={item.label} className="min-w-0 bg-[#151517] px-3 py-2.5">
          <div className="truncate font-mono text-[9px] uppercase tracking-[0.1em] text-white/35">
            {item.label}
          </div>
          <div className="mt-1 truncate font-mono text-[12.5px] tabular-nums leading-tight text-white/85">
            {item.value}
          </div>
        </div>
      ))}
    </div>
  );
}

function SectionLabel({ children }: { children: string }) {
  return (
    <div className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35">
      {children}
    </div>
  );
}

function RequestNotice({
  icon: Icon = Anvil,
  title,
  description,
  footer = "по запросу · 0 BYN в сумме",
}: {
  icon?: LucideIcon;
  title: string;
  description: string;
  footer?: string | null;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-dashed border-white/15 bg-[#1A1A1D] p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E07A22]/35 bg-[#E07A22]/10 text-[#E07A22]">
        <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <div className="text-[13.5px] font-semibold text-white/90">
          {title}
        </div>
        <div className="mt-1 text-[12px] leading-snug text-white/45">
          {description}
        </div>
        {footer && (
          <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F08A32]/90">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

const FILLING_OPTIONS: {
  value: FillingType;
  label: string;
  icon: LucideIcon;
}[] = [
  { value: "proflist", label: "Профнастил", icon: Layers },
  { value: "shtaketnik", label: "Евроштакетник", icon: Fence },
  { value: "mesh3d", label: "3D-сетка", icon: Grid3x3 },
  { value: "forged", label: "Ковка", icon: Anvil },
];

function FillingTypeGrid({
  value,
  onChange,
}: {
  value: FillingType;
  onChange: (value: FillingType) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <div
      role="group"
      aria-label="Тип заполнения"
      className="grid grid-cols-2 gap-2 sm:grid-cols-4"
    >
      {FILLING_OPTIONS.map((option) => {
        const selected = option.value === value;
        const Icon = option.icon;
        return (
          <motion.button
            key={option.value}
            type="button"
            aria-pressed={selected}
            whileTap={reduced ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.15, ease: EASE }}
            onClick={() => onChange(option.value)}
            className={`flex min-h-[72px] flex-col items-start justify-between rounded-xl border p-3 text-left transition-spec ${
              selected
                ? "border-[#E07A22]/70 bg-[#E07A22]/[0.08]"
                : "border-white/10 bg-[#1A1A1D] hover:border-white/25"
            }`}
          >
            <Icon
              size={18}
              strokeWidth={1.5}
              aria-hidden="true"
              className={selected ? "text-[#E07A22]" : "text-white/45"}
            />
            <span
              className={`text-[12px] font-medium leading-tight ${
                selected ? "text-white" : "text-white/70"
              }`}
            >
              {option.label}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Fence steps                                                         */
/* ------------------------------------------------------------------ */

const LENGTH_PRESETS: DimensionPreset[] = [
  { label: "10 м", value: "10" },
  { label: "15 м", value: "15" },
  { label: "20 м", value: "20" },
  { label: "30 м", value: "30" },
  { label: "50 м", value: "50" },
];

const HEIGHT_PRESETS: DimensionPreset[] = [
  { label: "1,5 м", value: "1,5" },
  { label: "1,8 м", value: "1,8" },
  { label: "2 м", value: "2" },
  { label: "2,2 м", value: "2,2" },
  { label: "3 м", value: "3" },
];

function FenceDimensionsStep({
  state,
  dispatch,
}: {
  state: CalculatorState;
  dispatch: Dispatch<CalculatorAction>;
}) {
  const length = parseDimension(state.fence.length);
  const height = parseDimension(state.fence.height);
  const lengthValid =
    length !== null &&
    length >= FENCE_LENGTH_RANGE.min &&
    length <= FENCE_LENGTH_RANGE.max;
  const heightValid =
    height !== null &&
    height >= FENCE_HEIGHT_RANGE.min &&
    height <= FENCE_HEIGHT_RANGE.max;
  const dimsValid = lengthValid && heightValid;
  const sections = dimsValid
    ? Math.max(1, Math.ceil(length / FENCE_SPAN_M))
    : 0;
  const pillars = sections > 0 ? sections + 1 : 0;
  const area = dimsValid ? length * height : 0;

  return (
    <div className="space-y-3">
      <DimensionField
        id="calc-fence-length"
        label="Длина забора"
        unit="м"
        value={state.fence.length}
        onChange={(value) =>
          dispatch({ type: "SET_FENCE_DIMENSION", field: "length", value })
        }
        min={FENCE_LENGTH_RANGE.min}
        max={FENCE_LENGTH_RANGE.max}
        step={1}
        presets={LENGTH_PRESETS}
        icon={Route}
      />
      <DimensionField
        id="calc-fence-height"
        label="Высота ограждения"
        unit="м"
        value={state.fence.height}
        onChange={(value) =>
          dispatch({ type: "SET_FENCE_DIMENSION", field: "height", value })
        }
        min={FENCE_HEIGHT_RANGE.min}
        max={FENCE_HEIGHT_RANGE.max}
        step={0.1}
        presets={HEIGHT_PRESETS}
        icon={SquareStack}
      />
      <StatStrip
        items={[
          {
            label: "Секций",
            value: sections > 0 ? String(sections) : "—",
          },
          { label: "Столбов", value: pillars > 0 ? String(pillars) : "—" },
          {
            label: "Площадь",
            value: dimsValid ? `${formatNumber(area, 1)} м²` : "—",
          },
        ]}
      />
    </div>
  );
}

function FenceFillingStep({
  state,
  catalog,
  dispatch,
}: {
  state: CalculatorState;
  catalog: CalculatorCatalog;
  dispatch: Dispatch<CalculatorAction>;
}) {
  const products = useMemo(
    () => getFillingProducts(catalog.fenceProducts, state.fence.fillingType),
    [catalog.fenceProducts, state.fence.fillingType]
  );
  const length = parseDimension(state.fence.length);
  const height = parseDimension(state.fence.height);
  const area =
    length !== null && height !== null ? length * height : null;
  const product =
    state.fence.fillingType === "forged"
      ? undefined
      : products.find((p) => p.id === state.fence.productId) ?? products[0];
  const variant =
    product && state.fence.fillingType !== "forged"
      ? resolveVariantForColor(product, state.fence.variantId, state.fence.colorId)
      : undefined;

  return (
    <div className="space-y-4">
      <FillingTypeGrid
        value={state.fence.fillingType}
        onChange={(value) =>
          dispatch({ type: "SET_FENCE_FILLING_TYPE", value })
        }
      />

      {state.fence.fillingType === "forged" ? (
        <RequestNotice
          title="Кованые секции по эскизу"
          description="Индивидуальный рисунок и размеры под ваш участок. Зафиксируем заявку — инженер подготовит эскиз и стоимость."
        />
      ) : (
        <>
          {area !== null && state.fence.fillingType === "shtaketnik" && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#1A1A1D] px-3.5 py-3">
              <span className="text-[11.5px] text-white/45">
                Площадь заполнения
              </span>
              <span className="font-mono text-[12px] tabular-nums text-white/80">
                {formatNumber(area, 1)} м²
              </span>
            </div>
          )}
          <div>
            <SectionLabel>Модель из каталога</SectionLabel>
            <ProductPicker
              products={products}
              selectedProductId={product?.id ?? state.fence.productId}
              selectedVariantId={variant?.id ?? state.fence.variantId}
              onSelectProduct={(productId) =>
                dispatch({ type: "SET_FENCE_PRODUCT", productId })
              }
              onSelectVariant={(variantId) =>
                dispatch({ type: "SET_FENCE_VARIANT", variantId })
              }
            />
          </div>
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Color step (fence)                                                  */
/* ------------------------------------------------------------------ */

function ColorByAgreement({
  forged,
  productTitle,
  variantName,
  variantHex,
}: {
  forged: boolean;
  productTitle?: string;
  variantName?: string;
  variantHex?: string;
}) {
  const description = forged
    ? "Ковка изготавливается по эскизу — оттенок и тип покрытия согласуем после замера."
    : "Оттенок и тип покрытия зафиксируем в заявке — менеджер согласует их после замера.";

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3 rounded-2xl border border-dashed border-white/15 bg-[#1A1A1D] p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E07A22]/35 bg-[#E07A22]/10 text-[#E07A22]">
          <Palette size={18} strokeWidth={1.5} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="text-[13.5px] font-semibold text-white/90">
            Цвет заполнения по согласованию
          </div>
          <p className="mt-1 text-[12px] leading-snug text-white/45">
            {description}
          </p>
        </div>
      </div>

      {productTitle && (
        <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#151517] px-3.5 py-3">
          {variantHex && (
            <span
              aria-hidden="true"
              className="h-4 w-4 shrink-0 rounded-full border border-white/20"
              style={{ backgroundColor: variantHex }}
            />
          )}
          <span className="min-w-0 flex-1 text-[11.5px] leading-snug text-white/50">
            {productTitle}
            {variantName && (
              <span className="font-mono tabular-nums text-white/70">
                {" "}
                · {variantName}
              </span>
            )}
          </span>
        </div>
      )}

      <p className="px-1 text-[11.5px] leading-snug text-white/35">
        Цвет на предварительный расчёт не влияет — можно переходить к
        следующему шагу.
      </p>
    </div>
  );
}

function FenceColorStep({
  state,
  catalog,
  dispatch,
}: {
  state: CalculatorState;
  catalog: CalculatorCatalog;
  dispatch: Dispatch<CalculatorAction>;
}) {
  const products = useMemo(
    () => getFillingProducts(catalog.fenceProducts, state.fence.fillingType),
    [catalog.fenceProducts, state.fence.fillingType]
  );
  const product =
    state.fence.fillingType === "forged"
      ? undefined
      : products.find((p) => p.id === state.fence.productId) ?? products[0];
  const options = getProductRalOptions(product);
  const active: RalColor | null =
    options.find((c) => c.id === state.fence.colorId) ?? options[0] ?? null;
  const variant = product
    ? resolveVariantForColor(product, state.fence.variantId, active?.id ?? null)
    : undefined;

  if (!product || options.length === 0) {
    return (
      <ColorByAgreement
        forged={state.fence.fillingType === "forged"}
        productTitle={product?.title}
        variantName={variant?.colorName}
        variantHex={variant?.swatchHex}
      />
    );
  }

  const priceText = variant ? describeVariantPrice(variant, product) : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#1A1A1D] p-4">
        <span
          aria-hidden="true"
          className="h-12 w-12 shrink-0 rounded-full border-2 border-white/15 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.25)]"
          style={{
            backgroundColor: active?.hex ?? "#8A8A8E",
          }}
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-mono text-[15px] font-medium tabular-nums leading-none text-white">
              {active?.code ?? "RAL —"}
            </span>
            <span className="text-[12px] leading-tight text-white/50">
              {active?.name ?? "уточняется"}
            </span>
          </div>
          <div className="mt-1.5 text-[11.5px] leading-snug text-white/40">
            Цена и наличие привязаны к выбранному оттенку RAL.
          </div>
        </div>
        {priceText && (
          <div className="hidden shrink-0 text-right sm:block">
            <div className="font-mono text-[9px] uppercase tracking-[0.1em] text-white/30">
              Вариант
            </div>
            <div className="mt-1 font-mono text-[11.5px] tabular-nums leading-tight text-[#F08A32]">
              {priceText}
            </div>
          </div>
        )}
      </div>

      <div className="text-[11.5px] leading-snug text-white/40">
        {product.title}
        {priceText && (
          <span className="font-mono tabular-nums text-white/55">
            {" "}
            · {priceText}
          </span>
        )}
      </div>

      <ColorSwatchPicker
        colors={options}
        value={active?.id ?? null}
        onChange={(colorId) =>
          dispatch({ type: "SET_FENCE_COLOR", colorId })
        }
        ariaLabel="Цвет RAL забора"
      />
    </div>
  );
}

const FOUNDATION_OPTIONS: {
  value: FoundationType;
  icon: LucideIcon;
  description: string;
}[] = [
  {
    value: "screw",
    icon: Anchor,
    description:
      "Винтовые или металлические сваи под каждую стойку — быстрый монтаж на любом грунте.",
  },
  {
    value: "concrete",
    icon: SquareStack,
    description:
      "Сборный или монолитный бетонный фундамент под стойки — капитальное основание.",
  },
  {
    value: "none",
    icon: CircleOff,
    description:
      "Без фундамента в смете — стойки устанавливаются на подготовленную площадку заказчика.",
  },
];

function FenceFoundationStep({
  state,
  catalog,
  dispatch,
}: {
  state: CalculatorState;
  catalog: CalculatorCatalog;
  dispatch: Dispatch<CalculatorAction>;
}) {
  const length = parseDimension(state.fence.length);
  const dimsValid =
    length !== null &&
    length >= FENCE_LENGTH_RANGE.min &&
    length <= FENCE_LENGTH_RANGE.max;
  const sections = dimsValid ? Math.max(1, Math.ceil(length / FENCE_SPAN_M)) : 0;
  const pillars = sections > 0 ? sections + 1 : 0;

  return (
    <div className="space-y-2.5">
      {FOUNDATION_OPTIONS.map((option) => {
        const selected = state.fence.foundation === option.value;
        const product = getFoundationProduct(
          catalog,
          option.value,
          state.fence.fillingType
        );
        const variant = product ? getDefaultVariant(product) : undefined;
        const onRequest =
          !variant || variant.onRequest === true || variant.priceByn <= 0;

        return (
          <OptionCard
            key={option.value}
            selected={selected}
            onClick={() =>
              dispatch({ type: "SET_FENCE_FOUNDATION", value: option.value })
            }
            title={FOUNDATION_LABELS[option.value]}
            description={option.description}
            icon={option.icon}
          >
            {option.value === "none" ? (
              <div className="rounded-lg border border-white/[0.07] bg-[#111113]/60 px-3 py-2 font-mono text-[11px] tabular-nums text-white/40">
                Фундамент не входит в смету
              </div>
            ) : product && variant ? (
              <div className="rounded-lg border border-white/[0.07] bg-[#111113]/60 px-3 py-2">
                <div className="truncate text-[11.5px] leading-tight text-white/50">
                  {product.title}
                </div>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 font-mono text-[11px] tabular-nums">
                  <span className="text-white/70">
                    {onRequest
                      ? `${formatBynValue(0)} BYN · по запросу`
                      : `${formatBynValue(variant.priceByn)} BYN / шт.`}
                  </span>
                  {pillars > 0 && (
                    <span className="text-white/40">
                      {pillars} шт
                      {!onRequest &&
                        ` = ${formatBynValue(pillars * variant.priceByn)} BYN`}
                    </span>
                  )}
                </div>
              </div>
            ) : null}
          </OptionCard>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Gate steps                                                          */
/* ------------------------------------------------------------------ */

const WIDTH_PRESETS: DimensionPreset[] = [
  { label: "3 м", value: "3" },
  { label: "3,5 м", value: "3,5" },
  { label: "4 м", value: "4" },
  { label: "5 м", value: "5" },
  { label: "6 м", value: "6" },
];

function GateDimensionsStep({
  state,
  dispatch,
}: {
  state: CalculatorState;
  dispatch: Dispatch<CalculatorAction>;
}) {
  const width = parseDimension(state.gate.width);
  const valid =
    width !== null &&
    width >= GATE_WIDTH_RANGE.min &&
    width <= GATE_WIDTH_RANGE.max;

  return (
    <div className="space-y-4">
      <div>
        <SectionLabel>Тип конструкции</SectionLabel>
        <SegmentedControl<GateType>
          options={[
            { value: "sliding", label: "Откатные", icon: MoveHorizontal },
            { value: "swing", label: "Распашные", icon: ArrowLeftRight },
          ]}
          value={state.gate.gateType}
          onChange={(value) => dispatch({ type: "SET_GATE_TYPE", value })}
          layoutId="calc-gate-type"
          ariaLabel="Тип ворот"
        />
      </div>

      <DimensionField
        id="calc-gate-width"
        label="Ширина проёма"
        unit="м"
        value={state.gate.width}
        onChange={(value) => dispatch({ type: "SET_GATE_WIDTH", value })}
        min={GATE_WIDTH_RANGE.min}
        max={GATE_WIDTH_RANGE.max}
        step={0.5}
        presets={WIDTH_PRESETS}
        icon={MoveHorizontal}
      />

      <StatStrip
        items={[
          {
            label: "Высота полотна",
            value: `${formatNumber(GATE_HEIGHT_M)} м`,
          },
          {
            label: "Площадь полотна",
            value: valid
              ? `${formatNumber(width * GATE_HEIGHT_M, 1)} м²`
              : "—",
          },
        ]}
      />

      <RequestNotice
        icon={Info}
        title="Стоимость ворот — по запросу"
        description="Изготовление, доставка и монтаж — индивидуально. Нестандартную высоту и цену инженер уточнит после замера."
        footer={null}
      />
    </div>
  );
}

function GateAutomationStep({
  state,
  dispatch,
}: {
  state: CalculatorState;
  dispatch: Dispatch<CalculatorAction>;
}) {
  return (
    <div className="space-y-3">
      <div className="grid gap-2.5 sm:grid-cols-2">
        <OptionCard
          selected={!state.gate.automation}
          onClick={() =>
            dispatch({ type: "SET_GATE_AUTOMATION", value: false })
          }
          title="Без автоматики"
          description="Ручное открытие створки"
          icon={Hand}
          compact
        />
        <OptionCard
          selected={state.gate.automation}
          onClick={() =>
            dispatch({ type: "SET_GATE_AUTOMATION", value: true })
          }
          title="С автоматикой"
          description="Подберём привод под ваши ворота"
          icon={Zap}
          compact
        />
      </div>

      {state.gate.automation && (
        <RequestNotice
          icon={Zap}
          title="Стоимость автоматики — по запросу"
          description="Привод подберём под тип ворот и вес полотна. Цену и сроки инженер уточнит после замера."
          footer={null}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dispatcher                                                          */
/* ------------------------------------------------------------------ */

interface StepPanelsProps {
  stepId: WizardStepId;
  state: CalculatorState;
  catalog: CalculatorCatalog;
  dispatch: Dispatch<CalculatorAction>;
}

export function StepPanels({
  stepId,
  state,
  catalog,
  dispatch,
}: StepPanelsProps) {
  switch (stepId) {
    case "fence-dimensions":
      return <FenceDimensionsStep state={state} dispatch={dispatch} />;
    case "fence-filling":
      return (
        <FenceFillingStep state={state} catalog={catalog} dispatch={dispatch} />
      );
    case "fence-color":
      return (
        <FenceColorStep
          state={state}
          catalog={catalog}
          dispatch={dispatch}
        />
      );
    case "fence-foundation":
      return (
        <FenceFoundationStep
          state={state}
          catalog={catalog}
          dispatch={dispatch}
        />
      );
    case "gate-dimensions":
      return <GateDimensionsStep state={state} dispatch={dispatch} />;
    case "gate-automation":
      return <GateAutomationStep state={state} dispatch={dispatch} />;
    default:
      return null;
  }
}
