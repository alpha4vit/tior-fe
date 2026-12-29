"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Calculator,
  MapPin,
} from "lucide-react";
import { createCraneExperience } from "@/components/hero/crane-scene";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const blueprintGrid = {
  backgroundImage:
    "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
  backgroundSize: "32px 32px",
};

/**
 * Section 1 — Interactive 3D Tower Crane Hero Stage.
 *
 * A procedural Three.js construction tower crane on a dark studio stage:
 * the lattice jib slews after the cursor, the trolley travels along the jib,
 * the hook swings with pendulum inertia and copper rim lighting reacts live.
 * All copy stays server-rendered inside this small client island.
 */
export function HeroStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [mounted, setMounted] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    setMounted(true);
    const container = sectionRef.current;
    const stage = stageRef.current;
    if (!container || !stage) return;

    // A fresh canvas per mount keeps WebGL safe through StrictMode double
    // effects and hydration recovery (a lost context is never reused).
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.className = "block h-full w-full";
    stage.appendChild(canvas);

    const experience = createCraneExperience({
      canvas,
      container,
      onReady: () => setReady(true),
    });

    if (!experience) canvas.remove();

    return () => {
      experience?.dispose();
      canvas.remove();
    };
  }, []);

  // Hidden variants stay identical between SSR and client so hydration matches;
  // only the transition is shortened when the user prefers reduced motion.
  const motionVariants = useMemo(() => {
    const transition = (duration: number) =>
      reduceMotion ? { duration: 0.001 } : { duration, ease: EASE };
    return {
      stagger: {
        hidden: {},
        show: {
          transition: reduceMotion
            ? { staggerChildren: 0, delayChildren: 0 }
            : { staggerChildren: 0.075, delayChildren: 0.06 },
        },
      },
      fadeUp: {
        hidden: { opacity: 0, y: 16 },
        show: { opacity: 1, y: 0, transition: transition(0.5) },
      },
      lineReveal: {
        hidden: { y: "110%" },
        show: { y: "0%", transition: transition(0.62) },
      },
    };
  }, [reduceMotion]);

  const handleCatalogNav = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    const catalog = document.getElementById("catalog");
    if (!catalog) return;
    event.preventDefault();
    catalog.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
    window.history.replaceState(null, "", "#catalog");
  };

  const cueAnimate =
    mounted && !reduceMotion
      ? { y: [0, 10, 0], opacity: [1, 0.25, 1] }
      : { y: 0, opacity: 1 };

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[#08080a]"
    >
      {/* Ambient studio backdrop (visible through the transparent WebGL canvas). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 hidden lg:block"
        style={{
          background:
            "radial-gradient(58% 62% at 72% 42%, rgba(224,122,34,0.34) 0%, rgba(224,122,34,0.11) 38%, rgba(8,8,10,0) 72%), radial-gradient(46% 52% at 16% 18%, rgba(86,104,146,0.14) 0%, rgba(8,8,10,0) 68%), linear-gradient(180deg, #08080a 0%, #070709 55%, #08080a 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 lg:hidden"
        style={{
          background:
            "radial-gradient(70% 34% at 50% 24%, rgba(224,122,34,0.34) 0%, rgba(224,122,34,0.11) 45%, rgba(8,8,10,0) 78%), radial-gradient(60% 30% at 20% 10%, rgba(86,104,146,0.12) 0%, rgba(8,8,10,0) 70%), linear-gradient(180deg, #08080a 0%, #070709 55%, #08080a 100%)",
        }}
      />
      {/* WebGL stage (canvas is created per mount). */}
      <div
        ref={stageRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-[1] transition-opacity duration-700 ease-out ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Blueprint grid floats above the opaque WebGL stage to keep the drafting texture. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] opacity-70"
        style={{
          ...blueprintGrid,
          maskImage:
            "radial-gradient(75% 70% at 68% 46%, black 0%, rgba(0,0,0,0.5) 45%, transparent 82%)",
          WebkitMaskImage:
            "radial-gradient(75% 70% at 68% 46%, black 0%, rgba(0,0,0,0.5) 45%, transparent 82%)",
        }}
      />

      {/* Readability & blend overlays. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] hidden lg:block"
        style={{
          background:
            "linear-gradient(90deg, #08080a 0%, rgba(8,8,10,0.94) 20%, rgba(8,8,10,0.66) 40%, rgba(8,8,10,0.12) 58%, rgba(8,8,10,0) 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] lg:hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(8,8,10,0) 30%, rgba(8,8,10,0.32) 38%, rgba(8,8,10,0.84) 47%, #08080a 56%, #08080a 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-20 bg-gradient-to-b from-[#08080a]/90 via-[#08080a]/30 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-20 bg-gradient-to-t from-[#08080a] via-[#08080a]/50 to-transparent"
      />

      {/* On narrow screens this keeps the crane stage clear above the copy. */}
      <div
        aria-hidden="true"
        className="h-[35svh] min-h-[250px] max-h-[390px] shrink-0 lg:hidden"
      />

      {/* Left editorial column. */}
      <div className="relative z-10 mx-auto flex w-full max-w-container flex-1 flex-col justify-end px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:px-6 lg:grid lg:grid-cols-12 lg:items-center lg:justify-normal lg:px-6 lg:pb-2 lg:pt-0">
        <motion.div
          variants={motionVariants.stagger}
          initial="hidden"
          animate="show"
          className="max-w-[660px] lg:col-span-6 xl:col-span-6"
        >
          <h1
            id="hero-heading"
            className="text-[clamp(3.35rem,15.5vw,5.4rem)] font-bold leading-[0.87] tracking-[-0.045em] lg:text-[clamp(5.2rem,7.35vw,7.3rem)]"
          >
            <span className="block overflow-hidden pb-[0.04em]">
              <motion.span
                variants={motionVariants.lineReveal}
                className="flex items-baseline gap-4 text-[#F5F4F0]"
              >
                Кирпич.
                </motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.04em]">
              <motion.span
                variants={motionVariants.lineReveal}
                className="flex items-baseline gap-4"
              >
                <span
                  className="text-transparent"
                  style={{
                    WebkitTextStroke: "1.3px rgba(245,244,240,0.6)",
                  }}
                >
                  Забор.
                </span>
                </motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.04em]">
              <motion.span
                variants={motionVariants.lineReveal}
                className="flex items-baseline gap-4 text-[#E07A22]"
              >
                Ворота.
                </motion.span>
            </span>
          </h1>

          <motion.p
            variants={motionVariants.fadeUp}
            className="mt-6 max-w-[46ch] text-[15px] leading-[1.6] text-[#A6A5AA] lg:mt-7 lg:text-[16px]"
          >
            Кирпич, заборы, ворота, автоматика и крепёж — с подбором по размерам
            и монтажом. Цены в BYN, наличие на складе и смета за минуту.
          </motion.p>

          <motion.div
            variants={motionVariants.fadeUp}
            className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center lg:mt-9"
          >
            <motion.div
              whileTap={{ scale: 0.97 }}
              className="inline-flex"
            >
              <Link
                href="#catalog"
                onClick={handleCatalogNav}
                className="group inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-lg bg-[#E07A22] px-6 font-mono text-[12px] font-medium uppercase tracking-[0.12em] text-white transition-spec duration-150 hover:border-[#F08A32] hover:bg-[#F08A32] sm:w-auto sm:text-[13px]"
              >
                Смотреть каталог
                <ArrowDown
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="transition-transform duration-200 ease-out group-hover:translate-y-0.5"
                />
              </Link>
            </motion.div>

            <motion.div
              whileTap={{ scale: 0.97 }}
              className="inline-flex"
            >
              <Link
                href="/calculator"
                className="group inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-lg border border-white/15 bg-white/[0.06] px-6 font-mono text-[12px] uppercase tracking-[0.12em] text-white/90 backdrop-blur-md transition-spec duration-150 hover:border-[#E07A22]/60 hover:bg-white/[0.1] sm:w-auto sm:text-[13px]"
              >
                <Calculator
                  size={16}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="text-[#E07A22]"
                />
                Рассчитать смету
                <ArrowUpRight
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="text-white/40 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#E07A22]"
                />
              </Link>
            </motion.div>
          </motion.div>

          <motion.div
            variants={motionVariants.fadeUp}
            className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/40 tabular-nums sm:text-[11px]"
          >
            <span className="inline-flex items-center gap-1.5">
              <MapPin
                size={13}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[#E07A22]"
              />
              Склад · Минск
            </span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-white/15 sm:inline" />
            <span>BYN · наличие на складе</span>
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom bar: scroll cue into Section 2 (desktop only). */}
      <div className="relative z-10 mx-auto hidden w-full max-w-container items-center justify-between gap-4 px-4 pb-5 pt-2 sm:px-6 lg:flex lg:px-6 lg:pb-7">
        <Link
          href="#catalog"
          onClick={handleCatalogNav}
          className="group inline-flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/45 transition-colors duration-150 hover:text-white sm:text-[11px]"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-5 items-start justify-center rounded-full border border-white/20 p-1 transition-colors duration-150 group-hover:border-[#E07A22]/60"
          >
            <motion.span
              className="block h-1.5 w-1 rounded-full bg-[#E07A22]"
              animate={cueAnimate}
              transition={
                mounted && !reduceMotion
                  ? { duration: 1.9, repeat: Infinity, ease: "easeInOut" }
                  : { duration: 0 }
              }
            />
          </span>
          Листайте к каталогу
        </Link>

      </div>
    </section>
  );
}
