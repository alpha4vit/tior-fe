"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { CatalogImage } from "@/components/CatalogImage";
import { Minus, Plus, ShoppingCart } from "lucide-react";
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
  isSizeVariantProduct,
  materialLabel,
  materialOptionsForSize,
  productFinishOptions,
  productMinPriceByn,
  productSizeOptions,
  variantMaterial,
  variantSizeLabel,
} from "@/services/catalog-api";
import { buildCartItem, useCart } from "@/context/CartContext";

function formatByn(value: number): string {
  return `${value.toFixed(2).replace(".", ",")} BYN`;
}

interface ProductCardProps {
  product: ProductDto;
  /** Opens the quick-view bottom sheet (image/title click). */
  onQuickView?: (product: ProductDto) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  // Size-variant products (типоразмеры): pills instead of colour circles
  const sizeOptions = productSizeOptions(product);
  const sizeMode = isSizeVariantProduct(product);
  // Штакетник profiles: coating chips (Mono/Duo/Polimer) instead of swatches
  const coatingMode = isCoatingVariantProduct(product);
  const sizeStripRef = useRef<HTMLDivElement | null>(null);
  const [sizeStrip, setSizeStrip] = useState({
    scrollable: false,
    atStart: true,
    atEnd: true,
  });

  const [variantId, setVariantId] = useState(defaultVariant(product)?.id);
  const [qty, setQty] = useState(1);
  const { items, addItem, updateQuantity } = useCart();

  useEffect(() => {
    const el = sizeStripRef.current;
    if (!el || !(sizeMode || coatingMode)) return;
    const update = () =>
      setSizeStrip({
        scrollable: el.scrollWidth > el.clientWidth + 1,
        atStart: el.scrollLeft <= 1,
        atEnd: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
      });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [product.id, sizeMode, coatingMode, sizeOptions.length, variantId]);

  // Edge fade mask: only fades an edge while more pills remain beyond it.
  const sizeStripMask =
    !sizeStrip.scrollable || (sizeStrip.atStart && sizeStrip.atEnd)
      ? undefined
      : `linear-gradient(to right, ${
          sizeStrip.atStart ? "black" : "transparent"
        } 0, black 24px, black calc(100% - 24px), ${
          sizeStrip.atEnd ? "black" : "transparent"
        } 100%)`;

  const variant: ProductVariantDto | undefined =
    product.variants.find((v) => v.id === variantId) ?? defaultVariant(product);

  // When the user picks a size, reset material to the first available for
  // that size; when the user picks a material, keep the size.
  // Hook must run before the early return below.
  useEffect(() => {
    if (!variant || !sizeMode) return;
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
  }, [variant, product, sizeMode]);

  if (!variant) return null;

  // Active size (типоразмер) and material for rancho/ю-коллекция products.
  const activeSize = variantSizeLabel(variant) ?? undefined;
  const activeMaterial = variantMaterial(variant);
  const materialOptions = sizeMode
    ? materialOptionsForSize(product, activeSize ?? "")
    : [];

  // Live cart quantity for the selected variant (0 = not in cart yet)
  const cartQty =
    items.find((i) => i.variantId === variant.id)?.quantity ?? 0;
  const inCart = cartQty > 0;
  const stepQty = inCart ? cartQty : qty;
  const setStepQty = (n: number) => {
    if (inCart) {
      updateQuantity(variant.id, Math.max(0, n));
    } else {
      setQty(Math.max(1, n));
    }
  };

  const resolved = getVariantSpecs(product, variant);

  const distinctColors = new Set(product.variants.map((v) => v.colorName));
  const uniformColor = distinctColors.size <= 1;
  const uniqueColors = [...distinctColors];

  // Finish groups («Серый»/«FreeColor») → mini toggle + per-finish sizes
  const finishMode = isFinishSelectorProduct(product);
  const finishes = finishMode ? productFinishOptions(product) : [];
  const activeFinish = variant.colorName;
  const cardSizes = finishMode
    ? finishSizeOptions(product, activeFinish)
    : sizeOptions;
  const minPrice = finishMode ? productMinPriceByn(product) : null;

  const pickFinish = (finish: string) => {
    const sizes = finishSizeOptions(product, finish);
    const target = product.variants.find(
      (v) => v.colorName === finish && variantSizeLabel(v) === sizes[0]
    );
    if (target) setVariantId(target.id);
  };

  const pickVariant = (size?: string, material?: string) => {
    let pool = product.variants;
    if (size) pool = pool.filter((v) => variantSizeLabel(v) === size);
    if (material) pool = pool.filter((v) => variantMaterial(v) === material);
    const target =
      pool.find((v) => v.id === variant.id) ??
      pool.find((v) => variantSizeLabel(v) === activeSize) ??
      pool[0];
    if (target) setVariantId(target.id);
  };

  const consumption = resolved.consumptionPerM2;
  const hasConsumption = consumption != null && consumption > 0;
  const pallets = resolved.itemsPerPallet;
  const hasPallets = pallets != null && pallets > 0;

  const primaryUnit =
    product.baseUnit === "M2" ? "/ м²" : product.baseUnit === "MP" ? "/ м.п." : "/ шт.";
  const pricePerM2 =
    product.baseUnit === "PCS" && hasConsumption
      ? calculateDisplayPrice(variant.priceByn, "M2", consumption)
      : null;

  const specParts = [
    resolved.specs.dimensions,
    resolved.specs.strengthGrade,
    resolved.specs.frostResistance,
  ].filter((s) => s != null && s !== "" && s !== "—");

  const helperParts: string[] = [];
  if (hasConsumption && product.baseUnit === "PCS") {
    helperParts.push(`${consumption} шт/м²`);
  }
  if (hasConsumption && product.baseUnit === "MP") {
    helperParts.push(`${consumption} шт/м.п.`);
  }
  if (hasPallets) {
    helperParts.push(`${pallets} шт/поддон`);
  }

  // «Цена по запросу»: explicit flag OR a zero price (custom orders).
  const onRequest = variant.onRequest === true || variant.priceByn <= 0;

  const addToCart = () => {
    addItem(buildCartItem(product, variant), qty);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#1A1A1D] transition-all duration-150 hover:border-[#E07A22]/60">
      {/* Image */}
      <button
        type="button"
        onClick={() => onQuickView?.(product)}
        aria-label={`Быстрый просмотр: ${product.title}`}
        className="relative block aspect-[4/3] w-full shrink-0 cursor-pointer overflow-hidden bg-[radial-gradient(circle_at_center,#222226_0%,#111113_100%)] text-left"
      >
        <CatalogImage
          src={variant.imageUrl}
          alt={`${product.title} — ${variant.colorName}`}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-2 top-2 flex items-center gap-1.5 sm:left-3 sm:top-3 sm:gap-2">
          <span
            role="status"
            className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-white/10 bg-[#111113]/80 px-1.5 py-0.5 font-mono text-[10px] tabular-nums backdrop-blur-md sm:px-2 sm:py-1 sm:text-[11px] ${
              variant.inStock ? "text-[#3D8B52]" : "text-[#9A999E]"
            }`}
          >
            <span aria-hidden="true">●</span>
            {variant.inStock ? "В наличии" : "Под заказ"}
          </span>
          <span className="hidden rounded-lg border border-white/10 bg-[#111113]/80 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-white/60 backdrop-blur-md sm:inline-flex sm:px-2 sm:py-1 sm:text-[11px]">
            {variant.sku}
          </span>
        </div>
      </button>

      {/* Body */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-5">
        <h3 className="line-clamp-2 min-h-[2.4rem] text-[13px] font-semibold leading-snug text-white sm:min-h-[3rem] sm:text-base">
          <button
            type="button"
            onClick={() => onQuickView?.(product)}
            className="text-left transition-colors hover:text-[#E07A22]"
          >
            {product.title}
          </button>
        </h3>
        <p className="mt-0.5 truncate font-mono text-[10px] tabular-nums text-white/50 sm:text-[12px]">
          {(product.subcategorySlug ?? "").startsWith("rancho")
            ? `${product.brand} · ${activeSize} · Материал: ${materialLabel(activeMaterial)}`
            : product.variants.length === 1 &&
            product.variants[0].colorName === "Стандарт"
              ? product.brand
              : uniformColor
                ? product.brand
                : finishMode
                  ? `${product.brand} · ${finishLabel(variant.colorName)}`
                  : coatingMode
                    ? `${product.brand} · ${variant.surfaceFinish}`
                    : `${product.brand} · ${variant.colorName} · ${variant.surfaceFinish}`}
        </p>
        {product.shortDescription && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-white/60">
            {product.shortDescription}
          </p>
        )}

        {/* Spec strip — hidden entirely when no real specs exist */}
        {specParts.length > 0 && (
        <p className="mt-2 truncate border-t border-white/10 pt-2 font-mono text-[10px] tabular-nums text-white/50 sm:mt-3 sm:pt-3 sm:text-xs">
          {specParts.join(" · ")}
        </p>
        )}

        {/* Price + selectors + CTA pinned to bottom — variant pickers live
            inside the pinned block so they sit flush above the price and
            never drift with title/description length */}
        <div className="mt-auto pt-3">

        {/* Finish toggle (Серый/FreeColor) — compact preview on unified cards */}
        {sizeMode && finishMode && (
          <div className="mt-2 flex items-center gap-1 sm:mt-3">
            {finishes.map((f) => {
              const active = f === activeFinish;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={active}
                  onClick={() => pickFinish(f)}
                  className={`flex h-8 items-center justify-center whitespace-nowrap rounded-md border px-2 font-mono text-[10px] tabular-nums transition-spec ${
                    active
                      ? "border-[#E07A22] bg-[#E07A22]/15 text-[#E07A22]"
                      : "border-white/15 text-white/55 hover:border-white/30"
                  }`}
                >
                  {finishLabel(f)}
                </button>
              );
            })}
          </div>
        )}

        {/* Size strip (типоразмеры) — single fixed-height snap-scroll row,
            edge fade while more sizes remain; colour×size keeps swatches below */}
        {sizeMode && (
          <div
            ref={sizeStripRef}
            style={
              sizeStripMask
                ? {
                    maskImage: sizeStripMask,
                    WebkitMaskImage: sizeStripMask,
                  }
                : undefined
            }
            className="no-scrollbar mt-2 flex snap-x snap-mandatory items-center justify-start gap-1 overflow-x-auto overscroll-x-contain [touch-action:pan-x] sm:mt-3"
          >
            {cardSizes.map((s) => {
              const active = s === activeSize;
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={active}
                  title={s}
                  onClick={() => pickVariant(s)}
                  className={`h-7 max-w-[10rem] shrink-0 snap-start touch-manipulation overflow-hidden text-ellipsis whitespace-nowrap rounded-md border px-2.5 font-mono text-[11px] tabular-nums transition-spec active:scale-[0.96] ${
                    active
                      ? "border-[#E07A22] bg-[#E07A22]/15 text-[#E07A22]"
                      : "border-white/15 text-white/65 hover:border-white/30"
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        )}

        {/* Материал — rancho Ю-коллекция (полиэстер / полиэфир). Чипы
            только когда у размера есть выбор; snap-скролл вместо
            flex-wrap, чтобы на узких экранах не было второй строки.
            Единственный материал уже виден в подписи «Материал: …» выше. */}
        {sizeMode &&
          (product.subcategorySlug ?? "").startsWith("rancho") &&
          materialOptions.length > 1 && (
          <div className="no-scrollbar mt-2 flex snap-x snap-mandatory items-center justify-start gap-1.5 overflow-x-auto overscroll-x-contain [touch-action:pan-x] sm:mt-2.5">
            {materialOptions.map((m) => {
              const active = activeMaterial === m;
              const rep = product.variants.find(
                (v) =>
                  variantMaterial(v) === m &&
                  variantSizeLabel(v) === activeSize
              )!;
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={active}
                  title={materialLabel(m)}
                  onClick={() => pickVariant(activeSize, m)}
                  className={`flex h-7 max-w-[10rem] shrink-0 snap-start touch-manipulation items-center overflow-hidden text-ellipsis whitespace-nowrap rounded-md border px-2.5 font-mono text-[11px] tabular-nums transition-spec active:scale-[0.96] ${
                    active
                      ? "border-[#E07A22] bg-[#E07A22]/15 text-[#E07A22]"
                      : "border-white/15 text-white/65 hover:border-white/30"
                  } ${!rep?.inStock ? "opacity-40" : ""}`}
                >
                  {materialLabel(m)}
                </button>
              );
            })}
          </div>
        )}

        {/* Compact made-to-order caption under the size strip — only for
            individual/custom sizes, not numeric типоразмеры on request
            (ранчо Ю100/Ю300 просто показывают «Цена по запросу»). */}
        {sizeMode && isIndividualSizeVariant(variant) && (
          <p className="mt-1.5 text-[11px] leading-snug text-[#E07A22]/80">
            {/\d/.test(variantSizeLabel(variant) ?? "")
              ? "Длина X — рассчитывается индивидуально под пролёт"
              : "Индивидуальный размер — расчёт под ваш периметр"}
          </p>
        )}

        {/* Colour swatches for size×colour matrix products (finish groups
            use the mini toggle above instead). Ранчо Ю-коллекция выбирает
            материал отдельным сегментом выше, а не цветными кружками. */}
        {sizeMode &&
          !uniformColor &&
          !finishMode &&
          !(product.subcategorySlug ?? "").startsWith("rancho") && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:mt-2.5 sm:gap-2">
            {uniqueColors.map((color) => {
              // Цвет недоступен в активном типоразмере — показываем
              // перечёркнутый disabled-свотч, как в карточке товара.
              const enabled = product.variants.some(
                (v) =>
                  v.colorName === color &&
                  variantSizeLabel(v) === activeSize
              );
              const rep =
                product.variants.find(
                  (v) =>
                    v.colorName === color &&
                    variantSizeLabel(v) === activeSize
                ) ??
                product.variants.find((v) => v.colorName === color)!;
              const active = variant.colorName === color;
              return (
                <motion.button
                  key={color}
                  type="button"
                  aria-pressed={active}
                  aria-label={color}
                  title={
                    enabled
                      ? color
                      : `${color} — нет в типоразмере ${activeSize ?? ""}`
                  }
                  disabled={!enabled}
                  whileTap={enabled ? { scale: 0.9 } : undefined}
                  onClick={() =>
                    pickVariant(activeSize ?? undefined, color)
                  }
                  style={{ backgroundColor: rep.swatchHex }}
                  className={`relative h-4 w-4 overflow-hidden rounded-full transition-transform duration-200 sm:h-5 sm:w-5 ${
                    active
                      ? "border-2 border-[#E07A22] shadow-[0_0_0_2px_#1A1A1D,0_0_0_4px_#E07A22]"
                      : "border-2 border-white/15 hover:scale-110 hover:z-10"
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
        )}

        {/* Покрытие strip — штакетник/жалюзи покрытия (Mono/Duo/Polimer):
            same single-row snap-scroll + edge fade as the size pills */}
        {!sizeMode && coatingMode && (
          <div
            ref={sizeStripRef}
            style={
              sizeStripMask
                ? {
                    maskImage: sizeStripMask,
                    WebkitMaskImage: sizeStripMask,
                  }
                : undefined
            }
            className="no-scrollbar mt-2 flex snap-x snap-mandatory items-center justify-start gap-1 overflow-x-auto overscroll-x-contain [touch-action:pan-x] sm:mt-3 sm:gap-1.5"
          >
            {product.variants.map((v) => {
              const active = v.id === variant.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={active}
                  title={v.surfaceFinish}
                  onClick={() => setVariantId(v.id)}
                  className={`h-7 max-w-[10rem] shrink-0 snap-start touch-manipulation overflow-hidden text-ellipsis whitespace-nowrap rounded-md border px-2.5 font-mono text-[11px] tabular-nums transition-spec active:scale-[0.96] sm:h-8 ${
                    active
                      ? "border-[#E07A22] bg-[#E07A22]/15 text-[#E07A22]"
                      : "border-white/15 text-white/65 hover:border-white/30"
                  } ${!v.inStock ? "opacity-40" : ""}`}
                >
                  {v.colorName}
                </button>
              );
            })}
          </div>
        )}

        {/* Swatches — hidden for a single generic «Стандарт» variant,
            size-variant products (pills above replace them) and
            coating products (ПОКРЫТИЕ chips above) */}
        {!sizeMode &&
          !coatingMode &&
          !(
            product.variants.length === 1 &&
            product.variants[0].colorName === "Стандарт"
          ) && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:mt-3 sm:gap-2">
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
                className={`h-4 w-4 rounded-full transition-transform duration-200 sm:h-5 sm:w-5 ${
                  active
                    ? "border-2 border-[#E07A22] shadow-[0_0_0_2px_#1A1A1D,0_0_0_4px_#E07A22]"
                    : "border-2 border-white/15 hover:scale-110 hover:z-10"
                } ${!v.inStock ? "opacity-40 border-dashed" : ""}`}
              />
            );
          })}

        </div>
        )}

        {/* Price */}
        <div className="mt-3 flex items-baseline justify-between gap-2 sm:mt-4">
          <span
            aria-live="polite"
            className={`font-mono text-[15px] font-medium tabular-nums sm:text-[18px] ${
              onRequest ? "text-[#E07A22]" : "text-white"
            }`}
          >
            {onRequest ? (
              "Цена по запросу"
            ) : finishMode && minPrice != null ? (
              <>
                от {formatByn(minPrice)}{" "}
                <span className="text-[11px] font-normal text-white/50 sm:text-[13px]">
                  {primaryUnit}
                </span>
              </>
            ) : (
              <>
                {formatByn(variant.priceByn)}{" "}
                <span className="text-[11px] font-normal text-white/50 sm:text-[13px]">
                  {primaryUnit}
                </span>
              </>
            )}
          </span>
        </div>
        <p className="mt-0.5 min-h-[1rem] truncate font-mono text-[11px] tabular-nums whitespace-nowrap text-white/55 sm:text-xs">
          {pricePerM2 !== null ? `~ ${formatByn(pricePerM2)} / м²` : ""}
        </p>
        {helperParts.length > 0 && (
          <p className="mt-0.5 hidden font-mono text-[12px] tabular-nums text-white/40 sm:block">
            {helperParts.join(" · ")}
          </p>
        )}

        {/* CTA — desktop: stepper + button side by side (on-request → quote link) */}
        <div className="mt-3 hidden items-center gap-2 sm:flex">
          {onRequest ? (
            <Link
              href="/calculator"
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#E07A22] px-3 py-2 text-[13px] font-medium text-[#111113] transition-spec hover:bg-[#F08A32]"
            >
              Заказать расчёт →
            </Link>
          ) : (
          <>
          <div
            role="group"
            aria-label="Количество"
            className="flex items-center rounded-lg border border-white/10 bg-white/5"
          >
            <motion.button
              type="button"
              aria-label="Уменьшить количество"
              whileTap={{ scale: 0.92 }}
              onClick={() => setStepQty(stepQty - 1)}
              className="px-2.5 py-2 text-white/60 transition-spec hover:text-white"
            >
              <Minus size={13} strokeWidth={1.5} />
            </motion.button>
            <span
              aria-live="polite"
              className="w-8 text-center font-mono text-[13px] tabular-nums text-white"
            >
              {stepQty}
            </span>
            <motion.button
              type="button"
              aria-label="Увеличить количество"
              whileTap={{ scale: 0.92 }}
              onClick={() => setStepQty(stepQty + 1)}
              className="px-2.5 py-2 text-white/60 transition-spec hover:text-white"
            >
              <Plus size={13} strokeWidth={1.5} />
            </motion.button>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={addToCart}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium transition-spec ${
              inCart
                ? "bg-[#3D8B52] text-white"
                : "bg-[#E07A22] text-[#111113] hover:bg-[#F08A32]"
            }`}
          >
            <ShoppingCart size={14} strokeWidth={1.5} aria-hidden="true" />
            {inCart ? "В корзине" : "В корзину"}
          </motion.button>
          </>
          )}
        </div>

        {/* CTA — mobile: compact full-width button → inline stepper after add */}
        <div className="mt-2 sm:hidden">
          {onRequest ? (
            <Link
              href="/calculator"
              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#E07A22] px-2 text-[12px] font-semibold text-[#111113] transition-spec hover:bg-[#F08A32]"
            >
              Заказать расчёт →
            </Link>
          ) : (
          <AnimatePresence mode="wait" initial={false}>
            {inCart ? (
              <motion.div
                key="stepper"
                role="group"
                aria-label="Количество"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="flex h-10 w-full items-center justify-between rounded-lg border border-[#3D8B52]/50 bg-[#3D8B52]/15 px-1"
              >
                <motion.button
                  type="button"
                  aria-label="Уменьшить количество"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setStepQty(stepQty - 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-white/70 transition-spec hover:text-white"
                >
                  <Minus size={12} strokeWidth={1.5} />
                </motion.button>
                <span
                  aria-live="polite"
                  className="whitespace-nowrap text-center font-mono text-xs tabular-nums text-white sm:text-sm"
                >
                  {stepQty} шт
                  <span className="hidden sm:inline"> · в корзине</span>
                </span>
                <motion.button
                  type="button"
                  aria-label="Увеличить количество"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setStepQty(stepQty + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-white/70 transition-spec hover:text-white"
                >
                  <Plus size={12} strokeWidth={1.5} />
                </motion.button>
              </motion.div>
            ) : (
              <motion.button
                key="cta"
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={addToCart}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#E07A22] px-2 text-[12px] font-semibold text-[#111113] transition-spec hover:bg-[#F08A32]"
              >
                <ShoppingCart size={13} strokeWidth={1.5} aria-hidden="true" />
                В корзину
              </motion.button>
            )}
          </AnimatePresence>
          )}
        </div>
        </div>
      </div>
    </article>
  );
}
