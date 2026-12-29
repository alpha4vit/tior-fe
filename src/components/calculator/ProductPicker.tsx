"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ProductDto } from "@/types/catalog";
import { ProductThumb } from "./ColorSwatchPicker";
import {
  describeProductPrice,
  describeProductVariants,
  describeVariantPrice,
  getProductRalOptions,
  isRalVariantProduct,
} from "./catalog-model";

const EASE = [0.22, 1, 0.36, 1] as const;

interface ProductPickerProps {
  products: ProductDto[];
  selectedProductId: string | null;
  selectedVariantId: string | null;
  onSelectProduct: (productId: string) => void;
  onSelectVariant: (variantId: string) => void;
}

/** Catalog product list with thumbnails and finish/coating variant chips. */
export function ProductPicker({
  products,
  selectedProductId,
  selectedVariantId,
  onSelectProduct,
  onSelectVariant,
}: ProductPickerProps) {
  const reduced = useReducedMotion();

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#1A1A1D] p-5 text-[13px] leading-relaxed text-white/50">
        Для этого типа заполнения позиции каталога уточняются у менеджера.
        Продолжите — стоимость войдёт в смету как «по запросу».
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {products.map((product) => {
        const selected = product.id === selectedProductId;
        const ral = isRalVariantProduct(product);
        const ralCount = ral ? getProductRalOptions(product).length : 0;
        const variants = product.variants;
        const activeVariantId =
          variants.find((v) => v.id === selectedVariantId)?.id ??
          variants[0]?.id ??
          null;

        return (
          <div
            key={product.id}
            className={`overflow-hidden rounded-2xl border transition-spec ${
              selected
                ? "border-[#E07A22]/70 bg-[#E07A22]/[0.06]"
                : "border-white/10 bg-[#1A1A1D] hover:border-white/25"
            }`}
          >
            <motion.button
              type="button"
              aria-pressed={selected}
              whileTap={reduced ? undefined : { scale: 0.99 }}
              transition={{ duration: 0.15, ease: EASE }}
              onClick={() => onSelectProduct(product.id)}
              className="flex min-h-[72px] w-full items-center gap-3 p-3 text-left"
            >
              <span className="block h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#111113]">
                <ProductThumb
                  src={variants[0]?.imageUrl}
                  alt={product.title}
                />
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex items-start justify-between gap-2">
                  <span
                    className={`block text-[13.5px] font-semibold leading-snug tracking-[-0.005em] ${
                      selected ? "text-white" : "text-white/85"
                    }`}
                  >
                    {product.title}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      selected
                        ? "border-[#E07A22] bg-[#E07A22]"
                        : "border-white/20"
                    }`}
                  >
                    <svg viewBox="0 0 12 12" className="h-3 w-3">
                      <motion.path
                        d="M2.2 6.4 4.7 8.9 9.8 3.2"
                        fill="none"
                        stroke="#111113"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={false}
                        animate={{
                          pathLength: selected ? 1 : 0,
                          opacity: selected ? 1 : 0,
                        }}
                        transition={{ duration: reduced ? 0 : 0.15, ease: EASE }}
                      />
                    </svg>
                  </span>
                </span>

                <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-mono text-[11.5px] font-medium tabular-nums leading-none text-[#F08A32]">
                    {describeProductPrice(product)}
                  </span>
                  <span className="font-mono text-[10px] leading-none text-white/35">
                    ·{" "}
                    {ral
                      ? `${ralCount} ${ralCount === 1 ? "оттенок" : ralCount < 5 ? "оттенка" : "оттенков"} RAL`
                      : describeProductVariants(product)}
                  </span>
                </span>
              </span>
            </motion.button>

            {selected && !ral && variants.length > 1 && (
              <div className="border-t border-white/[0.07] px-3 pb-3 pt-2.5">
                <span className="mb-2 block font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/35">
                  Исполнение / покрытие
                </span>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {variants.map((variant) => {
                    const vSelected = variant.id === activeVariantId;
                    return (
                      <motion.button
                        key={variant.id}
                        type="button"
                        aria-pressed={vSelected}
                        whileTap={reduced ? undefined : { scale: 0.97 }}
                        transition={{ duration: 0.15, ease: EASE }}
                        onClick={() => onSelectVariant(variant.id)}
                        className={`flex min-h-12 items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-spec ${
                          vSelected
                            ? "border-[#E07A22]/60 bg-[#E07A22]/[0.12]"
                            : "border-white/10 bg-[#111113]/60 hover:border-white/25"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 rounded-full border border-white/20"
                          style={{ backgroundColor: variant.swatchHex }}
                        />
                        <span className="min-w-0 flex-1">
                          <span
                            className={`block truncate text-[12px] leading-tight ${
                              vSelected ? "text-white" : "text-white/75"
                            }`}
                          >
                            {variant.colorName}
                          </span>
                          <span className="mt-0.5 block font-mono text-[10.5px] tabular-nums leading-tight text-white/45">
                            {describeVariantPrice(variant, product)}
                          </span>
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {selected && ral && (
              <div className="border-t border-white/[0.07] px-3 py-2.5 text-[11.5px] leading-snug text-white/40">
                Оттенок RAL выбирается на следующем шаге ·{" "}
                <span className="font-mono tabular-nums text-white/60">
                  {ralCount}
                </span>{" "}
                в каталоге
              </div>
            )}

            {selected && !ral && variants.length <= 1 && (
              <div className="border-t border-white/[0.07] px-3 py-2.5 font-mono text-[10.5px] leading-snug text-white/40">
                {variants[0]?.colorName}
                {variants[0]?.sizeLabel ? ` · ${variants[0].sizeLabel}` : ""}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
