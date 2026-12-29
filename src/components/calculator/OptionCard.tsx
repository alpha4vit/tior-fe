"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { type LucideIcon } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

interface OptionCardProps {
  selected: boolean;
  onClick: () => void;
  title: string;
  description?: string;
  icon?: LucideIcon;
  /** Extra content under the description (price, meta, etc.). */
  children?: ReactNode;
  badge?: string;
  compact?: boolean;
  className?: string;
  ariaLabel?: string;
}

/** Large tap-friendly selection card with an animated check indicator. */
export function OptionCard({
  selected,
  onClick,
  title,
  description,
  icon: Icon,
  children,
  badge,
  compact = false,
  className = "",
  ariaLabel,
}: OptionCardProps) {
  const reduced = useReducedMotion();

  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      aria-label={ariaLabel}
      onClick={onClick}
      whileTap={reduced ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.15, ease: EASE }}
      className={`group relative flex w-full min-w-0 flex-col rounded-2xl border text-left transition-spec ${
        compact ? "min-h-[76px] gap-2 p-3.5" : "min-h-[84px] gap-3 p-4"
      } ${
        selected
          ? "border-[#E07A22]/70 bg-[#E07A22]/[0.08]"
          : "border-white/10 bg-[#1A1A1D] hover:border-white/25 hover:bg-[#1E1E20]"
      } ${className}`}
    >
      <div className="flex w-full items-start gap-3">
        {Icon && (
          <span
            className={`flex shrink-0 items-center justify-center rounded-lg border transition-colors ${
              compact ? "h-9 w-9" : "h-10 w-10"
            } ${
              selected
                ? "border-[#E07A22]/45 bg-[#E07A22]/15 text-[#E07A22]"
                : "border-white/10 bg-white/[0.03] text-white/55"
            }`}
          >
            <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="flex items-start justify-between gap-2">
            <span
              className={`block text-[14px] font-semibold leading-tight tracking-[-0.01em] sm:text-[15px] ${
                selected ? "text-white" : "text-white/85"
              }`}
            >
              {title}
            </span>
            <span
              aria-hidden="true"
              className={`relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                selected
                  ? "border-[#E07A22] bg-[#E07A22]"
                  : "border-white/20 bg-transparent"
              }`}
            >
              <svg viewBox="0 0 12 12" className="h-3 w-3">
                <motion.path
                  d="M2.2 6.4 4.7 8.9 9.8 3.2"
                  fill="none"
                  stroke="#111113"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={false}
                  animate={{
                    pathLength: selected ? 1 : 0,
                    opacity: selected ? 1 : 0,
                  }}
                  transition={{ duration: reduced ? 0 : 0.15, ease: EASE }}
                />
              </svg>
            </span>
          </span>
          {description && (
            <span
              className={`mt-1 block text-[12px] leading-snug ${
                compact ? "line-clamp-2" : ""
              } text-white/45`}
            >
              {description}
            </span>
          )}
        </span>
      </div>
      {children && <div className="w-full min-w-0">{children}</div>}
      {badge && (
        <span className="absolute right-4 bottom-3 font-mono text-[10px] uppercase tracking-[0.12em] text-white/35">
          {badge}
        </span>
      )}
    </motion.button>
  );
}
