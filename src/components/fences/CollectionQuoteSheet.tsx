"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useDragControls,
  type PanInfo,
} from "framer-motion";
import { Check, ImageOff, Send, X } from "lucide-react";
import { ConsentCheckbox } from "@/components/ui/ConsentCheckbox";
import {
  formatBelarusPhone,
  handleBelarusPhoneKeyDown,
  isValidBelarusPhone,
} from "@/utils/formatBelarusPhone";
import type {
  FenceCollection,
  FenceCollectionFamily,
} from "@/data/fence-collections";

const EASE = [0.22, 1, 0.36, 1] as const;

// 16px+ on mobile — prevents iOS Safari focus-zoom; slightly tighter on desktop.
// Numeric/technical fields add `font-mono tabular-nums` to match design tokens.
const inputCls =
  "w-full rounded-lg border border-white/15 bg-[#111113] px-3 py-2.5 text-[16px] text-white placeholder:text-white/30 transition-spec focus:border-[#E07A22] focus:outline-none sm:text-[13px]";
const monoCls = "font-mono tabular-nums";
const labelCls =
  "mb-1 block font-mono text-[11px] uppercase tracking-wider text-white/50";

const money = (n: number) =>
  n.toLocaleString("ru-RU", { maximumFractionDigits: 0 });

/** Rough client-side estimate from the collection's reference rate. */
function roughEstimate(
  item: FenceCollection,
  lengthM: string,
  heightM: string
): number | null {
  const rate = item.estimatePriceByn;
  if (rate == null) return null;
  const len = parseFloat(lengthM.replace(",", "."));
  const h = parseFloat(heightM.replace(",", "."));
  const unit = item.priceUnit ?? "м²";
  if (!Number.isFinite(len) || len <= 0) return null;
  if (unit.includes("²")) {
    if (!Number.isFinite(h) || h <= 0) return null;
    return Math.round(len * h * rate);
  }
  return Math.round(len * rate);
}

interface Props {
  open: boolean;
  onClose: () => void;
  collection: FenceCollection | null;
  family: FenceCollectionFamily | null;
  onSelectCollection: (item: FenceCollection) => void;
}

/**
 * Compact bottom-sheet quote request for a specific fence collection.
 * Slides up from the bottom edge on mobile (<768px) and stays a centred
 * bottom sheet on larger screens; swipe-down on the drag handle or backdrop
 * tap closes it.
 */
export function CollectionQuoteSheet({
  open,
  onClose,
  collection,
  family,
  onSelectCollection,
}: Props) {
  const [mounted, setMounted] = useState(false);
  const dragControls = useDragControls();
  const [lengthM, setLengthM] = useState("");
  const [heightM, setHeightM] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [touchedName, setTouchedName] = useState(false);
  const [touchedPhone, setTouchedPhone] = useState(false);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [refId, setRefId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    setLengthM("");
    setHeightM("");
    setName("");
    setPhone("");
    setConsent(false);
    setTouchedName(false);
    setTouchedPhone(false);
    setSending(false);
    setDone(false);
    setRefId("");
    setError(null);
    setImgFailed(false);
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const estimate = useMemo(
    () => (collection ? roughEstimate(collection, lengthM, heightM) : null),
    [collection, lengthM, heightM]
  );

  const nameValid = name.trim().length >= 2;
  const phoneValid = isValidBelarusPhone(phone);
  const canSubmit =
    Boolean(collection) && nameValid && phoneValid && consent && !sending;

  const submit = async () => {
    if (!collection || !canSubmit) return;
    setSending(true);
    setError(null);
    const id = `TIOR-F-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          refId: id,
          section: "fence",
          phone,
          name: name.trim(),
          payload: {
            collectionId: `${family?.slug ?? ""}/${collection.slug}`,
            collectionTitle: collection.title,
            collectionTag: collection.tag,
            familySlug: family?.slug,
            fenceSlug: family?.fenceSlug,
            lengthM: lengthM || undefined,
            heightM: heightM || undefined,
            estimateByn: estimate ?? undefined,
            consent: true,
          },
        }),
      });
      if (!res.ok) throw new Error("send failed");
      setRefId(id);
      setDone(true);
    } catch {
      setError("Не удалось отправить заявку. Попробуйте ещё раз.");
    } finally {
      setSending(false);
    }
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 90 || info.velocity.y > 600) onClose();
  };

  if (!mounted || !collection) return null;
  const item = collection;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="collection-quote"
          className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE }}
        >
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Заявка на расчёт: ${item.title}`}
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={onDragEnd}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.32, ease: EASE }}
            className="relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border-t border-white/15 bg-[#1A1A1D] shadow-2xl sm:my-6 sm:max-h-[calc(100dvh-3rem)] sm:rounded-2xl sm:border"
          >
            {/* Drag handle — swipe down to dismiss */}
            <div
              className="flex cursor-grab touch-none items-center justify-center pb-1 pt-2.5 active:cursor-grabbing sm:hidden"
              onPointerDown={(e) => dragControls.start(e)}
            >
              <span className="h-1.5 w-10 rounded-full bg-white/20" />
            </div>

            {/* Header: selected collection summary */}
            <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 pb-4 pt-4 sm:pt-7">
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#111113]">
                  {imgFailed ? (
                    <div className="flex h-full w-full items-center justify-center">
                      <ImageOff size={18} className="text-white/30" aria-hidden="true" />
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover"
                      onError={() => setImgFailed(true)}
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-[#E07A22]/50 bg-[#E07A22]/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#E07A22]">
                      {item.tag}
                    </span>
                    {item.estimatePriceByn != null && (
                      <span className="font-mono text-[10px] tabular-nums text-white/45">
                        ~{money(item.estimatePriceByn)} BYN/{item.priceUnit ?? "м²"}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1 truncate text-[15px] font-bold tracking-tight text-white">
                    {item.title}
                  </h2>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-white/35">
                    Бесплатный замер · Минск и РБ
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#111113]/80 text-white/70 transition-spec hover:text-white"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4 pt-4">
              {done ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="flex flex-col items-center py-8 text-center"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E07A22]/40 bg-[#E07A22]/10 text-[#E07A22]">
                    <Check size={26} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-white">
                    Заявка отправлена
                  </h3>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/60">
                    Инженер TIOR свяжется с вами в течение рабочего дня для
                    согласования бесплатного замера.
                  </p>
                  <p className="mt-4 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 font-mono text-[13px] tabular-nums text-[#E07A22]">
                    {refId}
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 rounded-lg bg-[#E07A22] px-6 py-2.5 text-sm font-medium text-black transition-spec hover:bg-[#f08d3c]"
                  >
                    Понятно
                  </button>
                </motion.div>
              ) : (
                <div className="space-y-4">
                  {/* Switch fence type */}
                  {family && family.items.length > 1 && (
                    <div>
                      <p className={labelCls}>Коллекция</p>
                      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 no-scrollbar">
                        {family.items.map((opt) => {
                          const active = opt.slug === item.slug;
                          return (
                            <button
                              key={opt.slug}
                              type="button"
                              onClick={() => onSelectCollection(opt)}
                              aria-pressed={active}
                              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] transition-spec ${
                                active
                                  ? "border-[#E07A22] bg-[#E07A22]/15 text-[#E07A22]"
                                  : "border-white/10 bg-white/[0.04] text-white/55 hover:border-white/25 hover:text-white"
                              }`}
                            >
                              {opt.tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Dimensions — optional, live estimate */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="cq-len" className={labelCls}>
                        Длина, м
                      </label>
                      <input
                        id="cq-len"
                        inputMode="decimal"
                        placeholder="60"
                        value={lengthM}
                        onChange={(e) => setLengthM(e.target.value)}
                        className={`${inputCls} ${monoCls}`}
                      />
                    </div>
                    <div>
                      <label htmlFor="cq-h" className={labelCls}>
                        Высота, м
                      </label>
                      <input
                        id="cq-h"
                        inputMode="decimal"
                        placeholder="2.0"
                        value={heightM}
                        onChange={(e) => setHeightM(e.target.value)}
                        className={`${inputCls} ${monoCls}`}
                      />
                    </div>
                  </div>
                  {estimate != null && (
                    <p className="-mt-1 rounded-lg border border-[#E07A22]/25 bg-[#E07A22]/[0.06] px-3 py-2 font-mono text-[11px] tabular-nums text-[#E07A22]">
                      Ориентир по вашим размерам: ≈ {money(estimate)} BYN —
                      точный расчёт после бесплатного замера
                    </p>
                  )}

                  {/* Contacts */}
                  <div>
                    <label htmlFor="cq-name" className={labelCls}>
                      Имя *
                    </label>
                    <input
                      id="cq-name"
                      autoComplete="name"
                      placeholder="Ваше имя"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      onBlur={() => setTouchedName(true)}
                      className={inputCls}
                    />
                    {touchedName && !nameValid && (
                      <p className="mt-1 text-[11px] text-[#E07A22]">
                        Укажите имя
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="cq-phone" className={labelCls}>
                      Телефон *
                    </label>
                    <input
                      id="cq-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="+375 (__) ___-__-__"
                      value={phone}
                      onChange={(e) =>
                        setPhone(formatBelarusPhone(e.target.value))
                      }
                      onKeyDown={handleBelarusPhoneKeyDown}
                      onBlur={() => setTouchedPhone(true)}
                      className={`${inputCls} ${monoCls}`}
                    />
                    {touchedPhone && !phoneValid && (
                      <p className="mt-1 text-[11px] text-[#E07A22]">
                        Введите корректный номер +375
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Pinned footer — consent + submit always visible, never clipped */}
            {!done && (
              <div className="shrink-0 space-y-3 border-t border-white/10 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
                <ConsentCheckbox
                  checked={consent}
                  onChange={setConsent}
                />
                {error && (
                  <p className="text-[12px] text-[#E07A22]">{error}</p>
                )}
                <button
                  type="button"
                  onClick={submit}
                  disabled={!canSubmit}
                  className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-spec duration-200 ${
                    canSubmit
                      ? "bg-[#E07A22] text-black hover:bg-[#f08d3c] active:scale-[0.98]"
                      : "cursor-not-allowed border border-white/10 bg-neutral-800 text-neutral-500"
                  }`}
                >
                  <Send size={15} strokeWidth={1.5} aria-hidden="true" />
                  {sending ? "Отправка…" : "Получить расчёт"}
                </button>
                <p className="text-center font-mono text-[10px] text-white/30">
                  Перезвоним в течение рабочего дня
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
