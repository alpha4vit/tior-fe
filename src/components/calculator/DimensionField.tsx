"use client";

import type { KeyboardEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Minus, Plus, type LucideIcon } from "lucide-react";
import { parseDimension } from "./calc";
import { formatInputNumber } from "./format";

const EASE = [0.22, 1, 0.36, 1] as const;

export interface DimensionPreset {
  label: string;
  value: string;
}

interface DimensionFieldProps {
  id: string;
  label: string;
  unit: string;
  value: string;
  onChange: (value: string) => void;
  min: number;
  max: number;
  step: number;
  presets?: DimensionPreset[];
  icon?: LucideIcon;
  onEnter?: () => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function snap(value: number, step: number): number {
  const precision = step < 1 ? 2 : 0;
  const snapped = Math.round(value / step) * step;
  return Number(snapped.toFixed(precision));
}

/** Numeric dimension control with 48px steppers, quick presets and validation. */
export function DimensionField({
  id,
  label,
  unit,
  value,
  onChange,
  min,
  max,
  step,
  presets = [],
  icon: Icon,
  onEnter,
}: DimensionFieldProps) {
  const reduced = useReducedMotion();
  const parsed = parseDimension(value);
  const inRange = parsed !== null && parsed >= min && parsed <= max;
  const invalid = !inRange;

  const applyStep = (direction: 1 | -1) => {
    const base = parsed !== null ? clamp(parsed, min, max) : min;
    const next = clamp(snap(base + direction * step, step), min, max);
    onChange(formatInputNumber(next));
  };

  const canDecrease = !inRange || parsed > min;
  const canIncrease = !inRange || parsed < max;

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && onEnter) {
      event.preventDefault();
      onEnter();
    }
  };

  const errorId = `${id}-error`;

  return (
    <div
      className={`rounded-2xl border p-4 transition-colors ${
        invalid
          ? "border-[#E07A22]/50 bg-[#E07A22]/[0.04]"
          : "border-white/10 bg-[#1A1A1D]/80"
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="flex min-w-0 items-center gap-2 text-[13px] font-medium text-white/75"
        >
          {Icon && (
            <Icon
              size={15}
              strokeWidth={1.5}
              aria-hidden="true"
              className="shrink-0 text-[#E07A22]"
            />
          )}
          <span className="truncate">{label}</span>
        </label>
        <span className="shrink-0 font-mono text-[10px] tabular-nums text-white/30">
          {formatInputNumber(min)}–{formatInputNumber(max)} {unit}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <motion.button
          type="button"
          aria-label={`Уменьшить: ${label}`}
          onClick={() => applyStep(-1)}
          disabled={!canDecrease}
          whileTap={reduced ? undefined : { scale: 0.97 }}
          transition={{ duration: 0.15, ease: EASE }}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-white/70 transition-spec hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Minus size={18} strokeWidth={1.5} aria-hidden="true" />
        </motion.button>

        <div className="relative min-w-0 flex-1">
          <input
            id={id}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="next"
            aria-invalid={invalid}
            aria-describedby={errorId}
            value={value}
            onChange={(event) => {
              const next = event.target.value.replace(/[^\d.,]/g, "").slice(0, 6);
              onChange(next);
            }}
            onKeyDown={handleKeyDown}
            className="h-12 w-full rounded-xl border border-white/10 bg-[#111113] px-3 text-center font-mono text-[26px] font-medium tabular-nums leading-none text-white outline-none transition-colors placeholder:text-white/20 focus:border-[#E07A22] sm:text-[28px]"
            placeholder="0"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[12px] tabular-nums text-white/35"
          >
            {unit}
          </span>
        </div>

        <motion.button
          type="button"
          aria-label={`Увеличить: ${label}`}
          onClick={() => applyStep(1)}
          disabled={!canIncrease}
          whileTap={reduced ? undefined : { scale: 0.97 }}
          transition={{ duration: 0.15, ease: EASE }}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-white/70 transition-spec hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Plus size={18} strokeWidth={1.5} aria-hidden="true" />
        </motion.button>
      </div>

      <div id={errorId} className="mt-2 min-h-[18px]" aria-live="polite">
        <p
          className={`text-[11.5px] leading-tight transition-opacity ${
            invalid ? "text-[#F08A32] opacity-100" : "opacity-0"
          }`}
        >
          {value.trim() === ""
            ? `Введите значение от ${formatInputNumber(min)} до ${formatInputNumber(max)} ${unit}`
            : `Допустимо от ${formatInputNumber(min)} до ${formatInputNumber(max)} ${unit}`}
        </p>
      </div>

      {presets.length > 0 && (
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-0.5">
          {presets.map((preset) => {
            const presetValue = parseDimension(preset.value);
            const selected =
              inRange && parsed !== null && presetValue !== null
                ? Math.abs(parsed - presetValue) < 0.001
                : false;
            return (
              <motion.button
                key={preset.value}
                type="button"
                aria-pressed={selected}
                onClick={() => onChange(preset.value)}
                whileTap={reduced ? undefined : { scale: 0.97 }}
                transition={{ duration: 0.15, ease: EASE }}
                className={`min-h-12 shrink-0 rounded-lg border px-3.5 font-mono text-[12px] tabular-nums transition-spec ${
                  selected
                    ? "border-[#E07A22]/60 bg-[#E07A22]/15 text-white"
                    : "border-white/10 bg-white/[0.02] text-white/50 hover:border-white/25 hover:text-white/80"
                }`}
              >
                {preset.label}
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}
