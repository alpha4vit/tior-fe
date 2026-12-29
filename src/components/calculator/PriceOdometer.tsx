"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { formatBynValue } from "./format";

const EASE = [0.22, 1, 0.36, 1] as const;

interface PriceOdometerProps {
  value: number;
  className?: string;
  suffix?: string;
  suffixClassName?: string;
  hideSuffix?: boolean;
  /** Aria label override; defaults to the full formatted BYN value. */
  label?: string;
}

/**
 * Tabular mono amount with rolling digits on change. The box of each digit
 * has a fixed 0.62em width so the sum never shifts layout while flipping.
 */
export function PriceOdometer({
  value,
  className = "",
  suffix = "BYN",
  suffixClassName = "",
  hideSuffix = false,
  label,
}: PriceOdometerProps) {
  const reduced = useReducedMotion();
  const text = formatBynValue(value);
  const chars = Array.from(text);
  const spoken = (label ?? `${text} ${suffix}`).replace(/\u00A0/g, " ");

  return (
    <span
      role="status"
      aria-live="polite"
      aria-atomic="true"
      aria-label={spoken}
      className={`inline-flex items-baseline whitespace-nowrap font-mono tabular-nums ${className}`}
    >
      <span aria-hidden="true" className="inline-flex items-baseline">
        {chars.map((ch, index) => {
          if (/\d/.test(ch)) {
            return (
              <span
                key={index}
                className="relative inline-block overflow-hidden text-center"
                style={{ width: "0.62em", height: "0.76em", lineHeight: 1 }}
              >
                {reduced ? (
                  <span className="absolute inset-0 flex items-center justify-center">
                    {ch}
                  </span>
                ) : (
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.span
                      key={ch}
                      initial={{ y: "0.7em", opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: "-0.7em", opacity: 0 }}
                      transition={{ duration: 0.18, ease: EASE }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      {ch}
                    </motion.span>
                  </AnimatePresence>
                )}
              </span>
            );
          }
          if (ch === "," || ch === ".") {
            // Keep the mono left bearing and leave a natural gap before the
            // next digit; a narrow centered box made the comma ride on top of
            // the following digit.
            return (
              <span
                key={index}
                className="inline-block"
                style={{ width: "0.46em" }}
              >
                {ch}
              </span>
            );
          }
          if (/\s/.test(ch)) {
            return (
              <span
                key={index}
                className="inline-block"
                style={{ width: "0.28em" }}
              />
            );
          }
          return <span key={index}>{ch}</span>;
        })}
      </span>
      {!hideSuffix && (
        <span
          aria-hidden="true"
          className={`ml-2 text-[0.46em] font-medium leading-none tracking-[0.08em] text-white/45 ${suffixClassName}`}
        >
          {suffix}
        </span>
      )}
    </span>
  );
}
