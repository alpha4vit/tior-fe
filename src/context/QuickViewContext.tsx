"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import type { ProductDto } from "@/types/catalog";
import { ProductQuickViewDrawer } from "@/components/product/ProductQuickViewDrawer";

interface QuickViewState {
  product: ProductDto;
  variantId?: string;
}

interface QuickViewContextValue {
  openQuickView: (product: ProductDto, variantId?: string) => void;
  closeQuickView: () => void;
}

const QuickViewContext = createContext<QuickViewContextValue | null>(null);

export function useQuickView(): QuickViewContextValue {
  const ctx = useContext(QuickViewContext);
  if (!ctx) throw new Error("useQuickView must be used within QuickViewProvider");
  return ctx;
}

/**
 * Global product quick-view: any component can open the bottom sheet for a
 * product (optionally pre-selecting a variant). Must live inside CartProvider
 * because ProductDetailView writes to the cart.
 */
export function QuickViewProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<QuickViewState | null>(null);

  const openQuickView = useCallback(
    (product: ProductDto, variantId?: string) => setView({ product, variantId }),
    []
  );
  const closeQuickView = useCallback(() => setView(null), []);

  return (
    <QuickViewContext.Provider value={{ openQuickView, closeQuickView }}>
      {children}
      <ProductQuickViewDrawer
        product={view?.product ?? null}
        initialVariantId={view?.variantId}
        onClose={closeQuickView}
      />
    </QuickViewContext.Provider>
  );
}
