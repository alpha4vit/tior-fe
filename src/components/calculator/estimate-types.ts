import type { ProductDto, ProductVariantDto, UnitType } from "@/types/catalog";

export type CalculatorScenario = "fence" | "gate" | "complex";

export type FillingType = "proflist" | "shtaketnik" | "mesh3d" | "forged";

export type GateType = "sliding" | "swing";

export type FoundationType = "screw" | "concrete" | "none";

export type EstimateCategory =
  | "materials"
  | "hardware"
  | "installation"
  | "delivery";

export type EstimateSection = "fence" | "gate" | "delivery";

export type EstimateUnit = "шт." | "м²" | "п.м." | "усл.";

export type StepModule = "fence" | "gate";

export interface CalculatorCatalog {
  /** Fence filling products from `zabory` + `proflist-i-setka`. */
  fenceProducts: ProductDto[];
  /** Fence hardware: foundations + metal posts / lags. */
  accessoryProducts: ProductDto[];
}

export interface FenceState {
  /** Raw user input in metres; parsed by `parseDimension`. */
  length: string;
  height: string;
  fillingType: FillingType;
  productId: string | null;
  variantId: string | null;
  colorId: string | null;
  foundation: FoundationType;
}

export interface GateState {
  /** Raw user input in metres; parsed by `parseDimension`. */
  width: string;
  gateType: GateType;
  automation: boolean;
}

export interface CalculatorState {
  scenario: CalculatorScenario | null;
  fence: FenceState;
  gate: GateState;
}

export interface RalColor {
  /** Canonical id — the RAL code, e.g. «RAL 7024». */
  id: string;
  code: string;
  name: string;
  hex: string;
}

export interface EstimateLine {
  key: string;
  section: EstimateSection;
  category: EstimateCategory;
  title: string;
  /** Variant / construction descriptor shown under the title. */
  subtitle?: string;
  colorName?: string;
  swatchHex?: string;
  sku?: string;
  imageUrl?: string;
  qty: number;
  unitLabel: EstimateUnit;
  /** Catalog price per unit; 0 when the position is on request. */
  priceByn: number;
  /** qty × priceByn; always 0 when onRequest is true. */
  subtotalByn: number;
  onRequest: boolean;
  note?: string;
  weightKg: number;
  pallets: number;
  /** true → backed by a catalog product variant. */
  catalog: boolean;
  /** Product/variant references are kept for cart/checkout integration later. */
  product?: ProductDto;
  variant?: ProductVariantDto;
}

export interface EstimateGroupSummary {
  category: EstimateCategory;
  totalByn: number;
  positions: number;
  onRequestCount: number;
}

export interface EstimateSpec {
  scenario: CalculatorScenario;
  params: Record<string, string | number | boolean | undefined>;
  info: { label: string; value: string }[];
  lines: EstimateLine[];
  groups: EstimateGroupSummary[];
  totalByn: number;
  totalWeightKg: number;
  totalPallets: number;
  /** Positions priced «по запросу» (not included in totalByn). */
  onRequestCount: number;
  /** Catalog-backed lines with a fixed price. */
  catalogLines: number;
}

export function unitLabelForUnit(unit: UnitType): EstimateUnit {
  if (unit === "M2") return "м²";
  if (unit === "MP") return "п.м.";
  return "шт.";
}
