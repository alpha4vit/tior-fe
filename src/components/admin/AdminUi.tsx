"use client";

import type { ReactNode } from "react";

export const inputClass =
  "w-full rounded-lg border border-white/10 bg-[#111113] px-3 py-2 text-base text-white placeholder:text-white/25 transition-spec focus:border-[#E07A22] focus:outline-none sm:text-[13px]";

export const textareaClass = `${inputClass} min-h-[92px] resize-y leading-relaxed`;

export const labelClass =
  "mb-1 block font-mono text-[10px] uppercase tracking-wider text-white/45";

export function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className={labelClass}>{label}</label>
      {children}
      {hint && <p className="mt-1 text-[11px] leading-snug text-white/35">{hint}</p>}
    </div>
  );
}
