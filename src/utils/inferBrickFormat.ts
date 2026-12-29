/**
 * Infers the masonry format code (ФОРМАТ) from brick/block dimensions.
 *
 * Dimensions are expected as `L×W×H` in millimetres (`250×120×65 мм`,
 * `240*115*52`, `250x60x65`). Returns `undefined` when the size is not a
 * known standard format.
 */

const DIM_TRIPLE_RE = /(\d{2,3})\s*[*xх×X]\s*(\d{2,3})\s*[*xх×X]\s*(\d{2,3})/;

/** Normalized `"<L>x<W>x<H>"` -> format code. */
const FORMAT_BY_DIMS: Record<string, string> = {
  "250x120x65": "1NF",
  "250x120x88": "1.4NF",
  "250x120x138": "2.1NF",
  "250x85x65": "0.7NF",
  "250x60x65": "1/2RF",
  "240x115x71": "RF",
  "240x115x52": "DF",
  "210x100x65": "WDF",
  "240x57x60": "1/2DF",
};

/** Format codes / keywords found directly in titles or SKUs. */
const FORMAT_TOKEN_RE =
  /\b(1\/2DF|1\/2RF|1[.,]4?NF|0[.,]7NF|1[.,]1?NF|2[.,]1NF|1NF|WDF|DF|RF|LR|LX|PLX|PL|NF)\b/i;

function normalizeFormatToken(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(",", ".")
    .replace(/\s*НФ\s*$/, "NF")
    .replace(/НФ$/i, "NF");
}

export function inferBrickFormat(
  dimensions?: string | null,
  title?: string | null,
  sku?: string | null
): string | undefined {
  // 1) Explicit format token in title or SKU wins (e.g. '... 1/2DF 240*57*60').
  for (const text of [title, sku]) {
    if (!text) continue;
    const m = FORMAT_TOKEN_RE.exec(text);
    if (m) return normalizeFormatToken(m[1]);
  }

  // 2) Standard dimension triple -> format code.
  const src = dimensions ?? title ?? sku;
  if (!src) return undefined;
  const m = DIM_TRIPLE_RE.exec(src);
  if (!m) return undefined;
  const key = `${m[1]}x${m[2]}x${m[3]}`;
  return FORMAT_BY_DIMS[key];
}
