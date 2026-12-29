"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { RalColor } from "./estimate-types";

const EASE = [0.22, 1, 0.36, 1] as const;
const FALLBACK_IMAGE = "/images/placeholder.jpeg";

function isLightHex(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.58;
}

interface ColorSwatchPickerProps {
  colors: RalColor[];
  value: string | null;
  onChange: (colorId: string) => void;
  ariaLabel: string;
}

/** RAL palette with 48px+ tap targets, active ring and path-drawn checkmark. */
export function ColorSwatchPicker({
  colors,
  value,
  onChange,
  ariaLabel,
}: ColorSwatchPickerProps) {
  const reduced = useReducedMotion();

  if (colors.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#1A1A1D] p-5 text-[13px] leading-relaxed text-white/50">
        Цвет по согласованию — у выбранной модели нет фиксированных оттенков
        RAL в каталоге. Можно перейти к следующему шагу, цвет зафиксируем в
        заявке.
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="grid grid-cols-2 gap-2.5 sm:grid-cols-3"
    >
      {colors.map((color) => {
        const selected = color.id === value;
        const checkColor = isLightHex(color.hex) ? "#111113" : "#F5F4F0";
        return (
          <motion.button
            key={color.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(color.id)}
            whileTap={reduced ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.15, ease: EASE }}
            className={`flex min-h-[72px] items-center gap-2.5 rounded-xl border p-2.5 text-left transition-spec ${
              selected
                ? "border-[#E07A22] bg-[#E07A22]/[0.08]"
                : "border-white/10 bg-[#1A1A1D] hover:border-white/25"
            }`}
          >
            <span
              aria-hidden="true"
              className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-white/15 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.25)]"
              style={{
                backgroundColor: color.hex,
                boxShadow: selected
                  ? "0 0 0 2px #1A1A1D, 0 0 0 4px #E07A22"
                  : undefined,
              }}
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5">
                <motion.path
                  d="M3 8.4 6.3 11.6 13 4.6"
                  fill="none"
                  stroke={checkColor}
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
            <span className="min-w-0">
              <span className="block font-mono text-[12px] font-medium tabular-nums leading-tight text-white">
                {color.code}
              </span>
              <span className="mt-1 block break-words text-[11.5px] leading-[1.2] text-white/45">
                {color.name}
              </span>
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

/** Catalog product thumbnail with graceful fallback; fixed box avoids CLS. */
export function ProductThumb({
  src,
  alt = "",
  className = "",
}: {
  src?: string | null;
  alt?: string;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const current = !src || failedSrc === src ? FALLBACK_IMAGE : src;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={current}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailedSrc(src ?? null)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
