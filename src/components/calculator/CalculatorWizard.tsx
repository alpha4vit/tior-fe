"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useAnimationControls,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ChevronUp,
  FileText,
  SkipForward,
  X,
} from "lucide-react";
import type {
  CalculatorCatalog,
  CalculatorScenario,
  StepModule,
} from "./estimate-types";
import {
  buildInitialState,
  reduceCalculatorState,
} from "./wizard-state";
import {
  getScenarioSteps,
  getStepHeader,
  isStepValid,
  MODULE_LABELS,
  SCENARIO_META,
  type WizardStepDef,
} from "./wizard-config";
import { useEstimateCalc } from "./useEstimateCalc";
import { StepPanels } from "./StepPanels";
import { DiagramCard } from "./ObjectDiagram";
import { PriceOdometer } from "./PriceOdometer";
import { BreakdownAccordion } from "./BreakdownAccordion";
import { ScenarioSelect } from "./ScenarioSelect";
import { EstimateSummary } from "./EstimateSummary";
import { EstimateReviewModal } from "./EstimateReviewModal";
import { CalculatorMenu } from "./CalculatorMenu";

const EASE = [0.22, 1, 0.36, 1] as const;

type View = "scenario" | "step" | "summary";

interface StepCustom {
  dir: number;
  reduced: boolean;
}

const STEP_VARIANTS: Variants = {
  enter: ({ dir, reduced }: StepCustom) => ({
    x: reduced ? 0 : dir * 28,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: ({ dir, reduced }: StepCustom) => ({
    x: reduced ? 0 : dir * -22,
    opacity: 0,
  }),
};

/* ------------------------------------------------------------------ */
/* Shake wrapper for invalid «Далее» attempts                          */
/* ------------------------------------------------------------------ */

function StepShake({
  shakeKey,
  reduced,
  children,
}: {
  shakeKey: number;
  reduced: boolean;
  children: ReactNode;
}) {
  const controls = useAnimationControls();
  const mounted = useRef(false);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (shakeKey === 0) return;
    if (reduced) {
      void controls.start({
        opacity: [1, 0.65, 1],
        transition: { duration: 0.2 },
      });
      return;
    }
    void controls.start({
      x: [0, -6, 6, -4, 4, 0],
      transition: { duration: 0.28, ease: "easeInOut" },
    });
  }, [shakeKey, reduced, controls]);

  return (
    <motion.div animate={controls} className="min-w-0">
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop sticky panel                                                */
/* ------------------------------------------------------------------ */

function LiveSidePanel({
  estimate,
  state,
  catalog,
  activeModule,
}: {
  estimate: ReturnType<typeof useEstimateCalc>;
  state: ReturnType<typeof buildInitialState>;
  catalog: CalculatorCatalog;
  activeModule: StepModule | null;
}) {
  return (
    <aside className="calc-no-print hidden lg:block">
      <div
        className="sticky space-y-3"
        style={{ top: "calc(72px + env(safe-area-inset-top))" }}
      >
        <DiagramCard state={state} catalog={catalog} activeModule={activeModule} />

        <div className="rounded-2xl border border-white/10 bg-[#1A1A1D] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/35">
                Предварительная сумма
              </div>
              <div className="mt-2 text-[29px] leading-none">
                {estimate.catalogLines === 0 ? (
                  <span className="font-mono text-[23px] font-medium leading-none text-white">
                    По запросу
                  </span>
                ) : (
                  <PriceOdometer
                    value={estimate.totalByn}
                    className="font-medium text-white"
                  />
                )}
              </div>
            </div>
            {estimate.catalogLines > 0 && estimate.onRequestCount > 0 && (
              <span className="shrink-0 rounded-lg border border-[#E07A22]/25 bg-[#E07A22]/[0.07] px-2 py-1.5 font-mono text-[9px] uppercase tracking-[0.06em] text-[#F08A32]">
                +{estimate.onRequestCount} по запросу
              </span>
            )}
          </div>

          <div className="mt-3 border-t border-white/[0.07] pt-1">
            <BreakdownAccordion spec={estimate} defaultOpen={["materials"]} />
          </div>
        </div>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Main wizard                                                         */
/* ------------------------------------------------------------------ */

export function CalculatorWizard({ catalog }: { catalog: CalculatorCatalog }) {
  const reduced = useReducedMotion();
  const [state, dispatch] = useReducer(
    (
      current: ReturnType<typeof buildInitialState>,
      action: Parameters<typeof reduceCalculatorState>[1]
    ) => reduceCalculatorState(current, action, catalog),
    catalog,
    buildInitialState
  );
  const estimate = useEstimateCalc(state, catalog);

  const [view, setView] = useState<View>("scenario");
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [shakeKey, setShakeKey] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const activeScenario: CalculatorScenario | null = state.scenario;
  const steps: WizardStepDef[] = activeScenario
    ? getScenarioSteps(activeScenario)
    : [];
  const totalSteps = steps.length;
  const currentStep: WizardStepDef | null =
    view === "step" ? steps[stepIndex] ?? null : null;
  const currentValid = currentStep
    ? isStepValid(currentStep.id, state, catalog)
    : false;
  const currentHeader = currentStep
    ? getStepHeader(currentStep, state, catalog)
    : null;
  const isLast = totalSteps > 0 && stepIndex === totalSteps - 1;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [view, stepIndex, state.scenario]);

  useEffect(() => {
    setSheetOpen(false);
  }, [view, stepIndex, state.scenario]);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSheetOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [sheetOpen]);

  const closeModal = useCallback(() => setModalOpen(false), []);

  const selectScenario = (scenario: CalculatorScenario) => {
    dispatch({ type: "SELECT_SCENARIO", scenario });
    setStepIndex(0);
    setDirection(1);
    setView("step");
  };

  const handleBack = () => {
    if (view === "summary") {
      setDirection(-1);
      setView("step");
      return;
    }
    if (view === "step") {
      if (stepIndex > 0) {
        setDirection(-1);
        setStepIndex((index) => index - 1);
      } else {
        setDirection(-1);
        setStepIndex(0);
        dispatch({ type: "BACK_TO_SCENARIOS" });
        setView("scenario");
      }
    }
  };

  const handleNext = () => {
    if (view !== "step" || !currentStep) return;
    if (!currentValid) {
      setShakeKey((key) => key + 1);
      return;
    }
    setDirection(1);
    if (isLast) {
      setSheetOpen(false);
      setView("summary");
    } else {
      setStepIndex((index) => index + 1);
    }
  };

  const canSkipGate =
    activeScenario === "complex" && currentStep?.module === "gate";

  const handleSkipGate = () => {
    if (!canSkipGate) return;
    dispatch({ type: "SKIP_GATE" });
    setSheetOpen(false);
    setDirection(1);
    setStepIndex(getScenarioSteps("fence").length - 1);
    setView("summary");
  };

  const activeModule: StepModule | null = currentStep?.module ?? null;
  const nextCompact = isLast ? "Смета" : "Далее";
  const nextFull = isLast ? "Показать смету" : "Далее";
  const scenarioMeta = activeScenario ? SCENARIO_META[activeScenario] : null;

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduced ? 0.2 : 0.3, ease: EASE }}
        style={{ transformOrigin: "50% 0%" }}
        className="calc-shell flex min-h-[100dvh] flex-col"
      >
      {/* Compact header */}
      <header
        className="calc-no-print sticky top-0 z-30 border-b border-white/10 bg-[#111113]/92 backdrop-blur-md"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="mx-auto w-full max-w-[1240px] px-3 sm:px-6">
          <div className="grid h-14 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <Link
                href="/"
                className="flex shrink-0 items-center gap-1.5 text-[14px] font-bold tracking-tight text-white"
              >
                TIOR
                <span className="hidden font-mono text-[10px] font-normal tabular-nums text-white/35 md:inline">
                  {"// СМЕТА"}
                </span>
              </Link>
            </div>

            <div className="min-w-0 text-center">
              {view === "step" && currentStep ? (
                <>
                  <div className="whitespace-nowrap font-mono text-[11px] tabular-nums tracking-[0.03em] text-white/85">
                    Шаг {stepIndex + 1} из {totalSteps}
                  </div>
                  <div className="mt-0.5 truncate text-[9px] uppercase tracking-[0.12em] text-white/35">
                    {MODULE_LABELS[currentStep.module]}
                  </div>
                </>
              ) : view === "summary" ? (
                <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/75">
                  Смета
                </div>
              ) : (
                <div className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">
                  Калькулятор сметы
                </div>
              )}
            </div>

            <div className="flex min-w-0 items-center justify-end gap-2">
              {scenarioMeta &&
              view !== "scenario" &&
              !(
                view === "step" &&
                currentStep &&
                scenarioMeta.shortLabel === MODULE_LABELS[currentStep.module]
              ) ? (
                <span className="hidden max-w-none truncate rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-white/55 sm:inline-block">
                  {scenarioMeta.shortLabel}
                </span>
              ) : (
                <span className="hidden font-mono text-[10px] tabular-nums text-white/30 sm:inline">
                  BYN
                </span>
              )}
              <CalculatorMenu />
            </div>
          </div>

          {view === "step" && activeScenario && totalSteps > 0 && (
            <div
              role="progressbar"
              aria-label="Прогресс расчёта"
              aria-valuemin={1}
              aria-valuemax={totalSteps}
              aria-valuenow={stepIndex + 1}
              className="flex gap-1.5 pb-2.5"
            >
              {steps.map((step, index) => (
                <div
                  key={step.id}
                  className="h-1 flex-1 overflow-hidden rounded-full bg-white/10"
                >
                  <motion.div
                    className="h-full rounded-full bg-[#E07A22]"
                    initial={false}
                    animate={{ width: index <= stepIndex ? "100%" : "0%" }}
                    transition={{
                      duration: reduced ? 0 : 0.25,
                      ease: EASE,
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Scenario picker (first screen) */}
      {view === "scenario" && (
        <div
          className="flex flex-1 flex-col"
          style={{
            minHeight:
              "calc(100svh - 57px - env(safe-area-inset-top, 0px))",
          }}
        >
          <ScenarioSelect onSelect={selectScenario} />
        </div>
      )}

      {/* Steps */}
      {view === "step" && activeScenario && currentStep && (
        <main className="mx-auto grid w-full max-w-[1240px] flex-1 grid-cols-1 gap-6 px-4 pb-[calc(100px+env(safe-area-inset-bottom))] pt-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8 lg:pb-12 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="min-w-0">
            <AnimatePresence
              mode="wait"
              initial={false}
              custom={{ dir: direction, reduced: !!reduced } satisfies StepCustom}
            >
              <motion.div
                key={currentStep.id}
                custom={{ dir: direction, reduced: !!reduced } satisfies StepCustom}
                variants={STEP_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: reduced ? 0.15 : 0.26, ease: EASE }}
                className="min-w-0"
              >
                <StepShake shakeKey={shakeKey} reduced={!!reduced}>
                  <header className="mb-5">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#E07A22]">
                      <span>{MODULE_LABELS[currentStep.module]}</span>
                      {activeScenario === "complex" && (
                        <>
                          <span className="text-white/20">/</span>
                          <span className="text-white/35">
                            {currentStep.module === "fence"
                              ? "Модуль 1"
                              : "Модуль 2"}
                          </span>
                        </>
                      )}
                    </div>
                    <h1 className="mt-2 text-[22px] font-bold leading-[1.15] tracking-[-0.02em] text-white sm:text-[28px]">
                      {currentHeader?.title ?? currentStep.title}
                    </h1>
                    <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-white/45 sm:text-[13px]">
                      {currentHeader?.hint ?? currentStep.hint}
                    </p>
                    {canSkipGate && (
                      <motion.button
                        type="button"
                        onClick={handleSkipGate}
                        whileTap={reduced ? undefined : { scale: 0.97 }}
                        transition={{ duration: 0.15, ease: EASE }}
                        className="mt-3.5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-transparent px-4 text-[12.5px] font-medium text-white/55 transition-spec hover:border-white/30 hover:text-white sm:w-auto sm:justify-start"
                      >
                        <SkipForward
                          size={15}
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                        Ворота не нужны — к смете забора
                      </motion.button>
                    )}
                  </header>

                  <StepPanels
                    stepId={currentStep.id}
                    state={state}
                    catalog={catalog}
                    dispatch={dispatch}
                  />

                  <div className="mt-4 lg:hidden">
                    <DiagramCard
                      state={state}
                      catalog={catalog}
                      activeModule={activeModule}
                    />
                  </div>

                  {/* Desktop navigation */}
                  <div className="calc-no-print mt-6 hidden items-center justify-between gap-3 lg:flex">
                    <motion.button
                      type="button"
                      onClick={handleBack}
                      whileTap={reduced ? undefined : { scale: 0.97 }}
                      transition={{ duration: 0.15, ease: EASE }}
                      className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 text-[13.5px] font-medium text-white/70 transition-spec hover:border-white/25 hover:text-white"
                    >
                      <ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" />
                      Назад
                    </motion.button>

                    <motion.button
                      type="button"
                      onClick={handleNext}
                      aria-disabled={!currentValid}
                      whileTap={reduced ? undefined : { scale: 0.97 }}
                      transition={{ duration: 0.15, ease: EASE }}
                      className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl px-6 text-[14px] font-semibold transition-spec ${
                        currentValid
                          ? "bg-[#E07A22] text-[#111113] hover:bg-[#F08A32]"
                          : "cursor-not-allowed border border-white/10 bg-white/[0.04] text-white/30"
                      }`}
                    >
                      {nextFull}
                      <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
                    </motion.button>
                  </div>
                </StepShake>
              </motion.div>
            </AnimatePresence>
          </div>

          <LiveSidePanel
            estimate={estimate}
            state={state}
            catalog={catalog}
            activeModule={activeModule}
          />
        </main>
      )}

      {/* Summary */}
      {view === "summary" && activeScenario && (
        <main className="mx-auto grid w-full max-w-[1240px] flex-1 grid-cols-1 gap-6 px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8 lg:pb-12 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="min-w-0">
            <EstimateSummary
              spec={estimate}
              state={state}
              catalog={catalog}
              onSubmit={() => setModalOpen(true)}
              onBack={handleBack}
            />
          </div>
          <LiveSidePanel
            estimate={estimate}
            state={state}
            catalog={catalog}
            activeModule={null}
          />
        </main>
      )}

      {/* Mobile sticky dock */}
      <AnimatePresence>
        {view === "step" && activeScenario && currentStep && (
          <motion.div
            key="mobile-dock"
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: reduced ? 0.15 : 0.25, ease: EASE }}
            className="calc-no-print fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#141416]/95 backdrop-blur-xl lg:hidden"
            style={{
              paddingBottom: "max(0.65rem, env(safe-area-inset-bottom))",
            }}
          >
            <div className="mx-auto flex w-full max-w-[1240px] items-center gap-2 px-3 pt-2.5 sm:px-6">
              <motion.button
                type="button"
                onClick={handleBack}
                aria-label="Назад"
                whileTap={reduced ? undefined : { scale: 0.97 }}
                transition={{ duration: 0.15, ease: EASE }}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-white/70 transition-spec hover:border-white/25 hover:text-white"
              >
                <ArrowLeft size={18} strokeWidth={1.6} aria-hidden="true" />
              </motion.button>

              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                aria-label="Показать разбивку сметы"
                aria-haspopup="dialog"
                className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 text-left transition-spec hover:border-white/25"
              >
                <span className="min-w-0 flex-1">
                  <span className="flex min-w-0 items-center gap-1 whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.12em] text-white/35">
                    <span className="truncate">Смета</span>
                    {estimate.catalogLines > 0 &&
                      estimate.onRequestCount > 0 && (
                        <span className="shrink-0 text-[#F08A32]/90">
                          · +{estimate.onRequestCount}
                          <span className="hidden min-[360px]:inline">
                            {" "}
                            по запросу
                          </span>
                        </span>
                      )}
                    <ChevronUp
                      size={11}
                      strokeWidth={2}
                      aria-hidden="true"
                      className="shrink-0"
                    />
                  </span>
                  <span className="mt-1 block min-w-0 truncate text-[17px] leading-none">
                    {estimate.catalogLines === 0 ? (
                      <span className="font-mono text-[15px] font-medium leading-none text-white">
                        По запросу
                      </span>
                    ) : (
                      <PriceOdometer
                        value={estimate.totalByn}
                        className="font-medium text-white"
                      />
                    )}
                  </span>
                </span>
              </button>

              <motion.button
                type="button"
                onClick={handleNext}
                aria-disabled={!currentValid}
                whileTap={reduced ? undefined : { scale: 0.97 }}
                transition={{ duration: 0.15, ease: EASE }}
                className={`flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-[13.5px] font-semibold transition-spec ${
                  currentValid
                    ? "bg-[#E07A22] text-[#111113] hover:bg-[#F08A32]"
                    : "border border-white/10 bg-white/[0.04] text-white/30"
                }`}
              >
                {isLast && (
                  <FileText size={14} strokeWidth={1.7} aria-hidden="true" />
                )}
                {nextCompact}
                {!isLast && (
                  <ArrowRight size={15} strokeWidth={1.9} aria-hidden="true" />
                )}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile breakdown bottom sheet */}
      <AnimatePresence>
        {sheetOpen && view === "step" && activeScenario && (
          <motion.div
            key="breakdown-sheet"
            className="fixed inset-0 z-50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.15 : 0.2, ease: EASE }}
          >
            <div
              className="absolute inset-0 bg-black/65 backdrop-blur-[2px]"
              onClick={() => setSheetOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Разбивка сметы"
              initial={reduced ? { opacity: 0 } : { y: "100%" }}
              animate={reduced ? { opacity: 1 } : { y: 0 }}
              exit={reduced ? { opacity: 0 } : { y: "100%" }}
              transition={{ duration: reduced ? 0.15 : 0.26, ease: EASE }}
              className="thin-scrollbar absolute inset-x-0 bottom-0 max-h-[82dvh] overflow-y-auto rounded-t-2xl border-t border-white/10 bg-[#1A1A1D] px-4 pt-3"
              style={{
                paddingBottom: "max(1rem, env(safe-area-inset-bottom))",
              }}
            >
              <div
                aria-hidden="true"
                className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/15"
              />
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/35">
                    Разбивка сметы
                  </div>
                  <div className="mt-1.5 text-[23px] leading-none">
                    {estimate.catalogLines === 0 ? (
                      <span className="font-mono text-[19px] font-medium leading-none text-white">
                        По запросу
                      </span>
                    ) : (
                      <PriceOdometer
                        value={estimate.totalByn}
                        className="font-medium text-white"
                      />
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label="Закрыть разбивку"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-white/60 transition-spec hover:border-white/25 hover:text-white"
                >
                  <X size={18} strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>
              <BreakdownAccordion spec={estimate} defaultOpen={["materials"]} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <EstimateReviewModal
        open={modalOpen}
        onClose={closeModal}
        spec={estimate}
      />
      </motion.div>
    </MotionConfig>
  );
}
