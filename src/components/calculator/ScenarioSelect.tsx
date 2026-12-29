"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import {
  ArrowLeft,
  ChevronRight,
  DoorOpen,
  Fence,
  Layers,
  type LucideIcon,
} from "lucide-react";
import type { CalculatorScenario } from "./estimate-types";
import { pluralRu } from "./catalog-model";
import {
  getScenarioStepCount,
  SCENARIO_META,
  SCENARIO_ORDER,
} from "./wizard-config";

const EASE = [0.22, 1, 0.36, 1] as const;

const SCENARIO_ICON: Record<CalculatorScenario, LucideIcon> = {
  fence: Fence,
  gate: DoorOpen,
  complex: Layers,
};

interface ScenarioSelectProps {
  onSelect: (scenario: CalculatorScenario) => void;
}

export function ScenarioSelect({ onSelect }: ScenarioSelectProps) {
  const reduced = useReducedMotion();

  const container: Variants = {
    hidden: {},
    show: {
      transition: { staggerChildren: reduced ? 0 : 0.045 },
    },
  };

  const item: Variants = {
    hidden: { opacity: 0, y: 10 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduced ? 0.15 : 0.26, ease: EASE },
    },
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-start px-4 py-6 sm:px-6 sm:py-10 lg:justify-center">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="w-full"
      >
        <motion.div variants={item} className="mb-6 sm:mb-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#E07A22]">
            <span>TIOR // Калькулятор сметы</span>
            <span className="hidden text-white/25 sm:inline">/</span>
            <span className="hidden text-white/40 sm:inline">
              Минск и область · BYN
            </span>
          </div>
          <h1 className="mt-3 text-[28px] font-bold leading-[1.1] tracking-[-0.025em] text-white sm:text-[38px]">
            Что рассчитать?
          </h1>
          <p className="mt-2.5 max-w-lg text-[13px] leading-relaxed text-white/45 sm:text-[14px]">
            Один экран — один вопрос. Выберите сценарий: смета собирается из
            позиций каталога и пересчитывается на каждом шаге.
          </p>
        </motion.div>

        <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
          {SCENARIO_ORDER.map((scenario) => {
            const meta = SCENARIO_META[scenario];
            const Icon = SCENARIO_ICON[scenario];
            return (
              <motion.button
                key={scenario}
                variants={item}
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.15, ease: EASE }}
                onClick={() => onSelect(scenario)}
                className={`group flex min-h-[104px] w-full items-center gap-3.5 rounded-2xl border border-white/10 bg-[#1A1A1D] p-4 text-left transition-spec hover:border-[#E07A22]/60 hover:bg-[#1E1E20] sm:min-h-[128px] sm:gap-4 sm:p-5 ${
                  scenario === "complex" ? "sm:col-span-2 lg:col-span-1" : ""
                }`}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-white/60 transition-colors group-hover:border-[#E07A22]/40 group-hover:bg-[#E07A22]/10 group-hover:text-[#E07A22] sm:h-12 sm:w-12">
                  <Icon size={21} strokeWidth={1.5} aria-hidden="true" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="font-mono text-[10px] tabular-nums tracking-[0.1em] text-[#E07A22]/80">
                      {meta.index}
                    </span>
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
                      {getScenarioStepCount(scenario)}{" "}
                      {pluralRu(
                        getScenarioStepCount(scenario),
                        "шаг",
                        "шага",
                        "шагов"
                      )}
                    </span>
                  </span>
                  <span className="mt-1 block text-[15px] font-semibold leading-tight tracking-[-0.01em] text-white sm:text-[17px]">
                    {meta.label}
                  </span>
                  <span className="mt-1 block text-[12px] leading-snug text-white/40 sm:text-[12.5px]">
                    {meta.description}
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.02] text-white/35 transition-spec group-hover:border-[#E07A22]/50 group-hover:bg-[#E07A22]/15 group-hover:text-[#E07A22]"
                >
                  <ChevronRight size={16} strokeWidth={1.6} />
                </span>
              </motion.button>
            );
          })}
        </div>

        <motion.p
          variants={item}
          className="mt-5 max-w-xl text-[12.5px] leading-relaxed text-white/40"
        >
          Помогает прикинуть ориентировочную стоимость воплощения задумки —
          установки забора и ворот на вашем участке.
        </motion.p>

        <motion.div variants={item} className="mt-5">
          <Link
            href="/#catalog"
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 text-[13.5px] font-medium text-white/70 transition-spec hover:border-white/25 hover:text-white sm:inline-flex sm:w-auto"
          >
            <ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" />
            К каталогу
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
