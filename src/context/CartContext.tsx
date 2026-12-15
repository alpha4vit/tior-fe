"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ProductDto, ProductVariantDto } from "@/types/catalog";
import { getVariantSpecs } from "@/services/catalog-api";

const STORAGE_KEY = "tior_cart_v1";

export interface CartItem {
  variantId: string;
  productId: string;
  sku: string;
  title: string;
  colorName: string;
  swatchHex: string;
  imageUrl: string;
  /** Unit price in BYN for `unitLabel` */
  priceByn: number;
  quantity: number;
  unitLabel: "шт." | "м²";
  consumptionPerM2?: number | null;
  itemsPerPallet?: number | null;
  weightKg: number;
}

export type CartItemInput = Omit<CartItem, "quantity">;

/** Builds a cart line from a catalog product + selected variant. */
export function buildCartItem(
  product: ProductDto,
  variant: ProductVariantDto
): CartItemInput {
  const resolved = getVariantSpecs(product, variant);
  return {
    variantId: variant.id,
    productId: product.id,
    sku: variant.sku,
    title: product.title,
    colorName: variant.colorName,
    swatchHex: variant.swatchHex,
    imageUrl: variant.imageUrl,
    priceByn: variant.priceByn,
    unitLabel: product.baseUnit === "M2" ? "м²" : "шт.",
    consumptionPerM2: resolved.consumptionPerM2,
    itemsPerPallet: resolved.itemsPerPallet,
    weightKg: resolved.specs.weightKg,
  };
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  hydrated: boolean;
  totalItemsCount: number;
  totalPriceByn: number;
  totalWeightKg: number;
  totalPallets: number;
  addItem: (item: CartItemInput, qty: number) => void;
  updateQuantity: (variantId: string, qty: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Load persisted cart once on mount (SSR-safe: no hydration mismatch)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // corrupted storage — start fresh
    }
    setHydrated(true);
  }, []);

  // Persist on every change after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage full / unavailable — non-fatal
    }
  }, [items, hydrated]);

  const addItem = useCallback((item: CartItemInput, qty: number) => {
    if (qty <= 0) return;
    setItems((prev) => {
      const existing = prev.find((i) => i.variantId === item.variantId);
      if (existing) {
        return prev.map((i) =>
          i.variantId === item.variantId
            ? { ...i, quantity: i.quantity + qty }
            : i
        );
      }
      return [...prev, { ...item, quantity: qty }];
    });
  }, []);

  const updateQuantity = useCallback((variantId: string, qty: number) => {
    setItems((prev) =>
      qty <= 0
        ? prev.filter((i) => i.variantId !== variantId)
        : prev.map((i) => (i.variantId === variantId ? { ...i, quantity: qty } : i))
    );
  }, []);

  const removeItem = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const totals = useMemo(() => {
    let count = 0;
    let price = 0;
    let weightKg = 0;
    let pallets = 0;
    for (const i of items) {
      count += i.quantity;
      price += i.quantity * i.priceByn;
      weightKg += i.quantity * i.weightKg;
      if (i.itemsPerPallet && i.itemsPerPallet > 0) {
        pallets += Math.ceil(i.quantity / i.itemsPerPallet);
      }
    }
    return {
      totalItemsCount: count,
      totalPriceByn: price,
      totalWeightKg: weightKg,
      totalPallets: pallets,
    };
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isOpen,
      hydrated,
      ...totals,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      openCart,
      closeCart,
    }),
    [items, isOpen, hydrated, totals, addItem, updateQuantity, removeItem, clearCart, openCart, closeCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
