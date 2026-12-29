"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CatalogImage } from "@/components/CatalogImage";
import { ShoppingCart } from "lucide-react";
import type { ProductDto, ProductVariantDto } from "@/types/catalog";
import {
  calculateDisplayPrice,
  defaultVariant,
  finishLabel,
  finishSizeOptions,
  getVariantSpecs,
  isCoatingVariantProduct,
  isFinishSelectorProduct,
  isIndividualSizeVariant,
  isMaterialVariantProduct,
  isSizeVariantProduct,
  materialLabel,
  materialOptionsForSize,
  productFinishOptions,
  productMaterialOptions,
  productSizeOptions,
  variantMaterial,
  variantSizeLabel,
} from "@/services/catalog-api";
import { buildCartItem, useCart } from "@/context/CartContext";

const EASE = [0.22, 1, 0.36, 1] as const;

function formatByn(value: number): string {
  return `${value.toFixed(2).replace(".", ",")} BYN`;
}

/**
 * Long descriptions clamp to 3 lines with a «Развернуть/Свернуть» toggle.
 * Mount with key={product.id} so state resets per product.
 */
function CollapsibleDescription({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > 140;
  return (
    <div>
      <div className={expanded ? "space-y-3" : "line-clamp-3 space-y-3"}>
        {text.split(/\n{2,}/).map((para, i) => (
          <p
            key={i}
            className="whitespace-pre-line text-base leading-[1.7] text-white/85 sm:text-[17px]"
          >
            {para}
          </p>
        ))}
      </div>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#E07A22] transition-colors hover:text-[#F08A32]"
        >
          {expanded ? "Свернуть ↑" : "Развернуть полностью ↓"}
        </button>
      )}
    </div>
  );
}

interface ProductDetailViewProps {
  product: ProductDto;
  /** Pre-selected variant id (e.g. opened from a cart item). */
  initialVariantId?: string;
  /** Called after a successful add-to-cart (e.g. close sheet + open cart). */
  onAdded?: () => void;
}

export function ProductDetailView({ product, initialVariantId, onAdded }: ProductDetailViewProps) {
  const { addItem } = useCart();
  const [variantId, setVariantId] = useState(() =>
    initialVariantId && product.variants.some((v) => v.id === initialVariantId)
      ? initialVariantId
      : defaultVariant(product)?.id
  );
  const [areaStr, setAreaStr] = useState(() => {
    if (product.baseUnit === "M2" || product.baseUnit === "MP") return "1";
    const rate = product.consumptionPerM2;
    return rate != null && rate > 0 ? (1 / rate).toFixed(2) : "";
  });
  const [pcsStr, setPcsStr] = useState(() => {
    const rate = product.consumptionPerM2;
    if (product.baseUnit === "M2" || product.baseUnit === "MP") {
      return rate != null && rate > 0 ? String(Math.ceil(rate)) : "1";
    }
    return "1";
  });
  const [added, setAdded] = useState(false);
  // Euro-picket «Подвид · Покрытие» names → selected profile sub-type
  const [profileType, setProfileType] = useState<string | null>(null);

  const variant: ProductVariantDto | undefined =
    product.variants.find((v) => v.id === variantId) ?? defaultVariant(product);

  // When the user picks a size, reset material to the first available for
  // that size; when the user picks a material, keep the size.
  // Hook must run before the early return below.
  useEffect(() => {
    if (!variant) return;
    const sub = product.subcategorySlug ?? "";
    if (!sub.startsWith("rancho") || !isMaterialVariantProduct(product)) {
      return;
    }
    const size = variantSizeLabel(variant);
    const options = materialOptionsForSize(product, size ?? "");
    if (options.length <= 1) return;
    if (!options.includes(variantMaterial(variant))) {
      const target = product.variants.find(
        (v) =>
          variantSizeLabel(v) === size && variantMaterial(v) === options[0]
      );
      if (target) setVariantId(target.id);
    }
  }, [variant, product]);

  if (!variant) return null;

  const resolved = getVariantSpecs(product, variant);
  const isPerM2 = product.baseUnit === "M2";
  const isPerMp = product.baseUnit === "MP";
  const isPerUnit = isPerM2 || isPerMp;
  const unitLabel = isPerMp ? "м.п." : "м²";

  // Bidirectional area ↔ pieces sync
  const rate = resolved.consumptionPerM2;
  const hasRate = rate != null && rate > 0;
  const hasAreaCalc = hasRate;
  const area = Math.max(0, Number(areaStr.replace(",", ".")) || 0);
  const pcs = Math.max(0, Math.floor(Number(pcsStr) || 0));

  const onAreaChange = (raw: string) => {
    setAreaStr(raw);
    if (raw.trim() === "") {
      setPcsStr("");
      return;
    }
    const m2 = Number(raw.replace(",", "."));
    if (rate != null && rate > 0 && !Number.isNaN(m2)) {
      setPcsStr(String(Math.ceil(m2 * rate)));
    }
  };

  const onPcsChange = (raw: string) => {
    setPcsStr(raw);
    if (raw.trim() === "") {
      setAreaStr("");
      return;
    }
    const n = Number(raw);
    if (rate != null && rate > 0 && !Number.isNaN(n)) {
      setAreaStr((n / rate).toFixed(2));
    }
  };

  const palletsPerUnit = resolved.itemsPerPallet;
  const pallets =
    palletsPerUnit != null && palletsPerUnit > 0 && pcs > 0
      ? Math.ceil(pcs / palletsPerUnit)
      : 0;
  const totalWeightKg = pcs > 0 ? pcs * resolved.specs.weightKg : 0;
  const weightIsTonnes = totalWeightKg >= 1000;
  const weightLabel = weightIsTonnes ? "Вес, т" : "Вес, кг";
  const weightValue =
    pcs > 0
      ? weightIsTonnes
        ? (totalWeightKg / 1000).toFixed(2)
        : String(Math.round(totalWeightKg))
      : "0";

  // No consumption rate → the streamlined stepper IS the quantity:
  // pcs drives ИТОГО and the cart payload directly (м.п. for linear
  // products, шт. for per-unit). With a rate, area↔pcs sync stays.
  const stepperQty = !hasRate;
  const calcQty = stepperQty ? pcs : isPerUnit ? area : pcs;
  const totalPrice = stepperQty
    ? variant.priceByn * pcs
    : isPerUnit
      ? calculateDisplayPrice(variant.priceByn, "M2") * area
      : calculateDisplayPrice(variant.priceByn, "PCS", resolved.consumptionPerM2) * pcs;

  const has = (v?: string | null) => v != null && v !== "" && v !== "—";
  const fmt = resolved.specs.format;

  // Hardware/electronics layout (автоматика, домофония, accessories):
  // masonry specs don't apply — show purpose + device attributes instead.
  const hasMasonrySpecs =
    has(fmt) ||
    has(resolved.specs.strengthGrade) ||
    has(resolved.specs.frostResistance) ||
    has(resolved.specs.waterAbsorption) ||
    has(resolved.specs.hollowness);
  const subSlug = product.subcategorySlug ?? "";
  const isHardware =
    product.categorySlug === "avtomatika" ||
    product.categorySlug === "komplektuyushchie" ||
    subSlug.startsWith("shtaketnik") ||
    subSlug.startsWith("zhalyuzi") ||
    subSlug.startsWith("setka") ||
    subSlug.startsWith("proflist") ||
    (!hasMasonrySpecs && (product.attributes?.length ?? 0) > 0);

  // Populated spec rows for the hardware card — empty brick-only fields
  // (марка прочности, морозостойкость…) never render here.
  // Штакетник width is shown once in the picketSpecRows strip ("Ширина планки");
  // don't repeat it here as "Размер".
  const hwSpecRows: [string, string][] = [];
  if (has(resolved.specs.dimensions) && !subSlug.startsWith("shtaketnik"))
    hwSpecRows.push(["Размер", resolved.specs.dimensions!]);
  if (resolved.specs.weightKg && resolved.specs.weightKg > 0)
    hwSpecRows.push(["Вес 1 шт.", `${resolved.specs.weightKg} кг`]);

  // Euro-picket spec strip (above «Назначение и особенности») — only
  // populated rows; brick masonry fields never apply here.
  const picketSpecRows: [string, string][] = [];
  if (subSlug.startsWith("shtaketnik")) {
    if (has(resolved.specs.dimensions))
      picketSpecRows.push(["Ширина планки", resolved.specs.dimensions!]);
    const coating = variant.surfaceFinish || variant.colorName;
    if (coating) picketSpecRows.push(["Покрытие", coating]);
    if (isPerMp)
      picketSpecRows.push(["Ед. измерения", "Погонный метр (м.п.)"]);
  }

  // Single generic «Стандарт» variant — no real choice, hide the swatch row.
  const isSingleStandardVariant =
    product.variants.length === 1 &&
    product.variants[0].colorName === "Стандарт";

  // Size-variant products (типоразмеры): dimension pills + optional colours
  const sizeOptions = productSizeOptions(product);
  const sizeMode = isSizeVariantProduct(product);
  const activeSize = variantSizeLabel(variant);
  const uniformColor =
    new Set(product.variants.map((v) => v.colorName)).size <= 1;
  const sizeColors = [
    ...new Set(
      product.variants
        .filter((v) => variantSizeLabel(v) === activeSize)
        .map((v) => v.colorName)
    ),
  ];
  // Все цвета товара — недоступные для активного типоразмера
  // показываем disabled-свотчем, а не скрываем.
  const allSizeColors = [
    ...new Set(product.variants.map((v) => v.colorName)),
  ];

  // Finish groups («Серый»/«FreeColor») → 2-level ИСПОЛНЕНИЕ → ТИПОРАЗМЕР
  const finishMode = isFinishSelectorProduct(product);
  const finishes = finishMode ? productFinishOptions(product) : [];
  // Штакетник profiles: coating chips (Mono/Duo/Polimer) instead of swatches
  const coatingMode = isCoatingVariantProduct(product);
  // Ранчо Ю-коллекция: выбор материала (полиэстер / полиэфир) отдельным сегментом
  const ranchoMaterialMode =
    (product.subcategorySlug ?? "").startsWith("rancho") &&
    isMaterialVariantProduct(product);
  const ranchoMaterial = ranchoMaterialMode
    ? materialOptionsForSize(product, activeSize ?? "")
    : [];
  // Все материалы товара — те, что не выпускаются в активном
  // типоразмере, показываем disabled-чипом.
  const allRanchoMaterials = ranchoMaterialMode
    ? productMaterialOptions(product)
    : [];

  // «Подвид · Покрытие» names (Тройная · Duo Глянец, Медиана · Woodeco…)
  // → 2-level ТИП ПРОФИЛЯ → ПОКРЫТИЕ selector, like finish→size.
  // Duplicate halves («Mono Print · Mono Print») and separator-less
  // names count as unsplit — they never form a profile row.
  const coatingParts = coatingMode
    ? product.variants.map((v) => {
        const idx = v.colorName.indexOf(" · ");
        if (idx === -1) {
          return { v, series: v.colorName, coating: v.colorName, split: false };
        }
        const series = v.colorName.slice(0, idx);
        const coating = v.colorName.slice(idx + 3);
        if (!coating || coating === series) {
          return { v, series: v.colorName, coating: v.colorName, split: false };
        }
        return { v, series, coating, split: true };
      })
    : [];
  const coatingSeries = [
    ...new Set(coatingParts.filter((p) => p.split).map((p) => p.series)),
  ];
  // 2-level only when ≥2 prefixes exist AND at least one prefix has
  // 2+ coatings — otherwise a flat ПОКРЫТИЕ grid avoids duplication.
  const hasCoatingSeries =
    coatingSeries.length >= 2 &&
    coatingSeries.some(
      (s) =>
        coatingParts.filter((p) => p.split && p.series === s).length >= 2
    );
  const activeSeries =
    profileType && coatingSeries.includes(profileType)
      ? profileType
      : coatingSeries[0];
  const coatingOptions = hasCoatingSeries
    ? coatingParts.filter((p) => !p.split || p.series === activeSeries)
    : coatingParts;
  const activeFinish = variant.colorName;
  // Все типоразмеры товара; в finishMode размеры чужого исполнения
  // остаются видимыми, но disabled.
  const displaySizes = sizeOptions;
  const finishSizes = finishMode
    ? finishSizeOptions(product, activeFinish)
    : null;

  const pickFinish = (finish: string) => {
    const sizes = finishSizeOptions(product, finish);
    const target = product.variants.find(
      (v) =>
        v.colorName === finish && variantSizeLabel(v) === sizes[0]
    );
    if (target) setVariantId(target.id);
  };

  const pickVariant = (size?: string, color?: string) => {
    let pool = product.variants;
    if (size) pool = pool.filter((v) => variantSizeLabel(v) === size);
    const target =
      (color ? pool.find((v) => v.colorName === color) : undefined) ??
      pool.find((v) => v.id === variant.id) ??
      pool.find((v) => variantSizeLabel(v) === activeSize) ??
      pool[0];
    if (target) setVariantId(target.id);
  };

  const specRows: [string, string, boolean][] = [
    ["Размер", has(resolved.specs.dimensions) ? resolved.specs.dimensions : "Не указано", !has(resolved.specs.dimensions)],
    // ФОРМАТ is brick-specific: empty means "not applicable", not missing data.
    ["Формат", has(fmt) ? fmt! : "Не применимо", !has(fmt)],
    ["Марка прочности", has(resolved.specs.strengthGrade) ? resolved.specs.strengthGrade! : "Не указано", !has(resolved.specs.strengthGrade)],
    ["Морозостойкость", has(resolved.specs.frostResistance) ? resolved.specs.frostResistance! : "Не указано", !has(resolved.specs.frostResistance)],
    ["Водопоглощение", has(resolved.specs.waterAbsorption) ? resolved.specs.waterAbsorption! : "Не указано", !has(resolved.specs.waterAbsorption)],
    ["Пустотность", has(resolved.specs.hollowness) ? resolved.specs.hollowness! : "Не указано", !has(resolved.specs.hollowness)],
    ["Вес 1 шт.", resolved.specs.weightKg ? `${resolved.specs.weightKg} кг` : "Не указано", !resolved.specs.weightKg],
    ["Штук в поддоне", resolved.itemsPerPallet ? resolved.itemsPerPallet.toString() : "Не указано", !resolved.itemsPerPallet],
  ];

  const addToCart = () => {
    if (calcQty < 1) return;
    addItem(buildCartItem(product, variant), Math.round(calcQty * 100) / 100);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
    onAdded?.();
  };

  return (
    <div className="flex flex-col md:grid md:h-full md:grid-cols-2">
      {/* Visual column — top on mobile, right half on desktop */}
      <div className="order-1 md:order-2 md:h-full">
        <div className="relative mx-3 h-64 overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_center,#222226_0%,#111113_100%)] md:mx-0 md:h-full md:rounded-none md:rounded-tr-3xl">
          <CatalogImage
            src={variant.imageUrl}
            alt={`${product.title} — ${variant.colorName}`}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
          <div className="absolute left-3 top-3 flex items-center gap-2 md:left-5 md:top-5">
            <span
              role="status"
              className={`inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#111113]/80 px-2 py-1 font-mono text-[11px] tabular-nums backdrop-blur-md ${
                variant.inStock ? "text-[#3D8B52]" : "text-[#9A999E]"
              }`}
            >
              <span aria-hidden="true">●</span>
              {variant.inStock ? "В наличии" : "Под заказ"}
            </span>
            <span className="rounded-lg border border-white/10 bg-[#111113]/80 px-2 py-1 font-mono text-[11px] tabular-nums text-white/60 backdrop-blur-md">
              {variant.sku}
            </span>
          </div>
        </div>
      </div>

      {/* Details column — below image on mobile, left half on desktop */}
      <div className="order-2 flex min-h-0 flex-col md:order-1 md:h-full md:overflow-y-auto">
      <div className="flex flex-col gap-5 p-4 sm:p-6">
        {/* Title + brand */}
        <div>
          <p className="font-mono text-[12px] uppercase tracking-wide tabular-nums text-[#E07A22]">
            {product.brand}
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {product.title}
          </h2>
          {isSingleStandardVariant &&
          (product.subcategorySlug ?? "").startsWith("rancho") ? (
            <p className="mt-1 text-[14px] text-white/60">
              {activeSize} · Материал: {variantMaterial(variant)}
            </p>
          ) : isSingleStandardVariant ? null : ranchoMaterialMode ? (
            <p className="mt-1 font-mono text-[14px] tabular-nums text-[#E07A22]">
              {activeSize}
            </p>
          ) : sizeMode && uniformColor ? (
            <p className="mt-1 font-mono text-[14px] tabular-nums text-[#E07A22]">
              {activeSize}
            </p>
          ) : finishMode ? (
            <p className="mt-1 text-[14px] text-white/60">
              {finishLabel(variant.colorName)}
            </p>
          ) : coatingMode ? (
            <p className="mt-1 text-[14px] text-white/60">
              {variant.surfaceFinish}
            </p>
          ) : (
            <p className="mt-1 text-[14px] text-white/60">
              {variant.colorName} · {variant.surfaceFinish}
            </p>
          )}
        </div>

        {/* ИСПОЛНЕНИЕ segmented control — finish groups (Серый/FreeColor) */}
        {finishMode && (
          <div>
            <p className="mb-2 font-mono text-[12px] uppercase tracking-wide text-white/50">
              Исполнение
            </p>
            <div
              role="tablist"
              aria-label="Исполнение"
              className="flex rounded-lg border border-white/10 bg-[#111113] p-1"
            >
              {finishes.map((f) => {
                const active = f === activeFinish;
                return (
                  <button
                    key={f}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => pickFinish(f)}
                    className="relative flex h-10 flex-1 items-center justify-center whitespace-nowrap rounded-md px-3 text-[13px] font-medium transition-colors"
                  >
                    {active && (
                      <motion.span
                        layoutId="finish-segment"
                        transition={{ duration: 0.2, ease: EASE }}
                        className="absolute inset-0 rounded-md border border-[#E07A22]/50 bg-[#E07A22]/15"
                      />
                    )}
                    <span
                      className={`relative ${
                        active ? "text-[#E07A22]" : "text-white/65"
                      }`}
                    >
                      {finishLabel(f)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Типоразмер pills — size-variant products */}
        {sizeMode && !isSingleStandardVariant && (
          <div>
            <p className="mb-2 font-mono text-[12px] uppercase tracking-wide text-white/50">
              Типоразмер
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {displaySizes.map((s) => {
                const active = s === activeSize;
                const enabled = !finishSizes || finishSizes.includes(s);
                // «Индивидуальный размер» — made-to-order pill spans both
                // columns instead of squeezing into the size grid.
                const wide = product.variants.some(
                  (v) => variantSizeLabel(v) === s && isIndividualSizeVariant(v)
                );
                return (
                  <motion.button
                    key={s}
                    type="button"
                    aria-pressed={active}
                    disabled={!enabled}
                    whileTap={enabled ? { scale: 0.96 } : undefined}
                    onClick={() => pickVariant(s, variant.colorName)}
                    className={`flex w-full touch-manipulation items-center justify-center overflow-hidden whitespace-nowrap rounded-lg border px-2 py-1.5 font-mono text-[12px] tabular-nums transition-spec ${
                      wide ? "col-span-2 " : ""
                    }${
                      active
                        ? "border-[#E07A22] bg-[#E07A22]/15 text-[#E07A22]"
                        : "border-white/15 text-white/65 hover:border-white/30"
                    } ${!enabled ? "cursor-not-allowed opacity-40 hover:border-white/15" : ""}`}
                    title={s}
                  >
                    <span className="min-w-0 truncate">{s}</span>
                  </motion.button>
                );
              })}
            </div>
            {isIndividualSizeVariant(variant) && (
              <p className="mt-2.5 flex items-center gap-2 rounded-xl border border-[#E07A22]/25 bg-[#E07A22]/10 px-3 py-2 text-xs text-[#E07A22]/90">
                {/\d/.test(variantSizeLabel(variant) ?? "")
                  ? "Размер X (длина) изготавливается и рассчитывается индивидуально под ваш пролёт."
                  : "Индивидуальный размер изготавливается и рассчитывается под ваш периметр."}
              </p>
            )}
          </div>
        )}

        {/* Материал — ранчо Ю-коллекция (полиэстер / полиэфир). Все
            материалы товара видны всегда; недоступные в активном
            типоразмере — disabled. */}
        {!isSingleStandardVariant && ranchoMaterialMode && allRanchoMaterials.length > 0 && (
          <div>
            <p className="mb-2 font-mono text-[12px] uppercase tracking-wide text-white/50">
              Материал
            </p>
            <div className="grid gap-2 grid-cols-2 sm:grid-cols-3">
              {allRanchoMaterials.map((m) => {
                const active = variantMaterial(variant) === m;
                const enabled = ranchoMaterial.includes(m);
                const rep =
                  product.variants.find(
                    (v) =>
                      variantSizeLabel(v) === activeSize &&
                      variantMaterial(v) === m
                  ) ??
                  product.variants.find((v) => variantMaterial(v) === m)!;
                return (
                  <motion.button
                    key={m}
                    type="button"
                    aria-pressed={active}
                    disabled={!enabled}
                    title={materialLabel(m)}
                    whileTap={enabled ? { scale: 0.96 } : undefined}
                    onClick={() => {
                      const target = product.variants.find(
                        (v) =>
                          variantSizeLabel(v) === activeSize &&
                          variantMaterial(v) === m
                      );
                      if (target) setVariantId(target.id);
                    }}
                    className={`flex w-full touch-manipulation items-center justify-center overflow-hidden whitespace-nowrap rounded-lg border px-2 py-2 font-mono text-[12px] tabular-nums transition-spec ${
                      active
                        ? "border-[#E07A22] bg-[#E07A22]/15 text-[#E07A22]"
                        : "border-white/15 text-white/65 hover:border-white/30"
                    } ${!rep?.inStock || !enabled ? "opacity-40" : ""} ${!enabled ? "cursor-not-allowed hover:border-white/15" : ""}`}
                  >
                    <span className="min-w-0 truncate">{materialLabel(m)}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {/* Покрытие — shtaketnik/жалюзи покрытия (Mono/Duo/Polimer):
            «Подвид · Покрытие» names get a 2-level ТИП ПРОФИЛЯ → ПОКРЫТИЕ
            selector; plain names render as a strict 2-column grid. */}
        {!isSingleStandardVariant && coatingMode && (
          <div className="space-y-4">
            {hasCoatingSeries && (
              <div>
                <p className="mb-2 font-mono text-[12px] uppercase tracking-wide text-white/50">
                  Тип профиля
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {coatingSeries.map((s) => {
                    const active = s === activeSeries;
                    return (
                      <motion.button
                        key={s}
                        type="button"
                        aria-pressed={active}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => {
                          setProfileType(s);
                          const first = coatingParts.find(
                            (p) => p.series === s
                          );
                          if (first) setVariantId(first.v.id);
                        }}
                        className={`flex w-full touch-manipulation items-center justify-center overflow-hidden whitespace-nowrap rounded-lg border px-2 py-2 font-mono text-[12px] tabular-nums transition-spec ${
                          active
                            ? "border-[#E07A22] bg-[#E07A22]/15 text-[#E07A22]"
                            : "border-white/15 text-white/65 hover:border-white/30"
                        }`}
                      >
                        <span className="min-w-0 truncate">{s}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}
            <div>
              <p className="mb-2 font-mono text-[12px] uppercase tracking-wide text-white/50">
                Покрытие
              </p>
              <div
                className={`grid gap-2 ${
                  hasCoatingSeries ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2"
                }`}
              >
                {coatingOptions.map(({ v, coating }) => {
                  const active = v.id === variant.id;
                  return (
                    <motion.button
                      key={v.id}
                      type="button"
                      aria-pressed={active}
                      title={v.surfaceFinish}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setVariantId(v.id)}
                      className={`flex w-full touch-manipulation items-center justify-center overflow-hidden rounded-lg border px-2 py-2 font-mono text-xs tabular-nums transition-spec ${
                        active
                          ? "border-[#E07A22] bg-[#E07A22]/15 text-[#E07A22]"
                          : "border-white/15 text-white/65 hover:border-white/30"
                      } ${!v.inStock ? "opacity-40" : ""}`}
                    >
                      <span className="min-w-0 truncate">{coating}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Variant swatches — hidden for a single generic «Стандарт»
            variant, uniform-colour size products, finish-group
            products (ИСПОЛНЕНИЕ control replaces them) and coating
            products (ПОКРЫТИЕ chips above) */}
        {!isSingleStandardVariant &&
          !(sizeMode && uniformColor) &&
          !finishMode &&
          !coatingMode &&
          !ranchoMaterialMode && (
        <div>
          <p className="mb-2 font-mono text-[12px] uppercase tracking-wide text-white/50">
            Цвет / фактура
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            {(sizeMode
              ? allSizeColors.map((color) => ({
                  key: color,
                  // Prefer the variant matching the active size; fall back
                  // to any variant of this colour for the swatch colour.
                  rep:
                    product.variants.find(
                      (v) =>
                        v.colorName === color &&
                        variantSizeLabel(v) === activeSize
                    ) ??
                    product.variants.find((v) => v.colorName === color)!,
                  color,
                  // Disabled when this colour isn't produced in the
                  // active size — shown dimmed instead of hidden.
                  enabled: sizeColors.includes(color),
                }))
              : product.variants.map((v) => ({
                  key: v.id,
                  rep: v,
                  color: v.colorName,
                  enabled: true,
                }))
            ).map(({ key, rep, color, enabled }) => {
              const active = variant.colorName === color;
              const label = sizeMode
                ? color
                : `${rep.colorName} — ${rep.surfaceFinish}`;
              return (
                <motion.button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  aria-label={label}
                  title={
                    sizeMode && !enabled
                      ? `${label} — нет в типоразмере ${activeSize ?? ""}`
                      : label
                  }
                  disabled={!enabled}
                  whileTap={enabled ? { scale: 0.9 } : undefined}
                  onClick={() =>
                    sizeMode
                      ? pickVariant(activeSize ?? undefined, color)
                      : setVariantId(rep.id)
                  }
                  style={{ backgroundColor: rep.swatchHex }}
                  className={`relative h-6 w-6 overflow-hidden rounded-full transition-transform duration-200 ${
                    active
                      ? "border-2 border-[#E07A22] shadow-[0_0_0_2px_#1A1A1D,0_0_0_4px_#E07A22]"
                      : "border-2 border-white/15 hover:scale-110"
                  } ${!rep.inStock || !enabled ? "opacity-40 border-dashed" : ""} ${!enabled ? "cursor-not-allowed" : ""}`}
                >
                  {!enabled && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-1/2 h-[2px] w-[160%] -translate-x-1/2 -translate-y-1/2 rotate-[-45deg] rounded-full bg-[#E07A22]"
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
        )}

        {/* Smart calculator */}
        <div className="rounded-2xl border border-white/10 bg-[#111113] p-4">
          <h3 className="text-[15px] font-semibold text-white">
            {hasRate ? "Калькулятор объёма" : "Количество"}
          </h3>

          {!hasRate ? (
            /* Per-unit hardware: streamlined quantity stepper */
            <div className="mt-3">
              <span className="mb-1.5 block text-sm font-medium text-white/75">
                {isPerMp
                  ? "Количество, м.п."
                  : isPerM2
                    ? "Количество, м²"
                    : "Количество, шт."}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Уменьшить количество"
                  onClick={() => onPcsChange(String(Math.max(0, pcs - 1)))}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#1A1A1D] font-mono text-lg text-white/80 transition-spec hover:border-[#E07A22] hover:text-white"
                >
                  −
                </button>
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="Количество, шт."
                  value={pcsStr}
                  onChange={(e) => onPcsChange(e.target.value.replace(/[^\d]/g, ""))}
                  placeholder="0"
                  className="h-10 w-full min-w-0 flex-1 rounded-xl border border-white/15 bg-[#1A1A1D] px-3 text-center font-mono text-[15px] tabular-nums text-white placeholder:text-white/30 focus:border-[#E07A22] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Увеличить количество"
                  onClick={() => onPcsChange(String(pcs + 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#1A1A1D] font-mono text-lg text-white/80 transition-spec hover:border-[#E07A22] hover:text-white"
                >
                  +
                </button>
              </div>
              {resolved.specs.weightKg > 0 && (
                <p className="mt-2 font-mono text-[11px] tabular-nums text-white/40">
                  Вес 1 шт.: {resolved.specs.weightKg} кг
                </p>
              )}
            </div>
          ) : (
          <>
          {/* Synchronized inputs */}
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label
              className={`block rounded-xl border border-white/15 bg-[#111113] p-3 transition-spec ${
                hasAreaCalc
                  ? "focus-within:border-[#E07A22]"
                  : "opacity-40 cursor-not-allowed pointer-events-none"
              }`}
            >
              <span className="block font-mono text-[11px] uppercase tracking-wider text-white/50">
                {isPerMp ? "Длина, м.п." : "Площадь, м²"}
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={hasAreaCalc ? areaStr : "—"}
                onChange={(e) => onAreaChange(e.target.value)}
                placeholder={hasAreaCalc ? "0.00" : "—"}
                disabled={!hasAreaCalc}
                className="mt-1 w-full bg-transparent font-mono text-[15px] tabular-nums text-white placeholder:text-white/30 focus:outline-none"
              />
            </label>
            <label className="block rounded-xl border border-white/15 bg-[#111113] p-3 transition-spec focus-within:border-[#E07A22]">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-white/50">
                Количество, шт.
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={pcsStr}
                onChange={(e) => onPcsChange(e.target.value.replace(/[^\d]/g, ""))}
                placeholder="0"
                disabled={isPerUnit && !hasRate}
                className="mt-1 w-full bg-transparent font-mono text-[15px] tabular-nums text-white placeholder:text-white/30 focus:outline-none disabled:cursor-not-allowed disabled:text-white/30"
              />
            </label>
          </div>

          {/* Derived metrics */}
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#111113] p-3">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-white/50">
                Поддонов
              </span>
              <span className="mt-1 block font-mono text-[15px] tabular-nums text-white">
                {pallets || "—"}
              </span>
            </div>
            <div className="rounded-xl bg-[#111113] p-3">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-white/50">
                {weightLabel}
              </span>
              <span className="mt-1 block font-mono text-[15px] tabular-nums text-white">
                {weightValue}
              </span>
            </div>
          </div>
          {hasRate && (
            <p className="mt-2 font-mono text-[11px] tabular-nums text-white/40">
              Расход: {rate} шт/{unitLabel}
              {resolved.itemsPerPallet ? ` · ${resolved.itemsPerPallet} шт/поддон` : ""}
            </p>
          )}
          </>
          )}
        </div>

        {/* Euro-picket spec strip — populated picket specs only */}
        {picketSpecRows.length > 0 && (
          <dl className="flex flex-wrap gap-x-8 gap-y-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5">
            {picketSpecRows.map(([k, v]) => (
              <div key={k} className="flex flex-col">
                <dt className="font-mono text-[11px] uppercase tracking-wide text-white/40">
                  {k}
                </dt>
                <dd className="mt-0.5 text-[13px] tabular-nums text-white/85">
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {/* Hardware: purpose + device attributes; masonry: spec grid */}
        {isHardware ? (
          (product.shortDescription ||
            (product.attributes?.length ?? 0) > 0 ||
            hwSpecRows.length > 0) && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4 sm:p-6">
              <h3 className="text-base font-semibold text-white sm:text-lg">
                Назначение и особенности
              </h3>
              {product.shortDescription && (
                <CollapsibleDescription
                  key={product.id}
                  text={product.shortDescription}
                />
              )}
              {hwSpecRows.length > 0 && (
                <dl className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
                  {hwSpecRows.map(([k, v]) => (
                    <div key={k} className="flex flex-col">
                      <dt className="font-mono text-[11px] uppercase tracking-wide text-white/40">
                        {k}
                      </dt>
                      <dd className="mt-0.5 text-[13px] tabular-nums text-white/85">
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {(product.attributes?.length ?? 0) > 0 && (
                <dl className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
                  {product.attributes!
                    // Штакетник width is shown once in the picketSpecRows strip ("Ширина планки");
                    // don't repeat "Ширина профиля" here.
                    .filter((attr) => !(subSlug.startsWith("shtaketnik") && attr.name === "Ширина профиля"))
                    .map((attr, i) =>
                      attr.value ? (
                        <div key={`${attr.name}-${i}`} className="flex flex-col">
                          <dt className="font-mono text-[11px] uppercase tracking-wide text-white/40">
                            {attr.name}
                          </dt>
                          <dd className="mt-0.5 text-[13px] tabular-nums text-white/85">
                            {attr.value}
                          </dd>
                        </div>
                      ) : (
                        <div key={`${attr.name}-${i}`} className="sm:col-span-2">
                          <dd className="text-[13px] leading-relaxed text-white/85">
                            • {attr.name}
                          </dd>
                        </div>
                      ),
                    )}
                </dl>
              )}
            </div>
          )
        ) : (
        <div>
          <h3 className="mb-2 text-[15px] font-semibold text-white">
            Технические характеристики
          </h3>
          {product.attributes && product.attributes.length > 0 ? (
            <dl className="grid grid-cols-1 gap-x-4 gap-y-2 rounded-2xl border border-white/10 bg-[#1A1A1D] p-4 sm:grid-cols-2">
              {product.attributes.map((attr, i) =>
                attr.value ? (
                  <div key={`${attr.name}-${i}`} className="flex flex-col">
                    <dt className="font-mono text-[11px] uppercase tracking-wide text-white/40">
                      {attr.name}
                    </dt>
                    <dd className="mt-0.5 text-[13px] tabular-nums text-white/85">
                      {attr.value}
                    </dd>
                  </div>
                ) : (
                  <div key={`${attr.name}-${i}`} className="sm:col-span-2">
                    <dd className="text-[13px] leading-relaxed text-white/85">
                      • {attr.name}
                    </dd>
                  </div>
                ),
              )}
            </dl>
          ) : (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-2xl border border-white/10 bg-[#1A1A1D] p-4">
              {specRows.map(([k, v, muted]) => (
                <div key={k} className="flex flex-col">
                  <dt className="font-mono text-[11px] uppercase tracking-wide text-white/40">
                    {k}
                  </dt>
                  <dd
                    className={`mt-0.5 text-[13px] tabular-nums ${
                      muted ? "text-white/30" : "text-white/85"
                    }`}
                  >
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        )}

        {/* Full description for masonry products (hardware shows it inside
            the «Назначение и особенности» card above) */}
        {!isHardware && product.shortDescription && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
            <h3 className="mb-3 text-base font-semibold text-white sm:text-lg">
              Описание и назначение
            </h3>
            <CollapsibleDescription
              key={product.id}
              text={product.shortDescription}
            />
          </div>
        )}
      </div>

      {/* Sticky purchase bar */}
      <div className="sticky bottom-0 mt-auto border-t border-white/10 bg-[#1A1A1D]/95 px-4 py-3 backdrop-blur-md sm:px-6">
        {variant.onRequest === true || variant.priceByn <= 0 ? (
          <div className="flex items-center gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-wide text-white/40">
                Цена
              </p>
              <p className="font-mono text-lg font-medium tabular-nums text-[#E07A22]">
                по запросу
              </p>
            </div>
            <Link
              href="/calculator"
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#E07A22] px-4 py-2.5 text-[14px] font-semibold text-[#111113] transition-spec hover:bg-[#F08A32]"
            >
              Заказать расчёт →
            </Link>
          </div>
        ) : (
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-wide text-white/40">
              Итого · {calcQty} {isPerUnit ? unitLabel : "шт."}
            </p>
            <p
              aria-live="polite"
              className="font-mono text-lg font-medium tabular-nums text-white"
            >
              {formatByn(totalPrice)}
            </p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            disabled={calcQty < 1}
            onClick={addToCart}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[14px] font-semibold transition-spec disabled:cursor-not-allowed disabled:opacity-40 ${
              added
                ? "bg-[#3D8B52] text-white"
                : "bg-[#E07A22] text-[#111113] hover:bg-[#F08A32]"
            }`}
          >
            <ShoppingCart size={15} strokeWidth={1.5} aria-hidden="true" />
            {added ? "Добавлено" : "Добавить в корзину"}
          </motion.button>
        </div>
        )}
      </div>
      </div>
    </div>
  );
}
