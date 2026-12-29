export type BaseUnit = "PCS" | "M2" | "MP";

export interface AdminAttribute {
  name: string;
  value: string;
}

export interface AdminVariant {
  id: string;
  sku: string;
  colorName: string;
  swatchHex: string;
  surfaceFinish: string;
  priceByn: number;
  inStock: boolean;
  leadTimeDays: number | null;
  imageUrl: string;
  hasImage: boolean;
  dimensions: string | null;
  format: string | null;
  strengthGrade: string | null;
  frostResistance: string | null;
  waterAbsorption: string | null;
  hollowness: string | null;
  weightKg: number | null;
  consumptionPerM2: number | null;
  itemsPerPallet: number | null;
  sizeLabel: string | null;
  onRequest: boolean;
}

export interface AdminProduct {
  id: string;
  slug: string;
  categorySlug: string;
  subcategorySlug: string;
  title: string;
  brand: string;
  shortDescription: string | null;
  baseUnit: BaseUnit;
  consumptionPerM2: number | null;
  itemsPerPallet: number | null;
  dimensions: string;
  format: string | null;
  strengthGrade: string | null;
  frostResistance: string | null;
  waterAbsorption: string | null;
  hollowness: string | null;
  weightKg: number;
  attributes: AdminAttribute[];
  variants: AdminVariant[];
}

export interface AdminSubcategory {
  slug: string;
  title: string;
  productCount: number;
}

export interface AdminCategory {
  slug: string;
  title: string;
  productCount: number;
  subcategories: AdminSubcategory[];
}

export interface AdminCatalogResponse {
  products: AdminProduct[];
  categories: AdminCategory[];
  totalProducts: number;
  totalVariants: number;
}

export type VariantImageMode = "keep" | "none" | "file" | "url";

export interface AdminVariantImageInput {
  mode: VariantImageMode;
  file?: string;
  url?: string;
  darken?: boolean;
}

export interface AdminVariantInput {
  id?: string;
  sku: string;
  colorName: string;
  swatchHex: string;
  surfaceFinish: string;
  priceByn: number;
  inStock: boolean;
  leadTimeDays?: number | null;
  onRequest?: boolean;
  sizeLabel?: string | null;
  image?: AdminVariantImageInput;
  dimensions?: string | null;
  format?: string | null;
  strengthGrade?: string | null;
  frostResistance?: string | null;
  waterAbsorption?: string | null;
  hollowness?: string | null;
  weightKg?: number | null;
  consumptionPerM2?: number | null;
  itemsPerPallet?: number | null;
}

export interface AdminProductInput {
  title: string;
  slug?: string;
  categorySlug: string;
  subcategorySlug: string;
  brand?: string;
  shortDescription?: string | null;
  baseUnit?: BaseUnit;
  consumptionPerM2?: number | null;
  itemsPerPallet?: number | null;
  dimensions: string;
  format?: string | null;
  strengthGrade?: string | null;
  frostResistance?: string | null;
  waterAbsorption?: string | null;
  hollowness?: string | null;
  weightKg?: number | null;
  attributes?: AdminAttribute[];
  variants: AdminVariantInput[];
}

export interface AdminCollection {
  id: string;
  family: string;
  familyTitle: string;
  familySubtitle: string | null;
  fenceSlug: string;
  slug: string;
  sortOrder: number;
  tag: string;
  title: string;
  description: string;
  specs: string[];
  imageUrl: string;
  pricingType: string;
  estimatePriceByn: number | null;
  priceUnit: string;
}

export interface AdminCollectionInput {
  id?: string;
  family: string;
  familyTitle: string;
  familySubtitle?: string | null;
  fenceSlug: string;
  slug: string;
  sortOrder?: number;
  tag: string;
  title: string;
  description: string;
  specs: string[];
  imageUrl: string;
  pricingType?: string;
  estimatePriceByn?: number | null;
  priceUnit?: string;
}
