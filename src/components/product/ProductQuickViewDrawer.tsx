"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useDragControls } from "framer-motion";
import { X } from "lucide-react";
import type { ProductDto } from "@/types/catalog";
import { ProductDetailView } from "./ProductDetailView";
import { useCart } from "@/context/CartContext";

const EASE = [0.22, 1, 0.36, 1] as const;

interface ProductQuickViewDrawerProps {
  product: ProductDto | null;
  /** Pre-selected variant id (e.g. from a cart item). */
  initialVariantId?: string;
  onClose: () => void;
}

export function ProductQuickViewDrawer({
  product,
  initialVariantId,
  onClose,
}: ProductQuickViewDrawerProps) {
  const [mounted, setMounted] = useState(false);
  const dragControls = useDragControls();
  const pathname = usePathname();
  const { openCart } = useCart();
  const lastProduct = useRef<ProductDto | null>(null);

  if (product) lastProduct.current = product;
  const shownProduct = product ?? lastProduct.current;

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [product, onClose]);

  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {product && shownProduct && (
        <motion.div
          key="quick-view"
          className="fixed inset-0 z-[100]"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
        >
          <motion.div
            className="absolute inset-0 bg-black/60"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          />

          <motion.div
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 100 || info.velocity.y > 500) onClose();
            }}
            className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border-t border-white/15 bg-[#1A1A1D] shadow-2xl md:h-[90dvh]"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            {/* Drag handle — mobile only; only this strip initiates swipe-to-close */}
            <div
              className="flex touch-none justify-center px-3 pb-3 pt-3.5 md:hidden"
              aria-hidden="true"
              onPointerDown={(e) => dragControls.start(e)}
            >
              <span className="h-1 w-10 rounded-full bg-white/20" />
            </div>

            {/* Floating close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть"
              className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#111113]/80 text-white/70 backdrop-blur-md transition-spec hover:text-white md:right-5 md:top-5"
            >
              <X size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>

            {/* Content */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain md:overflow-hidden">
              <ProductDetailView
                key={`${shownProduct.id}:${initialVariantId ?? ""}`}
                product={shownProduct}
                initialVariantId={initialVariantId}
                onAdded={() => {
                  onClose();
                  openCart();
                }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
