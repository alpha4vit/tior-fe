"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, ArrowUpRight, Phone } from "lucide-react";
import { FENCE_SYSTEMS } from "@/data/fences-data";
import { FenceQuoteDrawer } from "@/components/fences/FenceQuoteDrawer";

const EASE = [0.22, 1, 0.36, 1] as const;

const systemBySlug = (slug: string) => {
  const found = FENCE_SYSTEMS.find((s) => s.slug === slug);
  if (!found) throw new Error(`Unknown fence system: ${slug}`);
  return found;
};

interface V2System {
  slug: string;
  index: string;
  title: string;
  tag: string;
  image: string;
  href: string;
  /** Curated engineering line shown over the stage. */
  note: string;
  /** Short comparison fields for the matrix. */
  profile: string;
  privacy: string;
  mounting: string;
  /** Compact 2×2 specs for the mobile deck. */
  shortSpecs: [string, string][];
  source: ReturnType<typeof systemBySlug>;
}

const V2_SYSTEMS: V2System[] = [
  {
    slug: "zhalyuzi",
    index: "01",
    title: "Забор-Жалюзи",
    tag: "Горизонтальные ламели",
    image: "/bento-grids/fence-jalousie.webp",
    href: "/catalog/zabory/zhalyuzi",
    note: "Ламели под углом закрывают обзор с улицы, но сохраняют сквозное проветривание участка.",
    profile: "Ламель 0,45–0,7 мм",
    privacy: "Полная с улицы",
    mounting: "Металл / кирпич / блок",
    shortSpecs: [
      ["Металл", "0,45–0,7 мм"],
      ["Высота", "1,5–2,4 м"],
    ],
    source: systemBySlug("zhalyuzi"),
  },
  {
    slug: "rancho",
    index: "02",
    title: "Забор Ранчо",
    tag: "Горизонтальный профиль",
    image: "/bento-grids/fence-ranch.webp",
    href: "/catalog/zabory/rancho",
    note: "Горизонтальный профиль с зазором 0–64 мм: от глухой приватности до прозрачного периметра.",
    profile: "Ламель, зазор 0–64 мм",
    privacy: "Дозированная",
    mounting: "Металл / кирпич / блок",
    shortSpecs: [
      ["Зазор", "0–64 мм"],
      ["Столбы", "Металл / кирпич"],
    ],
    source: systemBySlug("rancho"),
  },
  {
    slug: "shtaketnik",
    index: "03",
    title: "Металлический штакетник",
    tag: "Вертикальный профиль",
    image: "/bento-grids/fence-picket.webp",
    href: "/catalog/zabory/shtaketnik",
    note: "Вертикальные планки с завальцованной кромкой — в один или два ряда, с шагом под шахматку.",
    profile: "Европланка · М · К",
    privacy: "Светлая / шахматка",
    mounting: "1–2 ряда на лагах",
    shortSpecs: [
      ["Профили", "Европланка · М · К"],
      ["Монтаж", "1–2 ряда"],
    ],
    source: systemBySlug("shtaketnik"),
  },
  {
    slug: "3d-setka",
    index: "04",
    title: "3D / 2D-еврозабор",
    tag: "Сварные панели",
    image: "/bento-grids/fence-3d-mesh.webp",
    href: "/catalog/proflist-i-setka/setka",
    note: "Сварные панели из прутка 4–5 мм на болтовых хомутах: быстрый монтаж и обзор без глухих зон.",
    profile: "Пруток 4–5 мм · 2D 6/5/6",
    privacy: "Прозрачная",
    mounting: "Столбы + панели без сварки",
    shortSpecs: [
      ["Пруток", "4–5 мм · 2D 6/5/6"],
      ["Покрытие", "Цинк + RAL"],
    ],
    source: systemBySlug("3d-setka"),
  },
  {
    slug: "kombinirovannye",
    index: "05",
    title: "Заборы на кирпичных и блочных столбах",
    tag: "Комбинированные системы",
    image: "/bento-grids/fence-pillars.webp",
    href: "/catalog/zabory/kombinirovannye",
    note: "Кирпич, T-блок или ROCK-столбы с металлическим заполнением на монолитном ленточном фундаменте.",
    profile: "Кирпич · T-блок · ROCK",
    privacy: "По заполнению",
    mounting: "Ленточный фундамент",
    shortSpecs: [
      ["Столбы", "Кирпич · T-блок"],
      ["Основание", "Ленточный фундамент"],
    ],
    source: systemBySlug("kombinirovannye"),
  },
  {
    slug: "metalita",
    index: "06",
    title: "METAlita",
    tag: "Лазерный декор металла",
    image: "/bento-grids/fence-metalita.webp",
    href: "/catalog/zabory/metalita",
    note: "Листы стали 2–3 мм с лазерной резкой: художественный декор, который работает как самостоятельный экран.",
    profile: "Лазерная резка · 2–3 мм",
    privacy: "Художественный декор",
    mounting: "Столбы / вставки / экраны",
    shortSpecs: [
      ["Декор", "Лазерная резка 2–3 мм"],
      ["Коллекции", "3 варианта"],
    ],
    source: systemBySlug("metalita"),
  },
];

const MATRIX_COLS =
  "grid grid-cols-[56px_minmax(0,1.45fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.1fr)_110px]";

export function FencesV2View() {
  const [active, setActive] = useState(0);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteSlug, setQuoteSlug] = useState<string | undefined>(undefined);

  const stageRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const activeSystem = V2_SYSTEMS[active];

  // Pointer-driven depth for the architectural plate (desktop only).
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const springX = useSpring(mx, { stiffness: 90, damping: 18, mass: 0.5 });
  const springY = useSpring(my, { stiffness: 90, damping: 18, mass: 0.5 });
  const plateX = useTransform(springX, [-0.5, 0.5], [-16, 16]);
  const plateY = useTransform(springY, [-0.5, 0.5], [-10, 10]);

  const onStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const node = stageRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    if (glowRef.current) {
      glowRef.current.style.setProperty("--gx", `${(nx * 100).toFixed(1)}%`);
      glowRef.current.style.setProperty("--gy", `${(ny * 100).toFixed(1)}%`);
    }
    if (!reduce) {
      mx.set(nx - 0.5);
      my.set(ny - 0.5);
    }
  };

  const openQuote = useCallback(
    (slug?: string) => {
      setQuoteSlug(slug);
      setQuoteOpen(true);
    },
    []
  );

  return (
    <div className="bg-[#111113] text-white">
      {/* ───────────────────────── 01 · DESKTOP STAGE ───────────────────────── */}
      <section
        ref={stageRef}
        aria-label="Интерактивная сцена направлений заборов"
        onPointerMove={onStagePointerMove}
        onPointerLeave={() => {
          mx.set(0);
          my.set(0);
        }}
        className="relative hidden min-h-[calc(100svh-108px)] overflow-hidden border-b border-white/10 bg-[#0b0b0d] lg:block"
      >
        {/* Drifting architectural plates */}
        <motion.div
          style={reduce ? undefined : { x: plateX, y: plateY }}
          className="absolute inset-[-2.5%]"
        >
          {V2_SYSTEMS.map((s, i) => (
            <motion.div
              key={s.slug}
              aria-hidden={i !== active}
              initial={false}
              animate={{
                opacity: i === active ? 1 : 0,
                scale: i === active ? 1 : 1.07,
              }}
              transition={{ duration: reduce ? 0 : 0.55, ease: EASE }}
              className="absolute inset-0"
            >
              <Image
                src={s.image}
                alt=""
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-cover object-center"
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Directional dark scrims + copper pointer glow */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#08080a_0%,rgba(8,8,10,0.92)_30%,rgba(8,8,10,0.42)_58%,rgba(8,8,10,0.78)_100%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,10,0.74)_0%,rgba(8,8,10,0)_22%,rgba(8,8,10,0)_66%,rgba(8,8,10,0.94)_100%)]" />
        <div
          ref={glowRef}
          className="pointer-events-none absolute inset-0 mix-blend-screen"
          style={{
            background:
              "radial-gradient(620px circle at var(--gx, 62%) var(--gy, 42%), rgba(224,122,34,0.2), transparent 62%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.5]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        {/* Ghost chapter number */}
        <motion.span
          key={active}
          initial={reduce ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: reduce ? 0 : 0.32, ease: EASE }}
          aria-hidden="true"
          className="pointer-events-none absolute right-[23%] top-1/2 -translate-y-1/2 select-none font-mono text-[27vw] font-medium leading-none tracking-[-0.08em] text-white/[0.055] xl:text-[25vw]"
        >
          {activeSystem.index}
        </motion.span>

        <div className="relative z-10 mx-auto flex min-h-[calc(100svh-108px)] max-w-container flex-col px-8 pb-10 pt-8 lg:px-12">
          {/* Stage meta */}
          <div className="flex items-center justify-between gap-6 border-b border-white/10 pb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
            <span className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E07A22]" />
              TIOR / Каталог / Заборы и ограждения
            </span>
            <span>Архитектурный индекс · 06 направлений</span>
          </div>

          <div className="grid flex-1 grid-cols-[minmax(0,1fr)_360px] items-stretch gap-12 py-8 xl:grid-cols-[minmax(0,1fr)_390px] xl:gap-16">
            {/* Left: manifesto + live system plate */}
            <div className="flex min-w-0 flex-col justify-between">
              <div>
                <motion.h1
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: EASE }}
                  className="max-w-[11ch] text-[clamp(3.4rem,5.9vw,6rem)] font-semibold leading-[0.9] tracking-[-0.05em] text-white"
                >
                  Шесть систем.
                  <br />
                  <span className="text-[#E07A22]">Одна граница.</span>
                </motion.h1>
                <motion.p
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE, delay: 0.1 }}
                  className="mt-5 max-w-[470px] text-[15px] leading-relaxed text-white/60"
                >
                  От ламелей с регулируемым зазором до стали, прорезанной
                  лазером. Выберите направление в индексе — сцена покажет
                  конструкцию, а инженер соберёт смету под ваш пролёт.
                </motion.p>
              </div>

              {/* Active system plate — fixed height prevents CTA jump on switch */}
              <div className="mt-8 max-w-[600px]">
                <div className="flex h-[164px] flex-col justify-start">
                  <motion.div
                    key={`meta-${activeSystem.slug}`}
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
                  >
                    <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
                      <span className="text-[#E07A22]">{activeSystem.index}</span>
                      <span className="h-px w-6 bg-white/20" aria-hidden="true" />
                      {activeSystem.tag}
                    </p>
                    <h2 className="mt-2.5 line-clamp-2 text-[clamp(1.9rem,2.7vw,2.6rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-white">
                      {activeSystem.title}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-white/55">
                      {activeSystem.note}
                    </p>
                  </motion.div>
                </div>

                <motion.dl
                  key={`specs-${activeSystem.slug}`}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
                  className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 backdrop-blur-md"
                >
                  {activeSystem.source.specs.map(([label, value]) => (
                    <div key={label} className="h-[62px] bg-[#0c0c0e]/80 px-4 py-3">
                      <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                        {label}
                      </dt>
                      <dd className="mt-1.5 line-clamp-2 text-[12px] leading-snug text-white/85">
                        {value}
                      </dd>
                    </div>
                  ))}
                </motion.dl>

                <div className="mt-4 flex items-center gap-3">
                  <motion.button
                    type="button"
                    onClick={() => openQuote(activeSystem.slug)}
                    whileTap={{ scale: 0.97 }}
                    className="group inline-flex h-[50px] items-center justify-center gap-2.5 rounded-full bg-[#E07A22] px-6 text-[14px] font-semibold text-[#0d0d0f] transition-spec hover:bg-[#ef8a31]"
                  >
                    Рассчитать
                    <ArrowRight
                      size={16}
                      strokeWidth={2}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </motion.button>
                  <Link
                    href={activeSystem.href}
                    className="group inline-flex h-[50px] items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-6 text-[13px] text-white/80 backdrop-blur-md transition-spec hover:border-white/35 hover:text-white"
                  >
                    Открыть направление
                    <ArrowUpRight
                      size={15}
                      strokeWidth={1.8}
                      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </Link>
                </div>
              </div>
            </div>

            {/* Right: architectural index */}
            <div className="flex min-w-0 flex-col justify-center">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
                <span>Индекс направлений</span>
                <span className="tabular-nums">
                  {String(active + 1).padStart(2, "0")} / 06
                </span>
              </div>
              <div
                role="tablist"
                aria-label="Направления заборов"
                aria-orientation="vertical"
                className="mt-3 border-t border-white/15"
              >
                {V2_SYSTEMS.map((s, i) => {
                  const isActive = i === active;
                  return (
                    <button
                      key={s.slug}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls="fence-stage-panel"
                      onMouseEnter={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      onClick={() => setActive(i)}
                      className={`group relative flex h-[64px] w-full items-center gap-4 border-b border-white/10 px-3 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E07A22] ${
                        isActive
                          ? "bg-white/[0.055]"
                          : "hover:bg-white/[0.03]"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute inset-y-0 left-0 w-[2px] bg-[#E07A22] transition-opacity duration-200 ${
                          isActive ? "opacity-100" : "opacity-0"
                        }`}
                      />
                      <span
                        className={`w-7 shrink-0 font-mono text-[11px] tabular-nums tracking-[0.1em] transition-colors ${
                          isActive ? "text-[#E07A22]" : "text-white/35"
                        }`}
                      >
                        {s.index}
                      </span>
                      <span
                        className={`min-w-0 flex-1 text-[15px] font-semibold leading-[1.15] tracking-[-0.01em] transition-colors ${
                          isActive ? "text-white" : "text-white/60 group-hover:text-white/85"
                        }`}
                      >
                        {s.title}
                      </span>
                      <ArrowUpRight
                        size={15}
                        strokeWidth={1.7}
                        aria-hidden="true"
                        className={`shrink-0 transition-all duration-200 ${
                          isActive
                            ? "translate-x-0 text-[#E07A22] opacity-100"
                            : "-translate-x-1 text-white/40 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <p className="mt-4 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/35">
                Наведите курсор или нажмите · сцена обновится
              </p>
            </div>
          </div>

          {/* Screen-reader live announcement of the active plate */}
          <div id="fence-stage-panel" role="tabpanel" className="sr-only">
            {activeSystem.title}: {activeSystem.source.summary}
          </div>
        </div>
      </section>

      {/* ───────────────────────── 01 · MOBILE STAGE + INDEX ───────────────────────── */}
      <section
        aria-label="Направления заборов — сцена и индекс"
        className="relative overflow-hidden border-b border-white/10 bg-[#0b0b0d] lg:hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />
        <div className="relative px-5 pt-7 sm:px-8 sm:pt-9">
          <p className="flex items-center gap-2.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/45">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E07A22]" />
            TIOR / Заборы и ограждения
          </p>
          <h1 className="mt-3.5 text-[clamp(2.4rem,10.6vw,3.6rem)] font-semibold leading-[0.92] tracking-[-0.048em] text-white">
            Шесть систем.
            <br />
            <span className="text-[#E07A22]">Одна граница.</span>
          </h1>
          <p className="mt-3.5 max-w-[440px] text-[14px] leading-relaxed text-white/60">
            От ламелей с регулируемым зазором до стали, прорезанной лазером.
            Выберите направление в индексе — сцена покажет конструкцию.
          </p>
        </div>

        {/* Full-bleed active plate: crossfades + drifts on selection */}
        <div className="relative mt-5 h-[clamp(236px,34svh,340px)] w-full overflow-hidden sm:mt-6">
          {V2_SYSTEMS.map((s, i) => (
            <motion.div
              key={s.slug}
              aria-hidden={i !== active}
              initial={false}
              animate={{
                opacity: i === active ? 1 : 0,
                scale: i === active ? 1 : 1.06,
              }}
              transition={{ duration: reduce ? 0 : 0.55, ease: EASE }}
              className="absolute inset-0"
            >
              <Image
                src={s.image}
                alt={i === active ? `${s.title} — ${s.tag}` : ""}
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-cover object-center"
              />
            </motion.div>
          ))}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,10,0.62)_0%,rgba(8,8,10,0)_24%,rgba(8,8,10,0.04)_50%,rgba(11,11,13,0.92)_88%,#0b0b0d_100%)]" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_80%_100%,rgba(224,122,34,0.22),transparent_62%)]" />

          <div className="absolute inset-x-5 top-4 flex items-start justify-between gap-3 sm:inset-x-8">
            <span className="rounded-full border border-white/15 bg-[#0b0b0d]/60 px-2.5 py-1 font-mono text-[10px] tabular-nums tracking-[0.14em] text-white/80 backdrop-blur-md">
              {activeSystem.index} / 06
            </span>
            <span className="max-w-[72%] truncate rounded-full border border-[#E07A22]/40 bg-[#0b0b0d]/60 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#E07A22] backdrop-blur-md">
              {activeSystem.tag}
            </span>
          </div>

          <div className="absolute inset-x-5 bottom-0 pb-2 sm:inset-x-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.h2
                key={activeSystem.slug}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
                className="max-w-[16ch] text-[clamp(1.6rem,7.6vw,2.6rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-white"
              >
                {activeSystem.title}
              </motion.h2>
            </AnimatePresence>
          </div>
        </div>

        {/* Full index: all six directions visible together */}
        <div className="relative mt-4">
          <div className="flex items-center justify-between px-5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/40 sm:px-8">
            <span>Индекс направлений</span>
            <span className="tabular-nums">
              <span className="text-white">{activeSystem.index}</span> / 06
            </span>
          </div>
          <div
            role="tablist"
            aria-label="Направления заборов"
            aria-orientation="vertical"
            className="mt-2.5 border-t border-white/12"
          >
            {V2_SYSTEMS.map((s, i) => {
              const isActive = i === active;
              return (
                <button
                  key={s.slug}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="fence-mobile-panel"
                  onClick={() => setActive(i)}
                  className={`relative flex min-h-[52px] w-full items-center gap-3 border-b border-white/10 px-5 py-2.5 text-left transition-colors duration-200 active:bg-white/[0.05] sm:px-8 ${
                    isActive ? "bg-white/[0.045]" : ""
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 w-[2px] bg-[#E07A22] transition-opacity duration-200 ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  <span
                    className={`w-6 shrink-0 font-mono text-[11px] tabular-nums tracking-[0.1em] transition-colors duration-200 ${
                      isActive ? "text-[#E07A22]" : "text-white/35"
                    }`}
                  >
                    {s.index}
                  </span>
                  <span
                    className={`min-w-0 flex-1 text-[15.5px] font-semibold leading-[1.15] tracking-[-0.015em] transition-colors duration-200 ${
                      isActive ? "text-white" : "text-white/60"
                    }`}
                  >
                    {s.title}
                  </span>
                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.7}
                    aria-hidden="true"
                    className={`shrink-0 transition-all duration-200 ${
                      isActive
                        ? "translate-x-0 text-[#E07A22] opacity-100"
                        : "-translate-x-1 text-white/35 opacity-40"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Active system plate: note, specs, actions */}
        <div
          id="fence-mobile-panel"
          role="tabpanel"
          aria-live="polite"
          className="relative px-5 pb-8 pt-5 sm:px-8 sm:pb-10"
        >
          {/* Notes are stacked in one grid cell: container height = tallest note, zero layout shift on switch */}
          <div className="grid">
            {V2_SYSTEMS.map((s, i) => (
              <motion.p
                key={s.slug}
                aria-hidden={i !== active}
                initial={false}
                animate={{ opacity: i === active ? 1 : 0 }}
                transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                className="col-start-1 row-start-1 text-[13.5px] leading-relaxed text-white/60"
              >
                {s.note}
              </motion.p>
            ))}
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10">
            {activeSystem.source.specs.map(([label, value]) => (
              <div
                key={label}
                className="flex h-[64px] flex-col justify-center bg-[#0e0e11] px-3.5"
              >
                <dt className="font-mono text-[8.5px] uppercase tracking-[0.15em] text-white/40">
                  {label}
                </dt>
                <dd className="mt-1 line-clamp-2 text-[12px] leading-snug text-white/85">
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <motion.button
              type="button"
              onClick={() => openQuote(activeSystem.slug)}
              whileTap={{ scale: 0.97 }}
              className="inline-flex h-[50px] items-center justify-center gap-2 rounded-full bg-[#E07A22] px-4 text-[14px] font-semibold text-[#0d0d0f] transition-spec active:bg-[#ef8a31]"
            >
              Рассчитать
              <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
            </motion.button>
            <Link
              href={activeSystem.href}
              className="inline-flex h-[50px] items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-4 text-[13.5px] text-white/85 transition-spec active:scale-[0.97]"
            >
              Коллекция
              <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ───────────────────────── 02 · COMPARISON MATRIX ───────────────────────── */}
      <section
        aria-labelledby="v2-matrix-heading"
        className="relative border-b border-white/10 bg-[#0f0f12]"
      >
        <div className="mx-auto max-w-container px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
                <span className="text-[#E07A22]">02</span>
                <span className="h-px w-6 bg-white/20" aria-hidden="true" />
                Матрица направлений
              </p>
              <h2
                id="v2-matrix-heading"
                className="mt-4 max-w-[760px] text-[clamp(2rem,4.4vw,3.3rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-white"
              >
                Сравнить системы
                <br />
                <span className="text-white/38">по конструкции.</span>
              </h2>
            </div>
            <p className="max-w-[360px] text-[14px] leading-relaxed text-white/55">
              Шесть направлений в одном поле: профиль, приватность и способ
              монтажа. Откройте нужное — внутри коллекции, цены и готовые
              решения.
            </p>
          </div>

          {/* Desktop table */}
          <div className="mt-12 hidden lg:block">
            <div
              className={`${MATRIX_COLS} gap-6 border-b border-white/20 px-4 pb-3 font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35`}
            >
              <span>№</span>
              <span>Направление</span>
              <span>Профиль</span>
              <span>Приватность</span>
              <span>Монтаж</span>
              <span className="text-right">Перейти</span>
            </div>
            {V2_SYSTEMS.map((s, i) => (
              <Link
                key={s.slug}
                href={s.href}
                onMouseEnter={() => setActive(i)}
                className={`${MATRIX_COLS} group items-center gap-6 border-b border-white/10 px-4 py-5 transition-colors duration-200 hover:bg-white/[0.035]`}
              >
                <span className="font-mono text-[11px] tabular-nums tracking-[0.1em] text-white/35 transition-colors group-hover:text-[#E07A22]">
                  {s.index}
                </span>
                <span className="min-w-0">
                  <span className="block text-[17px] font-semibold leading-tight tracking-[-0.015em] text-white">
                    {s.title}
                  </span>
                  <span className="mt-1 block font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#E07A22]/85">
                    {s.tag}
                  </span>
                </span>
                <span className="min-w-0 text-[13px] leading-snug text-white/65">
                  {s.profile}
                </span>
                <span className="min-w-0 text-[13px] leading-snug text-white/65">
                  {s.privacy}
                </span>
                <span className="min-w-0 text-[13px] leading-snug text-white/65">
                  {s.mounting}
                </span>
                <span className="flex items-center justify-end gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/45 transition-colors group-hover:text-white">
                  Открыть
                  <ArrowUpRight
                    size={14}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </span>
              </Link>
            ))}
          </div>

          {/* Mobile / tablet editorial list */}
          <div className="mt-10 border-t border-white/15 lg:hidden">
            {V2_SYSTEMS.map((s) => (
              <Link
                key={s.slug}
                href={s.href}
                className="group flex items-start gap-4 border-b border-white/10 py-5 active:bg-white/[0.03]"
              >
                <span className="mt-0.5 w-6 shrink-0 font-mono text-[10.5px] tabular-nums tracking-[0.1em] text-[#E07A22]">
                  {s.index}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[18px] font-semibold leading-[1.12] tracking-[-0.02em] text-white">
                    {s.title}
                  </span>
                  <span className="mt-1.5 block text-[13px] leading-relaxed text-white/55">
                    {s.profile} · {s.mounting}
                  </span>
                  <span className="mt-2 inline-block font-mono text-[9px] uppercase tracking-[0.15em] text-white/35">
                    {s.source.tag}
                  </span>
                </span>
                <ArrowUpRight
                  size={17}
                  strokeWidth={1.6}
                  aria-hidden="true"
                  className="mt-1 shrink-0 text-white/35 transition-colors group-active:text-white"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────────── 03 · FINALE ───────────────────────── */}
      <section
        aria-labelledby="v2-finale-heading"
        className="relative overflow-hidden bg-[#0b0b0d]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(60% 80% at 78% 46%, rgba(224,122,34,0.16), transparent 65%)",
          }}
        />
        <div className="relative mx-auto grid max-w-container gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:items-end lg:gap-16 lg:px-12 lg:py-24">
          <div>
            <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
              <span className="text-[#E07A22]">03</span>
              <span className="h-px w-6 bg-white/20" aria-hidden="true" />
              Расчёт и замер
            </p>
            <h2
              id="v2-finale-heading"
              className="mt-4 max-w-[760px] text-[clamp(2.2rem,4.8vw,3.8rem)] font-semibold leading-[0.96] tracking-[-0.04em] text-white"
            >
              Не знаете, какая система
              <br />
              <span className="text-[#E07A22]">ваша?</span>
            </h2>
            <p className="mt-4 max-w-[480px] text-[14px] leading-relaxed text-white/55 sm:text-[15px]">
              Оставьте периметр и пожелания — инженер подберёт профиль под
              столбы, грунт и задачу приватности, а затем подготовит смету.
              Замер в Минске и по Беларуси — бесплатно.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <motion.button
              type="button"
              onClick={() => openQuote(activeSystem.slug)}
              whileTap={{ scale: 0.97 }}
              className="group inline-flex h-[54px] items-center justify-center gap-2.5 rounded-full bg-[#E07A22] px-7 text-[14px] font-semibold text-[#0d0d0f] transition-spec hover:bg-[#ef8a31]"
            >
              Рассчитать периметр
              <ArrowRight
                size={16}
                strokeWidth={2}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </motion.button>
            <a
              href="tel:+375291234567"
              className="inline-flex h-[50px] items-center justify-center gap-2.5 rounded-full border border-white/15 bg-white/[0.03] px-6 font-mono text-[12px] tabular-nums text-white/80 transition-spec hover:border-white/35 hover:text-white"
            >
              <Phone size={14} strokeWidth={1.8} aria-hidden="true" />
              +375 (29) 123-45-67
            </a>
            <p className="mt-1 text-center font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/35">
              Пн–Сб · 09:00–19:00 · Минск и РБ
            </p>
          </div>
        </div>
      </section>

      <FenceQuoteDrawer
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        initialFenceSlug={quoteSlug}
      />
    </div>
  );
}
