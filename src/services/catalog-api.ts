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
  return url.startsWith("/api/v1/catalog/images/") ? `${resolved}?v=8` : resolved;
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
