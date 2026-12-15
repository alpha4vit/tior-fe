"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CatalogImage } from "@/components/CatalogImage";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import type { ProductDto, ProductVariantDto } from "@/types/catalog";
import { calculateDisplayPrice, getVariantSpecs } from "@/services/catalog-api";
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
  const [variantId, setVariantId] = useState(product.variants[0]?.id);
  const [qty, setQty] = useState(1);
  const { items, addItem, updateQuantity } = useCart();

  const variant: ProductVariantDto | undefined =
    product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  if (!variant) return null;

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
  ].filter(Boolean);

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
          {product.brand} · {variant.colorName} · {variant.surfaceFinish}
        </p>
        {product.shortDescription && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-white/60">
            {product.shortDescription}
          </p>
        )}

        {/* Swatches */}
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

        {/* Spec strip */}
        <p className="mt-2 truncate border-t border-white/10 pt-2 font-mono text-[10px] tabular-nums text-white/50 sm:mt-3 sm:pt-3 sm:text-xs">
          {specParts.join(" · ")}
        </p>

        {/* Price + CTA pinned to bottom */}
        <div className="mt-auto pt-3">
        {/* Price */}
        <div className="flex items-baseline justify-between gap-2">
          <span
            aria-live="polite"
            className="font-mono text-[15px] font-medium tabular-nums text-white sm:text-[18px]"
          >
            {formatByn(variant.priceByn)}{" "}
            <span className="text-[11px] font-normal text-white/50 sm:text-[13px]">
              {primaryUnit}
            </span>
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

        {/* CTA — desktop: stepper + button side by side */}
        <div className="mt-3 hidden items-center gap-2 sm:flex">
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
        </div>

        {/* CTA — mobile: compact full-width button → inline stepper after add */}
        <div className="mt-2 sm:hidden">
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
        </div>
        </div>
      </div>
    </article>
  );
}
