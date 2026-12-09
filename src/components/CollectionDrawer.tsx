"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { CatalogSection } from "@/data/catalog-tree";

const EASE = [0.22, 1, 0.36, 1] as const;

interface CollectionDrawerProps {
  sections: CatalogSection[];
  total: number;
  dark?: boolean;
  azure?: boolean;
}

export function CollectionDrawer({
  sections,
  total,
  dark = false,
  azure = false,
}: CollectionDrawerProps) {
  const [open, setOpen] = useState(false);

  const tone = azure
    ? {
        box: "border border-white/70 bg-white/35 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_2px_8px_rgba(15,23,42,0.06)] backdrop-blur-xl backdrop-saturate-150",
        summary: "text-[#0F172A] hover:text-[#0E7490]",
        section: "text-slate-500",
        link: "text-[#0F172A] hover:text-[#0E7490] hover:bg-white/80",
      }
    : dark
    ? {
        box: "border-white/25 bg-white/5",
        summary: "text-white/90 hover:text-white",
        section: "text-white/60",
        link: "text-white/80 hover:text-white hover:bg-white/10",
      }
    : {
        box: "border-border-subtle bg-surface",
        summary: "text-text-secondary hover:text-text-primary",
        section: "text-text-secondary",
        link: "text-text-secondary hover:text-text-primary hover:bg-surface-muted",
      };

  return (
    <div className={`pointer-events-none relative z-20 rounded-lg border ${tone.box}`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`pointer-events-auto relative z-20 flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 font-mono text-[13px] tabular-nums transition-spec ${tone.summary}`}
      >
        <span>
          Все коллекции ·{" "}
          <span className={azure ? "text-[#0E7490]" : "text-accent"}>{total}</span>
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2, ease: EASE }}
          className="inline-flex"
        >
          <ChevronDown size={14} strokeWidth={1.5} aria-hidden="true" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="collections"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="pointer-events-auto relative z-20 overflow-hidden"
          >
            <div className="max-h-64 overflow-y-auto border-t border-current/10 px-3 py-2">
              {sections.map((section) => (
                <div key={section.href} className="py-2 first:pt-1 last:pb-1">
                  <Link
                    href={section.href}
                    className={`block font-mono text-[12px] uppercase tracking-wide transition-spec ${tone.section}`}
                  >
                    {section.title}
                  </Link>
                  <ul className="mt-1 space-y-0.5">
                    {section.collections.map((c) => (
                      <li key={c.href}>
                        <Link
                          href={c.href}
                          className={`block rounded-md px-2 py-1 text-[13px] leading-snug transition-spec ${tone.link}`}
                        >
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
