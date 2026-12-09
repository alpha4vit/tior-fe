"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, LayoutGrid, X } from "lucide-react";
import { CATALOG_TREE } from "@/data/catalog-tree";

const EASE = [0.22, 1, 0.36, 1] as const;

type Variant = "light" | "dark" | "azure";

const TONES: Record<
  Variant,
  { btn: string; panel: string; border: string; item: string; sub: string; title: string; cat: string; section: string; link: string; close: string }
> = {
  dark: {
    btn: "border-white/15 bg-[#1A1A1D] text-white/70 hover:text-white hover:border-[#E07A22]/60",
    panel: "bg-[#1A1A1D]",
    border: "border-white/10",
    item: "border-white/10 bg-white/[0.04] transition-colors hover:bg-white/[0.08]",
    sub: "border-white/10 bg-white/[0.02]",
    title: "text-white",
    cat: "text-white",
    section: "text-[#E07A22]",
    link: "text-white/60 hover:text-white hover:bg-white/10",
    close: "text-white/50 hover:text-white",
  },
  light: {
    btn: "border-border-subtle bg-white text-text-secondary hover:text-text-primary",
    panel: "bg-[#F5F4F0]",
    border: "border-border-subtle",
    item: "",
    sub: "",
    title: "text-text-primary",
    cat: "text-text-primary",
    section: "text-accent",
    link: "text-text-secondary hover:text-text-primary hover:bg-surface-muted",
    close: "text-text-secondary hover:text-text-primary",
  },
  azure: {
    btn: "border-slate-200 bg-white/60 text-slate-600 hover:text-[#0E7490]",
    panel: "bg-[#F8FAFC]",
    border: "border-slate-200",
    item: "",
    sub: "",
    title: "text-[#0F172A]",
    cat: "text-[#0F172A]",
    section: "text-[#0E7490]",
    link: "text-slate-500 hover:text-[#0E7490] hover:bg-white",
    close: "text-slate-400 hover:text-[#0F172A]",
  },
};

export function MobileCatalogDrawer({ variant = "dark" }: { variant?: Variant }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const tone = TONES[variant];

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Открыть каталог"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-spec md:hidden ${tone.btn}`}
      >
        <LayoutGrid size={16} strokeWidth={1.5} aria-hidden="true" />
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                key="catalog-drawer"
                className="fixed inset-0 z-[100] md:hidden"
                role="presentation"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: EASE }}
              >
                <motion.div
                  className="absolute inset-0 bg-black/60"
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: EASE }}
                />
                <motion.aside
                  className={`absolute inset-y-0 right-0 flex h-[100dvh] w-[300px] max-w-[85vw] flex-col border-l ${tone.border} ${tone.panel}`}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.25, ease: EASE }}
            >
              <div className={`flex items-center justify-between border-b px-4 py-3 ${tone.border}`}>
                <span className={`font-mono text-[13px] font-semibold uppercase tracking-wide tabular-nums ${tone.title}`}>
                  Каталог
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Закрыть каталог"
                  className={`rounded-lg p-1.5 transition-spec ${tone.close}`}
                >
                  <X size={16} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Категории каталога" className="flex-1 overflow-y-auto px-3 py-3">
                <ul className="space-y-1">
                  {CATALOG_TREE.map((cat) => {
                    const isOpen = expanded === cat.slug;
                    return (
                      <li key={cat.slug} className={`rounded-lg border ${tone.border} ${tone.item}`}>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setExpanded(isOpen ? null : cat.slug)}
                          className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-3 text-left text-[15px] font-semibold transition-spec ${tone.cat} hover:opacity-70`}
                        >
                          <span className="min-w-0 flex-1 leading-snug">{cat.title}</span>
                          <motion.span
                            animate={{ rotate: isOpen ? 180 : 0 }}
                            transition={{ duration: 0.2, ease: EASE }}
                            className="inline-flex shrink-0"
                          >
                            <ChevronDown size={15} strokeWidth={1.5} aria-hidden="true" />
                          </motion.span>
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              key="sections"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2, ease: EASE }}
                              className="overflow-hidden"
                            >
                              <ul className={`mx-1 mb-1 space-y-0.5 rounded-lg border p-1.5 ${tone.sub}`}>
                                {cat.sections.map((section) => (
                                  <li key={section.href}>
                                    <Link
                                      href={section.href}
                                      onClick={() => setOpen(false)}
                                      className={`block rounded-md px-2 py-2 text-[13px] font-medium transition-spec ${tone.section}`}
                                    >
                                      {section.title}
                                    </Link>
                                  </li>
                                ))}
                                <li className="pt-1">
                                  <Link
                                    href={cat.href}
                                    onClick={() => setOpen(false)}
                                    className="block rounded-md px-2 py-2 font-mono text-[12px] font-semibold tabular-nums text-[#E07A22] transition-spec hover:text-[#F08A32]"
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

              <div className={`border-t p-3 ${tone.border}`}>
                <Link
                  href="/calculator"
                  onClick={() => setOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#E07A22] px-4 py-3 text-[14px] font-semibold text-white transition-spec hover:bg-[#F08A32]"
                >
                  Калькулятор сметы →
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
