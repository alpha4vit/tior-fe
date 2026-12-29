"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Send, X } from "lucide-react";
import { ConsentCheckbox } from "@/components/ui/ConsentCheckbox";
import {
  formatBelarusPhone,
  handleBelarusPhoneKeyDown,
  isValidBelarusPhone,
} from "@/utils/formatBelarusPhone";
import type { EstimateSpec } from "./estimate-types";
import { SCENARIO_META } from "./wizard-config";
import { formatByn } from "./format";

const EASE = [0.22, 1, 0.36, 1] as const;
const inputCls =
  "h-12 w-full rounded-xl border border-white/15 bg-[#111113] px-3.5 text-base text-white placeholder:text-white/30 transition-spec focus:border-[#E07A22] focus:outline-none";

interface Props {
  open: boolean;
  onClose: () => void;
  spec: EstimateSpec;
}

export function EstimateReviewModal({ open, onClose, spec }: Props) {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    setPhone("");
    setConsent(false);
    setAttempted(false);
    setDone(false);
    setError(null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  const submit = async () => {
    if (!isValidBelarusPhone(phone)) {
      setAttempted(true);
      return;
    }
    if (!consent) {
      setAttempted(true);
      return;
    }
    setSending(true);
    setError(null);
    const refId = `TIOR-E-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          refId,
          section: "estimate",
          phone,
          payload: {
            refId,
            scenario: spec.scenario,
            mode: spec.scenario,
            params: spec.params,
            info: spec.info,
            lines: spec.lines.map((line) => ({
              section: line.section,
              category: line.category,
              title: line.title,
              subtitle: line.subtitle,
              note: line.note,
              sku: line.sku,
              colorName: line.colorName,
              qty: line.qty,
              unit: line.unitLabel,
              priceByn: line.priceByn,
              subtotalByn: line.subtotalByn,
              onRequest: line.onRequest,
            })),
            groups: spec.groups,
            totalByn: spec.totalByn,
            totalWeightKg: spec.totalWeightKg,
            totalPallets: spec.totalPallets,
            onRequestCount: spec.onRequestCount,
            consent: true,
          },
        }),
      });
      if (!res.ok) throw new Error("send failed");
      setDone(true);
    } catch {
      setError("Не удалось отправить. Попробуйте ещё раз или позвоните нам.");
    } finally {
      setSending(false);
    }
  };

  if (!mounted) return null;

  const scenarioLabel = SCENARIO_META[spec.scenario].label;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE }}
        >
          <div
            className="absolute inset-0 bg-black/65 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Отправить смету инженеру"
            initial={
              reduced
                ? { opacity: 0 }
                : { y: 32, opacity: 0, scale: 0.98 }
            }
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={
              reduced
                ? { opacity: 0 }
                : { y: 24, opacity: 0, scale: 0.98 }
            }
            transition={{ duration: reduced ? 0.15 : 0.25, ease: EASE }}
            className="relative mx-3 mb-3 max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/10 bg-[#1A1A1D] p-5 shadow-2xl sm:mx-4 sm:mb-0 sm:p-6"
            style={{
              marginBottom: "max(0.75rem, env(safe-area-inset-bottom))",
            }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть"
              className="absolute right-2.5 top-2.5 flex h-12 w-12 items-center justify-center rounded-xl text-white/40 transition-spec hover:bg-white/5 hover:text-white"
            >
              <X size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>

            {done ? (
              <div className="py-6 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#E07A22]/40 bg-[#E07A22]/10">
                  <Check
                    size={22}
                    className="text-[#E07A22]"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </div>
                <h2 className="text-[16px] font-bold text-white">
                  Смета отправлена инженеру
                </h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-white/50">
                  Мы свяжемся с вами в течение рабочего дня для уточнения
                  деталей и финального расчёта.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-5 min-h-12 rounded-xl border border-white/15 px-5 text-[13px] font-medium text-white/75 transition-spec hover:border-white/30 hover:text-white"
                >
                  Закрыть
                </button>
              </div>
            ) : (
              <>
                <div className="pr-10">
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#E07A22]">
                    {scenarioLabel} ·{" "}
                    {spec.catalogLines === 0
                      ? "по запросу"
                      : formatByn(spec.totalByn)}
                  </div>
                  <h2 className="mt-1.5 text-[16px] font-bold tracking-tight text-white">
                    Отправить смету на проверку инженеру
                  </h2>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/45">
                    Инженер проверит расчёт, уточнит логистику
                    {spec.onRequestCount > 0
                      ? " и позиции по запросу"
                      : ""}{" "}
                    и перезвонит с финальной ценой.
                  </p>
                </div>

                <div className="mt-4 space-y-3.5">
                  <div>
                    <label
                      htmlFor="calc-review-phone"
                      className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-white/40"
                    >
                      Телефон *
                    </label>
                    <input
                      id="calc-review-phone"
                      className={`${inputCls} font-mono tabular-nums`}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      enterKeyHint="send"
                      placeholder="+375 (__) ___-__-__"
                      value={phone}
                      onChange={(event) =>
                        setPhone(formatBelarusPhone(event.target.value))
                      }
                      onKeyDown={handleBelarusPhoneKeyDown}
                      aria-invalid={attempted && !isValidBelarusPhone(phone)}
                    />
                    {attempted && !isValidBelarusPhone(phone) && (
                      <p className="mt-1.5 text-[11.5px] text-[#F08A32]">
                        Введите корректный номер +375
                      </p>
                    )}
                  </div>

                  <ConsentCheckbox
                    checked={consent}
                    onChange={setConsent}
                    invalid={attempted && !consent}
                  />
                  {attempted && !consent && (
                    <p className="-mt-2 text-[11.5px] text-[#F08A32]">
                      Нужно согласие на обработку персональных данных
                    </p>
                  )}

                  {error && (
                    <p className="text-[12px] leading-snug text-[#F08A32]">
                      {error}
                    </p>
                  )}

                  <motion.button
                    type="button"
                    onClick={submit}
                    disabled={sending}
                    whileTap={reduced ? undefined : { scale: 0.97 }}
                    transition={{ duration: 0.15, ease: EASE }}
                    className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#E07A22] px-4 text-[14px] font-semibold text-[#111113] transition-spec hover:bg-[#F08A32] disabled:cursor-wait disabled:opacity-60"
                  >
                    <Send size={15} strokeWidth={1.8} aria-hidden="true" />
                    {sending ? "Отправка…" : "Отправить смету"}
                  </motion.button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
