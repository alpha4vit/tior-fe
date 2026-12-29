"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Ruler, X } from "lucide-react";
import { FENCE_SYSTEMS } from "@/data/fences-data";
import { ConsentCheckbox } from "@/components/ui/ConsentCheckbox";
import {
  formatBelarusPhone,
  handleBelarusPhoneKeyDown,
  isValidBelarusPhone,
} from "@/utils/formatBelarusPhone";

const EASE = [0.22, 1, 0.36, 1] as const;

const OBJECT_TYPES = ["Частный дом", "Дача", "Промзона"] as const;
const COLUMN_TYPES = ["Металлические", "Кирпич / Блок", "На существующие"] as const;
const FILLINGS = [
  "Глухой (жалюзи)",
  "С просветом (ранчо)",
  "Прозрачный (3D)",
] as const;
const GATE_OPTIONS = ["Нужны ворота + калитка", "Только забор"] as const;

const RAL_COLORS = [
  { name: "RAL 7024 Графит", hex: "#4A4A4F" },
  { name: "RAL 8017 Шоколад", hex: "#483C32" },
  { name: "RAL 9005 Чёрный", hex: "#0A0A0A" },
  { name: "RAL 6005 Зелёный", hex: "#156B39" },
  { name: "Под дерево", hex: "#8B5A2B" },
] as const;

/** Direction-aware step slide variants (custom = direction) */
const stepVariants = {
  enter: (d: number) => ({ x: d > 0 ? 28 : -28, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (d: number) => ({ x: d > 0 ? -28 : 28, opacity: 0 }),
};

const inputCls =
  "w-full rounded-lg border border-white/15 bg-[#111113] px-3 py-2.5 font-mono text-[13px] tabular-nums text-white placeholder:text-white/30 transition-spec focus:border-[#E07A22] focus:outline-none";
const labelCls =
  "mb-1 block font-mono text-[11px] uppercase tracking-wider text-white/50";

interface FormState {
  fenceType: string;
  objectType: string;
  columns: string;
  filling: string;
  gates: string;
  lengthM: string;
  heightM: string;
  ral: string;
  name: string;
  phone: string;
  city: string;
}

function Chip({
  active,
  onClick,
  children,
  layoutId,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  /** Shared-element layoutId — one sliding copper highlight per group */
  layoutId: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      whileTap={{ scale: 0.98 }}
      className={`relative overflow-hidden rounded-lg border px-3 py-2 text-left text-[13px] transition-colors ${
        active
          ? "border-[#E07A22] text-white"
          : "border-white/10 bg-white/[0.04] text-white/60 hover:border-white/25 hover:text-white"
      }`}
    >
      {active && (
        <motion.div
          layoutId={layoutId}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className="pointer-events-none absolute inset-0 rounded-lg border border-[#E07A22] bg-[#E07A22]/15"
        />
      )}
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}

/** iOS-style segmented option — borderless segment inside a shared track. */
function SegmentedOption({
  active,
  onClick,
  children,
  layoutId,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  layoutId: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      whileTap={{ scale: 0.97 }}
      className={`relative flex min-h-[44px] items-center justify-center rounded-lg px-2 py-2 text-center text-[11px] leading-snug transition-colors sm:text-xs ${
        active ? "font-medium text-[#E07A22]" : "font-medium text-white/55 hover:text-white/85"
      }`}
    >
      {active && (
        <motion.div
          layoutId={layoutId}
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
          className="pointer-events-none absolute inset-0 rounded-lg border border-white/15 bg-[#232327] shadow-sm"
        />
      )}
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}

/** Shared recessed capsule track wrapping a segmented group. */
function SegmentedTrack({
  cols,
  children,
}: {
  cols: 2 | 3;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`grid gap-1 rounded-xl border border-white/10 bg-[#111113] p-1 ${
        cols === 2 ? "grid-cols-2" : "grid-cols-3"
      }`}
    >
      {children}
    </div>
  );
}

/** RAL color swatch — circular chip with sliding copper ring. */
function RalSwatch({
  name,
  hex,
  active,
  onClick,
}: {
  name: string;
  hex: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={name}
      whileTap={{ scale: 0.94 }}
      className="flex flex-col items-center gap-1.5"
    >
      <span className="relative flex h-9 w-9 items-center justify-center">
        {active && (
          <motion.span
            layoutId="quote-ral-ring"
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="absolute inset-0 rounded-full border-2 border-[#E07A22]"
          />
        )}
        <span
          className="h-7 w-7 rounded-full border border-white/20"
          style={{ backgroundColor: hex }}
        />
      </span>
      <span
        className={`font-mono text-[9.5px] leading-tight ${
          active ? "text-[#E07A22]" : "text-white/45"
        }`}
      >
        {name}
      </span>
    </motion.button>
  );
}

interface FenceQuoteDrawerProps {
  open: boolean;
  onClose: () => void;
  /** Pre-select a fence system (card CTA or subcategory page). */
  initialFenceSlug?: string;
  /** Pre-fill the collection name (e.g. "STRONG-коллекция") from a collection card. */
  initialCollection?: string;
}

export function FenceQuoteDrawer({ open, onClose, initialFenceSlug, initialCollection }: FenceQuoteDrawerProps) {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [consent, setConsent] = useState(false);
  const [collection, setCollection] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [done, setDone] = useState(false);
  const [refId, setRefId] = useState("");
  const [form, setForm] = useState<FormState>({
    fenceType: "",
    objectType: "",
    columns: "",
    filling: "",
    gates: "",
    lengthM: "",
    heightM: "",
    ral: "",
    name: "",
    phone: "",
    city: "",
  });

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const preset = initialFenceSlug
      ? FENCE_SYSTEMS.find((g) => g.slug === initialFenceSlug)
      : undefined;
    setForm((f) => ({
      ...f,
      fenceType: preset?.title ?? f.fenceType,
      columns: preset?.defaultColumns ?? f.columns,
      filling: preset?.defaultFilling ?? f.filling,
    }));
    setStep(1);
    setDirection(1);
    setConsent(false);
    setCollection(initialCollection ?? "");
    setAttempted(false);
    setDone(false);
    setRefId("");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, initialFenceSlug, initialCollection, onClose]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const canNext =
    step === 1
      ? Boolean(form.fenceType && form.objectType && form.columns && form.filling)
      : step === 2
        ? Boolean(form.lengthM && form.heightM && form.gates)
        : true;

  const submit = () => {
    if (!isValidBelarusPhone(form.phone)) {
      setAttempted(true);
      return;
    }
    const id = `TIOR-F-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    setRefId(id);
    setDone(true);
    void fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        refId: id,
        section: "fence",
        phone: form.phone,
        name: form.name,
        city: form.city,
        payload: { ...form, consent, collection: collection || undefined },
      }),
    }).catch(() => {});
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="fence-quote"
          className="fixed inset-0 z-[100]"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE }}
        >
          <motion.div
            className="absolute inset-0 bg-black/60"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
          />
          <motion.div
            className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border-t border-white/15 bg-[#1A1A1D] shadow-2xl"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 pb-4 pt-5">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#E07A22]">
                  Бесплатный замер · Минск и РБ
                </p>
                <h2 className="mt-1 text-lg font-semibold text-white">
                  Расчёт забора под размеры
                </h2>
                <p className="mt-0.5 font-mono text-[11px] tabular-nums text-white/40">
                  ШАГ{" "}
                  <motion.span
                    key={step}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: EASE }}
                    className="inline-block text-white/70"
                  >
                    {step}
                  </motion.span>{" "}
                  / 3{done ? " · ЗАЯВКА ПРИНЯТА" : ""}
                </p>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full rounded-full bg-[#E07A22]"
                    animate={{ width: `${(done ? 3 : step) * (100 / 3)}%` }}
                    transition={{ duration: 0.3, ease: EASE }}
                  />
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
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">
              {done ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="flex h-full flex-col items-center justify-center text-center"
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
                <AnimatePresence mode="wait" custom={direction} initial={false}>
                  <motion.div
                    key={step}
                    custom={direction}
                    variants={stepVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.28, ease: EASE }}
                  >
                  {step === 1 && (
                    <div className="space-y-5">
                      <div>
                        <p className={labelCls}>Тип забора</p>
                        <div className="grid grid-cols-2 gap-2">
                          {FENCE_SYSTEMS.map((g) => (
                            <Chip
                              key={g.slug}
                              active={form.fenceType === g.title}
                              onClick={() => set("fenceType", g.title)}
                              layoutId="quote-fence-type"
                            >
                              {g.title}
                            </Chip>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className={labelCls}>Тип столбов</p>
                        <SegmentedTrack cols={3}>
                          {COLUMN_TYPES.map((c) => (
                            <SegmentedOption
                              key={c}
                              active={form.columns === c}
                              onClick={() => set("columns", c)}
                              layoutId="quote-columns"
                            >
                              {c}
                            </SegmentedOption>
                          ))}
                        </SegmentedTrack>
                      </div>
                      <div>
                        <p className={labelCls}>Заполнение / Просвет</p>
                        <SegmentedTrack cols={3}>
                          {FILLINGS.map((f) => (
                            <SegmentedOption
                              key={f}
                              active={form.filling === f}
                              onClick={() => set("filling", f)}
                              layoutId="quote-filling"
                            >
                              {f}
                            </SegmentedOption>
                          ))}
                        </SegmentedTrack>
                      </div>
                      <div>
                        <p className={labelCls}>Тип объекта</p>
                        <SegmentedTrack cols={3}>
                          {OBJECT_TYPES.map((o) => (
                            <SegmentedOption
                              key={o}
                              active={form.objectType === o}
                              onClick={() => set("objectType", o)}
                              layoutId="quote-object-type"
                            >
                              {o}
                            </SegmentedOption>
                          ))}
                        </SegmentedTrack>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-5">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="fq-len" className={labelCls}>
                            Длина периметра, м
                          </label>
                          <input
                            id="fq-len"
                            inputMode="decimal"
                            placeholder="60"
                            value={form.lengthM}
                            onChange={(e) => set("lengthM", e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label htmlFor="fq-h" className={labelCls}>
                            Высота забора, м
                          </label>
                          <input
                            id="fq-h"
                            inputMode="decimal"
                            placeholder="2.0"
                            value={form.heightM}
                            onChange={(e) => set("heightM", e.target.value)}
                            className={inputCls}
                          />
                        </div>
                      </div>
                      <p className="-mt-2 font-mono text-[11px] text-white/35">
                        Примерные размеры — точный замер бесплатный
                      </p>
                      <div>
                        <p className={labelCls}>Ворота и калитка</p>
                        <SegmentedTrack cols={2}>
                          {GATE_OPTIONS.map((k) => (
                            <SegmentedOption
                              key={k}
                              active={form.gates === k}
                              onClick={() => set("gates", k)}
                              layoutId="quote-gates"
                            >
                              {k}
                            </SegmentedOption>
                          ))}
                        </SegmentedTrack>
                      </div>
                      <div>
                        <p className={labelCls}>Цвет покрытия (RAL)</p>
                        <div className="flex flex-wrap gap-3 rounded-xl border border-white/10 bg-[#111113] p-3">
                          {RAL_COLORS.map((c) => (
                            <RalSwatch
                              key={c.name}
                              name={c.name}
                              hex={c.hex}
                              active={form.ral === c.name}
                              onClick={() => set("ral", c.name)}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-4">
                      <div>
                        <label htmlFor="fq-name" className={labelCls}>
                          Имя
                        </label>
                        <input
                          id="fq-name"
                          placeholder="Ваше имя"
                          value={form.name}
                          onChange={(e) => set("name", e.target.value)}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label htmlFor="fq-phone" className={labelCls}>
                          Телефон
                        </label>
                        <input
                          id="fq-phone"
                          type="tel"
                          inputMode="tel"
                          placeholder="+375 (__) ___-__-__"
                          value={form.phone}
                          onChange={(e) =>
                            set("phone", formatBelarusPhone(e.target.value))
                          }
                          onKeyDown={handleBelarusPhoneKeyDown}
                          className={inputCls}
                        />
                        {attempted && !isValidBelarusPhone(form.phone) && (
                          <p className="mt-1 font-mono text-[11px] text-[#E07A22]">
                            Введите номер полностью: +375 (XX) XXX-XX-XX
                          </p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="fq-city" className={labelCls}>
                          Город / Населённый пункт
                        </label>
                        <input
                          id="fq-city"
                          placeholder="Минск"
                          value={form.city}
                          onChange={(e) => set("city", e.target.value)}
                          className={inputCls}
                        />
                      </div>
                      <div className="rounded-lg border border-[#E07A22]/25 bg-[#E07A22]/[0.06] p-3 font-mono text-[11px] leading-relaxed text-white/55">
                        {form.fenceType}
                        {collection ? ` — ${collection}` : ""} · {form.objectType} ·{" "}
                        {form.lengthM || "—"} м × {form.heightM || "—"} м ·{" "}
                        {form.filling} · {form.columns}
                        {form.gates ? ` · ${form.gates}` : ""}
                        {form.ral ? ` · ${form.ral}` : ""}
                      </div>
                      <ConsentCheckbox checked={consent} onChange={setConsent} />
                    </div>
                  )}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            {/* Footer */}
            {!done && (
              <div className="flex items-center justify-between gap-3 border-t border-white/10 px-5 py-4">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDirection(-1);
                      setStep((s) => s - 1);
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm text-white/80 transition-spec hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
                  >
                    <ArrowLeft size={15} aria-hidden="true" /> Назад
                  </button>
                ) : (
                  <span />
                )}
                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDirection(1);
                      setStep((s) => s + 1);
                    }}
                    disabled={!canNext}
                    className="flex items-center gap-1.5 rounded-lg bg-[#E07A22] px-5 py-2.5 text-sm font-medium text-black transition-spec hover:bg-[#f08d3c] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Далее <ArrowRight size={15} aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={submit}
                    disabled={!consent}
                    className="flex items-center gap-1.5 rounded-lg bg-[#E07A22] px-5 py-2.5 text-sm font-medium text-black transition-spec hover:bg-[#f08d3c] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Ruler size={15} aria-hidden="true" /> Отправить на расчёт
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
