"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CatalogImage } from "@/components/CatalogImage";
import { ShoppingCart } from "lucide-react";
import type { ProductDto, ProductVariantDto } from "@/types/catalog";
import { calculateDisplayPrice, getVariantSpecs } from "@/services/catalog-api";
import { buildCartItem, useCart } from "@/context/CartContext";

const EASE = [0.22, 1, 0.36, 1] as const;

function formatByn(value: number): string {
  return `${value.toFixed(2).replace(".", ",")} BYN`;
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
      : product.variants[0]?.id
  );
  const [areaStr, setAreaStr] = useState(() => {
    if (product.baseUnit === "M2" || product.baseUnit === "MP") return "1";
    const rate = product.consumptionPerM2;
    return rate != null && rate > 0 ? (1 / rate).toFixed(2) : "";
  });
  const [pcsStr, setPcsStr] = useState(() => {
    const rate = product.consumptionPerM2;
    return product.baseUnit === "M2" || product.baseUnit === "MP"
      ? rate != null && rate > 0
        ? String(Math.ceil(rate))
        : ""
      : "1";
  });
  const [added, setAdded] = useState(false);

  const variant: ProductVariantDto | undefined =
    product.variants.find((v) => v.id === variantId) ?? product.variants[0];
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
  const weightT =
    pcs > 0 ? ((pcs * resolved.specs.weightKg) / 1000).toFixed(2) : "0.00";

  const calcQty = isPerUnit ? area : pcs;
  const totalPrice = isPerUnit
    ? calculateDisplayPrice(variant.priceByn, "M2") * area
    : calculateDisplayPrice(variant.priceByn, "PCS", resolved.consumptionPerM2) * pcs;

  const specRows: [string, string][] = [
    ["Размер", resolved.specs.dimensions],
    ["Формат", resolved.specs.format ?? "—"],
    ["Марка прочности", resolved.specs.strengthGrade ?? "—"],
    ["Морозостойкость", resolved.specs.frostResistance ?? "—"],
    ["Водопоглощение", resolved.specs.waterAbsorption ?? "—"],
    ["Пустотность", resolved.specs.hollowness ?? "—"],
    ["Вес 1 шт.", `${resolved.specs.weightKg} кг`],
    ["Штук в поддоне", resolved.itemsPerPallet?.toString() ?? "—"],
    ["Расход на " + unitLabel, resolved.consumptionPerM2 ? `${resolved.consumptionPerM2} шт` : "—"],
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
          <h2 className="mt-1 text-xl font-semibold leading-tight text-white sm:text-2xl">
            {product.title}
          </h2>
          <p className="mt-1 text-[14px] text-white/60">
            {variant.colorName} · {variant.surfaceFinish}
          </p>
        </div>

        {/* Variant swatches */}
        <div>
          <p className="mb-2 font-mono text-[12px] uppercase tracking-wide text-white/50">
            Цвет / фактура
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            {product.variants.map((v) => {
              const active = v.id === variant.id;
              return (
                <motion.button
                  key={v.id}
                  type="button"
                  aria-pressed={active}
                  aria-label={`${v.colorName} — ${v.surfaceFinish}`}
                  title={`${v.colorName} • ${v.surfaceFinish}`}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setVariantId(v.id)}
                  style={{ backgroundColor: v.swatchHex }}
                  className={`h-6 w-6 rounded-full transition-transform duration-200 ${
                    active
                      ? "border-2 border-[#E07A22] shadow-[0_0_0_2px_#1A1A1D,0_0_0_4px_#E07A22]"
                      : "border-2 border-white/15 hover:scale-110"
                  } ${!v.inStock ? "opacity-40 border-dashed" : ""}`}
                />
              );
            })}
          </div>
        </div>

        {/* Smart calculator */}
        <div className="rounded-2xl border border-white/10 bg-[#111113] p-4">
          <h3 className="text-[15px] font-semibold text-white">
            Калькулятор объёма
          </h3>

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
                Вес, т
              </span>
              <span className="mt-1 block font-mono text-[15px] tabular-nums text-white">
                {weightT}
              </span>
            </div>
          </div>
          {hasRate && (
            <p className="mt-2 font-mono text-[11px] tabular-nums text-white/40">
              Расход: {rate} шт/{unitLabel}
              {resolved.itemsPerPallet ? ` · ${resolved.itemsPerPallet} шт/поддон` : ""}
            </p>
          )}
        </div>

        {/* Specs grid */}
        <div>
          <h3 className="mb-2 text-[15px] font-semibold text-white">
            Технические характеристики
          </h3>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-2xl border border-white/10 bg-[#1A1A1D] p-4">
            {specRows.map(([k, v]) => (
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
        </div>
      </div>

      {/* Sticky purchase bar */}
      <div className="sticky bottom-0 mt-auto border-t border-white/10 bg-[#1A1A1D]/95 px-4 py-3 backdrop-blur-md sm:px-6">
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
      </div>
      </div>
    </div>
  );
}
