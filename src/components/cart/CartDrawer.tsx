"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { CatalogImage } from "@/components/CatalogImage";
import { CheckCircle2, Minus, Plus, ShoppingCart, Trash2, Truck, X } from "lucide-react";
import { useCart, type CartItem } from "@/context/CartContext";
import { useQuickView } from "@/context/QuickViewContext";
import { ConsentCheckbox } from "@/components/ui/ConsentCheckbox";
import {
  formatBelarusPhone,
  handleBelarusPhoneKeyDown,
  isValidBelarusPhone,
} from "@/utils/formatBelarusPhone";
import { getProductById } from "@/services/catalog-api";

const EASE = [0.22, 1, 0.36, 1] as const;

function formatByn(value: number): string {
  return `${value.toFixed(2).replace(".", ",")} BYN`;
}

function formatQty(qty: number): string {
  return Number.isInteger(qty) ? String(qty) : qty.toFixed(2).replace(".", ",");
}

const inputCls =
  "w-full rounded-lg border border-white/15 bg-[#111113] px-3 py-2 font-mono text-[13px] tabular-nums text-white placeholder:text-white/30 transition-spec focus:border-[#E07A22] focus:outline-none";

const labelCls =
  "mb-1 block font-mono text-[11px] uppercase tracking-wider text-white/50";

function CartItemRow({ item }: { item: CartItem }) {
  const { updateQuantity, removeItem, closeCart } = useCart();
  const { openQuickView } = useQuickView();
  const step = item.unitLabel === "м²" ? 0.5 : 1;
  const subtotal = item.quantity * item.priceByn;

  const openProduct = async () => {
    const product = await getProductById(item.productId);
    if (!product) return;
    closeCart();
    openQuickView(product, item.variantId);
  };

  return (
    <li className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3">
      <button
        type="button"
        onClick={openProduct}
        aria-label={`Открыть: ${item.title}`}
        className="relative h-14 w-14 shrink-0 cursor-pointer overflow-hidden rounded-lg bg-[radial-gradient(circle_at_center,#222226_0%,#111113_100%)] transition-spec hover:ring-1 hover:ring-[#E07A22]/60"
      >
        <CatalogImage
          src={item.imageUrl}
          alt={item.title}
          fill
          sizes="56px"
          className="object-cover"
        />
      </button>
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={openProduct}
          className="block w-full cursor-pointer truncate text-left text-[13px] font-medium leading-snug text-white transition-colors hover:text-[#E07A22]"
        >
          {item.title}
        </button>
        <p className="mt-0.5 flex items-center gap-1.5 truncate font-mono text-[11px] tabular-nums text-white/50">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-white/20"
            style={{ backgroundColor: item.swatchHex }}
          />
          {item.colorName} · {item.sku}
        </p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Количество"
            className="flex items-center rounded-lg border border-white/10 bg-white/5"
          >
            <button
              type="button"
              aria-label="Уменьшить количество"
              onClick={() =>
                updateQuantity(item.variantId, item.quantity - step)
              }
              className="px-2 py-1 text-white/60 transition-spec hover:text-white"
            >
              <Minus size={12} strokeWidth={1.5} />
            </button>
            <span className="w-10 text-center font-mono text-[12px] tabular-nums text-white">
              {formatQty(item.quantity)}
            </span>
            <button
              type="button"
              aria-label="Увеличить количество"
              onClick={() =>
                updateQuantity(item.variantId, item.quantity + step)
              }
              className="px-2 py-1 text-white/60 transition-spec hover:text-white"
            >
              <Plus size={12} strokeWidth={1.5} />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[13px] tabular-nums text-white">
              {formatByn(subtotal)}
            </span>
            <button
              type="button"
              aria-label={`Удалить ${item.title}`}
              onClick={() => removeItem(item.variantId)}
              className="rounded-md p-1.5 text-white/40 transition-spec hover:text-[#E07A22]"
            >
              <Trash2 size={14} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    totalItemsCount,
    totalPriceByn,
    totalWeightKg,
    totalPallets,
    clearCart,
  } = useCart();

  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const dragControls = useDragControls();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [delivery, setDelivery] = useState<"manipulator" | "pickup">("manipulator");
  const [submitting, setSubmitting] = useState(false);
  const [orderNo, setOrderNo] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Reset form + confirmation whenever the drawer closes
  useEffect(() => {
    if (isOpen) return;
    const t = window.setTimeout(() => {
      setName("");
      setPhone("");
      setAddress("");
      setDelivery("manipulator");
      setSubmitting(false);
      setOrderNo(null);
      setFormError("");
      setConsent(false);
    }, 400);
    return () => window.clearTimeout(t);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeCart]);

  const submitOrder = () => {
    if (!consent) {
      setFormError("Подтвердите согласие на обработку персональных данных");
      return;
    }
    if (name.trim().length < 2) {
      setFormError("Укажите имя");
      return;
    }
    if (!isValidBelarusPhone(phone)) {
      setFormError("Укажите корректный телефон +375 (XX) XXX-XX-XX");
      return;
    }
    setFormError("");
    setSubmitting(true);
    window.setTimeout(() => {
      setOrderNo(`TIOR-${1000 + Math.floor(Math.random() * 9000)}`);
      clearCart();
      setSubmitting(false);
    }, 600);
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cart"
          className="fixed inset-0 z-[110]"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
        >
          <motion.div
            className="absolute inset-0 bg-black/60"
            onClick={closeCart}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Корзина"
            drag={isMobile ? "y" : false}
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={isMobile ? { top: 0, bottom: 0 } : undefined}
            dragElastic={isMobile ? { top: 0, bottom: 0.6 } : undefined}
            onDragEnd={(_, info) => {
              if (isMobile && (info.offset.y > 100 || info.velocity.y > 500)) {
                closeCart();
              }
            }}
            className={
              isMobile
                ? "absolute inset-x-0 bottom-0 flex min-h-[68dvh] max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-white/15 bg-[#1A1A1D] shadow-2xl"
                : "absolute inset-y-0 right-0 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#1A1A1D] shadow-2xl"
            }
            initial={isMobile ? { y: "100%" } : { x: "100%" }}
            animate={isMobile ? { y: 0 } : { x: 0 }}
            exit={isMobile ? { y: "100%" } : { x: "100%" }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            {/* Drag handle — mobile bottom sheet only; only this strip starts swipe-to-close */}
            <div
              className="flex touch-none justify-center px-3 pb-2 pt-3 md:hidden"
              aria-hidden="true"
              onPointerDown={(e) => dragControls.start(e)}
            >
              <span className="h-1 w-10 rounded-full bg-white/20" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5 sm:px-5">
              <p className="flex items-center gap-2 text-[15px] font-semibold text-white">
                <ShoppingCart size={16} strokeWidth={1.5} aria-hidden="true" className="text-[#E07A22]" />
                Корзина
                <span className="font-mono text-[12px] tabular-nums text-white/50">
                  · {totalItemsCount}
                </span>
              </p>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Закрыть корзину"
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/60 transition-spec hover:bg-white/10 hover:text-white"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            {items.length === 0 && !orderNo ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <ShoppingCart size={40} strokeWidth={1} className="text-white/20" aria-hidden="true" />
                <div>
                  <p className="text-[16px] font-semibold text-white">Корзина пуста</p>
                  <p className="mt-1 text-[13px] text-white/50">
                    Добавьте материалы из каталога — менеджер рассчитает доставку.
                  </p>
                </div>
                <Link
                  href="/catalog/kirpich-i-bloki"
                  onClick={closeCart}
                  className="rounded-lg bg-[#E07A22] px-5 py-2.5 text-[14px] font-semibold text-[#111113] transition-spec hover:bg-[#F08A32]"
                >
                  Перейти в каталог
                </Link>
              </div>
            ) : orderNo ? (
              /* Confirmation */
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <CheckCircle2 size={44} strokeWidth={1.25} className="text-[#3D8B52]" aria-hidden="true" />
                <div>
                  <p className="font-mono text-[12px] uppercase tracking-widest text-[#E07A22]">
                    Заявка принята
                  </p>
                  <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-white">
                    {orderNo}
                  </p>
                  <p className="mx-auto mt-2 max-w-[260px] text-[13px] leading-relaxed text-white/60">
                    Менеджер свяжется с вами в течение 15 минут для подтверждения
                    сметы и доставки.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeCart}
                  className="rounded-lg border border-white/20 bg-white/5 px-5 py-2.5 text-[14px] font-medium text-white/80 transition-spec hover:border-white/40 hover:text-white"
                >
                  Продолжить покупки
                </button>
              </div>
            ) : (
              <>
                {/* Items */}
                <ul className="flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-4 py-3.5 sm:px-5">
                  {items.map((item) => (
                    <CartItemRow key={item.variantId} item={item} />
                  ))}
                </ul>

                {/* Logistics summary */}
                <div className="border-t border-white/10 px-4 py-3 sm:px-5">
                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-3 text-center">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-white/40">
                        Итого, BYN
                      </p>
                      <p className="mt-0.5 font-mono text-[15px] font-medium tabular-nums text-[#E07A22]">
                        {formatByn(totalPriceByn)}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-white/40">
                        Вес, {totalWeightKg >= 1000 ? "т" : "кг"}
                      </p>
                      <p className="mt-0.5 font-mono text-[15px] font-medium tabular-nums text-white">
                        {totalWeightKg >= 1000
                          ? (totalWeightKg / 1000).toFixed(2).replace(".", ",")
                          : Math.round(totalWeightKg)}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-white/40">
                        Поддонов
                      </p>
                      <p className="mt-0.5 font-mono text-[15px] font-medium tabular-nums text-white">
                        {totalPallets || "—"}
                      </p>
                    </div>
                  </div>

                  {/* Order form */}
                  <div className="mt-3 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label htmlFor="cart-name" className={labelCls}>Имя</label>
                        <input
                          id="cart-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Иван"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label htmlFor="cart-phone" className={labelCls}>Телефон</label>
                        <input
                          id="cart-phone"
                          type="tel"
                          inputMode="tel"
                          value={phone}
                          onChange={(e) =>
                            setPhone(formatBelarusPhone(e.target.value))
                          }
                          onKeyDown={handleBelarusPhoneKeyDown}
                          placeholder="+375 (__) ___-__-__"
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="cart-address" className={labelCls}>
                        Населённый пункт / адрес <span className="text-white/30">(необязательно)</span>
                      </label>
                      <input
                        id="cart-address"
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Минск, ул. ..."
                        className={inputCls}
                      />
                    </div>

                    {/* Delivery toggle */}
                    <div
                      role="group"
                      aria-label="Способ получения"
                      className="grid grid-cols-2 gap-1 rounded-lg border border-white/10 bg-[#111113] p-1"
                    >
                      {(
                        [
                          ["manipulator", "Доставка манипулятором"],
                          ["pickup", "Самовывоз"],
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={delivery === key}
                          onClick={() => setDelivery(key)}
                          className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[12px] font-medium transition-spec ${
                            delivery === key
                              ? "bg-[#E07A22] text-[#111113]"
                              : "text-white/60 hover:text-white"
                          }`}
                        >
                          {key === "manipulator" && (
                            <Truck size={12} strokeWidth={1.5} aria-hidden="true" />
                          )}
                          {label}
                        </button>
                      ))}
                    </div>

                    {formError && (
                      <p className="font-mono text-[11px] tabular-nums text-[#E07A22]">
                        {formError}
                      </p>
                    )}

                    <ConsentCheckbox
                      checked={consent}
                      onChange={(v) => {
                        setConsent(v);
                        if (v) setFormError("");
                      }}
                      invalid={Boolean(formError) && !consent}
                    />

                    <button
                      type="button"
                      onClick={submitOrder}
                      disabled={submitting || !consent}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#E07A22] px-4 py-2.5 text-[14px] font-semibold text-[#111113] transition-spec hover:bg-[#F08A32] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting ? "Отправка заявки…" : "Оформить заявку"}
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
