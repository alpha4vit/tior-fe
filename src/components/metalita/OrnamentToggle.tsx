"use client";

import { motion } from "framer-motion";
import { ORNAMENTS, type OrnamentKey } from "@/lib/metalita/ornaments";

export function OrnamentToggle({
  value,
  onChange,
  layoutId,
  className = "",
}: {
  value: OrnamentKey;
  onChange: (key: OrnamentKey) => void;
  /** Unique per instance — keeps the copper pill animation scoped. */
  layoutId: string;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label="Орнамент панели"
      className={`inline-flex items-center rounded-full border border-white/15 bg-[#111113]/75 p-1 backdrop-blur-md ${className}`}
    >
      {ORNAMENTS.map((item) => {
        const active = value === item.key;
        return (
          <motion.button
            key={item.key}
            type="button"
            aria-pressed={active}
            whileTap={{ scale: 0.97 }}
            onClick={() => onChange(item.key)}
            className={`relative rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors sm:px-3.5 ${
              active ? "text-[#111113]" : "text-white/60 hover:text-white"
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="absolute inset-0 rounded-full bg-[#E07A22]"
              />
            )}
            <span className="relative z-10 whitespace-nowrap">{item.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
