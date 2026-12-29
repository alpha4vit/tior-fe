import type { ProductDto, ProductVariantDto } from "@/types/catalog";
import { formatBynValue } from "./format";
import {
  unitLabelForUnit,
  type CalculatorCatalog,
  type FillingType,
  type FoundationType,
  type RalColor,
} from "./estimate-types";

/* ------------------------------------------------------------------ */
/* Filling groups                                                      */
/* ------------------------------------------------------------------ */

const FILLING_PRIORITY: Record<string, number> = {
  proflist: 0,
  "pod-shtaketnik": 1,
  rancho: 2,
};

/**
 * Products available for a filling type, derived from their catalog
 * category/subcategory metadata — never from hard-coded product slugs.
 */
export function getFillingProducts(
  products: ProductDto[],
  fillingType: FillingType
): ProductDto[] {
  if (fillingType === "forged") return [];
  const result = products.filter((p) => {
    const sub = p.subcategorySlug ?? "";
    if (fillingType === "proflist") {
      return (
        sub === "proflist" ||
        sub === "pod-shtaketnik" ||
        sub === "rancho" ||
        sub.startsWith("zhalyuzi/")
      );
    }
    if (fillingType === "shtaketnik") return sub.startsWith("shtaketnik/");
    if (fillingType === "mesh3d") {
      return (
        sub === "setka" &&
        /еврозабор|3d/i.test(p.title) &&
        !/свая|фундамент/i.test(p.title)
      );
    }
    return false;
  });

  if (fillingType === "proflist") {
    const rank = (p: ProductDto): number => {
      if (p.subcategorySlug === "proflist") return FILLING_PRIORITY.proflist;
      if (p.subcategorySlug === "pod-shtaketnik")
        return FILLING_PRIORITY["pod-shtaketnik"];
      if (p.subcategorySlug === "rancho") return FILLING_PRIORITY.rancho;
      return 3;
    };
    return [...result].sort((a, b) => rank(a) - rank(b));
  }
  return result;
}

export function getVariantUnitLabel(product: ProductDto): string {
  return unitLabelForUnit(product.baseUnit);
}

/** First fixed-price variant; on-request variants are used only as a fallback. */
export function getDefaultVariant(
  product: ProductDto
): ProductVariantDto | undefined {
  return (
    product.variants.find((v) => v.onRequest !== true && v.priceByn > 0) ??
    product.variants.find((v) => v.onRequest !== true) ??
    product.variants[0]
  );
}

export function hasFixedPrice(product: ProductDto): boolean {
  return product.variants.some((v) => v.onRequest !== true && v.priceByn > 0);
}

/* ------------------------------------------------------------------ */
/* RAL palette                                                         */
/* ------------------------------------------------------------------ */

export function ralCodeFromColor(colorName: string): string | null {
  const match = colorName.match(/RAL\s*(\d{4})/i);
  return match ? `RAL ${match[1]}` : null;
}

function ralNameFromColor(colorName: string): string {
  return (
    colorName
      .replace(/^RAL\s*\d{4}\s*/i, "")
      .replace(/\s+/g, " ")
      .trim() || "Стандарт"
  );
}

export function isRalVariantProduct(product: ProductDto): boolean {
  return product.variants.some((v) => ralCodeFromColor(v.colorName) !== null);
}

/** RAL options for a single product (empty when colours are finish variants). */
export function getProductRalOptions(
  product: ProductDto | null | undefined
): RalColor[] {
  if (!product) return [];
  const seen = new Set<string>();
  const result: RalColor[] = [];
  for (const v of product.variants) {
    const code = ralCodeFromColor(v.colorName);
    if (!code || seen.has(code)) continue;
    seen.add(code);
    result.push({
      id: code,
      code,
      name: ralNameFromColor(v.colorName),
      hex: v.swatchHex,
    });
  }
  return result;
}

/** Resolve the active RAL colour for a product; null when the product has no RAL variants. */
export function resolveRalColor(
  product: ProductDto | null | undefined,
  colorId: string | null | undefined
): RalColor | null {
  if (!product) return null;
  const options = getProductRalOptions(product);
  return options.find((c) => c.id === colorId) ?? options[0] ?? null;
}

/**
 * Resolve the variant that should be priced: a variant matching the chosen
 * RAL colour wins when the product is colour-variant based, otherwise the
 * explicitly selected finish/coating variant is used.
 */
export function resolveVariantForColor(
  product: ProductDto,
  variantId: string | null | undefined,
  colorId: string | null | undefined
): ProductVariantDto | undefined {
  if (colorId) {
    const byColor = product.variants.find(
      (v) => ralCodeFromColor(v.colorName) === colorId
    );
    if (byColor) return byColor;
  }
  return (
    product.variants.find((v) => v.id === variantId) ?? getDefaultVariant(product)
  );
}

export function colorLabel(color: RalColor | null | undefined): string | undefined {
  if (!color) return undefined;
  return `${color.code} ${color.name}`.trim();
}

/* ------------------------------------------------------------------ */
/* Product descriptors                                                 */
/* ------------------------------------------------------------------ */

export function describeProductPrice(product: ProductDto): string {
  const unit = getVariantUnitLabel(product);
  const fixed = product.variants
    .filter((v) => v.onRequest !== true && v.priceByn > 0)
    .map((v) => v.priceByn);
  if (fixed.length === 0) return "по запросу";
  const min = Math.min(...fixed);
  const max = Math.max(...fixed);
  return min === max
    ? `${formatBynValue(min)} BYN / ${unit}`
    : `от ${formatBynValue(min)} BYN / ${unit}`;
}

export function describeVariantPrice(
  variant: ProductVariantDto,
  product: ProductDto
): string {
  if (variant.onRequest === true || variant.priceByn <= 0) return "по запросу";
  return `${formatBynValue(variant.priceByn)} BYN / ${getVariantUnitLabel(product)}`;
}

export function describeProductVariants(product: ProductDto): string {
  if (isRalVariantProduct(product)) {
    const n = getProductRalOptions(product).length;
    return `${n} ${pluralRu(n, "оттенок", "оттенка", "оттенков")} RAL`;
  }
  const n = product.variants.length;
  if (n <= 1) return "1 исполнение";
  return `${n} ${pluralRu(n, "исполнение", "исполнения", "исполнений")}`;
}

export function pluralRu(
  n: number,
  one: string,
  few: string,
  many: string
): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

/** Profile width in mm for picket calculations (variant size / attributes). */
export function getProfileWidthMm(
  product: ProductDto,
  variant: ProductVariantDto
): number {
  const widthAttr = product.attributes?.find((a) =>
    /ширина/i.test(a.name)
  )?.value;
  const candidates = [variant.sizeLabel, variant.specs?.dimensions, widthAttr];
  for (const raw of candidates) {
    if (!raw) continue;
    const match = raw.match(/(\d+(?:[.,]\d+)?)\s*мм/i);
    if (!match) continue;
    const n = parseFloat(match[1].replace(",", "."));
    if (Number.isFinite(n) && n >= 40 && n <= 400) return n;
  }
  return 115;
}

/* ------------------------------------------------------------------ */
/* Hardware selection                                                  */
/* ------------------------------------------------------------------ */

function firstFixedOrFirst(products: ProductDto[]): ProductDto | null {
  return products.find(hasFixedPrice) ?? products[0] ?? null;
}

/**
 * Pick a foundation product from catalog data:
 * - screw → 3D screw pile for 3D fences, otherwise a screw/metal pile from accessories;
 * - concrete → prefab concrete foundation from accessories;
 * - none → null.
 */
export function getFoundationProduct(
  catalog: CalculatorCatalog,
  foundation: FoundationType,
  fillingType: FillingType
): ProductDto | null {
  if (foundation === "none") return null;

  if (foundation === "screw") {
    if (fillingType === "mesh3d") {
      const pile3d = catalog.fenceProducts.find(
        (p) =>
          /свая/i.test(p.title) &&
          /3d|винтов/i.test(p.title) &&
          hasFixedPrice(p)
      );
      if (pile3d) return pile3d;
    }
    const general = catalog.accessoryProducts.filter(
      (p) =>
        (p.subcategorySlug ?? "").startsWith("fundamenty/svai") ||
        /сва[йя]/i.test(p.title)
    );
    return firstFixedOrFirst(general);
  }

  // Concrete foundation: prefer a prefab concrete foundation product.
  const concretePrefab = catalog.accessoryProducts.filter((p) =>
    /сборн.*бетон|бетонн.*фундамент/i.test(p.title)
  );
  const prefab = firstFixedOrFirst(concretePrefab);
  if (prefab) return prefab;

  const concreteAny = catalog.accessoryProducts.filter(
    (p) => /бетон/i.test(p.title) && hasFixedPrice(p)
  );
  const any = firstFixedOrFirst(concreteAny);
  if (any) return any;

  const foundationGroup = catalog.accessoryProducts.filter((p) =>
    (p.subcategorySlug ?? "").startsWith("fundamenty")
  );
  return firstFixedOrFirst(foundationGroup);
}

export function getMetalPostProduct(catalog: CalculatorCatalog): ProductDto | null {
  const posts = catalog.accessoryProducts.filter((p) =>
    (p.subcategorySlug ?? "").startsWith("stolby")
  );
  return (
    posts.find((p) => /^столб/i.test(p.title) && hasFixedPrice(p)) ??
    firstFixedOrFirst(posts.filter((p) => /^столб/i.test(p.title))) ??
    firstFixedOrFirst(posts)
  );
}

export function getMetalLagProduct(catalog: CalculatorCatalog): ProductDto | null {
  const items = catalog.accessoryProducts.filter((p) =>
    (p.subcategorySlug ?? "").startsWith("stolby")
  );
  return (
    items.find((p) => /^лага/i.test(p.title) && hasFixedPrice(p)) ??
    firstFixedOrFirst(items.filter((p) => /^лага/i.test(p.title)))
  );
}
