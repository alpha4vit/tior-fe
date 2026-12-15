"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Mandatory unchecked-by-default consent checkbox (Закон РБ № 99-З).
 * Animated checkmark path per AGENTS.md motion rules.
 */
export function ConsentCheckbox({
  checked,
  onChange,
  invalid = false,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  /** Subtle copper highlight when the user tried to submit without consent */
  invalid?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-spec ${
          checked
            ? "border-[#E07A22] bg-[#E07A22]/15"
            : invalid
              ? "border-[#E07A22] bg-[#E07A22]/10"
              : "border-white/25 bg-white/[0.04] hover:border-white/45"
        }`}
      >
        <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true">
          <motion.path
            d="M2 6.4 4.6 9 10 3"
            fill="none"
            stroke="#E07A22"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
            transition={{ duration: 0.18, ease: EASE }}
          />
        </svg>
      </button>
      <span className="text-[12px] leading-snug text-white/55">
        Я даю согласие на обработку персональных данных в соответствии с{" "}
        <Link
          href="/privacy"
          target="_blank"
          className="text-[#E07A22] underline decoration-[#E07A22]/40 underline-offset-2 transition-colors hover:text-[#F08A32]"
        >
          Политикой обработки персональных данных
        </Link>{" "}
        (в соответствии с Законом РБ № 99-З).
      </span>
    </label>
  );
}
