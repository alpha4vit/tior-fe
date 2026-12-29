"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: LucideIcon;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  ariaLabel: string;
  className?: string;
}

/** Tactile segmented toggle with an animated pill via shared `layoutId`. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  className = "",
}: SegmentedControlProps<T>) {
  const reduced = useReducedMotion();

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`grid gap-1.5 rounded-2xl border border-white/10 bg-[#1A1A1D] p-1.5 ${className}`}
      style={{
        gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
      }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        const Icon = option.icon;
        return (
          <motion.button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            whileTap={reduced ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.15, ease: EASE }}
            className={`relative flex min-h-12 items-center justify-center gap-2 rounded-lg px-2.5 text-[13px] font-medium transition-colors sm:text-sm ${
              selected ? "text-white" : "text-white/50 hover:text-white/80"
            }`}
          >
            {selected && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-lg border border-[#E07A22]/60 bg-[#E07A22]/15"
                transition={{ duration: reduced ? 0 : 0.2, ease: EASE }}
                aria-hidden="true"
              />
            )}
            <span className="relative z-10 flex min-w-0 items-center justify-center gap-2">
              {Icon && (
                <Icon
                  size={16}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className={selected ? "text-[#E07A22]" : "text-white/40"}
                />
              )}
              <span className="truncate">{option.label}</span>
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
