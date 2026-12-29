"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Crosshair,
  Layers,
  Move,
  Phone,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
import { FenceQuoteDrawer } from "@/components/fences/FenceQuoteDrawer";
import { MetalitaScene } from "@/components/metalita/MetalitaScene";
import { OrnamentPlate } from "@/components/metalita/OrnamentPlate";
import { OrnamentToggle } from "@/components/metalita/OrnamentToggle";
import { Reveal } from "@/components/metalita/Reveal";
import { ORNAMENT_BY_KEY, type OrnamentKey } from "@/lib/metalita/ornaments";

const EASE = [0.22, 1, 0.36, 1] as const;

const CRAFT_STEPS = [
  {
    index: "01",
    icon: ScanLine,
    title: "Лазерная резка",
    text: "Лист стали 2–3 мм раскраивает оптоволоконный лазер с ЧПУ. Контур орнамента повторяется от секции к секции без ручной доводки, а кромка сразу готова под окраску.",
  },
  {
    index: "02",
    icon: Layers,
    title: "Два авторских орнамента",
    text: "«Живопись» — дерево, олень и травы одним непрерывным силуэтом. «Абстракция» — топографические волны и радиальные рёбра. Рисунок можно зеркалить и сочетать с профлистом или деревом.",
  },
  {
    index: "03",
    icon: ShieldCheck,
    title: "Защита металла",
    text: "Обезжиривание, фосфатирование и грунт, затем полимерное порошковое покрытие с запеканием. Сталь защищена от влаги и реагентов, а цвет остаётся ровным по всей площади.",
  },
  {
    index: "04",
    icon: Crosshair,
    title: "Инженерная геометрия",
    text: "Каркас, столбы и крепёж собираются под конкретный пролёт. Панель встаёт в раму с ровным зазором — декор не провисает и не дребезжит при ветре.",
  },
] as const;

const SPECS = [
  { value: "2–3", unit: "мм", label: "сталь листа" },
  { value: "ЧПУ", unit: "", label: "оптоволоконный лазер" },
  { value: "2", unit: "", label: "авторских орнамента" },
  { value: "3", unit: "слоя", label: "защиты покрытия" },
] as const;

const USE_CASES = [
  {
    index: "01",
    title: "Пролёты между столбами",
    text: "Панели встают между кирпичными и блочными столбами, металлическими опорами или на готовый цоколь. Длина и высота секции считаются под ваш участок.",
    meta: "Кирпич · блок · металл",
    diagram: "span" as const,
  },
  {
    index: "02",
    title: "Ворота и калитка",
    text: "Тот же орнамент вставляется в раму ворот и калитки, поэтому створки читаются как продолжение забора, а не отдельная конструкция.",
    meta: "Рама · вставка · автоматика",
    diagram: "gate" as const,
  },
  {
    index: "03",
    title: "Экраны для террасы",
    text: "Отдельные секции работают как ширма у патио, зонируют вход или прикрывают техническую площадку. Тёплая подсветка превращает экран в светильник.",
    meta: "Патио · вход · зонирование",
    diagram: "terrace" as const,
  },
] as const;

function UseCaseDiagram({ variant }: { variant: "span" | "gate" | "terrace" }) {
  const stroke = "rgba(255,255,255,0.42)";
  const copper = "#E07A22";
  return (
    <svg
      viewBox="0 0 320 180"
      aria-hidden="true"
      className="h-full w-full"
      fill="none"
    >
      <defs>
        <radialGradient id={`glow-${variant}`} cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor={copper} stopOpacity="0.34" />
          <stop offset="100%" stopColor={copper} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="320" height="180" fill={`url(#glow-${variant})`} />
      <line x1="24" y1="150" x2="296" y2="150" stroke={stroke} strokeWidth="1" />
      {variant === "span" && (
        <>
          <rect x="42" y="44" width="46" height="106" stroke={stroke} strokeWidth="1.2" />
          <rect x="232" y="44" width="46" height="106" stroke={stroke} strokeWidth="1.2" />
          <path d="M42 58h46M42 72h46M42 86h46M42 100h46M42 114h46M42 128h46M42 142h46" stroke={stroke} strokeWidth="0.6" opacity="0.5" />
          <path d="M232 58h46M232 72h46M232 86h46M232 100h46M232 114h46M232 128h46M232 142h46" stroke={stroke} strokeWidth="0.6" opacity="0.5" />
          <rect x="88" y="56" width="144" height="94" stroke={stroke} strokeWidth="1.2" />
          <rect x="92" y="60" width="136" height="86" fill={copper} fillOpacity="0.08" />
          <path d="M160 60v86M92 84c24 0 24-20 44-20s20 20 24 20M228 122c-24 0-24 20-44 20s-20-20-24-20" stroke={copper} strokeWidth="1.4" />
          <circle cx="130" cy="102" r="14" stroke={copper} strokeWidth="1.2" />
          <circle cx="190" cy="108" r="10" stroke={copper} strokeWidth="1.2" />
        </>
      )}
      {variant === "gate" && (
        <>
          <rect x="58" y="38" width="42" height="112" stroke={stroke} strokeWidth="1.2" />
          <rect x="76" y="38" width="182" height="112" stroke={stroke} strokeWidth="1.4" />
          <line x1="167" y1="38" x2="167" y2="150" stroke={stroke} strokeWidth="1" strokeDasharray="3 4" />
          <rect x="84" y="54" width="72" height="82" fill={copper} fillOpacity="0.08" stroke={copper} strokeWidth="1.1" />
          <path d="M104 136c4-22 16-22 20-38s12-28 24-30M120 116c12 2 22-4 26-16M128 98c-10-2-16-10-16-20" stroke={copper} strokeWidth="1.3" />
          <rect x="176" y="54" width="56" height="82" fill={copper} fillOpacity="0.05" stroke={copper} strokeWidth="1.1" strokeDasharray="2 5" />
          <circle cx="62" cy="96" r="2.4" fill={copper} />
        </>
      )}
      {variant === "terrace" && (
        <>
          <rect x="104" y="52" width="112" height="86" stroke={stroke} strokeWidth="1.2" />
          <rect x="110" y="58" width="100" height="74" fill={copper} fillOpacity="0.08" />
          <path d="M160 58v74M110 78c18 8 22-12 36-12s14 20 34 20 28-16 30-16M110 108c16-6 24 10 38 10s18-14 34-14 20 10 28 10" stroke={copper} strokeWidth="1.3" />
          <line x1="104" y1="52" x2="104" y2="150" stroke={stroke} strokeWidth="1.4" />
          <line x1="216" y1="52" x2="216" y2="150" stroke={stroke} strokeWidth="1.4" />
          <rect x="232" y="112" width="46" height="38" stroke={stroke} strokeWidth="1" opacity="0.6" />
          <path d="M238 112V94M272 112V94" stroke={stroke} strokeWidth="1" opacity="0.4" />
          <line x1="238" y1="94" x2="272" y2="94" stroke={copper} strokeWidth="1" opacity="0.7" />
        </>
      )}
    </svg>
  );
}

export function MetalitaShowcase() {
  const [ornament, setOrnament] = useState<OrnamentKey>("zhivopis");
  const [specimen, setSpecimen] = useState<OrnamentKey>("zhivopis");
  const [quoteOpen, setQuoteOpen] = useState(false);
  const reduce = useReducedMotion();
  const meta = ORNAMENT_BY_KEY[ornament];

  const openQuote = () => setQuoteOpen(true);

  return (
    <div className="bg-[#08080a] text-white">
      {/* ───────────────────────── 01 · HERO STAGE ───────────────────────── */}
      <section
        id="stage"
        aria-label="Интерактивная 3D-витрина METAlita"
        className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[#08080a] lg:block"
      >
        {/* 3D stage: dedicated block above the copy on mobile, full-bleed on desktop */}
        <div className="relative h-[44svh] min-h-[300px] max-h-[430px] w-full shrink-0 lg:absolute lg:inset-0 lg:h-full lg:max-h-none">
          <MetalitaScene ornament={ornament} />
          {/* Scrims: blend the scene into the page on mobile, editorial legibility on desktop */}
          <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(8,8,10,0.72)_0%,rgba(8,8,10,0)_20%,rgba(8,8,10,0)_74%,#08080a_100%)] lg:bg-[linear-gradient(90deg,rgba(8,8,10,0.94)_0%,rgba(8,8,10,0.72)_28%,rgba(8,8,10,0.12)_58%,rgba(8,8,10,0)_78%)]" />
        </div>

        {/* Top bar */}
        <header className="absolute inset-x-0 top-0 z-30">
          <div className="mx-auto flex max-w-container items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-12">
            <Link href="/" className="group inline-flex items-center gap-2.5">
              <span className="text-[17px] font-bold tracking-tight text-white">
                TIOR
              </span>
              <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">
                METAlita
              </span>
            </Link>
            <div className="flex items-center gap-2.5">
              <Link
                href="#craft"
                className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/70 backdrop-blur-md transition-spec hover:border-white/30 hover:text-white sm:inline-flex"
              >
                Коллекция
                <ArrowUpRight size={12} strokeWidth={1.8} />
              </Link>
              <button
                type="button"
                onClick={openQuote}
                className="rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white backdrop-blur-md transition-spec hover:border-[#E07A22]/70 hover:bg-[#E07A22]/15 active:scale-[0.97]"
              >
                Рассчитать
              </button>
            </div>
          </div>
        </header>

        {/* Hero copy */}
        <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-container flex-1 flex-col justify-start px-5 pb-5 pt-5 sm:px-8 sm:pb-8 lg:min-h-[100svh] lg:flex-none lg:justify-center lg:px-12 lg:pb-40 lg:pt-28">
          <div className="max-w-[720px]">
            <motion.h1
              initial={reduce ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE }}
              className="text-[clamp(2.25rem,10.5vw,3.3rem)] font-semibold leading-[0.9] tracking-[-0.045em] text-white sm:text-[clamp(3.5rem,8.5vw,5.4rem)] lg:text-[clamp(4.4rem,7.2vw,7.2rem)]"
            >
              Забор, который
              <br />
              <span className="text-[#E07A22]">ловит свет.</span>
            </motion.h1>

            <motion.p
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE, delay: 0.14 }}
              className="mt-4 max-w-[480px] text-[14px] leading-relaxed text-white/65 sm:mt-7 sm:text-[16px]"
            >
              Панели METAlita с орнаментами «Живопись» и «Абстракция»:
              оптоволоконный лазер вырезает рисунок насквозь, а тёплая
              подсветка проявляет его на фоне стены и сумерек.
            </motion.p>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE, delay: 0.22 }}
              className="pointer-events-auto mt-5 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:items-center sm:gap-4"
            >
              <motion.button
                type="button"
                onClick={openQuote}
                whileTap={{ scale: 0.97 }}
                className="group inline-flex h-11 items-center justify-center gap-2.5 rounded-full bg-[#E07A22] px-6 text-[14px] font-semibold text-[#0d0d0f] transition-spec hover:bg-[#ef8a31] sm:h-[52px] sm:px-7"
              >
                Рассчитать проект
                <ArrowRight
                  size={16}
                  strokeWidth={2}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </motion.button>
              <a
                href="#craft"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-6 text-[13px] text-white/75 backdrop-blur-md transition-spec hover:border-white/30 hover:text-white sm:h-[52px]"
              >
                Как это сделано
                <ArrowDown size={14} strokeWidth={1.8} />
              </a>
            </motion.div>
          </div>

          {/* Stage controls */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.32 }}
            className="pointer-events-auto mt-5 flex flex-col gap-2.5 sm:mt-8 sm:gap-3 lg:absolute lg:bottom-28 lg:right-12 lg:mt-0 lg:items-end"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <OrnamentToggle
                value={ornament}
                onChange={setOrnament}
                layoutId="hero-ornament-pill"
              />
            </div>
            <p className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/40 sm:text-[10px]">
              <Move size={11} strokeWidth={1.6} className="text-white/50" />
              <span className="hidden sm:inline">
                Двигайте курсором · потяните, чтобы повернуть
              </span>
              <span className="sm:hidden">Проведите, чтобы повернуть</span>
            </p>
          </motion.div>
        </div>

        {/* Bottom spec ribbon */}
        <div className="pointer-events-none relative z-20 border-t border-white/10 bg-[#08080a]/70 backdrop-blur-md lg:absolute lg:inset-x-0 lg:bottom-0">
          <div className="mx-auto flex max-w-container items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-12">
            <div className="flex items-center gap-3 overflow-hidden sm:gap-7">
              {["Сталь 2–3 мм", "ЧПУ-лазер", "Порошковая окраска"].map(
                (item, i) => (
                  <span
                    key={item}
                    className={`shrink-0 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/45 sm:text-[10px] ${
                      i > 0 ? "hidden sm:inline" : ""
                    }`}
                  >
                    {item}
                  </span>
                )
              )}
            </div>
            <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/40 sm:text-[10px]">
              {meta.index} / 02 · {meta.label}
            </span>
          </div>
        </div>
      </section>

      {/* ───────────────────────── 02 · CRAFT STORY ───────────────────────── */}
      <section
        id="craft"
        aria-labelledby="craft-heading"
        className="relative border-t border-white/10 bg-[#0c0c0e]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.55]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.028) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.028) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        <div className="relative mx-auto max-w-container px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-32">
          <Reveal>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-[760px]">
                <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
                  <span className="text-[#E07A22]">02</span>
                  <span className="h-px w-6 bg-white/20" aria-hidden="true" />
                  Инженерия и ремесло
                </p>
                <h2
                  id="craft-heading"
                  className="mt-5 text-[clamp(2rem,6vw,3.9rem)] font-semibold leading-[0.96] tracking-[-0.035em] text-white"
                >
                  Точность, видимая
                  <br />
                  <span className="text-white/38">на просвет.</span>
                </h2>
              </div>
              <p className="max-w-[380px] text-[14px] leading-relaxed text-white/55 sm:text-[15px] lg:pb-1.5">
                METAlita — не декор поверх сетки. Рисунок вырезан из цельного
                стального листа, окрашен в камере и собран в жёсткую раму,
                рассчитанную под ваш пролёт.
              </p>
            </div>
          </Reveal>

          {/* Numeric strip */}
          <Reveal delay={0.06}>
            <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-4">
              {SPECS.map((spec) => (
                <div
                  key={spec.label}
                  className="bg-[#0c0c0e] px-5 py-5 sm:px-6 sm:py-6"
                >
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/40">
                    {spec.label}
                  </dt>
                  <dd className="mt-2 font-mono text-[26px] tabular-nums leading-none tracking-tight text-white sm:text-[30px]">
                    {spec.value}
                    {spec.unit && (
                      <span className="ml-1.5 text-[12px] font-normal text-[#E07A22]">
                        {spec.unit}
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1fr)] lg:gap-16">
            {/* Specimen viewer */}
            <Reveal className="min-w-0 lg:sticky lg:top-8 lg:self-start">
              <div className="overflow-hidden rounded-[22px] border border-white/10 bg-[#09090b]">
                <div className="flex min-w-0 flex-col items-start gap-3 border-b border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
                      Образец панели · {ORNAMENT_BY_KEY[specimen].latin}
                    </p>
                    <p className="mt-1 text-[15px] font-semibold text-white">
                      «{ORNAMENT_BY_KEY[specimen].label}»
                    </p>
                  </div>
                  <OrnamentToggle
                    value={specimen}
                    onChange={setSpecimen}
                    layoutId="specimen-ornament-pill"
                  />
                </div>

                <div className="relative aspect-[4/4.6] w-full">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={specimen}
                      initial={reduce ? false : { opacity: 0, scale: 1.015 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
                      transition={{ duration: 0.26, ease: EASE }}
                      className="absolute inset-0"
                    >
                      <OrnamentPlate
                        ornament={specimen}
                        className="h-full w-full"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="flex flex-col gap-3 border-t border-white/10 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <p className="max-w-[360px] text-[13px] leading-relaxed text-white/55">
                    {ORNAMENT_BY_KEY[specimen].summary}
                  </p>
                  <div className="flex shrink-0 flex-wrap gap-1.5">
                    {ORNAMENT_BY_KEY[specimen].specs.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/12 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-white/50"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Steps */}
            <ol className="flex min-w-0 flex-col">
              {CRAFT_STEPS.map((step, i) => {
                const Icon = step.icon;
                return (
                  <Reveal key={step.index} delay={0.04 * i}>
                    <li
                      className={`grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2 py-7 sm:gap-x-7 ${
                        i === 0
                          ? "border-t border-white/10 pt-0 sm:pt-0"
                          : "border-t border-white/10"
                      }`}
                    >
                      <div className="flex flex-col items-center gap-3">
                        <span className="font-mono text-[10px] tabular-nums tracking-[0.16em] text-[#E07A22]">
                          {step.index}
                        </span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-white/70">
                          <Icon size={15} strokeWidth={1.6} />
                        </span>
                      </div>
                      <div>
                        <h3 className="text-[19px] font-semibold tracking-[-0.015em] text-white sm:text-[22px]">
                          {step.title}
                        </h3>
                        <p className="mt-2 max-w-[540px] text-[14px] leading-relaxed text-white/55 sm:text-[15px]">
                          {step.text}
                        </p>
                      </div>
                    </li>
                  </Reveal>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* ───────────────────────── 03 · APPLICATIONS + CTA ───────────────────────── */}
      <section
        id="apply"
        aria-labelledby="apply-heading"
        className="relative border-t border-white/10 bg-[#08080a]"
      >
        <div className="mx-auto max-w-container px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-32">
          <Reveal>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
              <div>
                <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
                  <span className="text-[#E07A22]">03</span>
                  <span className="h-px w-6 bg-white/20" aria-hidden="true" />
                  Применение
                </p>
                <h2
                  id="apply-heading"
                  className="mt-5 max-w-[820px] text-[clamp(2rem,6vw,3.9rem)] font-semibold leading-[0.96] tracking-[-0.035em] text-white"
                >
                  Забор как элемент
                  <br />
                  <span className="text-white/38">архитектуры участка.</span>
                </h2>
              </div>
              <p className="max-w-[340px] text-[14px] leading-relaxed text-white/55 sm:text-[15px]">
                Орнамент работает и как самостоятельный экран, и как вставка в
                существующую конструкцию — от столбов до створок ворот.
              </p>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-4 sm:mt-16 md:grid-cols-3">
            {USE_CASES.map((item, i) => (
              <Reveal key={item.index} delay={0.05 * i} className="h-full">
                <article className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-white/10 bg-[#0d0d10] transition-spec hover:border-[#E07A22]/45">
                  <div className="relative h-[190px] border-b border-white/10 bg-[#09090b] p-3 sm:h-[210px]">
                    <UseCaseDiagram variant={item.diagram} />
                    <span className="absolute left-4 top-4 font-mono text-[10px] tracking-[0.16em] text-[#E07A22]">
                      {item.index}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <h3 className="text-[19px] font-semibold tracking-[-0.015em] text-white sm:text-[21px]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 flex-1 text-[14px] leading-relaxed text-white/55">
                      {item.text}
                    </p>
                    <p className="mt-5 border-t border-white/10 pt-4 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/40">
                      {item.meta}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          {/* Finale — copper consultation band */}
          <Reveal delay={0.08}>
            <div className="relative mt-16 overflow-hidden rounded-[26px] bg-[#E07A22] text-[#0d0d0f] sm:mt-20">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.16]"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(0,0,0,0.9) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.9) 1px, transparent 1px)",
                  backgroundSize: "36px 36px",
                }}
              />
              <div className="relative grid gap-10 p-7 sm:p-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:p-14">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#0d0d0f]/65">
                    Расчёт и консультация
                  </p>
                  <h2 className="mt-4 max-w-[700px] text-[clamp(2rem,5.5vw,3.6rem)] font-semibold leading-[0.94] tracking-[-0.04em]">
                    Ваш пролёт.
                    <br />
                    Ваш орнамент.
                    <br />
                    Наш расчёт.
                  </h2>
                  <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#0d0d0f]/70">
                    <span>Замер участка</span>
                    <span>Эскиз под размер</span>
                    <span>Монтаж под ключ</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3 lg:w-[280px]">
                  <motion.button
                    type="button"
                    onClick={openQuote}
                    whileTap={{ scale: 0.97 }}
                    className="group inline-flex h-[54px] items-center justify-center gap-2.5 rounded-full bg-[#0d0d0f] px-7 text-[14px] font-semibold text-white transition-spec hover:bg-black"
                  >
                    Рассчитать METAlita
                    <ArrowRight
                      size={16}
                      strokeWidth={2}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </motion.button>
                  <a
                    href="tel:+375291234567"
                    className="inline-flex h-[50px] items-center justify-center gap-2.5 rounded-full border border-[#0d0d0f]/25 px-6 font-mono text-[12px] tabular-nums text-[#0d0d0f] transition-colors hover:border-[#0d0d0f]/60"
                  >
                    <Phone size={14} strokeWidth={1.8} />
                    +375 (29) 123-45-67
                  </a>
                  <p className="mt-1 text-center font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#0d0d0f]/55">
                    Пн–Сб · 09:00–19:00 · Минск и РБ
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <FenceQuoteDrawer
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        initialFenceSlug="metalita"
      />
    </div>
  );
}
