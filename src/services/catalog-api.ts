import { MOCK_PRODUCTS } from "@/data/mock-products";
import type {
  CatalogQueryParams,
  FacetCountsDto,
  PageResponse,
  ProductDto,
  UnitType,
} from "@/types/catalog";

const DEFAULT_PAGE_SIZE = 12;

function minVariantPrice(product: ProductDto): number {
  return Math.min(...product.variants.map((v) => v.priceByn));
}

function hasInStockVariant(product: ProductDto): boolean {
  return product.variants.some((v) => v.inStock);
}

function matchesSubcategory(product: ProductDto, sub?: string): boolean {
  if (!sub) return true;
  // Accepts section slug ("kirpich"), collection slug ("gipress"),
  // or the full "kirpich/gipress" pair.
  return (
    product.subcategorySlug === sub ||
    product.subcategorySlug.startsWith(`${sub}/`) ||
    product.subcategorySlug.endsWith(`/${sub}`)
  );
}

function matchesSearch(product: ProductDto, search?: string): boolean {
  if (!search) return true;
  const q = search.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    product.title,
    product.brand,
    product.slug,
    ...product.variants.flatMap((v) => [v.sku, v.colorName]),
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}

function inRanges(product: ProductDto, min?: number, max?: number): boolean {
  const price = minVariantPrice(product);
  if (min !== undefined && price < min) return false;
  if (max !== undefined && price > max) return false;
  return true;
}

function bump(map: Record<string, number>, key: string | undefined): void {
  if (!key) return;
  map[key] = (map[key] ?? 0) + 1;
}

function computeFacets(products: ProductDto[]): FacetCountsDto {
  const facets: FacetCountsDto = {
    formats: {},
    finishes: {},
    hollowness: {},
    strengthGrades: {},
  };
  for (const product of products) {
    bump(facets.formats, product.specs.format);
    bump(facets.hollowness, product.specs.hollowness);
    bump(facets.strengthGrades, product.specs.strengthGrade);
    for (const variant of product.variants) {
      bump(facets.finishes, variant.surfaceFinish);
    }
  }
  return facets;
}

/**
 * Mock catalog endpoint. Mirrors a future Spring Boot
 * `GET /api/v1/catalog/products` contract — swap the body for `fetch()` later.
 */
export async function getCatalogProducts(
  params: CatalogQueryParams = {}
): Promise<PageResponse<ProductDto>> {
  const page = params.page ?? 0;
  const size = params.size ?? DEFAULT_PAGE_SIZE;

  // Base filter set: everything except facet dimensions (formats/finishes/hollowness)
  // so facet counts stay useful for further narrowing.
  const base = MOCK_PRODUCTS.filter(
    (p) =>
      (!params.categorySlug || p.categorySlug === params.categorySlug) &&
      matchesSubcategory(p, params.subcategorySlug) &&
      matchesSearch(p, params.search) &&
      (!params.inStockOnly || hasInStockVariant(p)) &&
      inRanges(p, params.minPrice, params.maxPrice)
  );

  const facets = computeFacets(base);

  const filtered = base.filter(
    (p) =>
      (!params.formats?.length ||
        (p.specs.format !== undefined && params.formats.includes(p.specs.format))) &&
      (!params.finishes?.length ||
        p.variants.some((v) => params.finishes!.includes(v.surfaceFinish))) &&
      (!params.hollowness?.length ||
        (p.specs.hollowness !== undefined &&
          params.hollowness.includes(p.specs.hollowness))) &&
      (!params.strengthGrades?.length ||
        (p.specs.strengthGrade !== undefined &&
          params.strengthGrades.includes(p.specs.strengthGrade)))
  );

  const sorted = [...filtered];
  if (params.sort === "price_asc") {
    sorted.sort((a, b) => minVariantPrice(a) - minVariantPrice(b));
  } else if (params.sort === "price_desc") {
    sorted.sort((a, b) => minVariantPrice(b) - minVariantPrice(a));
  }
  // "popular" / undefined: keep catalog-tree declaration order.

  const totalElements = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalElements / size));
  const safePage = Math.min(Math.max(page, 0), totalPages - 1);
  const content = sorted.slice(safePage * size, safePage * size + size);

  return {
    content,
    totalElements,
    totalPages,
    page: safePage,
    size,
    facets,
  };
}

/** Future product detail endpoint: `GET /api/v1/catalog/products/{slug}` */
export async function getProductBySlug(
  slug: string
): Promise<ProductDto | null> {
  return MOCK_PRODUCTS.find((p) => p.slug === slug) ?? null;
}

/**
 * Centralized unit-price math.
 * `priceByn` is the variant's base-unit price; when the UI displays per-m²
 * pricing, multiply by `consumptionPerM2` (pcs/m² or blocks/m²).
 */
export function calculateDisplayPrice(
  priceByn: number,
  displayUnit: UnitType,
  consumptionPerM2?: number
): number {
  if (displayUnit === "M2" && consumptionPerM2 !== undefined) {
    return Math.round(priceByn * consumptionPerM2 * 100) / 100;
  }
  return priceByn;
}
