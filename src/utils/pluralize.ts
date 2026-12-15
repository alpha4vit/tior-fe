/**
 * Russian pluralization: picks the correct word form for a count.
 * `forms` = [singular (1, 21, 31…), few (2-4, 22-24…), many (0, 5-20, 25-30…)].
 *
 *   pluralizeRu(1,   ["позиция", "позиции", "позиций"]) -> "позиция"
 *   pluralizeRu(103, ["позиция", "позиции", "позиций"]) -> "позиции"
 *   pluralizeRu(111, ["позиция", "позиции", "позиций"]) -> "позиций"
 */
export function pluralizeRu(
  count: number,
  forms: [string, string, string]
): string {
  const n = Math.abs(Math.trunc(count)) % 100;
  const n1 = n % 10;
  if (n1 === 1 && n !== 11) return forms[0];
  if (n1 >= 2 && n1 <= 4 && (n < 12 || n > 14)) return forms[1];
  return forms[2];
}
