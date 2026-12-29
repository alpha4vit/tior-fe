"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Menu, X } from "lucide-react";
import { CATALOG_TREE } from "@/data/catalog-tree";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Header menu for the calculator: catalog categories and a way back to the catalog. */
export function CalculatorMenu() {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Открыть меню"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-white/75 transition-spec hover:border-white/25 hover:text-white"
      >
        <Menu size={19} strokeWidth={1.6} aria-hidden="true" />
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                key="calculator-menu"
                className="fixed inset-0 z-[100]"
                role="presentation"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0.1 : 0.2, ease: EASE }}
              >
                <motion.div
                  className="absolute inset-0 bg-black/65 backdrop-blur-[2px]"
                  onClick={() => setOpen(false)}
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0.1 : 0.2, ease: EASE }}
                />
                <motion.aside
                  role="dialog"
                  aria-modal="true"
                  aria-label="Меню каталога"
                  className="absolute inset-y-0 right-0 flex h-[100dvh] w-[320px] max-w-[88vw] flex-col border-l border-white/10 bg-[#1A1A1D]"
                  initial={reduced ? { opacity: 0 } : { x: "100%" }}
                  animate={reduced ? { opacity: 1 } : { x: 0 }}
                  exit={reduced ? { opacity: 0 } : { x: "100%" }}
                  transition={{ duration: reduced ? 0.1 : 0.25, ease: EASE }}
                >
                  <div
                    className="flex items-center justify-between border-b border-white/10 px-4 pb-3"
                    style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
                  >
                    <span className="font-mono text-[13px] font-semibold uppercase tracking-wide tabular-nums text-white">
                      Меню
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      aria-label="Закрыть меню"
                      className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-white/60 transition-spec hover:border-white/25 hover:text-white"
                    >
                      <X size={18} strokeWidth={1.6} aria-hidden="true" />
                    </button>
                  </div>

                  <nav
                    aria-label="Категории каталога"
                    className="thin-scrollbar flex-1 overflow-y-auto overscroll-contain px-3 py-3"
                  >
                    <ul className="space-y-1">
                      {CATALOG_TREE.map((cat) => {
                        const isOpen = expanded === cat.slug;
                        return (
                          <li
                            key={cat.slug}
                            className="rounded-lg border border-white/10 bg-white/[0.04]"
                          >
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              onClick={() =>
                                setExpanded(isOpen ? null : cat.slug)
                              }
                              className="flex min-h-12 w-full items-center justify-between gap-2 rounded-lg px-3 py-3 text-left text-[15px] font-semibold text-white transition-spec hover:opacity-70"
                            >
                              <span className="min-w-0 flex-1 leading-snug">
                                {cat.title}
                              </span>
                              <motion.span
                                animate={{ rotate: isOpen ? 180 : 0 }}
                                transition={{
                                  duration: reduced ? 0 : 0.2,
                                  ease: EASE,
                                }}
                                className="inline-flex shrink-0"
                              >
                                <ChevronDown
                                  size={15}
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                />
                              </motion.span>
                            </button>
                            <AnimatePresence initial={false}>
                              {isOpen && (
                                <motion.div
                                  key="sections"
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{
                                    duration: reduced ? 0 : 0.2,
                                    ease: EASE,
                                  }}
                                  className="overflow-hidden"
                                >
                                  <ul className="mx-1 mb-1 space-y-0.5 rounded-lg border border-white/10 bg-white/[0.02] p-1.5">
                                    {cat.sections.map((section) => (
                                      <li key={section.href}>
                                        <Link
                                          href={section.href}
                                          onClick={() => setOpen(false)}
                                          className="flex min-h-12 items-center rounded-md px-2 text-[13px] font-medium text-[#E07A22] transition-spec hover:bg-white/[0.06] hover:text-[#F08A32]"
                                        >
                                          {section.title}
                                        </Link>
                                      </li>
                                    ))}
                                    <li>
                                      <Link
                                        href={cat.href}
                                        onClick={() => setOpen(false)}
                                        className="flex min-h-12 items-center rounded-md px-2 font-mono text-[12px] font-semibold tabular-nums text-[#E07A22] transition-spec hover:bg-white/[0.06] hover:text-[#F08A32]"
                                      >
                                        Все товары раздела →
                                      </Link>
                                    </li>
                                  </ul>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>

                  <div
                    className="border-t border-white/10 p-3"
                    style={{
                      paddingBottom: "max(1rem, env(safe-area-inset-bottom))",
                    }}
                  >
                    <Link
                      href="/#catalog"
                      onClick={() => setOpen(false)}
                      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#E07A22] px-4 text-[14px] font-semibold text-[#111113] transition-spec hover:bg-[#F08A32]"
                    >
                      К каталогу →
                    </Link>
                  </div>
                </motion.aside>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
