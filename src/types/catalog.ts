/**
 * REST DTO contracts for the catalog API.
 * Designed to mirror future Kotlin / Spring Boot data classes 1:1
 * (kotlinx.serialization / Jackson field names kept snake_case-compatible).
 */

export type UnitType = "PCS" | "M2";

export type ProductSort = "popular" | "price_asc" | "price_desc";

export interface ProductVariantDto {
  id: string;
  sku: string;
  /** Display color/texture name, e.g. "Баварская кладка", "Графит RAL 7024" */
  colorName: string;
  /** Hex color used for swatch UI */
  swatchHex: string;
  /** Surface finish, e.g. "Ручная формовка", "Гладкий", "Колотый", "Матовый велюр" */
  surfaceFinish: string;
  /** Exact unit price in BYN */
  priceByn: number;
  inStock: boolean;
  leadTimeDays?: number;
  imageUrl: string;
}

export interface ProductSpecsDto {
  /** e.g. "250×120×65 мм" */
  dimensions: string;
  /** e.g. "1NF", "0.7NF Евро", "Блок 390×190×188" */
  format?: string;
  /** e.g. "M200", "M300" */
  strengthGrade?: string;
  /** e.g. "F100", "F150" */
  frostResistance?: string;
  /** e.g. "5%" */
  waterAbsorption?: string;
  hollowness?: "Полнотелый" | "Пустотелый";
  weightKg: number;
}

export interface ProductDto {
  id: string;
  slug: string;
  categorySlug: string;
  subcategorySlug: string;
  title: string;
  brand: string;
  baseUnit: UnitType;
  /** e.g. 51 pcs/m² for 1NF brick, 12.5 pcs/m² for fence blocks */
  consumptionPerM2?: number;
  itemsPerPallet?: number;
  specs: ProductSpecsDto;
  variants: ProductVariantDto[];
}

export interface CatalogQueryParams {
  categorySlug?: string;
  subcategorySlug?: string;
  search?: string;
  inStockOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
  formats?: string[];
  finishes?: string[];
  hollowness?: string[];
  strengthGrades?: string[];
  sort?: ProductSort;
  page?: number;
  size?: number;
}

export interface FacetCountsDto {
  formats: Record<string, number>;
  finishes: Record<string, number>;
  hollowness: Record<string, number>;
  strengthGrades: Record<string, number>;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
  facets: FacetCountsDto;
}
