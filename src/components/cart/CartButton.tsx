"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { CartDrawer } from "./CartDrawer";
import { pluralizeRu } from "@/utils/pluralize";

const EASE = [0.22, 1, 0.36, 1] as const;

export function CartButton({ variant = "dark" }: { variant?: "light" | "dark" | "azure" }) {
  const { totalItemsCount, openCart, hydrated } = useCart();

  const cartCls =
    variant === "dark"
      ? "bg-[#E07A22] text-[#111113] hover:bg-[#F08A32]"
      : variant === "azure"
        ? "bg-[#0E7490] text-white hover:bg-[#0284C7]"
        : "bg-[#141416] text-white hover:bg-[#27272A]";

  return (
    <>
      <motion.button
        type="button"
        onClick={openCart}
        aria-label={`Корзина, ${totalItemsCount} ${pluralizeRu(totalItemsCount, ["позиция", "позиции", "позиций"])}`}
        whileTap={{ scale: 0.95 }}
        className={`relative flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-medium transition-spec ${cartCls}`}
      >
        <ShoppingCart size={14} strokeWidth={1.5} aria-hidden="true" />
        <span className="hidden sm:inline">Корзина</span>
        <AnimatePresence mode="popLayout" initial={false}>
          {hydrated && totalItemsCount > 0 && (
            <motion.span
              key={totalItemsCount}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ duration: 0.2, ease: EASE }}
              className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#111113]/90 px-1 font-mono text-[10px] font-medium tabular-nums text-white"
            >
              {totalItemsCount}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
      <CartDrawer />
    </>
  );
}
