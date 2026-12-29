import type {
  CatalogQueryParams,
  PageResponse,
  ProductDto,
  ProductVariantDto,
  UnitType,
} from "@/types/catalog";
import PRODUCT_IMAGE_FILES from "@/data/product-image-files.json";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

/** TEMPORARY: serve the original downloaded photos from
 *  `public/images/products/` instead of the processed Dark Monolith blobs.
 *  Flip to `false` to restore `/api/v1/catalog/images/{id}` blob serving. */
const USE_ORIGINAL_IMAGES = false;

const ORIGINAL_IMAGES: Record<string, string> = PRODUCT_IMAGE_FILES;

/** Backend returns site-relative image paths (`/api/v1/catalog/images/...`);
 *  prefix them with the API origin so next/image can load them. */
function resolveImageUrl(url: string): string {
  if (USE_ORIGINAL_IMAGES && url.startsWith("/api/v1/catalog/images/")) {
    const id = url.slice("/api/v1/catalog/images/".length).split("?")[0];
    const file = ORIGINAL_IMAGES[id];
    if (file) return `/images/products/${file}`;
  }
  if (!url.startsWith("/")) return url;
  const resolved = `${API_BASE}${url}`;
  // Blob images are regenerated in place — bust browser/optimizer caches.
  return url.startsWith("/api/v1/catalog/images/") ? `${resolved}?v=9` : resolved;
}

function resolveProductImages(product: ProductDto): ProductDto {
  return {
    ...product,
    variants: product.variants.map((v) => ({
      ...v,
      imageUrl: resolveImageUrl(v.imageUrl),
    })),
  };
}

function catalogUrl(params: CatalogQueryParams): string {
  const qs = new URLSearchParams();
  if (params.categorySlug) qs.set("categorySlug", params.categorySlug);
  if (params.subcategorySlug) qs.set("subcategorySlug", params.subcategorySlug);
  if (params.search) qs.set("search", params.search);
  if (params.inStockOnly) qs.set("inStockOnly", "true");
  if (params.minPrice !== undefined) qs.set("minPrice", String(params.minPrice));
  if (params.maxPrice !== undefined) qs.set("maxPrice", String(params.maxPrice));
  if (params.formats?.length) qs.set("formats", params.formats.join(","));
  if (params.finishes?.length) qs.set("finishes", params.finishes.join(","));
  if (params.hollowness?.length) qs.set("hollowness", params.hollowness.join(","));
  if (params.strengthGrades?.length)
    qs.set("strengthGrades", params.strengthGrades.join(","));
  if (params.sort) qs.set("sort", params.sort);
  qs.set("page", String(params.page ?? 0));
  qs.set("size", String(params.size ?? 12));
  return `${API_BASE}/api/v1/catalog/products?${qs.toString()}`;
}

/**
 * Catalog list endpoint — backed by the Kotlin/Ktor service
 * (`GET /api/v1/catalog/products`). Cached for 60s; safe to call from both
 * Server and Client Components.
 */
export async function getCatalogProducts(
  params: CatalogQueryParams = {}
): Promise<PageResponse<ProductDto>> {
  const res = await fetch(catalogUrl(params), {
    next: { revalidate: 60 },
  });
  if (!res.ok) {
    throw new Error(`Catalog API error: ${res.status}`);
  }
  const page = (await res.json()) as PageResponse<ProductDto>;
  return {
    ...page,
    content: page.content.map(resolveProductImages),
  };
}

/** Product detail endpoint: `GET /api/v1/catalog/products/{slug}` */
export async function getProductBySlug(
  slug: string
): Promise<ProductDto | null> {
  const res = await fetch(
    `${API_BASE}/api/v1/catalog/products/${encodeURIComponent(slug)}`,
    { next: { revalidate: 300 } }
  );
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Catalog API error: ${res.status}`);
  }
  return resolveProductImages((await res.json()) as ProductDto);
}

/** Lookup by product id — used by cart/quick-view deep links. */
export async function getProductById(id: string): Promise<ProductDto | null> {
  const res = await fetch(
    `${API_BASE}/api/v1/catalog/products/by-id/${encodeURIComponent(id)}`,
    { next: { revalidate: 300 } }
  );
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Catalog API error: ${res.status}`);
  }
  return resolveProductImages((await res.json()) as ProductDto);
}

/**
 * Centralized unit-price math.
 * `priceByn` is the variant's base-unit price; when the UI displays per-m²
 * pricing, multiply by `consumptionPerM2` (pcs/m² or blocks/m²).
 */
export function calculateDisplayPrice(
  priceByn: number,
  displayUnit: UnitType,
  consumptionPerM2?: number | null
): number {
  if (displayUnit === "M2" && consumptionPerM2 != null && consumptionPerM2 > 0) {
    return Math.round(priceByn * consumptionPerM2 * 100) / 100;
  }
  return priceByn;
}

export interface ResolvedVariantSpecs {
  specs: ProductDto["specs"];
  consumptionPerM2: number | null;
  itemsPerPallet: number | null;
}

/**
 * Resolves the effective specs for a selected variant: variant-level values
 * override the parent product's specs field-by-field; anything the variant
 * does not define falls back to the product defaults.
 */
export function getVariantSpecs(
  product: ProductDto,
  variant: ProductVariantDto
): ResolvedVariantSpecs {
  const vs = variant.specs;
  return {
    specs: {
      dimensions: vs?.dimensions ?? product.specs.dimensions,
      format: vs?.format ?? product.specs.format,
      strengthGrade: vs?.strengthGrade ?? product.specs.strengthGrade,
      frostResistance: vs?.frostResistance ?? product.specs.frostResistance,
      waterAbsorption: vs?.waterAbsorption ?? product.specs.waterAbsorption,
      hollowness: vs?.hollowness ?? product.specs.hollowness,
      weightKg: vs?.weightKg ?? product.specs.weightKg,
    },
    consumptionPerM2: variant.consumptionPerM2 ?? product.consumptionPerM2 ?? null,
    itemsPerPallet: variant.itemsPerPallet ?? product.itemsPerPallet ?? null,
  };
}

/** Size labels present on the product's variants, sorted smallest → largest. */
export function productSizeOptions(product: ProductDto): string[] {
  const labels = product.variants
    .map((v) => v.sizeLabel ?? null)
    .filter((s): s is string => s != null);
  return sortSizeLabels(labels);
}

/** True when variants differ by size (типоразмер), not just colour. */
export function isSizeVariantProduct(product: ProductDto): boolean {
  // Штакетник variants carry profile width in dimensions — that's a spec,
  // not a типоразмер selector (ПОКРЫТИЕ chips instead).
  if (product.subcategorySlug?.startsWith("shtaketnik")) return false;
  return productSizeOptions(product).length > 1;
}

/**
 * Штакетник/жалюзи/ранчо variants differ by coating — renders a «ПОКРЫТИЕ»
 * chip selector instead of colour swatches. Size-variant products
 * (STRONG/PRINTmittal/Т rancho sizes) keep their типоразмер pills.
 */
export function isCoatingVariantProduct(product: ProductDto): boolean {
  const sub = product.subcategorySlug ?? "";
  const coatingSub =
    sub.startsWith("shtaketnik") ||
    sub.startsWith("zhalyuzi") ||
    sub.startsWith("rancho");
  return coatingSub && product.variants.length > 1 && !isSizeVariantProduct(product);
}

/** Size labels sorted numerically (20 before 40 before 80…), duplicates removed
 *  (e.g. Ю120 exists once per material — полиэстер/полиэфир). Labels without
 *  digits («Индивидуальный») go last. */
function sortSizeLabels(labels: string[]): string[] {
  return [...new Set(labels)].sort((a, b) => {
    const da = /\d/.test(a);
    const db = /\d/.test(b);
    if (da !== db) return da ? -1 : 1;
    const na = Number(a.replace(/\D/g, "") || "0");
    const nb = Number(b.replace(/\D/g, "") || "0");
    return na - nb || a.localeCompare(b);
  });
}

/** True when a variant is a custom-length «цена по запросу» position. */
export function isCustomLengthSize(variant: ProductVariantDto): boolean {
  return variant.onRequest === true;
}

/** Alias kept for callers that name it after the variant concept. */
export const isCustomLengthVariant = isCustomLengthSize;

/**
 * True for made-to-order «индивидуальный» sizes — «Индивидуальный»,
 * «30×8 см (под заказ)». Numeric типоразмеры sold on request
 * (ранчо Ю100/Ю300) are NOT custom sizes: they keep a regular pill and
 * just show «Цена по запросу».
 */
export function isIndividualSizeVariant(
  variant: ProductVariantDto
): boolean {
  if (variant.onRequest !== true) return false;
  const label = variant.sizeLabel ?? "";
  return !/\d/.test(label) || /под заказ|индивидуал/i.test(label);
}

/** Variant's size label (типоразмер), or null when not a size variant. */
export function variantSizeLabel(variant: ProductVariantDto): string | null {
  return variant.sizeLabel ?? null;
}

/** First standard fixed-price variant — never an on-request custom-size one. */
export function defaultVariant(
  product: ProductDto
): ProductVariantDto | undefined {
  return (
    product.variants.find((v) => !isCustomLengthSize(v)) ??
    product.variants[0]
  );
}

/** Concrete finish groups used instead of colour names («Серый»/«FreeColor»). */
export const FINISH_LABELS: Record<string, string> = {
  Серый: "Серый",
  FreeColor: "FreeColor",
};

/** Preferred display order for the finish segmented control. */
export const FINISH_ORDER = ["Серый", "FreeColor"] as const;

export function finishLabel(name: string): string {
  return FINISH_LABELS[name] ?? name;
}

/** True when a size-variant product's variants are tagged with concrete
 * finishes («Серый»/«FreeColor») instead of real colours — renders the
 * 2-level ИСПОЛНЕНИЕ → ТИПОРАЗМЕР selector. */
export function isFinishSelectorProduct(product: ProductDto): boolean {
  if (!isSizeVariantProduct(product)) return false;
  const names = new Set(product.variants.map((v) => v.colorName));
  return names.size > 1 && [...names].every((n) => n in FINISH_LABELS);
}

/** Finish names present on the product, in canonical order. */
export function productFinishOptions(product: ProductDto): string[] {
  const present = new Set(product.variants.map((v) => v.colorName));
  return FINISH_ORDER.filter((f) => present.has(f));
}

/** Size labels available within one finish group, sorted smallest → largest. */
export function finishSizeOptions(
  product: ProductDto,
  finish: string
): string[] {
  return sortSizeLabels(
    product.variants
      .filter((v) => v.colorName === finish)
      .map((v) => variantSizeLabel(v))
      .filter((s): s is string => s != null)
  );
}

/** Lowest fixed price across variants (on-request variants excluded). */
export function productMinPriceByn(product: ProductDto): number | null {
  const prices = product.variants
    .filter((v) => v.onRequest !== true && v.priceByn > 0)
    .map((v) => v.priceByn);
  return prices.length ? Math.min(...prices) : null;
}

/** Short material name extracted from a variant (e.g. "полиэстер", "полиэфир"). */
export function variantMaterial(v: ProductVariantDto): string {
  const c = (v.colorName || "").toLowerCase();
  const s = (v.surfaceFinish || "").toLowerCase();
  if (c.includes("полиэфир") || s.includes("полиэфир")) return "полиэфир";
  if (c.includes("полиэстер") || s.includes("полиэстер")) return "полиэстер";
  return v.colorName || v.surfaceFinish || "—";
}

/** Distinct short material names present on the product's variants. */
export function productMaterialOptions(product: ProductDto): string[] {
  return [...new Set(product.variants.map(variantMaterial))].sort((a, b) =>
    a.localeCompare(b, "ru")
  );
}

/** True when the product's variants offer more than one distinct material. */
export function isMaterialVariantProduct(product: ProductDto): boolean {
  return productMaterialOptions(product).length > 1;
}

/** Display label for a short material name — «полиэстер» → «Полиэстер». */
export function materialLabel(material: string): string {
  if (!material) return material;
  return material.charAt(0).toUpperCase() + material.slice(1);
}

/** Distinct short material names available for a given size label. */
export function materialOptionsForSize(
  product: ProductDto,
  size: string
): string[] {
  return [
    ...new Set(
      product.variants
        .filter((v) => variantSizeLabel(v) === size)
        .map(variantMaterial)
    ),
  ].sort((a, b) => a.localeCompare(b, 'ru'));
}

/** Find a variant by size label and short material name. */
export function findVariantBySizeAndMaterial(
  product: ProductDto,
  size: string,
  material: string
): ProductVariantDto | undefined {
  return product.variants.find(
    (v) => variantSizeLabel(v) === size && variantMaterial(v) === material
  );
}
