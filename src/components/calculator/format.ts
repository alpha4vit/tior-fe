/** Shared formatting for the estimate calculator. */

/** Plain number with 2 decimals and ru-RU separators, no currency suffix. */
export function formatBynValue(value: number): string {
  return value.toLocaleString("ru-RU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Money string in BYN: «2 031,20 BYN». */
export function formatByn(value: number): string {
  return `${formatBynValue(value)} BYN`;
}

/** Compact number with up to 2 decimals (for dimensions, weights, summaries). */
export function formatNumber(value: number, maxFractionDigits = 2): string {
  return value.toLocaleString("ru-RU", {
    maximumFractionDigits: maxFractionDigits,
  });
}

/** Format a numeric value for an editable dimension input (comma decimal). */
export function formatInputNumber(value: number): string {
  return String(Number(value.toFixed(2))).replace(".", ",");
}
