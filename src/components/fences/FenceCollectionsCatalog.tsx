"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { ArrowRight, ImageOff } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import {
  getFenceCollectionFamily,
  type FenceCollection,
  type FenceCollectionFamily,
} from "@/data/fence-collections";
import { FenceQuoteDrawer } from "./FenceQuoteDrawer";
import { CollectionQuoteSheet } from "./CollectionQuoteSheet";

const EASE = [0.22, 1, 0.36, 1] as const;

const money = (n: number) =>
  n.toLocaleString("ru-RU", { maximumFractionDigits: 0 });

function quoteKeyDown(fn: () => void) {
  return (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fn();
    }
  };
}

const BLUEPRINT_GRID = {
  backgroundImage:
    "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
  backgroundSize: "32px 32px",
} as const;

/** Collection photo with a locked-size Dark Monolith fallback —
 *  never renders a broken <img> icon; zero CLS on error. */
function SafeCollectionImage({
  src,
  alt,
  tag,
  priority,
  sizes,
}: {
  src: string;
  alt: string;
  tag?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#111111] px-6 text-center"
        style={BLUEPRINT_GRID}
        role="img"
        aria-label={alt}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
          <ImageOff size={20} className="text-white/30" strokeWidth={1.5} aria-hidden="true" />
        </span>
        {tag && (
          <span className="rounded-full border border-[#E07A22]/50 bg-[#E07A22]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#E07A22]">
            {tag}
          </span>
        )}
        <p className="max-w-[26ch] text-[12px] leading-snug text-white/45">{alt}</p>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}

/** Individual collection editorial block for desktop right column */
function CollectionEditorialBlock({
  item,
  index,
  total,
  isActive,
  onSelect,
  onActivate,
}: {
  item: FenceCollection;
  index: number;
  total: number;
  isActive: boolean;
  onSelect: () => void;
  onActivate: (index: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { margin: "-40% 0px -40% 0px", once: false });

  // Scroll-sync: the block occupying the viewport band becomes active,
  // driving the sticky preview photo/badge on the left.
  useEffect(() => {
    if (isInView) onActivate(index);
  }, [isInView, index, onActivate]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: isInView ? 1 : 0.6, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className={`relative min-h-[340px] flex flex-col justify-center p-6 rounded-2xl border transition-all duration-300 ${
        isActive
          ? "border-[#E07A22]/50 bg-[#1A1A1D]/80 opacity-100 shadow-[0_0_40px_-10px_rgba(224,122,34,0.15)]"
          : "border-white/5 bg-transparent opacity-60 hover:opacity-100 hover:border-white/15"
      }`}
      data-collection-index={index}
    >
      {/* Active indicator bar */}
      <AnimatePresence mode="wait">
        {isActive && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: "100%", opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="absolute left-0 top-0 h-full w-full rounded-2xl border border-[#E07A22]/30 bg-gradient-to-r from-[#E07A22]/10 via-transparent to-transparent pointer-events-none"
          />
        )}
      </AnimatePresence>

      <div className="relative z-10 space-y-4">
        {/* Index badge */}
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] uppercase tracking-wider text-white/40">
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
          <span className="max-w-[12rem] truncate px-2 py-0.5 rounded-full border border-[#E07A22]/50 bg-[#E07A22]/10 font-mono text-[10px] uppercase tracking-wider text-[#E07A22]">
            {item.tag}
          </span>
        </div>

        {/* Title */}
        <h2 className="text-2xl lg:text-3xl font-bold tracking-tight leading-snug text-white">
          {item.title}
        </h2>

        {/* Description */}
        <p className="text-base leading-relaxed text-white/70 max-w-lg">
          {item.description}
        </p>

        {/* Spec tags */}
        <div className="flex flex-wrap items-center gap-2">
          {item.specs.slice(0, 3).map((spec, i) => (
            <span
              key={i}
              className="inline-flex items-center rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] tabular-nums text-white/60 hover:text-white/80 hover:border-white/20 transition-colors"
            >
              {spec}
            </span>
          ))}
          {item.estimatePriceByn != null && (
            <span className="inline-flex items-center rounded-lg border border-[#E07A22]/30 bg-[#E07A22]/[0.07] px-3 py-1 font-mono text-[11px] tabular-nums text-[#E07A22]">
              ориентир ~{money(item.estimatePriceByn)} BYN/{item.priceUnit ?? "м²"}
            </span>
          )}
        </div>

        {/* CTA Button — opens the quote sheet with this collection preselected */}
        <button
          type="button"
          onClick={onSelect}
          className="mt-4 w-fit group flex items-center gap-2 rounded-lg border border-[#E07A22]/60 bg-[#B54918] px-5 py-3 text-sm font-medium text-white transition-all hover:bg-[#c9571d] hover:border-[#E07A22] focus:outline-none focus:ring-2 focus:ring-[#E07A22]/50 focus:ring-offset-2 focus:ring-offset-[#111113]"
          aria-label={`Рассчитать ${item.title}`}
        >
          Рассчитать эту коллекцию
          <ArrowRight
            size={16}
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-1"
          />
        </button>
      </div>
    </motion.div>
  );
}

/** Full-viewport sticky left preview — photo crossfades on scroll. */
function StickyImageViewport({
  activeItem,
  activeIndex,
  total,
}: {
  activeItem: FenceCollection;
  activeIndex: number;
  total: number;
}) {
  const imageUrl = activeItem.image;

  return (
    <div className="relative col-span-6 hidden self-stretch lg:block">
      {/* self-stretch: column spans the full grid-row height so the sticky
          child has room to travel while the right column scrolls. */}
      <div className="sticky top-0 h-[90dvh] overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeItem.slug}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="absolute inset-0"
          >
            <SafeCollectionImage
              src={imageUrl}
              alt={activeItem.title}
              tag={activeItem.tag}
              priority={activeIndex === 0}
              sizes="50vw"
            />
            {/* Subtle dark gradients — legibility for overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#111113]/95 via-[#111113]/25 to-[#111113]/10" />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#111113]/80 to-transparent" />
          </motion.div>
        </AnimatePresence>

        {/* Bottom-left glass badge: index + collection code + title */}
        <div className="absolute bottom-6 left-6 right-6">
          <div className="inline-flex max-w-full flex-col gap-1.5 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-white/50">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(total).padStart(2, "0")}
              </span>
              <span className="rounded-full border border-[#E07A22]/50 bg-[#E07A22]/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#E07A22]">
                {activeItem.tag}
              </span>
            </div>
            <p className="max-w-md truncate text-sm font-semibold tracking-tight text-white">
              {activeItem.title}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Mobile horizontal snap carousel */
function MobileCarousel({
  items,
  onSelect,
  activeIndex,
  setActiveIndex,
}: {
  items: FenceCollection[];
  onSelect: (item: FenceCollection) => void;
  activeIndex: number;
  setActiveIndex: (index: number) => void;
}) {
  const carouselRef = useRef<HTMLDivElement>(null);
  // Guard: ignore taps that were actually horizontal carousel drags.
  const downX = useRef<number | null>(null);

  // Sync active index on scroll
  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;

    // Active card = the one whose center is nearest the carousel center.
    const handleScroll = () => {
      const elRect = el.getBoundingClientRect();
      const containerCenter = elRect.left + elRect.width / 2;
      let best = 0;
      let bestDist = Infinity;
      el.querySelectorAll<HTMLElement>("article").forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const dist = Math.abs(r.left + r.width / 2 - containerCenter);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      setActiveIndex(best);
    };

    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, [items.length, setActiveIndex]);

  return (
    <div className="mt-6 lg:hidden">
      <div
        ref={carouselRef}
        className="flex overflow-x-auto overscroll-x-contain snap-x snap-mandatory gap-3 pb-4 -mx-4 px-4 no-scrollbar"
        role="region"
        aria-label="Коллекции заборов"
      >
        {items.map((item, index) => {
          const isActive = index === activeIndex;
          return (
          <motion.article
            key={item.slug}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: isActive ? 1 : 0.7, x: 0 }}
            transition={{ duration: 0.3, ease: EASE, delay: index * 0.05 }}
            className={`w-[85vw] shrink-0 snap-center bg-[#1A1A1D] rounded-2xl overflow-hidden flex flex-col transition-all duration-300 cursor-pointer ${
              isActive
                ? "border border-[#E07A22]/60 opacity-100 shadow-[0_0_36px_-10px_rgba(224,122,34,0.4)]"
                : "border border-white/5 opacity-70"
            }`}
            role="button"
            aria-label={`Рассчитать ${item.title}`}
            tabIndex={0}
            onPointerDown={(e) => {
              downX.current = e.clientX;
            }}
            onClick={(e) => {
              if (
                downX.current != null &&
                Math.abs(e.clientX - downX.current) > 10
              ) {
                return; // was a carousel swipe, not a tap
              }
              onSelect(item);
            }}
            onKeyDown={quoteKeyDown(() => onSelect(item))}
          >
            {/* Image */}
            <div className="relative aspect-[16/10] overflow-hidden">
              <SafeCollectionImage
                src={item.image}
                alt={item.title}
                tag={item.tag}
                sizes="85vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111113]/90 via-[#111113]/30 to-transparent" />
              {/* Index badge on image — dark translucent backdrop for contrast */}
              <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full border border-white/10 bg-black/65 px-3 py-1.5 backdrop-blur-md">
                <span className="font-mono text-[10px] uppercase tracking-wider text-white/70">
                  {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                </span>
                <span className={`rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider transition-colors ${
                  isActive
                    ? "border-[#E07A22] bg-[#E07A22]/20 text-[#E07A22]"
                    : "border-[#E07A22]/40 bg-[#E07A22]/10 text-[#E07A22]/80"
                }`}>
                  {item.tag}
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="flex flex-1 flex-col p-4 space-y-3">
              <h3 className="text-lg font-bold tracking-tight text-white line-clamp-1">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-white/60 line-clamp-2">
                {item.description}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {item.specs[0] && (
                  <span className="inline-flex max-w-full items-center truncate rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] tabular-nums text-white/60">
                    {item.specs[0]}
                  </span>
                )}
                {item.estimatePriceByn != null && (
                  <span className="inline-flex items-center rounded-lg border border-[#E07A22]/30 bg-[#E07A22]/[0.07] px-2.5 py-1 font-mono text-[10px] tabular-nums text-[#E07A22]">
                    ~{money(item.estimatePriceByn)} BYN/{item.priceUnit ?? "м²"}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(item);
                }}
                className="mt-auto w-full group flex items-center justify-center gap-2 rounded-lg border border-[#E07A22]/60 bg-[#B54918] px-4 py-2.5 text-sm font-medium text-white transition-all hover:bg-[#c9571d] hover:border-[#E07A22]"
              >
                Рассчитать
                <ArrowRight size={14} aria-hidden="true" className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </motion.article>
          );
        })}
      </div>

      {/* Pagination dots / progress indicator */}
      <div className="flex items-center justify-center gap-1.5 mt-4">
        <span className="font-mono text-[11px] text-white/40">
          {String(activeIndex + 1).padStart(2, "0")}
        </span>
        <span className="px-2 py-0.5 rounded-full border border-white/10 bg-white/[0.04] font-mono text-[11px] text-white/50">
          —
        </span>
        <span className="font-mono text-[11px] text-white/40">
          {String(items.length).padStart(2, "0")}
        </span>
        <div className="hidden sm:flex items-center gap-1 ml-2">
          {items.map((_, i) => (
            <motion.button
              key={i}
              type="button"
              onClick={() => {
                setActiveIndex(i);
                carouselRef.current?.children[i]?.scrollIntoView({ behavior: "smooth", inline: "center" });
              }}
              whileTap={{ scale: 0.9 }}
              className={`w-2 h-2 rounded-full transition-all ${
                i === activeIndex
                  ? "bg-[#E07A22] w-6"
                  : "bg-white/20 hover:bg-white/40"
              }`}
              aria-label={`Перейти к коллекции ${i + 1}`}
              aria-current={i === activeIndex ? "true" : "false"}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Catalog of custom fence collections — on-request pricing ("Цена по запросу").
 *  `family` comes from the backend (`GET /api/v1/fence-collections`);
 *  falls back to the bundled dataset when unavailable. */
export function FenceCollectionsCatalog({
  subcategory,
  family: familyProp,
}: {
  subcategory: string;
  family?: FenceCollectionFamily;
}) {
  const family = familyProp ?? getFenceCollectionFamily(subcategory);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sheetItem, setSheetItem] = useState<FenceCollection | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const openCollectionQuote = (item: FenceCollection) => {
    setSheetItem(item);
    setSheetOpen(true);
  };

  // Scroll-sync from desktop editorial blocks (stable identity for effects).
  const activateCollection = useCallback(
    (index: number) => setActiveIndex(index),
    []
  );

  if (!family) return null;

  const activeItem = family.items[activeIndex];

  return (
    <main className="mx-auto max-w-container px-4 pb-10 lg:px-6">
      {/* Breadcrumbs + H1 */}
      <header className="pt-5 lg:pt-10">
        <Breadcrumbs
          className="mb-3"
          items={[
            { href: "/", label: "Главная" },
            { href: "/catalog/zabory", label: "Заборы и ограждения" },
            { label: family.title },
          ]}
        />
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-white lg:mt-4 lg:text-4xl">
          {family.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/55">
          {family.subtitle}
        </p>
        <span className="mt-3 inline-flex items-center rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-white/60">
          Цена по запросу · расчёт под ваш периметр
        </span>
      </header>

      {/* Mobile: Horizontal Snap Carousel */}
      <MobileCarousel
        items={family.items}
        onSelect={openCollectionQuote}
        activeIndex={activeIndex}
        setActiveIndex={setActiveIndex}
      />

      {/* Desktop: Sticky Scroll Showcase */}
      <div className="hidden lg:block mt-6">
        <div className="grid grid-cols-12 gap-8 items-start">
          {/* Left: Sticky Image Viewport */}
          <StickyImageViewport
            activeItem={activeItem}
            activeIndex={activeIndex}
            total={family.items.length}
          />

          {/* Right: Editorial List */}
          <div className="col-span-6 space-y-12 py-4">
            {family.items.map((item, index) => (
              <CollectionEditorialBlock
                key={item.slug}
                item={item}
                index={index}
                total={family.items.length}
                isActive={index === activeIndex}
                onSelect={() => {
                  setActiveIndex(index);
                  openCollectionQuote(item);
                }}
                onActivate={activateCollection}
              />
            ))}

            {/* Final CTA banner */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="group mt-4 flex w-full items-center justify-between gap-3 overflow-hidden rounded-2xl border border-[#E07A22]/60 bg-[#B54918] p-4 text-left transition-spec hover:bg-[#c9571d]"
            >
              <span className="min-w-0">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-white/60">
                  TIOR · Заявка
                </span>
                <span className="mt-1 block text-sm font-bold tracking-tight text-white">
                  Не знаете, какую коллекцию выбрать? Рассчитаем 2–3 варианта под ваш
                  периметр
                </span>
              </span>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-all group-hover:translate-x-0.5 group-hover:bg-[#E07A22] group-hover:text-black">
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
      </div>

      <FenceQuoteDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        initialFenceSlug={family.fenceSlug}
      />
      <CollectionQuoteSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        collection={sheetItem}
        family={family}
        onSelectCollection={setSheetItem}
      />
    </main>
  );
}
