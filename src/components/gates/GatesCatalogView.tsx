"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, ChevronRight, Ruler, ShieldCheck } from "lucide-react";
import { GATE_SYSTEMS, type GateSystem } from "@/data/gates-data";
import { GateQuoteDrawer } from "./GateQuoteDrawer";
import { GatesSeoAccordion } from "./GatesSeoAccordion";

const EASE = [0.22, 1, 0.36, 1] as const;

const TRUST_METRICS = [
  { icon: BadgeCheck, value: "Под ключ", label: "от замера до пусконаладки" },
  { icon: Ruler, value: "Бесплатно", label: "замер в Минске" },
  { icon: ShieldCheck, value: "Гарантия", label: "на конструкцию и монтаж" },
] as const;

const WORKFLOW = [
  "Бесплатный замер",
  "Изготовление в цеху",
  "Монтаж и автоматизация",
] as const;

const bySlug = (slug: string) => GATE_SYSTEMS.find((g) => g.slug === slug)!;

/** Unified Dark Liquid Glass CTA — copper reserved for the quote tile */
const LIQUID_CTA =
  "flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 font-medium text-white backdrop-blur-md transition-all hover:border-[#E07A22] hover:bg-[#E07A22] active:bg-[#E07A22]";

/** Full-bleed media + readability gradient shared by all photo tiles. */
function TileBackdrop({ src, alt }: { src: string; alt: string }) {
  const isVideo = /\.(mp4|webm)(\?.*)?$/i.test(src);
  const isGif = /\.gif(\?.*)?$/i.test(src);
  return (
    <>
      {isVideo ? (
        <video
          src={src}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : isGif ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-tr from-[#111113]/90 via-[#111113]/45 to-transparent" />
    </>
  );
}

function tileCls(highlighted: boolean, extra = "") {
  return `group relative overflow-hidden rounded-2xl border bg-[#1A1A1D] transition-spec ${extra} ${
    highlighted
      ? "border-[#E07A22]/70 ring-2 ring-[#E07A22]"
      : "border-white/10 hover:border-[#E07A22]/60"
  }`;
}

/* ---------- Tile 1: large 2x2 hero (otkatnye) ---------- */

function HeroTile({
  system,
  onQuote,
  highlighted,
  cardRef,
}: {
  system: GateSystem;
  onQuote: (slug: string) => void;
  highlighted: boolean;
  cardRef: (el: HTMLElement | null) => void;
}) {
  return (
    <motion.article
      ref={cardRef}
      layoutId="bento-gates-hero"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: EASE }}
      className={tileCls(
        highlighted,
        "col-span-2 row-span-1 flex min-h-[280px] flex-col justify-end p-3.5 sm:min-h-[340px] sm:p-5 lg:col-span-2 lg:row-span-2 lg:min-h-[480px] lg:p-7"
      )}
    >
      <TileBackdrop src={system.image} alt={system.title} />
      <div className="relative">
        {system.pillTag && (
          <span className="hidden rounded-full border border-[#E07A22]/50 bg-[#E07A22]/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#E07A22] backdrop-blur-sm sm:inline-block">
            {system.pillTag}
          </span>
        )}
        <h3 className="mt-1.5 text-lg font-bold tracking-tight leading-snug text-white sm:mt-2 sm:text-xl lg:text-2xl">
          {system.title}
        </h3>

        <dl className="mt-3 hidden grid-cols-2 gap-px overflow-hidden rounded-lg border border-white/15 bg-white/15 backdrop-blur-sm sm:grid sm:grid-cols-4">
          {system.specs.slice(0, 4).map(([label, value]) => (
            <div key={label} className="bg-[#111113]/80 px-2.5 py-2">
              <dt className="font-mono text-[9px] uppercase tracking-wider text-white/40">
                {label}
              </dt>
              <dd className="mt-0.5 font-mono text-[11px] font-medium tabular-nums text-white/90">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Mobile: 1–2 liquid-glass spec pills */}
        <div className="mt-2 flex flex-wrap gap-1.5 sm:hidden">
          {system.specs.slice(0, 2).map(([, value]) => (
            <span
              key={value}
              className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[10px] tabular-nums text-white/75 backdrop-blur-sm"
            >
              {value}
            </span>
          ))}
        </div>

        <div className="mt-3 hidden flex-wrap items-center gap-2 sm:flex">
          {system.fillings.slice(0, 3).map((f) => (
            <span
              key={f}
              className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] text-white/70 backdrop-blur-sm"
            >
              {f}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onQuote(system.slug)}
          className={`${LIQUID_CTA} mt-3 w-fit px-4 py-2 text-[13px] sm:mt-5 sm:px-5 sm:py-2.5 sm:text-sm`}
        >
          Рассчитать по размерам <ArrowRight size={14} aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
}

/* ---------- Tile 2: wide card (sektsionnye) — 1x1 mobile, 2x1 desktop ---------- */

function WideTile({
  system,
  onQuote,
  highlighted,
  cardRef,
}: {
  system: GateSystem;
  onQuote: (slug: string) => void;
  highlighted: boolean;
  cardRef: (el: HTMLElement | null) => void;
}) {
  return (
    <motion.article
      ref={cardRef}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: EASE, delay: 0.03 }}
      className={tileCls(
        highlighted,
        "col-span-1 flex min-h-[210px] flex-col justify-end p-3.5 sm:min-h-[230px] sm:p-5 lg:col-span-2 lg:row-span-1 lg:min-h-[230px] lg:p-6"
      )}
    >
      <TileBackdrop src={system.image} alt={system.title} />
      <div className="relative">
        {system.pillTag && (
          <span className="inline-flex whitespace-nowrap rounded-full border border-[#E07A22]/50 bg-[#E07A22]/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#E07A22] backdrop-blur-sm">
            {system.pillTag}
          </span>
        )}
        <h3 className="mt-1.5 text-lg font-bold tracking-tight leading-snug text-white sm:text-xl lg:text-2xl">{system.title}</h3>
        <dl className="mt-2 hidden flex-wrap gap-x-5 gap-y-1.5 sm:flex">
          {system.specs.slice(0, 4).map(([label, value]) => (
            <div key={label}>
              <dt className="font-mono text-[9px] uppercase tracking-wider text-white/40">
                {label}
              </dt>
              <dd className="font-mono text-[12px] font-medium tabular-nums text-white/90">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-2 flex flex-wrap gap-1.5 sm:hidden">
          {system.specs.slice(0, 2).map(([, value]) => (
            <span
              key={value}
              className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 font-mono text-[10px] tabular-nums text-white/75 backdrop-blur-sm"
            >
              {value}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onQuote(system.slug)}
          className={`${LIQUID_CTA} mt-3 w-fit px-3.5 py-2 text-[12.5px]`}
        >
          Рассчитать <ArrowRight size={13} aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
}

/* ---------- Tiles 3–5: compact 1x1 ---------- */

function CompactTile({
  system,
  onQuote,
  highlighted,
  cardRef,
  darkImage = false,
}: {
  system: GateSystem;
  onQuote: (slug: string) => void;
  highlighted: boolean;
  cardRef: (el: HTMLElement | null) => void;
  /** Extra dark gradient for bright-sky photos */
  darkImage?: boolean;
}) {
  return (
    <motion.article
      ref={cardRef}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: EASE, delay: 0.05 }}
      className={tileCls(
        highlighted,
        "col-span-1 flex min-h-[190px] flex-col justify-end p-3.5 sm:min-h-[240px] sm:p-4 lg:min-h-[240px]"
      )}
    >
      <TileBackdrop src={system.image} alt={system.title} />
      {darkImage && (
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/45 to-black/85" />
      )}
      <div className="relative">
        <span className="inline-flex whitespace-nowrap rounded-md border border-white/15 bg-black/50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white/80 backdrop-blur-sm">
          {system.tag}
        </span>
        <h3 className="mt-1.5 text-lg font-bold tracking-tight leading-snug text-white sm:mt-2 sm:text-xl lg:text-2xl">
          {system.title}
        </h3>
        {/* Mobile: spec pills */}
        {system.compactSpecs && (
          <div className="mt-2 flex flex-wrap gap-1.5 sm:hidden">
            {system.compactSpecs.map(([, value]) => (
              <span
                key={value}
                className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 font-mono text-[10px] tabular-nums text-white/75 backdrop-blur-sm"
              >
                {value}
              </span>
            ))}
          </div>
        )}
        {system.compactSpecs && (
          <dl className="mt-2.5 hidden grid-cols-2 gap-px overflow-hidden rounded-lg border border-white/15 bg-white/15 sm:grid">
            {system.compactSpecs.map(([label, value]) => (
              <div key={label} className="bg-[#111113]/80 px-2 py-1.5">
                <dt className="font-mono text-[8.5px] uppercase tracking-wider text-white/40">
                  {label}
                </dt>
                <dd className="mt-0.5 font-mono text-[10.5px] font-medium tabular-nums text-white/85">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        )}
        <button
          type="button"
          onClick={() => onQuote(system.slug)}
          className={`${LIQUID_CTA} mt-2.5 px-3 py-1.5 text-[12px] sm:mt-3 sm:px-3.5 sm:py-2 sm:text-[12.5px]`}
        >
          Рассчитать <ArrowRight size={13} aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
}

/* ---------- Tile 6: copper CTA tile — «Бесплатный замер» ---------- */

function QuoteTile({ onQuote }: { onQuote: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onQuote}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: EASE, delay: 0.1 }}
      className="group col-span-1 flex min-h-[190px] flex-col items-start justify-between overflow-hidden rounded-2xl border border-[#E07A22]/60 bg-[#B54918] p-3.5 text-left transition-spec hover:bg-[#c9571d] sm:min-h-[240px] sm:p-4 lg:order-last lg:min-h-[240px]"
      style={{
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      <span className="font-mono text-[10px] uppercase tracking-wider text-white/60">
        TIOR · Заявка
      </span>
      <span>
        <span className="block text-lg font-bold tracking-tight leading-snug text-white sm:text-xl lg:text-2xl">
          Бесплатный замер
        </span>
        <span className="mt-1 block text-[11.5px] leading-snug text-white/75">
          Расчёт и выезд инженера →
        </span>
      </span>
    </motion.button>
  );
}

/* ---------- Tile 7: wide banner (komplekty) ---------- */

function BannerTile({
  system,
  onQuote,
  highlighted,
  cardRef,
}: {
  system: GateSystem;
  onQuote: (slug: string) => void;
  highlighted: boolean;
  cardRef: (el: HTMLElement | null) => void;
}) {
  return (
    <motion.article
      ref={cardRef}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: EASE, delay: 0.08 }}
      className={tileCls(
        highlighted,
        "col-span-2 flex min-h-[170px] flex-col justify-center p-4 sm:p-5 lg:col-span-3 lg:row-span-1 lg:min-h-[190px] lg:p-7"
      )}
    >
      <TileBackdrop src={system.image} alt={system.title} />
      <div className="absolute inset-0 bg-[#111113]/50" />
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#E07A22]">
            {system.tag}
          </span>
          <h3 className="mt-1 text-lg font-bold tracking-tight leading-snug text-white sm:text-xl lg:text-2xl">
            Калитки и консольные комплекты
          </h3>
          <p className="mt-1 hidden max-w-xl text-[12.5px] leading-relaxed text-white/55 sm:block">
            Встроенные и отдельно стоящие калитки в едином стиле с воротами и
            забором. Тяжёлые раздвижные системы: направляющая шина, роликовые
            опоры, уловители — для проёмов до 6 м.
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {["В ЕДИНОМ СТИЛЕ С ЗАБОРОМ", "ФУРНИТУРА ДО 800 КГ"].map((t) => (
              <span
                key={t}
                className="rounded-md border border-white/15 bg-black/40 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-white/55 backdrop-blur-sm"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onQuote(system.slug)}
          className={`${LIQUID_CTA} w-fit shrink-0 px-5 py-2.5 text-[13px] sm:px-6 sm:py-3 sm:text-sm`}
        >
          Заказать замер / комплект <ArrowRight size={14} aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
}

/* ---------- main view ---------- */

interface GatesCatalogViewProps {
  /** Active subcategory slug — highlights + scrolls to that tile. */
  activeSlug?: string;
}

export function GatesCatalogView({ activeSlug }: GatesCatalogViewProps) {
  const [quoteSlug, setQuoteSlug] = useState<string | undefined>(undefined);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  const openQuote = (slug?: string) => {
    setQuoteSlug(slug);
    setQuoteOpen(true);
  };

  useEffect(() => {
    if (!activeSlug) return;
    cardRefs.current[activeSlug]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, [activeSlug]);

  const setRef = (slug: string) => (el: HTMLElement | null) => {
    cardRefs.current[slug] = el;
  };

  const highlighted = (slug: string) => activeSlug === slug;

  return (
    <main className="mx-auto max-w-container px-4 pb-10 lg:px-6">
      {/* Mobile: compact header — breadcrumbs + H1, grid starts immediately */}
      <header className="pt-5 lg:hidden">
        <nav
          aria-label="Хлебные крошки"
          className="flex items-center gap-1 font-mono text-[11px] text-white/40"
        >
          <Link href="/" className="transition-colors hover:text-white/70">
            Главная
          </Link>
          <ChevronRight size={11} aria-hidden="true" />
          <span className="text-white/70">Ворота и калитки</span>
        </nav>
        <div className="mt-2 flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Ворота и калитки
          </h1>
          <BadgeCheck size={16} className="text-[#E07A22]" aria-hidden="true" />
        </div>
      </header>

      {/* Desktop: full hero */}
      <section className="hidden pt-8 lg:block lg:pt-12">
        <nav
          aria-label="Хлебные крошки"
          className="flex items-center gap-1 font-mono text-[11px] text-white/40"
        >
          <Link href="/" className="transition-colors hover:text-white/70">
            Главная
          </Link>
          <ChevronRight size={11} aria-hidden="true" />
          <span className="text-white/70">Ворота и калитки</span>
        </nav>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E07A22]/40 bg-[#E07A22]/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#E07A22]">
            <BadgeCheck size={13} aria-hidden="true" />
            Индивидуальное производство · Монтаж по Минску и РБ
          </span>
        </div>
        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white lg:text-4xl">
              Ворота и калитки под ключ
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/55">
              Инженерные системы откатных, распашных и секционных ворот.
              Каждая конструкция рассчитывается под точный проём — от замера
              до монтажа и пусконаладки автоматики.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openQuote()}
            className="flex w-fit items-center gap-2 rounded-lg bg-[#E07A22] px-5 py-3 text-sm font-medium text-black transition-spec hover:bg-[#f08d3c]"
          >
            <Ruler size={16} aria-hidden="true" />
            Заказать бесплатный замер
          </button>
        </div>

        {/* Trust strip */}
        <dl className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-3">
          {TRUST_METRICS.map(({ icon: Icon, value, label }) => (
            <div
              key={label}
              className="flex items-center gap-3 bg-[#111113] px-4 py-3"
            >
              <Icon size={18} className="shrink-0 text-[#E07A22]" aria-hidden="true" />
              <div>
                <dt className="font-mono text-[13px] font-semibold tabular-nums text-white">
                  {value}
                </dt>
                <dd className="text-[11px] text-white/45">{label}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      {/* Asymmetric bento grid — gap-free on both breakpoints */}
      <section className="mt-4 grid grid-cols-2 gap-2.5 lg:mt-8 lg:grid-cols-4 lg:gap-4">
        <HeroTile
          system={bySlug("otkatnye")}
          onQuote={openQuote}
          highlighted={highlighted("otkatnye")}
          cardRef={setRef("otkatnye")}
        />
        <WideTile
          system={bySlug("sektsionnye")}
          onQuote={openQuote}
          highlighted={highlighted("sektsionnye")}
          cardRef={setRef("sektsionnye")}
        />
        <CompactTile
          system={bySlug("raspashnye")}
          onQuote={openQuote}
          highlighted={highlighted("raspashnye")}
          cardRef={setRef("raspashnye")}
          darkImage
        />
        <CompactTile
          system={bySlug("rolvorota")}
          onQuote={openQuote}
          highlighted={highlighted("rolvorota")}
          cardRef={setRef("rolvorota")}
        />
        <QuoteTile onQuote={() => openQuote()} />
        <BannerTile
          system={bySlug("komplekty")}
          onQuote={openQuote}
          highlighted={highlighted("komplekty")}
          cardRef={setRef("komplekty")}
        />
      </section>

      {/* Mobile: compact trust strip below the grid */}
      <dl className="mt-4 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 lg:hidden">
        {TRUST_METRICS.map(({ icon: Icon, value, label }) => (
          <div
            key={label}
            className="flex items-center gap-2 bg-[#111113] px-3 py-2.5"
          >
            <Icon size={15} className="shrink-0 text-[#E07A22]" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="truncate font-mono text-[11px] font-semibold tabular-nums text-white">
                {value}
              </dt>
              <dd className="truncate text-[10px] text-white/45">{label}</dd>
            </div>
          </div>
        ))}
      </dl>

      {/* Workflow strip */}
      <section className="mt-6 lg:mt-8">
        <ol className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-3">
          {WORKFLOW.map((step, i) => (
            <li
              key={step}
              className="flex items-center gap-3 bg-[#111113] px-4 py-3"
            >
              <span className="font-mono text-[12px] font-semibold tabular-nums text-[#E07A22]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-wider text-white/60">
                {step}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* SEO FAQ + engineering guide — below the grid, content indexed */}
      <GatesSeoAccordion />

      <GateQuoteDrawer
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        initialGateSlug={quoteSlug}
      />
    </main>
  );
}
