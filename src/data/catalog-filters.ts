/**
 * Granular filter pills for the «Кирпич, блоки и плитка» catalog.
 * `sub` is the hierarchical subcategory_slug understood by the backend
 * (exact / prefix / suffix match in CatalogService.matchesSubcategory).
 */
export const KIRPICH_CATEGORY_SLUG = "kirpich-i-bloki";
export const KIRPICH_CATEGORY_PATH = "/catalog/kirpich-i-bloki";

export interface GranularPill {
  /** Value of the ?category= query param; "all" = no filter. */
  slug: string;
  label: string;
  /** Backend subcategory_slug filter; undefined for "Все". */
  sub?: string;
}

export const KIRPICH_PILLS: GranularPill[] = [
  { slug: "all", label: "Все" },
  { slug: "hyperpressed", label: "Кирпич гиперпрессованный", sub: "kirpich/gipress" },
  { slug: "loft", label: "LOFT-кирпич", sub: "kirpich/loft" },
  { slug: "clinker", label: "Клинкерный", sub: "kirpich/klinker" },
  { slug: "t-brick", label: "Т-кирпич / Lego-блок", sub: "kirpich/t-brick" },
  { slug: "blocks", label: "Блоки для забора", sub: "bloki" },
  { slug: "tile", label: "Облицовочная плитка", sub: "plitka" },
];

export function granularSubcategory(slug: string | undefined): string | undefined {
  if (!slug) return undefined;
  return KIRPICH_PILLS.find((p) => p.slug === slug)?.sub;
}
