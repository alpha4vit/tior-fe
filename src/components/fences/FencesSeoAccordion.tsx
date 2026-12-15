"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { FENCES_FAQ } from "@/data/fences-faq";

const EASE = [0.22, 1, 0.36, 1] as const;

function FaqRow({ q, a, index }: { q: string; a: string; index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-white/10 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.03] lg:px-5"
      >
        <span className="flex items-baseline gap-3">
          <span className="font-mono text-[11px] tabular-nums text-[#E07A22]">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="text-[13.5px] font-medium leading-snug text-white/85">
            {q}
          </span>
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2, ease: EASE }}
          className="shrink-0 text-[#E07A22]"
        >
          <ChevronDown size={16} strokeWidth={1.5} aria-hidden="true" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="overflow-hidden"
          >
            <p className="px-4 pb-4 pl-11 text-[13px] leading-relaxed text-white/55 lg:px-5 lg:pl-12">
              {a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Collapsible SEO text block — content stays in DOM for indexing. */
function SeoTextBlock() {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-white/10">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.03] lg:px-5"
      >
        <span className="font-mono text-[11px] uppercase tracking-wider text-white/50">
          Подробнее о производстве и монтаже заборов в Минске и РБ
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2, ease: EASE }}
          className="shrink-0 text-[#E07A22]"
        >
          <ChevronDown size={16} strokeWidth={1.5} aria-hidden="true" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="seo"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="space-y-2.5 px-4 pb-4 pl-11 text-[13px] leading-relaxed text-white/55 lg:px-5 lg:pl-12">
              <p>
                TIOR — минское производство заборов под ключ: забор жалюзи
                Минск, забор ранчо и металлический евроштакетник
                изготавливаются по индивидуальным размерам периметра из
                холоднокатаной стали 0,45–0,7 мм с полимерным покрытием RAL и
                Print под дерево. Столбы монтируются на металлических
                закладных, кирпиче, блоках или на существующем основании.
              </p>
              <p>
                Для дачи, коттеджных посёлков и промышленных периметров
                применяются заводские сварные 3D/2D-панели с V-образными
                рёбрами жёсткости, а комбинированные системы с ленточным
                фундаментом и парапетами из T-блока, ROCK или клинкерного
                кирпича формируют архитектурный облик участка. Выезд инженера
                на замер в Минске и Минской области бесплатный, смета
                фиксируется до начала работ.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FencesSeoAccordion() {
  return (
    <section className="mx-auto mt-10 max-w-5xl px-4 lg:px-6">
      <h2 className="text-lg font-semibold text-white lg:text-xl">
        Вопросы и технические рекомендации по выбору забора
      </h2>
      <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#1A1A1D]">
        {FENCES_FAQ.map((f, i) => (
          <FaqRow key={f.q} q={f.q} a={f.a} index={i} />
        ))}
        <SeoTextBlock />
      </div>
    </section>
  );
}
